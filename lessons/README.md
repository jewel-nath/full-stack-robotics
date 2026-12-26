# The lessons

Interactive lessons in Bangla and English. The look was chosen by Jewel on 2026-12-25 out of four ([the other three](../mockups/index.html)): *the colour is the voltage, one idea on each screen*.

**See them:** `python -m http.server 8771 --bind 127.0.0.1 --directory lessons`, then open <http://localhost:8771>. They need a server because the scripts are modules. Nothing has to be built.

## The look, the same in every lesson

- **Picture on the left, words on the right.** One idea on each screen.
- **Three parts: Learn, Practice, Build,** all on the same light blue stage. The line at the top shows the part and how much is left.
- **The words work the picture.** What can be pressed in the text stands in a frame, and turns yellow when it is on.
- **Flat pictures,** also of real parts. 3D only where a flat picture cannot teach the thing, such as a motor that is taken apart, with the same colours and lines.
- **Hind Siliguri** in one size for reading: 21 px on a large screen, 19.5 px on a laptop, 19 px on a phone. Digits are Latin, as in formulas and data sheets.
- **A screen of Learn fits at 1366 × 768 without scrolling.** Where a text does go on below the edge, it fades there, and a button says so.

### The colours

**Few colours, and each means one thing in all lessons** (asked for by Jewel, 2026-12-25: the same thing in different colours feels bad). A colour says which kind of thing one sees:

| Colour | Means, everywhere | For example |
|---|---|---|
| Orange over violet to blue, `tint()` in [draw.js](drawing/draw.js) | voltage, and nothing else: orange is the battery's full voltage, blue is 0 V | the cells of a battery and every wire, those of Build and the one inside a motor too. Whoever builds it takes wires of any colour, and the text says so |
| White beads | what flows: current, later messages | on a wire, and on ink where a current is a bar or a line |
| Teal, `--robot` | the robot, and what its motor does | body and arm; the arrow and the area of the torque that holds; what a motor can bear; its speed, and the line of a motor; and the way it drives, under the floor or as an area |
| Slate, `--thing` | things, and the pull of their weight | housings, meter, battery holder; weights and boxes, with the arrow and the area of their torque; what is asked of a motor |
| Yellow, `--lit` | it is on: a pressed word, a ticked step, the screen where one is, the knob of a slider, a lamp | what a motor turns is yellow too: the wheel of the robot kit, as in the shop, with its gear motor, and the joints of an arm |
| Pale yellow, `--power` | power, and power is always an area | volts times amperes, and speed times load. Its edge is ink, or red when it is too much |
| Sand, `--sand` | wood, paper and ceramic | a stick, a ruler, the body of a resistor |
| Red, `--danger` | too much of something | a short, a part beyond its limit, heat that it cannot bear. A wrong answer is no danger and stays in ink |
| Grey, `--loose` | joined to nothing, or not known yet | a loose wire; a wire that the meter has not touched |
| Green, `--good` | the answer is right | |
| White with a thin line, and ink | a person: their hand ([hand.js](drawing/hand.js)), and how hard it pushes (`arrow("own")`) | the hand at the door, the finger under the ruler |

- **A force has the colour of the thing that exerts it:** the pull of a weight is slate, the pull of the motor is teal. An arm is pulled down by its own weight too, and that is slate like any other.
- **Real parts are drawn in these colours too,** metal and stone in light grey, plastic in white. Only what one has to find by its colour keeps its own: the rings of a resistor, and the red and the black probe of a meter with their leads.
- **Everything can be seen on the stage:** what is pale, such as white, sand, metal and yellow parts, has a thin line round it. Words have a contrast of at least 4.5 to 1, shapes with a meaning of 3 to 1.
- **Every colour has a name in one place,** `:root` in [page.css](player/page.css): 17 colours, and three more for the rings of a resistor. Paler and darker ones are mixed from them. A picture uses the name and never a number of its own; [colours.test.js](colours.test.js) finds those that do.

**Voltage is a height** where a circuit is explained: the battery is a ladder, in every lesson the same one, and a turning motor holds a cell of its own against it, its back-EMF (`ladder()`, `tower()`, and `lying()` for a motor in a level wire, in [ladder.js](drawing/ladder.js)). Two resistors between the same wires stand there as high as the volts that fall in them, so the two in series are together as tall as the battery (`stretched()` in [stretch.js](drawing/stretch.js)). On the table the same cells lie in their holder (`cells()` in [parts.js](drawing/parts.js)). Only the small circuit diagram beside them has the sign of a battery.

**The same as water:** a framed word, such as `[water:পানিতে দেখো]`, turns the loop into a house with a tank on its roof (`Water` in [water.js](drawing/water.js)). Each cell is one floor, so the tank stands as high as the battery is tall. A tap stands for the
switch and a narrow pipe for the resistor, and what changes in the one picture changes in the other. The water has the colour of its height, so orange and blue say the same in both. Two narrow pipes, one below the other or side by side, are `Pipes` in the same file. Whatever is explained by water in a later lesson uses this picture.

**A way is an area too, in teal:** as high as the speed and as wide as the time, so each square is a metre that one can count (`squares()` in [squares.js](drawing/squares.js)). A thing that rolls by itself, such as a marble, lays its way in slate.

**A formula is a balance:** the = sits where the beam turns, yellow while it is true, and becomes ≠ when the balance tips. Slate weights are numbers that one knows, closed paper packets what nobody knows yet, and below it the same is written, each = right under the post (`Balance` in
[balance.js](drawing/balance.js)). Wherever a later lesson turns a formula round, it shows this one or links to [its lesson](turning-a-formula/lesson.js).

**Torque is an area:** a rectangle as wide as the distance to the side and as high as the weight (`area()` in [force.js](drawing/force.js)).

**To count torque,** lines divide its area into cells of 0.1 kg and 10 cm, each 1 kg·cm. **Its comparison is a door** that is pushed at its handle or near its hinge (`door()` in [door.js](drawing/door.js)).

**Power is an area too, in pale yellow:** as high as the voltage and as wide as the current (`powerArea()` in [heat.js](drawing/heat.js)). **Heat is waves:** in ink as long as a part can bear it, in red when it cannot.

**A unit is a stick to measure with,** and mega, kilo, milli and micro are the steps of one staircase, not of a ladder, because the ladder is the battery. Each step stands on three digits of the number below it. The digits stay where they are, and only the yellow point hops, three places for one step
(`stairs()` and `digitRow()` in [stairs.js](drawing/stairs.js), the numbers in [thousands.js](drawing/thousands.js)). Whatever turns mA into A or kΩ into Ω in a later lesson shows it like this.

## Write for somebody who knows nothing of it

The reader is clever and has been a programmer for years. They know nothing of electronics or mechanics, and have not done mathematics or physics since school. One of them read the first lessons, followed the story, liked the
pictures, and still did not get the whole of it (Jewel, 2026-12-25). So:

1. **List every word and sign on the screen first,** those in the picture too: labels, units, letters. Each one is explained here, was explained on an earlier screen, or is taken away: `SCENES` in [loop.js](voltage-current-resistance/loop.js) says for
   each screen what its picture shows. What has to stand there earlier says that it comes later. So the meter of Practice is a box with a screen, and its dial and holes come when one builds.
2. **In this order:** what one sees in the picture, what happens, why it happens, what it is called, how much it is, and the formula last of all.
3. **One new word at a time.** It is bold the first time, with its plain meaning in the same sentence. Two things have two words that sound different: a bump is "হোঁচট", because "ধাক্কা" is nearly "ঠেলা", the push. A unit comes with sizes that one knows, in a small table in the picture: a phone that charges takes 2 A.
4. **Why, one step after the other:** more push, so each charge moves faster, so more of them pass in a second, so the current is higher. No step is left out because it seems clear. "Too much" gets a number: 310 mA, 15 times what the LED bears.
5. **A comparison from daily life for each new quantity,** the same one in the whole course: water and a tank for electricity, a door and its handle for torque. Say so where it stops being true. The words stay inside the comparison: a battery lifts the charge, and in a resistor it comes down
   again. "The push is used up" fitted no picture, and the test reader stumbled over it on four screens. What the comparison calls by the opposite word is said out loud: an open switch is a closed tap.
6. **What has to be believed is tried or seen first.** That an LED takes 2 V, whatever the battery, one finds out by changing the battery. A number that a sum needs stands in a table a few screens before.
7. **A formula comes in words first,** then with the name of each letter, which in the picture stands at what it means, then with numbers, then with the question what happens when one of them doubles. Mathematics that not everybody remembers is done step by step on the spot.
8. **The first screen says where one meets this in a robot,** and what one can do after the lesson. The last one of Learn says what is solved now.
9. **Each screen of Learn ends with one sentence to keep,** `remember` in its words. The page writes "মনে রাখো:" or "Remember:" before it. It holds the sentence back until a question is answered, or until the learner has
   found out with the sliders what it says (`guesses()` of the lesson). Two of these sentences never say two different things of one word.
10. **For programmers** there may be one question to open (`aside`) that says it in their language, where that truly fits: current is throughput.
11. **As long as it needs:** up to five short paragraphs on a screen, and one idea on each. A screen that the test reader names in every reading holds two: make two of it. So the first lesson came from eight screens in Learn
    to fourteen, with less on each. Practice and Build say again what they need, and a wrong answer begins with "না" or "No" and says why. Let the reader guess first in one or two places: the picture answers.
    To a wrong answer it shows what that would do, or keeps its question mark. It never shows it as if it were true.
12. **Building is steps to tick off,** one action each, that say which hole. The picture follows the ticks, and a yellow spot shows where the next thing goes. What may break something, or hurt, stands before the steps, and the batteries go in last. The same kind of step has the same order each time: to measure is
    hole, dial, touch. A step that needs a third hand, or a warning that is longer than the step, is built in another way: the pin of the wire goes partly into an empty strip, and each hand holds one probe. In the end something works that one can see.
13. **Then somebody reads it who has not seen it,** the screens in their order and nothing else, and writes down each word they cannot explain and each "why" that stays open. It is finished when that list is empty. An agent
    reads first, [this is how](reader.md); a person has the last word.

An example, voltage. It was one screen, and is three now, because nearly every reading named it:

| Before | After |
|---|---|
| Battery-র দুই মাথার মধ্যে একটা ঠেলা থাকে, সেটাই current চালায়। এর নাম voltage, মাপা হয় volt বা V-তে। | Charge নিজে থেকে চলে না, battery তাকে ঠেলে। কত জোরে ঠেলে, সেটাই **voltage**। |
| | ছাদের পানির tank ভাবো। Pump পানিকে ওপরে তোলে। যত উঁচুতে তোলে, নামার সময় পানির ঠেলা তত জোরে। [পানিতে দেখো]। |
| | Battery-ও তেমনি charge-কে উঁচুতে তোলে, আর charge নেমে আসতে চায়। তাই ছবিতে battery-রা একটার ওপর আরেকটা। |
| একটা AA battery দেয় 1.5 V। একটার পর একটা বসালে ঠেলা যোগ হয়: [একটা], [দুটো], [চারটা]। | বসাও [একটা], [দুটো], [চারটা], আর দেখো ফোঁটাগুলো কত জোরে ছোটে। |
| | মনে রাখো: যত উঁচু থেকে নামে, ঠেলা তত জোরে, মানে voltage তত বেশি। |
| | *The next screen, "উঁচু মানে আসলে কী?":* energy, which the battery gives to the charge and the charge gives off on its way. Its sentence to keep: voltage হলো battery প্রতিটা charge-কে কতটা শক্তি দেয়। যত বেশি, ঠেলা তত জোরে। |
| ছবিতে রঙই voltage। নীল মানে 0 V, কমলা মানে 6 V, আর মাঝের রংগুলো মাঝের voltage। | *And one more, "কত volt?":* 1.5 V, + and −, why the low end is 0 V, the colours, and in the picture a table: an AA battery 1.5 V, a phone charger 5 V, the battery of a larger robot 12 V, the socket in the wall 230 V, which can kill |

What charge is stands on the screen before.

## Where things are

| Folder | Holds |
|---|---|
| [player/](player/player.js) | the page of a lesson: the three parts, buttons, sliders, answers, both languages, the keyboard. Its head says what a lesson has to do. [number.js](player/number.js) reads what somebody types: 2,200 and 5,00,000 are thousands, 3,5 is 3.5 |
| [drawing/](drawing/draw.js) | what pictures are made of: words, beads, the colour of a voltage, [the robot and its wheel](drawing/robot.js), [the robot arm](drawing/arm.js), [arrows, areas and distances](drawing/force.js), [real parts](drawing/parts.js) such as cells, resistor, LED, gear motor, meter, kitchen scale and a breadboard that knows which of its holes are joined and lights them, [a ring that says how much passes, and small tables](drawing/notes.js), [the signs of a circuit diagram](drawing/symbols.js), [the battery as a ladder of voltage](drawing/ladder.js), [the same loop as water](drawing/water.js), [power and heat](drawing/heat.js), [the stairs of thousands with a row of digits](drawing/stairs.js), [a floor with metres on which it drives, and a stop watch](drawing/lane.js), [squares to count](drawing/squares.js), [one knock a second for the ear](drawing/beat.js), [a balance of numbers](drawing/balance.js), [a motor from the front, one coil between two magnets](drawing/coil.js), [a multimeter that can be worked](drawing/multimeter.js), [a wire that divides and comes together again, with its beads](drawing/fork.js), [a resistor as tall as its volts](drawing/stretch.js), [the scales of a graph, and what helps to read it](drawing/chart.js), and [things taken apart in 3D](drawing/opened.js) |
| [h-bridge/](h-bridge/lesson.js), [voltage-current-resistance/](voltage-current-resistance/lesson.js), [torque/](torque/lesson.js), [power-and-heat/](power-and-heat/lesson.js), [dc-motor/](dc-motor/lesson.js), [series-and-parallel/](series-and-parallel/lesson.js), [units/](units/lesson.js), [proportion/](proportion/lesson.js), [turning-a-formula/](turning-a-formula/lesson.js) | the finished lessons, all written by the rules above. **voltage-current-resistance is the example for the words** |
| [index.js](index.js), [projects.js](projects.js) | the first page: the goal, the way of a project from its idea to the finished robot, the steps along a wire, the projects in small pictures, and all that each step holds. What it says of steps, lessons and projects comes from `list.js` |
| [list.py](list.py) | writes `list.js` from the two plans, so that a title is written in one place only. Run it after every change of these in the plans |
| [needs.js](needs.js) | what has to be known before each lesson. Its test keeps the order of the course right |
| [check.mjs](check.mjs), [pictures.mjs](pictures.mjs) | look for faults on every screen, and take pictures of every screen for whoever reviews it. Both use [browser.mjs](browser.mjs) |
| [reader.md](reader.md) | the test reader: how somebody who knows nothing of the subject reads a lesson before it is called finished |
| [vendor/three/](vendor/three/LICENSE) | three.js 0.188.0, MIT. Loaded only when a screen needs 3D |

## Make a lesson

1. **Look in the [Robotics Wiki](https://github.com/jewel-nath/robotics-wiki) first.** A copy may stand beside this folder as `../robotics-wiki`: read it, change nothing there. What it says is dated and has its sources.

   | The lesson needs | In the wiki |
   |---|---|
   | the idea, the formula, an example, the usual mistakes | `wiki/concepts/` |
   | a sum to compare ours with | `tools/calc/`. The worked example of the concept's page goes into our test |
   | what a real part takes, weighs and costs | `wiki/components/` |
   | how to use a tool, and its traps | `wiki/lab-tools/` |
   | faults to look for in Practice | `wiki/guides/find-a-fault.md` |
   | what somebody can do when they have learned it | "Ready when" on the pages of `wiki/education/` |

   Do not write it again: link the word itself to its page on [the wiki's website](https://jewel-nath.github.io/robotics-wiki/), as the H-bridge does with "driver chip". Single parts such as a resistor, a capacitor or a transistor have no page there (2026-12-25): take those facts from makers' data sheets.
2. **What can somebody do afterwards?** Eight answers to that in `goals.md` of its folder, as [the first lesson has them](voltage-current-resistance/goals.md). Beside it `index.html` (copy h-bridge's), `words.js`, `lesson.js`, its pictures and a small CSS file.
3. **The words first,** in both languages, [written for somebody who knows nothing of it](#write-for-somebody-who-knows-nothing-of-it). `[name:words]` can be pressed, `{name}` is a number that the picture gives back. A screen may have a title, lines, a formula, a sum with one step on each line (`sum`), sliders, a warning, steps to tick, a question, options, a
   number to write, a sentence to keep (`remember`), a question that only some will ask (`aside`), and sources. What stands where on the page: `html()` in [player.js](player/player.js).
4. **The numbers in a file of their own** without any drawing, such as [circuit.js](h-bridge/circuit.js), with a test beside it. Each number says whether it is measured, computed, a maker's figure or assumed, and the last screen tells the learner the same.
   Before a whole explanation stands on an assumed number, look for a better one: "nothing holds the current back, say 1 Ω" gave 4 A for the LED that burns, and the curve in its data sheet gives 310 mA.
5. **The pictures** from `drawing/`. A part that a second lesson could use goes there.
6. **What it builds on** stands in `needs.js`. Is a word of it used that no earlier lesson explains, explain it here or link to its lesson.
7. **A line in `READY`** of `list.py`, then `python lessons/list.py`, and a sentence on what the lesson does in `what` of `index.js`.

## Before a lesson is called finished

- `node --test "lessons/**/*.test.js"` passes: the numbers, the sums that the text does, any wiring that people are asked to build, with the colour of each wire, that both languages have the same parts, and that every colour is one of ours.
- `node lessons/check.mjs` finds no fault. It opens the first page and every screen at eight sizes in both languages and works every button, in about ten seconds for each lesson, in a Chrome without a window. <http://localhost:8771/check.html> does the same where one can watch it; keep its tab in front, because a browser stops the clock of a hidden one. When Windows has "Animation effects" off, browsers ask for less motion; the pictures move all the same, and a button holds them still.
- Whoever made it has looked at every screen in both languages, wide and on a phone's size: `node lessons/pictures.mjs <folder> <lesson> en 390x844`. With `learn`, `practice` or `build` behind it, it takes that part alone, so the three can run at the same time.
- The [test reader](reader.md) can do all eight things that `goals.md` names.
- A person who knows nothing of the subject has read it, and somebody has gone through it on a real phone.
