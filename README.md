# Full Stack Robotics

**From programmer to full stack robotics engineer, by building.** A free course in Bangla and English, with interactive lessons: one idea on each screen, in pictures that you can move.

**Open the lessons: [robotics.jewelnath.dev](https://robotics.jewelnath.dev/)**

[![A screen of the first lesson: on the left a circuit with four batteries, a resistor and a shining LED, on the right the words that explain it](docs/lesson.jpg)](https://robotics.jewelnath.dev/voltage-current-resistance/)

## The course

You learn to understand the whole of a robot project yourself: idea, concept, planning, component selection, mechanical and electrical design, software and test, up to the finished robot. There are sixteen steps with 147 lessons, and at the end of each step you build something, from one motor to a product. Pictures first, formulas later, and no expensive AI needed.

| Part | Steps |
|---|---|
| The foundations | electronics · mechanics · mathematics and physics · programming |
| One joint, then the plan of a whole robot | microcontroller and sensors · motor control · PCB design · system design |
| Whole robots | ROS 2 and simulation · mobile robot and navigation · robot arm · AI and robot learning |
| Flying, walking and a product of your own | drone · walking robot · integration, test and safety · product |

What you learn in each step, how deep, and what you build: **the whole course in [English](docs/course.en.md) and in [Bangla](docs/course.bn.md)**

**Eighty-four lessons are ready:** voltage, current, resistance · multimeter · power and heat · series and parallel · KCL and KVL · voltage divider · ground · capacitor · inductor · filter · oscilloscope and logic analyzer · diode and LED · MOSFET · flyback diode · op-amp · logic level and pull-up · PWM · ADC · UART, I2C, SPI · CAN · H-bridge · DC motor · stepper, servo, BLDC · LDO and buck converter · battery · fuse, wire and protection · noise and decoupling · reading a datasheet · force and vectors · torque · free-body diagram · centre of mass · friction · motion and F = m·a · moment of inertia · energy and power · heat and heat sink · springs and vibration · stress and strain · bending · torsion, shear, buckling · stress concentration and fatigue · safety factor · choosing a material · shaft and bearing · screws and inserts · linkage and gripper · CAD · fits, tolerances and GD&T · design for 3D printing · CNC, laser, sheet metal, injection moulding · FEA · units · proportion · turning a formula round · reading a graph · angle, sine and cosine · places and frames · matrix · rate of change · adding up · what comes to rest slowly · waves and frequency · magnet and current · distance from sound and light · mean and spread · probability · one line out of many measurements · variables, memory and pointers · bits, bytes and hex · two jobs at once: loops and time · the inside of a microcontroller · from timer to PWM · interrupt · IMU · distance sensors · sensor calibration · state machine and watchdog · the inside of a board · from symbol to footprint to track · placement · return path · how wide a trace · thermal vias. They are new: so far only test readers have read them, and those were AI agents. No person has, and nobody has done a Build part by hand.

## Take part

- **Is something hard to understand, or wrong?** Press “Feedback” below the screen and say so, in Bangla or in English. One sentence is enough, and you need no account. This helps most of all. With an account on GitHub you can also [write it here](https://github.com/jewel-nath/full-stack-robotics/issues/new?template=stuck.yml).
- **Do you want to mend something, or make a lesson?** [CONTRIBUTING.md](CONTRIBUTING.md) says how, with an AI agent of your own or without one.

## In this repository

| Folder | Holds |
|---|---|
| [lessons/](lessons/README.md) | the website: the first page, the list of lessons, the guide, and the lessons |
| [docs/](docs/make-a-lesson.md) | the course in [English](docs/course.en.md) and [Bangla](docs/course.bn.md), [how a lesson is made](docs/make-a-lesson.md), [how it looks](docs/look.md), [how it is written](docs/words.md), and [why](docs/evidence.md) |
| [tools/](tools/check.js), [tests/](tests/words.test.js) | a server for your own computer, and what checks every screen, every number and both languages |

`npm start` shows the lessons on your own computer. It needs [Node 22 or newer](https://nodejs.org), and nothing has to be installed or built.

**This project stands alone.** It belongs to no company, and this folder is all you need. The [Robotics Wiki](https://github.com/jewel-nath/robotics-wiki) is a project of its own too: parts, prices, courses, guides and calculators for whoever builds a robot. The lessons take their facts from there and link to it.

**Licence:** [Apache-2.0](LICENSE). What comes from others is named in [NOTICE](NOTICE).
