# Full Stack Robotics: the plan

**State:** version 7, 2026-12-26. The order and the names of the sixteen steps are decided ([how they were checked](research/lesson-order.md)), and so are the three parts of a lesson, the look and the 16 tasks of PCB design. Ten lessons are made: in electronics voltage, current, resistance; the multimeter; power and heat; series and parallel; the H-bridge; and the DC motor. In mechanics torque. In mathematics units, proportion and turning a formula round. [বাংলা](plan.bn.md)

**For whom:** somebody who wants to build a robot from the first idea to the end. A programmer, for example, who knows nothing of electronics and mechanics and has not done mathematics or physics for years. The lessons are written for that person.

**The goal:** to understand the whole of a robot project yourself, from the idea and the concept through planning, component selection, mechanical and electrical design, software and test to the finished robot. To be able to review your own design, and to check it by measuring.

**At the end you hold** projects that you built yourself and can put into your CV with confidence, and the answer to any question about them in an interview. The same path becomes interactive lessons for everybody, in Bangla and English.

[The sixteen steps](#3-the-sixteen-steps) · [Electronics](#step-1-electronics-basics) · [Mechanics](#step-2-mechanical-basics) · [Mathematics and physics](#step-3-mathematics-and-physics) · [PCB](#step-7-pcb-design) · [Lessons](#5-what-a-lesson-looks-like) · [Rules for AI](#6-rules-for-learning-with-ai) · [Tools](#7-which-tools) · [Jobs](#8-getting-a-job) · [Jewel's own path](#9-jewels-own-path) · [Decided and open](#10-what-is-decided-and-what-is-open)

## 1. Three ideas

1. **Understood by yourself, made by your own hand.** Whether this motor is enough, whether the part will break and why the board gets hot, you will know. All of the work can be done with free tools, and none of it needs an expensive AI.
2. **The basics come first, and all of them.** Each topic of electronics, mechanics, mathematics and physics is first seen, then computed by yourself, then measured by hand. Weak at mathematics is no obstacle: pictures first, formulas later.
3. **Each step ends with something you built.** The first big one is a joint. It has the motor, gears, bearing, driver, encoder and PID in it. Understand one joint fully, and an arm is six of them and a mobile robot two.

## 2. How deep each thing goes

| Level | Means | How you see that you have it |
|---|---|---|
| **A: I can do it** | I compute it, explain it and debug it myself | you can teach it to somebody at a whiteboard in 10 minutes |
| **B: I can judge it** | somebody else or a tool makes it. I give the spec in numbers, find the mistakes and measure | you find the fault that somebody hid in a design |
| **C: I know of it** | I know what it is, when it is needed and where to look | you can start with it within a day when you need it |

Making everything an A never ends. For interviews level A matters most.

## 3. The sixteen steps

| Step | What you learn | What you build at the end | Hours |
|---|---|---|---|
| **The foundations** | | | |
| [1. Electronics basics](#step-1-electronics-basics) | from voltage to motor, battery and protection: 28 lessons | circuits on a breadboard whose measurements agree with your sums | 90 |
| [2. Mechanical basics](#step-2-mechanical-basics) | from force to strength, gears, CAD and making: 27 lessons | an arm that you drew and printed, and that bears its load | 100 |
| [3. Mathematics and physics](#step-3-mathematics-and-physics) | units, formulas, graphs, sine and cosine, rate of change, matrix, probability: from the very beginning, in pictures | a graph that you measured yourself and that foretells the next measurement | 40 |
| [4. Programming](#step-4-programming) | Python, C++, Linux, Git, memory and bits | a program that reads the measurements of a motor and draws their graph | 30 |
| **One joint, then the plan of a whole robot** | | | |
| [5. Microcontroller and sensors](#step-5-microcontroller-and-sensors) | timer, interrupt, encoder, IMU, distance sensor, calibration, RTOS | an ESP32 that turns a motor and stops it by itself in danger | 60 |
| [6. Motor control](#step-6-motor-control) | PID, cascaded loop, FOC | **One Joint:** a motor and an arm that stops at the right angle | 70 |
| [7. PCB design](#step-7-pcb-design) | from requirement to bring-up: 16 tasks | a small board, then the **Joint Board** | 100 |
| [8. System design: from idea to plan](#step-8-system-design-from-idea-to-plan) | idea, concept, requirements, block diagram, budget, component selection | the whole plan of Mobile Robot, with its parts list | 20 |
| **Whole robots** | | | |
| [9. ROS 2 and simulation](#step-9-ros-2-and-simulation) | node, topic, tf2, URDF, MuJoCo | the digital twin of One Joint, and the robot of your plan in simulation | 80 |
| [10. Mobile robot and navigation](#step-10-mobile-robot-and-navigation) | odometry, Kalman filter, SLAM, Nav2 | **Mobile Robot:** maps a room and goes where you tell it | 150 |
| [11. Robot arm](#step-11-robot-arm) | FK, IK, dynamics, camera, MoveIt 2 | **Arm:** sees a thing with a camera and picks it up | 160 |
| [12. AI and robot learning](#step-12-ai-and-robot-learning) | PyTorch, imitation learning, VLA, RL | **Robot That Learns:** the same arm, now taught by showing | 150 |
| **Flying, walking and a product of your own** | | | |
| [13. Drone](#step-13-drone) | thrust, attitude, motor mixing, rate loop | a small drone that hovers in one place in a room | 50 |
| [14. Walking robot](#step-14-walking-robot) | IK of a leg, gait, balance, teaching it to walk in simulation | a robot on four legs that walks and does not fall | 60 |
| [15. Integration, test and safety](#step-15-integration-test-and-safety) | architecture, FMEA, test, safety | the test report of your own robot | 60 |
| [16. Product](#step-16-product) | cost, manufacturing, OTA | **Product:** the first version of your own | 110 |

**About 1330 hours in all:** 26 months at 12 hours a week, 15 months at 20. The drone and the walking robot can be left out, which saves 110 hours. The hours are estimates, not measured. After the basics correct the rest with your own time.

**Steps 1, 2 and 3 go side by side.** The mathematics need not be finished first: when a lesson on electronics or mechanics needs some of it, you go to that lesson of step 3 and come back.

**How the order was found:** a [list](lessons/needs.js) says what has to be known before each lesson, and a test sees to it that no lesson needs what is taught later. In the order before, this was wrong in 5 places, and 13 things were needed that no lesson taught, most of them mathematics.

**A project from its beginning to its end.** Each large project goes this same way, and at each place one question has to be answered:

| Place | Question | Where you learn it |
|---|---|---|
| Idea | Who gets what done? | step 8 |
| Concept | What kind of robot does it? | step 8 |
| Planning | How heavy, how fast, how much money? | step 8 |
| Component selection | Which motor, battery and sensors? | step 8, with the sums of steps 1, 2 and 5 |
| Mechanical design | Does the body bear the load? | step 2 |
| Electrical design | Do power and signals arrive? | steps 1 and 7 |
| Software | What does it see, and what does it do? | steps 4, 5, 6, and 9 to 14 |
| Test | Do the measured numbers agree? | step 15 |
| Robot | Can somebody else run it? | step 16 |

Every robot has the same way through it. We begin at its right end and move left:

```
Sensors  →  Perception, state estimation  →  Planning, decision  →  Control    →  Actuators
step 5        step 10, 11, 12                 step 10, 11, 12        step 6, 11    step 1, 2, 7
```

## 4. Step by step

**◆** means that the [Robotics Wiki](https://jewel-nath.github.io/robotics-wiki/wiki/concepts/) has a tested calculator for the lesson's formula. **See it today** is something free that you can open before our lesson exists; "–" means that we found and checked nothing ready-made, so we make those lessons first.

### Step 1: Electronics basics

**Before you start, safety:** open nothing that is plugged into the wall. Take power from USB, AA cells or a bench supply with a current limit. Wear glasses when you solder, and keep the smoke away from your face. No lithium battery before step 10, and read [the rules for batteries](https://github.com/jewel-nath/robotics-wiki/blob/main/wiki/components/power/battery.md) before that.

| # | Lesson | What you see and move | Level | See it today |
|---|---|---|---|---|
| | **How electricity flows** | | | |
| 1 | Voltage, current, resistance | more voltage drives the charge faster, more resistance holds it back; V = I·R changes beside it | A | [Ohm's law, in Bangla](https://phet.colorado.edu/sims/html/ohms-law/latest/ohms-law_bn.html) |
| 2 | Multimeter | where the probe goes; measuring volts, ohms and amperes, and which mistake blows the fuse | A | – |
| 3 | Power and heat | twice the current makes 4 times the heat; when a resistor burns | A | [Circuit kit, in Bangla](https://phet.colorado.edu/sims/html/circuit-construction-kit-dc/latest/circuit-construction-kit-dc_bn.html) |
| 4 | Series and parallel | where the current divides, where the voltage divides | A | the same kit |
| 5 | KCL and KVL | what flows into a point flows out of it; voltage as height: walk round the loop and come back to the same level | A | [Virtual lab, in Bangla](https://phet.colorado.edu/sims/html/circuit-construction-kit-dc-virtual-lab/latest/circuit-construction-kit-dc-virtual-lab_bn.html) |
| 6 | Voltage divider | make 3.3 V out of 5 V; why it sinks under a load | A | [Falstad](https://www.falstad.com/circuit/e-voltdivide.html) |
| 7 | Ground | pull the ground wire between two boards, and see why the signal makes no sense | A | – |
| | **What changes with time** | | | |
| 8 | Capacitor | fills and empties like a tank; change R and C, and the time changes | A | [Capacitor lab, in Bangla](https://phet.colorado.edu/sims/html/capacitor-lab-basics/latest/capacitor-lab-basics_bn.html) |
| 9 | Inductor | stop the current suddenly, and the voltage jumps | A | [Falstad](https://www.falstad.com/circuit/e-inductkick.html) |
| 10 | Filter | take the noise out of a shaking sensor signal; move the cut-off | A | [Falstad](https://www.falstad.com/circuit/e-filt-lopass.html) |
| 11 | Oscilloscope and logic analyzer | which one when; set the trigger and catch a signal | A | – |
| | **Semiconductors** | | | |
| 12 | Diode and LED | lets current through one way only; which resistor an LED needs | A | [Falstad](https://www.falstad.com/circuit/e-diodecurve.html) |
| 13 | MOSFET | a small signal switches a large current; with too little gate voltage it is half on and gets hot | A | [Falstad](https://www.falstad.com/circuit/e-nmosfet.html) |
| 14 | Flyback diode | a spike when the motor is switched off; quiet with a diode | A | [Falstad](https://www.falstad.com/circuit/e-inductkick-block.html) |
| 15 | Op-amp | make a few mV larger, to measure a motor's current | B | [Falstad](https://www.falstad.com/circuit/e-amp-noninvert.html) |
| | **Digital, and how parts talk** | | | |
| 16 | Logic level and pull-up | what happens when 3.3 V and 5 V parts meet; why an open pin changes by itself | A | – |
| 17 | PWM | change the duty, and the mean voltage and the motor's speed change | A | [Falstad](https://www.falstad.com/circuit/e-555pulsemod.html) |
| 18 | ADC | fewer bits and samples break the signal; aliasing | A | – |
| 19 | UART, I2C, SPI | what each bit looks like on the wire | A | [Wokwi](https://docs.wokwi.com/guides/logic-analyzer) |
| 20 | CAN ◆ | the difference of two wires is the signal, so noise cancels out; whose message goes first when two speak at once | A | [How fast a bus is](https://jewel-nath.github.io/robotics-wiki/wiki/concepts/how-fast-a-bus-is.html) |
| | **Motors and power** | | | |
| 21 | H-bridge | four switches for forward, back and brake; a short when the wrong two are on together | A | – |
| 22 | DC motor | under load the speed falls and the current rises; blocked, it takes the stall current | A | – |
| 23 | Stepper, servo, BLDC | how coils and magnets turn it inside; which one for which job | B | [Wokwi](https://docs.wokwi.com/parts/wokwi-stepper-motor) |
| 24 | LDO and buck converter | one turns the extra voltage into heat, the other switches it down | B | – |
| 25 | Battery ◆ | how long it lasts, how much current it gives, how far the voltage sinks under load; BMS and charging | A | [Calculator](https://jewel-nath.github.io/robotics-wiki/wiki/concepts/battery-run-time-and-peak-current.html) |
| 26 | Fuse, wire and protection ◆ | the fuse blows before the wire burns; safe from a battery the wrong way round, spikes and inrush | A | [Calculator](https://jewel-nath.github.io/robotics-wiki/wiki/concepts/wire-voltage-drop-and-fuse.html) |
| 27 | Noise and decoupling | take away the capacitor beside the chip, and watch 3.3 V shake | A | – |
| | **Before you choose a part** | | | |
| 28 | Reading a datasheet | which number is a limit and which a usual value, and how to take your own number from a graph | A | – |

**Do it by hand,** one for each part:
1. With a battery, resistors, LEDs and a multimeter, measure lessons 1 to 6 and compare with your sums.
2. Measure how long an RC circuit takes to fill.
3. Start and stop a small motor with a MOSFET and a flyback diode. See the spike without the diode only in simulation.
4. Let two boards talk over I2C with ready example code, and read each bit on the logic analyzer.
5. Measure voltage, current and speed of a gear motor, and draw its line of torque and speed.
6. Solder, crimp a wire, and find five limits in the datasheet of a motor driver.

**Passed when**
- You look at a small circuit that you do not know, and compute the volts and amperes in it to within 10%.
- Somebody pulls out a wire, and you find it within five minutes.
- The microcontroller does not reset when the motor starts and stops, and you can explain why.

### Step 2: Mechanical basics

**Before you start, safety:** keep hair, sleeves and fingers away from turning motors and gears. A 3D printer is hot and moves by itself, so never let it run at night or in an empty house.

| # | Lesson | What you see and move | Level | See it today |
|---|---|---|---|---|
| | **Forces and balance** | | | |
| 1 | Force and vectors | where two pulls together lead; how kg and N differ | A | [Vectors, in Bangla](https://phet.colorado.edu/sims/html/vector-addition/latest/vector-addition_bn.html) |
| 2 | Torque ◆ | how a longer arm makes the motor's work harder | A | [Balance, in Bangla](https://phet.colorado.edu/sims/html/balancing-act/latest/balancing-act_bn.html) |
| 3 | Free-body diagram | cut the robot free and draw the arrow of each force; it stands still when they add up to nothing | A | [Bicycle](https://ciechanow.ski/bicycle/) |
| 4 | Centre of mass ◆ | move the battery up or to the edge, and see when the robot tips | A | [Calculator](https://jewel-nath.github.io/robotics-wiki/wiki/concepts/tipping-and-braking.html) |
| 5 | Friction | when a wheel slips; how hard a gripper must press so that nothing falls | A | [Friction, in Bangla](https://phet.colorado.edu/sims/html/friction/latest/friction_bn.html) |
| | **Motion and energy** | | | |
| 6 | Motion and F = m·a | how far a heavy robot rolls on under the same brake | A | [Forces and motion, in Bangla](https://phet.colorado.edu/sims/html/forces-and-motion-basics/latest/forces-and-motion-basics_bn.html) |
| 7 | Moment of inertia | the same weight twice as far out is 4 times harder to turn | A | – |
| 8 | Energy and power ◆ | how many watts the motor needs to climb a ramp | A | [Skate park, in Bangla](https://phet.colorado.edu/sims/html/energy-skate-park/latest/energy-skate-park_bn.html) |
| 9 | Heat and heat sink ◆ | which way a motor's heat leaves, and in how many minutes it reaches the limit | A | [Calculator](https://jewel-nath.github.io/robotics-wiki/wiki/concepts/motor-heat.html) |
| 10 | Springs and vibration | the beat at which an arm shakes most (resonance); what more damping does | A | [Springs, in Bangla](https://phet.colorado.edu/sims/html/masses-and-springs/latest/masses-and-springs_bn.html) |
| | **Bend or break** | | | |
| 11 | Stress and strain | how far it stretches when pulled, and where it no longer comes back (yield) | A | [DoITPoMS](https://www.doitpoms.ac.uk/tlplib/mechanical_testing_metals/index.php) |
| 12 | Bending | twice the height is 8 times as stiff; why a hollow tube is good | A | [Beam](https://www.doitpoms.ac.uk/tlplib/beam_bending/HTML5/beam_only3.html) |
| 13 | Torsion, shear, buckling | a shaft twists, a bolt is cut, a thin post suddenly folds | B | [DoITPoMS](https://www.doitpoms.ac.uk/tlplib/beam_bending/index.php) |
| 14 | Stress concentration and fatigue | stress gathers in a sharp corner and sinks in a round one; after thousands of moves a small load breaks it | B | [DoITPoMS](https://www.doitpoms.ac.uk/tlplib/photoelasticity/index.php) |
| 15 | Safety factor | a knock, a bad print, a wrong sum: how much room to leave | A | – |
| 16 | Choosing a material | the same arm in aluminium, steel, PLA, nylon and carbon fibre: weight, bending and price side by side | A | [DoITPoMS](https://www.doitpoms.ac.uk/tlplib/mechanical_properties/index.php) |
| | **Machine parts** | | | |
| 17 | Gears ◆ | buy torque with speed; backlash | A | [Gears](https://ciechanow.ski/gears/) |
| 18 | Kinds of gearbox | planetary, worm, harmonic, cycloidal: see the inside turn | B | – |
| 19 | Belt, chain, lead screw | from turning to moving straight; how many mm for one turn | B | – |
| 20 | Shaft and bearing | who bears the load; what two bearings far apart are good for | A | – |
| 21 | Screws and inserts | a tightened bolt pulls like a spring; why it comes loose; brass inserts in plastic | A | – |
| 22 | Linkage and gripper | change a motion with four bars; count the degrees of freedom | B | – |
| | **Design and making** | | | |
| 23 | CAD | change one number and the whole part follows: sketch, constraint, assembly, drawing | A | [A first part in FreeCAD](https://www.youtube.com/watch?v=KmtqNaGPiiQ) |
| 24 | Fits, tolerances and GD&T | why a 10 mm shaft does not go into a 10 mm hole; what the small errors of five parts add up to | A | – |
| 25 | Design for 3D printing | turn the layers and see the strength change; overhang, walls | A | – |
| 26 | CNC, laser, sheet metal, injection moulding | which shape goes with which (DFM); which is cheap at how many pieces | B | – |
| 27 | FEA | read the coloured picture; another mesh, another answer; compare with a sum by hand | B | [DoITPoMS](https://www.doitpoms.ac.uk/tlplib/fem/index.php) |

**Do it by hand,** one for each part:
1. Measure torque with a kitchen scale and a stick: the same weight at three distances.
2. Flick the end of a ruler, and count its swings in a second in your phone's slow motion.
3. Hang a weight on the same ruler lying flat and standing on edge, measure how far it sinks, and compare with your sum.
4. Take a broken printer or toy apart, and find the gears, belt, bearings and shafts.
5. Draw a motor holder, print it on paper at 1:1 and lay it on, then print it for real.

**Passed when**
- Your printed arm bears the measured load, and its tip sinks within 30% of what you computed.
- You change one number in the drawing, and nothing breaks.
- You look at a machine that you do not know, and say which part bears which load and which one breaks first.

**Keep beside both basics:** [MIT 2.72](https://ocw.mit.edu/courses/2-72-elements-of-mechanical-design-spring-2009/) (bearings, gears, springs) · [The Efficient Engineer](https://efficientengineer.com/) (statics, strength) · the wiki's [Mechanics](https://github.com/jewel-nath/robotics-wiki/blob/main/wiki/education/mechanics.md) and [Electronics](https://github.com/jewel-nath/robotics-wiki/blob/main/wiki/education/electronics.md)

### Step 3: Mathematics and physics

**This step is for you if you are weak at mathematics.** Each lesson begins with a thing that can be seen and moved. Then comes its picture, and the formula last of all. Whoever remembers it answers the questions of the practice part and goes on.

**The rest of physics is in steps 1 and 2:** electricity, force, motion, energy and heat.

| # | Lesson | What you see and move | Level | See it today |
|---|---|---|---|---|
| | **Numbers and formulas** | | | |
| 1 | Units: mA, kΩ and mm | slide along a scale, 1000 times smaller and larger; 500 mA and 0.5 A lie at the same place | A | – |
| 2 | Proportion: one grows, what does the other do | twice, half, four times: three kinds of relation side by side | A | – |
| 3 | Turning a formula round | take the speed or the time out of distance = speed × time, with the picture of a balance | A | – |
| 4 | Reading a graph | what a line says: how high, how steep, how much lies below it | A | – |
| | **Angles and places** | | | |
| 5 | Angle, sine and cosine | turn an arm; its two shadows are the sine and the cosine | A | [Trigonometry, in Bangla](https://phet.colorado.edu/sims/html/trig-tour/latest/trig-tour_bn.html) |
| 6 | Places and frames | the same ball is in front for the robot and to the left for you | A | – |
| 7 | Matrix: turning and moving | change four numbers, and the picture turns, stretches and flips | A | – |
| | **Motion and change** | | | |
| 8 | Rate of change: speed and acceleration | the steeper the line of the distance, the higher the speed (derivative) | A | [Derivative, in Bangla](https://phet.colorado.edu/sims/html/calculus-grapher/latest/calculus-grapher_bn.html) |
| 9 | Adding up: from speed to distance | the space below the line of the speed is the distance (integral) | A | – |
| 10 | What comes to rest slowly | tea cools and a capacitor fills along the same line (exponential) | A | – |
| 11 | Waves and frequency | add a few waves to a crooked signal, and take it apart again | A | – |
| | **Magnet, sound and light** | | | |
| 12 | Magnet and current: why a motor turns | a magnet pushes a wire with a current in it; turn the wire, and it works the other way: voltage | A | – |
| 13 | Distance from sound and light | how long an echo takes; the same sum for a bat, an ultrasonic sensor and a lidar | A | – |
| | **Uncertainty** | | | |
| 14 | Mean and spread | measure the same thing 100 times and see where the numbers gather | A | – |
| 15 | Probability: a new measurement changes a belief | in front of which door is the robot? Each measurement moves the belief | A | – |
| 16 | One line out of many measurements | the best line through scattered points (least squares) | A | – |

**Do it by hand:**
1. Measure hot tea every two minutes, draw the line, say how warm it will be after 20 minutes, and then measure.
2. Watch a thing fall in your phone's slow motion, beside a ruler. From how far it fell in what time work out its speed and its acceleration.

**Passed when**
- You take what you want out of a formula, with its unit.
- You look at a graph of a speed and say the distance and the acceleration.
- You look at 20 readings of a sensor and say how far the number can be trusted.

### Step 4: Programming

If you can program, pass through quickly. If not, begin with Python, with one of the wiki's [checked free courses](https://github.com/jewel-nath/robotics-wiki/blob/main/wiki/education/courses/README.md).

| Field | What you learn | Level |
|---|---|---|
| Python | variable, loop, function, NumPy, drawing a graph | A |
| C++ | type, memory, pointer, class | A |
| Linux | terminal, files, permissions, processes | A |
| Git | commit, branch, merge, going back to the version before | A |
| Debugging | reading an error, breakpoint, log, small tests | A |

- Install Linux (WSL), Git and MuJoCo. Open a robot in MuJoCo, drop it, move a joint.

**Interactive lessons**
- Variables, memory and pointers · Bits, bytes and hex · Two jobs at once: loops and time

**Passed when**
- You run a program from the terminal, change it, keep it in Git, and go back to the version before.
- Your program reads the measurements of a motor and draws their graph, and somebody else can run it on their own computer.

### Step 5: Microcontroller and sensors

| Field | What you learn | Level |
|---|---|---|
| The inside of a microcontroller | clock, register, GPIO, timer, PWM, ADC, interrupt, DMA | A |
| Sensors | encoder, IMU, distance sensor, current sensor, calibration | A |
| Talking to sensors | I2C, SPI, UART and CAN, now in your own code | A |
| Firmware architecture | state machine, RTOS task, priority, queue, watchdog, safe stop | A |
| Debugging | debugger, log, logic analyzer | A |
| Bootloader | how a program gets into the chip and is updated | B |

**Interactive lessons**
- The inside of a microcontroller · From timer to PWM · Interrupt · Encoder · IMU: angle, drift and noise · Distance sensors: from ultrasonic to lidar · Sensor calibration: zero and scale · How an RTOS shares the time · State machine and watchdog

**Passed when**
- An ESP32 reads the encoder, turns the motor both ways, and stops it by itself within half a second when the commands stop.
- The angle from the IMU agrees with the one you measured by hand within 3°.

**Keep beside it:** [Miro Samek's video course](https://www.state-machine.com/video-course) (interrupts: lessons 16 to 20, RTOS: 22 to 28)

### Step 6: Motor control

**You build: One Joint.** A gear motor, encoder, driver, ESP32 and the arm of 150 mm that you printed, with 200 g at its end. If the arm weighs 40 g, the hardest position needs 0.32 N·m (3.3 kg·cm), so take a motor rated for at least 5 kg·cm (computed, not measured). Before you begin write one page, all in numbers: how heavy, how far, how fast, how exact, how much money.

| Field | What you learn | Level |
|---|---|---|
| Control | feedback, PID, step response, anti-windup, feedforward, cascaded loop, sampling and delay | A |
| BLDC motor | FOC | B |

**Interactive lessons**
- PID ◆ · Cascaded loop and anti-windup · Feedforward · Sampling and delay · FOC

**Passed when**
- It turns 90° 10 times and stops within 2° each time.
- The motor switches itself off within half a second when the encoder's wire is pulled or the commands stop.
- The measured torque and current stand beside the computed ones, with the reason for the difference.
- After holding for 10 minutes the motor's temperature is near what you computed.

**Keep beside it:** [SimpleFOC](https://docs.simplefoc.com/) · the wiki's [Motion](https://github.com/jewel-nath/robotics-wiki/blob/main/wiki/education/motion.md)

### Step 7: PCB design

**You build two boards.** The first is small: a motor switch of about 10 parts, with a MOSFET, a flyback diode, an LED and connectors. It takes you through all 16 tasks once. Then the **Joint Board:** microcontroller, motor driver, encoder, current sensor, CAN, buck converter and protection.

| # | Task | What you do | Go on when |
|---|---|---|---|
| | **Thinking** | | |
| 1 | Requirement | what the board must do: how many volts, how many amperes, how large, which connectors, what price | each wish can be measured |
| 2 | Block diagram and power tree | who feeds whom, and how much current each one takes | the power budget and the heat are worked out |
| 3 | Pin map | which signal on which pin, by the datasheet | each pin can do its job, and none is used twice |
| 4 | Choosing parts | datasheet, price, stock, package | each part can be bought today |
| 5 | Sums and simulation | divider, inductor, sense resistor; what happens when it is hot or something fails | each part stays well below its limit |
| | **Schematic** | | |
| 6 | Drawing the schematic | symbol, net, label; compared with the maker's reference circuit | a stranger reads it and understands |
| 7 | ERC and review | by somebody who did not draw it | 0 errors, and a written reason for each warning |
| 8 | Footprints | the pads of each part by the sizes in its datasheet | printed at 1:1 on paper, the real part fits |
| | **Layout** | | |
| 9 | Shape and rules | outline, holes, layer stack, the factory's limits | the factory's limits are set in KiCad |
| 10 | Placement | connectors at the edge, capacitors right at the chip, small power loops, nothing under the antenna | you looked at both sides and said yes |
| 11 | Routing | first the large currents and the sensitive signals, then the rest | no net is open |
| 12 | Ground plane and heat | an unbroken ground below; thermal vias under hot parts | no signal crosses a cut in the ground |
| 13 | DRC, print and review | silkscreen, pin 1, test points; somebody else looks | 0 errors, and it agrees with the schematic |
| | **Making** | | |
| 14 | Factory files and order | Gerber, drill, BOM, CPL; a look in the viewer; the quote | another person could build the same board from the files |
| 15 | Assembly and bring-up | solder; look for shorts; power with a current limit; one voltage after the other; then the firmware | the numbers of task 1 are measured |
| 16 | List of mistakes and revision 2 | what went wrong, why, and what will catch it next time | one new check for each mistake |

**Interactive lessons**
- The inside of a board: open its layers, vias and pads · From symbol to footprint to track · Placement: drag the parts and make the loop small · Return path: which way the current comes back in the ground below · How wide a trace: current and heat · Thermal vias · The hot loop of a buck converter · Review: find the hidden mistakes in a schematic and a layout · Bring-up: find the fault in a broken board

**Passed when**
- The small board has the right voltage at the first power-on, and drives a motor.
- One Joint runs as before, now on the Joint Board. CAN runs for an hour and loses no message.
- You can say why each part is on the board, without looking it up.

**Know of it, at level C:** high-speed signals, impedance, RF, the tests for EMI/EMC.

**Keep beside it:** [Getting started in KiCad](https://docs.kicad.org/10.0/en/getting_started_in_kicad/getting_started_in_kicad.html) · the wiki's [steps for a board](https://github.com/jewel-nath/robotics-wiki/blob/main/wiki/build-with-ai/pcb-design/steps.md) and [the last gate before the order](https://github.com/jewel-nath/robotics-wiki/blob/main/skills/pcb-freeze-gate/SKILL.md)

### Step 8: System design: from idea to plan

**By now you know motors, batteries, sensors, microcontrollers and boards,** so you can plan a whole robot yourself. The Mobile Robot of step 10 comes out of this plan, and every later project begins the same way.

| Field | What you learn | Level |
|---|---|---|
| Idea | who gets what done, in one sentence; what exists already, and why that is not enough | A |
| Concept | a few designs side by side, and numbers that choose one | A |
| Requirements | a number, a unit and a way to measure for each wish; what stays out of the first version | A |
| Architecture | block diagram, which computer does what, how it stops in danger | A |
| Budget | weight, power and money | A |
| Component selection | motor, battery, driver, sensors: your own sums beside datasheet, price and stock | A |
| Review | find the mistakes in your own plan and in somebody else's | A |

**Interactive lessons**
- From an idea to requirements: turn a wish into numbers · Concept: choose one of three designs · Block diagram: see a robot in parts · Budget: weight, power and money · Component selection: choose a motor and a battery from their datasheets · Review: find the hidden mistake in a plan

**Passed when**
- Somebody else read your requirements and told you the job back correctly.
- The parts list is within the budget, and you can say in numbers why you took each part.

**Keep beside it:** the wiki's [Idea and requirements](https://github.com/jewel-nath/robotics-wiki/blob/main/playbooks/requirements.md) and [Architecture](https://github.com/jewel-nath/robotics-wiki/blob/main/playbooks/architecture.md)

### Step 9: ROS 2 and simulation

| Field | What you learn | Level |
|---|---|---|
| Software | modern C++, Docker, unit test, integration test, CI | A |
| ROS 2 | node, topic, service, action, QoS, tf2, launch, bag, RViz | A |
| | URDF, ros2_control, micro-ROS | B |
| Simulation | MuJoCo, Gazebo: weight, friction, time step | B |

**Interactive lessons**
- Nodes and topics · QoS: where a message gets lost · Frames and quaternions ◆ · Inside a simulation: time step and contact

**Passed when**
- One Joint runs from ROS 2, and the line of its digital twin is drawn beside that of the real joint, with the reason for the difference.
- The robot that you planned in step 8 drives in simulation, and the torque of its motors stays within the numbers of the plan.

**Keep beside it:** the wiki's [Robot Software](https://github.com/jewel-nath/robotics-wiki/blob/main/wiki/education/robot-software.md) and [Simulation](https://github.com/jewel-nath/robotics-wiki/blob/main/wiki/education/simulation.md)

### Step 10: Mobile robot and navigation

**You build: Mobile Robot.** Two wheels, battery, lidar, IMU and ROS 2. It maps a room and goes where you tell it.

| Field | What you learn | Level |
|---|---|---|
| Body and power | chassis, assembly, power budget, battery capacity, E-stop | A |
| Where am I (localization) | wheel kinematics, odometry, probability, Kalman filter | A |
| | sensor fusion, EKF, particle filter, LiDAR SLAM | B |
| | UKF, factor graph, visual SLAM | C |
| How do I get there (navigation) | A*, Dijkstra | A |
| | costmap, local planner, behavior tree, Nav2 | B |
| What do I see (perception) | OpenCV, object detection and tracking | B |

**Interactive lessons**
- Wheel odometry ◆ · Kalman filter ◆ · Matching lidar scans · Occupancy grid · Particle filter · A* and Dijkstra · Costmap and local planner · Behavior tree

**Passed when**
- First in simulation, then on the floor, it reaches 10 goals out of 10.
- You compared 1 m straight on and a turn of 360° with the tape measure.
- The battery lasts within 20% of the computed time.
- Lifted and put down elsewhere, it finds out again where it is.

**Keep beside it:** the wiki's [Driving](https://github.com/jewel-nath/robotics-wiki/blob/main/wiki/education/driving.md) · [Articulated Robotics](https://articulatedrobotics.xyz/tutorials/)

### Step 11: Robot arm

**You build: Arm.** An SO-101 with FK and IK that you wrote, which sees a thing with a camera and picks it up.

| Field | What you learn | Level |
|---|---|---|
| Kinematics | FK, Jacobian, IK, singularity, workspace | A |
| Dynamics | inertia, gravity torque | A |
| | the full equation, LQR, MPC | B |
| Control | trajectory, gravity compensation | A |
| | impedance control | B |
| Vision | camera model, camera calibration, hand-eye calibration | A |
| | object pose | B |
| Motion planning | RRT, collision, MoveIt 2 | B |
| Mechanical | stiffness of the arm, how far its tip sinks, error budget | A |

**Interactive lessons**
- FK ◆ · Jacobian · IK and singularity ◆ · Trajectory · Gravity compensation · Impedance control · RRT · What a camera sees ◆ · Hand-eye calibration · Stiffness and error budget

**Passed when**
- The angles of your IK, put into your FK, come back within 1 mm.
- You measured by how many mm the real tip errs, and can say where the error comes from.
- It picks up at least 16 of 20.
- When the power goes, the arm falls on nobody.

**Keep beside it:** [Modern Robotics](https://hades.mech.northwestern.edu/index.php/Modern_Robotics) (the book as a PDF and its videos are free) · the wiki's [Arms](https://github.com/jewel-nath/robotics-wiki/blob/main/wiki/education/arms.md)

### Step 12: AI and robot learning

**You build: Robot That Learns.** The same arm and the same task, taught by showing in place of a program.

| Field | What you learn | Level |
|---|---|---|
| Machine learning | gradient, statistics, training, validation, overfitting, PyTorch | A |
| Deep learning | CNN, attention, diffusion | B |
| Imitation learning | teleoperation, quality of a dataset, training with LeRobot | A |
| | the inside of ACT and Diffusion Policy | B |
| VLM and VLA | SmolVLA, π0, GR00T: fine-tune and compare | B |
| Reinforcement learning | reward, PPO, domain randomization, sim-to-real, Isaac Lab or MuJoCo Playground | B |
| Edge AI | latency, action chunk, ONNX, TensorRT | B |
| Things around it | speech recognition, NLP, world models | C |

**Interactive lessons**
- Gradient and overfitting · CNN: know a thing in a picture · Why behavior cloning drifts away · Action chunk and delay ◆ · Diffusion policy · Attention and VLA · Reward hacking · Domain randomization · How many tries prove something

**Passed when**
- The program of step 11 and the taught policy stand side by side, from the same 20 starts.
- You watched the videos and sorted where the policy loses, and why.
- Somebody else can run your dataset, training and test again.

**Keep beside it:** [LeRobot's guide](https://huggingface.co/docs/lerobot/en/il_robots) · the wiki's [Robots That Learn](https://github.com/jewel-nath/robotics-wiki/blob/main/wiki/education/robot-learning.md)

### Step 13: Drone

**You build:** a small drone with an ESP32 and four small motors that hovers in one place in a room.

**Before you start, safety:** test the motors with the propellers off. Fly it on a string the first time, with glasses on. Read your country's rules before that.

| Field | What you learn | Level |
|---|---|---|
| Flight dynamics | thrust, weight, the drag of the air, the balance of torques | A |
| Motor and propeller | size, pitch, rpm, matching them to the battery | B |
| Attitude | one angle out of accelerometer and gyro | A |
| Control | motor mixing, rate loop, angle loop, holding the height | A |
| Coming down safely | when the signal is lost, when the battery runs low | A |

**Interactive lessons**
- Propeller and thrust · Four motors: up, turn and tilt · Attitude: one angle out of two sensors · Rate loop and angle loop · Battery and flight time

**Passed when**
- It hovers in a room for 30 seconds and moves no more than half a metre.
- It comes down slowly by itself when you switch the signal off.

### Step 14: Walking robot

**You build:** a small robot on four legs with hobby servos that walks and does not fall.

| Field | What you learn | Level |
|---|---|---|
| One leg | two or three joints, IK, how far the foot reaches | A |
| Gait | which leg is on the ground and which in the air; crawl and trot | A |
| Balance | centre of mass, the area between the feet, correcting it with an IMU | A |
| Teaching it to walk | RL in simulation, domain randomization, then the real robot | B |

**Interactive lessons**
- IK of one leg · Gait: which leg when · Balance: staying between the feet · Teaching it to walk in simulation

**Passed when**
- It walks 2 m straight on and does not fall.
- It catches itself after a gentle push.

### Step 15: Integration, test and safety

| Field | What you learn | Level |
|---|---|---|
| System architecture | what does which job, latency budget, FMEA, fail-safe, logging, diagnostics | A |
| | DDS and Zenoh, network, time sync, distributed systems | B |
| Test | system, stress, battery endurance, thermal, vibration, environment, sensor accuracy, safety, failure recovery | A |
| Safety | risk assessment by ISO 12100, E-stop | B |
| | ISO 10218, 13482, 13849, CE, FCC, rules for shipping batteries (UN38.3) | C |

**Interactive lessons**
- From camera to motor: where the delay gathers · Fail-safe chain · Reliability

**Passed when**
- Each requirement of your robot has a measured number beside it.
- You caused five faults on purpose, and the robot stopped safely each time.

**Keep beside it:** the wiki's [12 playbooks](https://github.com/jewel-nath/robotics-wiki/blob/main/playbooks/README.md) · [What a robot must meet before it is sold](https://github.com/jewel-nath/robotics-wiki/blob/main/wiki/guides/what-a-robot-must-meet-before-it-is-sold.md)

### Step 16: Product

**You build: Product.** The first version of your own.

| Field | What you learn | Level |
|---|---|---|
| Product | price, BOM, EVT/DVT/PVT, suppliers | B |
| Deployment | firmware OTA and rollback, telemetry, remote monitoring, spare parts, field troubleshooting | B |
| | fleet management, predictive maintenance, customer support, product lifecycle | C |

**Interactive lessons**
- How many of 100 fail

**Passed when**
- A stranger puts the robot together with the guide alone and uses it for a week.
- You sent an update out, and took it back.

### The projects that you can build: PlayKit and EduBot

These are projects of their own, each in its own repository. Their links come here when they are open source. None is built yet: PlayKit and EduBot Micro, Arm and Reach are being designed, Drone and Dog are still ideas.

| Project | What it is | After step |
|---|---|---|
| **PlayKit** | an ESP32 board: plug in sensors, a screen and a speaker, and it runs without a wire | 5 |
| **EduBot Micro** | drives on two wheels, maps a room and finds its own way | 10 |
| **EduBot Arm** | two arms: you move one by hand, the other watches and learns | 12 |
| **EduBot Reach** | Micro and Arm in one robot: drives about, picks things up, and learns a new task when you show it | 12 |
| **EduBot Drone** | a low-cost ESP32 drone: flies on four propellers and holds itself level | 13 |
| **EduBot Dog** | walks on four legs | 14 |

- **EduBot is arranged in this order:** first driving itself with ROS 2 (Micro), then the arm (Arm), then both in one robot that can be shown any task (Reach). After that flying (Drone) and walking (Dog).
- **PlayKit is of use on the way:** in step 5 sensors, a screen and sound without a wire, and in step 7 its circuit to read and understand.

## 5. What a lesson looks like

People like the [lesson on inverse kinematics](https://www.kuant.space/inverse-kinematics/) because the robot is on the left, the mathematics on the right, and both have the same numbers. But only the camera can be moved: nobody can change the target or a number, and it asks no question. In our lessons the learner does something. **Each lesson has only three parts,** because many steps put people off. The lesson on torque as an example:

| Part | What happens | In the lesson on torque |
|---|---|---|
| 1. Learn | begins with a question about a real robot and says one thing at a time. The words and the picture can both be pressed, numbers can be changed, and the sum changes before your eyes | why does the SO-101's shoulder motor struggle when the arm is stretched out? Make the arm longer and the arrow of the torque grows |
| 2. Practice | a few short questions. Every answer runs in the picture, the wrong ones too, and the page says where the mistake is | an arm twice as long: how much more work for the motor? How many N·m and kg·cm for your own arm? |
| 3. Build | put the real parts together, measure, and compare with the sum | measure the pull at the end of the arm with a kitchen scale, then choose a motor for this torque |

- **Look:** a clear moving picture on the left, a little text that is easy to read on the right. One idea on each screen.
- **A colour means the same in all lessons:** orange and blue are two opposites. In electronics 6 V and 0 V, in mechanics what pulls and what holds. White beads are something that flows, yellow can be pressed, red is danger and nothing else ([the whole list](lessons/README.md)).
- **Flat or 3D:** circuits, sums and graphs are flat. Real parts are flat too, and only where they are needed. 3D only where it is hard to understand without it, such as a motor that is opened part by part.
- **147 small lessons in all,** each the answer to one question. 80 are on the basics: electronics 28, mechanics 27, mathematics and physics 16, PCB 9.
- **Written for somebody who knows nothing of it:** first where we are and what it is for, then the plain meaning of each new word, then why it happens, one thing after the other. Where mathematics is needed, a link to its lesson in step 3 stands right there.
- **Language:** in the Bangla text technical words stay English, and each is explained in one line when it first comes.
- **No lesson of ours** for Git, installing, or where a button is in KiCad. For those we point to the best of the wiki's [checked courses](https://github.com/jewel-nath/robotics-wiki/blob/main/wiki/education/courses/README.md).

The rules with their evidence: [lesson-design.md](research/lesson-design.md).

## 6. Rules for learning with AI

**This course needs no AI.** For PCB and CAD an expensive model uses many tokens, and not everybody has them. So all of the work can be done by hand with free tools. And a warning for those who have one: the work gets done, but you may learn less:

- 52 programmers learned a new library. Those with AI reached 50% in the quiz, those by hand 67%. The largest gap was in **debugging** ([Shen and Tamkin, 2026](https://www.anthropic.com/research/AI-assistance-coding-skills)).
- And what 627 robotics job postings ask for most often is **debugging**: in 418 of them ([the count](research/job-skills/README.md)).
- With nearly 1,000 pupils, an AI that gave the answers did harm, and one that gave hints did not ([Bastani and others, 2025](https://knowledge.wharton.upenn.edu/article/without-guardrails-generative-ai-can-harm-education)).

**So the rules are:**

1. **The first time by yourself.** Each sum of level A, the first PID loop, the first wiring and the first small PCB without AI.
2. **Debug alone for 30 minutes first.** Measure, write down what you think the cause is, then show it to the AI.
3. **While learning, the AI is a teacher.** Say: "Do not give me the answer. Give me one hint, then ask me a question."
4. **Three numbers side by side before you accept the AI's work:** your sum by hand, the AI's result, the real measurement.
5. **Whoever made it does not test it.** Take another person, or another AI that starts fresh.

## 7. Which tools

| Job | To learn with | Why | In the job postings |
|---|---|---|---|
| CAD | **FreeCAD 26.3** | free, without limits, and an AI can drive it by script | 80 mechanical postings: SolidWorks 34, NX 19, CATIA 19, FreeCAD 0 |
| | SolidCraft 0.72, to try beside it | begun in October 2026, now with a new version nearly every day. Has assemblies, sheet metal, drawings, URDF and MCP. No real product in it yet | none |
| Seeing circuits | **Falstad** and PhET | run in the browser, and PhET has 106 simulations in Bangla | – |
| PCB | **KiCad 10** | free, and an AI agent can drive it | 62 electrical postings: Altium 23, KiCad 5 |
| Microcontroller | **ESP32,** then **STM32** in step 7 | the ESP32 is cheap and easy. The STM32 goes deeper into motor control and CAN | the brand is seldom named. RTOS, CAN and the oscilloscope are |
| Firmware | Arduino on the first day, then ESP-IDF and FreeRTOS | FreeRTOS is inside ESP-IDF | 62% of the firmware postings ask for an RTOS |
| Robot software | **ROS 2 Jazzy** | supported until May 2029 | 46% of the robotics software postings |
| Simulation | **MuJoCo,** then Gazebo | light, and runs by script. Isaac only with a strong NVIDIA card | 17 simulation postings: MuJoCo 10, Isaac 10, Gazebo 6 |
| Machine learning | **PyTorch, LeRobot** | LeRobot is written in PyTorch too | 54 postings: PyTorch 31, TensorFlow 11 |
| AI agent | Claude Code, Codex or Antigravity | the one you have. The wiki's 39 skills install in Claude Code and Codex | 14 of 627 |

**Left out now, later if needed:** TensorFlow (PyTorch is enough), OpenVINO (in no posting), courses of their own for speech and NLP (use finished models), fleet management (when there is more than one robot), making moulds (not before some hundred pieces).

**For a mechanical or electrical job:** learn SolidWorks or Onshape beside FreeCAD, and Altium beside KiCad.

## 8. Getting a job

**A product needs the full stack. Getting hired needs one door.** On 2026-12-25 we counted 627 postings of 36 robot companies:

| Door | Postings | What they ask for most | Show | Of those that name a degree, how many take computer science |
|---|---|---|---|---|
| Integration, test, field | 157 | debugging 73%, Python 54%, C++ 27% | Mobile Robot | 41 of 93 |
| Robotics software | 46 | C++ 78%, Python 72%, ROS 46% | Mobile Robot, Arm | **29 of 31** |
| Simulation | 17 | C++ 76%, Python 76%, MuJoCo 59%, Isaac 59% | digital twin, Robot That Learns | 10 of 10 |
| Firmware | 32 | C++ 94%, debugging 84%, bring-up 72%, RTOS 62%, CAN 53% | One Joint, Joint Board | 16 of 18 |
| Robot learning | 54 | Python 76%, PyTorch 57%, a PhD 46% | Robot That Learns | 31 of 32 |
| Controls, motion | 29 | simulation 66%, C++ 62%, control 59%, dynamics 48% | One Joint, Arm | 8 of 17 |
| Perception | 23 | C++ 70%, calibration 70%, computer vision 57% | Mobile Robot, Arm | 11 of 12 |
| Mechanical | 80 | CAD 75%, GD&T 51%, FEA 50% | One Joint, Arm | 3 of 54 |
| Electrical, PCB | 62 | debugging 85%, PCB 71%, power electronics 63% | Joint Board | 12 of 49 |

- **My advice: robotics software, with integration and test beside it.** You can program already, a degree in computer science is taken there, and understanding the hardware sets you apart from other programmers. Integration and test has the most postings. The mechanical and electrical doors are hard, because they ask for a degree in just that subject.
- **Such people are wanted.** [One posting of 1X](https://jobs.ashbyhq.com/1x/d809e53f-1687-4fa3-9b43-f5afddd64ff3) asks for somebody who can take an idea to a moving machine alone, and uses AI agents from design to test.
- **The limits:** most of the postings are American. Only 32 are remote, and nearly all of those within the USA or Canada. From Bangladesh it usually means moving, or a product of your own.

**After each thing you build,** one page and a film of one minute: the problem, the numbers, which decision and why, what broke, what was measured. Zipline writes in [a posting](https://www.zipline.com/open-roles/8109964003?gh_jid=8109964003) that the project portfolio is "Most Important", and that they look at the decisions and not at polish.

**10 interview questions to master at level A** (our choice, not a list from real interviews):

1. How much torque does this arm's shoulder need? Do it at the whiteboard.
2. What happens to the driver and the wires when the motor is blocked? What did you protect them with?
3. When does the I in PID become dangerous, and how do you stop it?
4. Why is this part aluminium? Where would it break in PLA?
5. The board resets whenever the motor starts. What are your first five steps?
6. Why quaternions? What is wrong with Euler angles?
7. What happens when a Kalman filter trusts one sensor too much?
8. The map bends. Where do you begin to look?
9. The IK gives no answer. Name three possible reasons.
10. One policy succeeds 17 times out of 20, another 15 times. Which is better? (So few tries cannot tell.)

## 9. Jewel's own path

The work on EduBot runs in the same order as this path, so no extra robots are needed:

| Step | For you |
|---|---|
| 1, 2 and 3 | All the basics, side by side. Take the examples from EduBot Micro: its motor, battery and body |
| 6 | One Joint, new, at small cost |
| 7 | First the small board by yourself. Then **EduBot Micro's V1.0 board** in place of the Joint Board: its 309 parts are drawn and reviewed. Go through the 16 tasks on this board, understand it block by block yourself, then bring it up |
| 10 | EduBot Micro itself |
| 11 and 12 | the SO-101, from which EduBot Arm starts too |
| 16 | EduBot Reach, or what you want to sell |

OrbiBot V1 drove on ROS 2, so parts of steps 4, 9 and 10 should go faster for you.

## 10. What is decided and what is open

**Decided (Jewel, 2026-12-25):**
- The goal: to learn and understand the whole of it yourself, from the idea to the finished robot. Without an expensive AI, because not everybody has so many tokens.
- The lessons are written for somebody who knows no electronics and no mechanics and has not done mathematics or physics for years. Mathematics and physics get lessons of their own, so that the weak can learn them from pictures too.
- The order and the names of the sixteen steps, with their 147 lessons. Microcontrollers and sensors are a step of their own and not part of software. Planning is learned after the basics. The drone and the walking robot stay in the path, and whoever wants to can leave them out.
- The 28 lessons on electronics, the 27 on mechanics and the 16 tasks of PCB design. The multimeter is a lesson of its own near the beginning, because one measures from the first lesson on. Reading a datasheet is the last one, because without it nobody can choose parts.
- Electronics and mechanics come first, with mathematics and physics beside them. Linux, Git and C++ follow.
- Each lesson has three parts: Learn, Practice, Build. A clear picture on the left, the text on the right. 3D only where it is needed to teach.
- All lessons look like "Coloured wires": the colour is the voltage, one idea on each screen.
- The name is `full-stack-robotics`, for the folder and for the GitHub repository, and Full Stack Robotics at the top of the page. "Robotics lessons" said that there are lessons, and not that they are one whole path.
- Every lesson is written for somebody who knows nothing of its subject, and read by a test reader who has never seen it before it is called finished. The first ten are made that way.
- The website will be on GitHub Pages, from the day the repository is public.
- The first page holds the whole index of all steps: what you learn and what you build yourself. Jobs are not named there for now: learning and building come first.
- PlayKit and EduBot Micro, Arm, Reach, Drone and Dog are projects of this course. Their links come when they are open source.
- The Robotics Wiki's research is used in the lessons. So we look there before we make each one.

**Open:**

| Question | Proposal |
|---|---|
| How many hours a week? | computed with 12 |
| Which lessons next? | in the order of the path: KCL and KVL, the voltage divider, reading a graph, ground, sine and cosine. Gears have their place later there |
| The Mobile Robot of step 10 and EduBot Micro, the Arm of steps 11 and 12 and EduBot Arm: the same robots? | yes. Otherwise one builds nearly the same robot twice |
| Which door to a job? | robotics software, with integration and test beside it |
| How does it go with the wiki? | the wiki is the place for facts: parts, prices, courses, guides. This is the place to learn. A lesson links to the wiki for facts and does not write them again |
| A domain of its own for the website? | before its links are given to many people. When a repository is renamed or moves, old links to its GitHub Pages stop working |
| When public, under which licence? | when the first few lessons are good. Apache-2.0, as the wiki. Before that section 9 has to go, out of git's history too |
