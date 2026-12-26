# Why the lessons are as they are

What decides it: one lesson that many people like, taken apart, and what studies say about learning from pictures that move. Read in December 2026.

## A lesson that people like

[Inverse kinematics](https://www.kuant.space/inverse-kinematics/) by Kuan Yi Wang, a student of computer science, with [its source](https://github.com/AcastaPaloma/inverse-kinematics). The source has no licence, so we take the ideas and copy no code.

| How it works | Why it is good |
|---|---|
| Two halves: an SO-101 arm in 3D on the left, a drawing by hand with all the mathematics on the right | the formula and the thing it moves are seen together |
| One clock drives both. It has 32 steps of 5 to 15 seconds, 225 seconds in all | each step says one thing |
| A light falls on the part of the drawing that is meant, and the rest turns pale | the eye knows where to look |
| The arm computes with the same solver as the drawing, live | the 0.1768 in the drawing *is* the red arrow on the arm |
| A step can be opened by itself, with a link of its own, and by a click on the drawing | nobody has to begin again |

**What it leaves open:** it has no field, no slider and no question. Nobody can move the target, change the damping or test themselves. Here ours begin.

## What studies say

| Study | Found | Limits |
|---|---|---|
| [SRI, D'Angelo and others, 2014](https://www.sri.com/wp-content/uploads/2022/04/simulations-for-stem-learning-brief.pdf) | lessons with a simulation beat the same lessons without one: g = 0.62, from 46 results. The same simulation with guidance and feedback beats the plain one: g = 0.49, from 50 | pupils up to grade 12 |
| [Hundhausen, Douglas and Stasko, 2002](https://doi.org/10.1006/jvlc.2002.0237) | over 24 experiments, what learners *do* with a moving picture matters more than what it shows | about algorithms; only the summary was read |
| [Shen and Tamkin, 2026](https://www.anthropic.com/research/AI-assistance-coding-skills) | 52 programmers learned a new library. With an AI they reached 50% in the test, by hand 67%. The gap was largest in debugging. Who let the AI do it reached 24 to 39%, who asked it to explain 65 to 86% | the groups by way of use are of 2 to 7 people, and show no cause. The study is by Anthropic, which sells an AI |
| [Bastani and others, 2025](https://knowledge.wharton.upenn.edu/article/without-guardrails-generative-ai-can-harm-education) | nearly 1,000 pupils: with a plain chatbot they practised 48% better, and were 17% worse in the exam without it. A tutor that gave hints and no answers did no such harm | mathematics, one school |
| [Hodgen and others, 2018](https://cris.brighton.ac.uk/ws/files/492229/EEF_Maths_Evidence_Review.pdf), a review for the Education Endowment Foundation | in mathematics, things one can touch help, when the teaching makes clear how they stand for the idea, and when they are left behind in time (strong evidence). Pictures help too (medium) | pupils of 7 to 14 |
| [Klingbeil and others, 2011](https://peer.asee.org/18990.pdf), the Wright State model | engineers teach only the mathematics that the engineering courses use, with experiments. Of those who took the course 23% had their degree after 4 years, of the others less than 8% | students chose it themselves, and there is no control group: a sign, not a proof |

## What follows for our lessons

1. **One question about a real robot** begins each lesson, and one lesson answers one question.
2. **Three parts and no more: Learn, Practice, Build.** Many steps put people off.
3. **The same numbers** in the picture, the formula and the text.
4. **The learner moves it.** The words that name a switch or a part work it, and so does the picture. There is a value to change in every lesson.
5. **Practice is answered in the picture.** Every answer runs there, the wrong ones too: whoever only opens the switches sees the robot fall off the table.
6. **One sum by hand, without an AI.** The page checks the result and says what went wrong: multiplied, upside down, or something else.
7. **Then the real thing:** something to build or to measure, and the measurement compared with the sum.
8. **It works on a phone** and with a keyboard.
9. **A formula is tested twice** before it is shown: the [Robotics Wiki](https://jewel-nath.github.io/robotics-wiki/)'s calculators are, so lessons use those where they fit.
10. **Mathematics goes from a thing to its picture to the formula,** and says each time what stands for what. Whoever can answer the questions of its Practice goes on.

**A topic gets a lesson** when something cannot be seen with the eye, or when changing a number changes the picture. Git, installing programs, or where a button is in KiCad do not: for those the course points to the best one of the wiki's list.

## The order of the lessons

[needs.js](../lessons/needs.js) names, for each of the 147 lessons, the lessons it builds on. A [test](../tests/needs.test.js) fails when a lesson needs what is taught later, or when a new lesson says nothing.

| Part | Steps | Why here |
|---|---|---|
| The foundations | 1 electronics, 2 mechanics, 3 mathematics and physics, 4 programming | 1, 2 and 3 go side by side and need each other: torque needs the sine, the DC motor needs torque. Nobody has to finish the mathematics first. The multimeter is lesson 2, because one measures from the first lesson on, and reading a datasheet the last of electronics, because component selection rests on it |
| One joint, then the plan of a whole robot | 5 microcontroller and sensors, 6 motor control, 7 PCB design, 8 system design | a joint has all of it in it. Whoever has built one knows the parts, and can plan a robot |
| Whole robots | 9 ROS 2 and simulation, 10 mobile robot, 11 arm, 12 AI and robot learning | the planned robot drives in simulation first. The arm needs the frames of step 9, and the robot that learns needs the arm |
| Flying, walking and a product | 13 drone, 14 walking robot, 15 integration, test and safety, 16 product | 13 and 14 can be left out. Testing each step begins in the step itself; 15 is the whole robot, written down |

**Names:** a step is called what books, courses and data sheets call it, so that one can look it up.

**Two degrees in robotics beside it:**

| | Begins with | Then | The whole robot |
|---|---|---|---|
| [University of Michigan](https://robotics.umich.edu/academics/undergraduate/program-requirements) | [linear algebra with robots](https://robotics.umich.edu/news/2020/now-available-robotics-101-online), which asks for no calculus and no programming, and an introduction to AI and programming | building robots that move, sensors and signals, control, mapping and navigation | a team designs one, in one of the last courses |
| [Worcester Polytechnic Institute](https://www.wpi.edu/academics/calendar-courses/course-descriptions/17991/robotics-engineering) | embedded systems, statics and CAD, recommended before the first of the four main courses. "Embedded Systems for Robotics" is a course of its own | mechanics and actuation, sensing and perception, manipulation, navigation | not looked up |

They agree with ours on foundations first, embedded systems by themselves, sensors before navigation, and the design of a whole system late. WPI teaches the arm before navigation, and we drive first; by what the lessons need, both would work.

## Limits

- What a lesson needs is our own judgement, not a measurement. The test finds what contradicts the list, not what the list forgot.
- No learner has gone this way yet. Where people get stuck will correct it.
