# What somebody can do after this lesson

The [test reader](../../docs/test-reader.md) is asked these eight. The numbers in a), b), d) and e) stand nowhere in the lesson. Before this lesson the reader has done those on [mean and spread](../mean-and-spread/goals.md), [one line out of many measurements](../one-line/goals.md), the [ADC](../adc/goals.md) and the [IMU](../imu/goals.md).

- a) say how good a reference has to be for a scale that is to be right within 5 g, and name three references that one has at home;
- b) find the zero and the scale of a sensor that says 212 at 100 mm and 812 at 400 mm, and say what 512 means;
- c) say what one known point mends, what two mend, and what more of them show;
- d) read a table with the points 1200 for 40 cm and 1600 for 30 cm at a reading of 1500;
- e) find the zero and the scale of one direction of an accelerometer that says 1.07 g with its arrow up and −0.95 g with its arrow down, and say why no weight is needed for that;
- f) say why a load cell says something else on the way down than on the way up, and what warmth moves;
- g) say after what one calibrates anew and when a tare is enough, and name three faults that no calibration mends;
- h) calibrate something at home with two known points, foretell a point that was not used, say how far off it is, and where the calibration holds.

**Tried so far:** four readings by test readers on 2026-12-29, two in Bangla and two in English, each by a new one, and the lesson was mended after each. In the first d) was "partly", in the second all eight were "yes". In the third, in Bangla, d) and h) were "partly": reading a table was shown only for numbers that rise, and nobody could work out again how far off the jar may be. Both sums were written out after that. In the last one, in English, all eight were "yes". That reader still found the screen where the chip is turned over crowded, took the reason why two errors add up like arrows at 90° on trust, and thought that somebody who has never held a board will skip the chip. Single sentences were changed after the last reading, and nobody has read them since.

The program for the ESP32 ran on a computer with a stand-in for board and chip: it found the zeros and scales that the stand-in had, and then said 1.00 g at a slant. The boxes for the jar were filled in by a program with one made-up jar.

**Still to be tried:** no person has read the lesson at all, on a computer or on a real phone. Nobody has done its Build part by hand, neither with a jar nor with an ESP32. The jar of the example, half a mm for the eye and 1 g for the kitchen scale are assumed, so how far off a real jar is only a trial will show. The same holds for the aim of 0.99 to 1.01 g.
