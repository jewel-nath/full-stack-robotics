// Written by list.py from the two plans. Change the plans or READY in list.py, not this file.

export const COURSES = {
 "electronics": {
  "name": {
   "bn": "Electronics",
   "en": "Electronics"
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
      "bn": "Power আর তাপ",
      "en": "Power and heat",
      "folder": "power-and-heat"
     },
     {
      "n": 3,
      "bn": "Series আর parallel",
      "en": "Series and parallel"
     },
     {
      "n": 4,
      "bn": "KCL আর KVL",
      "en": "KCL and KVL"
     },
     {
      "n": 5,
      "bn": "Voltage divider",
      "en": "Voltage divider"
     },
     {
      "n": 6,
      "bn": "Ground",
      "en": "Ground"
     }
    ]
   },
   {
    "bn": "যা সময়ের সাথে বদলায়",
    "en": "What changes with time",
    "lessons": [
     {
      "n": 7,
      "bn": "Capacitor",
      "en": "Capacitor"
     },
     {
      "n": 8,
      "bn": "Inductor",
      "en": "Inductor"
     },
     {
      "n": 9,
      "bn": "Filter",
      "en": "Filter"
     }
    ]
   },
   {
    "bn": "Semiconductor",
    "en": "Semiconductors",
    "lessons": [
     {
      "n": 10,
      "bn": "Diode আর LED",
      "en": "Diode and LED"
     },
     {
      "n": 11,
      "bn": "MOSFET",
      "en": "MOSFET"
     },
     {
      "n": 12,
      "bn": "Flyback diode",
      "en": "Flyback diode"
     },
     {
      "n": 13,
      "bn": "Op-amp",
      "en": "Op-amp"
     }
    ]
   },
   {
    "bn": "Digital আর কথা বলা",
    "en": "Digital, and how parts talk",
    "lessons": [
     {
      "n": 14,
      "bn": "Logic level আর pull-up",
      "en": "Logic level and pull-up"
     },
     {
      "n": 15,
      "bn": "PWM",
      "en": "PWM"
     },
     {
      "n": 16,
      "bn": "ADC",
      "en": "ADC"
     },
     {
      "n": 17,
      "bn": "UART, I2C, SPI",
      "en": "UART, I2C, SPI"
     },
     {
      "n": 18,
      "bn": "CAN",
      "en": "CAN"
     }
    ]
   },
   {
    "bn": "Motor আর power",
    "en": "Motors and power",
    "lessons": [
     {
      "n": 19,
      "bn": "H-bridge",
      "en": "H-bridge",
      "folder": "h-bridge"
     },
     {
      "n": 20,
      "bn": "DC motor",
      "en": "DC motor",
      "folder": "dc-motor"
     },
     {
      "n": 21,
      "bn": "Stepper, servo, BLDC",
      "en": "Stepper, servo, BLDC"
     },
     {
      "n": 22,
      "bn": "LDO আর buck converter",
      "en": "LDO and buck converter"
     },
     {
      "n": 23,
      "bn": "Battery",
      "en": "Battery"
     },
     {
      "n": 24,
      "bn": "Fuse, তার আর protection",
      "en": "Fuse, wire and protection"
     },
     {
      "n": 25,
      "bn": "Noise আর decoupling",
      "en": "Noise and decoupling"
     }
    ]
   },
   {
    "bn": "মাপা",
    "en": "Measuring",
    "lessons": [
     {
      "n": 26,
      "bn": "Multimeter, oscilloscope, logic analyzer",
      "en": "Multimeter, oscilloscope, logic analyzer"
     }
    ]
   }
  ]
 },
 "mechanics": {
  "name": {
   "bn": "Mechanical",
   "en": "Mechanics"
  },
  "groups": [
   {
    "bn": "বল আর ভারসাম্য",
    "en": "Forces and balance",
    "lessons": [
     {
      "n": 1,
      "bn": "Force আর vector",
      "en": "Force and vectors"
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
      "en": "Free-body diagram"
     },
     {
      "n": 4,
      "bn": "Centre of mass",
      "en": "Centre of mass"
     },
     {
      "n": 5,
      "bn": "Friction",
      "en": "Friction"
     }
    ]
   },
   {
    "bn": "গতি আর শক্তি",
    "en": "Motion and energy",
    "lessons": [
     {
      "n": 6,
      "bn": "গতি আর F = m·a",
      "en": "Motion and F = m·a"
     },
     {
      "n": 7,
      "bn": "Moment of inertia",
      "en": "Moment of inertia"
     },
     {
      "n": 8,
      "bn": "Energy আর power",
      "en": "Energy and power"
     },
     {
      "n": 9,
      "bn": "Spring আর vibration",
      "en": "Springs and vibration"
     }
    ]
   },
   {
    "bn": "বাঁকবে না ভাঙবে",
    "en": "Bend or break",
    "lessons": [
     {
      "n": 10,
      "bn": "Stress আর strain",
      "en": "Stress and strain"
     },
     {
      "n": 11,
      "bn": "Bending",
      "en": "Bending"
     },
     {
      "n": 12,
      "bn": "Torsion, shear, buckling",
      "en": "Torsion, shear, buckling"
     },
     {
      "n": 13,
      "bn": "Stress concentration আর fatigue",
      "en": "Stress concentration and fatigue"
     },
     {
      "n": 14,
      "bn": "Safety factor",
      "en": "Safety factor"
     },
     {
      "n": 15,
      "bn": "Material বাছা",
      "en": "Choosing a material"
     },
     {
      "n": 16,
      "bn": "তাপ আর heat sink",
      "en": "Heat and heat sink"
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
      "en": "Shaft and bearing"
     },
     {
      "n": 21,
      "bn": "Screw আর insert",
      "en": "Screws and inserts"
     },
     {
      "n": 22,
      "bn": "Linkage আর gripper",
      "en": "Linkage and gripper"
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
      "en": "CAD"
     },
     {
      "n": 24,
      "bn": "Fit, tolerance আর GD&T",
      "en": "Fits, tolerances and GD&T"
     },
     {
      "n": 25,
      "bn": "3D print-এর জন্য design",
      "en": "Design for 3D printing"
     },
     {
      "n": 26,
      "bn": "CNC, laser, sheet metal, injection moulding",
      "en": "CNC, laser, sheet metal, injection moulding"
     },
     {
      "n": 27,
      "bn": "FEA",
      "en": "FEA"
     }
    ]
   }
  ]
 }
};

/** Where a lesson stands: its course, its number and how many the course has. */
export function find(folder) {
  for (const { name, groups } of Object.values(COURSES)) {
    const all = groups.flatMap((group) => group.lessons);
    const one = all.find((lesson) => lesson.folder === folder);
    if (one) return { course: name, n: one.n, count: all.length };
  }
  throw new Error(`${folder} is not in READY of list.py`);
}
