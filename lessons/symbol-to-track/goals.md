# What somebody can do after this lesson

The [test reader](../../docs/test-reader.md) is asked these eight. The numbers in c) and e) stand nowhere in the lesson. Before this lesson the reader has done those on [units](../units/goals.md), [voltage, current and resistance](../voltage-current-resistance/goals.md), the [multimeter](../multimeter/goals.md), [KCL and KVL](../kcl-and-kvl/goals.md), the [voltage divider](../voltage-divider/goals.md), the [capacitor](../capacitor/goals.md), the [diode and LED](../diode-and-led/goals.md), the [MOSFET](../mosfet/goals.md), the [flyback diode](../flyback-diode/goals.md), the [logic level](../logic-level/goals.md), [reading a datasheet](../datasheet/goals.md) and [the inside of a board](../inside-a-board/goals.md).

- a) name the four faces of a part, and say what the symbol leaves out and what only the footprint says;
- b) say what hangs on a net in a schematic they have not seen, across a label, and past a crossing without a dot;
- c) say what a net list is, and how many thin lines a net of seven pads still has when four of its traces are drawn;
- d) say what a motor does when the symbol of its MOSFET has drain and source the wrong way round, and what it does when gate and source are, and why;
- e) judge a pad that is 0.3 mm wide and ends 1.2 mm from the middle, for a leg with b from 0.25 to 0.45 mm and E from 2.2 to 2.6 mm;
- f) say what goes wrong with a mirrored footprint, a diode that is turned round, pads that are too small, and a plug whose pin 1 is at the wrong end;
- g) say for each of these who finds it, ERC, DRC or neither: a loose pin, two traces too near to each other, a wrong value, a wrong pin order;
- h) draw the schematic of a circuit they have built, list its nets, foretell which pairs of places beep, and try a footprint on paper at 1:1.

Tried so far, on 29 December 2026:

- Four AI test readers read it, twice in Bangla and twice in English, none of them told what had changed. a), b) and g) were yes each time. c), e) and f) were partly at first, for the first reader did not see that each trace wipes out a thin line, had no worst case to reckon with, and had no pictures of two of the four mistakes. They have been yes since. d) was partly, yes, partly and partly: why nothing runs when gate and source are swapped stood only in a folded question. The reply says it now, the inner diode too, and nobody has read that last change. h) stayed partly each time: the reader has done it with one small loop, and doubts whether a circuit with branches would go as well.
- They mended more: the schematic comes to the board at the press of a button, ground is said to be the battery's −, the signs of battery and button are among the others, the numbers of KiCad's pad stand before the sum, and the button is said to go in only one way.
- A script has drawn the last trace in a real browser, by dragging and by the arrow keys. A test has found the nets of both schematics from their lines, compared them with those of the board and of the breadboard, and worked out the motor with each wrong symbol node by node.

Still to be tried: a person who knows nothing of electronics, a real phone, and the Build part by hand, with paper, parts and a meter. An AI reading is no person's. KiCad's own steps were read in its manual and not tried.
