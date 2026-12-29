// The phone as the sensor, in Build. All of it is in this file, and the lesson is whole without it. To take it out, delete this file and phone.test.js, and in
// words.js and lesson.js the line that imports from here, with withPhone( ) round the words and hearing( ) round the lesson.
//
// It listens only after a press, and only while its screen is open. What it reads stays in the variables below: nothing is sent, and nothing is stored.

import { put, svg } from "../drawing/draw.js";
import { said, turned } from "./scenes.js";

const PATIENCE = 2; // s without a reading: then there is no sensor
const CALM = 0.3; // s, so that the number does not tremble

const length = (v) => Math.hypot(...v);
/** The angle between two pushes, °. It is the same whichever way round a browser counts its three axes. */
export function between([a, b, c], [x, y, z]) {
  return (Math.atan2(length([b * z - c * y, c * x - a * z, a * y - b * x]), a * x + b * y + c * z) * 180) / Math.PI;
}

export class Phone {
  mode = "idle"; // or "stopped", "asks", "refused", "none", "hears"
  feels = null; // the push along its three axes, m/s²
  flat = null; // the same as it lay on the table

  /** `host` is the window, and `changed` is called when there is something new to show. */
  constructor(changed, host = globalThis) {
    Object.assign(this, { changed, host });
  }

  act(name) {
    if (name === "listen") this.start();
    else if (name === "halt") this.end("stopped");
    else if (name === "level") this.level();
    else return false;
    return true;
  }
  /** Whether a word of this screen is on, or undefined for a word that is none of its own. */
  isOn = (name) => ({ listen: ["asks", "hears"].includes(this.mode), halt: false, level: this.flat !== null })[name];

  async start() {
    const { DeviceMotionEvent: sensor } = this.host;
    if (this.mode === "hears" || this.mode === "asks") return;
    Object.assign(this, { mode: "asks", allowed: false, waited: 0, feels: null, flat: null, early: false });
    const mine = (this.round = {});
    try {
      const answer = sensor?.requestPermission ? await sensor.requestPermission() : "granted"; // an iPhone asks its owner
      if (this.round !== mine) return; // stopped in the meantime
      if (answer !== "granted") this.end("refused");
      else {
        this.allowed = true;
        this.host.addEventListener("devicemotion", this.hear);
      }
    } catch {
      if (this.round === mine) this.end("refused");
    }
    this.changed();
  }
  hear = ({ accelerationIncludingGravity: push, interval }) => {
    if (!push || push.x === null || push.x === undefined) return; // a computer sends an empty one
    const now = [push.x, push.y, push.z];
    const step = interval > 1 ? interval / 1000 : interval || 1 / 60; // ms, but s in some browsers
    this.feels = this.feels?.map((one, n) => one + (now[n] - one) * Math.min(1, step / CALM)) ?? now;
    if (this.mode === "hears") return;
    this.mode = "hears";
    this.changed();
  };
  level() {
    this.early = !this.feels;
    this.flat = this.feels && [...this.feels];
  }
  stop = () => this.end("idle");
  end(mode) {
    this.host.removeEventListener("devicemotion", this.hear);
    Object.assign(this, { mode, round: null, feels: null, flat: null, early: false });
  }
  /** The lesson's clock. */
  move(seconds) {
    if (this.mode !== "asks" || !this.allowed || (this.waited += seconds) < PATIENCE) return; // its owner may still be reading the question
    this.end("none");
    this.changed();
  }

  get angle() {
    return this.feels && this.flat ? between(this.flat, this.feels) : null;
  }
  /** What the text says of it: a name in `names` below. */
  get status() {
    if (this.early) return "early";
    return this.mode === "hears" && this.flat ? "measures" : this.mode;
  }
}

/** The phone on its edge on the table, leaning as far as it says, with the number over it. */
const scene = (phone) => (names) => {
  const [Y, words] = [470, said("readout")];
  const edge = svg("g", {}, svg("rect", { class: "phone-case", x: -170, y: -26, width: 340, height: 26, rx: 10 }), svg("path", { class: "phone-glass", d: "M-156 -26H156" }));
  return {
    node: [svg("rect", { class: "table-top", x: 100, y: Y, width: 600, height: 12 }), edge, words],
    update() {
      const { angle } = phone;
      turned(edge, 400, Y - 168 * Math.sin((Math.min(90, angle ?? 0) * Math.PI) / 180) - (angle ? 4 : 0), angle ?? 0);
      put(words, 400, 180, angle === null ? "–" : `${angle.toFixed(1)}°`);
    },
  };
};

/** The lesson with a phone that it can hear. */
export const hearing = (Lesson) => class extends Lesson {
  constructor(page) {
    super(page);
    this.phone = new Phone(() => page.refresh());
    this.scenes.scenes.phone = scene(this.phone);
  }
  open(key) {
    this.phone.stop(); // it listens only while its own screen is open
    super.open(key);
  }
  move(seconds) {
    this.phone.move(seconds);
    super.move(seconds);
  }
  act(name) {
    if (name === "phone") this.now.way = "phone";
    else if (!this.phone.act(name)) super.act(name);
  }
  isOn(name) {
    return name === "phone" ? this.now.way === "phone" : (this.phone.isOn(name) ?? super.isOn(name));
  }
  get numbers() {
    return { ...super.numbers, status: this.page.words.names.phone[this.phone.status] };
  }
};

/** The words of the lesson with those of the phone among them: its way of measuring, its thing to lay ready, and its screen behind that of the ramp. */
export function withPhone(words) {
  for (const [tongue, { names, kit, build }] of Object.entries(words)) {
    const own = PHONE[tongue];
    names.phone = own.names;
    kit.phone = own.kit;
    build[0].lines.splice(1, 0, own.way);
    build.splice(build.findIndex((one) => one.step === "ramp") + 1, 0, own.screen);
  }
  return words;
}

const PHONE = {
  bn: {
    kit: ["Phone", "নিজেই একটা sensor"],
    way: "[phone:Phone]: তোমার phone-এর ভেতরেই একটা IMU আছে, আর এই page সেটা পড়তে পারে।",
    names: { idle: "এখন কিছুই পড়া হচ্ছে না।", stopped: "থেমেছে। কিছুই আর পড়া হচ্ছে না।", asks: "Sensor-এর অপেক্ষায়…", refused: "Phone “না” বলেছে, বা কাউকে জিজ্ঞেস করতে দেয়নি। সমস্যা নেই: “আগে শূন্য” screen-এ একটা হিসাব করা উদাহরণ আছে।", none: "এখানে কোনো motion sensor উত্তর দেয় না। Computer-এ সাধারণত থাকেই না। “আগে শূন্য” screen-এ একটা হিসাব করা উদাহরণ আছে।", hears: "পড়া হচ্ছে। Phone সমান রেখে “এটা সমান” চাপো।", measures: "সমান থেকে কতটা হেলে আছে, সেটাই ছবির সংখ্যা।", early: "আগে “পড়া শুরু” চাপো, phone থেকে সংখ্যা এলে তারপর এটা।" },
    screen: {
      step: "phone",
      name: "Phone দিয়ে মাপা",
      title: "Phone দিয়ে: ঢালটা মাপো",
      lines: [
        "শুরু চাপলে এই page তোমার phone-এর accelerometer পড়ে: তিন দিকে কতটা ঠেলা। সংখ্যাগুলো এই page-এই থাকে, কোথাও পাঠানো হয় না, আর page বন্ধ করলেই নেই।",
        "[listen:পড়া শুরু] [level:এটা সমান] [halt:থামো]",
        "{status}",
      ],
      ticks: [
        "এই page phone-এ খোলো, আর “পড়া শুরু” চাপো। iPhone আগে অনুমতি চায়।",
        "Phone table-এ চিত করে রাখো। “এটা সমান” চাপো: এখান থেকে angle গোনা হয়।",
        "এবার ঢালের ওপর শুইয়ে, লম্বা দিকটা ঢাল বরাবর, 3 second স্থির ধরে রাখো।",
        "Phone-টা আবার table-এ রাখো, হাত না ছেড়ে দ্রুত একটু ঠেলো: সমান থেকেও সংখ্যা লাফায়।",
      ],
      after: ["স্কেল বলেছিল {slope}°। 3°-র মধ্যে মেলানোর চেষ্টা করো।"],
      aside: ["এভাবে drift দেখা যায় না?", "না। Android আগেই gyro-র offset সরিয়ে দেয়, আর browser gyro-র সংখ্যা 0.1°/s-এ গোল করে। 0.05°/s-এর কম সবই তাই 0 দেখায়, যদিও এক minute-এ সেটা 3° পর্যন্ত। Drift আসবে পরের screen-গুলোতে।"],
    },
  },
  en: {
    kit: ["Phone", "a sensor by itself"],
    way: "[phone:Phone]: there is an IMU inside your phone, and this page can read it.",
    names: { idle: "Nothing is being read now.", stopped: "Stopped. Nothing is being read any more.", asks: "Waiting for the sensor…", refused: "The phone said no, or did not let anybody ask. No harm done: the screen “First the zero” has a computed example.", none: "No motion sensor answers here. A computer usually has none. The screen “First the zero” has a computed example.", hears: "It is reading. Keep the phone level and press “This is level”.", measures: "The number in the picture is how far it leans from level.", early: "Press “Start reading” first, and this one when numbers come from the phone." },
    screen: {
      step: "phone",
      name: "With a phone",
      title: "With a phone: measure the ramp",
      lines: [
        "When you press start, this page reads your phone's accelerometer: how hard it is pushed, in three directions. The numbers stay in this page, are sent nowhere, and are gone when you close it.",
        "[listen:Start reading] [level:This is level] [halt:Stop]",
        "{status}",
      ],
      ticks: [
        "Open this page on the phone and press “Start reading”. An iPhone asks you first.",
        "Lay the phone on the table, screen up. Press “This is level”: from here the angle is counted.",
        "Hold it on the ramp for 3 seconds, its long side uphill.",
        "Back on the table, push it quickly along, by a hand's length: the number jumps, although it is level.",
      ],
      after: ["The ruler said {slope}°. Try to come within 3°."],
      aside: ["Can one see drift this way?", "No. Android takes the gyro's offset away beforehand, and a browser rounds the gyro's numbers to 0.1°/s. So anything below 0.05°/s shows as 0, although that is up to 3° in a minute. Drift comes on the next screens."],
    },
  },
};
