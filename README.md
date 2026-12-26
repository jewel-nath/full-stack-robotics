# Full Stack Robotics

**From programmer to full stack robotics engineer, by building.** A free course in Bangla and English, with interactive lessons: one idea on each screen, in pictures that you can move.

**Programmer থেকে full stack robotics engineer, বানাতে বানাতে।** বাংলা আর English-এ একটা free course, সাথে interactive lesson: প্রতিটা screen-এ একটা কথা, আর ছবি নেড়ে শেখা।

**Open the lessons · Lesson-গুলো খোলো: [robotics.jewelnath.dev](https://robotics.jewelnath.dev/)**

[![A screen of the first lesson: on the left a circuit with four batteries, a resistor and a shining LED, on the right the words that explain it](docs/lesson.jpg)](https://robotics.jewelnath.dev/voltage-current-resistance/)

## The course

You learn to understand the whole of a robot project yourself: idea, concept, planning, component selection, mechanical and electrical design, software and test, up to the finished robot. There are sixteen steps with 147 lessons, and at the end of each step you build something, from one motor to a product. Pictures first, formulas later, and no expensive AI needed.

| Part | Steps |
|---|---|
| The foundations | electronics · mechanics · mathematics and physics · programming |
| One joint, then the plan of a whole robot | microcontroller and sensors · motor control · PCB design · system design |
| Whole robots | ROS 2 and simulation · mobile robot and navigation · robot arm · AI and robot learning |
| Flying, walking and a product of your own | drone · walking robot · integration, test and safety · product |

What you learn in each step, how deep, and what you build: **[the whole course in English](docs/course.en.md)** · **[পুরো course বাংলায়](docs/course.bn.md)**

**Thirteen lessons are ready:** voltage, current, resistance · multimeter · power and heat · series and parallel · KCL and KVL · voltage divider · H-bridge · DC motor · torque · units · proportion · turning a formula round · reading a graph. They are new: so far only test readers have read them, and those were AI agents. No person has, and nobody has done a Build part by hand.

## Take part

- **Is something hard to understand, or wrong?** [Write it here](https://github.com/jewel-nath/full-stack-robotics/issues/new?template=stuck.yml), with the link of the screen. One sentence is enough. This helps most of all.
- **Do you want to mend something, or make a lesson?** [CONTRIBUTING.md](CONTRIBUTING.md) says how, with an AI agent of your own or without one.

**যোগ দাও:** কোথাও বুঝতে না পারলে বা ভুল পেলে [এখানে লেখো](https://github.com/jewel-nath/full-stack-robotics/issues/new?template=stuck.yml), বাংলাতেই, screen-টার link সহ। এক লাইনই যথেষ্ট, আর এটাই সবচেয়ে বড় সাহায্য। নিজে কিছু ঠিক করতে বা lesson বানাতে চাইলে [CONTRIBUTING.md](CONTRIBUTING.md) দেখো।

## In this repository

| Folder | Holds |
|---|---|
| [lessons/](lessons/README.md) | the website: the first page and the lessons |
| [docs/](docs/make-a-lesson.md) | the course in [English](docs/course.en.md) and [Bangla](docs/course.bn.md), [how a lesson is made](docs/make-a-lesson.md), [how it looks](docs/look.md), [how it is written](docs/words.md), and [why](docs/evidence.md) |
| [tools/](tools/check.js), [tests/](tests/words.test.js) | a server for your own computer, and what checks every screen, every number and both languages |

`npm start` shows the lessons on your own computer. It needs [Node 22 or newer](https://nodejs.org), and nothing has to be installed or built.

**This project stands alone.** It belongs to no company, and this folder is all you need. The [Robotics Wiki](https://github.com/jewel-nath/robotics-wiki) is a project of its own too: parts, prices, courses, guides and calculators for whoever builds a robot. The lessons take their facts from there and link to it.

**Licence:** [Apache-2.0](LICENSE). What comes from others is named in [NOTICE](NOTICE).
