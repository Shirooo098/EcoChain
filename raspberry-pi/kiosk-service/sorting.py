"""Item Sorting: moves one item from the Chamber to its Sorting Bin over injected drivers."""
import threading

from config import SortingSettings
from l298n import FORWARD, REVERSE

SORTED = "sorted"


class SorterBusy(RuntimeError):
    """Another item is already in the machine."""


class Sorter:
    def __init__(self, settings: SortingSettings, servos, actuator, belt) -> None:
        self.settings, self.servos, self.actuator, self.belt = settings, servos, actuator, belt
        self._lock = threading.Lock()

    def sort(self, material_type: str) -> str:
        if not self._lock.acquire(blocking=False):
            raise SorterBusy()
        try:
            return self._sort(material_type)
        finally:
            self._lock.release()

    def _sort(self, material_type: str) -> str:
        s = self.settings
        sweeper = s.sweepers[material_type]
        self.servos.set_pulse_us(sweeper.channel, sweeper.gate_us)
        belt_errors: list[BaseException] = []
        # The belt runs the full Chamber-to-end time while the actuator pushes, so an
        # undiverted item always reaches the Fallback Tray instead of stopping mid-belt.
        belt = threading.Thread(target=self._run_belt, args=(belt_errors,), name="belt", daemon=True)
        belt.start()
        self.actuator.run(FORWARD, s.actuator_push_s)
        self.actuator.run(REVERSE, s.actuator_retract_s)
        belt.join()
        if belt_errors:
            raise belt_errors[0]
        self.servos.set_pulse_us(sweeper.channel, sweeper.rest_us)
        return SORTED

    def _run_belt(self, errors: list[BaseException]) -> None:
        try:
            self.belt.run(FORWARD, self.settings.belt_run_s)
        except BaseException as exc:  # re-raised on the sorting thread after join
            errors.append(exc)
