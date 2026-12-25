// The lesson on the H-bridge: its words in both languages, and the motor that all three designs drive.
//
//        6 V ───┬────────┬───
//              S1       S2
//               ├─ motor ┤
//              S3       S4
//        0 V ───┴────────┴───

export const BATTERY = 6; // V, four AA cells
export const MOTOR_OHMS = 4; // assumed, usual for a small yellow gear motor
export const SHORT_OHMS = 0.8; // assumed: 0.6 in the cells, 0.1 in each switch
export const STALL = BATTERY / MOTOR_OHMS; // 1.5 A
export const SHORT = BATTERY / SHORT_OHMS; // 7.5 A
const FREE_SPEED = 200; // rpm of the wheel at 6 V
const FREE_CURRENT = 0.15; // A, only against friction
const VOLTS_PER_RPM = (BATTERY - FREE_CURRENT * MOTOR_OHMS) / FREE_SPEED;
const INERTIA = (0.35 * VOLTS_PER_RPM) / MOTOR_OHMS; // A·s/rpm, so that the wheel follows within 0.35 s

/** What four switches do together: S1 and S2 lead to plus, S3 and S4 to minus; S1 and S3 are on the motor's left. */
export function stateOf([s1, s2, s3, s4]) {
  if ((s1 && s3) || (s2 && s4)) return "short";
  if (s1 && s4) return "forward";
  if (s2 && s3) return "back";
  if ((s1 && s2) || (s3 && s4)) return "brake";
  return "coast";
}

export const SWITCHES = { forward: [1, 0, 0, 1], back: [0, 1, 1, 0], brake: [0, 0, 1, 1], coast: [0, 0, 0, 0], short: [1, 0, 1, 0] };

/** A small gear motor with a wheel. `current` counts from left to right. */
export class Motor {
  speed = 0; // rpm
  current = 0; // A
  angle = 0; // rad
  volts = BATTERY;

  step(state, seconds, held = false) {
    for (let left = Math.min(seconds, 0.1); left > 0; left -= 0.004) {
      const dt = Math.min(left, 0.004);
      const across = { forward: this.volts, back: -this.volts, brake: 0 }[state];
      this.current = across === undefined ? 0 : (across - VOLTS_PER_RPM * this.speed) / MOTOR_OHMS;
      if (held) this.speed = 0;
      else {
        const push = this.current * dt;
        const drag = FREE_CURRENT * dt;
        const moved = this.speed * INERTIA + push;
        this.speed = (Math.abs(moved) <= drag ? 0 : moved - Math.sign(moved) * drag) / INERTIA;
      }
      this.angle += (this.speed / 60) * 2 * Math.PI * dt;
    }
  }
}

/** A line through points that something can travel along: `at(0.5)` is its middle. */
export function route(points) {
  const parts = points.slice(1).map((to, i) => ({ from: points[i], to, long: Math.hypot(to[0] - points[i][0], to[1] - points[i][1]) }));
  const long = parts.reduce((sum, part) => sum + part.long, 0);
  return {
    long,
    at(share) {
      let left = (((share % 1) + 1) % 1) * long;
      for (const { from, to, long: size } of parts) {
        if (left <= size) return [from[0] + ((to[0] - from[0]) * left) / size, from[1] + ((to[1] - from[1]) * left) / size];
        left -= size;
      }
      return points.at(-1);
    },
  };
}

export const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The language of the address (?en) or of the last visit. */
export const language = () => {
  const asked = new URLSearchParams(location.search);
  return asked.has("en") ? "en" : asked.has("bn") ? "bn" : (localStorage.getItem("language") ?? "bn");
};
export const speak = (to) => localStorage.setItem("language", to);

export const ORDER = ["question", "guess", "see", "move", "compute", "build", "measure", "viva"];
export const STATES = ["forward", "back", "brake", "coast", "short"];

export const WORDS = {
  bn: {
    course: "Robotics শেখা",
    basics: "Electronics basics",
    part: "Motor আর power",
    lesson: "Lesson 19",
    of: "26টার মধ্যে",
    title: "H-bridge",
    promise: "Battery না উল্টে motor উল্টো ঘোরানো",
    next: "এরপর",
    before: "আগে",
    other: "English",
    names: { question: "প্রশ্ন", guess: "অনুমান", see: "দেখো", move: "নাড়াও", compute: "হিসাব", build: "বানাও", measure: "মাপো", viva: "Viva" },
    question: "Robot দেয়ালের সামনে এসে থেমেছে। এবার পেছনে যেতে হবে। কিন্তু battery উল্টে লাগানোর কেউ নেই। তাহলে motor উল্টো ঘুরবে কীভাবে?",
    guess: "Motor উল্টো ঘোরাতে কী বদলাতে হবে?",
    options: ["Voltage কমাতে হবে", "Current-এর দিক উল্টাতে হবে", "অন্য motor লাগাতে হবে"],
    replies: [
      "না। Voltage কমালে motor শুধু আস্তে ঘোরে, দিক বদলায় না।",
      "ঠিক। Current উল্টো দিকে গেলে motor-ও উল্টো ঘোরে।",
      "না। একই motor দুই দিকেই ঘোরে। বদলায় শুধু current-এর দিক।",
    ],
    see: "Motor-এর দুই পাশে দুটো করে switch, দেখতে H অক্ষরের মতো।",
    seeForward: "S1 আর S4 চালু: current বাঁ থেকে ডানে যায়, robot সামনে।",
    seeBack: "S2 আর S3 চালু: current ডান থেকে বাঁয়ে যায়, robot পেছনে।",
    move: "এবার চারটা switch তোমার হাতে। পাঁচটা অবস্থা খুঁজে বের করো।",
    states: { forward: "সামনে", back: "পেছনে", brake: "Brake", coast: "গড়িয়ে থামা", short: "Short" },
    notes: {
      forward: "S1 আর S4 চালু। Current বাঁ থেকে ডানে।",
      back: "S2 আর S3 চালু। Current ডান থেকে বাঁয়ে।",
      brake: "Motor-এর দুই মাথা একসাথে জোড়া। নিজের তৈরি current-ই তাকে থামায়।",
      coast: "Current-এর পুরো পথ নেই। Motor গড়িয়ে গড়িয়ে থামে।",
      short: "একই পাশের দুটো switch চালু। Current motor-এ না গিয়ে সোজা battery-তে ফেরে: 6 V ÷ 0.8 Ω = 7.5 A।",
    },
    found: "পাওয়া গেছে",
    compute: "চাকা আটকে গেলে motor ঘোরে না। তখন তার 4 Ω resistance-ই শুধু current আটকায়। Battery 6 V হলে current কত?",
    check: "মেলাও",
    computeRight: "ঠিক, 1.5 A। খালি ঘুরলে লাগে 0.15 A, আটকে গেলে তার 10 গুণ।",
    computeWrong: "মিললো না। V = I·R থেকে I = V ÷ R। 6-কে 4 দিয়ে ভাগ করো।",
    computeEmpty: "আগে একটা সংখ্যা লেখো।",
    build: "1.5 A এই motor-এর সবচেয়ে খারাপ মুহূর্ত। যে driver বাছবে, তার peak current এর চেয়ে বেশি হতে হবে। AI-কে এই সংখ্যাটা দিয়েই বলো:",
    prompt: "6 V gear motor, stall current 1.5 A, দুই দিকে ঘুরবে। এমন তিনটা motor driver দাও, প্রতিটার peak current datasheet থেকে।",
    copy: "Copy করো",
    copied: "Copy হয়েছে",
    measure: "আসল motor-এ মেপে দেখো। Supply 6 V, current limit 2 A। চাকা এক সেকেন্ড আটকাও আর ammeter পড়ো।",
    columns: ["অনুমান", "হিসাব", "মাপ"],
    viva: "না দেখে, মুখে উত্তর দাও। তারপর মিলিয়ে নাও।",
    questions: [
      ["Brake আর গড়িয়ে থামার তফাত কী?", "Brake-এ motor-এর দুই মাথা জোড়া, তাই নিজের current তাকে দ্রুত থামায়। গড়িয়ে থামায় সব খোলা, থামায় শুধু friction।"],
      ["S1 আর S3 একসাথে চালু হলে কী হয়?", "Battery-র plus আর minus সোজা জোড়া লাগে, মানে short। তাই driver একটা বন্ধ করে একটু থামে, তারপর অন্যটা চালু করে (dead time)।"],
      ["দিক না বদলে গতি কমাবে কীভাবে?", "একটা switch খুব দ্রুত চালু আর বন্ধ করে, মানে PWM। Motor তখন গড় voltage-টা পায়।"],
    ],
    answer: "উত্তর দেখো",
    done: "Lesson শেষ",
  },
  en: {
    course: "Learn robotics",
    basics: "Electronics basics",
    part: "Motors and power",
    lesson: "Lesson 19",
    of: "of 26",
    title: "H-bridge",
    promise: "Turn a motor round without turning the battery",
    next: "Next",
    before: "Back",
    other: "বাংলা",
    names: { question: "Question", guess: "Guess", see: "See", move: "Move", compute: "Compute", build: "Build", measure: "Measure", viva: "Interview" },
    question: "The robot has stopped in front of a wall and has to go back. Nobody is there to turn its battery round. So how does the motor turn the other way?",
    guess: "What has to change for the motor to turn the other way?",
    options: ["The voltage must go down", "The current must change direction", "It needs another motor"],
    replies: [
      "No. With less voltage the motor only turns more slowly, still the same way.",
      "Right. When the current goes the other way, so does the motor.",
      "No. The same motor turns both ways. Only the direction of the current changes.",
    ],
    see: "Two switches on each side of the motor, in the shape of the letter H.",
    seeForward: "S1 and S4 on: the current goes from left to right, and the robot forward.",
    seeBack: "S2 and S3 on: the current goes from right to left, and the robot back.",
    move: "Now the four switches are yours. Find all five states.",
    states: { forward: "Forward", back: "Back", brake: "Brake", coast: "Roll out", short: "Short" },
    notes: {
      forward: "S1 and S4 are on. The current goes from left to right.",
      back: "S2 and S3 are on. The current goes from right to left.",
      brake: "Both ends of the motor are joined. The current that it makes itself stops it.",
      coast: "There is no complete way for the current. The motor rolls to a stop.",
      short: "Both switches on one side are on. The current skips the motor and runs straight back to the battery: 6 V ÷ 0.8 Ω = 7.5 A.",
    },
    found: "found",
    compute: "When the wheel is blocked, the motor does not turn. Then only its 4 Ω of resistance hold the current back. How much current flows from a 6 V battery?",
    check: "Check",
    computeRight: "Right, 1.5 A. Turning freely it takes 0.15 A, and blocked 10 times as much.",
    computeWrong: "Not quite. From V = I·R comes I = V ÷ R. Divide 6 by 4.",
    computeEmpty: "Write a number first.",
    build: "1.5 A is this motor's worst moment. The driver that you choose must have a higher peak current. Give your AI this very number:",
    prompt: "6 V gear motor, stall current 1.5 A, turns both ways. Give me three motor drivers, each with its peak current from the datasheet.",
    copy: "Copy",
    copied: "Copied",
    measure: "Measure it on a real motor. Supply 6 V, current limit 2 A. Hold the wheel for a second and read the ammeter.",
    columns: ["Guess", "Sum", "Measured"],
    viva: "Answer aloud without looking. Then compare.",
    questions: [
      ["How do braking and rolling out differ?", "In a brake both ends of the motor are joined, so its own current stops it fast. Rolling out, all is open and only friction stops it."],
      ["What happens when S1 and S3 are on together?", "Plus and minus of the battery are joined directly: a short. So a driver switches one off, waits a moment, and only then switches the other on (dead time)."],
      ["How do you slow it down without changing direction?", "Switch one of them on and off very fast, which is PWM. The motor then gets the mean voltage."],
    ],
    answer: "Show the answer",
    done: "Lesson finished",
  },
};
