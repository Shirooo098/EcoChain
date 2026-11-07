"""Item Sorting: moves one item from the Chamber to its Sorting Bin over injected drivers."""
import logging
import threading
from contextlib import contextmanager
from typing import Any, Callable

from kiosk.config import SortingSettings
from kiosk.hardware.l298n import FORWARD, REVERSE

logger = logging.getLogger(__name__)

SORTED = "sorted"
FAILED_BEFORE_PUSH = "failed_before_push"
FAILED_AFTER_PUSH = "failed_after_push"
FALLBACK_TRAY = "fallback_tray"
# Once the push is commanded the item is inside the machine, so it counts (errors favor the User).
COMMITTED_OUTCOMES = frozenset({SORTED, FAILED_AFTER_PUSH, FALLBACK_TRAY})


class SorterBusy(RuntimeError):
    """Another item is already in the machine."""


class OutOfService(RuntimeError):
    """Sorting hardware faulted; only a service restart clears it."""


class Sorter:
    def __init__(self, settings: SortingSettings, servos, actuator, belt, tray) -> None:
        self.settings, self.servos, self.actuator, self.belt, self.tray = settings, servos, actuator, belt, tray
        self.out_of_service: str | None = None
        self._lock = threading.Lock()

    @classmethod
    def unavailable(cls, settings: SortingSettings, reason: str, servos=None, actuator=None, belt=None, tray=None) -> "Sorter":
        """A driver failed to open at boot: start Out of Service, keeping the drivers that did open
        so homing can still stop the motors."""
        sorter = cls(settings, servos, actuator, belt, tray)
        sorter._fault(reason)
        return sorter

    @contextmanager
    def exclusive(self):
        """Hold the machine (no sort can start) or raise SorterBusy."""
        if not self._lock.acquire(blocking=False):
            raise SorterBusy()
        try:
            yield
        finally:
            self._lock.release()

    def home(self) -> None:
        """Boot-time reset. GPIO keeps its last state after a crash, so stop motors first."""
        rests = [(f"sweeper ch{sw.channel} rest", lambda sw=sw: self.servos.set_pulse_us(sw.channel, sw.rest_us))
                 for sw in self.settings.sweepers.values()] if self.servos is not None else []
        self._safe_steps("homing", [*self._park_steps(), *rests])

    def park(self) -> None:
        """Shutdown: motors stopped and the actuator out of the Chamber."""
        self._safe_steps("parking", self._park_steps())

    def _park_steps(self):
        # Only drivers that opened; unavailable() may lack some.
        steps = [("belt stop", lambda: self.belt.stop())] if self.belt is not None else []
        if self.actuator is not None:
            steps += [
                ("actuator stop", lambda: self.actuator.stop()),
                ("actuator retract", lambda: self.actuator.run(REVERSE, self.settings.actuator_retract_s)),
            ]
        return steps

    def sort(
        self,
        material_type: str,
        ready: Callable[[], None] = lambda: None,
        commit: Callable[[str], Any] = lambda outcome: None,
    ) -> tuple[str, Any]:
        """Both callbacks run under the machine lock: `ready` before any movement (raising there
        moves nothing), `commit(outcome)` after it. Returns (outcome, commit's result)."""
        with self.exclusive():
            if self.out_of_service:
                raise OutOfService(self.out_of_service)
            ready()
            outcome = self._sort(material_type)
            return outcome, commit(outcome)

    def _sort(self, material_type: str) -> str:
        s = self.settings
        sweeper = s.sweepers[material_type]
        pushed = retracted = False
        belt_errors: list[BaseException] = []
        belt_cancel = threading.Event()
        belt: threading.Thread | None = None
        try:
            tray_before = self.tray.distance_cm()
            self.servos.set_pulse_us(sweeper.channel, sweeper.gate_us)
            # The belt runs the full Chamber-to-end time while the actuator pushes, so an
            # undiverted item always reaches the Fallback Tray instead of stopping mid-belt.
            belt = threading.Thread(target=self._run_belt, args=(belt_errors, belt_cancel), name="belt", daemon=True)
            belt.start()
            pushed = True  # set before the command: from here the item may already be moving
            self.actuator.run(FORWARD, s.actuator_push_s)
            self.actuator.run(REVERSE, s.actuator_retract_s)
            retracted = True
            belt.join()
            if belt_errors:
                raise belt_errors[0]
            tray_after = self.tray.distance_cm()  # only once the belt has stopped
            self.servos.set_pulse_us(sweeper.channel, sweeper.rest_us)
            if tray_before - tray_after > s.tray_drop_cm:
                self._fault(f"item reached Fallback Tray after {material_type} sort")
                return FALLBACK_TRAY
            return SORTED
        except Exception as exc:
            when = "after" if pushed else "before"
            logger.exception("%s sort failed %s push", material_type, when)
            self._fault(f"{material_type} sort failed {when} push: {exc}")
            self._stop_belt_thread(belt, belt_cancel)
            self._cleanup(sweeper, retract=pushed and not retracted)
            return FAILED_AFTER_PUSH if pushed else FAILED_BEFORE_PUSH

    def _stop_belt_thread(self, belt: threading.Thread | None, cancel: threading.Event) -> None:
        # Join before cleanup so a late-starting belt thread can't restart the belt after its stop.
        cancel.set()
        if belt is None:
            return
        belt.join(timeout=5)
        if belt.is_alive():
            self._fault("belt thread did not stop")

    def _cleanup(self, sweeper, *, retract: bool) -> None:
        steps = [("belt stop", self.belt.stop)]
        if retract:
            steps.append(("actuator retract", lambda: self.actuator.run(REVERSE, self.settings.actuator_retract_s)))
        steps.append(("sweeper rest", lambda: self.servos.set_pulse_us(sweeper.channel, sweeper.rest_us)))
        self._safe_steps("cleanup", steps)

    def _safe_steps(self, phase: str, steps) -> None:
        """Each step runs even if an earlier one fails, so as much as possible ends safe."""
        for name, step in steps:
            try:
                step()
            except Exception as exc:
                logger.exception("%s %s failed", phase, name)
                self._fault(f"{phase} {name} failed: {exc}")

    def _fault(self, reason: str) -> None:
        if self.out_of_service is None:
            self.out_of_service = reason
        logger.error("Out of Service: %s", reason)

    def _run_belt(self, errors: list[BaseException], cancel: threading.Event) -> None:
        try:
            self.belt.run(FORWARD, self.settings.belt_run_s, cancel=cancel)
        except BaseException as exc:  # re-raised on the sorting thread after join
            errors.append(exc)
