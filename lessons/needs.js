// What has to be known before each lesson: the lessons it builds on, by their English titles. Up to a colon is enough of a title.
// The order of the course follows from it: needs.test.js sees to it that no lesson needs what is taught later.

/** These steps are learned side by side, so their lessons may need each other. */
const SIDE_BY_SIDE = [1, 2, 3];

export const NEEDS = {
  // 1. Electronics basics
  "Voltage, current, resistance": ["Units", "Turning a formula round"],
  "Multimeter": ["Voltage, current, resistance"],
  "Power and heat": ["Voltage, current, resistance", "Proportion"],
  "Series and parallel": ["Voltage, current, resistance"],
  "KCL and KVL": ["Multimeter", "Power and heat", "Series and parallel"],
  "Voltage divider": ["KCL and KVL", "Multimeter", "Power and heat", "Proportion"],
  "Ground": ["KCL and KVL"],
  "Capacitor": ["KCL and KVL", "What comes to rest slowly", "Energy and power"],
  "Inductor": ["Capacitor", "Magnet and current"],
  "Filter": ["Voltage divider", "Capacitor", "Waves and frequency"],
  "Oscilloscope and logic analyzer": ["Multimeter", "Capacitor", "Reading a graph"],
  "Diode and LED": ["KCL and KVL", "Reading a graph"],
  "MOSFET": ["Diode and LED", "Power and heat"],
  "Flyback diode": ["Inductor", "Diode and LED", "MOSFET"],
  "Op-amp": ["Voltage divider"],
  "Logic level and pull-up": ["Voltage divider", "MOSFET"],
  "PWM": ["MOSFET", "Flyback diode", "Magnet and current", "Oscilloscope and logic analyzer"],
  "ADC": ["Filter", "Op-amp", "Logic level and pull-up"],
  "UART, I2C, SPI": ["Logic level and pull-up", "Oscilloscope and logic analyzer"],
  "CAN": ["UART, I2C, SPI"],
  "H-bridge": ["Flyback diode", "PWM"],
  "DC motor": ["H-bridge", "Power and heat", "Torque", "Magnet and current"],
  "Stepper, servo, BLDC": ["DC motor", "UART, I2C, SPI"],
  "LDO and buck converter": ["Inductor", "MOSFET", "PWM", "Op-amp", "Filter", "Heat and heat sink"],
  "Battery": ["Series and parallel", "Power and heat"],
  "Fuse, wire and protection": ["Battery"],
  "Noise and decoupling": ["Capacitor", "Ground", "Oscilloscope and logic analyzer"],
  "Reading a datasheet": ["MOSFET", "DC motor", "Battery", "Reading a graph", "Heat and heat sink", "Logic level and pull-up"],

  // 2. Mechanical basics
  "Force and vectors": ["Units", "Angle, sine and cosine"],
  "Torque": ["Force and vectors", "Turning a formula round"],
  "Free-body diagram": ["Torque"],
  "Centre of mass": ["Free-body diagram", "Angle, sine and cosine"],
  "Friction": ["Centre of mass", "Reading a graph"],
  "Motion and F = m·a": ["Free-body diagram", "Rate of change"],
  "Moment of inertia": ["Motion and F = m·a", "Proportion"],
  "Energy and power": ["Motion and F = m·a", "Power and heat"],
  "Heat and heat sink": ["Energy and power", "Power and heat", "Series and parallel", "What comes to rest slowly"],
  "Springs and vibration": ["Motion and F = m·a", "Waves and frequency"],
  "Stress and strain": ["Force and vectors", "Reading a graph"],
  "Bending": ["Stress and strain", "Torque", "Proportion"],
  "Torsion, shear, buckling": ["Bending"],
  "Stress concentration and fatigue": ["Stress and strain", "Bending"],
  "Safety factor": ["Stress concentration and fatigue"],
  "Choosing a material": ["Bending", "Safety factor"],
  "Gears": ["Torque", "Energy and power"],
  "Kinds of gearbox": ["Gears"],
  "Belt, chain, lead screw": ["Gears"],
  "Shaft and bearing": ["Free-body diagram", "Bending"],
  "Screws and inserts": ["Friction", "Stress and strain"],
  "Linkage and gripper": ["Torque", "Friction", "Energy and power"],
  "CAD": [],
  "Fits, tolerances and GD&T": ["CAD"],
  "Design for 3D printing": ["CAD", "Bending"],
  "CNC, laser, sheet metal, injection moulding": ["CAD", "Bending", "Reading a graph"],
  "FEA": ["CAD", "Bending", "Stress concentration and fatigue"],

  // 3. Mathematics and physics
  "Units": [],
  "Proportion": [],
  "Turning a formula round": ["Proportion"],
  "Reading a graph": ["Units", "Proportion"],
  "Angle, sine and cosine": ["Proportion"],
  "Places and frames": ["Angle, sine and cosine", "Force and vectors"],
  "Matrix": ["Places and frames"],
  "Rate of change": ["Reading a graph", "Angle, sine and cosine"],
  "Adding up": ["Rate of change", "Energy and power"],
  "What comes to rest slowly": ["Rate of change", "Adding up", "Friction"],
  "Waves and frequency": ["Angle, sine and cosine", "Reading a graph", "What comes to rest slowly"],
  "Magnet and current": ["Voltage, current, resistance", "Multimeter", "Force and vectors", "Torque"],
  "Distance from sound and light": ["Turning a formula round"],
  "Mean and spread": ["Reading a graph"],
  "Probability": ["Mean and spread"],
  "One line out of many measurements": ["Reading a graph", "Mean and spread"],

  // 4. Programming
  "Variables, memory and pointers": [],
  "Bits, bytes and hex": [],
  "Two jobs at once": ["Variables, memory and pointers", "Logic level and pull-up", "Distance from sound and light", "Rate of change", "UART, I2C, SPI"],

  // 5. Microcontroller and sensors
  "The inside of a microcontroller": ["Logic level and pull-up", "ADC", "Variables, memory and pointers", "Bits, bytes and hex"],
  "From timer to PWM": ["PWM", "The inside of a microcontroller"],
  "Interrupt": ["The inside of a microcontroller", "Two jobs at once"],
  "Encoder": ["Interrupt"],
  "IMU": ["UART, I2C, SPI", "Angle, sine and cosine", "Adding up", "Mean and spread", "What comes to rest slowly", "Bits, bytes and hex", "Two jobs at once"],
  "Distance sensors": ["Distance from sound and light", "UART, I2C, SPI", "Mean and spread", "Places and frames", "Logic level and pull-up", "Motion and F = m·a"],
  "Sensor calibration": ["One line out of many measurements", "ADC", "IMU"],
  "How an RTOS shares the time": ["Interrupt", "Two jobs at once"],
  "State machine and watchdog": ["The inside of a microcontroller", "Two jobs at once", "Interrupt", "Distance sensors", "H-bridge"],

  // 6. Motor control
  "PID": ["Encoder", "From timer to PWM", "DC motor", "Rate of change", "Adding up"],
  "Cascaded loop and anti-windup": ["PID"],
  "Feedforward": ["PID", "Moment of inertia"],
  "Sampling and delay": ["PID", "Waves and frequency"],
  "FOC": ["Cascaded loop and anti-windup", "Stepper, servo, BLDC", "Matrix"],

  // 7. PCB design
  "The inside of a board": ["KCL and KVL"],
  "From symbol to footprint to track": ["The inside of a board", "Reading a datasheet"],
  "Placement": ["Noise and decoupling", "LDO and buck converter", "The inside of a board", "Flyback diode"],
  "Return path": ["Ground", "Inductor", "Noise and decoupling", "Waves and frequency", "Op-amp", "The inside of a board"],
  "How wide a trace": ["The inside of a board", "Fuse, wire and protection", "Heat and heat sink", "Reading a graph"],
  "Thermal vias": ["Heat and heat sink", "The inside of a board", "How wide a trace", "Reading a datasheet"],
  "The hot loop of a buck converter": ["Placement", "Return path"],
  "Review: find the hidden mistakes in a schematic and a layout": ["From symbol to footprint to track", "The hot loop of a buck converter"],
  "Bring-up": ["Multimeter", "Oscilloscope and logic analyzer", "Fuse, wire and protection"],

  // 8. System design
  "From an idea to requirements": ["Energy and power", "Torque"],
  "Concept": ["From an idea to requirements"],
  "Block diagram": ["The inside of a microcontroller", "H-bridge", "Encoder", "Distance sensors"],
  "Budget": ["Battery", "Centre of mass", "Block diagram"],
  "Component selection": ["Reading a datasheet", "Gears", "Budget"],
  "Review: find the hidden mistake in a plan": ["Component selection"],

  // 9. ROS 2 and simulation
  "Nodes and topics": ["Two jobs at once"],
  "QoS": ["Nodes and topics"],
  "Frames and quaternions": ["Matrix"],
  "Inside a simulation": ["Adding up", "Moment of inertia", "Friction"],

  // 10. Mobile robot and navigation
  "Wheel odometry": ["Encoder", "Places and frames"],
  "Kalman filter": ["Wheel odometry", "IMU", "Probability"],
  "Matching lidar scans": ["Distance sensors", "Matrix", "One line out of many measurements"],
  "Occupancy grid": ["Distance sensors", "Probability"],
  "Particle filter": ["Occupancy grid", "Wheel odometry"],
  "A* and Dijkstra": ["Occupancy grid"],
  "Costmap and local planner": ["A* and Dijkstra"],
  "Behavior tree": ["State machine and watchdog"],

  // 11. Robot arm
  "FK": ["Frames and quaternions"],
  "Jacobian": ["FK", "Rate of change"],
  "IK and singularity": ["Jacobian"],
  "Trajectory": ["Rate of change", "PID"],
  "Gravity compensation": ["FK", "Torque", "Feedforward"],
  "Impedance control": ["Springs and vibration", "Cascaded loop and anti-windup"],
  "RRT": ["IK and singularity"],
  "What a camera sees": ["Places and frames", "Matrix"],
  "Hand-eye calibration": ["FK", "What a camera sees"],
  "Stiffness and error budget": ["FK", "Bending", "Gears"],

  // 12. AI and robot learning
  "Gradient and overfitting": ["Rate of change", "One line out of many measurements"],
  "CNN": ["Gradient and overfitting", "What a camera sees"],
  "Why behavior cloning drifts away": ["Gradient and overfitting"],
  "Action chunk and delay": ["Why behavior cloning drifts away", "Sampling and delay"],
  "Diffusion policy": ["Why behavior cloning drifts away", "Mean and spread"],
  "Attention and VLA": ["CNN"],
  "Reward hacking": ["Gradient and overfitting"],
  "Domain randomization": ["Reward hacking", "Inside a simulation"],
  "How many tries prove something": ["Probability"],

  // 13. Drone
  "Propeller and thrust": ["Stepper, servo, BLDC", "Energy and power"],
  "Four motors": ["Propeller and thrust", "Torque"],
  "Attitude": ["IMU", "Kalman filter"],
  "Rate loop and angle loop": ["Attitude", "Four motors", "Cascaded loop and anti-windup"],
  "Battery and flight time": ["Battery", "Propeller and thrust"],

  // 14. Walking robot
  "IK of one leg": ["IK and singularity"],
  "Gait": ["IK of one leg", "State machine and watchdog"],
  "Balance": ["Centre of mass", "IMU"],
  "Teaching it to walk in simulation": ["Gait", "Balance", "Domain randomization"],

  // 15. Integration, test and safety
  "From camera to motor": ["What a camera sees", "Sampling and delay", "QoS"],
  "Fail-safe chain": ["Block diagram", "State machine and watchdog"],
  "Reliability": ["Probability", "Stress concentration and fatigue"],

  // 16. Product
  "How many of 100 fail": ["Reliability", "Mean and spread"],
};

const lessons = (step) => step.groups.flatMap((group) => group.lessons).map((one) => ({ ...one, step: step.n }));

/** The lesson that a title of NEEDS stands for. */
export function called(name, all) {
  const found = all.filter((one) => one.en === name || one.en.startsWith(`${name}:`));
  if (found.length !== 1) throw new Error(`"${name}" stands for ${found.length} lessons`);
  return found[0];
}

/** All lessons one after the other, so that nothing is needed before it was taught. Throws when that cannot be. */
export function path(steps) {
  const all = steps.flatMap(lessons);
  const needs = new Map(Object.entries(NEEDS).map(([name, before]) => [called(name, all), before.map((one) => called(one, all))]));
  const forgotten = all.find((one) => !needs.has(one));
  if (forgotten) throw new Error(`NEEDS does not name "${forgotten.en}"`);
  const [way, known] = [[], new Set()];
  const take = (one) => known.add(one) && way.push(one);
  const missing = (one) => needs.get(one).filter((other) => !known.has(other));
  const rows = steps.filter((step) => SIDE_BY_SIDE.includes(step.n)).map((step) => all.filter((one) => one.step === step.n));
  const next = (row) => row.find((one) => !known.has(one));
  while (rows.some(next)) { // of the steps side by side, the one that is furthest behind goes on
    const open = rows.filter((row) => next(row) && !missing(next(row)).length);
    if (!open.length) throw new Error(`These wait for each other: ${rows.map(next).filter(Boolean).map((one) => `"${one.en}" needs "${missing(one).map((other) => other.en).join(", ")}"`).join("; ")}`);
    const share = (row) => row.filter((one) => known.has(one)).length / row.length;
    take(next(open.reduce((a, b) => (share(b) < share(a) ? b : a))));
  }
  for (const one of all.filter((other) => !known.has(other))) {
    if (missing(one).length) throw new Error(`"${one.en}" needs "${missing(one).map((other) => other.en).join(", ")}", which comes later`);
    take(one);
  }
  return way;
}
