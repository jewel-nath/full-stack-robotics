# Real parts in 3D: what is there, and the plan for later

**Where it stands (2026-12-30):** one lesson has them, [Distance sensors](../lessons/distance-sensors/lesson.js), in the first screen of Build. The rest of this page is an idea for later. Nobody is working on it.

## The idea

| Picture | Where | Why |
|---|---|---|
| The real part, to be turned | where one meets the thing itself: the parts of a Build, a motor that is opened | one has to recognise it on the table, and find its pins |
| The flat picture | wherever something is explained | it shows voltage as colour and current as beads, which a 3D model does not |

The shapes come from the [Electronic Parts 3D Library](https://github.com/sin1n24/electronic-parts-3d) by sin1's studio. Its licence, what we changed and how to add a part: [parts3d](../lessons/vendor/parts3d/README.md).

## The steps, in this order

1. **The parts that come back most.** The numbers are a rough count of the lessons whose list of parts names them.

   | Part | Lessons | In the library |
   |---|---|---|
   | Breadboard | 33 | yes, and ready here |
   | AA cells in a holder | 24 | yes |
   | LED | 22 | yes, 5 mm |
   | Capacitor | 9 | electrolytic yes, ceramic no |
   | Button | 8 | yes |
   | Gear motor (TT) | 7 | yes |
   | ESP32 board | 6 | yes, and ready here |
   | Resistor | 6 | no. Our own is ready in [real.js](../lessons/drawing/real.js), and takes other values |
   | Arduino Uno | 3 | yes |
   | Servo SG90 | 2 | yes |

2. **Every Build that uses them.** What the library does not have is drawn here in the same manner, or stays flat: resistor, diode, ceramic capacitor, L298, DRV8833, MPU6050, multimeter.
3. **Scenes of their own:** the small stepper 28BYJ-48 opened, with its gears, for the lesson on gears, and a real sensor in the lessons on CAD and 3D printing, for which one draws a holder.

## What to watch

- **Check each pin name against the maker's paper,** not against the library's note. For the HC-SR04 that note has the order the wrong way round.
- **Take no size for a sum from a model.** The library is drawn from data sheets, not measured, and some parts of it are estimated.
- **Leave out the library's folder `Espressif/`,** which is under CC BY-SA 4.0.
- **Load nothing in 3D before a press.** The still picture is enough until then.

## Not checked yet

- On a real phone: how fast a part opens, and how well a finger turns it.
- A part beside the real one.
