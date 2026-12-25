// Every word of this lesson, in both languages. The two say the same: whoever changes one changes the other.
//
//   [fast:quickly]      words that can be pressed: they do something in the picture
//   {amps}              a number that the picture gives back
//
// `right` names the reply that is right. `aside` is folded: a question that some will ask, and its answer.

const WIKI = "https://jewel-nath.github.io/robotics-wiki/wiki";
const MOTORS = `${WIKI}/components/motors/dc-gear-motor.html`;
const SIZING = `${WIKI}/concepts/size-a-drive-motor.html`;
const RESTARTS = `${WIKI}/guides/find-a-fault.html#the-computer-or-board-restarts-when-the-motors-move`;
const METER = `${WIKI}/lab-tools/measuring/multimeter.html#using-it`;
const ADAFRUIT = "https://www.adafruit.com/product/3777";
const MIT = "https://web.mit.edu/drela/Public/web/qprop/motor1_theory.pdf";
const POLOLU = "https://www.pololu.com/product";

export const WORDS = {
  bn: {
    title: "DC motor",
    stuck: "এবার চাকা থেমেই গেছে।", tooMuch: "এখন সে এই ভার আর তুলতে পারছে না।",
    speed: "speed", current: "current", own: "back-EMF", heat: "তাপ", pull: "টান", load: "ভার", drag: "টেনে ঘোরাও", turns: "{n} পাক", time: "সময়",
    yours: "তোমার motor", typical: "Adafruit-এর মাপা motor-টা",
    kit: { motor: "Gear motor", battery: "Battery, 6 V", board: "Breadboard", meter: "Multimeter", scale: "রান্নাঘরের scale", stick: "Ice-cream-এর কাঠি", tape: "Tape", phone: "Phone" },
    learn: [
      {
        name: "ঢালে উঠলে",
        title: "কেউ বলেনি, তবু motor বেশি current নেয় কেন?",
        lines: ["সমান মেঝেতে ছুটছে 1 kg-এর ছোট একটা robot। এবার মেঝেটা একটু একটু করে ঢালু করো।"],
        sliders: { slope: "ঢাল" },
        after: [
          "ঢাল যত বাড়ে, robot তত ধীর হয়, অথচ motor নেয় আরও বেশি current। {stuck}",
          "Battery-র voltage কিন্তু একই আছে, motor-এর ভেতরে কোনো computer-ও নেই। তাহলে সে বুঝলো কীভাবে যে এখন বেশি জোর লাগবে?",
        ],
      },
      {
        name: "হাতে ঘোরালে",
        title: "চাকা ঘোরালে motor নিজেই voltage বানায়",
        lines: [
          "এখানে battery নেই, আছে শুধু একটা meter। ছবিতে চাকাটা টেনে ঘোরাও, নয়তো চাপো [slow:আস্তে], [fast:জোরে] বা [other:উল্টো দিকে]।",
          "চাকার সাথে motor-এর ভেতরের <a href=\"../h-bridge/index.html?bn#learn-1\">coil</a>-ও ঘোরে, দুটো magnet-এর মাঝখানে। তাতেই তারে voltage তৈরি হয়। দ্বিগুণ জোরে ঘোরালে voltage-ও দ্বিগুণ।",
          "Generator-ও ঠিক এটাই করে। Motor আর generator আসলে একই জিনিস।",
        ],
      },
      {
        name: "দুটো voltage",
        title: "দুটো voltage মুখোমুখি",
        lines: [
          "Battery দিয়ে চালালেও motor ঘুরতে ঘুরতে নিজের voltage বানায়, আর সেটা ঠেলে battery-র উল্টো দিকে। এর নাম back-EMF।",
          "ছবিতে দুটো পাশাপাশি দাঁড়িয়ে আছে। Battery যতটুকু বেশি উঁচু, শুধু সেটুকুই তারের 4 Ω দিয়ে current ঠেলে।",
        ],
        formula: "(6 − {own}) ÷ 4 = {amps} A",
        sliders: { rpm: "চাকার speed" },
        after: ["চাকা ধীর করলে back-EMF কমে, তাই current বাড়ে। [block:আটকে দিলে] back-EMF থাকেই না, পুরো 6 V-ই current ঠেলে।"],
      },
      {
        name: "ভার ঝোলালে",
        title: "ভার বাড়লে motor নিজেই জোর বাড়ায়",
        lines: [
          "চাকার জায়গায় এখন একটা spool, সুতা গুটিয়ে ভার তোলে। ঝোলাও [g0:কিছু না], [g100:100 g], [g200:200 g], [g300:300 g], [g400:400 g]।",
          "ভার আগে spool-টাকে ধীর করে। তাতে back-EMF কমে, current বাড়ে, আর current-এর সাথে বাড়ে motor-এর টান।",
          "টান ভারের সমান হলেই speed আর কমে না। তাই কাউকে কিছু বলে দিতে হয় না, motor নিজেই মিলিয়ে নেয়।",
        ],
      },
      {
        name: "এক রেখায়",
        title: "পুরো motor একটা রেখায়",
        lines: ["প্রতি 100 g-এ speed কমে সমান সমান, তাই রেখাটা সোজা। Data sheet-এ লেখা থাকে শুধু দুই মাথা: ভার ছাড়া speed, মানে no-load speed, আর যে জোরে সে আটকে যায়, মানে stall torque।"],
        sliders: { load: "ভার", volts: "Battery" },
        after: [
          "এবার battery কমাও। Speed-এর রেখা নেমে যায়, কিন্তু current-এর রেখা নড়ে না। {tooMuch}",
          "<b>Speed ঠিক করে voltage, current ঠিক করে ভার।</b>",
        ],
        aside: ["Drone-এর motor-এ 1000 KV লেখা থাকে কেন?", "KV মানে ভার ছাড়া প্রতি volt-এ কত rpm। 1000 KV-র motor 10 V-এ ঘোরে প্রায় 10,000 rpm। ওখানেও speed ঠিক করে voltage।"],
      },
      {
        name: "কোথায় চালাবে",
        title: "Power সবচেয়ে বেশি মাঝখানে, তবু ওখানে থেকো না",
        lines: ["রেখার নিচের ঘরটা উঁচুতে speed, চওড়ায় ভার। ওর ক্ষেত্রফলই ভার তোলার power।"],
        sliders: { load: "ভার" },
        after: [
          "ঘরটা সবচেয়ে বড় [half:stall-এর অর্ধেকে]। কিন্তু motor-এর তারে তখন 2.8 W তাপ, অতটা সে বেশিক্ষণ সইতে পারে না।",
          "[quarter:চার ভাগের এক ভাগে] power থাকে তার চার ভাগের তিন ভাগ, অথচ তাপ নেমে আসে তিন ভাগের এক ভাগে। রোজকার কাজে ভার এর মধ্যেই রাখো।",
        ],
      },
    ],
    practice: [
      {
        name: "কখন সবচেয়ে বেশি",
        ask: "Motor কখন সবচেয়ে বেশি current নেয়?",
        how: "Robot দাঁড়িয়ে ছিল। চালু হলো, পুরো speed-এ ছুটলো, তারপর switch বন্ধ হতে গড়িয়ে থামলো।",
        options: ["চালু হওয়ার মুহূর্তে", "পুরো speed-এ", "গড়িয়ে থামার সময়"],
        right: 0,
        replies: [
          "ঠিক। চাকা তখনো থেমে, back-EMF নেই, তাই এক মুহূর্ত পুরো 1.5 A। Motor চললেই ESP32 restart নেয়? অনেক সময় কারণ এটাই: ওই টানে battery-র voltage হঠাৎ নেমে যায়।",
          "দেখো, তখন বরং কম। পুরো speed-এ back-EMF বড়, তাই current ঠেলার জন্য বাকি থাকে সামান্যই।",
          "Switch বন্ধ, তাই current-এর পথই নেই।",
        ],
      },
      {
        name: "অর্ধেক battery",
        ask: "একই ভারে battery অর্ধেক করলে current কত হবে?",
        how: "Motor 100 g তুলছে। এবার চারটার বদলে দুটো cell: 6 V থেকে 3 V।",
        options: ["অর্ধেক", "প্রায় একই", "দ্বিগুণ"],
        right: 1,
        replies: [
          "দেখো, current প্রায় একই আছে। একই ভার ধরতে একই টান লাগে, তাই একই current। কমেছে শুধু speed।",
          "ঠিক। ভার একই, তাই current-ও একই। কমেছে শুধু speed, 188 থেকে 48 rpm।",
          "Current বাড়ে ভার বাড়লে। এখানে ভার একই আছে, কমেছে শুধু speed।",
        ],
      },
      {
        name: "কত current",
        ask: "Motor এখন কত current নিচ্ছে?",
        how: "এটা বড় একটা motor: battery 12 V, তারের resistance 2 Ω। এই speed-এ ওর back-EMF 7 V।",
        unit: "A",
        replies: {
          right: "ঠিক, (12 − 7) ÷ 2 = 2.5 A। চাকা আটকে গেলে হতো 12 ÷ 2 = 6 A, তাই driver বাছতে হয় ওই 6 A দেখে।",
          blocked: "6 A হতো চাকা আটকে গেলে। এখন চাকা ঘুরছে, তাই আগে back-EMF বাদ দাও।",
          volts: "5 V হলো যা বাকি থাকে। এবার 2 Ω দিয়ে ভাগ করো।",
          back: "এটা 7 ÷ 2। Current ঠেলে back-EMF না, battery-র বাকিটুকু: 12 − 7।",
          added: "যোগ হয়ে গেছে। Back-EMF ঠেলে উল্টো দিকে, তাই বিয়োগ করো।",
          times: "গুণ হয়ে গেছে। Volt-কে ohm দিয়ে ভাগ করলে ampere।",
          wrong: "মিললো না। আগে 12 − 7, তারপর 2 দিয়ে ভাগ।",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "Motor বাছো",
        ask: "এই robot-এর জন্য কোন motor?",
        how: "প্রতিটা চাকায় লাগবে 3 kg·cm, আর ঘুরতে হবে অন্তত 200 rpm-এ। ছবিতে সেটা গোল দাগ। Data sheet থেকে তিনটা motor-এর দুই মাথা:",
        options: ["A: 330 rpm, 1.3 kg·cm", "B: 330 rpm, 14 kg·cm", "C: 150 rpm, 27 kg·cm"],
        right: 1,
        replies: [
          "A আটকে যাবে। ওর stall torque-ই 1.3 kg·cm, আর লাগবে 3।",
          "ঠিক। দাগটা B-র রেখার নিচে, তাই সে পারবে, আর ভারও ওর stall-এর চার ভাগের এক ভাগের কম।",
          "C-র জোর অনেক, কিন্তু সে ধীর। ভার ছাড়াই 150 rpm-এর বেশি ঘোরে না।",
        ],
      },
    ],
    build: [
      {
        name: "যা লাগবে",
        title: "নিজের motor-এর রেখা আঁকো",
        lines: [
          "একটা হলুদ gear motor, চারটা AA battery, breadboard, multimeter আর phone। সাথে রান্নাঘরের scale, একটা ice-cream-এর কাঠি আর tape।",
          "সোজা রেখার দুই মাথা জানলেই পুরোটা জানা যায়। তাই মাপবে দুটো জিনিস: ভার ছাড়া speed, আর আটকে গেলে জোর।",
        ],
        warning: "চুল, জামার হাতা আর আঙুল ঘুরন্ত চাকা থেকে দূরে রাখো।",
      },
      {
        name: "হাতে ঘোরাও",
        title: "আগে দেখো: battery ছাড়াই voltage",
        lines: [
          `<a href="${METER}">Meter</a>-এর dial দাও DC V-তে। Probe দুটো ছোঁয়াও motor-এর দুই তারে, battery লাগবে না।`,
          "চাকাটা হাতে আস্তে ঘোরাও, এক second-এ এক পাক। উল্টো দিকে ঘোরালে minus দেখাবে।",
        ],
        ask: "ঘোরার সময় meter কত দেখায়?",
        unit: "V",
        replies: {
          right: "এটাই তোমার motor-এর back-EMF। এক second-এ এক পাক মানে 60 rpm, আমাদের হিসাবে তখন 1.3 V।",
          low: "একটু কম। আরও জোরে ঘোরাও, আর চোখ রাখো meter-এ।",
          none: "সংখ্যাটা পড়তে হবে চাকা ঘোরার সময়, থামলেই আবার 0। Dial আর probe-ও একবার দেখে নাও।",
          high: "এত বেশি হলে হয় অনেক জোরে ঘুরিয়েছো, নয়তো battery লাগানো আছে।",
          milli: "এটা মনে হয় mV। 1000 দিয়ে ভাগ করলে V হয়।",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "ভার ছাড়া speed",
        title: "প্রথম মাথা: ভার ছাড়া speed",
        lines: [
          "চাকায় এক টুকরো tape লাগাও, পাক গুনতে সুবিধা হবে। Motor-এর দুই তার + আর − rail-এ দাও, সবশেষে battery।",
          "Phone-এ slow motion video করো। তারপর ধীরে চালিয়ে গোনো, আসল 5 second-এ চাকা কত পাক ঘোরে।",
        ],
        ask: "5 second-এ কত পাক?",
        unit: "পাক",
        replies: {
          right: "ঠিক আছে। 12 দিয়ে গুণ করলে এক minute-এর পাক, মানে rpm। এটা রেখার প্রথম মাথা।",
          low: "কম লাগছে। গুনতে হবে আসল 5 second-এর পাক, slow video-র 5 second-এর না।",
          high: "এই motor এত জোরে ঘোরে না। সময়টা কি 5 second-এর বেশি ধরেছো?",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "আটকে গেলে জোর",
        title: "অন্য মাথা: আটকে গেলে জোর",
        lines: [
          "Motor-টা বইয়ের ওপর tape দিয়ে শক্ত করে আটকাও, চাকা থাকুক বাইরে। চাকায় tape দিয়ে লাগাও কাঠিটা, যেন axle থেকে 10 cm দূরে scale-এর ওপর ভর দেয়।",
          "Tare চাপো, battery লাগাও, সংখ্যাটা পড়ো, আর তিন second-এর মধ্যে খুলে নাও।",
        ],
        ask: "Scale কত দেখায়?",
        unit: "g",
        replies: {
          right: "ঠিক আছে। এই ভার গুণ 10 cm, সেটাই তোমার motor-এর stall torque: রেখার অন্য মাথা।",
          low: "কম লাগছে। কাঠি ওপরে উঠে গেলে motor-এর তার দুটো অদলবদল করো। Battery পুরোনো হলেও কম হয়।",
          high: "এই motor-এর এত জোর নেই। Battery লাগানোর আগে tare চেপেছিলে তো?",
          empty: "একটা সংখ্যা লেখো।",
        },
        warning: "এর বেশি আটকে থাকলে motor পুড়ে যেতে পারে। মুখ রাখো কাঠি থেকে দূরে।",
      },
      {
        name: "তোমার রেখা",
        title: "এটাই তোমার motor",
        lines: [
          "{whose} ভার ছাড়া ঘোরে {free} rpm, আর আটকে যায় {stall} kg·cm-এ। মাঝখানের যেকোনো ভারে speed কত, সেটা এখন রেখা দেখেই বলা যায়।",
          "রোজকার কাজে রাখো চার ভাগের এক ভাগ, {quarter} kg·cm। তখনো সে ঘুরবে {easy} rpm।",
          `এমন দুটো motor আর 6.5 cm-এর চাকায় robot হতে পারে প্রায় {mass} kg, 5° ঢালেও উঠবে। ভারী robot চাইলে লাগবে <a href="${MOTORS}#three-sizes">বড় motor</a>।`,
        ],
        sources: [
          `250 rpm, 0.16 A আর 1.5 A: <a href="${ADAFRUIT}">Adafruit</a>-এর মাপা, একটা হলুদ motor-এ, 6 V-এ। 3 V-এ তারা পেয়েছে 120 rpm। Stall torque 0.8 kg·cm ওই পাতার তালিকা থেকে, কীভাবে মাপা তা লেখা নেই।`,
          "4 Ω আর back-EMF হিসাব করা: 6 V ÷ 1.5 A = 4 Ω, আর 250 rpm-এ 6 − 0.16 × 4 = 5.36 V।",
          `সোজা রেখার নিয়ম: <a href="${MIT}">MIT-র একটা ছোট লেখা</a>। আসল motor-এর রেখা একটু বাঁকা হয়, কারণ তার গরম হয় আর gear-এ ঘষা লাগে।`,
          `Power অর্ধেকে সবচেয়ে বেশি, আর রোজকার কাজে stall torque-এর 20 থেকে 30%: <a href="${POLOLU}/1117/faqs">Pololu</a>।`,
          `ঢালের robot: 1 kg, দুটো motor, আর মেঝের ঘষা ওর ভারের 3%, ধরে নেওয়া। হিসাবটা <a href="${SIZING}">wiki-র calculator</a>-এর সাথে মেলে। 5° ঢালের robot-ও এভাবেই হিসাব করা।`,
          `Practice-এর তিনটা motor Pololu-র, 12 V-এ: <a href="${POLOLU}/3041">A</a>, <a href="${POLOLU}/4752">B</a>, <a href="${POLOLU}/4754">C</a>। Stall-এর সংখ্যাগুলো তারাও মাপেনি, হিসাব করেছে।`,
          `চালু হওয়ার সময়টুকু এই ছবির হিসাব, আসল robot-এ মাপা না। Motor চললেই board restart নিলে <a href="${RESTARTS}">আর কী দেখবে</a>।`,
        ],
      },
    ],
  },
  en: {
    title: "DC motor",
    stuck: "Now the wheels have stopped.", tooMuch: "Now it can no longer lift this load.",
    speed: "speed", current: "current", own: "back-EMF", heat: "heat", pull: "pull", load: "load", drag: "Drag it round", turns: "{n} turns", time: "time",
    yours: "Your motor", typical: "The motor that Adafruit measured",
    kit: { motor: "Gear motor", battery: "Battery, 6 V", board: "Breadboard", meter: "Multimeter", scale: "Kitchen scale", stick: "Ice cream stick", tape: "Tape", phone: "Phone" },
    learn: [
      {
        name: "Up a slope",
        title: "Nobody tells it to, so why does the motor take more current?",
        lines: ["A small robot of 1 kg is driving along a level floor. Now tilt the floor, little by little."],
        sliders: { slope: "Slope" },
        after: [
          "The steeper it gets, the slower the robot, and yet the motor takes more and more current. {stuck}",
          "The battery's voltage is still the same, and there is no computer in the motor. So how does it know that it has to pull harder now?",
        ],
      },
      {
        name: "Turn it by hand",
        title: "Turn the wheel, and the motor makes a voltage itself",
        lines: [
          "There is no battery here, only a meter. Drag the wheel round in the picture, or press [slow:slowly], [fast:quickly] or [other:the other way].",
          "The <a href=\"../h-bridge/index.html?en#learn-1\">coil</a> inside the motor turns with the wheel, between its two magnets. That is what makes a voltage in the wire. Turn twice as fast, and the voltage doubles.",
          "A generator does just this. A motor and a generator are really the same thing.",
        ],
      },
      {
        name: "Two voltages",
        title: "Two voltages, face to face",
        lines: [
          "A motor on a battery makes its own voltage too, as it turns, and that pushes against the battery. It is called back-EMF.",
          "In the picture the two stand side by side. Only the part by which the battery is higher drives current through the 4 Ω of the wire.",
        ],
        formula: "(6 − {own}) ÷ 4 = {amps} A",
        sliders: { rpm: "Speed of the wheel" },
        after: ["Slow the wheel down: there is less back-EMF, so there is more current. [block:Block it], and there is no back-EMF at all. Then all 6 V drive current."],
      },
      {
        name: "Hang a load on it",
        title: "With more load, the motor pulls harder by itself",
        lines: [
          "In place of the wheel there is now a spool, which winds up a string and lifts a load. Hang on [g0:nothing], [g100:100 g], [g200:200 g], [g300:300 g], [g400:400 g].",
          "First the load slows the spool down. So there is less back-EMF and more current, and the motor's pull grows with its current.",
          "As soon as the pull is as large as the load, it slows down no further. So nobody has to tell the motor anything. It finds the balance by itself.",
        ],
      },
      {
        name: "On one line",
        title: "The whole motor on one line",
        lines: ["Each 100 g takes away the same amount of speed, so the line is straight. A data sheet gives only its two ends: the speed without a load, called the no-load speed, and the torque that stops the motor, called the stall torque."],
        sliders: { load: "Load", volts: "Battery" },
        after: [
          "Now lower the battery. The line of the speed sinks, but the line of the current stays where it is. {tooMuch}",
          "<b>The voltage sets the speed, the load sets the current.</b>",
        ],
        aside: ["Why does a drone's motor say 1000 KV?", "KV is how many rpm it makes for each volt without a load. A motor of 1000 KV on 10 V turns at about 10,000 rpm. There too, the voltage sets the speed."],
      },
      {
        name: "Where to run it",
        title: "It gives the most power halfway, but do not stay there",
        lines: ["The rectangle under the line is as high as the speed and as wide as the load. Its area is the power."],
        sliders: { load: "Load" },
        after: [
          "It is largest at [half:half the stall torque]. But that makes 2.8 W of heat in the wire, too much to bear for long.",
          "At [quarter:a quarter of it] you still have three quarters of that power, with a third of the heat. For everyday work, stay below that.",
        ],
      },
    ],
    practice: [
      {
        name: "When is it highest",
        ask: "When does the motor take the most current?",
        how: "The robot stood still. It started, drove at full speed, and rolled to a stop when it was switched off.",
        options: ["At the moment it starts", "At full speed", "While it rolls to a stop"],
        right: 0,
        replies: [
          "Right. The wheels are still standing, so there is no back-EMF, and for a moment it takes the full 1.5 A. Does your ESP32 restart whenever a motor starts? This is often why: the battery's voltage dips for a moment.",
          "Look, that is when it takes little. At full speed the back-EMF is large, and only a little is left to drive current.",
          "It is switched off, so the current has no way through.",
        ],
      },
      {
        name: "Half the battery",
        ask: "Same load, half the voltage: what is the current now?",
        how: "The motor is lifting 100 g. Now it gets two cells in place of four: 3 V after 6 V.",
        options: ["Half as much", "About the same", "Twice as much"],
        right: 1,
        replies: [
          "Look, the current is about the same: the same load takes the same pull. Only the speed is lower.",
          "Right. The load is the same, and so is the current. Only the speed is lower: 48 rpm after 188.",
          "The current grows with the load. Here the load is the same, and only the speed is lower.",
        ],
      },
      {
        name: "How much current",
        ask: "How much current does the motor take now?",
        how: "This is a larger motor: the battery has 12 V, and its wire has 2 Ω. At this speed its back-EMF is 7 V.",
        unit: "A",
        replies: {
          right: "Right, (12 − 7) ÷ 2 = 2.5 A. With the wheel blocked it would be 12 ÷ 2 = 6 A, so choose a driver for those 6 A.",
          blocked: "6 A is what it takes when it is blocked. The wheel is turning, so take away the back-EMF first.",
          volts: "5 V is what is left. Now divide it by 2 Ω.",
          back: "That is 7 ÷ 2. It is not the back-EMF that drives the current, but what is left of the battery: 12 − 7.",
          added: "You added them. The back-EMF pushes the other way, so subtract it.",
          times: "You multiplied. Volts divided by ohms give amperes.",
          wrong: "That is not it. First 12 − 7, then divide by 2.",
          empty: "Write a number.",
        },
      },
      {
        name: "Choose a motor",
        ask: "Which motor does this robot need?",
        how: "Each wheel needs 3 kg·cm and has to turn at 200 rpm at least. In the picture that is the ring. These are the two ends of three motors, from their data sheets:",
        options: ["A: 330 rpm, 1.3 kg·cm", "B: 330 rpm, 14 kg·cm", "C: 150 rpm, 27 kg·cm"],
        right: 1,
        replies: [
          "A will be blocked. Its stall torque is only 1.3 kg·cm, and the wheel needs 3.",
          "Right. The ring is below the line of B, so B can do it, and with less than a quarter of its stall torque.",
          "C is strong but slow. Even without a load it does not turn faster than 150 rpm.",
        ],
      },
    ],
    build: [
      {
        name: "What you need",
        title: "Draw the line of your own motor",
        lines: [
          "A yellow gear motor, four AA cells, a breadboard, a multimeter and a phone. Also a kitchen scale, an ice cream stick and tape.",
          "Whoever knows both ends of a straight line knows all of it. So you measure two things: the speed without a load, and how hard it pulls when it is blocked.",
        ],
        warning: "Keep hair, sleeves and fingers away from the turning wheel.",
      },
      {
        name: "Turn it by hand",
        title: "First see it make a voltage without a battery",
        lines: [
          `Turn the <a href="${METER}">meter's</a> dial to DC V. Touch the motor's two wires with the probes. It needs no battery.`,
          "Turn the wheel gently by hand, once round in a second. The other way round it shows a minus.",
        ],
        ask: "What does the meter show while it turns?",
        unit: "V",
        replies: {
          right: "That is your motor's back-EMF. Once round in a second is 60 rpm, and for that we work out 1.3 V.",
          low: "A little low. Turn it faster, and keep your eye on the meter.",
          none: "Read it while the wheel turns. As soon as it stops, there is 0 again. Check the dial and the probes too.",
          high: "With that much, you turned it very fast, or a battery is connected.",
          milli: "That looks like mV. Divide by 1000 to get V.",
          empty: "Write a number.",
        },
      },
      {
        name: "Speed without a load",
        title: "The first end: without a load",
        lines: [
          "Stick a piece of tape on the wheel, so that you can count its turns. Put the motor's wires into the + rail and the − rail, and the battery last.",
          "Film it in slow motion with a phone. Then play that slowly, and count how often the wheel goes round in 5 real seconds.",
        ],
        ask: "How many turns in 5 seconds?",
        unit: "turns",
        replies: {
          right: "Good. Times 12 makes the turns in a minute, which is rpm. This is the first end of the line.",
          low: "That is few. Count for 5 real seconds, not for 5 seconds of the slow film.",
          high: "This motor does not turn that fast. Did you count for longer than 5 seconds?",
          empty: "Write a number.",
        },
      },
      {
        name: "Pull when blocked",
        title: "The other end: blocked",
        lines: [
          "Tape the motor firmly onto some books, its wheel outside. Tape the stick to the wheel, to rest on the scale 10 cm from the axle.",
          "Press tare, connect the battery, read the number, and disconnect it within three seconds.",
        ],
        ask: "What does the scale show?",
        unit: "g",
        replies: {
          right: "Good. This weight times 10 cm is your motor's stall torque: the other end of the line.",
          low: "That is little. If the stick went up, swap the motor's two wires. Old cells make it less, too.",
          high: "This motor is not that strong. Did you press tare before you connected the battery?",
          empty: "Write a number.",
        },
        warning: "Blocked for longer, the motor may burn. Keep your face away from the stick.",
      },
      {
        name: "Your line",
        title: "This is your motor",
        lines: [
          "{whose} makes {free} rpm without a load, and {stall} kg·cm stop it. For any load between, the line now tells you the speed.",
          "For everyday work take a quarter of that, {quarter} kg·cm. It still turns at {easy} rpm then.",
          `Two such motors with wheels of 6.5 cm can drive a robot of about {mass} kg, even up a slope of 5°. A heavier robot needs <a href="${MOTORS}#three-sizes">larger motors</a>.`,
        ],
        sources: [
          `250 rpm, 0.16 A and 1.5 A: measured by <a href="${ADAFRUIT}">Adafruit</a> on one yellow motor at 6 V. At 3 V they found 120 rpm. The stall torque of 0.8 kg·cm is from the list on that page, which does not say how it was measured.`,
          "4 Ω and the back-EMF are computed: 6 V ÷ 1.5 A = 4 Ω, and at 250 rpm 6 − 0.16 × 4 = 5.36 V.",
          `The rule of the straight line: <a href="${MIT}">a short paper from MIT</a>. The line of a real motor bends a little, because its wire gets warm and its gears rub.`,
          `Most power at the half, and 20 to 30% of the stall torque for everyday work: <a href="${POLOLU}/1117/faqs">Pololu</a>.`,
          `The robot on the slope: 1 kg, two motors, and a floor that holds back 3% of its weight, all assumed. The sum fits <a href="${SIZING}">the wiki's calculator</a>. The robot for 5° is worked out in the same way.`,
          `The three motors to choose from are Pololu's, at 12 V: <a href="${POLOLU}/3041">A</a>, <a href="${POLOLU}/4752">B</a>, <a href="${POLOLU}/4754">C</a>. Their stall figures were not measured by Pololu either, but computed.`,
          `How the current falls after the start is computed by this picture, not measured on a real robot. <a href="${RESTARTS}">What else to check</a> when a board restarts with its motors.`,
        ],
      },
    ],
  },
};
