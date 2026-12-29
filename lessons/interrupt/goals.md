# What somebody can do after this lesson

The [test reader](../../docs/test-reader.md) is asked these eight. The numbers in a) and f) stand nowhere in the lesson. Before this lesson the reader has done those on [the inside of a microcontroller](../inside-a-microcontroller/goals.md), [two jobs at once](../two-jobs/goals.md), [variables, memory and pointers](../memory-and-pointers/goals.md), [bits, bytes and hex](../bits-and-hex/goals.md) and [logic level and pull-up](../logic-level/goals.md).

- a) a wheel gives 400 pulses a second and a round takes 15 ms: say how many come between two looks, and how many polling misses at least;
- b) tell in order what the processor does from the call until it goes on with the loop;
- c) choose RISING, FALLING or CHANGE for a button with a pull-up and for the pulses of a sensor;
- d) say why `delay`, `Serial.print` and a long sum do not belong into an ISR, and what does;
- e) say what can go wrong without `volatile`, and why;
- f) on an Uno, foretell what is read when 2047 becomes 2048 after the first byte was fetched, and prevent it;
- g) say when looking is better than an interrupt, and why an interrupt is no emergency stop;
- h) count the taps of a button by looking and by an interrupt, foretell the difference, and mend the bounce.

**Tried so far:** four readings by test readers on 2026-12-29, two in Bangla and two in English, each by a new one, and the lesson was mended after each. In the first two b) and h) were "partly", in the third g) and h), in the last only h). Both of the first two named the screen with the bouncing button among the hardest, so it became two, and the third way of counting has a screen of its own. The first reader found a fault: a flag that nobody took down again. The last one missed the line that sets `down` right when a call is lost, and it stands in the last program since. All four could do a), c), d), e) and f), and found the pulses that come between two looks and the torn number clearest. The screen on what belongs into an ISR stays the densest. The four programs were run in Wokwi, on an ESP32 and an Arduino Uno, with a script that taps ten times, and in g++ with a stand-in for the board: looking saw 0 or 1 of ten taps, the bare interrupt counted 870 to 1112 in Wokwi and 90 in the stand-in, 20 ms of quiet 19 or 20, and the last one 10 each time.

**Still to be tried:** h) is still open: the readers can run, compare and explain the four programs, but found it hard to foretell the numbers. Nobody has read the lesson since the last changes. No person has read it at all, on a computer or on a real phone, and nobody has built it. No program has run on a real board, and how often a real button calls is not known: Wokwi's bounces by a rule of its own. For the time of a call on an ESP32 there is no number, and that of an Uno was counted in its instructions by somebody else, not measured. The speed and size of the wheel, the round of 7 ms, the calculation of 3 ms and the uneven rounds are assumed, and the line of the bounce is invented.
