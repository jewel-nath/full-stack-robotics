# Full Stack Robotics: the plan

**State:** draft 5, 2026-12-25. The list of the basics, the 16 tasks of PCB design, the order of the steps, the three parts of a lesson and the look are decided. Four lessons are made: voltage, current, resistance; power and heat; the H-bridge; and torque. [বাংলা](plan.bn.md)

**For whom:** somebody who can program, writes code fast with Claude Code, Codex or Antigravity, and now wants to build a robot from the first idea to the end.

**At the end you hold two things:** a product you built yourself, and the ability to explain each decision in it in a job interview. The same path becomes interactive lessons for everybody, in Bangla and English.

[The twelve steps](#3-the-twelve-steps) · [Electronics](#step-1-electronics-basics) · [Mechanics](#step-2-mechanical-basics) · [PCB](#step-6-pcb-design) · [Lessons](#5-what-a-lesson-looks-like) · [Rules for AI](#6-rules-for-learning-with-ai) · [Tools](#7-which-tools) · [Jobs](#8-getting-a-job) · [Jewel's own path](#9-jewels-own-path) · [Decided and open](#10-what-is-decided-and-what-is-open)

## 1. Three ideas

1. **The AI makes it. You say what is needed, find the mistake and measure.** AI writes code, CAD and schematics fast. Whether this motor is enough, whether the part will break and why the board gets hot, you have to know.
2. **The basics come first, and all of them.** Each topic of electronics and mechanics is first seen, then computed by yourself, then measured by hand.
3. **Each step ends with something you built.** The first big one is a joint. It has the motor, gears, bearing, driver, encoder and PID in it. Understand one joint fully, and an arm is six of them and a mobile robot two.

## 2. How deep each thing goes

| Level | Means | How you see that you have it |
|---|---|---|
| **A: I can do it** | I compute it, explain it and debug it without AI | you can teach it to somebody at a whiteboard in 10 minutes |
| **B: I can judge it** | the AI makes it. I give the spec in numbers, find the mistakes and measure | you find the fault that somebody hid in a design |
| **C: I know of it** | I know what it is, when it is needed and where to look | you can start with it within a day when you need it |

Making everything an A never ends. For interviews level A matters most.

## 3. The twelve steps

| Step | What you learn | What you build at the end | Hours |
|---|---|---|---|
| [1. Electronics basics](#step-1-electronics-basics) | from voltage to motor, battery and protection: 26 lessons | circuits on a breadboard whose measurements agree with your sums | 90 |
| [2. Mechanical basics](#step-2-mechanical-basics) | from force to strength, gears, CAD and making: 27 lessons | an arm that you drew and printed, and that bears its load | 100 |
| [3. Software and mathematics](#step-3-software-and-mathematics) | Linux, Git, the beginning of C++, matrix, derivative, probability | a robot in simulation, the requirements of One Joint | 25 |
| [4. Microcontroller and firmware](#step-4-microcontroller-and-firmware) | C/C++, timer, interrupt, encoder, RTOS | an ESP32 that turns a motor and stops it by itself in danger | 60 |
| [5. Motor control](#step-5-motor-control) | PID, cascaded loop, FOC | **One Joint** | 70 |
| [6. PCB design](#step-6-pcb-design) | from requirement to bring-up: 16 tasks | a small board by yourself, then the **Joint Board** | 100 |
| [7. ROS 2 and simulation](#step-7-ros-2-and-simulation) | node, topic, tf2, URDF, MuJoCo | the digital twin of One Joint | 80 |
| [8. A robot that drives itself](#step-8-a-robot-that-drives-itself) | odometry, Kalman filter, SLAM, Nav2 | **Mobile Robot** | 150 |
| [9. An arm that picks things up](#step-9-an-arm-that-picks-things-up) | FK, IK, dynamics, camera, MoveIt 2 | **Arm** | 160 |
| [10. A robot that learns](#step-10-a-robot-that-learns) | PyTorch, imitation learning, VLA, RL | **Robot That Learns** | 150 |
| [11. System, test and safety](#step-11-system-test-and-safety) | architecture, FMEA, test, safety | the test report of your own robot | 60 |
| [12. Product and job](#step-12-product-and-job) | cost, manufacturing, OTA, portfolio | **Product** | 110 |

**About 1155 hours in all:** 22 months at 12 hours a week, 13 months at 20. The hours are estimates, not measured. After the basics correct the rest with your own time.

**Steps 1 and 2 go side by side:** a week of electronics, then a week of mechanics. At 12 hours a week the two take about 4 months. School mathematics is enough for both: vectors, sine and cosine come in the lesson that needs them.

Every robot has the same way through it. We begin at its right end and move left:

```
Sensors  →  Perception, state estimation  →  Planning, decision  →  Control   →  Actuators
step 4        step 8, 9, 10                    step 8, 9, 10         step 5, 9    step 1, 2, 6
```

## 4. Step by step

**◆** means that the [Robotics Wiki](https://jewel-nath.github.io/robotics-wiki/wiki/concepts/) has a tested calculator for the lesson's formula. **See it today** is something free that you can open before our lesson exists; "–" means that we found and checked nothing ready-made, so we make those lessons first.

### Step 1: Electronics basics

**Before you start, safety:** open nothing that is plugged into the wall. Take power from USB, AA cells or a bench supply with a current limit. Wear glasses when you solder, and keep the smoke away from your face. No lithium battery before step 8, and read [the rules for batteries](https://github.com/jewel-nath/robotics-wiki/blob/main/wiki/components/power/battery.md) before that.

| # | Lesson | What you see and move | Level | See it today |
|---|---|---|---|---|
| | **How electricity flows** | | | |
| 1 | Voltage, current, resistance | more voltage drives the charge faster, more resistance holds it back; V = I·R changes beside it | A | [Ohm's law, in Bangla](https://phet.colorado.edu/sims/html/ohms-law/latest/ohms-law_bn.html) |
| 2 | Power and heat | twice the current makes 4 times the heat; when a resistor burns | A | [Circuit kit, in Bangla](https://phet.colorado.edu/sims/html/circuit-construction-kit-dc/latest/circuit-construction-kit-dc_bn.html) |
| 3 | Series and parallel | where the current divides, where the voltage divides | A | the same kit |
| 4 | KCL and KVL | what flows into a point flows out of it; voltage as height: walk round the loop and come back to the same level | A | [Virtual lab, in Bangla](https://phet.colorado.edu/sims/html/circuit-construction-kit-dc-virtual-lab/latest/circuit-construction-kit-dc-virtual-lab_bn.html) |
| 5 | Voltage divider | make 3.3 V out of 5 V; why it sinks under a load | A | [Falstad](https://www.falstad.com/circuit/e-voltdivide.html) |
| 6 | Ground | pull the ground wire between two boards, and see why the signal makes no sense | A | – |
| | **What changes with time** | | | |
| 7 | Capacitor | fills and empties like a tank; change R and C, and the time changes | A | [Capacitor lab, in Bangla](https://phet.colorado.edu/sims/html/capacitor-lab-basics/latest/capacitor-lab-basics_bn.html) |
| 8 | Inductor | stop the current suddenly, and the voltage jumps | A | [Falstad](https://www.falstad.com/circuit/e-inductkick.html) |
| 9 | Filter | take the noise out of a shaking sensor signal; move the cut-off | A | [Falstad](https://www.falstad.com/circuit/e-filt-lopass.html) |
| | **Semiconductors** | | | |
| 10 | Diode and LED | lets current through one way only; which resistor an LED needs | A | [Falstad](https://www.falstad.com/circuit/e-diodecurve.html) |
| 11 | MOSFET | a small signal switches a large current; with too little gate voltage it is half on and gets hot | A | [Falstad](https://www.falstad.com/circuit/e-nmosfet.html) |
| 12 | Flyback diode | a spike when the motor is switched off; quiet with a diode | A | [Falstad](https://www.falstad.com/circuit/e-inductkick-block.html) |
| 13 | Op-amp | make a few mV larger, to measure a motor's current | B | [Falstad](https://www.falstad.com/circuit/e-amp-noninvert.html) |
| | **Digital, and how parts talk** | | | |
| 14 | Logic level and pull-up | what happens when 3.3 V and 5 V parts meet; why an open pin changes by itself | A | – |
| 15 | PWM | change the duty, and the mean voltage and the motor's speed change | A | [Falstad](https://www.falstad.com/circuit/e-555pulsemod.html) |
| 16 | ADC | fewer bits and samples break the signal; aliasing | A | – |
| 17 | UART, I2C, SPI | what each bit looks like on the wire | A | [Wokwi](https://docs.wokwi.com/guides/logic-analyzer) |
| 18 | CAN ◆ | the difference of two wires is the signal, so noise cancels out; whose message goes first when two speak at once | A | [How fast a bus is](https://jewel-nath.github.io/robotics-wiki/wiki/concepts/how-fast-a-bus-is.html) |
| | **Motors and power** | | | |
| 19 | H-bridge | four switches for forward, back and brake; a short when the wrong two are on together | A | – |
| 20 | DC motor | under load the speed falls and the current rises; blocked, it takes the stall current | A | – |
| 21 | Stepper, servo, BLDC | how coils and magnets turn it inside; which one for which job | B | [Wokwi](https://docs.wokwi.com/parts/wokwi-stepper-motor) |
| 22 | LDO and buck converter | one turns the extra voltage into heat, the other switches it down | B | – |
| 23 | Battery ◆ | how long it lasts, how much current it gives, how far the voltage sinks under load; BMS and charging | A | [Calculator](https://jewel-nath.github.io/robotics-wiki/wiki/concepts/battery-run-time-and-peak-current.html) |
| 24 | Fuse, wire and protection ◆ | the fuse blows before the wire burns; safe from a battery the wrong way round, spikes and inrush | A | [Calculator](https://jewel-nath.github.io/robotics-wiki/wiki/concepts/wire-voltage-drop-and-fuse.html) |
| 25 | Noise and decoupling | take away the capacitor beside the chip, and watch 3.3 V shake | A | – |
| | **Measuring** | | | |
| 26 | Multimeter, oscilloscope, logic analyzer | which one when, where the probe goes; set the trigger and catch a signal | A | – |

**Do it by hand,** one for each part:
1. With a battery, resistors, LEDs and a multimeter, measure lessons 1 to 5 and compare with your sums.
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
| 9 | Springs and vibration | the beat at which an arm shakes most (resonance); what more damping does | A | [Springs, in Bangla](https://phet.colorado.edu/sims/html/masses-and-springs/latest/masses-and-springs_bn.html) |
| | **Bend or break** | | | |
| 10 | Stress and strain | how far it stretches when pulled, and where it no longer comes back (yield) | A | [DoITPoMS](https://www.doitpoms.ac.uk/tlplib/mechanical_testing_metals/index.php) |
| 11 | Bending | twice the height is 8 times as stiff; why a hollow tube is good | A | [Beam](https://www.doitpoms.ac.uk/tlplib/beam_bending/HTML5/beam_only3.html) |
| 12 | Torsion, shear, buckling | a shaft twists, a bolt is cut, a thin post suddenly folds | B | [DoITPoMS](https://www.doitpoms.ac.uk/tlplib/beam_bending/index.php) |
| 13 | Stress concentration and fatigue | stress gathers in a sharp corner and sinks in a round one; after thousands of moves a small load breaks it | B | [DoITPoMS](https://www.doitpoms.ac.uk/tlplib/photoelasticity/index.php) |
| 14 | Safety factor | a knock, a bad print, a wrong sum: how much room to leave | A | – |
| 15 | Choosing a material | the same arm in aluminium, steel, PLA, nylon and carbon fibre: weight, bending and price side by side | A | [DoITPoMS](https://www.doitpoms.ac.uk/tlplib/mechanical_properties/index.php) |
| 16 | Heat and heat sink ◆ | which way a motor's heat leaves, and in how many minutes it reaches the limit | A | [Calculator](https://jewel-nath.github.io/robotics-wiki/wiki/concepts/motor-heat.html) |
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

### Step 3: Software and mathematics

| Field | What you learn | Level |
|---|---|---|
| Software | Linux, terminal, Git, Python, the beginning of C++ | A |
| Mathematics | matrix, derivative, the beginning of probability; vectors, sine and cosine once more | A |
| Product planning | the problem, the user, requirements, block diagram, budget for money and weight | A |

- Install Linux (WSL), Git and MuJoCo. Open a robot in MuJoCo, drop it, move a joint.
- Write the requirements of One Joint on one page, all in numbers: how heavy, how far, how fast, how exact, how much money. Its torque and current you can compute yourself by now.

**See it today:** [sine and cosine, in Bangla](https://phet.colorado.edu/sims/html/trig-tour/latest/trig-tour_bn.html) · [derivative, in Bangla](https://phet.colorado.edu/sims/html/calculus-grapher/latest/calculus-grapher_bn.html)

**Passed when**
- You run a program from the terminal, change it, keep it in Git, and go back to the version before.
- Somebody else read your requirements and understood them.

### Step 4: Microcontroller and firmware

| Field | What you learn | Level |
|---|---|---|
| Language | C/C++, memory, pointer | A |
| The inside of a microcontroller | clock, register, GPIO, timer, PWM, ADC, interrupt, DMA | A |
| Sensors | encoder, IMU, distance sensor, calibration | A |
| Firmware architecture | state machine, RTOS task, priority, queue, watchdog, safe stop | A |
| Debugging | debugger, log, logic analyzer | A |
| Bootloader | how a program gets into the chip and is updated | B |

**Interactive lessons**
- The inside of a microcontroller · From timer to PWM · Interrupt · Encoder · How an RTOS shares the time · State machine and watchdog

**Passed when**
- An ESP32 reads the encoder, turns the motor both ways, and stops it by itself within half a second when the commands stop.

**Keep beside it:** [Miro Samek's video course](https://www.state-machine.com/video-course) (interrupts: lessons 16 to 20, RTOS: 22 to 28)

### Step 5: Motor control

**You build: One Joint.** A gear motor, encoder, driver, ESP32 and the arm of 150 mm that you printed, with 200 g at its end. If the arm weighs 40 g, the hardest position needs 0.32 N·m (3.3 kg·cm), so take a motor rated for at least 5 kg·cm (computed, not measured).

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

### Step 6: PCB design

**You build two boards.** The first is small, by your own hands and without AI: a motor switch of about 10 parts, with a MOSFET, a flyback diode, an LED and connectors. It takes you through all 16 tasks once. Then the **Joint Board,** together with AI: microcontroller, motor driver, encoder, current sensor, CAN, buck converter and protection.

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
- The inside of a board: open its layers, vias and pads · From symbol to footprint to track · Placement: drag the parts and make the loop small · Return path: which way the current comes back in the ground below · How wide a trace: current and heat · Thermal vias · The hot loop of a buck converter · Bring-up: find the fault in a broken board

**Passed when**
- The small board has the right voltage at the first power-on, and drives a motor.
- One Joint runs as before, now on the Joint Board. CAN runs for an hour and loses no message.
- You can say why each part is on the board, without looking it up.

**Know of it, at level C:** high-speed signals, impedance, RF, the tests for EMI/EMC.

**Keep beside it:** [Getting started in KiCad](https://docs.kicad.org/10.0/en/getting_started_in_kicad/getting_started_in_kicad.html) · the wiki's [steps for a board with AI](https://github.com/jewel-nath/robotics-wiki/blob/main/wiki/build-with-ai/pcb-design/steps.md) and [the last gate before the order](https://github.com/jewel-nath/robotics-wiki/blob/main/skills/pcb-freeze-gate/SKILL.md)

### Step 7: ROS 2 and simulation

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

**Keep beside it:** the wiki's [Robot Software](https://github.com/jewel-nath/robotics-wiki/blob/main/wiki/education/robot-software.md) and [Simulation](https://github.com/jewel-nath/robotics-wiki/blob/main/wiki/education/simulation.md)

### Step 8: A robot that drives itself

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

### Step 9: An arm that picks things up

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

### Step 10: A robot that learns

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
- The program of step 9 and the taught policy stand side by side, from the same 20 starts.
- You watched the videos and sorted where the policy loses, and why.
- Somebody else can run your dataset, training and test again.

**Keep beside it:** [LeRobot's guide](https://huggingface.co/docs/lerobot/en/il_robots) · the wiki's [Robots That Learn](https://github.com/jewel-nath/robotics-wiki/blob/main/wiki/education/robot-learning.md)

### Step 11: System, test and safety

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

### Step 12: Product and job

**You build: Product.** The first version of your own.

| Field | What you learn | Level |
|---|---|---|
| Product | price, BOM, EVT/DVT/PVT, suppliers | B |
| Deployment | firmware OTA and rollback, telemetry, remote monitoring, spare parts, field troubleshooting | B |
| | fleet management, predictive maintenance, customer support, product lifecycle | C |
| Job | portfolio, interview, [your door](#8-getting-a-job) | A |

**Interactive lessons**
- How many of 100 fail

**Passed when**
- A stranger puts the robot together with the guide alone and uses it for a week.
- You sent an update out, and took it back.

## 5. What a lesson looks like

People like the [lesson on inverse kinematics](https://www.kuant.space/inverse-kinematics/) because the robot is on the left, the mathematics on the right, and both have the same numbers. But only the camera can be moved: nobody can change the target or a number, and it asks no question. In our lessons the learner does something. **Each lesson has only three parts,** because many steps put people off. The lesson on torque as an example:

| Part | What happens | In the lesson on torque |
|---|---|---|
| 1. Learn | begins with a question about a real robot and says one thing at a time. The words and the picture can both be pressed, numbers can be changed, and the sum changes before your eyes | why does the SO-101's shoulder motor struggle when the arm is stretched out? Make the arm longer and the arrow of the torque grows |
| 2. Practice | a few short questions, without AI. Every answer runs in the picture, the wrong ones too, and the page says where the mistake is | an arm twice as long: how much more work for the motor? How many N·m and kg·cm for your own arm? |
| 3. Build | put the real parts together, measure, and compare with the sum | measure the pull at the end of the arm with a kitchen scale, then choose a motor for this torque |

- **Look:** a clear moving picture on the left, a little text that is easy to read on the right. One idea on each screen.
- **A colour means the same in all lessons:** orange and blue are two opposites. In electronics 6 V and 0 V, in mechanics what pulls and what holds. White beads are something that flows, yellow can be pressed, red is danger and nothing else ([the whole list](lessons/README.md)).
- **Flat or 3D:** circuits, sums and graphs are flat. Real parts are flat too, and only where they are needed. 3D only where it is hard to understand without it, such as a motor that is opened part by part.
- **107 small lessons in all,** each the answer to one question. 61 are on the basics: electronics 26, mechanics 27, PCB 8.
- **Language:** in the Bangla text technical words stay English, and each is explained in one line when it first comes.
- **No lesson of ours** for Git, installing, or where a button is in KiCad. For those we point to the best of the wiki's [checked courses](https://github.com/jewel-nath/robotics-wiki/blob/main/wiki/education/courses/README.md).

The rules with their evidence: [lesson-design.md](research/lesson-design.md).

## 6. Rules for learning with AI

With AI the work gets done, but you may learn less:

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
| Microcontroller | **ESP32,** then **STM32** in step 6 | the ESP32 is cheap and easy. The STM32 goes deeper into motor control and CAN | the brand is seldom named. RTOS, CAN and the oscilloscope are |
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
| 1 and 2 | All the basics, side by side. Take the examples from EduBot Micro: its motor, battery and body |
| 5 | One Joint, new, at small cost |
| 6 | First the small board by yourself. Then **EduBot Micro's V1.0 board** in place of the Joint Board: its 309 parts are drawn and reviewed. Go through the 16 tasks on this board, understand it block by block yourself, then bring it up |
| 8 | EduBot Micro itself |
| 9 and 10 | the SO-101, from which EduBot Arm starts too |
| 12 | EduBot Reach, or what you want to sell |

OrbiBot V1 drove on ROS 2, so parts of steps 3, 7 and 8 should go faster for you.

## 10. What is decided and what is open

**Decided (Jewel, 2026-12-25):**
- The 26 lessons on electronics, the 27 on mechanics and the 16 tasks of PCB design, as they are arranged here.
- The two basics come before everything else, side by side. Linux, Git, C++ and mathematics follow.
- Each lesson has three parts: Learn, Practice, Build. A clear picture on the left, the text on the right. 3D only where it is needed to teach.
- All lessons look like "Coloured wires": the colour is the voltage, one idea on each screen.
- The name is `robotics-lessons`, for the folder and for the GitHub repository.
- After the H-bridge comes number 1 of electronics (voltage, current, resistance), number 2 of mechanics (torque), then number 2 of electronics (power and heat). All three are made. The DC motor and gears come next.
- The website will be on GitHub Pages, from the day the repository is public.
- The Robotics Wiki's research is used in the lessons. So we look there before we make each one.

**Open:**

| Question | Proposal |
|---|---|
| How many hours a week? | computed with 12 |
| The DC motor or gears, which one first? | number 20 of electronics, **DC motor:** why the current grows when the wheel is blocked is the question at which power and heat stops |
| In which order after that? | first those without a good ready-made one ("–") |
| Which door to a job? | robotics software, with integration and test beside it |
| How does it go with the wiki? | the wiki is the place for facts: parts, prices, courses, guides. This is the place to learn. A lesson links to the wiki for facts and does not write them again |
| A domain of its own for the website? | before its links are given to many people. When a repository is renamed or moves, old links to its GitHub Pages stop working |
| When public, under which licence? | when the first few lessons are good. Apache-2.0, as the wiki. Before that section 9 has to go, out of git's history too |
