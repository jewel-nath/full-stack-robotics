# In which order the lessons are learned

Jewel asked on 2026-12-25: is the order right, are the names right, and is everything covered? This page says how it was checked and what came out. Jewel settled the order the same day.

## How it was checked

1. **What does each lesson need?** [needs.js](../lessons/needs.js) names, for each of the 147 lessons, the lessons it builds on. A [test](../lessons/needs.test.js) fails when a lesson needs what is taught
   later, or when a new lesson says nothing.
2. **What do others do?** Two universities with a bachelor's degree in robotics, below.
3. **Is anything missing?** The list of topics that Jewel wrote on the first day, from planning to deployment, laid beside the steps.

## What was wrong in the order before

| Found | So |
|---|---|
| Planning was step 3. Its block diagram and its component selection needed the microcontroller and the encoder, which came in step 4 | System design is step 8, after motors, sensors, microcontroller and board, and right before the first whole robot |
| The multimeter was lesson 26 of electronics, and the first lesson measures already | it is lesson 2 |
| 13 things were needed and taught nowhere: turning a formula round, sine and cosine, rate of change, adding up, exponential, waves, matrix, frames, probability, magnet and current, memory and pointers, bits, two jobs at once | Mathematics and physics became a step with 16 lessons, Programming one with 3 |
| Microcontrollers and sensors stood under "software" | they are step 5. Three lessons on sensors were added: IMU, distance, calibration |
| Heat stood among bending and breaking | it stands with energy |
| Flying and walking were in no step, but EduBot has a Drone and a Dog | steps 13 and 14 |
| Nobody taught how to read a datasheet, which component selection rests on | the last lesson of electronics |

## The order now, and why

| Part | Steps | Why here |
|---|---|---|
| The foundations | 1 electronics, 2 mechanics, 3 mathematics and physics, 4 programming | 1, 2 and 3 go side by side and need each other: torque needs the sine, the DC motor needs torque. Nobody has to finish the mathematics first |
| One joint, then the plan of a whole robot | 5 microcontroller and sensors, 6 motor control, 7 PCB design, 8 system design | a joint has all of it in it. Whoever has built one knows the parts, and can plan a robot |
| Whole robots | 9 ROS 2 and simulation, 10 mobile robot, 11 arm, 12 AI and robot learning | the planned robot drives in simulation first. The arm needs the frames of step 9, and the robot that learns needs the arm |
| Flying, walking and a product | 13 drone, 14 walking robot, 15 integration, test and safety, 16 product | 13 and 14 can be left out. Testing each step begins in the step itself; 15 is the whole robot, written down |

**Names:** a step is called what books, courses and data sheets call it, so that one can look it up: "Mobile robot and navigation" in place of "A robot that drives itself".

## Two degrees in robotics beside it

| | Begins with | Then | The whole robot |
|---|---|---|---|
| [University of Michigan](https://robotics.umich.edu/academics/undergraduate/program-requirements) | [linear algebra with robots](https://robotics.umich.edu/news/2020/now-available-robotics-101-online), which asks for no calculus and no programming, and an introduction to AI and programming | building robots that move, sensors and signals, control, mapping and navigation | a team designs one, in one of the last courses |
| [Worcester Polytechnic Institute](https://www.wpi.edu/academics/calendar-courses/course-descriptions/17991/robotics-engineering) | embedded systems, statics and CAD, recommended before the first of the four main courses. "Embedded Systems for Robotics" is a course of its own | mechanics and actuation, sensing and perception, manipulation, navigation | not looked up |

**What agrees:** foundations first, embedded systems by themselves, sensors before navigation, the design of a whole system late. **What differs:** WPI teaches the arm before navigation. We drive first, as EduBot does; by what the
lessons need, both would work.

## Mathematics for those who are weak in it

| Source | Says | Limits |
|---|---|---|
| [Hodgen and others, 2018](https://cris.brighton.ac.uk/ws/files/492229/EEF_Maths_Evidence_Review.pdf), a review for the Education Endowment Foundation | things one can touch help, when the teaching makes clear how they stand for the idea, and when they are left behind in time (strong evidence). Pictures help too (medium) | pupils of 7 to 14 |
| [Klingbeil and others, 2011](https://peer.asee.org/18990.pdf), the Wright State model | engineers teach only the mathematics that the engineering courses use, with experiments. Of those who took the course 23% had their degree after 4 years, of the others less than 8% | students chose it themselves, and there is no control group: a sign, not a proof |

**So each lesson of step 3** goes from a thing to its picture to the formula, and says each time what stands for what. A lesson of another step that needs one of them links to it at the very word. Whoever can answer the questions of
the practice part goes on.

## Limits

- What a lesson needs is our own judgement, not a measurement. The test finds what contradicts the list, not what the list forgot.
- No learner has gone this way yet. Where people get stuck will correct it.
