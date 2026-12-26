# How the lessons are written

**The reader** is clever and has been a programmer for years. They know nothing of electronics or mechanics, and have not done mathematics or physics since school. A lesson is good when this person can do afterwards what it promises, without having asked anybody. So:

1. **List every word and sign on the screen first,** those in the picture too: labels, units, letters. Each one is explained here, was explained on an earlier screen, or is taken away. What has to stand there earlier says that it comes later. `SCENES` in [loop.js](../lessons/voltage-current-resistance/loop.js) says for each screen what its picture shows.
2. **In this order:** what one sees in the picture, what happens, why it happens, what it is called, how much it is, and the formula last of all.
3. **One new word at a time.** It is bold the first time, with its plain meaning in the same sentence. Two things have two words that sound different: a bump is "হোঁচট", because "ধাক্কা" is nearly "ঠেলা", the push. A unit comes with sizes that one knows, in a small table in the picture: a phone that charges takes 2 A.
4. **Why, one step after the other:** more push, so each charge moves faster, so more of them pass in a second, so the current is higher. No step is left out because it seems clear. "Too much" gets a number: 310 mA, 15 times what the LED bears.
5. **A comparison from daily life for each new quantity,** the same one in the whole course: water and a tank for electricity, a door and its handle for torque. The words stay inside the comparison: a battery lifts the charge, and in a resistor it comes down again. Say so where it stops being true, and say out loud what it calls by the opposite word: an open switch is a closed tap.
6. **What has to be believed is tried or seen first.** That an LED takes 2 V, whatever the battery, one finds out by changing the battery. A number that a sum needs stands in a table a few screens before.
7. **A formula comes in words first,** then with the name of each letter, which in the picture stands at what it means, then with numbers, then with the question what happens when one of them doubles. Mathematics that not everybody remembers is done step by step on the spot, or linked to its lesson.
8. **The first screen says where one meets this in a robot,** and what one can do after the lesson. The last one of Learn says what is solved now.
9. **Each screen of Learn ends with one sentence to keep,** `remember` in its words. The page writes "মনে রাখো:" or "Remember:" before it, and holds it back until a question is answered, or until the learner has found out with the sliders what it says (`guesses()` of the lesson). Two of these sentences never say two different things of one word.
10. **For programmers** there may be one question to open (`aside`) that says it in their language, where that truly fits: current is throughput.
11. **As long as it needs:** up to five short paragraphs on a screen, and one idea on each. A screen that two test readers name holds two ideas: make two of it. Practice and Build say again what they need, and a wrong answer begins with "না" or "No" and says why. Let the reader guess first in one or two places: the picture answers. To a wrong answer it shows what that would do, never as if it were true.
12. **Building is steps to tick off,** one action each, that say which hole. The picture follows the ticks, and a yellow spot shows where the next thing goes. What may break something, or hurt, stands before the steps, and the batteries go in last. The same kind of step has the same order each time: to measure is hole, dial, touch. A step that needs a third hand is built in another way. In the end something works that one can see.
13. **Then somebody reads it who has not seen it,** the screens in their order and nothing else: first a [test reader](test-reader.md), then a person, who has the last word.

## Two languages

Bangla and English say the same, sentence by sentence. In Bangla text, English and robotics terms stay English: voltage, robot, motor, screen. Each is explained where it first comes. The reader is "তুমি".

## An example: voltage

What was one screen at first, and what became of it:

| One screen with everything | One idea after the other |
|---|---|
| Battery-র দুই মাথার মধ্যে একটা ঠেলা থাকে, সেটাই current চালায়। এর নাম voltage, মাপা হয় volt বা V-তে। | Charge নিজে থেকে চলে না, battery তাকে ঠেলে। কত জোরে ঠেলে, সেটাই **voltage**। |
| | ছাদের পানির tank ভাবো। Pump পানিকে ওপরে তোলে। যত উঁচুতে তোলে, নামার সময় পানির ঠেলা তত জোরে। [পানিতে দেখো]। |
| | Battery-ও তেমনি charge-কে উঁচুতে তোলে, আর charge নেমে আসতে চায়। তাই ছবিতে battery-রা একটার ওপর আরেকটা। |
| একটা AA battery দেয় 1.5 V। একটার পর একটা বসালে ঠেলা যোগ হয়: [একটা], [দুটো], [চারটা]। | বসাও [একটা], [দুটো], [চারটা], আর দেখো ফোঁটাগুলো কত জোরে ছোটে। |
| | মনে রাখো: যত উঁচু থেকে নামে, ঠেলা তত জোরে, মানে voltage তত বেশি। |
| | *The next screen, "উঁচু মানে আসলে কী?":* energy, which the battery gives to the charge and the charge gives off on its way. Its sentence to keep: voltage হলো battery প্রতিটা charge-কে কতটা শক্তি দেয়। যত বেশি, ঠেলা তত জোরে। |
| ছবিতে রঙই voltage। নীল মানে 0 V, কমলা মানে 6 V, আর মাঝের রংগুলো মাঝের voltage। | *And one more, "কত volt?":* 1.5 V, + and −, why the low end is 0 V, the colours, and in the picture a table: an AA battery 1.5 V, a phone charger 5 V, the battery of a larger robot 12 V, the socket in the wall 230 V, which can kill |

The whole of it: [the lesson's words](../lessons/voltage-current-resistance/words.js).
