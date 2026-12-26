# How the lessons are written

**The reader** is clever and has been a programmer for years. They know nothing of electronics or mechanics, and have not done mathematics or physics since school. A lesson is good when this person can do afterwards what it promises, without having asked anybody. So:

1. **List every word and sign on the screen first,** those in the picture too: labels, units, letters. Each one is explained here, was explained on an earlier screen, or is taken away. What has to stand there earlier says that it comes later. `SCENES` in [loop.js](../lessons/voltage-current-resistance/loop.js) says for each screen what its picture shows.
2. **In this order:** what one sees in the picture, what happens, why it happens, what it is called, how much it is, and the formula last of all.
3. **One new word at a time.** It is bold the first time, with its plain meaning in the same sentence. Two things have two words that nobody takes for each other, in Bangla too: the word for a bump in the wire must not sound like the one for the push. A unit comes with sizes that one knows, in a small table in the picture: a phone that charges takes 2 A.
4. **Why, one step after the other:** more push, so each charge moves faster, so more of them pass in a second, so the current is higher. No step is left out because it seems clear. "Too much" gets a number: 310 mA, 15 times what the LED bears.
5. **A comparison from daily life for each new quantity,** the same one in the whole course: water and a tank for electricity, a door and its handle for torque. The words stay inside the comparison: a battery lifts the charge, and in a resistor it comes down again. Say so where it stops being true, and say out loud what it calls by the opposite word: an open switch is a closed tap.
6. **What has to be believed is tried or seen first.** That an LED takes 2 V, whatever the battery, one finds out by changing the battery. A number that a sum needs stands in a table a few screens before.
7. **A formula comes in words first,** then with the name of each letter, which in the picture stands at what it means, then with numbers, then with the question what happens when one of them doubles. Mathematics that not everybody remembers is done step by step on the spot, or linked to its lesson.
8. **The first screen says where one meets this in a robot,** and what one can do after the lesson. The last one of Learn says what is solved now.
9. **Each screen of Learn ends with one sentence to keep,** `remember` in its words. The page writes "Remember:" before it, in the language of the reader, and holds it back until a question is answered, or until the learner has found out with the sliders what it says (`guesses()` of the lesson). Two of these sentences never say two different things of one word.
10. **For programmers** there may be one question to open (`aside`) that says it in their language, where that truly fits: current is throughput.
11. **As long as it needs:** up to five short paragraphs on a screen, and one idea on each. A screen that two test readers name holds two ideas: make two of it. Practice and Build say again what they need, and a wrong answer begins with "No", in both languages, and says why. Let the reader guess first in one or two places: the picture answers. To a wrong answer it shows what that would do, never as if it were true.
12. **Building is steps to tick off,** one action each, that say which hole. The picture follows the ticks, and a yellow spot shows where the next thing goes. What may break something, or hurt, stands before the steps, and the batteries go in last. The same kind of step has the same order each time: to measure is hole, dial, touch. A step that needs a third hand is built in another way. In the end something works that one can see.
13. **Then somebody reads it who has not seen it,** the screens in their order and nothing else: first a [test reader](test-reader.md), then a person, who has the last word.

## Two languages

Bangla and English say the same, sentence by sentence. In Bangla the explanation is Bangla and **the terms stay English:** every word that one meets again in a datasheet, a formula, a tool or an English book, such as voltage, unit, energy, heat, load, slope, average speed. The names in a formula are terms too: `distance = speed × time`. What one sees, what happens and why is plain Bangla, and so are the things of daily life: wire, wheel, hand, line.

Each term is explained where it first comes. Whoever knows it from school under its Bangla name may find that name there once, "in Bangla …", and from then on only the term. [tests/english.test.js](../tests/english.test.js) holds the list and finds what slips through. Bangla speaks to the reader as a friend does, with "tumi".

**What one presses has one English name, the same in both languages:** Learn, Practice, Build, Start, Continue, Back, Next, Check, Feedback, Send, Close. People say these words in English in Bangla too, and whoever changes the language finds the same button. They stand once, at the top of [words.js](../lessons/player/words.js).

Everything around the course is in English: README, docs, code, comments and commits.

## An example: voltage

What was one screen at first, and what became of it:

| One screen with everything | One idea after the other |
|---|---|
| Between the two ends of a battery there is a push, and it drives the current. It is called voltage and measured in volts, V. | Charge does not move by itself, the battery pushes it. How hard it pushes is the **voltage**. |
| | Think of a water tank on a roof. A pump lifts the water. The higher it lifts, the harder the water pushes on its way down. [See it in water]. |
| | A battery lifts the charge in the same way, and the charge wants to come down again. That is why the batteries stand on top of each other in the picture. |
| One AA cell gives 1.5 V. Put one after the other and the push adds up: [one], [two], [four]. | Put in [one], [two], [four], and see how fast the beads run. |
| | Remember: the higher it comes down from, the harder the push, and the larger the voltage. |
| | *The next screen, "What does high mean here?":* energy, which the battery gives to the charge and the charge gives off on its way. Its sentence to keep: voltage is how much energy the battery gives to each bit of charge. The more, the harder the push. |
| In the picture the colour is the voltage. Blue is 0 V, orange is 6 V, and the colours between are the voltages between. | *And one more, "How many volts?":* 1.5 V, + and −, why the low end is 0 V, the colours, and in the picture a table: an AA battery 1.5 V, a phone charger 5 V, the battery of a larger robot 12 V, the socket in the wall 230 V, which can kill |

The whole of it: [the lesson's words](../lessons/voltage-current-resistance/words.js).
