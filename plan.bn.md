# Full Stack Robotics: plan

**অবস্থা:** খসড়া 5, 2026-12-25। Basics-এর তালিকা, PCB-র 16টা কাজ, ধাপের ক্রম, lesson-এর তিনটা ভাগ আর চেহারা ঠিক হয়েছে। চারটা lesson তৈরি: Voltage, current, resistance; Power আর তাপ; H-bridge; আর Torque। [English](plan.en.md)

**কার জন্য:** যে programming জানে, Claude Code, Codex বা Antigravity দিয়ে দ্রুত code লেখে, আর এখন একটা robot শুরু থেকে শেষ পর্যন্ত নিজে বানাতে চায়।

**শেষে হাতে থাকবে দুটো জিনিস:** নিজের বানানো একটা product, আর viva-তে প্রতিটা সিদ্ধান্ত নিজের মুখে বোঝানোর ক্ষমতা। একই পথ ধরে সবার জন্য interactive lesson তৈরি হবে, বাংলা আর English-এ।

[বারোটা ধাপ](#3-বারোটা-ধাপ-এক-নজরে) · [Electronics](#ধাপ-1-electronics-basics) · [Mechanical](#ধাপ-2-mechanical-basics) · [PCB](#ধাপ-6-pcb-design) · [Lesson](#5-প্রতিটা-lesson-যেমন-হবে) · [AI-এর নিয়ম](#6-ai-দিয়ে-শেখার-নিয়ম) · [Tools](#7-কোন-tool) · [চাকরি](#8-চাকরির-প্রস্তুতি) · [Jewel-এর পথ](#9-jewel-এর-নিজের-পথ) · [ঠিক হয়েছে আর বাকি](#10-যা-ঠিক-হয়েছে-আর-যা-বাকি)

## 1. তিনটা মূল কথা

1. **AI বানাবে। কী চাই সেটা তুমি বলবে, ভুল তুমি ধরবে, মাপবেও তুমি।** Code, CAD আর schematic AI দ্রুত লেখে। এই motor-এ হবে কি না, part-টা ভাঙবে কি না, board গরম হচ্ছে কেন, এসবের উত্তর তোমার কাছে থাকতে হবে।
2. **Basics আগে, পুরোটা।** Electronics আর mechanical-এর প্রতিটা বিষয় আগে চোখে দেখা, তারপর নিজে হিসাব, তারপর হাতে মাপা।
3. **প্রতিটা ধাপের শেষে কিছু একটা বানাও।** প্রথম বড় জিনিস একটা joint। তার ভেতরেই motor, gear, bearing, driver, encoder আর PID সব আছে। একটা joint পুরো বুঝলে arm মানে ছয়টা joint, আর mobile robot মানে দুটো।

## 2. কোন জিনিস কতটা গভীরে

| স্তর | মানে | কীভাবে বুঝবে হয়েছে |
|---|---|---|
| **A: নিজে পারি** | AI ছাড়া হিসাব করি, বোঝাই, debug করি | 10 মিনিটে whiteboard-এ আরেকজনকে বোঝাতে পারো |
| **B: যাচাই পারি** | AI বানায়। আমি সংখ্যায় spec দিই, ভুল ধরি, মেপে দেখি | ইচ্ছা করে ভুল রাখা একটা design থেকে ভুলটা খুঁজে পাও |
| **C: চিনি** | কী জিনিস, কখন লাগে, কোথায় খুঁজবো জানি | দরকার হলে এক দিনে শুরু করতে পারো |

সবকিছু A করতে গেলে শেষ হবে না। Viva-র জন্য A স্তরটাই সবচেয়ে জরুরি।

## 3. বারোটা ধাপ এক নজরে

| ধাপ | কী শিখবে | শেষে কী বানাবে | ঘণ্টা |
|---|---|---|---|
| [1. Electronics basics](#ধাপ-1-electronics-basics) | voltage থেকে motor, battery আর protection: 26টা lesson | breadboard-এর circuit, যার মাপ তোমার হিসাবের সাথে মেলে | 90 |
| [2. Mechanical basics](#ধাপ-2-mechanical-basics) | force থেকে strength, gear, CAD আর বানানো: 27টা lesson | নিজের আঁকা, print করা একটা হাত, যেটা ভার নেয় | 100 |
| [3. Software আর গণিত](#ধাপ-3-software-আর-গণিত) | Linux, Git, C++-এর শুরু, matrix, derivative, probability | simulation-এ একটা robot, One Joint-এর requirement | 25 |
| [4. Microcontroller আর firmware](#ধাপ-4-microcontroller-আর-firmware) | C/C++, timer, interrupt, encoder, RTOS | ESP32 যেটা motor ঘোরায় আর বিপদে নিজে থামায় | 60 |
| [5. Motor control](#ধাপ-5-motor-control) | PID, cascaded loop, FOC | **One Joint** | 70 |
| [6. PCB design](#ধাপ-6-pcb-design) | requirement থেকে bring-up: 16টা কাজ | ছোট একটা board নিজে, তারপর **Joint Board** | 100 |
| [7. ROS 2 আর simulation](#ধাপ-7-ros-2-আর-simulation) | node, topic, tf2, URDF, MuJoCo | One Joint-এর digital twin | 80 |
| [8. যে robot নিজে চলে](#ধাপ-8-যে-robot-নিজে-চলে) | odometry, Kalman filter, SLAM, Nav2 | **Mobile Robot** | 150 |
| [9. যে arm জিনিস তোলে](#ধাপ-9-যে-arm-জিনিস-তোলে) | FK, IK, dynamics, camera, MoveIt 2 | **Arm** | 160 |
| [10. যে robot শেখে](#ধাপ-10-যে-robot-শেখে) | PyTorch, imitation learning, VLA, RL | **Robot That Learns** | 150 |
| [11. System, test আর নিরাপত্তা](#ধাপ-11-system-test-আর-নিরাপত্তা) | architecture, FMEA, test, safety | নিজের robot-এর test report | 60 |
| [12. Product আর চাকরি](#ধাপ-12-product-আর-চাকরি) | খরচ, manufacturing, OTA, portfolio | **Product** | 110 |

**মোট প্রায় 1155 ঘণ্টা:** সপ্তাহে 12 ঘণ্টা দিলে 22 মাস, 20 ঘণ্টা দিলে 13 মাস। ঘণ্টাগুলো অনুমান, মাপা না। Basics শেষে নিজের আসল সময় দিয়ে বাকিটা ঠিক করবে।

**ধাপ 1 আর 2 পাশাপাশি চলবে:** এক সপ্তাহ electronics, পরের সপ্তাহ mechanical। সপ্তাহে 12 ঘণ্টায় দুটো মিলে প্রায় 4 মাস। এই দুই ধাপে স্কুলের গণিতই যথেষ্ট: vector, sin আর cos যে lesson-এ লাগে, সেখানেই আসবে।

সব robot-এর ভেতরের রাস্তা একই। আমরা ডান দিক থেকে শুরু করে বাঁ দিকে এগোই:

```
Sensors  →  Perception, state estimation  →  Planning, decision  →  Control   →  Actuators
step 4        step 8, 9, 10                    step 8, 9, 10         step 5, 9    step 1, 2, 6
```

## 4. ধাপ ধরে ধরে

**◆** মানে lesson-টার formula-র পরীক্ষিত calculator [Robotics Wiki](https://jewel-nath.github.io/robotics-wiki/wiki/concepts/)-তে আছে। **আজই দেখো** মানে আমাদের lesson তৈরি হওয়ার আগেই যেটা free-তে খুলে দেখা যায়; "–" মানে তৈরি কিছু যাচাই করে পাইনি, তাই ওগুলোর lesson আগে বানাবো।

### ধাপ 1: Electronics basics

**শুরুর আগে, নিরাপত্তা:** wall socket-এ লাগানো কিছু খুলবে না। Power নেবে USB, AA battery বা current limit-ওয়ালা bench supply থেকে। Soldering-এ চশমা পরো, আর ধোঁয়া মুখ থেকে দূরে রাখো। Lithium battery ধাপ 8-এর আগে না, আর তার আগে [battery-র নিয়ম](https://github.com/jewel-nath/robotics-wiki/blob/main/wiki/components/power/battery.md) পড়ো।

| # | Lesson | চোখে যা দেখবে আর নাড়াবে | স্তর | আজই দেখো |
|---|---|---|---|---|
| | **বিদ্যুৎ কীভাবে চলে** | | | |
| 1 | Voltage, current, resistance | voltage বাড়ালে charge জোরে চলে, resistance বাড়ালে আটকায়; পাশে V = I·R বদলায় | A | [Ohm's law, বাংলা](https://phet.colorado.edu/sims/html/ohms-law/latest/ohms-law_bn.html) |
| 2 | Power আর তাপ | current দ্বিগুণ হলে তাপ 4 গুণ; resistor কখন পুড়বে | A | [Circuit kit, বাংলা](https://phet.colorado.edu/sims/html/circuit-construction-kit-dc/latest/circuit-construction-kit-dc_bn.html) |
| 3 | Series আর parallel | current কোথায় ভাগ হয়, voltage কোথায় ভাগ হয় | A | ঐ kit-এই |
| 4 | KCL আর KVL | এক বিন্দুতে যত ঢোকে তত বের হয়; voltage-কে উচ্চতা ধরে loop ঘুরে একই জায়গায় ফেরা | A | [Virtual lab, বাংলা](https://phet.colorado.edu/sims/html/circuit-construction-kit-dc-virtual-lab/latest/circuit-construction-kit-dc-virtual-lab_bn.html) |
| 5 | Voltage divider | 5 V থেকে 3.3 V বানানো; load লাগালে কেন নেমে যায় | A | [Falstad](https://www.falstad.com/circuit/e-voltdivide.html) |
| 6 | Ground | দুই board-এর মাঝের ground-এর তার খুলে দিলে signal কেন এলোমেলো হয় | A | – |
| | **যা সময়ের সাথে বদলায়** | | | |
| 7 | Capacitor | ট্যাঙ্কের মতো ভরে আর খালি হয়; R আর C বদলালে সময় বদলায় | A | [Capacitor lab, বাংলা](https://phet.colorado.edu/sims/html/capacitor-lab-basics/latest/capacitor-lab-basics_bn.html) |
| 8 | Inductor | current হঠাৎ থামাতে গেলে voltage লাফ দেয় | A | [Falstad](https://www.falstad.com/circuit/e-inductkick.html) |
| 9 | Filter | কাঁপতে থাকা sensor signal থেকে noise বাদ; cut-off সরাও | A | [Falstad](https://www.falstad.com/circuit/e-filt-lopass.html) |
| | **Semiconductor** | | | |
| 10 | Diode আর LED | একদিকে যায়, উল্টোদিকে না; LED-র resistor কত হবে | A | [Falstad](https://www.falstad.com/circuit/e-diodecurve.html) |
| 11 | MOSFET | ছোট signal দিয়ে বড় current; gate-এর voltage কম হলে আধা চালু থাকে আর গরম হয় | A | [Falstad](https://www.falstad.com/circuit/e-nmosfet.html) |
| 12 | Flyback diode | motor বন্ধ করলে spike; diode লাগালে শান্ত | A | [Falstad](https://www.falstad.com/circuit/e-inductkick-block.html) |
| 13 | Op-amp | motor-এর current মাপতে কয়েক mV-কে বড় করা | B | [Falstad](https://www.falstad.com/circuit/e-amp-noninvert.html) |
| | **Digital আর কথা বলা** | | | |
| 14 | Logic level আর pull-up | 3.3 V আর 5 V-এর part মেলালে কী হয়; খোলা pin কেন নিজে নিজে বদলায় | A | – |
| 15 | PWM | duty বদলালে গড় voltage বদলায়, motor-এর গতিও | A | [Falstad](https://www.falstad.com/circuit/e-555pulsemod.html) |
| 16 | ADC | bit আর sample rate কমালে signal ভেঙে যায়; aliasing | A | – |
| 17 | UART, I2C, SPI | প্রতিটা bit তারে কেমন দেখায় | A | [Wokwi](https://docs.wokwi.com/guides/logic-analyzer) |
| 18 | CAN ◆ | দুই তারের তফাতটাই signal, তাই noise কেটে যায়; একসাথে বললে কার message আগে যায় | A | [Bus কত দ্রুত](https://jewel-nath.github.io/robotics-wiki/wiki/concepts/how-fast-a-bus-is.html) |
| | **Motor আর power** | | | |
| 19 | H-bridge | চারটা switch দিয়ে সামনে, পেছনে আর brake; ভুল দুটো একসাথে চালু হলে short | A | – |
| 20 | DC motor | ভার বাড়লে speed কমে আর current বাড়ে; আটকে গেলে stall current | A | – |
| 21 | Stepper, servo, BLDC | ভেতরের coil আর magnet কীভাবে ঘোরায়; কোন কাজে কোনটা | B | [Wokwi](https://docs.wokwi.com/parts/wokwi-stepper-motor) |
| 22 | LDO আর buck converter | একটা বাড়তি voltage তাপ করে ফেলে, আরেকটা switch করে নামায় | B | – |
| 23 | Battery ◆ | কতক্ষণ চলে, কত current দেয়, ভার পড়লে voltage কত নামে; BMS আর charging | A | [Calculator](https://jewel-nath.github.io/robotics-wiki/wiki/concepts/battery-run-time-and-peak-current.html) |
| 24 | Fuse, তার আর protection ◆ | তার পোড়ার আগে fuse কাটে; উল্টো battery, spike আর inrush থেকে বাঁচানো | A | [Calculator](https://jewel-nath.github.io/robotics-wiki/wiki/concepts/wire-voltage-drop-and-fuse.html) |
| 25 | Noise আর decoupling | chip-এর পাশের capacitor সরালে 3.3 V কেমন কেঁপে ওঠে | A | – |
| | **মাপা** | | | |
| 26 | Multimeter, oscilloscope, logic analyzer | কোনটা কখন, probe কোথায়; trigger বসিয়ে signal ধরা | A | – |

**হাতে করো,** প্রতি ভাগে একটা:
1. Battery, resistor, LED আর multimeter দিয়ে lesson 1 থেকে 5 মেপে হিসাবের সাথে মেলাও।
2. একটা RC circuit ভরতে কত সময় নেয় মাপো।
3. MOSFET দিয়ে ছোট motor চালাও আর থামাও, flyback diode সহ। Diode ছাড়া spike শুধু simulation-এ দেখো।
4. তৈরি example code দিয়ে দুটো board-কে I2C-তে কথা বলাও, logic analyzer-এ প্রতিটা bit পড়ো।
5. একটা gear motor-এর voltage, current আর speed মেপে তার torque আর speed-এর রেখা আঁকো।
6. Solder করো, তার crimp করো, আর একটা motor driver-এর datasheet থেকে পাঁচটা সীমা খুঁজে বের করো।

**পাস**
- একটা অচেনা ছোট circuit দেখে কোথায় কত volt আর কত ampere, হিসাব করে 10%-এর মধ্যে বলতে পারো।
- কেউ একটা তার খুলে দিলে পাঁচ মিনিটে খুঁজে পাও।
- Motor চালু আর বন্ধ হলেও microcontroller reset হয় না, আর কেন হয় না সেটা বোঝাতে পারো।

### ধাপ 2: Mechanical basics

**শুরুর আগে, নিরাপত্তা:** ঘুরন্ত motor আর gear থেকে চুল, জামার হাতা আর আঙুল দূরে রাখো। 3D printer গরম হয় আর নিজে নড়ে, তাই রাতে বা খালি ঘরে চালিয়ে রাখবে না।

| # | Lesson | চোখে যা দেখবে আর নাড়াবে | স্তর | আজই দেখো |
|---|---|---|---|---|
| | **বল আর ভারসাম্য** | | | |
| 1 | Force আর vector | দুই দিকের টান যোগ হয়ে কোন দিকে যায়; kg আর N-এর তফাত | A | [Vector, বাংলা](https://phet.colorado.edu/sims/html/vector-addition/latest/vector-addition_bn.html) |
| 2 | Torque ◆ | হাত লম্বা হলে motor-এর কষ্ট কীভাবে বাড়ে | A | [দাঁড়িপাল্লা, বাংলা](https://phet.colorado.edu/sims/html/balancing-act/latest/balancing-act_bn.html) |
| 3 | Free-body diagram | robot-কে আলাদা করে প্রতিটা বলের তীর আঁকা; যোগফল শূন্য হলে স্থির | A | [Bicycle](https://ciechanow.ski/bicycle/) |
| 4 | Centre of mass ◆ | battery ওপরে বা কিনারায় সরালে robot কখন উল্টায় | A | [Calculator](https://jewel-nath.github.io/robotics-wiki/wiki/concepts/tipping-and-braking.html) |
| 5 | Friction | চাকা কখন পিছলায়; gripper কত চাপলে জিনিস পড়ে না | A | [Friction, বাংলা](https://phet.colorado.edu/sims/html/friction/latest/friction_bn.html) |
| | **গতি আর শক্তি** | | | |
| 6 | গতি আর F = m·a | একই brake-এ ভারী robot কত দূর গিয়ে থামে | A | [বল আর গতি, বাংলা](https://phet.colorado.edu/sims/html/forces-and-motion-basics/latest/forces-and-motion-basics_bn.html) |
| 7 | Moment of inertia | একই ভার দ্বিগুণ দূরে রাখলে ঘোরানো 4 গুণ কঠিন | A | – |
| 8 | Energy আর power ◆ | ঢাল বেয়ে উঠতে motor-এর কত watt লাগে | A | [Skate park, বাংলা](https://phet.colorado.edu/sims/html/energy-skate-park/latest/energy-skate-park_bn.html) |
| 9 | Spring আর vibration | কোন তালে হাত সবচেয়ে বেশি কাঁপে (resonance); damping বাড়ালে কী হয় | A | [Spring, বাংলা](https://phet.colorado.edu/sims/html/masses-and-springs/latest/masses-and-springs_bn.html) |
| | **বাঁকবে না ভাঙবে** | | | |
| 10 | Stress আর strain | টানলে কতটা লম্বা হয়, আর কোথায় গিয়ে আর ফেরে না (yield) | A | [DoITPoMS](https://www.doitpoms.ac.uk/tlplib/mechanical_testing_metals/index.php) |
| 11 | Bending | উচ্চতা দ্বিগুণ করলে 8 গুণ শক্ত; ফাঁপা tube কেন ভালো | A | [Beam](https://www.doitpoms.ac.uk/tlplib/beam_bending/HTML5/beam_only3.html) |
| 12 | Torsion, shear, buckling | shaft মোচড়ায়, bolt কাটে, সরু খুঁটি হঠাৎ বেঁকে যায় | B | [DoITPoMS](https://www.doitpoms.ac.uk/tlplib/beam_bending/index.php) |
| 13 | Stress concentration আর fatigue | ধারালো কোণে চাপ জমে, গোল করলে কমে; হাজারবার নড়লে অল্প চাপেও ভাঙে | B | [DoITPoMS](https://www.doitpoms.ac.uk/tlplib/photoelasticity/index.php) |
| 14 | Safety factor | ধাক্কা, খারাপ print, ভুল হিসাব: কত গুণ জায়গা রাখবে | A | – |
| 15 | Material বাছা | একই হাত aluminium, steel, PLA, nylon আর carbon fibre-এ: ওজন, বাঁক আর দাম পাশাপাশি | A | [DoITPoMS](https://www.doitpoms.ac.uk/tlplib/mechanical_properties/index.php) |
| 16 | তাপ আর heat sink ◆ | motor-এর তাপ কোন পথে বের হয়, কত মিনিটে সীমায় পৌঁছায় | A | [Calculator](https://jewel-nath.github.io/robotics-wiki/wiki/concepts/motor-heat.html) |
| | **Machine-এর part** | | | |
| 17 | Gear ◆ | speed দিয়ে torque কেনা; backlash | A | [Gears](https://ciechanow.ski/gears/) |
| 18 | Gearbox-এর ধরন | planetary, worm, harmonic, cycloidal: ভেতরটা ঘুরতে দেখা | B | – |
| 19 | Belt, chain, lead screw | ঘোরা থেকে সোজা চলা; এক পাকে কত mm | B | – |
| 20 | Shaft আর bearing | ভার কে নেয়; দুটো bearing দূরে সরালে কী লাভ | A | – |
| 21 | Screw আর insert | টাইট করা bolt spring-এর মতো টেনে ধরে; কেন ঢিলা হয়; plastic-এ brass insert | A | – |
| 22 | Linkage আর gripper | চারটা কাঠি দিয়ে গতি বদলানো; degree of freedom গোনা | B | – |
| | **Design আর বানানো** | | | |
| 23 | CAD | একটা সংখ্যা বদলাও, পুরো part বদলায়: sketch, constraint, assembly, drawing | A | [FreeCAD-এর প্রথম part](https://www.youtube.com/watch?v=KmtqNaGPiiQ) |
| 24 | Fit, tolerance আর GD&T | 10 mm-এর hole-এ 10 mm-এর shaft কেন ঢোকে না; পাঁচটা part-এর ছোট ভুল জমে কত হয় | A | – |
| 25 | 3D print-এর জন্য design | layer-এর দিক ঘোরালে শক্তি কেমন বদলায়; overhang, দেয়াল | A | – |
| 26 | CNC, laser, sheet metal, injection moulding | কোন আকার কোনটায় হয় (DFM); কত পিসে কোনটা সস্তা | B | – |
| 27 | FEA | রঙের ছবি পড়া; mesh বদলালে উত্তর বদলায়; হাতের হিসাবের সাথে মেলানো | B | [DoITPoMS](https://www.doitpoms.ac.uk/tlplib/fem/index.php) |

**হাতে করো,** প্রতি ভাগে একটা:
1. রান্নাঘরের scale আর একটা কাঠি দিয়ে torque মাপো: একই ভার, তিনটা দূরত্ব।
2. একটা ruler-এর মাথা টেনে ছাড়ো, ফোনের slow motion-এ সেকেন্ডে কয়বার কাঁপে গোনো।
3. একই ruler চওড়া করে আর খাড়া করে ভার ঝোলাও, কতটা নামে মেপে হিসাবের সাথে মেলাও।
4. নষ্ট printer বা খেলনা খুলে gear, belt, bearing আর shaft চিনে বের করো।
5. একটা motor holder আঁকো, কাগজে 1:1 ছেপে মেলাও, তারপর print করো।

**পাস**
- তোমার print করা হাত মাপা ভার নেয়, আর মাথা যতটা নামে সেটা তোমার হিসাবের 30%-এর মধ্যে।
- Drawing-এ একটা সংখ্যা বদলালে কিছু ভাঙে না।
- একটা অচেনা machine দেখে বলতে পারো কোন part কোন ভার নেয়, আর আগে কোনটা ভাঙবে।

**দুই basics-এর পাশে রাখো:** [MIT 2.72](https://ocw.mit.edu/courses/2-72-elements-of-mechanical-design-spring-2009/) (bearing, gear, spring) · [The Efficient Engineer](https://efficientengineer.com/) (statics, strength) · wiki-র [Mechanics](https://github.com/jewel-nath/robotics-wiki/blob/main/wiki/education/mechanics.md) আর [Electronics](https://github.com/jewel-nath/robotics-wiki/blob/main/wiki/education/electronics.md)

### ধাপ 3: Software আর গণিত

| বিষয় | কী শিখবে | স্তর |
|---|---|---|
| Software | Linux, terminal, Git, Python, C++-এর শুরু | A |
| গণিত | matrix, derivative, probability-র শুরু; vector, sin আর cos ঝালিয়ে নেওয়া | A |
| Product planning | সমস্যা, user, requirement, block diagram, খরচ আর ওজনের budget | A |

- Linux (WSL), Git আর MuJoCo বসাও। MuJoCo-তে একটা robot খোলো, ফেলে দেখো, একটা joint নাড়াও।
- One Joint-এর requirement এক পাতায় লেখো, সব সংখ্যায়: কত ভার, কত দূর, কত দ্রুত, কত নিখুঁত, কত টাকা। তার torque আর current এখন তুমি নিজেই হিসাব করতে পারো।

**আজই দেখো:** [sin আর cos, বাংলা](https://phet.colorado.edu/sims/html/trig-tour/latest/trig-tour_bn.html) · [derivative, বাংলা](https://phet.colorado.edu/sims/html/calculus-grapher/latest/calculus-grapher_bn.html)

**পাস**
- Terminal থেকে একটা program চালাও, বদলাও, Git-এ রাখো, আবার আগের version-এ ফেরো।
- আরেকজন তোমার requirement পড়ে বুঝেছে।

### ধাপ 4: Microcontroller আর firmware

| বিষয় | কী শিখবে | স্তর |
|---|---|---|
| ভাষা | C/C++, memory, pointer | A |
| Microcontroller-এর ভেতর | clock, register, GPIO, timer, PWM, ADC, interrupt, DMA | A |
| Sensor | encoder, IMU, distance sensor, calibration | A |
| Firmware architecture | state machine, RTOS task, priority, queue, watchdog, safe stop | A |
| Debugging | debugger, log, logic analyzer | A |
| Bootloader | program কীভাবে chip-এ ঢোকে, update হয় | B |

**Interactive lesson**
- Microcontroller-এর ভেতর · Timer থেকে PWM · Interrupt · Encoder · RTOS-এর সময় ভাগ · State machine আর watchdog

**পাস**
- ESP32 encoder পড়ে, motor দুই দিকে ঘোরায়, command বন্ধ হলে আধা সেকেন্ডে নিজে থামায়।

**পাশে রাখো:** [Miro Samek-এর video course](https://www.state-machine.com/video-course) (interrupt: lesson 16 থেকে 20, RTOS: 22 থেকে 28)

### ধাপ 5: Motor control

**বানাবে: One Joint।** Gear motor, encoder, driver, ESP32 আর তোমার print করা 150 mm হাত। হাতের মাথায় 200 g ঝুলবে। হাতটা 40 g ধরলে সবচেয়ে কঠিন অবস্থায় লাগে 0.32 N·m (3.3 kg·cm), তাই অন্তত 5 kg·cm rated একটা motor চাই (হিসাব করা, মাপা না)।

| বিষয় | কী শিখবে | স্তর |
|---|---|---|
| Control | feedback, PID, step response, anti-windup, feedforward, cascaded loop, sampling আর delay | A |
| BLDC motor | FOC | B |

**Interactive lesson**
- PID ◆ · Cascaded loop আর anti-windup · Feedforward · Sampling আর delay · FOC

**পাস**
- 10 বার 90° ঘোরে, প্রতিবার 2°-এর মধ্যে থামে।
- Encoder-এর তার খুললে বা command বন্ধ হলে আধা সেকেন্ডে motor নিজে বন্ধ হয়।
- হিসাবের torque আর current-এর পাশে মাপা মান লেখা আছে, তফাতের কারণসহ।
- 10 মিনিট ধরে রাখার পর motor-এর তাপমাত্রা তোমার হিসাবের কাছাকাছি।

**পাশে রাখো:** [SimpleFOC](https://docs.simplefoc.com/) · wiki-র [Motion](https://github.com/jewel-nath/robotics-wiki/blob/main/wiki/education/motion.md)

### ধাপ 6: PCB design

**দুটো board বানাবে।** প্রথমটা ছোট, নিজের হাতে, AI ছাড়া: একটা motor switch, MOSFET, flyback diode, LED আর connector নিয়ে প্রায় 10টা part। এতে 16টা কাজই একবার করা হয়ে যায়। তারপর **Joint Board,** AI-এর সাথে: microcontroller, motor driver, encoder, current sensor, CAN, buck converter আর protection।

| # | কাজ | কী করবে | এগোবে যখন |
|---|---|---|---|
| | **ভাবা** | | |
| 1 | Requirement | board কী করবে: কত volt, কত ampere, কত বড়, কী connector, কত টাকা | প্রতিটা চাওয়া মেপে দেখা যায় |
| 2 | Block diagram আর power tree | কে কাকে power দেয়, কে কত current নেয় | power budget আর তাপের হিসাব আছে |
| 3 | Pin map | কোন signal কোন pin-এ, datasheet দেখে | প্রতিটা pin কাজটা পারে, আর দুবার ব্যবহার হয়নি |
| 4 | Part বাছা | datasheet, দাম, stock, package | প্রতিটা part আজ কেনা যায় |
| 5 | হিসাব আর simulation | divider, inductor, sense resistor; গরমে আর fault-এ কী হয় | প্রতিটা part তার সীমার যথেষ্ট নিচে |
| | **Schematic** | | |
| 6 | Schematic আঁকা | symbol, net, label; maker-এর reference circuit মিলিয়ে | অচেনা একজন পড়ে বোঝে |
| 7 | ERC আর review | যে আঁকেনি সে দেখবে | 0 error, আর প্রতিটা warning-এর কারণ লেখা |
| 8 | Footprint | প্রতিটা part-এর পা datasheet-এর মাপে | কাগজে 1:1 ছেপে আসল part বসে |
| | **Layout** | | |
| 9 | আকার আর নিয়ম | outline, hole, layer stack, factory-র সীমা | factory-র সীমা KiCad-এ বসানো আছে |
| 10 | Placement | connector কিনারায়, capacitor chip-এর গায়ে, power-এর loop ছোট, antenna-র নিচে ফাঁকা | দুই পিঠ দেখে তুমি হ্যাঁ বলেছো |
| 11 | Routing | আগে বেশি current আর নাজুক signal, তারপর বাকি | কোনো net খোলা নেই |
| 12 | Ground plane আর তাপ | নিচে অটুট ground; গরম part-এর নিচে thermal via | কোনো signal কাটা ground-এর ওপর দিয়ে যায় না |
| 13 | DRC, লেখা আর review | silkscreen, pin 1, test point; আরেকজন দেখবে | 0 error, আর schematic-এর সাথে মেলে |
| | **বানানো** | | |
| 14 | Factory file আর order | Gerber, drill, BOM, CPL; viewer-এ দেখা; quote | আরেকজন file দেখে একই board বানাতে পারতো |
| 15 | Assembly আর bring-up | solder; short মাপা; current limit দিয়ে power; একটা একটা voltage; তারপর firmware | কাজ 1-এর সংখ্যাগুলো মাপে মেলে |
| 16 | ভুলের তালিকা আর revision 2 | কী ভুল হলো, কেন, পরেরবার কে ধরবে | প্রতিটা ভুলের জন্য একটা নতুন check |

**Interactive lesson**
- Board-এর ভেতর: layer, via আর pad খুলে দেখা · Symbol থেকে footprint থেকে তার · Placement: part টেনে বসিয়ে loop ছোট করো · Return path: current নিচের ground-এ কোন পথে ফেরে · Trace কত চওড়া: current আর তাপ · Thermal via · Buck converter-এর hot loop · Bring-up: নষ্ট board-এ fault খোঁজো

**পাস**
- ছোট board প্রথম power-এ ঠিক voltage দেয়, আর motor চালায়।
- One Joint আগের মতোই চলে, এবার Joint Board-এ। CAN-এ এক ঘণ্টা চালিয়ে একটা message-ও হারায় না।
- Board-এর প্রতিটা part কেন আছে, না দেখে বলতে পারো।

**C স্তরে চিনে রাখো:** high-speed signal, impedance, RF, EMI/EMC-র test।

**পাশে রাখো:** [KiCad দিয়ে শুরু](https://docs.kicad.org/10.0/en/getting_started_in_kicad/getting_started_in_kicad.html) · wiki-র [AI দিয়ে board বানানোর ধাপ](https://github.com/jewel-nath/robotics-wiki/blob/main/wiki/build-with-ai/pcb-design/steps.md) আর [order-এর আগের শেষ দরজা](https://github.com/jewel-nath/robotics-wiki/blob/main/skills/pcb-freeze-gate/SKILL.md)

### ধাপ 7: ROS 2 আর simulation

| বিষয় | কী শিখবে | স্তর |
|---|---|---|
| Software | modern C++, Docker, unit test, integration test, CI | A |
| ROS 2 | node, topic, service, action, QoS, tf2, launch, bag, RViz | A |
| | URDF, ros2_control, micro-ROS | B |
| Simulation | MuJoCo, Gazebo: ওজন, friction, time step | B |

**Interactive lesson**
- Node আর topic · QoS: message কোথায় হারায় · Frame আর quaternion ◆ · Simulation-এর ভেতর: time step আর contact

**পাস**
- One Joint ROS 2 থেকে চলে, আর তার digital twin-এর রেখা আসল joint-এর রেখার পাশে আঁকা আছে, তফাতের কারণসহ।

**পাশে রাখো:** wiki-র [Robot Software](https://github.com/jewel-nath/robotics-wiki/blob/main/wiki/education/robot-software.md) আর [Simulation](https://github.com/jewel-nath/robotics-wiki/blob/main/wiki/education/simulation.md)

### ধাপ 8: যে robot নিজে চলে

**বানাবে: Mobile Robot।** দুই চাকা, battery, lidar, IMU আর ROS 2। ঘরের map বানায়, যেখানে বলবে সেখানে যায়।

| বিষয় | কী শিখবে | স্তর |
|---|---|---|
| শরীর আর power | chassis, assembly, power budget, battery capacity, E-stop | A |
| কোথায় আছি (localization) | wheel kinematics, odometry, probability, Kalman filter | A |
| | sensor fusion, EKF, particle filter, LiDAR SLAM | B |
| | UKF, factor graph, visual SLAM | C |
| কীভাবে যাবো (navigation) | A*, Dijkstra | A |
| | costmap, local planner, behavior tree, Nav2 | B |
| কী দেখছি (perception) | OpenCV, object detection আর tracking | B |

**Interactive lesson**
- Wheel odometry ◆ · Kalman filter ◆ · Lidar scan মেলানো · Occupancy grid · Particle filter · A* আর Dijkstra · Costmap আর local planner · Behavior tree

**পাস**
- আগে simulation-এ, তারপর মেঝেতে: 10টা goal-এর 10টাতেই পৌঁছায়।
- 1 m সোজা আর 360° ঘোরা ফিতা দিয়ে মেপে হিসাবের সাথে মিলিয়েছো।
- Battery হিসাবের সময়ের 20%-এর মধ্যে চলে।
- Robot-টা তুলে অন্য জায়গায় রাখলে নিজের জায়গা আবার খুঁজে পায়।

**পাশে রাখো:** wiki-র [Driving](https://github.com/jewel-nath/robotics-wiki/blob/main/wiki/education/driving.md) · [Articulated Robotics](https://articulatedrobotics.xyz/tutorials/)

### ধাপ 9: যে arm জিনিস তোলে

**বানাবে: Arm।** SO-101, নিজের লেখা FK আর IK, camera দিয়ে দেখে জিনিস তোলা।

| বিষয় | কী শিখবে | স্তর |
|---|---|---|
| Kinematics | FK, Jacobian, IK, singularity, workspace | A |
| Dynamics | inertia, gravity torque | A |
| | পুরো equation, LQR, MPC | B |
| Control | trajectory, gravity compensation | A |
| | impedance control | B |
| Vision | camera model, camera calibration, hand-eye calibration | A |
| | object pose | B |
| Motion planning | RRT, collision, MoveIt 2 | B |
| Mechanical | হাতের stiffness, মাথা কতটা নামে, error budget | A |

**Interactive lesson**
- FK ◆ · Jacobian · IK আর singularity ◆ · Trajectory · Gravity compensation · Impedance control · RRT · Camera কী দেখে ◆ · Hand-eye calibration · Stiffness আর error budget

**পাস**
- তোমার IK-এর কোণ FK-তে বসালে 1 mm-এর মধ্যে ফেরত আসে।
- আসল arm-এর মাথা কত mm ভুল করে মেপেছো, আর ভুলটা কোথা থেকে আসে বলতে পারো।
- 20 বারে অন্তত 16 বার তোলে।
- Power চলে গেলে arm কারও ওপর পড়ে না।

**পাশে রাখো:** [Modern Robotics](https://hades.mech.northwestern.edu/index.php/Modern_Robotics) (বইয়ের PDF আর video free) · wiki-র [Arms](https://github.com/jewel-nath/robotics-wiki/blob/main/wiki/education/arms.md)

### ধাপ 10: যে robot শেখে

**বানাবে: Robot That Learns।** একই arm, একই কাজ, এবার program না লিখে দেখিয়ে শেখানো।

| বিষয় | কী শিখবে | স্তর |
|---|---|---|
| Machine learning | gradient, statistics, training, validation, overfitting, PyTorch | A |
| Deep learning | CNN, attention, diffusion | B |
| Imitation learning | teleoperation, dataset-এর মান, LeRobot দিয়ে training | A |
| | ACT আর Diffusion Policy-র ভেতর | B |
| VLM আর VLA | SmolVLA, π0, GR00T: fine-tune আর তুলনা | B |
| Reinforcement learning | reward, PPO, domain randomization, sim-to-real, Isaac Lab বা MuJoCo Playground | B |
| Edge AI | latency, action chunk, ONNX, TensorRT | B |
| আশেপাশের জিনিস | speech recognition, NLP, world model | C |

**Interactive lesson**
- Gradient আর overfitting · CNN: ছবিতে জিনিস চেনা · Behavior cloning কেন সরে যায় · Action chunk আর delay ◆ · Diffusion policy · Attention আর VLA · Reward hacking · Domain randomization · কয়বার try করলে প্রমাণ হয়

**পাস**
- একই 20টা শুরু থেকে ধাপ 9-এর program আর শেখানো policy, দুটোর ফল পাশাপাশি।
- Policy কোথায় হারে আর কেন, video দেখে ভাগ করা।
- অন্য কেউ তোমার dataset, training আর test আবার চালাতে পারে।

**পাশে রাখো:** [LeRobot-এর guide](https://huggingface.co/docs/lerobot/en/il_robots) · wiki-র [Robots That Learn](https://github.com/jewel-nath/robotics-wiki/blob/main/wiki/education/robot-learning.md)

### ধাপ 11: System, test আর নিরাপত্তা

| বিষয় | কী শিখবে | স্তর |
|---|---|---|
| System architecture | কে কোন কাজ করে, latency budget, FMEA, fail-safe, logging, diagnostics | A |
| | DDS আর Zenoh, network, time sync, distributed system | B |
| Test | system, stress, battery endurance, thermal, vibration, environment, sensor accuracy, safety, failure recovery | A |
| Safety | ISO 12100 risk assessment, E-stop | B |
| | ISO 10218, 13482, 13849, CE, FCC, battery পাঠানোর নিয়ম (UN38.3) | C |

**Interactive lesson**
- Camera থেকে motor: delay কোথায় জমে · Fail-safe chain · Reliability

**পাস**
- নিজের robot-এর প্রতিটা requirement-এর পাশে একটা মাপা সংখ্যা।
- পাঁচটা fault ইচ্ছা করে ঘটিয়েছো, আর প্রতিবার robot নিরাপদে থেমেছে।

**পাশে রাখো:** wiki-র [12টা playbook](https://github.com/jewel-nath/robotics-wiki/blob/main/playbooks/README.md) · [Robot বিক্রির আগে যা মানতে হয়](https://github.com/jewel-nath/robotics-wiki/blob/main/wiki/guides/what-a-robot-must-meet-before-it-is-sold.md)

### ধাপ 12: Product আর চাকরি

**বানাবে: Product।** তোমার নিজের product-এর প্রথম version।

| বিষয় | কী শিখবে | স্তর |
|---|---|---|
| Product | দাম, BOM, EVT/DVT/PVT, supplier | B |
| Deployment | firmware OTA আর rollback, telemetry, remote monitoring, spare part, field troubleshooting | B |
| | fleet management, predictive maintenance, customer support, product lifecycle | C |
| চাকরি | portfolio, viva, [নিজের দরজা](#8-চাকরির-প্রস্তুতি) | A |

**Interactive lesson**
- 100টা বানালে কয়টা বাদ পড়ে

**পাস**
- অচেনা একজন শুধু guide পড়ে robot-টা জোড়া লাগায় আর এক সপ্তাহ চালায়।
- একটা update পাঠিয়েছো, আবার ফেরতও নিয়েছো।

## 5. প্রতিটা lesson যেমন হবে

[Inverse kinematics lesson](https://www.kuant.space/inverse-kinematics/)-টা ভালো লাগে কারণ বামে robot, ডানে অঙ্ক, আর দুটোতে একই সংখ্যা। কিন্তু ওখানে শুধু camera ঘোরানো যায়: target বা কোনো সংখ্যা বদলানো যায় না, কোনো প্রশ্নও নেই। আমাদের lesson-এ শিক্ষার্থী নিজে করবে। **প্রতিটা lesson-এ ভাগ মাত্র তিনটা,** কারণ বেশি ধাপ দেখলে মানুষ বিরক্ত হয়। Torque lesson-এর উদাহরণ:

| ভাগ | কী হয় | Torque lesson-এ |
|---|---|---|
| 1. শেখো | আসল robot-এর একটা প্রশ্ন দিয়ে শুরু। এক একবারে একটা কথা। লেখার শব্দ আর ছবি দুটোতেই চাপা যায়, সংখ্যা বদলানো যায়, আর হিসাবটা চোখের সামনে বদলায় | SO-101-এর হাত সোজা করলে shoulder motor হাঁপায় কেন? হাত লম্বা করো, torque-এর তীর বড় হয় |
| 2. Practice | কয়েকটা ছোট প্রশ্ন, AI ছাড়া। প্রতিটা উত্তর ছবিতে চলে, ভুলটাও, আর page বলে কোথায় ভুল | হাত দ্বিগুণ লম্বা হলে motor-এর কাজ কত গুণ? নিজের হাতের জন্য N·m আর kg·cm কত? |
| 3. বানাও | আসল parts জোড়া লাগাও, মাপো, আর হিসাবের সাথে মেলাও | রান্নাঘরের scale দিয়ে হাতের মাথার টান মাপো, তারপর এই torque-এ motor বাছো |

- **চেহারা:** বাঁয়ে পরিষ্কার ছবি যেটা নড়ে, ডানে সহজে পড়ার মতো অল্প লেখা। এক screen-এ একটা কথা।
- **রঙের মানে সব lesson-এ এক:** কমলা আর নীল হলো দুই বিপরীত জিনিস। Electronics-এ 6 V আর 0 V, mechanical-এ যা টানে আর যা ধরে রাখে। সাদা ফোঁটা মানে যা বয়ে চলে, হলুদ মানে চাপা যায়, লাল মানে শুধুই বিপদ ([পুরো তালিকা](lessons/README.md))।
- **Flat নাকি 3D:** circuit, হিসাব আর graph flat ছবিতে। আসল যন্ত্রও flat, আর শুধু যেখানে লাগে। 3D শুধু যেখানে ওটা ছাড়া বোঝা কঠিন, যেমন motor খুলে একটা একটা part দেখানো।
- **মোট 107টা ছোট lesson,** প্রতিটা একটা প্রশ্নের উত্তর দেয়। 61টা basics নিয়ে: electronics 26, mechanical 27, PCB 8।
- **ভাষা:** বাংলা লেখায় technical শব্দ English-এই থাকে, প্রথমবার এলে এক লাইনে মানে বলা হয়।
- **যেগুলোর lesson বানাবো না:** Git, install করা, KiCad-এর কোন বোতাম কোথায়। সেগুলোর জন্য wiki-র [যাচাই করা course-এর তালিকা](https://github.com/jewel-nath/robotics-wiki/blob/main/wiki/education/courses/README.md) থেকে সবচেয়ে ভালোটা দেখিয়ে দেবো।

নিয়মগুলোর প্রমাণ আর কারণ: [lesson-design.md](research/lesson-design.md) (English)।

## 6. AI দিয়ে শেখার নিয়ম

AI দিয়ে কাজ শেষ হয়, কিন্তু শেখা কমে যেতে পারে:

- 52 জন programmer নতুন একটা library শিখেছে। AI নেওয়া দল quiz-এ পেয়েছে 50%, হাতে করা দল 67%। সবচেয়ে বড় ফারাক ছিল **debugging**-এ ([Shen আর Tamkin, 2026](https://www.anthropic.com/research/AI-assistance-coding-skills))।
- আর robotics-এর 627টা চাকরির posting-এ সবচেয়ে বেশিবার চাওয়া হয়েছে এই **debugging**-ই: 418টায় ([গণনা](research/job-skills/README.md))।
- প্রায় 1,000 ছাত্রের পরীক্ষায় উত্তর বলে দেওয়া AI ক্ষতি করেছে, hint দেওয়া AI করেনি ([Bastani ও অন্যরা, 2025](https://knowledge.wharton.upenn.edu/article/without-guardrails-generative-ai-can-harm-education))।

**তাই নিয়ম:**

1. **প্রথমবার নিজে।** A স্তরের প্রতিটা হিসাব, প্রথম PID loop, প্রথম wiring আর প্রথম ছোট PCB AI ছাড়া।
2. **Debug-এ আগে 30 মিনিট নিজে।** মাপো, কারণটা অনুমান করে লেখো, তারপর AI-কে দেখাও।
3. **শেখার সময় AI শিক্ষক।** বলো: "উত্তর দিও না। একটা hint দাও, তারপর আমাকে প্রশ্ন করো।"
4. **AI-এর কাজ নেওয়ার আগে তিনটা সংখ্যা পাশাপাশি:** নিজের হাতের হিসাব, AI-এর ফল, আসল মাপ।
5. **যে বানিয়েছে সে পরীক্ষা করে না।** আরেকজন মানুষ, বা নতুন করে শুরু করা আরেকটা AI।

## 7. কোন tool

| কাজ | শেখার জন্য | কেন | চাকরির posting-এ |
|---|---|---|---|
| CAD | **FreeCAD 26.3** | free, কোনো সীমা নেই, AI script দিয়ে চালাতে পারে | 80টা mechanical posting-এ SolidWorks 34, NX 19, CATIA 19, FreeCAD 0 |
| | SolidCraft 0.72, পাশে রেখে দেখো | October 2026-এ শুরু, এখন প্রায় প্রতিদিন নতুন version। Assembly, sheet metal, drawing, URDF আর MCP আছে। আসল product এখনই এতে না | নেই |
| Circuit দেখা | **Falstad** আর PhET | browser-এ চলে, PhET-এর 106টা simulation বাংলায় আছে | – |
| PCB | **KiCad 10** | free, AI agent চালাতে পারে | 62টা electrical posting-এ Altium 23, KiCad 5 |
| Microcontroller | **ESP32,** তারপর ধাপ 6-এ **STM32** | ESP32 সস্তা আর সহজ। STM32 দিয়ে motor control আর CAN গভীরে | brand কমই লেখে। RTOS, CAN আর oscilloscope লেখে |
| Firmware | প্রথম দিন Arduino, তারপর ESP-IDF আর FreeRTOS | FreeRTOS ESP-IDF-এর ভেতরেই থাকে | firmware posting-এর 62% RTOS চায় |
| Robot software | **ROS 2 Jazzy** | May 2029 পর্যন্ত support | robotics software posting-এর 46% |
| Simulation | **MuJoCo,** তারপর Gazebo | হালকা, script দিয়ে চলে। Isaac শুধু ভালো NVIDIA card থাকলে | 17টা simulation posting-এ MuJoCo 10, Isaac 10, Gazebo 6 |
| Machine learning | **PyTorch, LeRobot** | LeRobot-ও PyTorch-এ লেখা | 54টা posting-এ PyTorch 31, TensorFlow 11 |
| AI agent | Claude Code, Codex বা Antigravity | যেটা হাতে আছে। wiki-র 39টা skill Claude Code আর Codex-এ বসে | 627-এর 14টায় |

**এখন বাদ, দরকার হলে পরে:** TensorFlow (PyTorch-ই যথেষ্ট), OpenVINO (একটা posting-এও নেই), speech আর NLP-র আলাদা course (তৈরি model ব্যবহার করবে), fleet management (একটার বেশি robot হলে), নিজে mould বানানো (কয়েক শ পিসের আগে না)।

**চাকরি mechanical বা electrical হলে:** FreeCAD-এর পাশে SolidWorks বা Onshape, আর KiCad-এর পাশে Altium শিখতে হবে।

## 8. চাকরির প্রস্তুতি

**Product বানাতে full stack লাগে, চাকরিতে ঢুকতে একটা দরজা লাগে।** 2026-12-25-এ 36টা robot কোম্পানির 627টা posting গুনেছি:

| দরজা | Posting | সবচেয়ে বেশি যা চায় | দেখাবে | যে কয়টা degree চায়, তার কয়টায় computer science চলে |
|---|---|---|---|---|
| Integration, test, field | 157 | debugging 73%, Python 54%, C++ 27% | Mobile Robot | 93-এর 41 |
| Robotics software | 46 | C++ 78%, Python 72%, ROS 46% | Mobile Robot, Arm | **31-এর 29** |
| Simulation | 17 | C++ 76%, Python 76%, MuJoCo 59%, Isaac 59% | digital twin, Robot That Learns | 10-এর 10 |
| Firmware | 32 | C++ 94%, debugging 84%, bring-up 72%, RTOS 62%, CAN 53% | One Joint, Joint Board | 18-এর 16 |
| Robot learning | 54 | Python 76%, PyTorch 57%, PhD 46% | Robot That Learns | 32-এর 31 |
| Controls, motion | 29 | simulation 66%, C++ 62%, control 59%, dynamics 48% | One Joint, Arm | 17-এর 8 |
| Perception | 23 | C++ 70%, calibration 70%, computer vision 57% | Mobile Robot, Arm | 12-এর 11 |
| Mechanical | 80 | CAD 75%, GD&T 51%, FEA 50% | One Joint, Arm | 54-এর 3 |
| Electrical, PCB | 62 | debugging 85%, PCB 71%, power electronics 63% | Joint Board | 49-এর 12 |

- **আমার পরামর্শ: robotics software, পাশে integration আর test।** Programming তোমার আছে, computer science-এর degree সেখানে চলে, আর hardware বোঝা তোমাকে অন্য programmer-দের থেকে আলাদা করবে। Integration আর test-এ posting সবচেয়ে বেশি। Mechanical আর electrical দরজা কঠিন, কারণ ওরা ওই বিষয়েরই degree চায়।
- **এই রকম মানুষ খোঁজাও হচ্ছে।** 1X-এর [একটা posting](https://jobs.ashbyhq.com/1x/d809e53f-1687-4fa3-9b43-f5afddd64ff3) চায় এমন কেউ যে নিজে একটা ধারণা থেকে চলমান machine বানাতে পারে, আর design থেকে test পর্যন্ত AI agent ব্যবহার করে।
- **সীমা:** posting-গুলো বেশিরভাগ আমেরিকার। মাত্র 32টা remote, আর সেগুলোও প্রায় সব আমেরিকা বা Canada-র ভেতরে। বাংলাদেশ থেকে তাই সাধারণত যেতে হবে, অথবা নিজের product।

**প্রতিটা বানানো জিনিসের শেষে** এক পাতা আর এক মিনিটের video: সমস্যা, সংখ্যা, কোন সিদ্ধান্ত কেন, কী ভেঙেছিল, মাপা ফল। Zipline তাদের [একটা posting](https://www.zipline.com/open-roles/8109964003?gh_jid=8109964003)-এ লিখেছে project portfolio-ই "Most Important", আর তারা সিদ্ধান্তগুলো দেখে, চকচকে ছবি না।

**Viva-র 10টা প্রশ্ন, যেগুলো A স্তরে পারতে হবে** (আমার বাছাই, আসল interview-এর তালিকা না):

1. এই arm-এর shoulder-এ কত torque লাগবে? Whiteboard-এ করো।
2. Motor আটকে গেলে driver আর তারের কী হয়? কী দিয়ে বাঁচিয়েছো?
3. PID-এর I অংশ কখন বিপদ করে, আর থামাও কীভাবে?
4. এই part aluminium কেন? PLA হলে কোথায় ভাঙতো?
5. Motor চালু হলেই board reset হয়। প্রথম পাঁচটা ধাপ কী?
6. Quaternion কেন? Euler angle-এর সমস্যা কোথায়?
7. Kalman filter-এ একটা sensor-কে বেশি বিশ্বাস করলে কী হয়?
8. Map বেঁকে যাচ্ছে। কোথা থেকে খোঁজা শুরু করবে?
9. IK উত্তর দিচ্ছে না। তিনটা সম্ভাব্য কারণ বলো।
10. একটা policy 20 বারে 17 বার পারে, আরেকটা 15 বার। কোনটা ভালো? (এত কম try-তে বলা যায় না।)

## 9. Jewel-এর নিজের পথ

EduBot-এর কাজ আর এই পথ একই ক্রমে চলে, তাই আলাদা robot লাগবে না:

| ধাপ | তোমার জন্য |
|---|---|
| 1 আর 2 | Basics পুরোটা, পাশাপাশি। উদাহরণ নাও EduBot Micro থেকে: তার motor, battery আর body |
| 5 | One Joint নতুন করে, ছোট খরচে |
| 6 | আগে ছোট board-টা নিজে। তারপর Joint Board-এর জায়গায় **EduBot Micro-র V1.0 board:** 309টা part আঁকা আর review করা আছে। 16টা কাজের প্রতিটা এই board-এ মিলিয়ে দেখো, একটা করে block নিজে বোঝো, তারপর bring-up |
| 8 | EduBot Micro নিজেই |
| 9 আর 10 | SO-101, যেটা EduBot Arm-এরও শুরু |
| 12 | EduBot Reach, বা তুমি যেটা বিক্রি করতে চাও |

OrbiBot V1 ROS 2-তে চলেছে, তাই ধাপ 3, 7 আর 8-এর কিছু অংশ তোমার দ্রুত যাওয়ার কথা।

## 10. যা ঠিক হয়েছে আর যা বাকি

**ঠিক হয়েছে (Jewel, 2026-12-25):**
- Electronics-এর 26টা lesson, mechanical-এর 27টা, আর PCB design-এর 16টা কাজ, যেভাবে সাজানো আছে।
- সবার আগে দুই basics, পাশাপাশি। Linux, Git, C++ আর গণিত তার পরে।
- প্রতিটা lesson-এ তিনটা ভাগ: শেখো, Practice, বানাও। বাঁয়ে পরিষ্কার ছবি, ডানে লেখা। 3D শুধু যেখানে শেখাতে লাগে।
- সব lesson-এর চেহারা "রঙিন তার": রঙেই voltage, এক screen-এ একটা কথা।
- নাম `robotics-lessons`, folder আর GitHub repo দুটোরই।
- H-bridge-এর পরে electronics-এর 1 নম্বর (Voltage, current, resistance), mechanical-এর 2 নম্বর (Torque), তারপর electronics-এর 2 নম্বর (Power আর তাপ)। তিনটাই তৈরি। এরপর আসবে DC motor আর Gear।
- Website থাকবে GitHub Pages-এ, repo public করার দিন থেকে।
- Robotics Wiki-র research lesson-এ কাজে লাগবে। তাই প্রতিটা lesson বানানোর আগে ওখানে দেখা হয়।

**বাকি:**

| প্রশ্ন | আমার প্রস্তাব |
|---|---|
| সপ্তাহে কত ঘণ্টা? | 12 ঘণ্টা ধরে হিসাব করা |
| DC motor আর Gear, কোনটা আগে? | Electronics-এর 20 নম্বর, **DC motor:** চাকা আটকালে current বাড়ে কেন, Power আর তাপ ওই প্রশ্নেই এসে থামে |
| তারপর কোন ক্রমে? | যেগুলোর তৈরি ভালো visualization নেই ("–"), সেগুলো আগে |
| চাকরির কোন দরজা? | Robotics software, পাশে integration আর test |
| Wiki-র সাথে সম্পর্ক? | Wiki তথ্যের জায়গা: part, দাম, course, guide। এটা শেখার জায়গা। Lesson তথ্যের জন্য wiki-তে link দেবে, আবার লিখবে না |
| Website-এর নিজের domain? | Link অনেককে দেওয়ার আগে। Repo-র নাম বদলালে বা অন্য জায়গায় সরালে GitHub Pages-এর পুরোনো link আর চলে না |
| Public কবে, কোন licence? | প্রথম কয়েকটা lesson ভালো লাগলে। Wiki-র মতো Apache-2.0। তার আগে 9 নম্বর অংশ সরাতে হবে, git-এর পুরোনো history থেকেও |
