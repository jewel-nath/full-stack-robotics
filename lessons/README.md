# The lessons

Interactive lessons in Bangla and English. The look was chosen by Jewel on 2026-12-25 out of four ([the other three](../mockups/index.html)): *the colour is the voltage, one idea on each screen*.

**See them:** `python -m http.server 8771 --bind 127.0.0.1 --directory lessons`, then open <http://localhost:8771>. They need a server because the scripts are modules. Nothing has to be built.

## The look, the same in every lesson

- **Picture on the left, words on the right.** One idea on each screen, at most three short paragraphs.
- **Three parts:** Learn on light blue, Practice on light yellow, Build on light green. A thin line shows how much is left.
- **The words work the picture.** What can be pressed in the text stands in a frame, and turns yellow when it is on.
- **Flat pictures,** also of real parts. 3D only where a flat picture cannot teach the thing, such as a motor that is taken apart, with the same colours and lines.
- **Hind Siliguri** in one size for reading, 21 px on a computer and 19 px on a phone. Digits are Latin, as in formulas and data sheets.

**A colour means the same thing everywhere:**

| Colour | Means | Electronics | Mechanics | Robot software |
|---|---|---|---|---|
| Orange, `--warm` | one of two opposites | the battery's full voltage, plus, 1 | the load, what pulls | what is wanted |
| Blue, `--cool` | the other one | 0 V, 0 | what holds against it | what is measured |
| Violet and rose, `tint()` in [draw.js](drawing/draw.js) | between the two | a voltage in between, such as after a resistor | | |
| White beads | something that flows | current | | messages |
| Yellow, `--lit` | can be pressed and is on | | | |
| Red, `--danger` | danger, and nothing else | a short, too much current | it breaks, it falls | it crashes |
| Grey, `--loose` | joined to nothing | a loose wire | | |
| Green, `--good` | the answer is right | | | |

The column for robot software is a proposal until the first lesson there is made. A real part keeps its real colours, such as the rings of a resistor or the red lead of a meter.

**Voltage is a height** where a circuit is explained: the battery is a ladder, and a turning motor holds a cell of its own against it, its back-EMF (`ladder()` and `tower()` in [ladder.js](drawing/ladder.js)).

**Torque is an area:** a rectangle as wide as the distance to the side and as high as the weight, orange for what pulls and blue for what holds (`area()` in [force.js](drawing/force.js)).

**Power is an area too:** as high as the voltage and as wide as the current, in the colours of the voltage (`powerArea()` in [heat.js](drawing/heat.js)). **Heat is waves:** in ink as long as a part can bear it, in red when it cannot.

## Where things are

| Folder | Holds |
|---|---|
| [player/](player/player.js) | the page of a lesson: the three parts, buttons, sliders, answers, both languages, the keyboard. Its head says what a lesson has to do |
| [drawing/](drawing/draw.js) | what pictures are made of: words, beads, the colour of a voltage, [the robot and its wheel](drawing/robot.js), [the robot arm](drawing/arm.js), [arrows, areas and distances](drawing/force.js), [real parts](drawing/parts.js) such as breadboard, cells, resistor, LED, gear motor, meter and kitchen scale, [the signs of a circuit diagram](drawing/symbols.js), [the battery as a ladder of voltage](drawing/ladder.js), [power and heat](drawing/heat.js), and [things taken apart in 3D](drawing/opened.js) |
| [h-bridge/](h-bridge/lesson.js), [voltage-current-resistance/](voltage-current-resistance/lesson.js), [torque/](torque/lesson.js), [power-and-heat/](power-and-heat/lesson.js), [dc-motor/](dc-motor/lesson.js) | the finished lessons, and the examples for the next ones |
| [list.py](list.py) | writes `list.js` from the two plans, so that a title is written in one place only |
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
2. **A folder** with `index.html` (copy h-bridge's), `words.js`, `lesson.js`, its pictures and a small CSS file.
3. **The words first,** in both languages. `[name:words]` can be pressed, `{name}` is a number that the picture gives back. A screen may have a title, lines, a formula, sliders, a question, options, a number to write, steps to tick, a warning, a question that only some will ask (`aside`), and sources.
4. **The numbers in a file of their own** without any drawing, such as [circuit.js](h-bridge/circuit.js), with a test beside it. Each number says whether it is measured, computed, a maker's figure or assumed, and the last screen tells the learner the same.
5. **The pictures** from `drawing/`. A part that a second lesson could use goes there.
6. **A line in `READY`** of `list.py`, then `python lessons/list.py`, and a sentence on what the lesson does in `what` of `index.js`.

## Before a lesson is called finished

- `node --test "lessons/**/*.test.js"` passes: the numbers, and any wiring that people are asked to build.
- `node lessons/check.mjs` finds no fault. It opens every screen at seven sizes in both languages and works every button, in about ten seconds for each lesson, in a Chrome without a window. <http://localhost:8771/check.html> does the same where one can watch it; keep its tab in front, because a browser stops the clock of a hidden one. When Windows has "Animation effects" off, browsers ask for less motion; the pictures move all the same, and a button holds them still.
- Somebody has gone through it on a real phone.
