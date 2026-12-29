# What somebody can do after this lesson

The [test reader](../../docs/test-reader.md) is asked these eight. The numbers in a), d) and f) stand nowhere in the lesson. It needs no other lesson, and nobody has to have programmed before.

- a) say what a variable, its type and its address are, and how many boxes the six elements of `int16_t t[6]` take together;
- b) foretell what is in a, b and p after `int a = 1; int b = 2; int* p = &b; *p = a; p = &a; *p = 9;`;
- c) say why a function did not change the caller's number, and mend it with a pointer and with a reference;
- d) find the address of the element with index 7 of an array of `int32_t` that begins at box 5000;
- e) say why a loop with `<=` can change another variable without any message, why somebody else may see something different, and mend it;
- f) say after how many turns of 700 counts an `int16_t` on an ESP32 is full, what stands in it then, what is different when an `int` itself runs over, and what to take instead;
- g) read `LoadProhibited` with the address 0, and say why a pointer to a function's own variable is bad;
- h) in the browser: foretell how far two addresses are apart, foretell which of three functions swaps, and have a sanitizer name the line of a fault.

**Tried so far:** four readings by test readers on 2026-12-29, two in Bangla and two in English, each by a new one, and the lesson was mended after each. The two Bangla readers were told to be somebody who has never programmed, the two English ones somebody who knows JavaScript and Python. In the first three e), f) and h) were "partly", and all else "yes": why somebody else may see another number than 204 stood in one dense sentence, what is different for an `int` was hard to follow, and how one runs a program with a sanitizer was not shown. The loop and undefined behaviour each got a screen of their own. In the last reading all were "yes" but h), "partly": the lines that call the three functions stood only in a fold, and the option for the sanitizer meant nothing to that reader. Both are mended. A crash message, and what to press in a tool that one has never seen, are what all four found hardest.

The programs of Learn and Practice whose end C++ promises, and the one with the wrong index, were compared with g++ 13.3, and those of Build but the last ran on Compiler Explorer with gcc 13.3 on 2026-12-29. On its page the steps of Build were gone through once by a script, for the program with the fault, and there gcc 16.2 gave the same.

**Still to be tried:** h) is still open, and nobody has read the lesson since the changes after the fourth reading. No person has read it at all, on a computer or on a real phone, and nobody has done its Build part by hand. The last program of Build has not run on an ESP32 or on Wokwi: its message is written as Espressif describes it. The button that copies a program was pressed only by a script, and nobody has tried Compiler Explorer on a phone.
