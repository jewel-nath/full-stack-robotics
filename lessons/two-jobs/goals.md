# What somebody can do after this lesson

The [test reader](../../docs/test-reader.md) is asked these eight. The numbers in a), c), d), e) and f) stand nowhere in the lesson. Before this lesson the reader has done those on [variables, memory and pointers](../memory-and-pointers/goals.md), [logic level and pull-up](../logic-level/goals.md), [distance from sound and light](../echo-distance/goals.md), the [rate of change](../rate-of-change/goals.md) and [UART, I2C, SPI](../bus/goals.md).

- a) find how far a robot at 0.4 m/s drives blind when its loop holds two `delay(700)`;
- b) turn a blink with `delay` into one with `millis()`, and add a second rhythm;
- c) say why `now - last` is right when `last` is 4,294,967,000 and `now` is 354, and when `now >= next` goes wrong;
- d) foretell the true rhythm of a 200 ms job in rounds of 9 ms with `last = now`, and mend it;
- e) find how late a stop button can be when the jobs of a round take 5, 18 and 31 ms, and say what an uneven round does to a speed;
- f) draw the states and arrows for "stop, beep for 300 ms, drive back for 900 ms", and say why a stop button works in all of them;
- g) say when two threads run truly at once, and how a count that both change loses a step;
- h) build three lights and a button, foretell the longest wait, measure it, and mend the program.

**Tried so far:** four readings by test readers on 2026-12-29, two in Bangla and two in English, each by a new one, and the lesson was mended after each. In the first, in Bangla, g) and h) were "partly". The one that read it as somebody who has never programmed, and has only done the lesson on variables, memory and pointers, had six "yes", with b) and h) "partly": the words of the code are explained, but nobody who has never written a program learns here to write one. In the third, in Bangla, all were "yes" but h). In the last, in English, b), f) and h) were "partly": where `last` is declared stood only in a fold, nothing said what starts the motors in a state, and whoever joins their first breadboard may be left with a dark LED. The first two are mended since. h) is still open: the lesson leans on the breadboards of the lessons before it and on the maker's own page for the Arduino IDE. All four could do a), c), d) and e). The three programs of Build were run in Wokwi, in g++ with a stand-in for the board, and in Python 3.14 on Windows with a space bar that a script pressed.

**Still to be tried:** nobody has read the lesson since the last changes. No person has read it at all, on a computer or on a real phone. Nobody has joined the circuit by hand or run the programs on a real ESP32 or Arduino Uno, or in Python on Linux or a Mac. The round of 7 ms, the 1 ms for lights and button, and the robot's speed and stop are assumed.
