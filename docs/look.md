# How the lessons look

*The colour is the voltage, and there is one idea on each screen.* Every lesson looks the same, so that one has to learn it only once.

## The page

- **Picture on the left, words on the right.** One idea on each screen.
- **Three parts: Learn, Practice, Build,** all on the same light blue stage. The line at the top shows the part and how much is left.
- **The words work the picture.** What can be pressed in the text stands in a frame, and turns yellow when it is on.
- **Flat pictures,** also of real parts. 3D only where a flat picture cannot teach the thing, such as a motor that is taken apart, with the same colours and lines.
- **Hind Siliguri** in one size for reading: 21 px on a large screen, 19.5 px on a laptop, 19 px on a phone. Digits are Latin, as in formulas and data sheets.
- **A screen of Learn fits at 1366 × 768 without scrolling.** Where a text does go on below the edge, it fades there, and a button says so.
- **The picture moves even where the system asks for less motion,** because it is the lesson. A button holds it still.

## The colours

**Few colours, and each means one thing in all lessons.** A colour says which kind of thing one sees:

| Colour | Means, everywhere | For example |
|---|---|---|
| Orange over violet to blue, `tint()` in [draw.js](../lessons/drawing/draw.js) | voltage, and nothing else: orange is the battery's full voltage, blue is 0 V | the cells of a battery and every wire, those of Build and the one inside a motor too. Whoever builds it takes wires of any colour, and the text says so |
| White beads | what flows: current, later messages | on a wire, and on ink where a current is a bar or a line |
| Teal, `--robot` | the robot, and what its motor does | body and arm; the arrow and the area of the torque that holds; what a motor can bear; its speed, and the line of a motor; and the way it drives, under the floor or as an area |
| Slate, `--thing` | things, and the pull of their weight | housings, meter, battery holder; weights and boxes, with the arrow and the area of their torque; what is asked of a motor |
| Yellow, `--lit` | it is on: a pressed word, a ticked step, the screen where one is, the knob of a slider, a lamp | what a motor turns is yellow too: the wheel of the robot kit, as in the shop, with its gear motor, and the joints of an arm |
| Pale yellow, `--power` | power, and power is always an area | volts times amperes, and speed times load. Its edge is ink, or red when it is too much |
| Sand, `--sand` | wood, paper and ceramic, and the push of a floor or a wall, which are of wood (`arrow("push")`) | a stick, a ruler, the body of a resistor; the arrows under the wheels of a robot |
| Red, `--danger` | too much of something | a short, a part beyond its limit, heat that it cannot bear. A wrong answer is no danger and stays in ink |
| Grey, `--loose` | joined to nothing, or not known yet | a loose wire; a wire that the meter has not touched |
| Green, `--good` | the answer is right | |
| Ink, an arrow | what several forces do together (`arrow("sum")`) | the pull of two robots at one crate |
| Ink, a bar | a length that a shadow or a ruler shows | the two shadows of an arm |
| White with a thin line, and ink | a person: their hand ([hand.js](../lessons/drawing/hand.js)), and how hard it pushes (`arrow("own")`) | the hand at the door, the finger under the ruler |

- **A force has the colour of the thing that exerts it:** the pull of a weight is slate, the pull of the motor is teal. An arm is pulled down by its own weight too, and that is slate like any other.
- **Real parts are drawn in these colours too,** metal and stone in light grey, plastic in white. Only what one has to find by its colour keeps its own: the rings of a resistor, and the red and the black probe of a meter with their leads.
- **Everything can be seen on the stage:** what is pale, such as white, sand, metal and yellow parts, has a thin line round it. Words have a contrast of at least 4.5 to 1, shapes with a meaning of 3 to 1.
- **Every colour has a name in one place,** `:root` in [page.css](../lessons/player/page.css): 17 colours, and three more for the rings of a resistor. Paler and darker ones are mixed from them. A picture uses the name and never a number of its own; a [test](../tests/colours.test.js) finds those that do.

## One picture for one idea

An idea that comes back in a later lesson is shown as before, so that one knows it again:

| Idea | Always shown as | Made with |
|---|---|---|
| Voltage | **a height.** The battery is a ladder, and a turning motor holds a cell of its own against it, its back-EMF. Two resistors between the same wires stand as high as the volts that fall in them. On the table the same cells lie in their holder. Only the small circuit diagram has the sign of a battery | `ladder()`, `tower()` and `lying()` in [ladder.js](../lessons/drawing/ladder.js), `stretched()` in [stretch.js](../lessons/drawing/stretch.js), `cells()` in [parts.js](../lessons/drawing/parts.js) |
| A circuit | **water** in a house with a tank on its roof, behind a framed word such as `[water:See it in water]`. Each cell is one floor, a tap is the switch, a narrow pipe is the resistor. What changes in the one picture changes in the other, and the water has the colour of its height | `Water` and `Pipes` in [water.js](../lessons/drawing/water.js) |
| Once round a loop | **the loop, rolled out into a line.** To the right one sees how far one has walked, upwards how high one is. Start and end are one place, so they stand at one height. A yellow ring walks it | `Walk` in [walk.js](../lessons/drawing/walk.js) |
| A junction | **a small white circle where wires meet,** with a ring on each wire that says how much flows, and an arrow in ink that says which way. What nobody has measured says "? A" | `Crossing` in [crossing.js](../lessons/drawing/crossing.js) |
| The wire between two resistors | **it has a height of its own, and finds it by itself.** When more flows in than out it rises, else it sinks, until both are equal. A load hangs beside the lower resistor. In water it is a glass tube | `Middle` in [middle.js](../lessons/drawing/middle.js), `Level` in [level.js](../lessons/drawing/level.js) |
| Ground | **a floor.** Each battery stands on its own, a thick line in ink. A wire between two places makes them equally high, and what no wire joins is grey and drifts up and down | `Two` in [two.js](../lessons/ground/two.js) |
| A ground wire in which volts fall | **a slope,** and the brain at its upper end is a ruler that somebody has lifted, so it reads too little | `Back` in [back.js](../lessons/ground/back.js) |
| Sine and cosine | **the two shadows of an arm:** on the floor from a lamp above, on the wall from a lamp at the side. Both fall on a ruler. An arrow that is split into two has the same two shadows | `Arm` in [arm.js](../lessons/angle-sine-cosine/arm.js) |
| A thing that is cut free, for its free-body diagram | **a dashed line in ink round it, drawn by a pair of scissors.** All outside fades, and what touched the thing becomes an arrow. An arrow that pushes ends at the thing, one that pulls begins there | `cutting()` and `force()` in [cut.js](../lessons/drawing/cut.js) |
| When a robot falls over | **a string with a nut that hangs from its centre of mass,** the round sign in black and white. The robot stands as long as the nut ends between its wheels. On a slope and when it brakes the string swings to the front | `tower()` and `plumb()` in [tower.js](../lessons/centre-of-mass/tower.js) |
| Friction | **two arrows of one length,** the pull and the floor's answer, until the limit. Pressed harder, more tips touch, yellow through a magnifying glass | `Drag` in [drag.js](../lessons/friction/drag.js), `Rough` in [rough.js](../lessons/friction/rough.js) |
| The rate of change | **the slope of a line at one moment,** first a ruler that lies along it, then two dots that come nearer to each other. Below it a second line as high as the first one is steep | `Curve` in [curve.js](../lessons/rate-of-change/curve.js), `Pair` in [lines.js](../lessons/rate-of-change/lines.js) |
| Acceleration | **the slope of the line of the speed,** drawn by a pencil while the thing above it is pushed. The way is the area under that line: twice the time, twice as wide and twice as high | `Push` in [push.js](../lessons/motion/push.js), `Spread` in [spread.js](../lessons/motion/spread.js) |
| Moment of inertia | **a square on the distance from the axis,** because that distance counts twice. What turns is seen from above, with its axis as a grey disc | `Square` in [spin.js](../lessons/moment-of-inertia/spin.js) |
| Work | **an area, as high as the force and as wide as the way,** in the colour of what pushes: sand for a floor, white for a person | `Work` in [crates.js](../lessons/energy-and-power/crates.js), `Climb` in [ramps.js](../lessons/energy-and-power/ramps.js) |
| A frame | **two arrows at right angles, x as a line and y dashed,** in ink for the room and in teal for the robot. What lies ahead and to the left is walked: first along x, then along y | `plan()` and `axes()` in [frame.js](../lessons/drawing/frame.js) |
| A matrix | **squared paper that bends with an F on it.** Over each column of its numbers stands the arrow of the step that it is | `paper()` and `brackets()` in [paper.js](../lessons/matrix/paper.js) |
| Adding up | **strips under a line,** and below it a second line as high as what has added up so far. What lies below 0 is slate and counts as a minus | `Trip` in [trip.js](../lessons/adding-up/trip.js), `Stack` in [stack.js](../lessons/adding-up/stack.js) |
| Something that comes to rest slowly | **the line, a dashed one in ink at its final place, and what is left between the two.** A ruler along its beginning ends at τ | `SCENES` in [scenes.js](../lessons/comes-to-rest/scenes.js) |
| A capacitor | **two plates with a gap,** white beads for charge that is too much and dashed rings where some has left. In water it is a glass tank: as wide as its capacitance, as high as its voltage | `Circuit` in [circuit.js](../lessons/capacitor/circuit.js), `Tank` in [tank.js](../lessons/capacitor/tank.js) |
| The way of heat | **a bar for each place, as high as it is warm,** and an arrow down for the °C that are lost between two. The first bar is red above its limit | `Bars` in [bars.js](../lessons/heat-and-heat-sink/bars.js) |
| A wave | **an arm that turns, and the paper on which the height of its tip is drawn.** Two waves are teal and grey, and what they are together is ink. Below it a spectrum: one bar for each frequency | `SCENES` in [scenes.js](../lessons/waves-and-frequency/scenes.js) |
| A beat of its own | **dots on a graph, one for each beat that was tried,** and later the line through them with its peak. The arm above it swings as far as the dot is high | `SCENES` in [scenes.js](../lessons/springs-and-vibration/scenes.js) |
| Stress | **the square millimetres of a cut, with one arrow for each:** the wider the part, the more of them share the pull. What a material does is a line, stress over strain, that goes up steeply, bends at yield and comes back beside itself | `shared()` and `loop()` in [scenes.js](../lessons/stress-and-strain/scenes.js) |
| Bending | **a bar with squares drawn on it.** The side that gets longer is teal, the one that gets shorter is slate, and the line between them is dashed. How far it sinks is drawn 10 times as large, and the text says so | `SCENES` in [scenes.js](../lessons/bending/scenes.js) |
| Buckling | **a post with a box on its head** that stands straight up to a weight and then bows to the side. A twist is seen in the straight lines on a shaft, which wind round it | `post()` and `shaft()` in [scenes.js](../lessons/torsion-shear-buckling/scenes.js) |
| Forces added up | **arrows head to tail,** and one in ink from the start to the end. The parts of a force are dashed and paler | `Yard` in [yard.js](../lessons/force-and-vectors/yard.js), `Slant` in [slant.js](../lessons/force-and-vectors/slant.js) |
| Torque | **an area,** as wide as the distance to the side and as high as the weight. Lines divide it into cells of 1 kg·cm. In daily life it is a door that is pushed at its handle or near its hinge | `area()` in [force.js](../lessons/drawing/force.js), `door()` in [door.js](../lessons/drawing/door.js) |
| Power | **an area in pale yellow,** as high as the voltage and as wide as the current, or as high as the push and as wide as the speed. What is turned into heat leaves a yellow band, and it gets narrower | `powerArea()` in [heat.js](../lessons/drawing/heat.js) |
| Heat | **waves,** in ink as long as a part can bear it, in red when it cannot | [heat.js](../lessons/drawing/heat.js) |
| A way | **an area in teal,** as high as the speed and as wide as the time, so that each square is a metre that one can count. A thing that rolls by itself, such as a marble, lays its way in slate | `squares()` in [squares.js](../lessons/drawing/squares.js) |
| A graph | **squared paper on which a pencil draws while the time runs.** What is measured stands at its side and is its scale, always as high as the pencil: a floor from above with its robot, a bottle with its water. Dotted grey is what would be, and not what is | `sheet()` in [sheet.js](../lessons/drawing/sheet.js), `upright()` in [lane.js](../lessons/drawing/lane.js), `bottle()` in [bottle.js](../lessons/drawing/bottle.js) |
| A formula | **a balance.** The = sits where the beam turns, yellow while it is true, and becomes ≠ when the balance tips. Slate weights are numbers that one knows, closed packets what nobody knows yet, and below it the same is written | `Balance` in [balance.js](../lessons/drawing/balance.js) |
| A unit | **a stick to measure with.** Mega, kilo, milli and micro are the steps of one staircase, and each stands on three digits of the number below it. The digits stay where they are, and only the yellow point hops | `stairs()` and `digitRow()` in [stairs.js](../lessons/drawing/stairs.js), [thousands.js](../lessons/drawing/thousands.js) |
