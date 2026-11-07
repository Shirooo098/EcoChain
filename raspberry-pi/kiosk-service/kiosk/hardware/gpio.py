"""RPi.GPIO when running on a Raspberry Pi; drivers fall back to mocks when IS_ON_PI is False."""
try:  # pragma: no cover - only satisfiable on Raspberry Pi hardware
    import RPi.GPIO as GPIO

    IS_ON_PI = True
except ImportError:
    GPIO = None
    IS_ON_PI = False
