# What somebody can do after this lesson

The [test reader](../../docs/test-reader.md) is asked these eight. The numbers in b), c), e) and f) stand nowhere in the lesson. Before this lesson the reader has done those on [magnet and current](../magnet-and-current/goals.md), the [inductor](../inductor/goals.md), [PWM](../pwm/goals.md), [UART, I2C, SPI](../bus/goals.md), the [H-bridge](../h-bridge/goals.md) and the [DC motor](../dc-motor/goals.md).

- a) say who turns the current round in a brushed motor and who switches the coils here, and where the magnet goes when A, B, A turned round and B turned round get their current one after the other;
- b) find how many degrees one step is of a motor with 48 steps for a turn, and how many steps and half steps make 90°;
- c) say why a stepper that stands still gets hot, and find the heat of its two coils of 2 Ω at 1 A;
- d) say why a stepper does not know that it has lost steps, name two causes, and two things that one does about it;
- e) say what a hobby servo compares, where a pulse of 1.25 ms sends it if 1 ms is −45° and 2 ms is +45°, and what a bus servo can do that it cannot;
- f) say what an ESC does, and find how fast a motor of 900 KV turns on 12 V with nothing on its shaft;
- g) say how the driver of a BLDC motor learns where the magnet is, why that fails at rest without a sensor, and what FOC is good for;
- h) choose a motor for a printer's axis, a wheel, an arm's joint, a drone and a gripper, each with a reason, and foretell what a servo tester's meter and its servo do when the pulses come twice as often.

What c) wants is the rule from the lesson on power and heat, current × current × ohms, for two coils. That a coil with a current is a magnet, and that N and S pull each other, comes from the lesson on magnet and current; this one takes it as known.

**Tried so far:** three readings by test readers on 2026-12-29, two in Bangla and one in English, each by a new one. In the first g) and h) were "partly": the three ways in which an ESC finds the magnet stood on one screen, and the reasons for four of the five jobs were not in the pictures that the reader got. The screen became two, and the pictures were completed. In the second and in the third all eight were "yes". The lists of words and questions were never empty. All three named the screen with the teeth among the hardest places, for the round magnet becomes a straight strip there; in the last two it was the hardest. The screen on the torque at high speed, with its two graphs, was named by two of them. How one servo wire can serve many servos, when the lesson on UART says that a third board has no place, was asked each time, and is answered in one sentence only.

**Still to be tried:** nobody has read the lesson since the last small changes: a few words, and how the load comes on in the picture of the stepper that holds. No person has read it at all, on a computer or on a real phone, and nobody has built the tester or turned an old stepper by hand. The pulses of 0.98 to 1.86 ms and what the meter shows are computed, with 0.6 V on the diode, which is assumed. That an SG90 bears 120 pulses a second is taken from what Pololu says of most servos, not from a try. That the torque follows a sine is assumed, and the maker's graph was read by eye.
