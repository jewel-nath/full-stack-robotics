# Make a lesson

The [course](course.en.md#3-the-sixteen-steps) names 147 lessons. Take one that is not made yet and say so in an [issue](https://github.com/jewel-nath/full-stack-robotics/issues), so that two people do not make the same. Read first [how the lessons look](look.md) and [how they are written](words.md). The example to follow is [voltage, current, resistance](../lessons/voltage-current-resistance/lesson.js).

`npm start` shows the lessons at <http://localhost:8771>. Nothing has to be built: change a file and load the page again.

## Step by step

1. **Look in the [Robotics Wiki](https://robotics-wiki.jewelnath.dev/) first.** What it says is dated and has its sources. Do not write it again: link the word itself to its page there, as the H-bridge does with "driver chip".

   | The lesson needs | In the wiki |
   |---|---|
   | the idea, the formula, an example, the usual mistakes | `wiki/concepts/` |
   | a sum to compare ours with | `tools/calc/`. The worked example of the concept's page goes into our test |
   | what a real part takes, weighs and costs | `wiki/components/`. For single parts, such as a resistor or a transistor, take the maker's data sheet |
   | how to use a tool, and its traps | `wiki/lab-tools/` |
   | faults to look for in Practice | `wiki/guides/find-a-fault.md` |
   | what somebody can do when they have learned it | "Ready when" on the pages of `wiki/education/` |

2. **What can somebody do afterwards?** Write eight answers to that in `goals.md` of the lesson's folder, as [the first lesson has them](../lessons/voltage-current-resistance/goals.md). Beside it go `index.html` (copy h-bridge's), `words.js`, `lesson.js`, its pictures and a small CSS file.
3. **The words first,** in both languages. `[name:words]` can be pressed, `{name}` is a number that the picture gives back. A screen may have a title, lines, a formula, a sum with one step on each line (`sum`), sliders, a warning, steps to tick, a question, options, a number to write, a sentence to keep (`remember`), a question that only some will ask (`aside`), and sources. What stands where on the page: `html()` in [player.js](../lessons/player/player.js).
4. **The numbers in a file of their own** without any drawing, such as [circuit.js](../lessons/h-bridge/circuit.js), with a test beside it. Each number says whether it is measured, computed, a maker's figure or assumed, and the last screen tells the learner the same. Before a whole explanation stands on an assumed number, look for a better one.
5. **The pictures** from [drawing/](../lessons/drawing/draw.js). A part that a second lesson could use goes there.
6. **What it builds on** stands in [needs.js](../lessons/needs.js). Is a word used that no earlier lesson explains? Explain it here, or link to its lesson.
7. **Put it on the first page:** a line in `READY` of [tools/list.js](../tools/list.js), then `npm run list`, its best screen in `MOMENTS` of [tools/cards.js](../tools/cards.js), then `npm run cards <lesson>` for its picture, and a sentence on what the lesson does in `what` of [index.js](../lessons/index.js). The same sentence in Bangla is the description in the head of its `index.html`, for chats and search engines. Its name goes into the table of [lessons/README.md](../lessons/README.md) and into the [README](../README.md) too.

## Before it is finished

- [ ] `npm test` passes: the numbers, the sums that the text does, any wiring that people are asked to build, with the colour of each wire, that both languages have the same parts, and that every colour is one of ours.
- [ ] `npm run check <lesson>` finds no fault. It opens every screen at eight sizes in both languages and works every button, in about ten seconds. With `npm start`, <http://localhost:8771/check/> does the same where one can watch it.
- [ ] You have looked at every screen in both languages, wide and on a phone's size: `npm run pictures <folder> <lesson> en 390x844` takes them all.
- [ ] The [test reader](test-reader.md) can do all eight things that `goals.md` names.
- [ ] A person who knows nothing of the subject has read it, on a real phone too, and somebody has done its Build part by hand. Until then `goals.md` says that this is still to be done.

## Where things are

| Folder | Holds |
|---|---|
| `lessons/<name>/` | one lesson: its words, its pictures, its numbers with their test, and its goals |
| [lessons/player/](../lessons/player/player.js) | the page of a lesson: the three parts, buttons, sliders, answers, both languages, the keyboard. The head of `player.js` says what a lesson has to do. [number.js](../lessons/player/number.js) reads what somebody types: 2,200 and 5,00,000 are thousands, 3,5 is 3.5. [memory.js](../lessons/player/memory.js) keeps in the learner's own browser how far they have come. [count.js](../lessons/player/count.js) counts how often a screen is opened, without names, and only on the published site. [tell.js](../lessons/player/tell.js) is the box behind “Not clear?”: what somebody writes there goes to a server at jewelnath.dev, which takes it from the published site only |
| [lessons/drawing/](../lessons/drawing/draw.js) | what pictures are made of |
| [lessons/index.js](../lessons/index.js), [projects.js](../lessons/projects.js) | the first page. What it says of steps, lessons and projects comes from `list.js`, which is written from the two pages of the course |
| [lessons/vendor/three/](../lessons/vendor/three/LICENSE) | three.js 0.188.0, MIT. Loaded only when a screen needs 3D |
| [tools/](../tools/check.js) | the server, the check, the pictures and the index. `npm run` lists them |
| [tests/](../tests/words.test.js) | what holds for all lessons: their words, their colours, their order and the heads of their pages |

**In `drawing/` there are already:** [the robot, a flat one with a battery to move, and its wheel](../lessons/drawing/robot.js), [the robot arm](../lessons/drawing/arm.js), [arrows, areas and distances](../lessons/drawing/force.js), [the line round a thing that is cut free](../lessons/drawing/cut.js), [real parts](../lessons/drawing/parts.js) such as cells, resistor, LED, gear motor, meter, kitchen scale and a breadboard that knows which of its holes are joined, [a ring that says how much passes, and small tables](../lessons/drawing/notes.js), [the signs of a circuit diagram](../lessons/drawing/symbols.js), [the battery as a ladder of voltage](../lessons/drawing/ladder.js), [the same loop as water](../lessons/drawing/water.js), [power and heat](../lessons/drawing/heat.js), [the stairs of thousands](../lessons/drawing/stairs.js), [a floor with metres, from the side or on end beside a graph, and a stop watch](../lessons/drawing/lane.js), [squares to count](../lessons/drawing/squares.js), [one knock a second for the ear](../lessons/drawing/beat.js), [a balance of numbers](../lessons/drawing/balance.js), [a motor from the front](../lessons/drawing/coil.js), [a multimeter that can be worked](../lessons/drawing/multimeter.js), [a wire that divides and comes together again](../lessons/drawing/fork.js), [a resistor as tall as its volts](../lessons/drawing/stretch.js), [the wire between two resistors, which finds its height by itself](../lessons/drawing/middle.js), [the same as water in a glass tube](../lessons/drawing/level.js), [a loop that is rolled out into a line](../lessons/drawing/walk.js), [wires that meet at one junction](../lessons/drawing/crossing.js), [beads on wires that divide and meet](../lessons/drawing/net.js), [a microcontroller with its pin, and a distance sensor](../lessons/drawing/chip.js), [a potentiometer, opened and closed](../lessons/drawing/knob.js), [the scales of a graph](../lessons/drawing/chart.js), [squared paper with a pencil, and the squares below a line](../lessons/drawing/sheet.js), [a floor from above with the axes of a frame](../lessons/drawing/frame.js), [papers above each other with one scene for each screen](../lessons/drawing/papers.js), [a cup of tea](../lessons/drawing/cup.js), [two kinds of capacitor](../lessons/drawing/capacitor.js), [a bar that bends, stretches or folds, a wall that holds it, and a weight on it](../lessons/drawing/bar.js), [a spring](../lessons/drawing/spring.js), [a hand that pulls something up and down, by finger, mouse or keys](../lessons/drawing/pull.js), [a bottle that fills](../lessons/drawing/bottle.js), [a door](../lessons/drawing/door.js), [a hand](../lessons/drawing/hand.js), and [things taken apart in 3D](../lessons/drawing/opened.js).
