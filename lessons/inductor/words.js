// Every word of this lesson, in both languages. The two say the same: whoever changes one changes the other.
//
//   [on:Close the switch]   words that can be pressed: they do something in the picture
//   {volts}                 a number that the picture gives back
//
// `right` names the reply that is right. `aside` is folded: a question that some will ask, and its answer.

const MAGNET = "../magnet-and-current/";
const LOOP = "../kcl-and-kvl/";
const REST = "../comes-to-rest/";
const POWER = "../energy-and-power/";
const OPENSTAX = "https://openstax.org/books/university-physics-volume-2/pages/14-4-rl-circuits";
const BUCK = "https://www.ti.com/lit/ds/symlink/tps62130.pdf";
const FAULHABER = "https://www.faulhaber.com/fileadmin/Import/Media/EN_2224_SR_DFF.pdf";
const OMRON = "https://www.farnell.com/datasheets/3208156.pdf";
const PASCHEN = "https://en.wikipedia.org/wiki/Paschen%27s_law";
const CHIP = "https://www.espressif.com/sites/default/files/documentation/esp32-s3_datasheet_en.pdf";
const CELL = "http://www.batteryspace.com/prod-specs/GEV-E91.pdf";
const BOURNS = "https://www.bourns.com/docs/Product-Datasheets/rlb.pdf";
const KINGBRIGHT = "https://www.kingbrightusa.com/images/catalog/SPEC/WP7113QWC-D.pdf";
const BLONDEL = "https://nvlpubs.nist.gov/nistpubs/Legacy/RPT/nbsreport4830.pdf";

export const WORDS = {
  bn: {
    title: "Inductor",
    names: {
      battery: "battery", coil: "coil", switch: "switch", ends: { start: "শুরু", end: "শেষ" }, here: "এখানকার voltage", under: "0 V-এর অনেক নিচে", jumps: "> 300 V", against: "বাধা দেয়", wheel: "ভারী চাকা = coil", tap: "tap", milli: "সময়, ms", amps: "current, A", onCoil: "coil-এর voltage, V", end: "শেষে", long: "লম্বা",
      sizes: [["chip-এর পাশের coil", "0.0000022 H"], ["ছোট motor-এর ভেতরে", "0.000046 H"], ["আমাদের উদাহরণ", "0.1 H"], ["6 V relay-র ভেতরে", "0.17 H"]], tenfold: ["এই ছবির", "দশ গুণ উঁচু"],
      comes: "magnet কাছে আসে", goes: "magnet দূরে যায়", fieldGrows: "field বাড়ে", fieldFades: "field কমে", steady: "field একই থাকে", none: "field নেই",
      voltsOf: "capacitor: voltage", ampsOf: "coil: current", heads: ["", "capacitor", "coil"], sides: [["স্থির রাখে", "voltage", "current"], ["শুরুতে যেন", "তার", "ফাঁকা"], ["শেষে যেন", "ফাঁকা", "তার"], ["τ", "R × C", "L ÷ R"], ["হঠাৎ কেটে দিলে", "voltage থাকে", "voltage লাফায়"]],
    },
    kit: { cell: ["একটা AA cell", "একটার holder-এ"], coil: ["Inductor, 10 mH", "গায়ে 103 লেখা"], parts: ["22 Ω, 2টা", "লাল, লাল, কালো"], lamp: ["সাদা LED, 2টা", "স্বচ্ছ, 5 mm"], meter: ["Multimeter", "Ω আর V মাপে"], board: ["Breadboard", "সব জোড়া লাগে এখানে"] },
    learn: [
      {
        name: "Switch খুলে দাও",
        title: "Coil-এর switch খুললে voltage কী করে?",
        lines: [
          "একটা <b>coil</b> দিয়ে current চলছে। Coil মানে অনেক পাকে জড়ানো তার। প্রতিটা motor-এ থাকে, প্রতিটা <b>relay</b>-তেও: এমন switch, যাকে একটা coil টেনে চালু করে। আলাদা part হলে তার নাম <b>inductor</b>। পাশের দাগগুলো তার field।",
          "Battery 6 V। Switch-এর ঠিক ওপরের গোল দাগটা দেখো। সেখানে এখন 0 V, কারণ চালু switch তাকে battery-র − এর সাথে জুড়ে রেখেছে।",
        ],
        ask: "Switch খুলছে। গোল দাগের voltage কী করবে?",
        options: ["0 V-ই থাকবে", "6 V হবে", "6 V-এর অনেক ওপরে যাবে"],
        right: 2,
        replies: [
          "না, দেখো: কয়েক শ volt-এ লাফ দেয়, সাথে আগুনের ফুলকি। তারপর গিয়ে battery-র 6 V-এ থামে।",
          "শেষে তাই হয়। কিন্তু তার আগে কয়েক শ volt-এ লাফ দেয়, সাথে আগুনের ফুলকি।",
          "ঠিক। এক মুহূর্তের জন্য কয়েক শ volt, সাথে আগুনের ফুলকি। তারপর 6 V-এ থামে।",
        ],
        remember: "coil-এর current হঠাৎ থামালে voltage লাফ দেয়। শেষে এই লাফ দিয়ে তুমি একটা LED-তে ঝলক দেবে।",
      },
      {
        name: "Field বদলায়",
        title: "থেমে থাকা তারে কি voltage হয়?",
        lines: [
          `<a href="${MAGNET}?bn#learn-9">“Magnet and current”</a>-এ তার নড়েছিল field-এর সামনে দিয়ে, আর voltage পেয়েছিল। এখানে তার থেমে আছে, field যায় তার ওপর দিয়ে। ফল একই।`,
          "[magnet:Magnet নড়ে]: কাছে এলে meter-এর কাঁটা এক দিকে হেলে, দূরে গেলে অন্য দিকে। Magnet থেমে থাকলে কাঁটা 0-তে।",
          "[coil:Magnet নয়, আরেকটা coil]: current চললে coil নিজেই magnet। Switch চালু করলে তার field বাড়তে বাড়তে ডানের coil-এর ভেতর দিয়ে যায়। খুললে field কমে মিলিয়ে যায়। দুবারই কাঁটা হেলে, অথচ কিছুই নড়ে না।",
        ],
        remember: "field বদলালে coil-এ voltage হয়। Field একই থাকলে হয় না।",
      },
      {
        name: "নিজেরই বিরুদ্ধে",
        title: "Coil নিজের field-ও টের পায়",
        lines: [
          "এবার coil একটাই। তার field তার নিজের পাকগুলোর ভেতর দিয়েও যায়। তাই নিজের current বদলালে সে নিজের থেকেই voltage পায়। [on:Switch চালু করো], আর দেখো 100 গুণ ধীরে।",
          "Current বাড়তে শুরু করে। তাই field বাড়ে। তাই coil-এ একটা voltage হয়, আর সেটা বাড়তে থাকা current-কে বাধা দেয়। ওটাই তীরটা।",
          "বাধা কেন? সাহায্য করলে current নিজে নিজেই বাড়তো, দ্রুত থেকে আরও দ্রুত, শূন্য থেকে energy নিয়ে। সেটা হয় না।",
          "Current-কে সে থামাতেও পারে না, শুধু দেরি করায়: কিছু না বাড়লে বাধাও থাকে না। Current স্থির হলে field-ও স্থির, তীরটা আর নেই।",
        ],
        remember: "coil নিজের current-এর প্রতিটা বদলে বাধা দেয়। স্থির current-এ সে কিছুই করে না।",
        aside: ["এই নিয়মের কি নাম আছে?", "Lenz's law: যা coil-এর field বদলায়, coil সব সময় তাতে বাধা দেয়। বইয়ে এই নামেই পাবে।"],
      },
      {
        name: "ভারী একটা চাকা",
        title: "পানিতে দেখো: ভারী একটা চাকা",
        lines: [
          "ভরা tank হলো battery, সরু pipe হলো circuit-এর 10 Ω। নতুন জিনিস pipe-এর ভেতরে একটা ভারী চাকা: সেটাই coil। চাকা না ঘুরিয়ে পানি পার হতে পারে না।",
          "Tap হলো switch, কিন্তু কথাটা উল্টো: খোলা tap মানে চালু switch। [on:Tap খোলো]। চাকা ঘুরতে শুরু করে ধীরে, তাই প্রথমে পানি আসে কম। একবার পুরো গতিতে উঠলে সে আর কিছু আটকায় না।",
          "চাকা কত ভারী, coil-এর বেলায় তার নাম <b>inductance</b>। লেখে L, মাপে <b>henry</b>, H। 1 mH মানে 0.001 H।",
        ],
        sliders: { milli: "Inductance, L" },
        after: ["একটা জায়গায় মেলে না: চাকা পানি ছাড়াও ঘুরতে পারে। Coil-এর field থাকে শুধু যতক্ষণ তার current থাকে।"],
        remember: "L বলে চাকা কত ভারী। যত বেশি henry, current তত ধীরে বদলায়।",
      },
      {
        name: "Current-এর রেখা",
        title: "Current কীভাবে বাড়ে?",
        lines: [
          `[on:Switch চালু করো]। Battery-র 6 V ভাগ হয় 10 Ω আর coil-এর মাঝে, <a href="${LOOP}?bn">KVL</a> তাই বলে।`,
          "প্রথম মুহূর্তে কোনো current নেই, তাই 10 Ω নেয় 0 V। পুরো 6 V পড়ে coil-এর ওপর। সে তখন যেন একটা ফাঁকা।",
          "Current যত দ্রুত বাড়ে, coil তত বেশি volt দিয়ে বাধা দেয়। তাই coil-এর জন্য যত volt থাকে, current ঠিক ততটা দ্রুতই বাড়ে: 6 V-এ দ্রুত, 3 V-এ তার অর্ধেক। আর current যত বাড়ে, 10 Ω তত বেশি volt নেয়, coil-এর জন্য তত কম থাকে।",
          `শেষে চলে 6 V ÷ 10 Ω = 0.6 A, আর coil-এ 0 V। সে তখন যেন একটা তার। এটা আবার <a href="${REST}?bn#learn-2">চায়ের সেই রেখা</a>। ফুটকি দেওয়া দাগে τ, 10 ms (0.01 s): 63% হয়ে গেছে।`,
        ],
        remember: "coil শুরুতে ফাঁকার মতো, শেষে তারের মতো। Capacitor ঠিক উল্টো।",
      },
      {
        name: "τ = L ÷ R",
        title: "কত সময় লাগে? L ÷ R",
        lines: ["L বেশি মানে চাকা ভারী, তাই সময় বেশি। আর R, মানে circuit-এর ohm, বেশি হলে? Capacitor-এ তাতেও বেশি সময় লাগতো। এখানে করে দেখো:"],
        sliders: { milli: "L", ohms: "R" },
        formula: "τ = L ÷ R",
        sum: [["{henry} H ÷ {ohms} Ω", "= {long} s, মানে {ms} ms"], ["শেষে: 6 V ÷ {ohms} Ω", "= {most} A"]],
        after: ["এখানে R বেশি হলে সময় কম। শুরুটা একই রকম দ্রুত, কারণ প্রথমে পুরো 6 V coil-এর ওপর। কিন্তু শেষে current কম, তাই সেখানে পৌঁছায় আগে। 5τ পরে ধরা যায় শেষ।"],
        remember: "τ = L ÷ R। mH ÷ Ω করলে উত্তর আসে ms-এ।",
        aside: ["H ÷ Ω করলে second আসে কেন?", "1 H এতটা ভারী যে 1 V তার current-কে 1 s-এ 1 A বাড়াতে পারে। তাই H মানে প্রতি A-তে V × s, আর Ω মানে প্রতি A-তে V। ভাগ করলে V আর A কেটে যায়, থাকে s।"],
      },
      {
        name: "কোন মাথা উঁচু",
        title: "Coil-এর কোন মাথা উঁচু?",
        lines: [
          `Loop-টা খুলে একটা রেখা করা, <a href="${LOOP}?bn#learn-4">KVL</a>-এর মতো: ডানে মানে current-এর সাথে হাঁটা, ওপরে মানে voltage। প্যাঁচানো অংশটা coil।`,
          "[start:এইমাত্র switch চালু হলো]: coil current-কে বাধা দেয়, resistor-এর মতো, তাই তার ভেতরে voltage নামে। যে মাথায় current ঢোকে, সেটা উঁচু, সেটাই +।",
          "[steady:একটু পরে]: current স্থির, coil সমান হয়ে শুয়ে আছে। পুরো 6 V নেয় 10 Ω।",
        ],
        ask: "এবার switch খুলছে, current শেষ হবে। Coil-এর ভেতরে voltage তখন কোন দিকে যায়?",
        options: ["আবার নামে", "সমান থাকে", "ওপরে ওঠে"],
        right: 2,
        replies: [
          "না, ওপরে ওঠে। নামে current বাড়ার সময়। এই current শেষ হতে চলেছে, coil এই বদলেও বাধা দেয়: current-কে সামনে ঠেলে, battery-র মতো। তাই এখন switch-এর দিকের মাথাটা উঁচু। এখানে current থামাতে switch-এর 5 ms লাগে। ততক্ষণ current চলে, আর coil 12 V বানায়: হিসাবটা পরের screen-এ।",
          "না, ওপরে ওঠে। সমান থাকে শুধু স্থির current-এ। এই current শেষ হতে চলেছে, coil এই বদলে বাধা দেয়: current-কে সামনে ঠেলে, battery-র মতো। তাই এখন switch-এর দিকের মাথাটা উঁচু। এখানে current থামাতে switch-এর 5 ms লাগে। ততক্ষণ current চলে, আর coil 12 V বানায়: হিসাবটা পরের screen-এ।",
          "ঠিক। Current শেষ হতে চলেছে, coil এই বদলে বাধা দেয়: current-কে সামনে ঠেলে, battery-র মতো। তাই + আর − জায়গা বদলেছে, এখন switch-এর দিকের মাথাটা উঁচু। এখানে current থামাতে switch-এর 5 ms লাগে। ততক্ষণ current চলে, আর coil 12 V বানায়: হিসাবটা পরের screen-এ।",
        ],
        remember: "current বাড়ার সময় coil-এর + সেখানে, যেখানে current ঢোকে। কেটে দিলে + সেখানে, যেখানে current বের হয়।",
      },
      {
        name: "কত উঁচু",
        title: "কত উঁচুতে লাফ দেয়?",
        lines: [
          "L বেশি মানে field বেশি। 0.6 A শেষ হলে যত বেশি field মিলায়, আর যত দ্রুত, voltage তত বেশি।",
        ],
        sliders: { stop: "থামার সময়" },
        formula: "V = L × current-এর বদল ÷ সময়",
        sum: [["0.1 H × 0.6 A ÷ {secs} s", "= {volts} V"]],
        after: [
          "[snap:দ্রুত একটা switch], 0.1 ms: তাতে 600 V হতো! কিন্তু প্রায় 330 V থেকে ছোট ফাঁকার বাতাস আর current আটকাতে পারে না: আগুনের ফুলকি হয়ে সে আরও এক মুহূর্ত চলে।",
          "[water:পানিতে দেখো]: tap বন্ধ, ভারী চাকা ঘুরতেই থাকে, আর কাচের নলে পানি ছিটকে ওঠে।",
        ],
        remember: "সময় অর্ধেক, লাফ দ্বিগুণ।",
        aside: ["1 H ঠিক কতটা?", "Current 1 s-এ 1 A বদলালে 1 H-এর coil-এ 1 V হয়। Henry এভাবেই ঠিক করা, তাই formula শুধু গুণ করে: henry দ্বিগুণ, volt-ও দ্বিগুণ।"],
      },
      {
        name: "কী ভাঙে",
        title: "এই লাফ কী নষ্ট করে?",
        lines: [
          "[contact:Switch]: প্রতিবার খুললে আগুনের ফুলকি। তাতে তার ধাতু একটু একটু করে পোড়ে।",
          `[chip:Chip], যখন সে coil চালু আর বন্ধ করে: 3.3 V-এর একটা chip সয় <a href="${CHIP}">বড়জোর 3.6 V</a>। একটা লাফই তাকে শেষ করতে পারে।`,
          "[hand:আঙুল], যদি দুই খালি মাথা ধরা অবস্থায় তারা আলাদা হয়: current চলে তোমার ভেতর দিয়ে। 6 V-এর ছোট coil-এ সাধারণত একটা খোঁচা লাগে, দরজার হাতল থেকে যেমন লাগে। বড় coil বা motor-এ ব্যথা লাগতে পারে। আর দেয়ালের socket-এর কিছুতেই হাত নয়।",
          "তাই current চলার সময় coil বা motor-এর তার কখনো টেনে খুলো না, আর একা chip দিয়ে কখনো coil চালিও না। প্রতিকার একটা ছোট part, সে current-কে চলার একটা পথ দেয়: “Flyback diode” lesson।",
        ],
        remember: "coil-কে যে চালু আর বন্ধ করে, coil-এর লাফ থেকে তাকে বাঁচাতে হয়।",
        aside: ["Coil এটা পায় কোথা থেকে?", `নিজের field থেকে, সেখানে <a href="${POWER}?bn">energy</a> জমা থাকে: ½ × L × I × I, I মানে current। আমাদেরটায়: 0.5 × 0.1 × 0.6 × 0.6 = 0.018 J, 6 V-এ 1000 µF capacitor-এ যতটা ছিল ততটাই। অল্প, কিন্তু বের হয় একবারে।`],
      },
      {
        name: "Capacitor-এর পাশে",
        title: "Capacitor-এর পাশে coil",
        lines: [
          "একটাই switch দুটোকে চালু করে। রেখা দুটো একই, শুধু বাঁয়ে বাড়ে voltage, আর ডানে current।",
          "Capacitor একটা tank: তার পানি হঠাৎ উঁচু হতে পারে না। Coil একটা ভারী চাকা: সে হঠাৎ গতি পায় না, হঠাৎ থামেও না।",
          "প্রথম screen-এ voltage কেন লাফ দিয়েছিল, এখন তুমি বলতে পারো: switch চাকাটাকে এক মুহূর্তে থামাতে চেয়েছিল, আর চাকা সামনে ঠেলেছে।",
        ],
        remember: "capacitor স্থির রাখে তার voltage, coil স্থির রাখে তার current।",
        sources: [
          `আমাদের coil, 0.1 H আর 10 Ω, আর switch-এর 0.1 ms ধরে নেওয়া। Learn আর Practice-এর সব current আর voltage হিসাব করা, মাপা নয়। রেখার নিয়ম, আর যে উদাহরণটা আমাদের test আবার করে: <a href="${OPENSTAX}">OpenStax</a>।`,
          `মাপ: 2.2 µH <a href="${BUCK}">Texas Instruments-এর TPS62130</a>-এর পাশে, 46 µH <a href="${FAULHABER}">Faulhaber-এর 2224 006 SR</a>-এ, 0.17 H <a href="${OMRON}">Omron-এর 6 V MY relay</a>-তে, টেনে বন্ধ করা অবস্থায় 0.33 H।`,
          `বাতাসে ফুলকির জন্য সবচেয়ে কম voltage, 327 V: <a href="${PASCHEN}">Wikipedia</a>। সাধারণত একটা খোঁচা লাগে, এটা আমাদের বিচার: 0.018 J দরজার হাতলের জোরালো একটা ফুলকির কাছাকাছি।`,
          `3.6 V এসেছে <a href="${CHIP}">Espressif-এর ESP32-S3</a>-এর data sheet থেকে।`,
        ],
      },
    ],
    practice: [
      {
        name: "τ কত?",
        ask: "একটা coil 50 mH, আর circuit-এ 20 Ω। τ কত ms?",
        how: "τ = L ÷ R। 50 mH = 0.05 H।",
        unit: "ms",
        replies: {
          right: "ঠিক। 50 mH ÷ 20 Ω = 2.5 ms। 5τ পরে, মানে 12.5 ms-এ, ধরা যায় শেষ।",
          seconds: "এটা second-এ। 0.0025 s মানে 2.5 ms।",
          times: "না, তুমি গুণ করেছো। সেটা capacitor-এর নিয়ম। Coil-এ L ÷ R।",
          turned: "না, এটা R ÷ L। উল্টে দাও: L ÷ R।",
          five: "এটা 5τ, শেষ হতে যত সময়। প্রশ্ন ছিল τ।",
          wrong: "না। 0.05 H ÷ 20 Ω করলে second আসে। তারপর ms করো।",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "Switch এবার ওপরে",
        ask: "এবার switch coil-এর ওপরে। সে খুলছে। ওই মুহূর্তে coil-এর + কোথায়?",
        how: "Current coil দিয়ে নিচে নামে। শেষ হতে গেলে coil কী করে?",
        options: ["ওপরের মাথায়", "নিচের মাথায়", "কোথাও না, 0 V"],
        right: 1,
        replies: [
          "না, নিচের মাথায়। Coil current-কে সামনে ঠেলে, মানে নিচে, নিচের মাথা দিয়ে বাইরে। Battery-রও + সেখানে, যেখান দিয়ে current বের হয়। ওপরের মাথা লাফ দেয় 0 V-এর অনেক নিচে, battery-র − এর চেয়েও নিচু।",
          "ঠিক। Coil current-কে সামনে ঠেলে, মানে নিচে। যেখান দিয়ে current বের হয় সেখানেই তার +, battery-র মতো। ওপরের মাথা লাফ দেয় 0 V-এর অনেক নিচে, battery-র − এর চেয়েও নিচু।",
          "না, 0 V শুধু স্থির current-এ। এখন current শেষ হতে চলেছে, coil তাকে নিচের দিকে ঠেলে। তাই + নিচের মাথায়।",
        ],
      },
      {
        name: "কত volt",
        ask: "30 mH-এর একটা coil দিয়ে 0.5 A চলছে। একটা switch সেটা 0.1 ms-এ থামায়। Coil কত volt বানায়?",
        how: "V = L × current-এর বদল ÷ সময়। 30 mH = 0.03 H, 0.1 ms = 0.0001 s।",
        unit: "V",
        replies: {
          right: "ঠিক। 0.03 × 0.5 ÷ 0.0001 = 150 V, অথচ battery হয়তো মাত্র 5 বা 6 V।",
          milli: "প্রায়, কিন্তু একটা milli বাদ গেছে। H আর s বসাও: 0.03 H আর 0.0001 s।",
          zeros: "প্রায়, কিন্তু শূন্যে গোলমাল। 0.03 × 0.5 = 0.015। তারপর 0.0001 দিয়ে ভাগ।",
          wrong: "না। 0.03 H × 0.5 A ÷ 0.0001 s।",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "Chip মরে যায়",
        ask: "একটা chip একটা relay চালু আর বন্ধ করে। চালু করলে সব ঠিক। প্রথমবার বন্ধ করতেই chip শেষ। কেন?",
        how: "Current শেষ হতে গেলে relay-র coil কী করে?",
        options: ["Relay বেশি current টানে", "Coil-এর voltage লাফ দেয়, chip সেটা খায়", "Battery-র voltage বেশি"],
        right: 1,
        replies: [
          "না, তাহলে relay চালু থাকতেই সে মরতো। সে মরে current শেষ হওয়ার সময়: coil-এর voltage লাফ দেয়, chip সেটা খায়।",
          "ঠিক। Coil তার current-কে সামনে ঠেলে, আর এক মুহূর্তের জন্য ঠিক chip-এর গায়ে কয়েক শ volt বানায়। সেটা কীভাবে ধরে, তা আছে “Flyback diode” lesson-এ।",
          "না, battery সব সময় একই। নতুন কিছু আসে শুধু current শেষ হওয়ার সময়: coil-এর voltage লাফ দেয়, chip সেটা খায়।",
        ],
      },
    ],
    build: [
      {
        name: "যা যা লাগবে",
        title: "1.5 V-এর এক cell, আর 3 V-এর LED ঝলক দেয়",
        lines: [
          "সাদা LED-র লাগে প্রায় 3 V, তাই একটা AA cell তাকে জ্বালাতে পারে না। Coil-এর লাফ পারে। সবটা হিসাব করা, হাতে কেউ এখনো বানিয়ে দেখেনি। তাই কিছু না দেখলে কী করবে, সেটা পরের এক screen-এ আছে।",
        ],
        ticks: [
          "একটা AA cell, একটার holder-এ, লাল আর কালো তার সহ। চারটার holder নয়।",
          "10 mH-এর একটা inductor, দুই পা-ওয়ালা: এটাই আমাদের coil। গায়ে 103 মানে 10000 µH, মানে 10 mH। 4.7 থেকে 22 mH হলেও চলে।",
          "দুটো স্বচ্ছ সাদা LED, বা নীল। লাল নয়: তার লাগে মাত্র 2 V, তাই কম দেখা যায় coil কী পারে।",
          "22 Ω-এর দুটো resistor (লাল, লাল, কালো): একটা current কম রাখে, অন্যটা শেষের একটা পরীক্ষার জন্য। একটা breadboard, একটা multimeter।",
        ],
      },
      {
        name: "সব জায়গামতো",
        title: "Coil আর দুটো LED বসাও",
        lines: ["+ আর − rail হলো coil-এর দুই মাথা, rail-এর যেকোনো গর্ত চলে। LED দুটো তাদের মাঝে উল্টো মুখে, কারণ LED-তে current ঢোকে শুধু লম্বা পা দিয়ে।"],
        warning: "দুটো LED ছাড়া এই coil-এ current নয়: লাফটা ওরাই প্রায় 3 V-এ ধরে, নইলে কয়েক শ volt হতে পারে। Motor নয়, নিজের বানানো coil নয়, দ্বিতীয় cell-ও নয়: LED-র জন্য সেটা বেশি হতে পারে।",
        ticks: [
          "Holder খালি। 22 Ω বসাও J3 আর + rail-এ।",
          "প্রথম LED: লম্বা পা + rail-এ, ছোট পা − rail-এ।",
          "দ্বিতীয় LED উল্টো করে: লম্বা পা − rail-এ, ছোট পা + rail-এ।",
          "Inductor, যেকোনো দিকে: + rail আর − rail-এ।",
          "Holder-এর কালো তার − rail-এ। লাল তারটা খোলা থাকে।",
          "আরেকবার দেখো: একটা LED-র লম্বা পা + এ, অন্যটার − এ।",
        ],
      },
      {
        name: "Coil কত ohm",
        title: "তোমার coil কত ohm?",
        lines: ["Current স্থির থাকলে coil শুধু একটা তার, আর লম্বা সরু তারের কিছু ohm থাকে। Holder এখনো খালি।"],
        ticks: [
          "Meter: কালো lead COM-এ, লাল lead VΩmA-তে। Dial Ω-তে, 200 থাকলে সেখানে।",
          "দুই probe coil-এর দুই পায়ে ধরো, পড়ো, আর slider সেখানে আনো। 12 থেকে 40 Ω স্বাভাবিক।",
        ],
        sliders: { own: "আমার coil" },
        after: ["পরে current যাবে 22 Ω দিয়ে, তারপর তোমার coil দিয়ে, তাই তাদের ohm যোগ হয়।"],
        ask: "1.5 V থেকে কত mA চলবে?",
        unit: "mA",
        replies: {
          right: "ঠিক। 1.5 V ÷ (22 Ω + coil-এর ohm), তারপর × 1000 করলে mA। এক মুহূর্তের জন্য LED এটা ভালোই সয়।",
          amps: "এটা A-তে। × 1000 করলে mA।",
          half: "না, একটা বাদ গেছে। 22 Ω আর coil-এর ohm যোগ হয়।",
          wrong: "না। আগে 22 + তোমার coil-এর ohm। তারপর 1.5-কে সেটা দিয়ে ভাগ, আর × 1000।",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "Current স্থির",
        title: "Current স্থির, coil-এ কত volt?",
        lines: ["Volt = current × ohm। তোমার {own} Ω আর {amps} mA হলে coil-এর ওপর {rests} V। মেলে?"],
        warning: "লাল তার খোলার আগে meter সরিয়ে নাও: কোনো LED আলগা থাকলে লাফটা meter-এ যায়। আর লাফ দেখানোর জন্য meter অনেক ধীর।",
        ticks: [
          "Dial V-তে, 2 বা 20 থাকলে সেখানে।",
          "Holder-এ cell-টা বসাও।",
          "লাল তার F3-তে। দুটো LED-ই অন্ধকার, ওদের লাগে প্রায় 3 V।",
          "Probe দুটো coil-এর পায়ে ধরো, লালটা + rail-এর দিকে। পড়ো।",
          "Probe সরাও, meter বন্ধ করো, দূরে রাখো।",
        ],
        after: ["দশ ভাগের এক ভাগ কম-বেশি ঠিক আছে। Rechargeable cell মাত্র 1.2 V, তাই পাঁচ ভাগের এক ভাগ কম।"],
      },
      {
        name: "ঝলক",
        title: "এবার লাল তারটা টেনে খোলো",
        lines: ["Current coil-এ ঢোকে + rail থেকে, বের হয় − rail-এ। আগে বলো: কোন LED ঝলক দেবে, যার লম্বা পা + এ, নাকি − এ?"],
        warning: "তার টানো শুধু দুটো LED বসানো থাকলে, লাফটা ওরাই ধরে। ধরো তারের আবরণে, খালি মাথায় নয়। লাগিয়ে রাখলে cell ফুরায়।",
        ticks: [
          "ঘর অন্ধকার করো। LED দুটোর গোল মাথার দিকে সোজা তাকাও, প্রায় 30 cm দূর থেকে। এত ছোট ঝলকে চোখের ক্ষতি হয় না।",
          "লাল তারটা টেনে খোলো: একটা ঝলক, খুব ছোট।",
          "আরও ঝলক চাই: তারের খালি মাথাটা J3-তে বসানো 22 Ω-এর পায়ে ঘষো। প্রতিবার ছোঁয়া ছাড়লেই একটা ঝলক।",
        ],
        ask: "কোন LED ঝলক দিলো?",
        options: ["লম্বা পা − এ", "লম্বা পা + এ", "কিছুই দেখিনি"],
        right: 0,
        replies: [
          "ঠিক! Coil তার current-কে সামনে ঠেলে, বের করে − rail-এ। সেখান থেকে ফেরার একমাত্র পথ এই LED। সে প্রায় 3 V থেকে current যেতে দেয়, তাই লাফ ওখানেই থামে, কয়েক শ volt-এ যায় না। তবু 3 V তোমার cell-এর দ্বিগুণ।",
          "পা দুটো আবার দেখো, লম্বাটা +। Coil current বের করে − rail-এ, আর সেখান থেকে ফিরতে দেয় শুধু সেই LED যার লম্বা পা − এ।",
          "এই ক্রমে দেখো। এক: একটা LED-র লম্বা পা সত্যিই − এ তো? না হলে cell খুলে ওই LED-টা ঘোরাও। দুই: cell খোলা রেখে meter-এ coil আগের ohm দেখায়? তিন: সব পা গর্তে শক্ত করে বসেছে, আর cell-এ 1.5 V আছে? তারপর আরও অন্ধকারে আবার ঘষো।",
        ],
        aside: ["কতটা উজ্জ্বল, আর ক্ষতি হয় না কেন?", "এটা হিসাব করা, হাতে কেউ এখনো করে দেখেনি। LED পায় বড়জোর প্রায় 45 mA, প্রায় 0.1 ms ধরে। তোমার চোখের কাছে সেটা 0.003 candela-র একটা স্থির আলোর মতো। একই LED বাতি হিসেবে 3.6 candela, হাজার গুণেরও বেশি। তাই ক্ষতি হয় না। আর আলোটা এত ফিকে যে অন্ধকারে সোজা তাকাতে হয়।"],
      },
      {
        name: "Coil ছাড়া",
        title: "Coil-এর জায়গায় resistor দিলে?",
        lines: ["দ্বিতীয় 22 Ω দিয়েও current চলে, তোমার coil-এর কাছাকাছি। আগে বলো: তার ছাড়লে কোনো LED ঝলক দেবে?"],
        ticks: [
          "লাল তার খোলা। Coil তুলে নাও, আর সেই দুই গর্তেই দ্বিতীয় 22 Ω বসাও।",
          "লাল তারটা আবার J3-র পায়ে ঘষো।",
          "Holder থেকে cell খুলে নাও। কাজ শেষ।",
        ],
        ask: "LED দুটো কী করলো?",
        options: ["কিছুই না", "একটা ঝলক দিলো"],
        right: 0,
        replies: [
          "ঠিক। Resistor-এর কোনো ভারী চাকা নেই। তার ছাড়লেই current শেষ। ঝলকটা এসেছিল coil-এর field থেকে।",
          "তাহলে coil হয়তো এখনো লাগানো। সেটা তোলা হয়েছে, আর তার দুই গর্তে 22 Ω বসেছে?",
        ],
        after: ["তোমার {own} Ω-এর coil, হিসাবে: {amps} mA, আর {flash} ms-এর ঝলক।"],
        sources: [
          `কেউ এটা মাপেনি। হিসাব 1.5 V আর 0.146 Ω-এর cell দিয়ে, <a href="${CELL}">Energizer</a>, আর 10 mH-এর coil দিয়ে, 12 থেকে 39 Ω, <a href="${BOURNS}">Bourns</a>: 44 থেকে 25 mA, 0.13 থেকে 0.07 ms। সেটা L ÷ R-এর চেয়ে ছোট, কারণ LED পুরো সময় 3 V নেয়।`,
          `একটা সাদা LED 20 mA-এ নেয় 3.3 V, সয় 0.1 ms ধরে 150 mA, আর উল্টো দিকে 5 V: <a href="${KINGBRIGHT}">Kingbright</a>। অন্য LED-টা সেটাকে প্রায় 3 V-এর বেশি হতে দেয় না।`,
          `চোখে দেখা যায়? LED-টা 20 mA-এ 3.6 cd। এত ছোট ঝলক চোখের কাছে 12 Ω হলে প্রায় 0.003 cd-র স্থির আলোর মতো, 39 Ω হলে 0.0007 cd, <a href="${BLONDEL}">Blondel আর Rey-র নিয়মে</a>। ফিকে, কিন্তু অন্ধকারে যথেষ্ট, আর ক্ষতির জন্য খুবই কম।`,
          "LED দুটো ছাড়া coil প্রায় 350 থেকে 620 V-এ উঠতে পারতো। হিসাবটা পাকগুলোর মাঝে 50 pF ধরে, আর সেটা ধরে নেওয়া।",
        ],
      },
    ],
  },
  en: {
    title: "Inductor",
    names: {
      battery: "battery", coil: "coil", switch: "switch", ends: { start: "start", end: "end" }, here: "voltage here", under: "far below 0 V", jumps: "> 300 V", against: "works against", wheel: "heavy wheel = coil", tap: "tap", milli: "time, ms", amps: "current, A", onCoil: "voltage on the coil, V", end: "in the end", long: "long",
      sizes: [["coil beside a chip", "0.0000022 H"], ["in a small motor", "0.000046 H"], ["our example", "0.1 H"], ["in a relay for 6 V", "0.17 H"]], tenfold: ["ten times as high", "as this picture"],
      comes: "magnet comes nearer", goes: "magnet goes away", fieldGrows: "field grows", fieldFades: "field fades", steady: "field stays the same", none: "no field",
      voltsOf: "capacitor: voltage", ampsOf: "coil: current", heads: ["", "capacitor", "coil"], sides: [["holds steady", "voltage", "current"], ["at first like", "a wire", "a gap"], ["at last like", "a gap", "a wire"], ["τ", "R × C", "L ÷ R"], ["cut off suddenly", "voltage stays", "voltage jumps"]],
    },
    kit: { cell: ["One AA cell", "in a holder for one"], coil: ["Inductor, 10 mH", "103 is printed on it"], parts: ["22 Ω, two", "red, red, black"], lamp: ["White LED, two", "clear, 5 mm"], meter: ["Multimeter", "reads Ω and V"], board: ["Breadboard", "joins it all"] },
    learn: [
      {
        name: "Switch it off",
        title: "Switch a coil off: what does the voltage do?",
        lines: [
          "A current flows through a <b>coil</b>, a wire that is wound round many times. Every motor has one, and every <b>relay</b>: a switch that a coil pulls shut. As a part of its own it is called an <b>inductor</b>. The lines beside it are its field.",
          "The battery has 6 V. Look at the ring just above the switch. It is at 0 V there, because the closed switch joins it to the battery's −.",
        ],
        ask: "The switch opens. What does the voltage at the ring do?",
        options: ["It stays at 0 V", "It rises to 6 V", "It jumps far above 6 V"],
        right: 2,
        replies: [
          "No, look: it jumps to hundreds of volts, and there is a spark. Only then does it settle at the battery's 6 V.",
          "That is where it ends. But first it jumps to hundreds of volts, and there is a spark.",
          "Right. For a moment there are hundreds of volts, and a spark. Then it settles at 6 V.",
        ],
        remember: "stop the current of a coil suddenly, and its voltage jumps. In the end you will flash an LED with it.",
      },
      {
        name: "A field that changes",
        title: "Can a wire at rest get a voltage?",
        lines: [
          `In <a href="${MAGNET}?en#learn-9">“Magnet and current”</a> a wire moved past a field, and got a voltage. Here the wire rests, and the field moves past it. That does the same.`,
          "[magnet:A magnet moves]: when it comes, the meter's needle swings one way. When it goes, the other way. While it rests, the needle stands at 0.",
          "[coil:No magnet, but a second coil]: a coil with a current is a magnet. Switch it on, and its field grows through the coil on the right. Switch it off, and the field fades. The needle swings both times, though nothing moves.",
        ],
        remember: "a field that changes makes a voltage in a coil. A field that stays the same makes none.",
      },
      {
        name: "Against itself",
        title: "A coil feels its own field",
        lines: [
          "Now there is only one coil. Its field goes through its own turns too. So when its own current changes, it gets a voltage from itself. [on:Close the switch], and see it 100 times slower.",
          "The current begins to grow. So the field grows. So there is a voltage in the coil, and it works against the current that grows. That is the arrow.",
          "Why against? If it helped, the current would grow by itself for ever, with energy out of nothing.",
          "It cannot stop the current either, only slow it down: if nothing grew, nothing would work against it. Once the current is steady, the field is too, and the arrow is gone.",
        ],
        remember: "a coil works against every change of its current. Against a steady current it does nothing.",
        aside: ["Does this rule have a name?", "Lenz's law: a coil always works against what changes its field. In books you meet it under that name."],
      },
      {
        name: "A heavy wheel",
        title: "See it in water: a heavy wheel",
        lines: [
          "The full tank is the battery, the narrow pipe is the 10 Ω of the circuit. New is a heavy wheel, the coil. No water gets by without turning it.",
          "The tap is the switch, only that an open tap is a closed switch. [on:Open the tap]: the wheel is slow to start, so at first little water comes. Once up to speed, it holds nothing up.",
          "How heavy the wheel is, is called <b>inductance</b> in a coil. It is written L and measured in <b>henry</b>, H. 1 mH is 0.001 H.",
        ],
        sliders: { milli: "Inductance, L" },
        after: ["One thing is different: a wheel can turn without water. The field of a coil is there only as long as its current."],
        remember: "L says how heavy the wheel is. The more henry, the more slowly the current changes.",
      },
      {
        name: "The line of the current",
        title: "How does the current grow?",
        lines: [
          `[on:Close the switch]. The 6 V of the battery are shared by the 10 Ω and the coil, as <a href="${LOOP}?en">KVL</a> says.`,
          "In the first moment no current flows yet, so the 10 Ω take 0 V. All 6 V stand on the coil. It is like a gap.",
          "The faster a current grows, the more volts the coil sets against it. So it grows just as fast as the volts left for the coil allow: fast at 6 V, half as fast at 3 V. And the more flows, the more volts the 10 Ω take, and the fewer are left.",
          `In the end 6 V ÷ 10 Ω = 0.6 A flow, and the coil has 0 V. It is like a wire. This is <a href="${REST}?en#learn-2">the line of the tea</a> again. The dotted line is at τ, 10 ms (0.01 s): 63% is done.`,
        ],
        remember: "a coil is like a gap at first, and like a wire in the end. A capacitor is the other way round.",
      },
      {
        name: "τ = L ÷ R",
        title: "How long does it take? L ÷ R",
        lines: ["More L is a heavier wheel, so it takes longer. And more R, the ohms of the circuit? With the capacitor that took longer too. Try it here:"],
        sliders: { milli: "L", ohms: "R" },
        formula: "τ = L ÷ R",
        sum: [["{henry} H ÷ {ohms} Ω", "= {long} s, that is {ms} ms"], ["in the end: 6 V ÷ {ohms} Ω", "= {most} A"]],
        after: ["More R makes it shorter here. The current starts just as fast, because at first all 6 V stand on the coil. But in the end less flows, so it is there sooner. After 5τ it is as good as finished."],
        remember: "τ = L ÷ R. With mH ÷ Ω the answer comes in ms.",
        aside: ["Why do H ÷ Ω give seconds?", "1 H is so heavy that 1 V lets the current grow by 1 A in 1 s. So H is V × s for each A, and Ω is V for each A. Divided, V and A cancel, and s is left."],
      },
      {
        name: "Which end is higher",
        title: "Which end of the coil is higher?",
        lines: [
          `The loop, rolled out into a line, as in <a href="${LOOP}?en#learn-4">KVL</a>: to the right one walks with the current, up is the voltage. The curly piece is the coil.`,
          "[start:Just switched on]: the coil works against the current, as a resistor does, so one goes down in it. The end where the current comes in is higher, it is the +.",
          "[steady:A little later]: the current is steady, and the coil lies level. The 10 Ω take all 6 V.",
        ],
        ask: "Now the switch opens, and the current is to end. Which way does one go in the coil then?",
        options: ["Down again", "Level", "Up"],
        right: 2,
        replies: [
          "No, up. Down is for a current that grows. This one is about to end, and the coil works against that too: it pushes the current on, like a battery. So the end at the switch is higher now. Here the switch takes 5 ms to stop the current. Until then current still flows, and the coil makes 12 V: the next screen works that out.",
          "No, up. Level is for a current that is steady. This one is about to end, and the coil works against that: it pushes the current on, like a battery. So the end at the switch is higher now. Here the switch takes 5 ms to stop the current. Until then current still flows, and the coil makes 12 V: the next screen works that out.",
          "Right. The current is about to end, and the coil works against that: it pushes the current on, like a battery. So + and − have changed ends, and the end at the switch is higher now. Here the switch takes 5 ms to stop the current. Until then current still flows, and the coil makes 12 V: the next screen works that out.",
        ],
        remember: "while the current grows, the coil's + is where it comes in. When the current is cut, the + is where it goes out.",
      },
      {
        name: "How high",
        title: "How high does it jump?",
        lines: [
          "More L means more field. The more of it has to fade when the 0.6 A end, and the faster, the more volts there are.",
        ],
        sliders: { stop: "Time to stop" },
        formula: "V = L × change of the current ÷ time",
        sum: [["0.1 H × 0.6 A ÷ {secs} s", "= {volts} V"]],
        after: [
          "[snap:A quick switch], 0.1 ms: that would be 600 V! But from about 330 V on, air in a tiny gap no longer insulates, and the current goes on for a moment as a spark.",
          "[water:See it in water]: the tap is shut, the heavy wheel turns on, and the water shoots up in the glass tube.",
        ],
        remember: "half the time, twice the jump.",
        aside: ["How much is 1 H exactly?", "When the current changes by 1 A in 1 s, a coil of 1 H has 1 V. That is how the henry was fixed, and so the formula simply multiplies: twice the henry, twice the volts."],
      },
      {
        name: "What it breaks",
        title: "What does the jump break?",
        lines: [
          "[contact:The switch]: a spark each time it opens. Bit by bit that burns its metal.",
          `[chip:A chip] that switches the coil: one that runs on 3.3 V bears <a href="${CHIP}">3.6 V at most</a>. One jump can end it.`,
          "[hand:Fingers] on both bare ends when they part: the current goes on through you. With a small coil on 6 V that is as a rule a prick, as from a door handle. With a large coil or motor it can hurt. And hands off anything on the wall socket.",
          "So never pull a wire off a coil or motor while its current flows, and never let a chip alone switch one. The cure is one small part that gives the current a way to go on: the lesson “Flyback diode”.",
        ],
        remember: "what switches a coil needs protection from its jump.",
        aside: ["Where does the coil get that from?", `From its field, which holds <a href="${POWER}?en">energy</a>: ½ × L × I × I, where I is the current. Ours: 0.5 × 0.1 × 0.6 × 0.6 = 0.018 J, no more than the capacitor of 1000 µF at 6 V had. It is little, but it comes out all at once.`],
      },
      {
        name: "Beside the capacitor",
        title: "The coil beside the capacitor",
        lines: [
          "One switch turns both on. The two lines are the same, but on the left it is the voltage that rises, and on the right the current.",
          "The capacitor is a tank: its water cannot be higher all at once. The coil is a heavy wheel: it cannot be faster all at once, or stand still all at once.",
          "Now you can say why the voltage jumped on the first screen: the switch wanted to stop the wheel at once, and the wheel pushed on.",
        ],
        remember: "a capacitor holds its voltage steady, a coil holds its current steady.",
        sources: [
          `Our coil, 0.1 H and 10 Ω, and the 0.1 ms of the switch are assumed. All currents and voltages of Learn and Practice are computed, not measured. The law of the line, with an example that our test does again: <a href="${OPENSTAX}">OpenStax</a>.`,
          `Sizes: 2.2 µH beside a <a href="${BUCK}">TPS62130 by Texas Instruments</a>, 46 µH in a <a href="${FAULHABER}">2224 006 SR by Faulhaber</a>, 0.17 H in an <a href="${OMRON}">MY relay for 6 V by Omron</a>, and 0.33 H when it is pulled shut.`,
          `The least voltage for a spark in air, 327 V: <a href="${PASCHEN}">Wikipedia</a>. That it is as a rule a prick is our judgement: 0.018 J is about what a strong spark from a door handle has.`,
          `The 3.6 V are from the data sheet of the <a href="${CHIP}">ESP32-S3 by Espressif</a>.`,
        ],
      },
    ],
    practice: [
      {
        name: "What is τ?",
        ask: "A coil has 50 mH, and the circuit has 20 Ω. How many ms is τ?",
        how: "τ = L ÷ R. 50 mH = 0.05 H.",
        unit: "ms",
        replies: {
          right: "Right. 50 mH ÷ 20 Ω = 2.5 ms. After 5τ, that is 12.5 ms, it is as good as finished.",
          seconds: "That is in seconds. 0.0025 s are 2.5 ms.",
          times: "No, you multiplied. That is for the capacitor. With a coil it is L ÷ R.",
          turned: "No, that is R ÷ L. Turn it round: L ÷ R.",
          five: "That is 5τ, the time until it is as good as finished. The question was τ.",
          wrong: "No. 0.05 H ÷ 20 Ω gives seconds. Then turn them into ms.",
          empty: "Write a number.",
        },
      },
      {
        name: "The switch above",
        ask: "This time the switch is above the coil. It opens. Where is the coil's + for that moment?",
        how: "The current flows down through the coil. What does the coil do when it is about to end?",
        options: ["At its upper end", "At its lower end", "Nowhere, it has 0 V"],
        right: 1,
        replies: [
          "No, at the lower end. The coil pushes the current on, downwards, out of its lower end. A battery too has its + where the current comes out. The upper end jumps far below 0 V: lower than the battery's −.",
          "Right. The coil pushes the current on, downwards, and has its + where the current comes out, as a battery has. The upper end jumps far below 0 V: lower than the battery's −.",
          "No, it has 0 V only while the current is steady. Now it is about to end, and the coil pushes it on, downwards. So the + is at the lower end.",
        ],
      },
      {
        name: "How many volts",
        ask: "0.5 A flow through a coil of 30 mH. A switch stops them within 0.1 ms. How many volts does the coil make?",
        how: "V = L × change of the current ÷ time. 30 mH = 0.03 H, 0.1 ms = 0.0001 s.",
        unit: "V",
        replies: {
          right: "Right. 0.03 × 0.5 ÷ 0.0001 = 150 V, and the battery may have only 5 or 6 V.",
          milli: "Nearly, but one milli is missing. Put in H and s: 0.03 H and 0.0001 s.",
          zeros: "Nearly, but the zeros went wrong. 0.03 × 0.5 = 0.015. Then divide by 0.0001.",
          wrong: "No. 0.03 H × 0.5 A ÷ 0.0001 s.",
          empty: "Write a number.",
        },
      },
      {
        name: "A chip that dies",
        ask: "A chip switches a relay on and off. All goes well when it switches on. When it switches off for the first time, the chip is dead. Why?",
        how: "What does the coil of the relay do when its current is to end?",
        options: ["The relay takes too much current", "The coil's voltage jumps, and the chip gets it", "The battery's voltage is too high"],
        right: 1,
        replies: [
          "No, then it would have died while the relay was on. It dies when the current ends: the coil's voltage jumps, and the chip gets it.",
          "Right. The coil pushes its current on and makes hundreds of volts for a moment, right at the chip. How one catches that is in the lesson “Flyback diode”.",
          "No, the battery is the same all the time. Only when the current ends does something new come: the coil's voltage jumps, and the chip gets it.",
        ],
      },
    ],
    build: [
      {
        name: "What you need",
        title: "One 1.5 V cell flashes an LED that needs 3 V",
        lines: [
          "A white LED needs about 3 V, so one AA cell cannot light it. The jump of a coil can. It is all computed, and nobody has built it yet. So a later screen says what to do if you see nothing.",
        ],
        ticks: [
          "One AA cell in a holder for one, with a red and a black wire. Not the holder for four.",
          "An inductor of 10 mH with two legs: that is our coil. 103 on it means 10000 µH, that is 10 mH. From 4.7 to 22 mH is fine too.",
          "Two clear white LEDs, or blue ones. Not red: they need only 2 V, so they would show less.",
          "Two resistors of 22 Ω (red, red, black): one limits the current, one is for a test at the end. A breadboard, a multimeter.",
        ],
      },
      {
        name: "Everything in its place",
        title: "Put in the coil and two LEDs",
        lines: ["The + and − rails are the two ends of the coil, any hole of a rail will do. The LEDs join them, one each way: current enters an LED only at its long leg."],
        warning: "No current through this coil without both LEDs: they catch the jump at about 3 V, else it could reach hundreds. No motor, home-made coil or second cell: too much for the LEDs.",
        ticks: [
          "Holder empty. 22 Ω into J3 and the + rail.",
          "First LED: long leg into the + rail, short one into the − rail.",
          "Second LED, turned round: long leg into the − rail, short one into the + rail.",
          "Inductor, either way round: into the + rail and the − rail.",
          "The holder's black wire into the − rail. The red one stays free.",
          "Look again: one long leg is in the +, the other in the −.",
        ],
      },
      {
        name: "The coil's ohms",
        title: "How many ohms does your coil have?",
        lines: ["To a steady current a coil is only its wire, and a long thin wire has some ohms. The holder is still empty."],
        ticks: [
          "Meter: black lead into COM, red one into VΩmA. Dial to Ω, to 200 if there is one.",
          "Hold the two probes to the two legs of the coil, read, and set the slider to it. 12 to 40 Ω are usual.",
        ],
        sliders: { own: "My coil has" },
        after: ["Later the current goes through the 22 Ω and then through your coil, so their ohms add up."],
        ask: "How many mA will flow from 1.5 V?",
        unit: "mA",
        replies: {
          right: "Right. 1.5 V ÷ (22 Ω + the coil's ohms), and × 1000 for mA. An LED bears that well for a moment.",
          amps: "That is in A. × 1000 gives mA.",
          half: "No, one of the two is missing. 22 Ω and the coil's ohms add up.",
          wrong: "No. First 22 + your coil's ohms. Then 1.5 divided by that, and × 1000.",
          empty: "Write a number.",
        },
      },
      {
        name: "A steady current",
        title: "The volts of a steady current",
        lines: ["Volts = current × ohms. With your {own} Ω and {amps} mA, {rests} V stand on the coil. Does it come true?"],
        warning: "Take the meter away before you pull out the red wire: if an LED is loose, the jump goes into the meter. And a meter is far too slow to show the jump.",
        ticks: [
          "Dial to V, to 2 or 20 if there is one.",
          "Put the cell into the holder.",
          "The red wire into F3. Both LEDs stay dark, for they need about 3 V.",
          "Probes to the coil's legs, red at the + rail. Read.",
          "Probes off, meter off, and lay it aside.",
        ],
        after: ["A tenth more or less is fine. A rechargeable cell has only 1.2 V, so a fifth less."],
      },
      {
        name: "The flash",
        title: "Now pull out the red wire",
        lines: ["The current goes into the coil at the + rail and comes out at the − rail. Say first: which LED will flash, the one with its long leg in the +, or in the −?"],
        warning: "Pull it only while both LEDs are in, for they catch the jump. Hold it by its plastic, not by its bare end. Left in, it empties the cell.",
        ticks: [
          "Make it dark, and look straight into the round heads of the LEDs from 30 cm. So short a flash is harmless.",
          "Pull out the red wire: one short flash.",
          "For more: brush its bare end along the leg of the 22 Ω in J3. Each time it lets go, it flashes.",
        ],
        ask: "Which LED flashed?",
        options: ["Long leg in the −", "Long leg in the +", "I saw none"],
        right: 0,
        replies: [
          "Right! The coil pushes its current on, out into the − rail. From there the only way back is through this LED. It lets the current through from about 3 V on, so the jump ends there and not at hundreds of volts. And 3 V are twice what your cell has.",
          "Look at its legs again, for the long leg is the +. The coil pushes its current out into the − rail, and from there only the LED with its long leg in the − lets it back.",
          "Try in this order. One: does one LED really have its long leg in the −? If not, take out the cell and turn that LED round. Two: does the coil still show its ohms on the meter, without the cell? Three: is everything firmly in its holes, and does the cell have 1.5 V? Then brush again, where it is darker.",
        ],
        aside: ["How bright is that, and why is it harmless?", "This is computed, nobody has tried it yet. The LED gets at most about 45 mA, for about 0.1 ms. For your eye that is like a steady light of 0.003 candela, and the same LED as a lamp has 3.6, over a thousand times as much. So it cannot harm. It is so weak that you have to look straight in, in the dark."],
      },
      {
        name: "Without the coil",
        title: "And with a resistor in place of the coil?",
        lines: ["The second 22 Ω lets a similar current through as your coil. Say first: will an LED flash when you let go?"],
        ticks: [
          "The red wire is free. Take out the coil, and put the second 22 Ω into the same two holes.",
          "Brush the red wire along the leg in J3 again.",
          "Take the cell out of the holder. Done.",
        ],
        ask: "What did the LEDs do?",
        options: ["Nothing", "One flashed"],
        right: 0,
        replies: [
          "Right. A resistor has no heavy wheel. When the wire lets go, its current is simply over. The flash came from the coil's field.",
          "Then the coil is probably still in. Is it out, and the 22 Ω in its two holes?",
        ],
        after: ["Your coil with {own} Ω, computed: {amps} mA, and a flash of {flash} ms."],
        sources: [
          `Nobody has measured this. Computed with a cell of 1.5 V and 0.146 Ω, <a href="${CELL}">Energizer</a>, and coils of 10 mH with 12 to 39 Ω, <a href="${BOURNS}">Bourns</a>: 44 to 25 mA, for 0.13 to 0.07 ms. That is shorter than L ÷ R, because the LED takes 3 V all the time.`,
          `A white LED takes 3.3 V at 20 mA, bears 150 mA for 0.1 ms, and 5 V the wrong way round: <a href="${KINGBRIGHT}">Kingbright</a>. The other LED never lets it come to more than about 3 V.`,
          `Does one see it? The LED has 3.6 cd at 20 mA. For an eye so short a flash is like a steady light of about 0.003 cd with 12 Ω, and 0.0007 cd with 39 Ω, by the <a href="${BLONDEL}">rule of Blondel and Rey</a>. That is faint, but in the dark enough, and far too little to harm.`,
          "Without the LEDs the coil could reach about 350 to 620 V. That is computed with 50 pF between its turns, which is assumed.",
        ],
      },
    ],
  },
};
