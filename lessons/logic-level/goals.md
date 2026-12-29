# What somebody can do after this lesson

The [test reader](../../docs/test-reader.md) is asked these eight. The numbers in b), c), d), f) and g) stand nowhere in the lesson. Before this lesson the reader has done those on [voltage, current and resistance](../voltage-current-resistance/goals.md), the [multimeter](../multimeter/goals.md), [KCL and KVL](../kcl-and-kvl/goals.md), the [voltage divider](../voltage-divider/goals.md), the [diode and LED](../diode-and-led/goals.md) and the [MOSFET](../mosfet/goals.md).

- a) name the three parts into which a pin's volts fall, and say what a program reads in each;
- b) say from two data sheets whether two parts understand each other, and how much is to spare for the 1 and for the 0: one gives a 1 of at least 2.9 V and a 0 of at most 0.3 V, the other takes a 1 from 2.1 V and a 0 up to 0.7 V;
- c) say where the current goes when 5 V come to a pin of a chip that runs on 3 V, find it when 500 Ω lie in the wire and the sender's own ohms are left out, and compare it with what the maker advises;
- d) check a divider of 10 kΩ above and 15 kΩ below between a sensor that gives 4 to 5 V and an ESP32-S3;
- e) say why a pin that is joined to nothing changes by itself, and why touching it with a meter can hide that;
- f) join a button with a pull-up and with a pull-down, say what the pin reads pressed and not pressed, and find the current when it is pressed with 2.2 kΩ on 3.3 V;
- g) say what is wrong with a pull-up of 47 Ω, and with one of 2.2 MΩ when 0.5 µA leak away;
- h) say why two ordinary outputs must not share a wire and open drains may, and foretell for the circuit of Build what the LED does when nobody, one or both of two buttons are pressed.

**Tried so far:** three readings by test readers on 2026-12-29, two in Bangla and one in English, each by a new one, and the lesson was mended after each. In the first, in Bangla, c) and e) were "partly", because the sum with the guard diode stood in a folded question and nobody said what charge is. The screen with 5 V became two after that. In the other two all eight were "yes". All three found the guard diode, and the open pin with its charge, among the hardest screens, and two of them the last building step with the knob.

**Still to be tried:** nobody has read the lesson since the last small changes, and nobody has read the English text since the second reading was mended. No person has read it at all, on a computer or on a real phone, and nobody has done its Build part by hand. All its readings are computed. How an open pin wanders is invented, the leak of 1 µA is assumed, and so is that an LED begins to glow near the current at which the makers measure the threshold. Whether a button of 6 × 6 mm sits firmly in every breadboard, and how finely one can turn the knob, only a trial will show.
