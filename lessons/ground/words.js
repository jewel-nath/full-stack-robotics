// Every word of this lesson, in both languages. The two say the same: whoever changes one changes the other.
//
//   [ground:put in the ground wire]   words that can be pressed: they do something in the picture
//   {lift}                            a number that the picture gives back
//
// `right` names the reply that is right. `aside` is folded: a question that some will ask, and its answer.

const DRIVER = "https://www.ti.com/lit/ds/symlink/drv8833.pdf";
const SHIFT = "https://www.ti.com/lit/pdf/SBAA822";
const FORUM = "https://forum.arduino.cc/t/trouble-powering-one-sg90-servo-with-external-power-source/1042264";
const GROUND = "https://en.wikipedia.org/wiki/Ground_(electricity)";
const GAUGE = "https://en.wikipedia.org/wiki/American_wire_gauge";
const USB = "https://en.wikipedia.org/wiki/USB_hardware";
const SERVO = "https://en.wikipedia.org/wiki/Servo_(radio_control)";
const MOTOR = "https://www.adafruit.com/product/3777";
const METER = "https://en.wikipedia.org/wiki/Multimeter";
const BOARD = "https://www.busboard.com/documents/datasheets/BPS-DAT-(BB400)-Datasheet.pdf";
const DRIVERS = "https://robotics-wiki.jewelnath.dev/wiki/components/motor-drivers/dc-motor-driver.html";
const DIVIDER = { bn: "../voltage-divider/?bn#learn-2", en: "../voltage-divider/?en#learn-2" }; // without a current nothing falls in a resistor

export const WORDS = {
  bn: {
    title: "Ground",
    names: { zero: "Ground", brain: "Brain", driver: "Motor driver", servo: "Servo", own: "নিজের battery", usb: "laptop-এর USB", four: "চারটা battery", light: "আলো", motor: "Motor", motors: "Motor দুটো", minus: "Battery-র −", sensor: "Light sensor", feels: "টের পায়", on: "আলো জ্বলে", off: "আলো নেভানো", floor: "দাগটা তার ground", resistor: "Resistor", same: "সমান উঁচু" },
    kit: { first: ["Battery 1, 6 V", "চারটা AA"], second: ["Battery 2, 3 V", "দুটো AA"], board: ["Breadboard", "সব জোড়া লাগে এখানে"], meter: ["Multimeter", "volt মাপে"], parts: ["330 Ω আর LED", "signal-এর আলো"], wires: ["তার, 3টা", "একটা ground-এর"], clips: ["Clip lead, 2টা", "probe ধরে রাখে"], motor: ["Motor", "বেশি current-এর জন্য"] },
    learn: [
      {
        name: "এক তার, না দুই",
        title: "তার তো লাগানো। Motor ঘোরে না কেন?",
        lines: [
          `বাঁয়ে robot-এর brain। ডানে <a href="${DRIVERS}"><b>motor driver</b></a>: ছোট একটা board, যে motor-এর বড় current চালু আর বন্ধ করে। দুজনের battery আলাদা।`,
          "মাঝের তারে যায় <b>signal</b>: 3.3 V মানে 1, “ঘোরো!”, আর 0 V মানে 0, “থামো!”। তার ভালো আছে, তবু চাকা নড়ে না।",
        ],
        ask: "কীসের অভাব?",
        options: ["আরও মোটা তার", "আরেকটা তার, − থেকে −", "আরও বেশি volt"],
        right: 1,
        replies: [
          "না। Signal খুব ছোট, সবচেয়ে চিকন তারও তার জন্য যথেষ্ট। চাকা এখনো দাঁড়িয়ে।",
          "ঠিক। এখন প্রতিটা 1-এ চাকা ঘোরে। যে তারে কোনো signal যায় না, সে কেন এত জরুরি: সামনের screen-গুলোতে।",
          "না। এখন 5 V, তবু চাকা দাঁড়িয়ে। Driver ওটা টেরই পায় না। কেন, সেটা Learn-এর 7 নম্বর screen-এ।",
        ],
        remember: "battery আলাদা হলে signal-এর সাথে আরেকটা তার লাগে, − থেকে −।",
      },
      {
        name: "কোথা থেকে কোথায়",
        title: "তিন তলা কত উঁচু?",
        lines: [
          "রাস্তা থেকে ধরলে অনেক উঁচু। কিন্তু দোতলা থেকে মাত্র এক তলা। উঁচু মানেই দুটো জায়গা: কোথা থেকে, আর কোন পর্যন্ত।",
          "Volt-ও তাই, এজন্যই meter-এর probe দুটো। লাল probe-এর জায়গাটা কালোটার জায়গার চেয়ে কত উঁচু, meter শুধু সেটাই বলে।",
          "চারটা battery-র মাথায় লাল probe। কালোটা ধরো [low:নিচে], [mid:মাঝখানে], [high:মাথায়]। লালটা একবারও নড়েনি, তবু সংখ্যা বদলায়।",
          "এবার [swap:probe দুটো অদলবদল করো]। সংখ্যার আগে − আসে: লালটা এখন কালোটার নিচে।",
        ],
        remember: "volt সব সময় দুই জায়গার মাঝে। এক জায়গার একার কোনো volt নেই।",
        aside: ["Programmer-এর ভাষায়?", "Relative path-এর মতো। ../images কোন folder, সেটা কেউ বলতে পারে না, যতক্ষণ না জানে তুমি কোন folder-এ দাঁড়িয়ে।"],
      },
      {
        name: "0 আমরা ঠিক করি",
        title: "0 V কোন জায়গায়?",
        lines: [
          "অথচ লোকে বলে, “এই তারে 6 V”। দ্বিতীয় জায়গাটা কই? সেটা আগেই ঠিক করা থাকে: circuit-এর একটা জায়গার নাম দেওয়া হয় 0 V, বাকি সব মাপা হয় সেখান থেকে। ওই জায়গার নাম <b>ground</b>। পাহাড়ও তো সবাই মাপে সাগর থেকে।",
          "কোন জায়গাটা, সেটা আমাদের ইচ্ছা। আগে নাও [zlow:সবচেয়ে নিচেরটা], তারপর [zmid:মাঝেরটা]। সব সংখ্যা বদলে যায়। কিন্তু আলো একই থাকে: circuit-এ কিছুই বদলায়নি। রং দেখায় জায়গাটা কত উঁচু, তাই রংও আগের মতো।",
          "প্রায় সবাই নেয় battery-র −। তাতে কোনো সংখ্যা 0-র নিচে নামে না।",
        ],
        remember: "যে জায়গাকে আমরা 0 V বলি, সেটাই ground। বেশির ভাগ সময় battery-র −।",
        aside: ["Ground-এ তাহলে current যায় না?", "যায়, আর অনেক: + থেকে যত বের হয়, সবটাই ground দিয়ে ফেরে। 0 V বলে জায়গাটা কত উঁচু। কত current যায়, সেটা বলে না।"],
      },
      {
        name: "চিহ্ন",
        title: "অনেক তারের বদলে এক চিহ্ন",
        lines: [
          "Robot-এর সবকিছু থেকে battery-র −-এ ফেরার পথ লাগে: আলো, brain, motor। [wires:সব তার এঁকে দেখো]: প্রতিটার একটা করে। বড় robot-এ এমন তার অনেক।",
          "তাই circuit-এর ছবিতে তারগুলো বাদ দিয়ে বসানো হয় ছোট একটা [signs:চিহ্ন], নিচে নিচে তিনটা দাগ। মানে: এই জায়গা ground-এর সাথে জোড়া।",
          "চিহ্ন যত জায়গায়, সব মিলে একটাই node, যেন মাঝে তার আছে। ছবিতে সেই তার দেখা যায় না, কিন্তু আসল robot-এ তোমাকেই লাগাতে হয়! এজন্যই এটা ভুলে যাওয়া এত সহজ।",
          "Board আর plug-এর গায়ে লেখা থাকে <b>GND</b>, ground-এর ছোট নাম। USB-তে একটা GND আছে, servo-র তিনটা তারের একটাও GND।",
        ],
        remember: "একই চিহ্ন মানে একই node। Board-এ তার নাম GND।",
        aside: ["Ground মানে কি মাটি?", "নামটা সেখান থেকেই এসেছে। Electronics-এ ground শুধু 0 V-এর নাম। Battery-তে চলা robot-এর কোনো তার মাটিতে যায় না, তবু তার ground আছে। আকাশে ওড়া drone-এরও আছে।"],
      },
      {
        name: "দুই battery",
        title: "কোনটা বেশি উঁচুতে?",
        lines: [
          "বাঁয়ে চারটা battery, 6 V। ডানে দুটো, 3 V। মাঝে কোনো তার নেই। বাঁয়ের + ডানের −-এর চেয়ে কত উঁচু?",
          "কেউ বলতে পারে না। একটা battery শুধু ঠিক রাখে, তার নিজের দুই মাথা কত দূরে। অন্যটার তুলনায় সে কোথায়, সেটা ঠিক করা নেই। তাই ডানেরটা ছাই রঙের, আর ওঠে-নামে।",
          "তার দিলে সেটা ঠিক হয়: দুই মাথা এক node হয়ে যায়, মানে সমান উঁচু। বাকি battery-টাও সাথে সাথে আসে।",
          "[minus:− এর সাথে − জোড়ো]: দুটোই এক মেঝেতে দাঁড়ায়। [stack:বাঁয়ের + এর সাথে ডানের −]: একটার মাথায় আরেকটা, মোট 9 V, series-এ যেমন।",
        ],
        remember: "তার না থাকলে দুই battery-র মধ্যে কোনো সম্পর্ক নেই। তার-ই সেটা তৈরি করে।",
        aside: ["তার ছাড়া meter ধরলে কী দেখায়?", "এক probe বাঁয়ের battery-তে, অন্যটা ডানেরটায়: তাহলে 0, যেখানেই ধরো। তার মানে এই না যে দুটো সমান উঁচু। পুরো একটা loop নেই, তাই meter-এর ভেতর দিয়ে current যায় না, আর current ছাড়া সে কিছু দেখায় না। Build-এ নিজেই দেখবে।"],
      },
      {
        name: "Pin কী টের পায়",
        title: "Driver-এর pin কী টের পায়?",
        lines: [
          "এবার board দুটো উঁচু-নিচু করে আঁকা। প্রথমে শুধু driver, ডানে তার চারটা battery। Signal-এর তার শেষ হয় তার <b>pin</b>-এ, একটা ধাতুর পায়ে।",
          "ভেতরে pin থেকে তার নিজের ground পর্যন্ত বড় একটা resistor আছে। তাতে যত volt নামে, driver শুধু সেটাই টের পায়।",
          "Pin রাখো [zero:ground-এর সমান], তারপর [one:3.3 V ওপরে]। 2 V থেকে driver নিশ্চিত যে এটা 1, আর চাকা ঘোরে। সেই সীমা লেখা আছে তার data sheet-এ।",
          "তার নিজের ground কত উঁচুতে, driver সেটা জানে না। Lift-এর ভেতরে দাঁড়ালে তুমিও শুধু দেখো, একটা জিনিস lift-এর মেঝে থেকে কত উঁচু। Lift কোন তলায়, সেটা দেখো না।",
        ],
        remember: "একটা pin শুধু টের পায়, সে নিজের board-এর ground থেকে কত উঁচু।",
      },
      {
        name: "শুধু signal-এর তার",
        title: "Driver ওপরে উঠে যায় কেন?",
        lines: [
          "এবার brain-ও আছে, মাঝে শুধু signal-এর তার। সব উচ্চতা এখানে brain-এর ground থেকে মাপা। Driver-এর battery আলাদা, তাই তার ground কত উঁচুতে, সেটা এখনো কেউ ঠিক করেনি।",
          `Current যেতে পারে না, brain-এ ফেরার পথ নেই। তাই সাদা ফোঁটাগুলো দাঁড়িয়ে। আর <a href="${DIVIDER.bn}">current ছাড়া resistor-এ কোনো volt নামে না</a>: V = I × R, আর 0 × 150000 = 0 V। তাই তার দুই মাথা সমান উঁচু।`,
          "Brain বলুক [zero:0], তারপর [one:1]। Signal তোলে pin-কে। Resistor-এর অন্য মাথা, মানে driver-এর ground, সমান উঁচু থাকতে গিয়ে সাথে ওঠে, আর তার ওপরের সবকিছুও, lift-এর মতো। সেই lift-এর ভেতরে driver টের পায় 0 V, দুবারই।",
        ],
        remember: "ground-এর তার ছাড়া driver signal-এর সাথে ওঠে-নামে, আর কিছুই টের পায় না।",
        aside: ["তবু মাঝে মাঝে চলে কেন?", "তখন charge ফেরার অন্য পথ পেয়েছে: দুটো board-ই এক laptop-এর USB-তে, বা এক ধাতুর frame-এ। অথবা আশেপাশের তার থেকে pin এলোমেলো কিছু একটা টের পায়। সবচেয়ে বিরক্তিকর দোষ এটাই: তোমার টেবিলে চলে, অন্য জায়গায় চলে না।"],
      },
      {
        name: "Ground-এর তার",
        title: "এবার − থেকে − তার",
        lines: [
          "Brain এখনো বলছে 1, আর driver ওপরে ঝুলে আছে। এবার [ground:ground-এর তার লাগাও]। দুই ground হয়ে যায় এক node, তাই driver নেমে আসে।",
          "Pin কিন্তু ওপরেই থাকে: signal-এর তার তাকে জুড়ে রাখে brain-এর 3.3 V-এর সাথে। তাই resistor-এ নামে পুরো 3.3 V। Driver টের পায় 1, তাই চাকা ঘোরে। Brain [zero:0] বললে থামে, [one:1] বললে আবার ঘোরে।",
          "ফোঁটাগুলো দেখো: signal-এর তার দিয়ে যায়, resistor-এর ভেতর দিয়ে নামে, ground-এর তার দিয়ে ফেরে। খুব অল্প: 3.3 ÷ 150000 = 0.000022 A, মানে 0.022 mA। কিন্তু ফেরার পথ না থাকলে এটুকুও যায় না। প্রথম screen-এ অভাব ছিল শুধু এটারই!",
        ],
        remember: "signal-ও একটা loop: যায় নিজের তারে, ফেরে ground-এ।",
        aside: ["10টা signal-এর জন্য 10টা ground-এর তার?", "না, একটাই যথেষ্ট। সব signal একই 0 থেকে মাপা হয়, তাই ফেরার পথও একটাই।", "আর দুই battery-র − জোড়া দিলে একটার current অন্যটায় ঢুকে পড়ে না। প্রতিটা battery থেকে যত বের হয়, ঠিক তত তাতেই ফেরে।"],
      },
      {
        name: "তারেও volt নামে",
        title: "Ground কি সবখানে 0 V?",
        lines: [
          "এতক্ষণ ধরেছি, তারে কোনো Ω নেই। প্রায় ঠিক: breadboard-এর তারের মতো চিকন তারে 1 m-এ মাত্র 0.2 Ω। Signal-এর জন্য এটা কিছুই না।",
          "কিন্তু motor-এর পুরো current-ও ground দিয়েই ফেরে। ছবিতে motor আর brain একই লম্বা তারে battery-র −-এ ফেরে, গোল দাগ যেটায়। সেই তারে volt নামে, তাই সেটা কাত হয়ে গেছে: battery-র মাথা নিচে, brain-এর মাথা ওপরে।",
        ],
        sliders: { amps: "Ground-এর তারে current" },
        after: ["{amps} A × 0.2 Ω = {lift} V, পুরো brain এতটা উঠে গেছে। সে মাপে একটা scale-এর মতো, নিজের পা থেকে। সেই scale-টাই কেউ যেন তুলে ধরেছে। ছোট দুটো motor একসাথে চালু হতে নেয় 3 A।"],
        remember: "অনেক current ফিরলে ground সবখানে 0 V থাকে না। কতটা ওঠে: V = I × R।",
      },
      {
        name: "Robot ভুল বোঝে",
        title: "হঠাৎ আলো জ্বালায় কেন?",
        lines: [
          "ঘরে আলো আছে, light sensor দেয় 1.3 V। সে সোজা battery-র −-এ জোড়া, তাই সেখান থেকে মাপা। Program বলে: 1 V-এর নিচে মানে অন্ধকার, আলো জ্বালাও।",
          "[start:চাকা চালু করো]। প্রথম মুহূর্তে motor দুটো এখনো দাঁড়িয়ে, তাই আটকানো motor-এর মতো অনেক current নেয়, 3 A। তাতে brain উঠে যায় 0.6 V। Sensor-এর তার নড়েনি। কিন্তু brain মাপে নিজের ground থেকে, তাই সে পায় 1.3 − 0.6 = 0.7 V।",
          "“অন্ধকার!” ভেবে সে আলো জ্বালায়। চাকা ঘুরতে শুরু করলে current কমে, আলোও নেভে। Program-এ ভুল নেই, sensor-ও ভালো। তাই এই দোষ খুঁজতে দিন চলে যায়।",
        ],
        remember: "motor চালু হলেই যদি sensor ভুল বলে, আগে দেখো ground-এর তার।",
      },
      {
        name: "আলাদা পথ",
        title: "যার যার ফেরার পথ আলাদা",
        lines: [
          "সমাধান মাত্র একটা তার। [own:Motor-কে দাও নিজের ground-এর তার], সোজা battery-র −-এ। তারপর [start:চাকা চালু করো]।",
          "Brain-এর তারে এখন শুধু তার নিজের 0.1 A: 0.1 × 0.2 = 0.02 V, প্রায় কিছুই না। তাই সে আবার ঠিক মাপে।",
          "Motor-এর দিকটা আগের মতোই 0.6 V ওঠে। Motor driver-ও ওখানে দাঁড়িয়ে, তাই brain-এর 1 তার কাছে একটু নিচু: 3.3 − 0.6 = 2.7 V। 2 V-এর বেশি, তাই এখনো 1।",
          "সব motor মিলে একটা [thick:মোটা তার] নিতে পারে, 1 m-এ মাত্র 0.02 Ω। Brain আর sensor মিলে আরেকটা। দুটো মেলে শুধু battery-র −-এ, তারার রেখার মতো: <b>star ground</b>।",
        ],
        remember: "motor আর brain-এর ground-এর তার আলাদা, মেলে শুধু battery-র −-এ।",
        aside: ["আসল robot-এ দোষটা ধরবো কীভাবে?", "Dial V-এ। কালো probe battery-র −-এ, লালটা brain-এর GND-এ। চাকা চালু করো। সংখ্যাটা 0-র কাছেই থাকলে ground ভালো। লাফ দিলে ওই তারেই দোষ।"],
      },
    ],
    practice: [
      {
        name: "দুই probe",
        ask: "Meter কত দেখায়?",
        how: ["Ground থেকে মাপলে A জায়গাটা 9 V, B জায়গাটা 5 V। লাল probe B-তে, কালোটা A-তে।"],
        options: ["4 V", "−4 V", "5 V", "14 V"],
        right: 1,
        replies: [
          "না, তবে কাছাকাছি। দুটোর মাঝে 4 V ঠিকই, কিন্তু লালটা নিচেরটায়। তাই সামনে − আসে।",
          "ঠিক। লালের জায়গা থেকে কালোর জায়গা বাদ: 5 − 9 = −4 V। লালটা কালোর চেয়ে 4 V নিচে।",
          "না, 5 V হতো কালোটা ground-এ থাকলে। এখানে কালোটা A-তে, আর সেটা B-র চেয়ে উঁচু।",
          "না, যোগ হয় না। Meter বলে, এক জায়গা অন্যটার চেয়ে কত উঁচু। 9 V আর 5 V-এর মাঝে কত?",
        ],
      },
      {
        name: "Servo নড়ে না",
        ask: "Servo নড়ে না। কী করবে?",
        how: ["Servo একটা motor, যে angle-এ যেতে বলো সেখানে যায়। Signal দেয় brain, আর brain চলে laptop-এর USB-তে। Servo-র current আসে আলাদা চারটা battery থেকে।", "Signal ঠিক আছে, battery-ও পুরো ভরা।"],
        options: ["Battery-র + জোড়ো brain-এর 5 V-এর সাথে", "Battery-র − জোড়ো brain-এর GND-এর সাথে", "আরও শক্তিশালী battery লাগাও"],
        right: 1,
        replies: [
          "না। Servo এখনো জানে না কোথা থেকে মাপবে। আর এটা বিপজ্জনক: USB-তে 5 V, battery-তে 6 V। পরে − দুটোও জোড়া পড়লে battery জোর করে current ঢোকাবে USB-তে।",
          "ঠিক। এখন দুজনই এক 0 থেকে মাপে, আর signal-ও ফেরার পথ পায়। Arduino forum-এ একজনের ঠিক এটাই হয়েছিল: একটা তার দিতেই servo নড়লো।",
          "না, battery দুর্বল না। Servo signal মাপে নিজের ground থেকে, আর তার সাথে brain-এর ground-এর এখনো কোনো সম্পর্ক নেই।",
        ],
      },
      {
        name: "কত ওঠে",
        ask: "Brain-এর ground কত volt উঠে যায়?",
        how: ["একটা বড় robot। Motor আর brain একই ground-এর তারে battery-তে ফেরে। তারে যায় 8 A, আর তারের resistance 0.05 Ω।"],
        unit: "V",
        replies: {
          right: "ঠিক। 8 × 0.05 = 0.4 V। Brain-এর সব মাপ এখন এতটা কম আসবে।",
          divided: "না, ভাগ না, গুণ। V = I × R: যত current, গুণ তারের Ω।",
          point: "না, সংখ্যাগুলো ঠিক, কিন্তু দশমিকের জায়গা ভুল। 8 × 0.05 আবার করে দেখো।",
          wrong: "না। তারে কত volt নামে? V = I × R, current 8 A, তার 0.05 Ω।",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "কোনটা ভালো",
        ask: "কোনভাবে জুড়লে brain শান্তিতে থাকে?",
        how: ["Motor আর brain, দুজনকেই ফিরতে হবে battery-র −-এ। চাকা এইমাত্র চালু হচ্ছে, motor নেয় 3 A। লম্বা প্রতিটা তারে 0.2 Ω।"],
        options: ["Motor battery-তে, brain motor-এ", "Brain battery-তে, motor brain-এ", "দুজনই সোজা battery-তে"],
        right: 2,
        replies: [
          "না। Motor থেকে battery পর্যন্ত তারে যায় 3 A, তাই motor-এর দিকটা ওঠে 0.6 V। Brain ওখানেই জোড়া, তাই সে-ও সাথে ওঠে।",
          "না। Motor-এর সব current ফেরে brain-এর তার দিয়ে: 3 × 0.2 = 0.6 V। Brain এতটা উঠে যায়।",
          "ঠিক। Brain-এর তারে যায় শুধু তার নিজের অল্প current। Motor-এর দিকটা 0.6 V ওঠে, কিন্তু brain তাতে নড়ে না।",
        ],
      },
    ],
    build: [
      {
        name: "যা যা লাগবে",
        title: "যা যা লাগবে",
        lines: [
          "নতুন শুধু দ্বিতীয় একটা battery holder, দুটো AA-র জন্য। বাকি সব আগের lesson-গুলো থেকে আছে।",
          "Battery 1 এখানে brain, battery 2 driver। Signal হলো battery 1-এর + থেকে একটা তার, তাই এখানে সেটা 6 V। Driver-এর pin-এর বদলে একটা LED। Battery 2 এখানে কাউকে current দেয় না। সে আছে, যাতে driver-এর দিকে আলাদা একটা ground থাকে।",
          "শেষে motor চালিয়ে মাপবে, একটা ছোট তারেও কত volt নামে। Clip lead দুটো আগের মতোই probe-কে জোড়ে একটা খোলা তারের সাথে।",
        ],
      },
      {
        name: "দুই battery",
        title: "দুই battery, মাঝে কিছু নেই",
        lines: ["ওপরের দুই rail battery 1-এর, নিচের দুটো battery 2-এর।"],
        warning: "একই battery-র + আর − কখনো ছোঁয়াবে না। সেটা short circuit, battery খুব গরম হয়।",
        ticks: [
          "Battery 1-এর + ওপরের + rail-এ, − ওপরের − rail-এ।",
          "Battery 2-এর + নিচের + rail-এ, − নিচের − rail-এ।",
          "Meter: কালো lead COM-এ, লালটা VΩmA-তে। Dial V-এ, বা 20-এ।",
          "কালো clip-এর তার নিচের − rail-এ, লাল clip-এর তার ওপরের + rail-এ।",
        ],
        after: ["লাল probe এখন battery 1-এর +-এ, কালোটা battery 2-এর −-এ।"],
        ask: "Meter কত দেখায়?",
        unit: "V",
        replies: {
          right: "ঠিক, 0 বা তার কাছাকাছি। Battery 1-এর + তার নিজের − থেকে 6 V উঁচু, কিন্তু battery 2-এর সাথে কোনো loop নেই, তাই meter-এর ভেতর দিয়ে current যায় না।",
          joined: "এটা তো battery 1-এর পুরো volt! কালো clip-এর তার কি ওপরের − rail-এ? ওটা নিচেরটায় যাবে।",
          second: "এটা battery 2-এর volt মনে হয়। লাল clip-এর তার নিচের + rail-এ না, ওপরের + rail-এ যাবে।",
          off: "এখানে 0-র কাছাকাছি আসার কথা। তার চারটা কোন rail-এ, একটা একটা করে মিলিয়ে দেখো।",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "Ground জোড়ো",
        title: "এবার একটা তার, − থেকে −",
        lines: ["Meter যেখানে আছে সেখানেই থাকবে। শুধু একটা তার বসবে।"],
        ticks: ["তারের এক মাথা ওপরের − rail-এ, অন্য মাথা নিচের − rail-এ।"],
        ask: "এখন কত দেখায়?",
        unit: "V",
        replies: {
          right: "এই তো battery 1-এর পুরো volt। যে তার মাপের জায়গায় নেই, সে-ই মাপটা সম্ভব করলো। এটাই ground-এর তার।",
          none: "এখনো 0? তার-এর দুই মাথাই − rail-এ তো, একটা ওপরে, একটা নিচে? জোরে চেপে বসাও।",
          off: "এখানে battery 1-এর volt আসার কথা, 5 থেকে 6.5-এর মতো। Rechargeable হলে 4.8-এর কাছে। তারগুলো মিলিয়ে দেখো।",
          empty: "একটা সংখ্যা লেখো।",
        },
        remember: "দুই battery-র মাঝে কিছু মাপতে বা পাঠাতে গেলে আগে জোড়ো − আর −।",
      },
      {
        name: "LED দিয়ে signal",
        title: "Ground ছাড়া signal পৌঁছায়?",
        lines: ["LED এখানে driver-এর pin: signal আসে battery 1 থেকে, আর LED জোড়া battery 2-এর −-এ। শেষ ধাপের আগে আন্দাজ করো, LED কী করবে।"],
        ticks: [
          "দুই clip-এর তার দুটো breadboard থেকে তোলো।",
          "330 Ω: পা দুটো G5 আর G10-এ।",
          "LED: লম্বা পা F10-এ, খাটো পা E10-এ।",
          "একটা তার A10 থেকে নিচের − rail-এ।",
          "Signal: একটা তার ওপরের + rail থেকে J5-এ। LED জ্বলে।",
          "এবার ground-এর তারটা তুলে নাও।",
        ],
        ask: "LED কী করে?",
        options: ["নিভে যায়", "একটু কমে", "জ্বলতেই থাকে"],
        right: 0,
        replies: [
          "ঠিক। Signal-এর তার, resistor, LED, সব আগের মতোই আছে। শুধু battery 1-এ ফেরার পথ নেই, তাই current-ও নেই। তারটা আবার বসালে LED আবার জ্বলে।",
          "না, পুরো নিভে যাওয়ার কথা। Ground-এর তারের দুই মাথার একটা কি এখনো লেগে আছে, বা কোথাও ছুঁয়ে আছে?",
          "না, নেভার কথা। তাহলে ফেরার আরেকটা পথ আছে: A10-এর তারটা কি ওপরের − rail-এ? ওটা নিচের − rail-এ যাবে।",
        ],
      },
      {
        name: "Motor বসাও",
        title: "Motor-এর current-ও ফেরে ওই তারে",
        lines: ["এবার LED-র জায়গায় motor, দশ গুণেরও বেশি current। LED-র মতোই current আসে battery 1 থেকে, ঢোকে driver-এর − rail-এ, আর ফেরে ground-এর তার দিয়ে। Robot-এ ঠিক এটাই করবে না! এখানে করছি, যাতে মাপা যায়।"],
        ticks: [
          "Battery 1 থেকে একটা cell খোলো, যাতে কিছু short না হয়। তারপর তোলো resistor, LED আর তাদের তার দুটো।",
          "Ground-এর তার আবার বসাও, ওপরের − rail থেকে নিচের − rail-এ।",
          "Motor-এর একটা তার ওপরের + rail-এ, অন্যটা নিচের − rail-এ।",
          "Cell ফেরত দাও। Motor ঘোরে।",
        ],
        after: ["সেই ছোট তারেও কি volt নামে? পরের screen-এ মাপবে।"],
      },
      {
        name: "Ground কত ওঠে",
        title: "Ground-এর তারে কত volt নামে?",
        lines: ["Meter মাপবে ground-এর তারটার দুই মাথার মাঝে। একটা rail পুরোটাই এক node, তাই rail-এর যেকোনো গর্ত চলবে।"],
        warning: "একটু পরে চাকাটা আঙুলে ধরবে। এক second-এর বেশি না, আটকে থাকলে motor গরম হয়।",
        ticks: [
          "Dial দাও সবচেয়ে ছোট V-এ: 200m, বা 2।",
          "কালো clip-এর তার ওপরের − rail-এ, লালটা নিচের − rail-এ।",
        ],
        after: ["2 লেখা ঘরে 0.012 মানে 12 mV।"],
        ask: "চাকা খালি ঘুরলে:",
        unit: "mV",
        replies: {
          right: "ঠিক, এখানেও কয়েক mV নামে: 0.16 A × 0.06 Ω = 0.01 V, মানে 10 mV। এখন এক second চাকাটা ধরো: current বাড়ে 1.5 A পর্যন্ত, আর সংখ্যা লাফ দেয়, এখানে 90 mV-এর মতো।",
          volts: "এটা মনে হয় V। 1000 দিয়ে গুণ করলে mV হয়।",
          none: "0? Motor কি ঘুরছে? আর dial কি সবচেয়ে ছোট V-এ? 20-এর ঘরে এত ছোট কিছু দেখা যায় না।",
          loose: "একটা ছোট তারের জন্য এটা অনেক। তারের মাথা rail-এ ঢিলা থাকলে এমন হয়। চেপে বসাও, বা অন্য গর্তে দাও।",
          whole: "এটা battery-র volt-এর মতো। লাল clip-এর তার কি + rail-এ? ওটা নিচের − rail-এ যাবে।",
          empty: "একটা সংখ্যা লেখো।",
        },
        remember: "ground-ও একটা তার, আর প্রতিটা তারের কিছু Ω আছে।",
        sources: [
          `Ground মানে circuit-এর সেই জায়গা, যেখান থেকে volt মাপা হয়: <a href="${GROUND}">Wikipedia</a>। USB-র GND: <a href="${USB}">Wikipedia</a>। Servo-র তিন তার, signal, + আর ground: <a href="${SERVO}">Wikipedia</a>।`,
          `Driver-টা DRV8833: pin থেকে ground পর্যন্ত 150 kΩ, 2 V থেকে নিশ্চিত 1, motor-এর জন্য 2.7 থেকে 10.8 V: <a href="${DRIVER}">TI-এর data sheet</a>। 0.022 mA: সেখান থেকে হিসাব করা।`,
          `Ground উঠে গেলে signal ভুল বোঝা, আর V = I × R দিয়ে তার হিসাব: <a href="${SHIFT}">TI-এর একটা লেখা</a>। আমাদের হিসাব ওদের উদাহরণের সাথে মেলানো।`,
          `1 m তার: চিকনটা 28 AWG, 0.213 Ω, মোটাটা 18 AWG, 0.021 Ω: <a href="${GAUGE}">Wikipedia</a>। এখানে 0.2 আর 0.02 ধরা।`,
          `হলুদ motor আটকালে 6 V-এ 1.5 A, খালি ঘুরলে 0.15 থেকে 0.16 A: <a href="${MOTOR}">Adafruit</a>-এর মাপা। চালু হওয়ার মুহূর্তে motor থেমে থাকা motor-এর মতোই current নেয়, তাই দুটোয় 3 A।`,
          "Brain-এর 0.1 A, light sensor-এর 1.3 V, আর চালু হতে কতক্ষণ লাগে: ধরে নেওয়া। ছবিতে সেটা ধীরে দেখানো, আসলে এক second-এর ছোট একটা অংশ। Build-এর ছবিতে 10 mV: হিসাব করা, ধরে নেওয়া 0.06 Ω দিয়ে।",
          `Servo, যেটা ground জুড়তেই নড়লো: <a href="${FORUM}">Arduino forum</a>, একজনের অভিজ্ঞতা। Meter-এর ভেতরে 1 বা 10 MΩ: <a href="${METER}">Wikipedia</a>। কোন গর্ত কার সাথে জোড়া: <a href="${BOARD}">BusBoard BB400-এর drawing</a>।`,
        ],
      },
    ],
  },

  en: {
    title: "Ground",
    names: { zero: "Ground", brain: "Brain", driver: "Motor driver", servo: "Servo", own: "its own battery", usb: "the laptop's USB", four: "four batteries", light: "Light", motor: "Motor", motors: "The motors", minus: "Battery's −", sensor: "Light sensor", feels: "feels", on: "lights on", off: "lights off", floor: "line = its ground", resistor: "Resistor", same: "equally high" },
    kit: { first: ["Battery 1, 6 V", "four AA"], second: ["Battery 2, 3 V", "two AA"], board: ["Breadboard", "joins it all"], meter: ["Multimeter", "reads volts"], parts: ["330 Ω and an LED", "show the signal"], wires: ["Wires, three", "one is for ground"], clips: ["Clip leads, two", "hold the probes"], motor: ["Motor", "for a large current"] },
    learn: [
      {
        name: "One wire or two",
        title: "The wire is in. Why does the motor not turn?",
        lines: [
          `On the left is the robot's brain. On the right is a <a href="${DRIVERS}"><b>motor driver</b></a>: a small board that switches the motor's large current. Each has its own battery.`,
          "The wire between them carries the <b>signal</b>: 3.3 V mean 1, “turn!”, and 0 V mean 0, “stop!”. The wire is whole, yet the wheel does not move.",
        ],
        ask: "What is missing?",
        options: ["A thicker wire", "Another wire, − to −", "A higher voltage"],
        right: 1,
        replies: [
          "No. A signal is tiny, the thinnest wire is enough for it. The wheel still stands.",
          "Right. Now the wheel turns at every 1. Why a wire without any signal matters so much: on the next screens.",
          "No. It has 5 V now, and the wheel still stands. The driver does not even feel them. Why: on screen 7 of Learn.",
        ],
        remember: "with separate batteries a signal needs another wire, from − to −.",
      },
      {
        name: "From where to where",
        title: "How high is the third floor?",
        lines: [
          "Seen from the street it is high up. Seen from the second floor it is only one floor. A height always has two places: from where, and up to where.",
          "So it is with volts, and that is why a meter has two probes. It only says how much higher the place at the red probe is than the place at the black one.",
          "The red probe is at the top of four batteries. Put the black one [low:at the bottom], [mid:in the middle], [high:at the top]. The red one never moved, and yet the number changes.",
          "Now [swap:swap the two probes]. A − comes before the number: the red one is below the black one now.",
        ],
        remember: "volts are always between two places. One place alone has none.",
        aside: ["In a programmer's words?", "It is like a relative path. Nobody can say which folder ../images is, as long as they do not know which folder you stand in."],
      },
      {
        name: "We choose the 0",
        title: "Which place has 0 V?",
        lines: [
          "But people say “this wire has 6 V”. Where is the second place? It was agreed on before: one place of the circuit is called 0 V, and all others are measured from there. That place is called <b>ground</b>. Mountains too are all measured from the sea.",
          "Which place it is, we choose. First take [zlow:the lowest], then [zmid:the middle one]. All numbers change. But the light stays the same: nothing has changed in the circuit. The colours show how high a place is, so they stay too.",
          "Nearly everybody takes the battery's −. Then no number falls below 0.",
        ],
        remember: "ground is the place that we call 0 V. Mostly it is the battery's −.",
        aside: ["So no current flows in ground?", "It does, and a lot: all that leaves at + comes back through ground. 0 V says how high the place is. It does not say how much current flows there."],
      },
      {
        name: "The sign",
        title: "One sign instead of many wires",
        lines: [
          "Everything in a robot needs a way back to the battery's −: light, brain, motor. [wires:Draw all the wires]: one for each. In a large robot there are dozens.",
          "So in the picture of a circuit these wires are left out, and a small [signs:sign] stands there: three lines below each other. It means: this place is joined to ground.",
          "All places with this sign are one single node, as if there were a wire between them. The picture does not show that wire, but in the real robot you have to put it in yourself! That is why it is so easy to forget.",
          "On boards and plugs it says <b>GND</b>, short for ground. USB has a GND, and one of a servo's three wires is GND too.",
        ],
        remember: "the same sign means the same node. On a board its name is GND.",
        aside: ["Does ground mean the soil?", "The name comes from there. In electronics ground is only a name for 0 V. No wire of a robot on batteries leads into the soil, and yet it has a ground. So has a drone in the air."],
      },
      {
        name: "Two batteries",
        title: "Which one is higher up?",
        lines: [
          "On the left four batteries, 6 V. On the right two, 3 V. No wire between them. How much higher is the left + than the right −?",
          "Nobody can say. A battery only fixes how far apart its own two ends are. Where it is compared with the other one is not fixed. So the right one is grey, and goes up and down.",
          "A wire fixes that: the two ends become one node, so they are equally high. And the rest of the battery comes along.",
          "[minus:Join − and −]: both stand on one floor. [stack:The left + and the right −]: one stands on top of the other, 9 V in all, as in series.",
        ],
        remember: "without a wire two batteries have nothing to do with each other. Only the wire changes that.",
        aside: ["What does a meter show without the wire?", "With one probe on the left battery and one on the right it shows 0, wherever you touch them. That does not mean that they are equally high. There is no whole loop, so no current flows through the meter, and without a current it shows nothing. You will see it yourself in Build."],
      },
      {
        name: "What a pin feels",
        title: "What does the driver's pin feel?",
        lines: [
          "Now the two boards are drawn as heights. First only the driver, with its four batteries at the right. The signal's wire ends at its <b>pin</b>, a metal leg.",
          "Inside, a large resistor leads from the pin to the driver's own ground. How many volts fall in it: that is all the driver feels.",
          "Put the pin [zero:level with its ground], and then [one:3.3 V above it]. From 2 V on the driver is sure that this is a 1, and the wheel turns. That limit is in its data sheet.",
          "How high its own ground stands, the driver does not know. In a lift you too see only how high a thing is above the floor of the lift. You do not see which storey the lift is at.",
        ],
        remember: "a pin only feels how high it is above the ground of its own board.",
      },
      {
        name: "Only the signal wire",
        title: "Why does the driver go up?",
        lines: [
          "Now the brain is there too, with only the signal wire between them. Heights are counted from its ground. The driver has its own battery, so nobody has fixed yet how high it stands.",
          `No current can flow, for there is no way back to the brain. So the white beads stand still. And <a href="${DIVIDER.en}">without a current no volts fall in a resistor</a>: V = I × R, and 0 × 150000 = 0 V. So its two ends are equally high.`,
          "Let the brain say [zero:0], and then [one:1]. The signal lifts the pin. The resistor's other end, the driver's ground, stays level with it, so it rises too, with all that stands on it, like a lift. Inside that lift the driver feels 0 V, both times.",
        ],
        remember: "without a ground wire the driver goes up and down with the signal, and feels nothing of it.",
        aside: ["Then why does it work sometimes?", "Then the charge has found another way back: both boards hang on one laptop's USB, or on one metal frame. Or the pin picks up something at random from the wires around it. It is the most annoying fault: it works on your table, and not elsewhere."],
      },
      {
        name: "The ground wire",
        title: "Now the wire from − to −",
        lines: [
          "The brain still says 1, and the driver hangs up there. Now [ground:put in the ground wire]. The two grounds become one node, so the driver comes down.",
          "But its pin stays up: the signal wire joins it to the brain's 3.3 V. So all 3.3 V fall in the resistor. The driver feels a 1, and the wheel turns. When the brain says [zero:0] it stops, and at [one:1] it turns again.",
          "Watch the beads: they go out through the signal wire, down through the resistor, and come back through the ground wire. It is very little: 3.3 ÷ 150000 = 0.000022 A, which is 0.022 mA. But without a way back not even that flows. That was all that the first screen lacked!",
        ],
        remember: "a signal is a loop too: it goes through its own wire, and comes back through ground.",
        aside: ["Ten ground wires for ten signals?", "No, one is enough. All signals are measured from the same 0, so they share the way back.", "And joining the − of two batteries does not send the current of one into the other. Just as much comes back to each battery as has left it."],
      },
      {
        name: "Volts fall in it too",
        title: "Is ground 0 V everywhere?",
        lines: [
          "So far a wire had no Ω. Nearly true: 1 m of thin wire, like that of a breadboard, has only 0.2 Ω. For a signal that is nothing.",
          "But all the current of the motors comes back through ground too. In the picture motors and brain share one long wire back to the battery's −, the one with the ring. Volts fall in it, so it slopes now: low at the battery, higher at the brain.",
        ],
        sliders: { amps: "Current in the ground wire" },
        after: ["{amps} A × 0.2 Ω = {lift} V: so much the whole brain has risen. It measures like a ruler, from its own foot, and now that ruler is lifted. Two small motors that start together take 3 A."],
        remember: "where much current comes back, ground is not 0 V everywhere. How far it rises: V = I × R.",
      },
      {
        name: "The robot is wrong",
        title: "Why does it suddenly switch on its lights?",
        lines: [
          "The room is bright, and the light sensor gives 1.3 V. It is joined straight to the battery's −, so its volts are counted from there. The program says: below 1 V means dark, lights on.",
          "[start:Start the wheels]. At first the motors still stand, so they take as much as blocked ones, 3 A. That lifts the brain by 0.6 V. The sensor's wire has not moved. But the brain measures from its own ground, so it gets 1.3 − 0.6 = 0.7 V.",
          "“Dark!” it thinks, and switches on the lights. Once the wheels turn, the current falls, and the lights go out. Program and sensor are both right. So one looks for this fault for days.",
        ],
        remember: "if a sensor is wrong whenever the motors start, look at the ground wire first.",
      },
      {
        name: "A way of its own",
        title: "Each gets its own way back",
        lines: [
          "One more wire mends it. [own:Give the motors their own ground wire], straight to the battery's −. Then [start:start the wheels].",
          "Only the brain's own 0.1 A flows in its wire now: 0.1 × 0.2 = 0.02 V, next to nothing. So it measures well again.",
          "The motors' end still rises by 0.6 V. The motor driver stands there too, so the brain's 1 looks lower to it: 3.3 − 0.6 = 2.7 V. That is more than 2 V, so still a 1.",
          "All motors may share one [thick:thick wire], 1 m has only 0.02 Ω. Brain and sensors may share another. The two meet only at the battery's −, like the lines of a star: <b>star ground</b>.",
        ],
        remember: "motors and brain have separate ground wires, which meet only at the battery's −.",
        aside: ["How do I find this fault on a real robot?", "Dial to V. The black probe at the battery's −, the red one at the brain's GND. Start the wheels. If the number stays near 0, ground is fine. If it jumps, that wire is the fault."],
      },
    ],
    practice: [
      {
        name: "Two probes",
        ask: "What does the meter show?",
        how: ["Measured from ground, place A has 9 V and place B has 5 V. The red probe is at B, the black one at A."],
        options: ["4 V", "−4 V", "5 V", "14 V"],
        right: 1,
        replies: [
          "No, but close. There are 4 V between the two, but the red one is at the lower place. So a − comes before it.",
          "Right. The red place minus the black place: 5 − 9 = −4 V. The red one is 4 V below the black one.",
          "No, it would be 5 V if the black one were at ground. Here it is at A, and that is higher than B.",
          "No, they are not added. A meter says how much higher one place is than the other. How much is between 9 V and 5 V?",
        ],
      },
      {
        name: "The servo stands still",
        ask: "The servo does not move. What do you do?",
        how: ["A servo is a motor that goes to the angle it is told. The brain gives the signal, and the brain runs on a laptop's USB. The servo's current comes from four batteries of its own.", "The signal is right, and the batteries are full."],
        options: ["Join the batteries' + to the brain's 5 V", "Join the batteries' − to the brain's GND", "Put in stronger batteries"],
        right: 1,
        replies: [
          "No. The servo still does not know from where to measure. And it is dangerous: USB has 5 V, the batteries 6 V. If the two − are joined later as well, the batteries force a current into the USB.",
          "Right. Now both measure from the same 0, and the signal has its way back. Just this happened to somebody in the Arduino forum: one wire, and the servo moved.",
          "No, the batteries are not too weak. The servo measures the signal from its own ground, and that still has nothing to do with the brain's ground.",
        ],
      },
      {
        name: "How far it rises",
        ask: "By how many volts does the brain's ground rise?",
        how: ["A larger robot. Motors and brain go back to the battery through the same ground wire. 8 A flow in it, and its resistance is 0.05 Ω."],
        unit: "V",
        replies: {
          right: "Right. 8 × 0.05 = 0.4 V. All that the brain measures is too low by that much now.",
          divided: "No, do not divide, multiply. V = I × R: the current times the Ω of the wire.",
          point: "No, the digits are right, but the point is in the wrong place. Work out 8 × 0.05 once more.",
          wrong: "No. How many volts fall in the wire? V = I × R, the current is 8 A, the wire has 0.05 Ω.",
          empty: "Write a number.",
        },
      },
      {
        name: "Which one is better",
        ask: "Which wiring leaves the brain in peace?",
        how: ["Motors and brain both have to get back to the battery's −. The wheels are just starting, and the motors take 3 A. Each long wire has 0.2 Ω."],
        options: ["Motors to battery, brain to motors", "Brain to battery, motors to brain", "Both straight to the battery"],
        right: 2,
        replies: [
          "No. 3 A flow in the wire from the motors to the battery, so the motors' end rises by 0.6 V. The brain is joined right there, so it rises too.",
          "No. All the motors' current comes back through the brain's wire: 3 × 0.2 = 0.6 V. So far the brain rises.",
          "Right. Only the brain's own small current flows in its wire. The motors' end rises by 0.6 V, but that does not move the brain.",
        ],
      },
    ],
    build: [
      {
        name: "What you need",
        title: "What you need",
        lines: [
          "Only a second battery holder is new, for two AA. You have all the rest from the lessons before.",
          "Battery 1 is the brain here, and battery 2 the driver. The signal is a wire from battery 1's +, so here it has 6 V. An LED stands in the place of the driver's pin. Battery 2 gives nobody any current here. It is there so that the driver's side has a ground of its own.",
          "In the end you run the motor, and measure how many volts fall even in a short wire. As before, each clip lead joins a probe to a loose wire.",
        ],
      },
      {
        name: "Two batteries",
        title: "Two batteries, not joined",
        lines: ["The two upper rails are for battery 1, the two lower ones for battery 2."],
        warning: "Never let + and − of one battery touch. That is a short circuit, and it gets very hot.",
        ticks: [
          "Battery 1: its + into the upper + rail, its − into the upper − rail.",
          "Battery 2: its + into the lower + rail, its − into the lower − rail.",
          "Meter: black lead into COM, red one into VΩmA. Dial to V, or 20.",
          "The black clip's wire into the lower − rail, the red one into the upper + rail.",
        ],
        after: ["Red is at battery 1's +, black at battery 2's −."],
        ask: "What does it show?",
        unit: "V",
        replies: {
          right: "Right, 0 or close to it. Battery 1's + is 6 V above its own −, but there is no loop with battery 2, so no current flows through the meter.",
          joined: "That is all of battery 1! Is the black clip's wire in the upper − rail? It belongs into the lower one.",
          second: "That looks like battery 2. The red clip's wire does not go into the lower + rail, but into the upper one.",
          off: "It should be close to 0 here. Check one by one which rail each of the wires is in.",
          empty: "Write a number.",
        },
      },
      {
        name: "Join the grounds",
        title: "Now one wire, from − to −",
        lines: ["The meter stays just where it is. Only one wire goes in."],
        ticks: ["One end of a wire into the upper − rail, the other end into the lower − rail."],
        ask: "What does it show now?",
        unit: "V",
        replies: {
          right: "There it is, the whole voltage of battery 1. A wire that is not even at the red probe has made it possible to measure. This is the ground wire.",
          none: "Still 0? Are both ends of the wire in a − rail, one above, one below? Push them in firmly.",
          off: "It should be the voltage of battery 1, about 5 to 6.5. With rechargeable batteries it is near 4.8. Check the wires.",
          empty: "Write a number.",
        },
        remember: "before you measure or send anything between two batteries, join − and −.",
      },
      {
        name: "An LED as the signal",
        title: "Does a signal arrive without ground?",
        lines: ["The LED is the driver's pin here: its signal comes from battery 1, and it leads to battery 2's −. Guess before the last step what it will do."],
        ticks: [
          "Take both clips' wires out of the breadboard.",
          "The 330 Ω: its legs into G5 and G10.",
          "The LED: long leg into F10, short leg into E10.",
          "A wire from A10 to the lower − rail.",
          "The signal: a wire from the upper + rail to J5. The LED shines.",
          "Now pull out the ground wire.",
        ],
        ask: "What does the LED do?",
        options: ["It goes out", "It gets a little dimmer", "It shines on"],
        right: 0,
        replies: [
          "Right. Signal wire, resistor and LED are all as before. Only the way back to battery 1 is gone, so there is no current. Put the wire in again, and the LED shines again.",
          "No, it should go out altogether. Is one end of the ground wire still in, or does it touch something?",
          "No, it should go out. Then there is another way back: is the wire of A10 in the upper − rail? It belongs into the lower − rail.",
        ],
      },
      {
        name: "Put in the motor",
        title: "The motor comes back there too",
        lines: ["Now a motor in the place of the LED, with more than ten times the current. As with the LED, the current comes from battery 1, goes to the driver's − rail, and comes back through the ground wire. In a robot you would avoid just that! Here we do it to measure it."],
        ticks: [
          "Take one cell out of battery 1, so that nothing can be shorted. Then take out the resistor, the LED and their two wires.",
          "Put the ground wire in again, from the upper − rail to the lower − rail.",
          "One wire of the motor into the upper + rail, the other into the lower − rail.",
          "Put the cell back. The motor turns.",
        ],
        after: ["Do volts fall even in this short wire? You measure it on the next screen."],
      },
      {
        name: "How far ground rises",
        title: "The volts in the ground wire",
        lines: ["The meter goes to the two ends of the ground wire. A rail is one node, so any hole will do."],
        warning: "Soon you will hold the wheel. One second at most: a blocked motor gets hot.",
        ticks: [
          "Turn the dial to the smallest V: 200m, or 2.",
          "The black clip's wire into the upper − rail, the red one into the lower − rail.",
        ],
        after: ["At 2 the meter shows 0.012 for 12 mV."],
        ask: "Wheel turning freely:",
        unit: "mV",
        replies: {
          right: "Right, a few mV fall even here: 0.16 A × 0.06 Ω = 0.01 V, or 10 mV. Now hold the wheel for a second: the current grows to 1.5 A, and the number jumps, here to about 90 mV.",
          volts: "That looks like V. Times 1000 it is mV.",
          none: "0? Does the motor turn? Is the dial at the smallest V? At 20 this cannot be seen.",
          loose: "That is a lot for a short wire. Perhaps its end sits loosely in the rail. Push it in.",
          whole: "That looks like the voltage of the battery. Is the red clip's wire in the + rail? It belongs into the lower − rail.",
          empty: "Write a number.",
        },
        remember: "ground is a wire too, and all wires have some Ω.",
        sources: [
          `Ground is the place of a circuit from which volts are measured: <a href="${GROUND}">Wikipedia</a>. The GND of USB: <a href="${USB}">Wikipedia</a>. The three wires of a servo, signal, + and ground: <a href="${SERVO}">Wikipedia</a>.`,
          `The driver is a DRV8833: 150 kΩ from its pin to ground, sure of a 1 from 2 V on, 2.7 to 10.8 V for the motor: <a href="${DRIVER}">data sheet by TI</a>. 0.022 mA: calculated from it.`,
          `That a signal is misread when ground rises, and how to work it out with V = I × R: <a href="${SHIFT}">a paper by TI</a>. Our calculation was checked with its example.`,
          `1 m of wire: the thin one is 28 AWG, 0.213 Ω, the thick one 18 AWG, 0.021 Ω: <a href="${GAUGE}">Wikipedia</a>. We take 0.2 and 0.02.`,
          `The yellow motor takes 1.5 A when blocked on 6 V, and 0.15 to 0.16 A when it turns freely: measured by <a href="${MOTOR}">Adafruit</a>. In the moment when it starts, a motor takes as much as a blocked one, so two of them take 3 A.`,
          "The brain's 0.1 A, the light sensor's 1.3 V, and how long the start takes: assumed. The picture shows it slowly, in truth it is a small part of a second. The 10 mV in the picture of Build: calculated, with an assumed 0.06 Ω.",
          `The servo that moved as soon as its ground was joined: <a href="${FORUM}">Arduino forum</a>, one person's report. 1 or 10 MΩ inside a meter: <a href="${METER}">Wikipedia</a>. Which holes are joined: <a href="${BOARD}">the drawing of the BusBoard BB400</a>.`,
        ],
      },
    ],
  },
};
