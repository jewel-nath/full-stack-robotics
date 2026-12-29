// The schematic of the course's first board, motor-switch.js, where each part has its value and its reason. schematic.test.js proves that both have the same nets.
// The current's way is from the battery at the left to the motor at the right, + is above, ground below.

export const MOTOR_SCHEMATIC = {
  parts: [
    { name: "J1", kind: "J", at: [50, 130], say: [-14, -50] }, { name: "J3", kind: "J", at: [50, 280], flip: true, say: [-14, -50] }, { name: "J2", kind: "J", at: [764, 180], turn: 180, say: [-14, -50] },
    { name: "C1", kind: "C", at: [210, 120], value: "10 µF", say: [32, -6] }, { name: "R1", kind: "R", at: [330, 260], turn: 270, value: "100 Ω", say: [0, -20, "middle"], below: 60 },
    { name: "R2", kind: "R", at: [430, 310], value: "10 kΩ", say: [30, 14], below: 34 }, { name: "Q1", kind: "Q", at: [510, 240], value: "AO3400A", say: [24, 8] },
    { name: "D1", kind: "D", at: [550, 125], say: [26, 8] }, { name: "R3", kind: "R", at: [640, 90], value: "1 kΩ", say: [20, -8] }, { name: "D2", kind: "LED", at: [640, 170], flip: true, say: [26, 12] },
  ],
  wires: [
    [[80, 110], [120, 110], [120, 50], [724, 50], [724, 160], [734, 160]], [[80, 150], [120, 150], [120, 170]], // V+, from the battery to the motor, and the battery's −
    [[210, 50], [210, 90]], [[210, 150], [210, 170]],
    [[80, 260], [300, 260]], [[80, 300], [120, 300], [120, 310]], // the plug
    [[360, 260], [470, 260]], [[430, 260], [430, 280]], // the gate
    [[550, 50], [550, 95]], [[550, 155], [550, 200]], [[640, 50], [640, 60]], [[640, 120], [640, 140]],
    [[510, 200], [734, 200]], // the motor's −
  ],
  dots: [[210, 50], [550, 50], [640, 50], [300, 50], [430, 260], [550, 200], [640, 200]],
  labels: [
    { name: "V+", kind: "up", at: [300, 50] }, ...[[120, 170], [210, 170], [120, 310], [430, 340], [510, 280]].map((at) => ({ name: "GND", kind: "ground", at })),
    { name: "SIGNAL", kind: "net", at: [200, 260] }, { name: "GATE", kind: "net", at: [430, 260], say: [-18, -14] }, { name: "MOTOR-", kind: "net", at: [600, 200], say: [76, 31] }, { name: "LED", kind: "net", at: [640, 130], say: [20, 15, "start"] },
  ],
};
export const SIZE = [800, 372];
