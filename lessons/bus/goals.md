# What somebody can do after this lesson

The [test reader](../../docs/test-reader.md) is asked these eight. The numbers in a), c), e) and f) stand nowhere in the lesson. Before this lesson the reader has done those on [series and parallel](../series-and-parallel/goals.md), [ground](../ground/goals.md), the [capacitor](../capacitor/goals.md), the [filter](../filter/goals.md), the [oscilloscope and logic analyzer](../oscilloscope/goals.md), the [MOSFET](../mosfet/goals.md) and [logic level and pull-up](../logic-level/goals.md).

- a) read a UART line whose ten bits are 0 1 1 0 1 0 0 1 0 1, and name the number and the letter, given that A is 65;
- b) say why both ends of a UART need the same baud, what comes of it when the reader looks twice as often, and how far off it may be;
- c) find how many ms 60 bytes take by UART at 38,400 baud;
- d) say how one joins two boards by UART, and why a third one has no place on the same wires;
- e) read from the bits 1 1 0 1 0 1 1, then 0, then 1 on SDA which address is called, what the brain wants, and whether anybody answered;
- f) say what the pull-ups of I2C do, and judge one of 20 kΩ on 50 pF at 100 and at 400 kbit/s;
- g) choose UART, I2C or SPI for a GPS receiver on a cable, for five slow sensors and for a fast camera chip, each with a reason;
- h) by hand, with a button and an LED: foretell the ten beats of a letter, send it, read one, and say what the LED does at the ninth beat of I2C when somebody answers and when nobody does.

**Tried so far:** three readings by test readers on 2026-12-29, two in Bangla and one in English, each by a new one. In the first, a) and f) were "partly": nothing said that the letters are numbered in their order, and the two times that a pull-up may take stood only in the picture. That reader would also have read the wrong baud of Build in the wrong way. All of it is mended, and in the other two readings all eight were "yes". The last one asked why several parts may share the MISO of SPI when two outputs must not share a wire. The lesson says so now. All three found the screen on pull-ups the hardest: there the 0.85 is taken on trust.

**Still to be tried:** nobody has read the lesson since the last small changes. No person has read it at all, on a computer or on a real phone, and nobody has done its Build part by hand. What the LED does there is computed. The knocks have been started and stopped by a script, but nobody has listened to them.
