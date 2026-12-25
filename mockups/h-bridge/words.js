// Every word of the lesson, in both languages.
//
// [forward:S1 and S4]  words that can be pressed: they do something in the picture
// {coast}              a number that the picture gives back

export const WORDS = {
  bn: {
    title: "H-bridge",
    question: "Battery না উল্টে motor উল্টো ঘোরে কীভাবে?",
    course: "Electronics",
    place: "26টার মধ্যে 19 নম্বর lesson",
    other: "English",
    parts: { learn: "শেখো", practice: "Practice", build: "বানাও" },
    next: "পরের",
    before: "আগের",
    begin: { practice: "এবার practice", build: "এবার বানাও" },
    again: "শুরু থেকে",
    check: "মেলাও",
    play: "চালাও",
    pause: "থামাও",
    figure: "চিত্র",
    states: { forward: "সামনে", back: "পেছনে", brake: "Brake", coast: "গড়াচ্ছে", still: "থেমে আছে", short: "Short!", held: "আটকে আছে" },
    pieces: { brushes: "Brush", commutator: "Commutator", coil: "Coil", magnets: "Magnet", can: "খোল" },
    kit: { board: "Breadboard", switches: "Slide switch, 2টা", motor: "Gear motor", battery: "Battery, 6 V", meter: "Multimeter", wires: "Jumper wire" },
    seconds: "থামলো {n} সেকেন্ডে।",
    turn: "টেনে ঘুরিয়ে দেখো",
    caption: { on: "{n} চালু", and: " আর ", off: "চারটা switch-ই বন্ধ", straight: "Battery সোজা লাগানো", turned: "Battery উল্টো লাগানো", inside: "Motor-এর ভেতরের part", bench: "আসল parts" },
    noDepth: "এই browser 3D দেখাতে পারছে না।",
    learn: [
      {
        name: "Battery উল্টালে",
        title: "Battery উল্টালে motor উল্টো ঘোরে",
        lines: [
          "Battery-র + থেকে current বের হয়, motor-এর ভেতর দিয়ে গিয়ে − এ ফেরে। তাতেই চাকা ঘোরে।",
          "[flip:Battery উল্টে দাও]। Current এবার উল্টো দিকে যায়, চাকাও উল্টো ঘোরে।",
          "কিন্তু চলার সময় robot নিজের battery খুলে উল্টাতে পারে না। তাহলে সে পেছনে যায় কীভাবে?",
        ],
      },
      {
        name: "Motor-এর ভেতরে",
        title: "Motor-এর ভেতরে কী আছে",
        lines: [
          "Motor খুললে দেখা যায় দুটো [magnets:magnet], আর তাদের মাঝে তামার তারের [coil:coil]।",
          "Current ঢোকে [brushes:brush] দিয়ে, ঘুরন্ত [commutator:commutator] ছুঁয়ে coil-এ যায়। তখন coil নিজেও magnet হয়ে যায়, আর পাশের magnet দুটো তাকে ঠেলে ঘোরায়।",
          "[flip:Current উল্টে দাও], ঠেলাও উল্টে যায়। Motor তাই উল্টো ঘোরে।",
        ],
      },
      {
        name: "চারটা switch",
        title: "চারটা switch, দেখতে H-এর মতো",
        lines: [
          "Motor-এর দুই পাশে দুটো করে switch বসাও। দেখতে H অক্ষরের মতো, তাই নাম H-bridge।",
          "[forward:S1 আর S4] চালু করো। Motor-এর বাঁ পাশ পায় 6 V, ডান পাশ 0 V। Robot সামনে যায়।",
          "এবার [back:S2 আর S3]। দুই পাশ অদলবদল হয়ে গেল, তাই robot পেছনে যায়। Battery একটুও নড়েনি।",
        ],
      },
      {
        name: "থামানো",
        title: "থামানো যায় দুইভাবে",
        lines: [
          "[coast:চারটাই বন্ধ] করলে current-এর আর পথ থাকে না। চাকা গড়িয়ে গড়িয়ে থামে। {coast}",
          "[brake:S3 আর S4] চালু করলে motor-এর দুই মাথা জোড়া লাগে। ঘুরন্ত motor নিজেও একটু current বানায়, সেই current তাকে টেনে থামায়। এর নাম brake। {brake}",
        ],
      },
      {
        name: "Short",
        title: "এক পাশের দুটো একসাথে চালু কোরো না",
        lines: [
          "[short:S1 আর S3] একসাথে চালু হলে + আর − সরাসরি জোড়া লেগে যায়। Current motor-কে পাশ কাটিয়ে সোজা battery-তে ফেরে, আর বেড়ে হয় 7.5 A।",
          "এর নাম short circuit। তার গরম হয়, switch পোড়ে, battery নষ্ট হয়।",
          "তাই motor driver আগে একটা switch বন্ধ করে, এক মুহূর্ত থামে, তারপর অন্যটা চালু করে।",
        ],
      },
      {
        name: "চাকা আটকালে",
        title: "চাকা আটকে গেলে current কত?",
        lines: [
          "খালি ঘুরলে motor নেয় মাত্র 0.16 A। এবার [hold:চাকা আটকে দাও], দেখো current কত হয়।",
          "আটকে থাকা motor-এ current আটকায় শুধু তার নিজের resistance:",
          "Motor driver বাছার আগে এই সংখ্যাটা বের করে নাও। Driver-কে অন্তত এতটা current দিতে পারতে হবে।",
        ],
        sum: { volts: "Battery", ohms: "Motor-এর resistance" },
      },
    ],
    practice: [
      {
        name: "পেছনে নাও",
        ask: "Robot-টাকে পেছনে নাও।",
        how: "ছবিতে switch চাপো।",
        replies: {
          back: "ঠিক। S2 আর S3 চালু, তাই motor-এর ডান পাশে 6 V।",
          forward: "এটা সামনে যাচ্ছে। অন্য জোড়াটা চাই।",
          brake: "দুই পাশে একই voltage, তাই motor ঘোরে না।",
          short: "এক পাশের দুটোই চালু, এটা short! একটা বন্ধ করো।",
          one: "একটা চালু হলো। Current-এর ফেরার পথও লাগবে।",
        },
      },
      {
        name: "কোথায় short",
        ask: "S2 চালু আছে। আর কোনটা চালু করলে short হবে?",
        options: ["S1", "S3", "S4"],
        replies: [
          "না। S1 আর S2 দুটোই + এর সাথে। Motor-এর দুই পাশে 6 V, তাই এটা brake।",
          "না। Current S2 থেকে motor হয়ে S3 দিয়ে ফেরে। Robot পেছনে যায়।",
          "ঠিক। S2 আর S4 এক পাশে, তাই + আর − সরাসরি জোড়া।",
        ],
      },
      {
        name: "টেবিলের কিনারা",
        ask: "Robot টেবিলের কিনারার দিকে ছুটছে। দাগে পৌঁছালে কী করবে?",
        options: ["চারটাই বন্ধ", "S3 আর S4 চালু", "S1 আর S3 চালু"],
        replies: [
          "চাকা গড়াতেই থাকলো, robot পড়ে গেল।",
          "ঠিক। Brake করলে motor নিজেই নিজেকে টেনে থামায়।",
          "এটা short। Battery গরম হচ্ছে, কিন্তু চাকা থামেনি।",
        ],
      },
      {
        name: "কত ampere",
        ask: "নতুন robot: battery 12 V, motor-এর resistance 3 Ω। চাকা আটকে গেলে current কত?",
        unit: "A",
        replies: {
          right: "ঠিক, 12 ÷ 3 = 4 A। এই motor-এর driver-কে অন্তত 4 A দিতে পারতে হবে।",
          times: "গুণ হয়ে গেছে। Voltage-কে resistance দিয়ে ভাগ করো।",
          upside: "উল্টো ভাগ হয়েছে। 12-কে 3 দিয়ে ভাগ করো।",
          wrong: "মিললো না। I = V ÷ R, মানে 12 ÷ 3।",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
    ],
    build: [
      {
        name: "যা লাগবে",
        title: "যা লাগবে",
        lines: [
          "চারটা switch-এর কাজ দুটো slide switch-ই করে। একটা slide switch-এ তিনটা pin। মাঝের pin সব সময় হয় বাঁয়েরটার সাথে জোড়া, নয় ডানেরটার সাথে।",
          "তাই S1 আর S3 একসাথে চালু হওয়ার উপায় নেই। হাতে বানানোর সময় short-এর ভয় থাকে না।",
        ],
      },
      {
        name: "তার লাগাও",
        title: "একটা একটা করে তার লাগাও",
        ticks: [
          "দুই switch-এর বাঁ pin থেকে + rail",
          "দুই switch-এর ডান pin থেকে − rail",
          "মাঝের দুই pin থেকে motor-এর দুই তার",
          "সবশেষে battery: লাল তার +, কালো তার −",
        ],
        lines: ["লাগানো হলে টিক দাও, ছবিতে তারটা এসে যাবে।"],
      },
      {
        name: "চালাও",
        title: "চালিয়ে দেখো",
        lines: [
          "Switch দুটো [forward:বাইরের দিকে] ঠেলো, চাকা ঘুরবে। [back:ভেতরের দিকে] ঠেললে ঘুরবে উল্টো।",
          "দুটো [brake:এক দিকে] থাকলে motor-এর দুই মাথা একই rail-এ, মানে brake।",
        ],
      },
      {
        name: "মাপো",
        title: "Current মেপে দেখো",
        lines: ["Meter-এর dial দাও 10 A-তে, লাল তার 10A লেখা গর্তে। Battery-র লাল তারটা খুলে মাঝখানে meter বসাও।"],
        ask: "তোমার motor খালি ঘুরলে কত নেয়?",
        unit: "A",
        replies: {
          good: "ঠিক আছে। Adafruit এই রকম একটা motor মেপে পেয়েছে 0.16 A।",
          high: "একটু বেশি। চাকা কোথাও ঘষা খাচ্ছে কি না দেখো।",
          danger: "এত বেশি হলে চাকা আটকে আছে, নয়তো কোথাও short। এখনই battery খোলো।",
          none: "0 দেখালে meter-এর fuse আর তারের গর্তটা দেখো।",
          milli: "এটা মনে হয় mA। 1000 দিয়ে ভাগ করলে A হয়।",
          empty: "একটা সংখ্যা লেখো।",
        },
        warning: "চাকা হাতে আটকে রেখো না। আটকে গেলে motor নেয় 1.5 A, আর এত ছোট switch বানানো 0.3 A-এর জন্য।",
      },
    ],
  },
  en: {
    title: "H-bridge",
    question: "How does a motor turn the other way without turning the battery?",
    course: "Electronics",
    place: "Lesson 19 of 26",
    other: "বাংলা",
    parts: { learn: "Learn", practice: "Practice", build: "Build" },
    next: "Next",
    before: "Back",
    begin: { practice: "Now practise", build: "Now build it" },
    again: "From the start",
    check: "Check",
    play: "Play",
    pause: "Pause",
    figure: "Figure",
    states: { forward: "Forward", back: "Back", brake: "Brake", coast: "Rolling", still: "Standing", short: "Short!", held: "Blocked" },
    pieces: { brushes: "Brushes", commutator: "Commutator", coil: "Coil", magnets: "Magnets", can: "Case" },
    kit: { board: "Breadboard", switches: "2 slide switches", motor: "Gear motor", battery: "Battery, 6 V", meter: "Multimeter", wires: "Jumper wires" },
    seconds: "It stopped after {n} seconds.",
    turn: "Drag to turn it",
    caption: { on: "{n} closed", and: " and ", off: "All four switches open", straight: "The battery one way round", turned: "The battery the other way round", inside: "The parts inside the motor", bench: "The real parts" },
    noDepth: "This browser cannot show 3D.",
    learn: [
      {
        name: "Flip the battery",
        title: "Flip the battery and the motor turns the other way",
        lines: [
          "Current leaves the battery at +, passes through the motor and comes back at −. That is what turns the wheel.",
          "[flip:Flip the battery]. Now the current runs the other way, and so does the wheel.",
          "But a robot cannot take out its own battery and flip it while it drives. So how does it go back?",
        ],
      },
      {
        name: "Inside the motor",
        title: "What is inside the motor",
        lines: [
          "Open the motor and you find two [magnets:magnets], with a [coil:coil] of copper wire between them.",
          "Current comes in through the [brushes:brushes], which touch the turning [commutator:commutator], and goes on into the coil. That makes the coil a magnet too, and the two magnets beside it push it round.",
          "[flip:Reverse the current] and the push reverses too. So the motor turns the other way.",
        ],
      },
      {
        name: "Four switches",
        title: "Four switches in the shape of an H",
        lines: [
          "Put two switches on each side of the motor. It looks like the letter H, so it is called an H-bridge.",
          "Close [forward:S1 and S4]. The motor's left side gets 6 V, its right side 0 V. The robot goes forward.",
          "Now [back:S2 and S3]. The two sides have changed places, so the robot goes back. The battery has not moved at all.",
        ],
      },
      {
        name: "Stopping",
        title: "There are two ways to stop",
        lines: [
          "[coast:Open all four] and the current has no way through. The wheel rolls on until it stops. {coast}",
          "Close [brake:S3 and S4] and the two ends of the motor are joined. A turning motor makes a little current of its own, and that current holds it back. This is called braking. {brake}",
        ],
      },
      {
        name: "Short",
        title: "Never close both on one side",
        lines: [
          "Close [short:S1 and S3] together and + is joined straight to −. The current bypasses the motor, runs straight back to the battery and climbs to 7.5 A.",
          "This is a short circuit. Wires get hot, switches burn and the battery is ruined.",
          "So a motor driver opens one switch first, waits a moment, and only then closes the other.",
        ],
      },
      {
        name: "Blocked wheel",
        title: "How much current when the wheel is blocked?",
        lines: [
          "Turning freely, the motor takes only 0.16 A. Now [hold:block the wheel] and watch the current.",
          "In a blocked motor only its own resistance holds the current back:",
          "Work this number out before you choose a motor driver. The driver has to be able to give at least this much.",
        ],
        sum: { volts: "Battery", ohms: "Motor's resistance" },
      },
    ],
    practice: [
      {
        name: "Go back",
        ask: "Drive the robot back.",
        how: "Press the switches in the picture.",
        replies: {
          back: "Right. S2 and S3 are closed, so the motor's right side has 6 V.",
          forward: "That is forward. It needs the other pair.",
          brake: "Both sides have the same voltage, so the motor does not turn.",
          short: "Both on one side: that is a short! Open one of them.",
          one: "One is closed. The current also needs a way back.",
        },
      },
      {
        name: "Find the short",
        ask: "S2 is closed. Which other switch would make a short?",
        options: ["S1", "S3", "S4"],
        replies: [
          "No. S1 and S2 both lead to +. Both sides of the motor have 6 V, so this is a brake.",
          "No. The current goes from S2 through the motor and back by S3. The robot goes back.",
          "Right. S2 and S4 are on the same side, so + is joined straight to −.",
        ],
      },
      {
        name: "Edge of the table",
        ask: "The robot is racing towards the edge of the table. What do you do at the line?",
        options: ["Open all four", "Close S3 and S4", "Close S1 and S3"],
        replies: [
          "The wheels rolled on, and the robot fell.",
          "Right. In a brake the motor holds itself back.",
          "This is a short. The battery gets hot, and the wheels do not stop.",
        ],
      },
      {
        name: "How many amperes",
        ask: "A new robot: 12 V battery, 3 Ω motor. How much current when the wheel is blocked?",
        unit: "A",
        replies: {
          right: "Right, 12 ÷ 3 = 4 A. This motor's driver has to give at least 4 A.",
          times: "That is 12 × 3. Divide the voltage by the resistance.",
          upside: "That is 3 ÷ 12. Divide 12 by 3.",
          wrong: "Not quite. I = V ÷ R, so 12 ÷ 3.",
          empty: "Write a number.",
        },
      },
    ],
    build: [
      {
        name: "What you need",
        title: "What you need",
        lines: [
          "Two slide switches do the work of four. Each has three pins, and the middle one is always joined either to the left pin or to the right one.",
          "So S1 and S3 can never be closed together, and you need not fear a short while you build.",
        ],
      },
      {
        name: "Wire it up",
        title: "Put the wires in one by one",
        ticks: [
          "From the left pin of both switches to the + rail",
          "From the right pin of both switches to the − rail",
          "From the two middle pins to the motor's two wires",
          "The battery last: red wire to +, black wire to −",
        ],
        lines: ["Tick each one when it is in, and it appears in the picture."],
      },
      {
        name: "Try it",
        title: "Try it",
        lines: [
          "Push both switches [forward:outwards] and the wheel turns. Push them [back:inwards] and it turns the other way.",
          "With both [brake:to the same side], the two ends of the motor are on one rail, and it brakes.",
        ],
      },
      {
        name: "Measure",
        title: "Measure the current",
        lines: ["Turn the meter's dial to 10 A and put the red lead into the hole marked 10A. Take the battery's red wire out and put the meter in between."],
        ask: "How much does your motor take when it turns freely?",
        unit: "A",
        replies: {
          good: "Good. Adafruit measured 0.16 A on a motor of this kind.",
          high: "A little high. See whether the wheel rubs anywhere.",
          danger: "With that much, the wheel is blocked or something is shorted. Take the battery out now.",
          none: "If it shows 0, check the meter's fuse and which hole the lead is in.",
          milli: "That looks like mA. Divide by 1000 to get A.",
          empty: "Write a number.",
        },
        warning: "Do not hold the wheel. Blocked, the motor takes 1.5 A, and a switch this small is made for 0.3 A.",
      },
    ],
  },
};
