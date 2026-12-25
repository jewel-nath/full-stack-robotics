# How a lesson is made

Two things decide it: a lesson that many people like, taken apart, and what studies say about learning from pictures that move. Read on 2026-12-25.

## The lesson that people like

[Inverse kinematics](https://www.kuant.space/inverse-kinematics/) by Kuan Yi Wang, a student of computer science, with [its source](https://github.com/AcastaPaloma/inverse-kinematics). The two links are one
work. **The source has no licence, so we take the ideas and copy no code.**

| How it works | Why it is good |
|---|---|
| Two halves: an SO-101 arm in 3D on the left, a drawing by hand with all the mathematics on the right | the formula and the thing it moves are seen together |
| One clock drives both. It has 32 steps of 5 to 15 seconds, 225 seconds in all | each step says one thing |
| A light falls on the part of the drawing that is meant, and the rest turns pale | the eye knows where to look |
| The arm computes with the same solver as the drawing, live | the 0.1768 in the drawing *is* the red arrow on the arm |
| A step can be opened by itself, with a link of its own, and by a click on the drawing | nobody has to begin again |

**What it does not do:** it has no field, no slider and no question. Nobody can move the target, change the damping or test themselves. It is in English,
explains nothing beside the drawing, and takes for granted that one knows matrices.

## What studies say

| Study | Found | Limits |
|---|---|---|
| [SRI, D'Angelo and others, 2014](https://www.sri.com/wp-content/uploads/2022/04/simulations-for-stem-learning-brief.pdf) | lessons with a simulation beat the same lessons without one: g = 0.62, from 46 results. The same simulation with guidance and feedback beats the plain one: g = 0.49, from 50 | pupils up to grade 12 |
| [Hundhausen, Douglas and Stasko, 2002](https://doi.org/10.1006/jvlc.2002.0237) | over 24 experiments, what learners *do* with a moving picture matters more than what it shows | about algorithms; only the summary was read |
| [Shen and Tamkin, 2026](https://www.anthropic.com/research/AI-assistance-coding-skills) | 52 programmers learned a new library. With an AI they reached 50% in the test, by hand 67%. The gap was largest in debugging. Who let the AI do it reached 24 to 39%, who asked it to explain 65 to 86% | the groups by way of use are of 2 to 7 people, and show no cause. The study is by Anthropic, which sells an AI |
| [Bastani and others, 2025](https://knowledge.wharton.upenn.edu/article/without-guardrails-generative-ai-can-harm-education) | nearly 1,000 pupils: with a plain chatbot they practised 48% better, and were 17% worse in the exam without it. A tutor that gave hints and no answers did no such harm | mathematics, one school |

## The rules for our lessons

How a lesson looks, what the colours mean and how the next one is made is in [lessons/README.md](../lessons/README.md).

1. **One question about a real robot** begins each lesson, and one lesson answers one question.
2. **Three parts and no more: Learn, Practice, Build** (Jewel, 2026-12-25, after seeing eight: many steps put people off). One idea at a time inside a part.
3. **A clear moving picture on the left, a little text on the right,** with the same numbers in the picture, the formula and the text. Even lines and an even, large font.
4. **The learner moves it.** The words that name a switch or a part work it, and so does the picture. There is a value to change in every lesson.
5. **Practice is answered in the picture.** Every answer runs there, the wrong ones too: whoever only opens the switches sees the robot fall off the table.
6. **One sum by hand, without AI.** The page checks the result and says what went wrong: multiplied, upside down, or something else.
7. **Then the real thing:** something to build or to measure, with real parts in the picture and the clean diagram beside them, and the measurement compared with the sum.
8. **Flat, and 3D only where it teaches** (Jewel, 2026-12-25): circuits, sums, graphs and instruments are flat. An opened part is in 3D, one piece at a time with
   its name, in the same even colours and lines as the flat pictures.
9. **Both languages from the first day.** In the Bangla text technical words stay English, and each is explained at its first use. Digits are Latin, as
   in formulas, data sheets and code.
10. **It works on a phone** and with a keyboard. The moving picture is the lesson, so it also moves where the system asks for less motion, and a button holds it still.
11. **A formula is tested twice** before it is shown: the [Robotics Wiki](https://github.com/jewel-nath/robotics-wiki)'s 18 calculators are, so lessons use those where they fit.

**A topic gets such a lesson** when something cannot be seen with the eye, or when changing a number changes the picture. Git, installing programs, or where a button is in
KiCad do not: for those we point to the best course of the wiki's list.

## What the browser can use

| Part | For | State |
|---|---|---|
| [three.js](https://threejs.org/) | robots in 3D | MIT. The wiki's website uses it already |
| SVG and canvas, by hand | forces, circuits, curves | nothing to install |
| [SO-101 model](https://github.com/google-deepmind/mujoco_menagerie/tree/main/robotstudio_so101) | the arm of most lessons | Apache-2.0 |
| [MuJoCo in the browser](https://github.com/google-deepmind/mujoco/tree/main/wasm) | lessons that need real physics | from its makers, who still call it work in progress |
| [EEcircuit](https://github.com/eelab-dev/EEcircuit) | real circuit simulation with ngspice | MIT. Whether its engine can be used alone is not checked |
| [PhET](https://phet.colorado.edu/en/licensing) | to link to, until our own lesson is there: circuits, forces, torque, springs. 106 of its simulations exist in Bangla | CC BY-NC 4.0: free only where no money is earned. For anything commercial its makers sell a licence |
| [Falstad's circuit simulator](https://www.falstad.com/circuit/) and [Ciechanowski's lessons](https://ciechanow.ski/gears/) | to link to | the pages allow no copying: the first names no licence, the second is under copyright |
