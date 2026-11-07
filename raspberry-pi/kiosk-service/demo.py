"""Hardware demo: actuator lift -> conveyor -> servo -> reset. Run on the Pi: python3 demo.py"""
import time

import RPi.GPIO as GPIO
from adafruit_servokit import ServoKit

ACTUATOR = (22, 23)  # L298N #2 IN1, IN2 (physical pins 15, 16)
CONVEYOR = (17, 27)  # L298N #1 IN1, IN2 (physical pins 11, 13)
ACTUATOR_TRAVEL_S = 2.0
CONVEYOR_BEFORE_ARM_S = 5.0
ARM_HOLD_S = 3.0
CONVEYOR_AFTER_ARM_S = 2.0

SERVO_CHANNEL = 0
SERVO_HOME = 0
SERVO_TARGET = 180


def drive(pins, in1, in2):
    GPIO.output(pins[0], in1)
    GPIO.output(pins[1], in2)


def stop(pins):
    drive(pins, GPIO.LOW, GPIO.LOW)


def move_actuator(in1, in2, label):
    print(f"[ACTUATOR] {label} for {ACTUATOR_TRAVEL_S}s", flush=True)
    drive(ACTUATOR, in1, in2)
    time.sleep(ACTUATOR_TRAVEL_S)
    stop(ACTUATOR)


def retract():
    move_actuator(GPIO.LOW, GPIO.HIGH, "RETRACT")


def set_servo(kit, angle):
    print(f"[SERVO] Channel {SERVO_CHANNEL} to {angle} degrees", flush=True)
    kit.servo[SERVO_CHANNEL].angle = angle


GPIO.setwarnings(False)
GPIO.setmode(GPIO.BCM)
GPIO.setup([*ACTUATOR, *CONVEYOR], GPIO.OUT, initial=GPIO.LOW)

try:
    kit = ServoKit(channels=16)
    kit.servo[SERVO_CHANNEL].set_pulse_width_range(500, 2500)
    lifted = False
    try:
        set_servo(kit, SERVO_HOME)
        time.sleep(1.0)

        # An aborted earlier run can leave it extended, and then a lift would not visibly move.
        retract()
        time.sleep(0.5)

        lifted = True
        move_actuator(GPIO.HIGH, GPIO.LOW, "LIFT")
        time.sleep(0.5)

        print("[CONVEYOR] RUNNING", flush=True)
        drive(CONVEYOR, GPIO.HIGH, GPIO.LOW)
        time.sleep(CONVEYOR_BEFORE_ARM_S)

        set_servo(kit, SERVO_TARGET)
        time.sleep(ARM_HOLD_S)

        set_servo(kit, SERVO_HOME)
        time.sleep(CONVEYOR_AFTER_ARM_S)

        print("[CONVEYOR] STOPPED", flush=True)
        stop(CONVEYOR)

        retract()
        lifted = False
        print("[DONE] Sequence finished. Check that all three parts physically moved.")
    except KeyboardInterrupt:
        print("\n[ABORT] Stopping and returning home.")
    finally:
        stop(CONVEYOR)
        stop(ACTUATOR)
        if lifted:
            retract()
        set_servo(kit, SERVO_HOME)
finally:
    GPIO.cleanup()
    print("[CLEANUP] GPIO released.")
