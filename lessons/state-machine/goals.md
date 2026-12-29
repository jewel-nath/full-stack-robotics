# What somebody can do after this lesson

The [test reader](../../docs/test-reader.md) is asked these eight. The numbers in d) and g) and the gripper of a) stand nowhere in the lesson. Before this lesson the reader has done those on [the inside of a microcontroller](../inside-a-microcontroller/goals.md), [two jobs at once](../two-jobs/goals.md), [distance sensors](../distance-sensors/goals.md) and the [H-bridge](../h-bridge/goals.md).

- a) find the impossible combinations of a gripper's flags `isOpening`, `isClosing` and `isHolding`, and mend it with one variable;
- b) draw a table of states and events for a small robot, and say what an empty box in it means;
- c) say what belongs on entering a state, while in it, and on leaving it, and why the motor goes off on leaving;
- d) find how far a robot at 0.8 m/s still goes when its radio link breaks off, with a limit of 0.25 s and brakes that take off 2 m/s in each second, and say what a heartbeat adds;
- e) say why only a person ends a fault, and what is safe for a wheel on the floor, a robot on a slope and an arm with a load;
- f) say what a watchdog does, where one feeds it, and why not in a timer's interrupt;
- g) choose a time for a watchdog when the longest round is 30 ms, the robot drives at 0.6 m/s, rolls out for 30 cm and has 42 cm of room, and tell what happens from the restart to a person's go;
- h) with an ESP32 or in Wokwi: foretell after how many ms the light of the motor goes off, what a fault does while the button is held, and what happens when the loop hangs, without and with a watchdog, and see it.

**Tried so far:** four readings by test readers on 2026-12-29, two in Bangla and two in English, each by a new one, and the lesson was mended after each. In the first, in Bangla, d), f), g) and h) were "partly": the average speed while braking was only linked, and the reader saw neither the reason against the timer nor a good time for the watchdog. In the second, in English, e), g) and h) were "partly", in the third e) and h). In the last one, in English, all eight were "yes". Several still name the places where a watchdog is fed, and the first steps in Wokwi, as the hardest. From the second reading on the readers also got pictures of the sliders and answers at a right value. The two programs of Build ran in Wokwi, with core 4.0.0, and in g++ with a stand-in for the board: 24 stops with a limit of 500 ms took 401 to 497 ms after the finger in Wokwi, 12 with a limit of 400 took 301 to 398.

**Still to be tried:** nobody has read the lesson since the last small changes. No person has read it at all, on a computer or on a real phone, and nobody has joined the circuit by hand or run the programs on a real ESP32. The lines for an Arduino Uno were tried only in Wokwi. How long a motor still runs while an ESP32 writes its report before the restart is not known. The robot's speed, its braking and rolling out, its 50 cm of room and the three times as a margin are assumed.
