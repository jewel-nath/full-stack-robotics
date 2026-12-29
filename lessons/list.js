// Written by tools/list.js from the two pages of the course in docs/. Change those, or READY in tools/list.js, and not this file.

/** The steps: what each one teaches, what is built at its end, its lessons and its other topics. */
export const STEPS = [
 {
  "n": 1,
  "short": {
   "bn": "Electronics",
   "en": "Electronics"
  },
  "bn": {
   "name": "Electronics basics",
   "learn": "voltage থেকে motor, battery আর protection: 28টা lesson",
   "build": "breadboard-এর circuit, যার মাপ তোমার হিসাবের সাথে মেলে"
  },
  "en": {
   "name": "Electronics basics",
   "learn": "from voltage to motor, battery and protection: 28 lessons",
   "build": "circuits on a breadboard whose measurements agree with your sums"
  },
  "groups": [
   {
    "bn": "বিদ্যুৎ কীভাবে চলে",
    "en": "How electricity flows",
    "lessons": [
     {
      "n": 1,
      "bn": "Voltage, current, resistance",
      "en": "Voltage, current, resistance",
      "folder": "voltage-current-resistance"
     },
     {
      "n": 2,
      "bn": "Multimeter",
      "en": "Multimeter",
      "folder": "multimeter"
     },
     {
      "n": 3,
      "bn": "Power আর heat",
      "en": "Power and heat",
      "folder": "power-and-heat"
     },
     {
      "n": 4,
      "bn": "Series আর parallel",
      "en": "Series and parallel",
      "folder": "series-and-parallel"
     },
     {
      "n": 5,
      "bn": "KCL আর KVL",
      "en": "KCL and KVL",
      "folder": "kcl-and-kvl"
     },
     {
      "n": 6,
      "bn": "Voltage divider",
      "en": "Voltage divider",
      "folder": "voltage-divider"
     },
     {
      "n": 7,
      "bn": "Ground",
      "en": "Ground",
      "folder": "ground"
     }
    ]
   },
   {
    "bn": "যা সময়ের সাথে বদলায়",
    "en": "What changes with time",
    "lessons": [
     {
      "n": 8,
      "bn": "Capacitor",
      "en": "Capacitor",
      "folder": "capacitor"
     },
     {
      "n": 9,
      "bn": "Inductor",
      "en": "Inductor",
      "folder": "inductor"
     },
     {
      "n": 10,
      "bn": "Filter",
      "en": "Filter",
      "folder": "filter"
     },
     {
      "n": 11,
      "bn": "Oscilloscope আর logic analyzer",
      "en": "Oscilloscope and logic analyzer",
      "folder": "oscilloscope"
     }
    ]
   },
   {
    "bn": "Semiconductor",
    "en": "Semiconductors",
    "lessons": [
     {
      "n": 12,
      "bn": "Diode আর LED",
      "en": "Diode and LED",
      "folder": "diode-and-led"
     },
     {
      "n": 13,
      "bn": "MOSFET",
      "en": "MOSFET",
      "folder": "mosfet"
     },
     {
      "n": 14,
      "bn": "Flyback diode",
      "en": "Flyback diode",
      "folder": "flyback-diode"
     },
     {
      "n": 15,
      "bn": "Op-amp",
      "en": "Op-amp",
      "folder": "op-amp"
     }
    ]
   },
   {
    "bn": "Digital আর কথা বলা",
    "en": "Digital, and how parts talk",
    "lessons": [
     {
      "n": 16,
      "bn": "Logic level আর pull-up",
      "en": "Logic level and pull-up",
      "folder": "logic-level"
     },
     {
      "n": 17,
      "bn": "PWM",
      "en": "PWM",
      "folder": "pwm"
     },
     {
      "n": 18,
      "bn": "ADC",
      "en": "ADC",
      "folder": "adc"
     },
     {
      "n": 19,
      "bn": "UART, I2C, SPI",
      "en": "UART, I2C, SPI",
      "folder": "bus"
     },
     {
      "n": 20,
      "bn": "CAN",
      "en": "CAN",
      "folder": "can"
     }
    ]
   },
   {
    "bn": "Motor আর power",
    "en": "Motors and power",
    "lessons": [
     {
      "n": 21,
      "bn": "H-bridge",
      "en": "H-bridge",
      "folder": "h-bridge"
     },
     {
      "n": 22,
      "bn": "DC motor",
      "en": "DC motor",
      "folder": "dc-motor"
     },
     {
      "n": 23,
      "bn": "Stepper, servo, BLDC",
      "en": "Stepper, servo, BLDC",
      "folder": "stepper-servo-bldc"
     },
     {
      "n": 24,
      "bn": "LDO আর buck converter",
      "en": "LDO and buck converter",
      "folder": "ldo-and-buck"
     },
     {
      "n": 25,
      "bn": "Battery",
      "en": "Battery",
      "folder": "battery"
     },
     {
      "n": 26,
      "bn": "Fuse, তার আর protection",
      "en": "Fuse, wire and protection",
      "folder": "fuse-and-wire"
     },
     {
      "n": 27,
      "bn": "Noise আর decoupling",
      "en": "Noise and decoupling",
      "folder": "noise-and-decoupling"
     }
    ]
   },
   {
    "bn": "Part বাছার আগে",
    "en": "Before you choose a part",
    "lessons": [
     {
      "n": 28,
      "bn": "Datasheet পড়া",
      "en": "Reading a datasheet",
      "folder": "datasheet"
     }
    ]
   }
  ],
  "topics": []
 },
 {
  "n": 2,
  "short": {
   "bn": "Mechanical",
   "en": "Mechanics"
  },
  "bn": {
   "name": "Mechanical basics",
   "learn": "force থেকে strength, gear, CAD আর বানানো: 27টা lesson",
   "build": "নিজের আঁকা, print করা একটা হাত, যেটা load নেয়"
  },
  "en": {
   "name": "Mechanical basics",
   "learn": "from force to strength, gears, CAD and making: 27 lessons",
   "build": "an arm that you drew and printed, and that bears its load"
  },
  "groups": [
   {
    "bn": "Force আর balance",
    "en": "Forces and balance",
    "lessons": [
     {
      "n": 1,
      "bn": "Force আর vector",
      "en": "Force and vectors",
      "folder": "force-and-vectors"
     },
     {
      "n": 2,
      "bn": "Torque",
      "en": "Torque",
      "folder": "torque"
     },
     {
      "n": 3,
      "bn": "Free-body diagram",
      "en": "Free-body diagram",
      "folder": "free-body-diagram"
     },
     {
      "n": 4,
      "bn": "Centre of mass",
      "en": "Centre of mass",
      "folder": "centre-of-mass"
     },
     {
      "n": 5,
      "bn": "Friction",
      "en": "Friction",
      "folder": "friction"
     }
    ]
   },
   {
    "bn": "Motion আর energy",
    "en": "Motion and energy",
    "lessons": [
     {
      "n": 6,
      "bn": "Motion আর F = m·a",
      "en": "Motion and F = m·a",
      "folder": "motion"
     },
     {
      "n": 7,
      "bn": "Moment of inertia",
      "en": "Moment of inertia",
      "folder": "moment-of-inertia"
     },
     {
      "n": 8,
      "bn": "Energy আর power",
      "en": "Energy and power",
      "folder": "energy-and-power"
     },
     {
      "n": 9,
      "bn": "Heat আর heat sink",
      "en": "Heat and heat sink",
      "folder": "heat-and-heat-sink"
     },
     {
      "n": 10,
      "bn": "Spring আর vibration",
      "en": "Springs and vibration",
      "folder": "springs-and-vibration"
     }
    ]
   },
   {
    "bn": "বাঁকবে না ভাঙবে",
    "en": "Bend or break",
    "lessons": [
     {
      "n": 11,
      "bn": "Stress আর strain",
      "en": "Stress and strain",
      "folder": "stress-and-strain"
     },
     {
      "n": 12,
      "bn": "Bending",
      "en": "Bending",
      "folder": "bending"
     },
     {
      "n": 13,
      "bn": "Torsion, shear, buckling",
      "en": "Torsion, shear, buckling",
      "folder": "torsion-shear-buckling"
     },
     {
      "n": 14,
      "bn": "Stress concentration আর fatigue",
      "en": "Stress concentration and fatigue",
      "folder": "stress-concentration-fatigue"
     },
     {
      "n": 15,
      "bn": "Safety factor",
      "en": "Safety factor",
      "folder": "safety-factor"
     },
     {
      "n": 16,
      "bn": "Material বাছা",
      "en": "Choosing a material",
      "folder": "choosing-a-material"
     }
    ]
   },
   {
    "bn": "Machine-এর part",
    "en": "Machine parts",
    "lessons": [
     {
      "n": 17,
      "bn": "Gear",
      "en": "Gears"
     },
     {
      "n": 18,
      "bn": "Gearbox-এর ধরন",
      "en": "Kinds of gearbox"
     },
     {
      "n": 19,
      "bn": "Belt, chain, lead screw",
      "en": "Belt, chain, lead screw"
     },
     {
      "n": 20,
      "bn": "Shaft আর bearing",
      "en": "Shaft and bearing",
      "folder": "shaft-and-bearing"
     },
     {
      "n": 21,
      "bn": "Screw আর insert",
      "en": "Screws and inserts",
      "folder": "screws-and-inserts"
     },
     {
      "n": 22,
      "bn": "Linkage আর gripper",
      "en": "Linkage and gripper",
      "folder": "linkage-and-gripper"
     }
    ]
   },
   {
    "bn": "Design আর বানানো",
    "en": "Design and making",
    "lessons": [
     {
      "n": 23,
      "bn": "CAD",
      "en": "CAD",
      "folder": "cad"
     },
     {
      "n": 24,
      "bn": "Fit, tolerance আর GD&T",
      "en": "Fits, tolerances and GD&T",
      "folder": "fits-and-tolerances"
     },
     {
      "n": 25,
      "bn": "3D print-এর জন্য design",
      "en": "Design for 3D printing",
      "folder": "design-for-printing"
     },
     {
      "n": 26,
      "bn": "CNC, laser, sheet metal, injection moulding",
      "en": "CNC, laser, sheet metal, injection moulding",
      "folder": "ways-of-making"
     },
     {
      "n": 27,
      "bn": "FEA",
      "en": "FEA",
      "folder": "fea"
     }
    ]
   }
  ],
  "topics": []
 },
 {
  "n": 3,
  "short": {
   "bn": "Math",
   "en": "Mathematics"
  },
  "bn": {
   "name": "Math আর physics",
   "learn": "unit, formula, graph, sin আর cos, rate of change, matrix, probability: একদম শুরু থেকে, ছবি দিয়ে",
   "build": "নিজের মাপা একটা graph, যেটা পরের মাপ আগেই বলে দেয়"
  },
  "en": {
   "name": "Mathematics and physics",
   "learn": "units, formulas, graphs, sine and cosine, rate of change, matrix, probability: from the very beginning, in pictures",
   "build": "a graph that you measured yourself and that foretells the next measurement"
  },
  "groups": [
   {
    "bn": "সংখ্যা আর formula",
    "en": "Numbers and formulas",
    "lessons": [
     {
      "n": 1,
      "bn": "Unit: mA, kΩ আর mm",
      "en": "Units: mA, kΩ and mm",
      "folder": "units"
     },
     {
      "n": 2,
      "bn": "Proportion: একটা বাড়লে অন্যটা কী করে",
      "en": "Proportion: one grows, what does the other do",
      "folder": "proportion"
     },
     {
      "n": 3,
      "bn": "Formula ঘোরানো",
      "en": "Turning a formula round",
      "folder": "turning-a-formula"
     },
     {
      "n": 4,
      "bn": "Graph পড়া",
      "en": "Reading a graph",
      "folder": "reading-a-graph"
     }
    ]
   },
   {
    "bn": "Angle আর জায়গা",
    "en": "Angles and places",
    "lessons": [
     {
      "n": 5,
      "bn": "Angle, sin আর cos",
      "en": "Angle, sine and cosine",
      "folder": "angle-sine-cosine"
     },
     {
      "n": 6,
      "bn": "জায়গা আর frame",
      "en": "Places and frames",
      "folder": "places-and-frames"
     },
     {
      "n": 7,
      "bn": "Matrix: ঘোরানো আর সরানো",
      "en": "Matrix: turning and moving",
      "folder": "matrix"
     }
    ]
   },
   {
    "bn": "Motion আর বদল",
    "en": "Motion and change",
    "lessons": [
     {
      "n": 8,
      "bn": "Rate of change: speed আর acceleration",
      "en": "Rate of change: speed and acceleration",
      "folder": "rate-of-change"
     },
     {
      "n": 9,
      "bn": "জমা করা: speed থেকে distance",
      "en": "Adding up: from speed to distance",
      "folder": "adding-up"
     },
     {
      "n": 10,
      "bn": "যা আস্তে আস্তে থামে",
      "en": "What comes to rest slowly",
      "folder": "comes-to-rest"
     },
     {
      "n": 11,
      "bn": "Wave আর frequency",
      "en": "Waves and frequency",
      "folder": "waves-and-frequency"
     }
    ]
   },
   {
    "bn": "Magnet, sound আর light",
    "en": "Magnet, sound and light",
    "lessons": [
     {
      "n": 12,
      "bn": "Magnet আর current: motor ঘোরে কেন",
      "en": "Magnet and current: why a motor turns",
      "folder": "magnet-and-current"
     },
     {
      "n": 13,
      "bn": "Sound আর light দিয়ে distance",
      "en": "Distance from sound and light",
      "folder": "echo-distance"
     }
    ]
   },
   {
    "bn": "Uncertainty",
    "en": "Uncertainty",
    "lessons": [
     {
      "n": 14,
      "bn": "Mean আর spread",
      "en": "Mean and spread",
      "folder": "mean-and-spread"
     },
     {
      "n": 15,
      "bn": "Probability: নতুন মাপে ধারণা বদলানো",
      "en": "Probability: a new measurement changes a belief",
      "folder": "probability"
     },
     {
      "n": 16,
      "bn": "অনেক মাপ থেকে একটা রেখা",
      "en": "One line out of many measurements",
      "folder": "one-line"
     }
    ]
   }
  ],
  "topics": []
 },
 {
  "n": 4,
  "short": {
   "bn": "Programming",
   "en": "Programming"
  },
  "bn": {
   "name": "Programming",
   "learn": "Python, C++, Linux, Git, memory আর bit",
   "build": "একটা program, যেটা motor-এর মাপ পড়ে graph আঁকে"
  },
  "en": {
   "name": "Programming",
   "learn": "Python, C++, Linux, Git, memory and bits",
   "build": "a program that reads the measurements of a motor and draws their graph"
  },
  "groups": [
   {
    "bn": "",
    "en": "",
    "lessons": [
     {
      "n": 1,
      "bn": "Variable, memory আর pointer",
      "en": "Variables, memory and pointers",
      "folder": "memory-and-pointers"
     },
     {
      "n": 2,
      "bn": "Bit, byte আর hex",
      "en": "Bits, bytes and hex",
      "folder": "bits-and-hex"
     },
     {
      "n": 3,
      "bn": "একসাথে দুটো কাজ: loop আর সময়",
      "en": "Two jobs at once: loops and time",
      "folder": "two-jobs"
     }
    ]
   }
  ],
  "topics": [
   {
    "bn": [
     "Python",
     "variable, loop, function, NumPy, graph আঁকা"
    ],
    "en": [
     "Python",
     "variable, loop, function, NumPy, drawing a graph"
    ]
   },
   {
    "bn": [
     "C++",
     "type, memory, pointer, class"
    ],
    "en": [
     "C++",
     "type, memory, pointer, class"
    ]
   },
   {
    "bn": [
     "Linux",
     "terminal, file, permission, process"
    ],
    "en": [
     "Linux",
     "terminal, files, permissions, processes"
    ]
   },
   {
    "bn": [
     "Git",
     "commit, branch, merge, আগের version-এ ফেরা"
    ],
    "en": [
     "Git",
     "commit, branch, merge, going back to the version before"
    ]
   },
   {
    "bn": [
     "Debugging",
     "error পড়া, breakpoint, log, ছোট test"
    ],
    "en": [
     "Debugging",
     "reading an error, breakpoint, log, small tests"
    ]
   }
  ]
 },
 {
  "n": 5,
  "short": {
   "bn": "Microcontroller আর sensor",
   "en": "Microcontroller and sensors"
  },
  "bn": {
   "name": "Microcontroller আর sensor",
   "learn": "timer, interrupt, encoder, IMU, distance sensor, calibration, RTOS",
   "build": "ESP32 যেটা motor ঘোরায় আর বিপদে নিজে থামায়"
  },
  "en": {
   "name": "Microcontroller and sensors",
   "learn": "timer, interrupt, encoder, IMU, distance sensor, calibration, RTOS",
   "build": "an ESP32 that turns a motor and stops it by itself in danger"
  },
  "groups": [
   {
    "bn": "",
    "en": "",
    "lessons": [
     {
      "n": 1,
      "bn": "Microcontroller-এর ভেতর",
      "en": "The inside of a microcontroller",
      "folder": "inside-a-microcontroller"
     },
     {
      "n": 2,
      "bn": "Timer থেকে PWM",
      "en": "From timer to PWM",
      "folder": "timer-to-pwm"
     },
     {
      "n": 3,
      "bn": "Interrupt",
      "en": "Interrupt",
      "folder": "interrupt"
     },
     {
      "n": 4,
      "bn": "Encoder",
      "en": "Encoder"
     },
     {
      "n": 5,
      "bn": "IMU: angle, drift আর noise",
      "en": "IMU: angle, drift and noise",
      "folder": "imu"
     },
     {
      "n": 6,
      "bn": "Distance sensor: ultrasonic থেকে lidar",
      "en": "Distance sensors: from ultrasonic to lidar",
      "folder": "distance-sensors"
     },
     {
      "n": 7,
      "bn": "Sensor calibration: zero আর scale",
      "en": "Sensor calibration: zero and scale",
      "folder": "sensor-calibration"
     },
     {
      "n": 8,
      "bn": "RTOS-এর সময় ভাগ",
      "en": "How an RTOS shares the time"
     },
     {
      "n": 9,
      "bn": "State machine আর watchdog",
      "en": "State machine and watchdog",
      "folder": "state-machine"
     }
    ]
   }
  ],
  "topics": [
   {
    "bn": [
     "Microcontroller-এর ভেতর",
     "clock, register, GPIO, timer, PWM, ADC, interrupt, DMA"
    ],
    "en": [
     "The inside of a microcontroller",
     "clock, register, GPIO, timer, PWM, ADC, interrupt, DMA"
    ]
   },
   {
    "bn": [
     "Sensor",
     "encoder, IMU, distance sensor, current sensor, calibration"
    ],
    "en": [
     "Sensors",
     "encoder, IMU, distance sensor, current sensor, calibration"
    ]
   },
   {
    "bn": [
     "Sensor-এর সাথে কথা",
     "I2C, SPI, UART আর CAN, এবার নিজের code-এ"
    ],
    "en": [
     "Talking to sensors",
     "I2C, SPI, UART and CAN, now in your own code"
    ]
   },
   {
    "bn": [
     "Firmware architecture",
     "state machine, RTOS task, priority, queue, watchdog, safe stop"
    ],
    "en": [
     "Firmware architecture",
     "state machine, RTOS task, priority, queue, watchdog, safe stop"
    ]
   },
   {
    "bn": [
     "Debugging",
     "debugger, log, logic analyzer"
    ],
    "en": [
     "Debugging",
     "debugger, log, logic analyzer"
    ]
   },
   {
    "bn": [
     "Bootloader",
     "program কীভাবে chip-এ ঢোকে, update হয়"
    ],
    "en": [
     "Bootloader",
     "how a program gets into the chip and is updated"
    ]
   }
  ]
 },
 {
  "n": 6,
  "short": {
   "bn": "Motor control",
   "en": "Motor control"
  },
  "bn": {
   "name": "Motor control",
   "learn": "PID, cascaded loop, FOC",
   "build": "One Joint: একটা motor আর একটা হাত, ঠিক angle-এ গিয়ে থামে"
  },
  "en": {
   "name": "Motor control",
   "learn": "PID, cascaded loop, FOC",
   "build": "One Joint: a motor and an arm that stops at the right angle"
  },
  "groups": [
   {
    "bn": "",
    "en": "",
    "lessons": [
     {
      "n": 1,
      "bn": "PID",
      "en": "PID"
     },
     {
      "n": 2,
      "bn": "Cascaded loop আর anti-windup",
      "en": "Cascaded loop and anti-windup"
     },
     {
      "n": 3,
      "bn": "Feedforward",
      "en": "Feedforward"
     },
     {
      "n": 4,
      "bn": "Sampling আর delay",
      "en": "Sampling and delay"
     },
     {
      "n": 5,
      "bn": "FOC",
      "en": "FOC"
     }
    ]
   }
  ],
  "topics": [
   {
    "bn": [
     "Control",
     "feedback, PID, step response, anti-windup, feedforward, cascaded loop, sampling আর delay"
    ],
    "en": [
     "Control",
     "feedback, PID, step response, anti-windup, feedforward, cascaded loop, sampling and delay"
    ]
   },
   {
    "bn": [
     "BLDC motor",
     "FOC"
    ],
    "en": [
     "BLDC motor",
     "FOC"
    ]
   }
  ]
 },
 {
  "n": 7,
  "short": {
   "bn": "PCB design",
   "en": "PCB design"
  },
  "bn": {
   "name": "PCB design",
   "learn": "requirement থেকে bring-up: 16টা কাজ",
   "build": "ছোট একটা board, তারপর Joint Board"
  },
  "en": {
   "name": "PCB design",
   "learn": "from requirement to bring-up: 16 tasks",
   "build": "a small board, then the Joint Board"
  },
  "groups": [
   {
    "bn": "",
    "en": "",
    "lessons": [
     {
      "n": 1,
      "bn": "Board-এর ভেতর: layer, via আর pad খুলে দেখা",
      "en": "The inside of a board: open its layers, vias and pads",
      "folder": "inside-a-board"
     },
     {
      "n": 2,
      "bn": "Symbol থেকে footprint থেকে তার",
      "en": "From symbol to footprint to track",
      "folder": "symbol-to-track"
     },
     {
      "n": 3,
      "bn": "Placement: part টেনে বসিয়ে loop ছোট করো",
      "en": "Placement: drag the parts and make the loop small",
      "folder": "placement"
     },
     {
      "n": 4,
      "bn": "Return path: current নিচের ground-এ কোন পথে ফেরে",
      "en": "Return path: which way the current comes back in the ground below",
      "folder": "return-path"
     },
     {
      "n": 5,
      "bn": "Trace কত চওড়া: current আর heat",
      "en": "How wide a trace: current and heat",
      "folder": "trace-width"
     },
     {
      "n": 6,
      "bn": "Thermal via",
      "en": "Thermal vias",
      "folder": "thermal-vias"
     },
     {
      "n": 7,
      "bn": "Buck converter-এর hot loop",
      "en": "The hot loop of a buck converter"
     },
     {
      "n": 8,
      "bn": "Review: schematic আর layout-এ লুকানো ভুল খোঁজো",
      "en": "Review: find the hidden mistakes in a schematic and a layout"
     },
     {
      "n": 9,
      "bn": "Bring-up: নষ্ট board-এ fault খোঁজো",
      "en": "Bring-up: find the fault in a broken board"
     }
    ]
   }
  ],
  "topics": [
   {
    "bn": [
     "ভাবা",
     "Requirement, Block diagram আর power tree, Pin map, Part বাছা, হিসাব আর simulation"
    ],
    "en": [
     "Thinking",
     "Requirement, Block diagram and power tree, Pin map, Choosing parts, Sums and simulation"
    ]
   },
   {
    "bn": [
     "Schematic",
     "Schematic আঁকা, ERC আর review, Footprint"
    ],
    "en": [
     "Schematic",
     "Drawing the schematic, ERC and review, Footprints"
    ]
   },
   {
    "bn": [
     "Layout",
     "আকার আর নিয়ম, Placement, Routing, Ground plane আর heat, DRC, লেখা আর review"
    ],
    "en": [
     "Layout",
     "Shape and rules, Placement, Routing, Ground plane and heat, DRC, print and review"
    ]
   },
   {
    "bn": [
     "বানানো",
     "Factory file আর order, Assembly আর bring-up, ভুলের তালিকা আর revision 2"
    ],
    "en": [
     "Making",
     "Factory files and order, Assembly and bring-up, List of mistakes and revision 2"
    ]
   }
  ]
 },
 {
  "n": 8,
  "short": {
   "bn": "System design: idea থেকে plan",
   "en": "System design: from idea to plan"
  },
  "bn": {
   "name": "System design: idea থেকে plan",
   "learn": "idea, concept, requirement, block diagram, budget, component selection",
   "build": "Mobile Robot-এর পুরো plan, parts list সহ"
  },
  "en": {
   "name": "System design: from idea to plan",
   "learn": "idea, concept, requirements, block diagram, budget, component selection",
   "build": "the whole plan of Mobile Robot, with its parts list"
  },
  "groups": [
   {
    "bn": "",
    "en": "",
    "lessons": [
     {
      "n": 1,
      "bn": "Idea থেকে requirement: ইচ্ছাকে সংখ্যা বানাও",
      "en": "From an idea to requirements: turn a wish into numbers"
     },
     {
      "n": 2,
      "bn": "Concept: তিনটা design থেকে একটা বাছো",
      "en": "Concept: choose one of three designs"
     },
     {
      "n": 3,
      "bn": "Block diagram: robot-কে ভাগ করে দেখো",
      "en": "Block diagram: see a robot in parts"
     },
     {
      "n": 4,
      "bn": "Budget: weight, power আর টাকা",
      "en": "Budget: weight, power and money"
     },
     {
      "n": 5,
      "bn": "Component selection: datasheet পড়ে motor আর battery বাছো",
      "en": "Component selection: choose a motor and a battery from their datasheets"
     },
     {
      "n": 6,
      "bn": "Review: একটা plan-এ লুকানো ভুল খোঁজো",
      "en": "Review: find the hidden mistake in a plan"
     }
    ]
   }
  ],
  "topics": [
   {
    "bn": [
     "Idea",
     "কার কোন কাজটা হবে, এক বাক্যে; আগে থেকে কী আছে, আর সেটা কেন যথেষ্ট না"
    ],
    "en": [
     "Idea",
     "who gets what done, in one sentence; what exists already, and why that is not enough"
    ]
   },
   {
    "bn": [
     "Concept",
     "কয়েকটা design পাশাপাশি রেখে সংখ্যা দিয়ে একটা বাছা"
    ],
    "en": [
     "Concept",
     "a few designs side by side, and numbers that choose one"
    ]
   },
   {
    "bn": [
     "Requirement",
     "প্রতিটা ইচ্ছার একটা সংখ্যা, একটা unit আর মাপার উপায়; প্রথম version-এ কী থাকবে না"
    ],
    "en": [
     "Requirements",
     "a number, a unit and a way to measure for each wish; what stays out of the first version"
    ]
   },
   {
    "bn": [
     "Architecture",
     "block diagram, কোন computer কী করে, বিপদে কীভাবে থামে"
    ],
    "en": [
     "Architecture",
     "block diagram, which computer does what, how it stops in danger"
    ]
   },
   {
    "bn": [
     "Budget",
     "weight, power আর টাকা"
    ],
    "en": [
     "Budget",
     "weight, power and money"
    ]
   },
   {
    "bn": [
     "Component selection",
     "motor, battery, driver, sensor: নিজের হিসাব, datasheet, দাম আর stock মিলিয়ে"
    ],
    "en": [
     "Component selection",
     "motor, battery, driver, sensors: your own sums beside datasheet, price and stock"
    ]
   },
   {
    "bn": [
     "Review",
     "নিজের আর অন্যের plan-এ ভুল খোঁজা"
    ],
    "en": [
     "Review",
     "find the mistakes in your own plan and in somebody else's"
    ]
   }
  ]
 },
 {
  "n": 9,
  "short": {
   "bn": "ROS 2 আর simulation",
   "en": "ROS 2 and simulation"
  },
  "bn": {
   "name": "ROS 2 আর simulation",
   "learn": "node, topic, tf2, URDF, MuJoCo",
   "build": "One Joint-এর digital twin, আর তোমার plan-এর robot simulation-এ"
  },
  "en": {
   "name": "ROS 2 and simulation",
   "learn": "node, topic, tf2, URDF, MuJoCo",
   "build": "the digital twin of One Joint, and the robot of your plan in simulation"
  },
  "groups": [
   {
    "bn": "",
    "en": "",
    "lessons": [
     {
      "n": 1,
      "bn": "Node আর topic",
      "en": "Nodes and topics"
     },
     {
      "n": 2,
      "bn": "QoS: message কোথায় হারায়",
      "en": "QoS: where a message gets lost"
     },
     {
      "n": 3,
      "bn": "Frame আর quaternion",
      "en": "Frames and quaternions"
     },
     {
      "n": 4,
      "bn": "Simulation-এর ভেতর: time step আর contact",
      "en": "Inside a simulation: time step and contact"
     }
    ]
   }
  ],
  "topics": [
   {
    "bn": [
     "Software",
     "modern C++, Docker, unit test, integration test, CI"
    ],
    "en": [
     "Software",
     "modern C++, Docker, unit test, integration test, CI"
    ]
   },
   {
    "bn": [
     "ROS 2",
     "node, topic, service, action, QoS, tf2, launch, bag, RViz, URDF, ros2_control, micro-ROS"
    ],
    "en": [
     "ROS 2",
     "node, topic, service, action, QoS, tf2, launch, bag, RViz, URDF, ros2_control, micro-ROS"
    ]
   },
   {
    "bn": [
     "Simulation",
     "MuJoCo, Gazebo: weight, friction, time step"
    ],
    "en": [
     "Simulation",
     "MuJoCo, Gazebo: weight, friction, time step"
    ]
   }
  ]
 },
 {
  "n": 10,
  "short": {
   "bn": "Mobile robot আর navigation",
   "en": "Mobile robot and navigation"
  },
  "bn": {
   "name": "Mobile robot আর navigation",
   "learn": "odometry, Kalman filter, SLAM, Nav2",
   "build": "Mobile Robot: ঘরের map বানায়, যেখানে বলবে সেখানে যায়"
  },
  "en": {
   "name": "Mobile robot and navigation",
   "learn": "odometry, Kalman filter, SLAM, Nav2",
   "build": "Mobile Robot: maps a room and goes where you tell it"
  },
  "groups": [
   {
    "bn": "",
    "en": "",
    "lessons": [
     {
      "n": 1,
      "bn": "Wheel odometry",
      "en": "Wheel odometry"
     },
     {
      "n": 2,
      "bn": "Kalman filter",
      "en": "Kalman filter"
     },
     {
      "n": 3,
      "bn": "Lidar scan মেলানো",
      "en": "Matching lidar scans"
     },
     {
      "n": 4,
      "bn": "Occupancy grid",
      "en": "Occupancy grid"
     },
     {
      "n": 5,
      "bn": "Particle filter",
      "en": "Particle filter"
     },
     {
      "n": 6,
      "bn": "A* আর Dijkstra",
      "en": "A* and Dijkstra"
     },
     {
      "n": 7,
      "bn": "Costmap আর local planner",
      "en": "Costmap and local planner"
     },
     {
      "n": 8,
      "bn": "Behavior tree",
      "en": "Behavior tree"
     }
    ]
   }
  ],
  "topics": [
   {
    "bn": [
     "শরীর আর power",
     "chassis, assembly, power budget, battery capacity, E-stop"
    ],
    "en": [
     "Body and power",
     "chassis, assembly, power budget, battery capacity, E-stop"
    ]
   },
   {
    "bn": [
     "কোথায় আছি (localization)",
     "wheel kinematics, odometry, probability, Kalman filter, sensor fusion, EKF, particle filter, LiDAR SLAM, UKF, factor graph, visual SLAM"
    ],
    "en": [
     "Where am I (localization)",
     "wheel kinematics, odometry, probability, Kalman filter, sensor fusion, EKF, particle filter, LiDAR SLAM, UKF, factor graph, visual SLAM"
    ]
   },
   {
    "bn": [
     "কীভাবে যাবো (navigation)",
     "A*, Dijkstra, costmap, local planner, behavior tree, Nav2"
    ],
    "en": [
     "How do I get there (navigation)",
     "A*, Dijkstra, costmap, local planner, behavior tree, Nav2"
    ]
   },
   {
    "bn": [
     "কী দেখছি (perception)",
     "OpenCV, object detection আর tracking"
    ],
    "en": [
     "What do I see (perception)",
     "OpenCV, object detection and tracking"
    ]
   }
  ]
 },
 {
  "n": 11,
  "short": {
   "bn": "Robot arm",
   "en": "Robot arm"
  },
  "bn": {
   "name": "Robot arm",
   "learn": "FK, IK, dynamics, camera, MoveIt 2",
   "build": "Arm: camera দিয়ে দেখে জিনিস তোলে"
  },
  "en": {
   "name": "Robot arm",
   "learn": "FK, IK, dynamics, camera, MoveIt 2",
   "build": "Arm: sees a thing with a camera and picks it up"
  },
  "groups": [
   {
    "bn": "",
    "en": "",
    "lessons": [
     {
      "n": 1,
      "bn": "FK",
      "en": "FK"
     },
     {
      "n": 2,
      "bn": "Jacobian",
      "en": "Jacobian"
     },
     {
      "n": 3,
      "bn": "IK আর singularity",
      "en": "IK and singularity"
     },
     {
      "n": 4,
      "bn": "Trajectory",
      "en": "Trajectory"
     },
     {
      "n": 5,
      "bn": "Gravity compensation",
      "en": "Gravity compensation"
     },
     {
      "n": 6,
      "bn": "Impedance control",
      "en": "Impedance control"
     },
     {
      "n": 7,
      "bn": "RRT",
      "en": "RRT"
     },
     {
      "n": 8,
      "bn": "Camera কী দেখে",
      "en": "What a camera sees"
     },
     {
      "n": 9,
      "bn": "Hand-eye calibration",
      "en": "Hand-eye calibration"
     },
     {
      "n": 10,
      "bn": "Stiffness আর error budget",
      "en": "Stiffness and error budget"
     }
    ]
   }
  ],
  "topics": [
   {
    "bn": [
     "Kinematics",
     "FK, Jacobian, IK, singularity, workspace"
    ],
    "en": [
     "Kinematics",
     "FK, Jacobian, IK, singularity, workspace"
    ]
   },
   {
    "bn": [
     "Dynamics",
     "inertia, gravity torque, পুরো equation, LQR, MPC"
    ],
    "en": [
     "Dynamics",
     "inertia, gravity torque, the full equation, LQR, MPC"
    ]
   },
   {
    "bn": [
     "Control",
     "trajectory, gravity compensation, impedance control"
    ],
    "en": [
     "Control",
     "trajectory, gravity compensation, impedance control"
    ]
   },
   {
    "bn": [
     "Vision",
     "camera model, camera calibration, hand-eye calibration, object pose"
    ],
    "en": [
     "Vision",
     "camera model, camera calibration, hand-eye calibration, object pose"
    ]
   },
   {
    "bn": [
     "Motion planning",
     "RRT, collision, MoveIt 2"
    ],
    "en": [
     "Motion planning",
     "RRT, collision, MoveIt 2"
    ]
   },
   {
    "bn": [
     "Mechanical",
     "হাতের stiffness, মাথা কতটা নামে, error budget"
    ],
    "en": [
     "Mechanical",
     "stiffness of the arm, how far its tip sinks, error budget"
    ]
   }
  ]
 },
 {
  "n": 12,
  "short": {
   "bn": "AI আর robot learning",
   "en": "AI and robot learning"
  },
  "bn": {
   "name": "AI আর robot learning",
   "learn": "PyTorch, imitation learning, VLA, RL",
   "build": "Robot That Learns: একই arm, এবার দেখিয়ে শেখানো"
  },
  "en": {
   "name": "AI and robot learning",
   "learn": "PyTorch, imitation learning, VLA, RL",
   "build": "Robot That Learns: the same arm, now taught by showing"
  },
  "groups": [
   {
    "bn": "",
    "en": "",
    "lessons": [
     {
      "n": 1,
      "bn": "Gradient আর overfitting",
      "en": "Gradient and overfitting"
     },
     {
      "n": 2,
      "bn": "CNN: ছবিতে জিনিস চেনা",
      "en": "CNN: know a thing in a picture"
     },
     {
      "n": 3,
      "bn": "Behavior cloning কেন সরে যায়",
      "en": "Why behavior cloning drifts away"
     },
     {
      "n": 4,
      "bn": "Action chunk আর delay",
      "en": "Action chunk and delay"
     },
     {
      "n": 5,
      "bn": "Diffusion policy",
      "en": "Diffusion policy"
     },
     {
      "n": 6,
      "bn": "Attention আর VLA",
      "en": "Attention and VLA"
     },
     {
      "n": 7,
      "bn": "Reward hacking",
      "en": "Reward hacking"
     },
     {
      "n": 8,
      "bn": "Domain randomization",
      "en": "Domain randomization"
     },
     {
      "n": 9,
      "bn": "কয়বার try করলে প্রমাণ হয়",
      "en": "How many tries prove something"
     }
    ]
   }
  ],
  "topics": [
   {
    "bn": [
     "Machine learning",
     "gradient, statistics, training, validation, overfitting, PyTorch"
    ],
    "en": [
     "Machine learning",
     "gradient, statistics, training, validation, overfitting, PyTorch"
    ]
   },
   {
    "bn": [
     "Deep learning",
     "CNN, attention, diffusion"
    ],
    "en": [
     "Deep learning",
     "CNN, attention, diffusion"
    ]
   },
   {
    "bn": [
     "Imitation learning",
     "teleoperation, dataset-এর মান, LeRobot দিয়ে training, ACT আর Diffusion Policy-র ভেতর"
    ],
    "en": [
     "Imitation learning",
     "teleoperation, quality of a dataset, training with LeRobot, the inside of ACT and Diffusion Policy"
    ]
   },
   {
    "bn": [
     "VLM আর VLA",
     "SmolVLA, π0, GR00T: fine-tune আর তুলনা"
    ],
    "en": [
     "VLM and VLA",
     "SmolVLA, π0, GR00T: fine-tune and compare"
    ]
   },
   {
    "bn": [
     "Reinforcement learning",
     "reward, PPO, domain randomization, sim-to-real, Isaac Lab বা MuJoCo Playground"
    ],
    "en": [
     "Reinforcement learning",
     "reward, PPO, domain randomization, sim-to-real, Isaac Lab or MuJoCo Playground"
    ]
   },
   {
    "bn": [
     "Edge AI",
     "latency, action chunk, ONNX, TensorRT"
    ],
    "en": [
     "Edge AI",
     "latency, action chunk, ONNX, TensorRT"
    ]
   },
   {
    "bn": [
     "আশেপাশের জিনিস",
     "speech recognition, NLP, world model"
    ],
    "en": [
     "Things around it",
     "speech recognition, NLP, world models"
    ]
   }
  ]
 },
 {
  "n": 13,
  "short": {
   "bn": "Drone",
   "en": "Drone"
  },
  "bn": {
   "name": "Drone",
   "learn": "thrust, attitude, motor mixing, rate loop",
   "build": "ছোট একটা drone, যেটা ঘরে এক জায়গায় ভাসে"
  },
  "en": {
   "name": "Drone",
   "learn": "thrust, attitude, motor mixing, rate loop",
   "build": "a small drone that hovers in one place in a room"
  },
  "groups": [
   {
    "bn": "",
    "en": "",
    "lessons": [
     {
      "n": 1,
      "bn": "Propeller আর thrust",
      "en": "Propeller and thrust"
     },
     {
      "n": 2,
      "bn": "চারটা motor: ওঠা, ঘোরা আর কাত হওয়া",
      "en": "Four motors: up, turn and tilt"
     },
     {
      "n": 3,
      "bn": "Attitude: দুটো sensor থেকে একটা angle",
      "en": "Attitude: one angle out of two sensors"
     },
     {
      "n": 4,
      "bn": "Rate loop আর angle loop",
      "en": "Rate loop and angle loop"
     },
     {
      "n": 5,
      "bn": "Battery আর ওড়ার সময়",
      "en": "Battery and flight time"
     }
    ]
   }
  ],
  "topics": [
   {
    "bn": [
     "Flight dynamics",
     "thrust, weight, drag, torque-এর balance"
    ],
    "en": [
     "Flight dynamics",
     "thrust, weight, the drag of the air, the balance of torques"
    ]
   },
   {
    "bn": [
     "Motor আর propeller",
     "আকার, pitch, rpm, battery-র সাথে মেলানো"
    ],
    "en": [
     "Motor and propeller",
     "size, pitch, rpm, matching them to the battery"
    ]
   },
   {
    "bn": [
     "Attitude",
     "accelerometer আর gyro মিলিয়ে একটা angle"
    ],
    "en": [
     "Attitude",
     "one angle out of accelerometer and gyro"
    ]
   },
   {
    "bn": [
     "Control",
     "motor mixing, rate loop, angle loop, উচ্চতা ধরে রাখা"
    ],
    "en": [
     "Control",
     "motor mixing, rate loop, angle loop, holding the height"
    ]
   },
   {
    "bn": [
     "নিরাপদে নামা",
     "signal হারালে, battery কমলে"
    ],
    "en": [
     "Coming down safely",
     "when the signal is lost, when the battery runs low"
    ]
   }
  ]
 },
 {
  "n": 14,
  "short": {
   "bn": "Walking robot",
   "en": "Walking robot"
  },
  "bn": {
   "name": "Walking robot",
   "learn": "পায়ের IK, gait, balance, simulation-এ হাঁটা শেখানো",
   "build": "চার পায়ের একটা robot, যেটা হাঁটে আর পড়ে না"
  },
  "en": {
   "name": "Walking robot",
   "learn": "IK of a leg, gait, balance, teaching it to walk in simulation",
   "build": "a robot on four legs that walks and does not fall"
  },
  "groups": [
   {
    "bn": "",
    "en": "",
    "lessons": [
     {
      "n": 1,
      "bn": "এক পায়ের IK",
      "en": "IK of one leg"
     },
     {
      "n": 2,
      "bn": "Gait: কোন পা কখন",
      "en": "Gait: which leg when"
     },
     {
      "n": 3,
      "bn": "Balance: পায়ের ঘেরের ভেতরে থাকা",
      "en": "Balance: staying between the feet"
     },
     {
      "n": 4,
      "bn": "Simulation-এ হাঁটা শেখানো",
      "en": "Teaching it to walk in simulation"
     }
    ]
   }
  ],
  "topics": [
   {
    "bn": [
     "একটা পা",
     "দুই বা তিনটা joint, IK, পা কতদূর পৌঁছায়"
    ],
    "en": [
     "One leg",
     "two or three joints, IK, how far the foot reaches"
    ]
   },
   {
    "bn": [
     "Gait",
     "কোন পা মাটিতে, কোনটা হাওয়ায়; crawl আর trot"
    ],
    "en": [
     "Gait",
     "which leg is on the ground and which in the air; crawl and trot"
    ]
   },
   {
    "bn": [
     "Balance",
     "centre of mass, পায়ের ঘের, IMU দেখে শোধরানো"
    ],
    "en": [
     "Balance",
     "centre of mass, the area between the feet, correcting it with an IMU"
    ]
   },
   {
    "bn": [
     "হাঁটা শেখানো",
     "simulation-এ RL, domain randomization, তারপর আসল robot-এ"
    ],
    "en": [
     "Teaching it to walk",
     "RL in simulation, domain randomization, then the real robot"
    ]
   }
  ]
 },
 {
  "n": 15,
  "short": {
   "bn": "Integration, test আর safety",
   "en": "Integration, test and safety"
  },
  "bn": {
   "name": "Integration, test আর safety",
   "learn": "architecture, FMEA, test, safety",
   "build": "নিজের robot-এর test report"
  },
  "en": {
   "name": "Integration, test and safety",
   "learn": "architecture, FMEA, test, safety",
   "build": "the test report of your own robot"
  },
  "groups": [
   {
    "bn": "",
    "en": "",
    "lessons": [
     {
      "n": 1,
      "bn": "Camera থেকে motor: delay কোথায় জমে",
      "en": "From camera to motor: where the delay gathers"
     },
     {
      "n": 2,
      "bn": "Fail-safe chain",
      "en": "Fail-safe chain"
     },
     {
      "n": 3,
      "bn": "Reliability",
      "en": "Reliability"
     }
    ]
   }
  ],
  "topics": [
   {
    "bn": [
     "System architecture",
     "কে কোন কাজ করে, latency budget, FMEA, fail-safe, logging, diagnostics, DDS আর Zenoh, network, time sync, distributed system"
    ],
    "en": [
     "System architecture",
     "what does which job, latency budget, FMEA, fail-safe, logging, diagnostics, DDS and Zenoh, network, time sync, distributed systems"
    ]
   },
   {
    "bn": [
     "Test",
     "system, stress, battery endurance, thermal, vibration, environment, sensor accuracy, safety, failure recovery"
    ],
    "en": [
     "Test",
     "system, stress, battery endurance, thermal, vibration, environment, sensor accuracy, safety, failure recovery"
    ]
   },
   {
    "bn": [
     "Safety",
     "ISO 12100 risk assessment, E-stop, ISO 10218, 13482, 13849, CE, FCC, battery পাঠানোর নিয়ম (UN38.3)"
    ],
    "en": [
     "Safety",
     "risk assessment by ISO 12100, E-stop, ISO 10218, 13482, 13849, CE, FCC, rules for shipping batteries (UN38.3)"
    ]
   }
  ]
 },
 {
  "n": 16,
  "short": {
   "bn": "Product",
   "en": "Product"
  },
  "bn": {
   "name": "Product",
   "learn": "খরচ, manufacturing, OTA",
   "build": "Product: নিজের product-এর প্রথম version"
  },
  "en": {
   "name": "Product",
   "learn": "cost, manufacturing, OTA",
   "build": "Product: the first version of your own"
  },
  "groups": [
   {
    "bn": "",
    "en": "",
    "lessons": [
     {
      "n": 1,
      "bn": "100টা বানালে কয়টা বাদ পড়ে",
      "en": "How many of 100 fail"
     }
    ]
   }
  ],
  "topics": [
   {
    "bn": [
     "Product",
     "দাম, BOM, EVT/DVT/PVT, supplier"
    ],
    "en": [
     "Product",
     "price, BOM, EVT/DVT/PVT, suppliers"
    ]
   },
   {
    "bn": [
     "Deployment",
     "firmware OTA আর rollback, telemetry, remote monitoring, spare part, field troubleshooting, fleet management, predictive maintenance, customer support, product lifecycle"
    ],
    "en": [
     "Deployment",
     "firmware OTA and rollback, telemetry, remote monitoring, spare parts, field troubleshooting, fleet management, predictive maintenance, customer support, product lifecycle"
    ]
   }
  ]
 }
];

/** The parts of the course, each with the numbers of its steps. */
export const PARTS = [
 {
  "bn": "ভিত্তি",
  "en": "The foundations",
  "steps": [
   1,
   2,
   3,
   4
  ]
 },
 {
  "bn": "একটা joint, তারপর পুরো robot-এর plan",
  "en": "One joint, then the plan of a whole robot",
  "steps": [
   5,
   6,
   7,
   8
  ]
 },
 {
  "bn": "পুরো robot",
  "en": "Whole robots",
  "steps": [
   9,
   10,
   11,
   12
  ]
 },
 {
  "bn": "ওড়া, হাঁটা আর নিজের product",
  "en": "Flying, walking and a product of your own",
  "steps": [
   13,
   14,
   15,
   16
  ]
 }
];

/** The way of a project from its idea to the finished robot: each place with the question that is answered there. */
export const WAY = [
 {
  "bn": [
   "Idea",
   "কার কোন কাজটা হবে?"
  ],
  "en": [
   "Idea",
   "Who gets what done?"
  ]
 },
 {
  "bn": [
   "Concept",
   "কেমন robot হলে কাজটা হয়?"
  ],
  "en": [
   "Concept",
   "What kind of robot does it?"
  ]
 },
 {
  "bn": [
   "Planning",
   "কত ভারী, কত দ্রুত, কত টাকা?"
  ],
  "en": [
   "Planning",
   "How heavy, how fast, how much money?"
  ]
 },
 {
  "bn": [
   "Component selection",
   "কোন motor, battery আর sensor?"
  ],
  "en": [
   "Component selection",
   "Which motor, battery and sensors?"
  ]
 },
 {
  "bn": [
   "Mechanical design",
   "শরীর load-টা নেবে তো?"
  ],
  "en": [
   "Mechanical design",
   "Does the body bear the load?"
  ]
 },
 {
  "bn": [
   "Electrical design",
   "power আর signal ঠিক পৌঁছায় তো?"
  ],
  "en": [
   "Electrical design",
   "Do power and signals arrive?"
  ]
 },
 {
  "bn": [
   "Software",
   "কী দেখবে, আর কী করবে?"
  ],
  "en": [
   "Software",
   "What does it see, and what does it do?"
  ]
 },
 {
  "bn": [
   "Test",
   "মাপলে সংখ্যাগুলো মেলে তো?"
  ],
  "en": [
   "Test",
   "Do the measured numbers agree?"
  ]
 },
 {
  "bn": [
   "Robot",
   "আরেকজন চালাতে পারে তো?"
  ],
  "en": [
   "Robot",
   "Can somebody else run it?"
  ]
 }
];

/** What one can build with it, each after one of the steps. */
export const PROJECTS = [
 {
  "name": "Playbot",
  "after": 5,
  "bn": "টেবিলের ছোট ESP32 সঙ্গী, পর্দা আছে, কথাও বলে: তার ছাড়াই joystick বা sensor লাগাও, আর নিজে program করো",
  "en": "a small ESP32 companion for the desk, with a screen and a voice: snap on a joystick or a sensor without a wire, and program it"
 },
 {
  "name": "EduBot Micro",
  "after": 10,
  "bn": "দুই চাকায় চলে, ঘরের map বানায়, নিজে পথ খুঁজে যায়",
  "en": "drives on two wheels, maps a room and finds its own way"
 },
 {
  "name": "EduBot Arm",
  "after": 12,
  "bn": "দুটো হাত: একটা তুমি নাড়াও, অন্যটা দেখে শেখে",
  "en": "two arms: you move one by hand, the other watches and learns"
 },
 {
  "name": "EduBot Reach",
  "after": 12,
  "bn": "Micro আর Arm এক robot-এ: ঘুরে ঘুরে জিনিস তোলে, দেখালে নতুন কাজ শেখে",
  "en": "Micro and Arm in one robot: drives about, picks things up, and learns a new task when you show it"
 },
 {
  "name": "EduBot Drone",
  "after": 13,
  "bn": "কম দামের ESP32 drone: চারটা propeller-এ ওড়ে, নিজেকে সোজা রাখে",
  "en": "a low-cost ESP32 drone: flies on four propellers and holds itself level"
 },
 {
  "name": "EduBot Dog",
  "after": 14,
  "bn": "চার পায়ে হাঁটে",
  "en": "walks on four legs"
 }
];

/** Where a lesson stands: its course and its step, its number and how many the course has. */
export function find(folder) {
  for (const { n: step, short, groups } of STEPS) {
    const all = groups.flatMap((group) => group.lessons);
    const one = all.find((lesson) => lesson.folder === folder);
    if (one) return { course: short, step, n: one.n, count: all.length };
  }
  throw new Error(`${folder} is not in READY of tools/list.js`);
}
