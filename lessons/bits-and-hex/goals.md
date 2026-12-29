# What somebody can do after this lesson

The [test reader](../../docs/test-reader.md) is asked these eight. Their numbers stand nowhere in the lesson. This lesson needs no other one, and the reader may never have programmed.

- a) read the byte 1 0 1 1 0 1 0 1 as an ordinary number and in hex;
- b) say what 0x3C is in bits and as an ordinary number, and why programmers write hex;
- c) say what the byte 0x9C is with a sign and without one;
- d) put the two bytes 0xFE and 0x0C of a gyro together, the high byte first, with a sign, find how many degrees a second they mean when 131 is one of them, and say what a program reads that takes the wrong order;
- e) say what a program that forgets the sign makes of −3 in 16 bits, and how to mend it;
- f) with 0x69 in a register: say whether bit 5 is on, clear bit 3, and put 2 into the field of the bits 4 and 3 without touching the others;
- g) say why a loop that adds 0.1 to x and goes on while x is not 1 may never end, and how to ask instead;
- h) decode a frame of bytes by hand and with a program, check its sum, and name a fault that a sum does not notice.

**Tried so far:** four readings by test readers on 2026-12-29, two in Bangla by somebody who has never programmed and two in English by a programmer, each by a new one, and the lesson was mended after each. In the first e) to h) were "partly": what a forgotten sign adds, what a loop is and what the lines of the program mean was not said, and the screen with the field held too much. In the second f) and h) were "partly", for nothing said how a mask is made: that got a screen of its own. In the third, by somebody who has never programmed, g) and h) were "partly": that reader can decode a frame by hand, but only paste the program and not write or change one. In the last, by the programmer, all eight were "yes". All of them call the push of 1 g, the forgotten sign or the seventeen lines of the program the hardest places. The switches, the two halves of hex and the two robots side by side are what they found clearest.

**Still to be tried:** h) is still open for somebody who has never programmed, and nobody has read the lesson since the last small changes. No person has read it at all, on a computer or on a real phone, and nobody has done the part with the hand and the slips. The lines of Python were run on a computer and in Pyodide's console in Chrome, but not on a phone. The line of C++ was run with g++, and not on an ESP32. No sensor was used: both frames are examples that their makers print, and how the robot falls is assumed.
