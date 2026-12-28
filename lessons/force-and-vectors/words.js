// Every word of this lesson, in both languages. The two say the same: whoever changes one changes the other.
//
//   [close:close together]       words that can be pressed: they do something in the picture
//   {both}                       a number that the picture gives back
//
// `right` names the reply that is right. `aside` is folded: a question that some will ask, and its answer.

const GRAVITY = "https://physics.nist.gov/cgi-bin/cuu/Value?gn";
const MOON = "https://nssdc.gsfc.nasa.gov/planetary/factsheet/moonfact.html";
const APPLE = "https://fdc.nal.usda.gov/food-details/171688/nutrients";
const ANGLE = "../angle-sine-cosine/";
const SQUARES = "../proportion/";

export const WORDS = {
  bn: {
    title: "Force আর vector",
    earth: "পৃথিবীতে", moon: "চাঁদে", rotors: "propeller ঠেলে", each: "প্রতিটা দড়ি {n} N", around: "একটার পর একটা",
    sizes: { head: "চেনা কিছু টান", rows: [["ছোট আপেল", "1 N"], ["1 লিটার পানি", "9.8 N"], ["চালের বস্তা, 50 kg", "490 N"]] },
    kit: { bands: ["Rubber band, 3টা", "একদম একই রকম"], clip: ["Paper clip", "মাঝখানে থাকবে"], pins: ["Board pin, 3টা", "rubber band ধরে রাখে"], box: ["Carton আর কাগজ", "pin গাঁথতে"], ruler: ["Ruler, pencil", "মাপতে আর আঁকতে"], fold: ["60°-এর ভাঁজ", "আগের lesson থেকে"] },
    learn: [
      {
        name: "দুই robot",
        title: "দুই robot টানে, একসাথে কত?",
        lines: [
          "ওপর থেকে দেখা: ভারী একটা box, দুই robot দড়ি দিয়ে টানছে। Box-টা যাবে ডানে।",
          "প্রতিটা robot টানে 10 N জোরে। N হলো জোর মাপার unit, পরের screen-এ আসছে। ওরা [close:কাছাকাছি] থেকে টানতে পারে, আবার [wide:দুই দিকে ছড়িয়ে]।",
        ],
        ask: "এভাবে ছড়িয়ে টানলে একসাথে কত?",
        options: ["20", "20-এর কম", "20-এর বেশি"],
        right: 1,
        replies: [
          "না, মাত্র 10! একটা robot একাই এতটুকু পারতো। 10 আর 10 মিলে 20 হয় শুধু দুজন একই দিকে টানলে। কেন, এই lesson-এ সেটাই।",
          "ঠিক, মাত্র 10! একটা robot একাই এতটুকু পারতো। দুজনে একজন আরেকজনের বিপক্ষেও কিছুটা টানছে। কতটা, এই lesson-এ সেটাই।",
          "না, মাত্র 10। 20-এর বেশি কখনোই হয় না, সেটাও শুধু দুজন একই দিকে টানলে। কেন, এই lesson-এ সেটাই।",
        ],
        remember: "কত জোরে, শুধু তাতে হয় না। কোন দিকে, সেটাও লাগে।",
      },
      {
        name: "Force",
        title: "Force: একটা তীর",
        lines: [
          "একটা টান বা একটা ঠেলার নাম <b>force</b>। মাপা হয় <b>newton</b>-এ, লেখা হয় N। হাতে ছোট একটা আপেল রাখলে যতটা চাপ লাগে, সেটা প্রায় 1 N।",
          "Force-এর দুটো জিনিস বলতে হয়: কত জোরে, আর কোন দিকে। তাই আঁকা হয় তীর দিয়ে। তীর যত লম্বা, force তত বেশি।",
        ],
        sliders: { strong: "কত জোরে", way: "Angle, ডান দিকটা 0°" },
        after: ["যে জিনিসের মাপ আর দিক দুটোই আছে, তার নাম <b>vector</b>। Robot কোন দিকে কত speed-এ চলে, সেটাও তাই: 2 m/s, উত্তরে। কিন্তু 5 kg চালের কোনো দিক নেই, ওটা শুধু সংখ্যা।"],
        remember: "force মানে কত জোরে আর কোন দিকে, মাপা হয় N-এ।",
        aside: ["Programmer-এর ভাষায়: vector তো একটা list?", "প্রায়। Program-এ তীরটা রাখা হয় দুটো সংখ্যায়, [x, y]: কতটা ডানে, কতটা ওপরে। একই তীর, শুধু অন্যভাবে লেখা। সংখ্যা দুটো কীভাবে পাওয়া যায়, একটু পরেই।"],
      },
      {
        name: "kg আর N",
        title: "kg আর N এক জিনিস না",
        lines: [
          "Spring-এ ঝুলছে এক ব্যাগ চাল। <b>kg</b> বলে ব্যাগে কতটা চাল আছে, এটাই <b>mass</b>। <b>N</b> বলে ব্যাগটাকে কত জোরে টানা হচ্ছে, এই টানই তার <b>weight</b>।",
          "[earth:পৃথিবী] প্রতি kg-কে টানে 9.8 N জোরে, [moon:চাঁদ] মাত্র 1.6 N। চাল কমে না, কমে শুধু টান।",
        ],
        formula: "{kg} kg × {pulls} N/kg = {weight} N",
        sliders: { kg: "চাল" },
        after: ["N/kg মানে প্রতি kg-তে কত N। মনে মনে হিসাবের জন্য 9.8-কে 10 ধরো: 2 kg-এর robot-কে তুলতে লাগে প্রায় 20 N।"],
        remember: "mass-এর unit kg, weight একটা force, তার unit N।",
        aside: ["দোকানের scale তো kg দেখায়?", "Scale আসলে মাপে টান, মানে N, তারপর 9.8 দিয়ে ভাগ করে kg লেখে। তাই চাঁদে একই scale 1 kg চালকে দেখাতো প্রায় 170 g।"],
      },
      {
        name: "যোগ করা",
        title: "একটার মাথায় আরেকটার লেজ",
        lines: [
          "Box-টাকে একজন টানে 4 N জোরে ডানে, আরেকজন 3 N জোরে। প্রতি ঘর 1 N।",
          "[same:একই দিকে] টানলে সহজ: 4 + 3 = 7 N। [against:উল্টো দিকে] হলে 4 − 3 = 1 N।",
          "আর [square:একজন ডানে, একজন ওপরে]? একজনের টান আরেকজনেরটা কমায় না: box ডানেও যেতে চায়, ওপরেও। তাই হাঁটার মতো ভাবো, 4 ঘর ডানে, সেখান থেকে 3 ঘর ওপরে। শুরু থেকে ওই পর্যন্ত কালো তীরটাই দুজনের মিলিত force।",
        ],
        sliders: { between: "দুই টানের মাঝের angle" },
        after: ["একসাথে: {both} N। Angle যত বড়, মিলিত force তত ছোট।"],
        remember: "প্রথম তীরের মাথায় দ্বিতীয়টার লেজ বসাও। শুরু থেকে শেষ পর্যন্ত তীরটাই যোগফল।",
      },
      {
        name: "কত লম্বা",
        title: "4 আর 3 মিলে 5 হয় কীভাবে?",
        lines: [
          "তীর দুটো ঠিক 90°-তে হলে মাপার দরকার নেই, হিসাবেই হয়। প্রতিটা তীরের গায়ে একটা square বসাও, মানে চার পাশ সমান একটা ঘর, আর ভেতরের ছোট ঘর গোনো।",
          `ছোট দুটোয় 16 আর 9 ঘর। বড়টায় 25, ঠিক দুটোর যোগফল। 90° হলে এটা সব সময় মেলে। (4² মানে 4 × 4, <a href="${SQUARES}?bn#learn-4">“Proportion”-এ ছিল</a>।)`,
        ],
        formula: "{squares}",
        after: [
          "এবার উল্টো প্রশ্ন: কোন সংখ্যাকে নিজের সাথে গুণ করলে এটা হয়? তার চিহ্ন √, নাম square root: {root}।",
          "মাপ বদলাও: [t34:4 আর 3 N], [t68:8 আর 6 N]।",
        ],
        remember: "90°-তে থাকা দুটো force: দুটোর square যোগ করো, তারপর √।",
        aside: ["এই নিয়মটার নাম কী?", "Pythagoras-এর নিয়ম। 90° না হলে এটা খাটে না। তখন আগে force-গুলোকে ডানে আর ওপরে ভাগ করতে হয়, পরের screen-এ যেমন।"],
      },
      {
        name: "ভাগ করা",
        title: "এক টান, দুই কাজ",
        lines: [
          "একটা drone 20 N জোরে দড়ি টানে, তেরছা করে। Box-টা মেঝে বরাবর সরে, কিন্তু টানের কিছুটা যায় ওপরে।",
          `কতটা কোথায়? তীরের দুই ছায়া, ঠিক <a href="${ANGLE}?bn#learn-4">arm-এর মতো</a>: মেঝে বরাবর cos, ওপরে sin।`,
        ],
        sum: [["সামনে টানে", "20 × cos {lean}° = {ahead} N"], ["ওপরে তোলে", "20 × sin {lean}° = {lifts} N"]],
        sliders: { lean: "দড়ির angle" },
        after: ["[low:একদম নিচু] দড়িতে পুরো 20 N-ই সামনে টানে। [middle:30°]-তে প্রায় সবটা, [steep:60°]-তে মাত্র অর্ধেক।"],
        remember: "একটা force-কে দুই দিকে ভাগ করা যায়, cos আর sin দিয়ে।",
        aside: ["17.3 + 10 তো 27.3, 20 না?", "দুটো ভাগ 90°-তে, তাই সোজা যোগ হয় না, square যোগ হয়: 17.3² + 10² = 300 + 100 = 400, আর √400 = 20। ঠিক 20 N-ই।"],
      },
      {
        name: "ঢাল",
        title: "ঢালে robot পেছনে গড়ায় কেন?",
        lines: [
          "এই robot-এর weight 10 N, মানে প্রায় 1 kg। পৃথিবী টানে সোজা নিচে, ঢাল যেমনই হোক।",
          "Robot চলতে পারে শুধু ঢাল বরাবর। তাই এবার ভাগটাও ঢাল ধরে: এক ভাগ ঢাল বেয়ে পেছনে টানে, আরেক ভাগ চাকাকে মাটিতে চাপে।",
        ],
        sum: [["পেছনে টানে", "10 × sin {slope}° = {back} N"], ["মাটিতে চাপে", "10 × cos {slope}° = {presses} N"]],
        sliders: { slope: "ঢাল" },
        after: ["sin না cos? 0° বসিয়ে দেখো: সমান মেঝেতে কিছুই পেছনে টানে না, আর sin 0° = 0, cos 0° = 1। তাই পেছনের টানটা sin।"],
        remember: "পেছনের টান = weight × sin (ঢালের angle)। Motor-দের অন্তত ততটা ঠেলতে হয়।",
        aside: ["দুই তীরের মাঝেও ঠিক ঢালের angle-টাই কেন?", "সমান মেঝেতে মাটিতে চাপার তীরটা সোজা নিচে, weight-এর সাথে মিলে যায়। মেঝে 20° কাত করলে ওই তীরটাও 20° কাত হয়, কিন্তু weight সোজা নিচেই থাকে। তাই দুটোর মাঝে ঠিক 20°।"],
      },
      {
        name: "স্থির",
        title: "কিছু নড়ছে না, মানে force নেই?",
        lines: [
          "বাতিটার weight 10 N, তবু পড়ে না, কারণ দুই দড়ি তাকে ধরে রাখে। ডানে তিনটা তীর একটার পর একটা: ঘুরে ঠিক শুরুতেই ফেরে। যোগফল 0।",
          "এবার দড়ি বদলাও। [hangs:অনেকটা ঝুলে] থাকলে, 80°-তে, প্রতিটা দড়ি টানে 5.1 N। [flat:প্রায় সমান] হলে, 10°-তে, 28.8 N, বাতির weight-এর প্রায় তিন গুণ!",
        ],
        sliders: { sag: "দড়ির angle" },
        after: ["কারণ বাতিকে ধরে রাখে শুধু ওপরের দিকের ভাগটা। দড়ি প্রায় সমান হলে সেই ভাগ খুব ছোট, তাই পুরো টান অনেক বড় হতে হয়। 1°-তে লাগতো 286 N।"],
        remember: "স্থির মানে সব force মিলে 0, force নেই এমন না।",
        aside: ["28.8 এলো কোথা থেকে?", "দুই দড়ি মিলে 10 N ওপরে ধরে, তাই একেকটা 5 N। দড়ির টানের ওপরের ভাগ = টান × sin 10°, আর সেটা হতে হবে 5। তাই টান = 5 ÷ sin 10° = 5 ÷ 0.174 = 28.8 N। 80°-তে একইভাবে 5 ÷ 0.985 = 5.1 N।"],
      },
      {
        name: "অনেক force",
        title: "তিনটা, দশটা, একশটা force",
        lines: [
          "তিন robot টানে তিন দিকে: 10 N ডানে, 8 N ওপরে, 6 N 210°-তে, মানে পেছনে আর নিচে। [chain:একটার মাথায় আরেকটা বসাও], এবারও মেলে।",
          "Program আঁকে না, যোগ করে। প্রতিটা force ভাগ হয় ডানে (x) আর ওপরে (y)। তৃতীয়টা: 6 × cos 210° = −5.2 আর 6 × sin 210° = −3। তারপর আলাদা করে যোগ:",
        ],
        sum: [["x", "10 + 0 − 5.2 = 4.8 N"], ["y", "0 + 8 − 3 = 5 N"], ["একসাথে", "√(4.8² + 5²) = 6.9 N"]],
        after: [`দিকটা দেয় <a href="${ANGLE}?bn#learn-9">atan2</a>(5, 4.8) = 46°। Drone-এর চারটা propeller বা হাঁটা robot-এর পা, সব হিসাব এভাবেই চলে।`],
        remember: "x-গুলো যোগ করো, y-গুলো যোগ করো, তারপর একটা তীর বানাও।",
      },
    ],
    practice: [
      {
        name: "কোনটা অসম্ভব",
        ask: "4 N আর 3 N মিলে কোনটা কখনোই হবে না?",
        how: "একজন সব সময় ডানে টানে, আরেকজন যেকোনো দিকে।",
        options: ["1 N", "5 N", "6.5 N", "8 N"],
        right: 3,
        replies: [
          "এটা হয়: দুজন ঠিক উল্টো দিকে টানলে 4 − 3 = 1 N। কিন্তু 7-এর বেশি কখনো না, তাই 8 অসম্ভব।",
          "এটা হয়: দুই টানের মাঝে 90° থাকলে ঠিক 5 N। কিন্তু 7-এর বেশি কখনো না, তাই 8 অসম্ভব।",
          "এটা হয়: দুই টানের মাঝে অল্প angle থাকলে। কিন্তু 7-এর বেশি কখনো না, তাই 8 অসম্ভব।",
          "ঠিক। একই দিকে টানলেও 4 + 3 = 7 N, তার বেশি না। উল্টো দিকে 1 N, তার কম না। মাঝের সবই হয়, ছবিতে দেখো।",
        ],
      },
      {
        name: "Drone ভাসে",
        ask: "Drone-টা 1.5 kg। ভেসে থাকতে propeller-দের কত N ঠেলতে হবে?",
        how: "ভেসে আছে মানে ওঠেও না, নামেও না: সব force মিলে 0। পৃথিবী যতটা নিচে টানে, propeller ততটাই ওপরে ঠেলে।",
        unit: "N",
        replies: {
          right: "ঠিক। 1.5 × 9.8 = 14.7 N, প্রায় 15। এর বেশি ঠেললে drone ওঠে।",
          mass: "না, 1.5 হলো kg, মানে mass। টানটা N-এ, প্রতি kg-তে 9.8।",
          divided: "না, ভাগ করেছো। প্রতি kg-কে 9.8 N টানে, তাই গুণ।",
          wrong: "না। weight = kg × 9.8।",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "ঢালে ওঠা",
        ask: "2 kg-এর robot, 30°-এর ঢাল। কত N তাকে পেছনে টানে?",
        how: "দুই ধাপ: আগে kg থেকে N, তারপর ঢাল বেয়ে নামার ভাগটা। sin 30° তোমার চেনা।",
        unit: "N",
        replies: {
          right: "ঠিক। Weight 2 × 9.8 = 19.6 N, তার sin 30°, মানে অর্ধেক: 9.8 N। Motor-দের মিলে অন্তত এতটা ঠেলতে হবে।",
          cosine: "না, 17 N হলো মাটিতে চাপ, cos। ঢাল বেয়ে টানে sin। যাচাই: 0°-তে টান 0 হওয়া চাই।",
          whole: "না, 19.6 N পুরো weight, সোজা নিচে। ঢাল বেয়ে যায় শুধু sin 30° ভাগ।",
          mass: "না, kg-কে আগে N বানাও: 2 × 9.8।",
          wrong: "না। আগে 2 × 9.8, তারপর × sin 30°, মানে অর্ধেক।",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "ছেঁড়া দড়ি",
        ask: "বাতির দড়ি বারবার ছিঁড়ে যায়। কী করবে?",
        how: "দড়ি দুটো প্রায় সমান করে টানা, মাত্র 10° ঢালু। দড়ি 20 N পর্যন্ত সয়, বাতির weight মাত্র 10 N।",
        options: ["লম্বা দড়ি নাও, বেশি ঝুলুক", "আরও টান টান করো", "কিছু না, দড়িটা খারাপ"],
        right: 0,
        replies: [
          "ঠিক। 80°-তে প্রতিটা দড়ি টানে মাত্র 5.1 N। Robot-এর ঝোলানো তার আর cable-ও তাই একটু ঢিলা রাখতে হয়।",
          "না, তাতে আরও খারাপ হবে। 10°-তেই প্রতিটা দড়ি টানে 28.8 N, আরও সমান করলে আরও বেশি। বরং লম্বা দড়িতে নিচে ঝোলাও।",
          "না, দড়ি ঠিকই আছে। 10°-তে প্রতিটা দড়ি টানে 28.8 N, ও সয় 20। লম্বা দড়িতে নিচে ঝোলাও, টান কমে যাবে।",
        ],
      },
    ],
    build: [
      {
        name: "যা লাগবে",
        title: "Force-কে রাবারে দেখো",
        lines: [
          "একই রকম rubber band টেনে একই সমান লম্বা করলে সমান force দেয়। তাই মাপার যন্ত্র ছাড়াই তিনটা সমান force পাওয়া যায়।",
          "তিনটা একই packet থেকে নাও, আর পাশাপাশি রেখে দেখো একই মাপের কি না। না টানা অবস্থায় প্রায় 6 cm লম্বা হলে ভালো।",
          `60°-এর ভাঁজটা <a href="${ANGLE}?bn#build-1">“Angle, sin আর cos” lesson-এ</a> বানিয়েছিলে: কাগজের কোনা তিন ভাঁজ করলে 30°, তার একটা ভাঁজ খুললে 60°।`,
        ],
        warning: "Rubber band ছুটে চোখে লাগতে পারে। মুখ দূরে রাখো, চশমা থাকলে পরো।",
      },
      {
        name: "তিন দিক",
        title: "120° দূরে দূরে তিনটা pin",
        lines: ["Carton-এর ওপর কাগজ। একটা ফোঁটা থেকে তিনটা দাগ, পাশাপাশি দুটোর মাঝে 120°, মানে দুইবার 60°।"],
        ticks: ["কাগজের মাঝখানে একটা ফোঁটা দাও, আর সেখান থেকে সোজা ওপরে একটা দাগ।", "60°-এর ভাঁজটা দাগের গায়ে দুইবার পাশাপাশি বসাও: 120°। ওখানে দ্বিতীয় দাগ।", "আবার দুইবার, তৃতীয় দাগ।", "প্রতিটা দাগে ফোঁটা থেকে 10 cm দূরে একটা pin গাঁথো।"],
        remember: "এক পাক 360°, তিন সমান ভাগে 120° করে।",
      },
      {
        name: "তিন টান",
        title: "Clip কোথায় থামে?",
        lines: ["আগে বলো: তিনটা সমান force, তিন দিকে 120° করে। মিলে কত?"],
        ticks: ["প্রতিটা pin-এ একটা rubber band পরাও।", "তিনটাই মাঝের clip-এ লাগাও, একটা একটা করে।", "Clip-টা একটু টেনে ছেড়ে দাও। যেখানে থামে, ওটাই ওর জায়গা।"],
        ask: "Clip-এর মাঝখান ফোঁটা থেকে কত দূরে?",
        unit: "mm",
        replies: {
          right: "মিলে গেছে! তিনটা force মিলে 0, তাই clip ফোঁটার ওপরেই থামে। নিচের দুটো মিলে ঠিক একটার সমান: এটাই শুরুর সেই দুই robot।",
          near: "কাছাকাছি। Rubber band তিনটা একদম সমান না। দুটো বদলাবদলি করে দেখো, clip কোন দিকে সরে।",
          off: "এত দূরে হওয়ার কথা না। দেখো pin তিনটা 10 cm দূরে কি না, মাঝে 120° কি না, আর rubber band একই মাপের কি না।",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "কাছে আনো",
        title: "নিচের দুটো কাছাকাছি আনলে?",
        lines: ["নিচের pin দুটোর মাঝে 120°-এর বদলে 60° করবে। Rubber band একই, শুধু দিক বদলাবে। আগে নিচের প্রশ্নের উত্তর দাও, তারপর করে দেখো।"],
        ask: "Clip কোন দিকে যাবে?",
        options: ["নিচে, ওদের দিকে", "ওপরে", "কোথাও না"],
        right: 0,
        replies: [
          "ঠিক। দুজন এখন বেশি একই দিকে টানে, তাই মিলে ওপরেরটার চেয়ে জোরে। Clip নামে, তাতে ওপরেরটা বেশি লম্বা হয় আর বেশি জোরে টানে, নিচের দুটো কম। তিনটা মিলে আবার 0 হলে সে থামে। এবার করে দেখো।",
          "না, নিচে। দুজন এখন বেশি একই দিকে টানে, তাই মিলে ওপরেরটার চেয়ে জোরে। করে দেখো।",
          "না, নিচে। Rubber band একই, কিন্তু দুজন এখন বেশি একই দিকে টানে, তাই মিলে ওপরেরটার চেয়ে জোরে। করে দেখো।",
        ],
        ticks: ["নিচের দুই pin তুলে কাছে আনো: সোজা নিচের দিক থেকে 30° করে দুই পাশে, আবার 10 cm দূরে।", "Clip ছেড়ে দাও, আর দেখো কতটা নামলো।"],
        sources: [
          `পৃথিবীর টান 1 kg-এ 9.80665 N (<a href="${GRAVITY}">NIST</a>), চাঁদের 1.62 N (<a href="${MOON}">NASA</a>)। আপেল: ছোট একটা 101 g (<a href="${APPLE}">US Department of Agriculture</a>)।`,
          "Robot, drone, বাতি আর দড়ির force-গুলো ধরে নেওয়া, বাকি সব সেখান থেকে হিসাব করা। কোনোটাই মাপা না।",
          "Clip কতটা নামবে, তা নির্ভর করে তোমার rubber band-এর ওপর। ছবিতে ধরা হয়েছে 6 cm-এর rubber band, যে যত লম্বা হয় তত জোরে টানে।",
        ],
      },
    ],
  },
  en: {
    title: "Force and vectors",
    earth: "on the earth", moon: "on the moon", rotors: "propellers push", each: "each rope {n} N", around: "one after the other",
    sizes: { head: "Pulls you know", rows: [["Small apple", "1 N"], ["1 litre of water", "9.8 N"], ["Sack of rice, 50 kg", "490 N"]] },
    kit: { bands: ["3 rubber bands", "all alike"], clip: ["Paper clip", "sits in the middle"], pins: ["3 board pins", "hold the bands"], box: ["Cardboard, paper", "to push the pins in"], ruler: ["Ruler, pencil", "to measure and draw"], fold: ["Fold of 60°", "from the last lesson"] },
    learn: [
      {
        name: "Two robots",
        title: "Two robots pull. How much is it together?",
        lines: [
          "Seen from above: a heavy crate, and two robots that pull it with ropes. The crate has to go to the right.",
          "Each robot pulls with 10 N. N is the unit for how hard one pulls, more on the next screen. They can pull [close:close together] or [wide:spread apart].",
        ],
        ask: "Spread like this, how much is it together?",
        options: ["20", "Less than 20", "More than 20"],
        right: 1,
        replies: [
          "No, only 10! One robot could have done that alone. 10 and 10 make 20 only when both pull the same way. Why, is what this lesson is about.",
          "Right, only 10! One robot could have done that alone. The two also pull partly against each other. How much, is what this lesson is about.",
          "No, only 10. It is never more than 20, and that only when both pull the same way. Why, is what this lesson is about.",
        ],
        remember: "how hard is not enough. It also matters which way.",
      },
      {
        name: "Force",
        title: "A force is an arrow",
        lines: [
          "A pull or a push is called a <b>force</b>. It is measured in <b>newtons</b>, written N. A small apple presses with about 1 N.",
          "Two things have to be said of a force: how strong it is, and which way it goes. So it is drawn as an arrow. The longer the arrow, the stronger the force.",
        ],
        sliders: { strong: "How strong", way: "Angle, 0° is right" },
        after: ["Whatever has a size and a direction is called a <b>vector</b>. How fast a robot drives and which way is one too: 2 m/s, to the north. But 5 kg of rice have no direction, that is just a number."],
        remember: "a force says how strong and which way, and it is measured in N.",
        aside: ["For programmers: isn't a vector a list?", "Nearly. A program keeps the arrow as two numbers, [x, y]: how far to the right, and how far up. It is the same arrow, only written in another way. How to get the two numbers comes soon."],
      },
      {
        name: "kg and N",
        title: "kg and N are not the same",
        lines: [
          "A bag of rice hangs from a spring. <b>kg</b> says how much rice is in it: that is its <b>mass</b>. <b>N</b> says how hard it is pulled, and this pull is its <b>weight</b>.",
          "The [earth:earth] pulls each kg with 9.8 N, the [moon:moon] with only 1.6 N. The rice does not get less, only the pull does.",
        ],
        formula: "{kg} kg × {pulls} N/kg = {weight} N",
        sliders: { kg: "Rice" },
        after: ["N/kg means N for each kg. In your head take 10 for the 9.8: to lift a robot of 2 kg takes about 20 N."],
        remember: "mass is in kg. Weight is a force, so it is in N.",
        aside: ["But the scale in a shop says kg?", "A scale really measures the pull, so N, then divides by 9.8 and writes kg. On the moon the same scale would show about 170 g for 1 kg of rice."],
      },
      {
        name: "Head to tail",
        title: "Forces are added head to tail",
        lines: [
          "One pulls the crate to the right with 4 N, another one pulls with 3 N. Each square is 1 N.",
          "[same:The same way] is easy: 4 + 3 = 7 N. [against:Against each other]: 4 − 3 = 1 N.",
          "And [square:one right, one up]? Neither takes anything from the other: the crate is drawn right and up at once. So think of walking, 4 squares right, from there 3 up. The black arrow from the start to there is the force of both.",
        ],
        sliders: { between: "Angle between the two" },
        after: ["Together: {both} N. The larger the angle, the smaller the force together."],
        remember: "put the tail of the second arrow on the head of the first. From start to end is the sum.",
      },
      {
        name: "How long",
        title: "How do 4 and 3 make 5?",
        lines: [
          "When two arrows stand at exactly 90°, nobody has to measure. Put a square on each arrow, and count.",
          `The two small ones have 16 and 9 cells. The large one has 25, just as many as both together. At 90° this always fits. (4² means 4 × 4, <a href="${SQUARES}?en#learn-4">as in “Proportion”</a>.)`,
        ],
        formula: "{squares}",
        after: [
          "Now the other way round: which number times itself gives that? Its sign is √, the square root: {root}.",
          "Change the forces: [t34:4 and 3 N], [t68:8 and 6 N].",
        ],
        remember: "for two forces at 90°, add their squares, then take the √.",
        aside: ["Does this rule have a name?", "It is the rule of Pythagoras. It holds only at 90°. At any other angle one first splits the forces into right and up, as on the next screen."],
      },
      {
        name: "Splitting",
        title: "One pull does two jobs",
        lines: [
          "A drone pulls a rope with 20 N, at a slant. The crate slides along the floor, but some of the pull goes up.",
          `How much goes where? The arrow has two shadows, just <a href="${ANGLE}?en#learn-4">like the arm</a>: cos along the floor, sin upwards.`,
        ],
        sum: [["Pulls ahead", "20 × cos {lean}° = {ahead} N"], ["Lifts", "20 × sin {lean}° = {lifts} N"]],
        sliders: { lean: "Angle of the rope" },
        after: ["With a [low:level rope] all 20 N pull ahead. At [middle:30°] it is nearly all of it, at [steep:60°] only half."],
        remember: "a force can be split into two directions, with cos and sin.",
        aside: ["But 17.3 + 10 is 27.3, not 20?", "The two parts stand at 90°, so one adds their squares: 17.3² + 10² = 300 + 100 = 400, and √400 = 20. It is just the 20 N again."],
      },
      {
        name: "A slope",
        title: "Why does a robot roll back on a slope?",
        lines: [
          "The earth pulls this robot of 1 kg straight down with 10 N.",
          "It can only move along the slope. So split the pull along the slope: one part pulls it back, one presses the wheels down.",
        ],
        sum: [["Pulls back", "10 × sin {slope}° = {back} N"], ["Presses", "10 × cos {slope}° = {presses} N"]],
        sliders: { slope: "Slope" },
        after: ["Sine or cosine? Try 0°: on a level floor nothing pulls back, and sin 0° = 0, cos 0° = 1. So it is the sine."],
        remember: "pull back = weight × sin (slope). Motors have to beat that.",
        aside: ["Why is it the same angle between the arrows?", "On a level floor the arrow into the ground points straight down, like the weight. Tilt the floor by 20°, and that arrow tilts by 20° too, while the weight still points straight down. So there are just 20° between them."],
      },
      {
        name: "Standing still",
        title: "Nothing moves. So is there no force?",
        lines: [
          "The lamp has a weight of 10 N and yet does not fall, because two ropes hold it. On the right are the three arrows head to tail: they come back to where they began. The sum is 0.",
          "Now change the ropes. If they [hangs:hang down far], at 80°, each pulls with 5.1 N. If they are [flat:almost level], at 10°, it is 28.8 N, nearly three times the lamp's weight!",
        ],
        sliders: { sag: "Angle of the ropes" },
        after: ["Only the part that goes up holds the lamp. In a rope that is almost level this part is small, so the whole pull has to be large. At 1° it would take 286 N."],
        remember: "standing still means that all forces add up to 0, not that there are none.",
        aside: ["Where does 28.8 come from?", "The two ropes hold 10 N up, so each holds 5 N. The part of a rope's pull that goes up is pull × sin 10°, and it has to be 5. So the pull = 5 ÷ sin 10° = 5 ÷ 0.174 = 28.8 N. At 80° it is 5 ÷ 0.985 = 5.1 N."],
      },
      {
        name: "Many forces",
        title: "Three forces, ten, a hundred",
        lines: [
          "Three robots pull three ways: 10 N right, 8 N up, 6 N at 210°, so back and down. [chain:Put them head to tail], and it works again.",
          "A program does not draw, it adds. It splits each force into right (x) and up (y). The third one: 6 × cos 210° = −5.2 and 6 × sin 210° = −3. Then it adds them up:",
        ],
        sum: [["x", "10 + 0 − 5.2 = 4.8 N"], ["y", "0 + 8 − 3 = 5 N"], ["Together", "√(4.8² + 5²) = 6.9 N"]],
        after: [`The direction comes from <a href="${ANGLE}?en#learn-9">atan2</a>(5, 4.8) = 46°. The four propellers of a drone, the legs of a walking robot: all of it is added up like this.`],
        remember: "add all x, add all y, then make one arrow of them.",
      },
    ],
    practice: [
      {
        name: "Which cannot be",
        ask: "4 N and 3 N. Which can they never make together?",
        how: "One always pulls to the right, the other one any way it likes.",
        options: ["1 N", "5 N", "6.5 N", "8 N"],
        right: 3,
        replies: [
          "That can be: when they pull exactly against each other, 4 − 3 = 1 N. But it is never more than 7, so 8 cannot be.",
          "That can be: with 90° between them it is exactly 5 N. But it is never more than 7, so 8 cannot be.",
          "That can be: with a small angle between them. But it is never more than 7, so 8 cannot be.",
          "Right. Even when both pull the same way it is 4 + 3 = 7 N and no more. Against each other it is 1 N and no less. All between can be, see the picture.",
        ],
      },
      {
        name: "A drone hovers",
        ask: "The drone has 1.5 kg. How many N do its propellers push while it hovers?",
        how: "It hovers, so it neither rises nor sinks: all forces add up to 0. The propellers push up just as hard as the earth pulls down.",
        unit: "N",
        replies: {
          right: "Right. 1.5 × 9.8 = 14.7 N, about 15. With more than that the drone rises.",
          mass: "No, 1.5 is kg, so the mass. The pull is in N, 9.8 for each kg.",
          divided: "No, you divided. Each kg is pulled with 9.8 N, so multiply.",
          wrong: "No. The weight is kg × 9.8.",
          empty: "Write a number.",
        },
      },
      {
        name: "Up a slope",
        ask: "A robot of 2 kg, a slope of 30°. How many N pull it back?",
        how: "Two steps: first from kg to N, then the part that goes down the slope. You know sin 30°.",
        unit: "N",
        replies: {
          right: "Right. The weight is 2 × 9.8 = 19.6 N, times sin 30° is half of it: 9.8 N. The motors together have to push at least that hard.",
          cosine: "No, 17 N press on the ground, that is the cosine. Down the slope it is the sine. Test it: at 0° the pull has to be 0.",
          whole: "No, 19.6 N is all of the weight, straight down. Only the sin 30° part goes down the slope.",
          mass: "No, first make N of the kg: 2 × 9.8.",
          wrong: "No. First 2 × 9.8, then × sin 30°, which is half.",
          empty: "Write a number.",
        },
      },
      {
        name: "The torn rope",
        ask: "The lamp's ropes keep tearing. What do you do?",
        how: "The two ropes are pulled almost level, only 10° up. A rope bears up to 20 N, and the weight of the lamp is only 10 N.",
        options: ["Longer ropes, hang it lower", "Pull them tighter", "Nothing, bad rope"],
        right: 0,
        replies: [
          "Right. At 80° each rope pulls with only 5.1 N. The cables of a robot need some slack too, for the same reason.",
          "No, that makes it worse. At 10° each rope already pulls with 28.8 N, and the more level it gets, the more it is. Take longer ropes instead.",
          "No, the rope is fine. At 10° each one pulls with 28.8 N, and it bears 20. With longer ropes the lamp hangs lower, and the pull gets smaller.",
        ],
      },
    ],
    build: [
      {
        name: "What you need",
        title: "See forces in rubber",
        lines: [
          "Equal rubber bands, stretched to the same length, pull equally hard. So you get three equal forces without any instrument.",
          "Take three from one packet, and lay them side by side to see that they are of one size. About 6 cm long is good, before you stretch them.",
          `You folded the 60° <a href="${ANGLE}?en#build-1">in the lesson “Angle, sine and cosine”</a>: a corner folded in three, then one layer opened.`,
        ],
        warning: "A rubber band can snap into an eye. Keep your face away, and wear glasses if you have some.",
      },
      {
        name: "Three directions",
        title: "Three pins, 120° apart",
        lines: ["Lay the paper on the cardboard. Three lines go out from a dot, with 120° between them, which is 60° twice."],
        ticks: ["Make a dot in the middle of the paper, and draw a line from it straight up.", "Lay the fold of 60° against the line, twice side by side: 120°. Draw the second line there.", "Twice again, and the third line.", "On each line push in a pin, 10 cm from the dot."],
        remember: "a whole turn is 360°, so three equal parts are 120° each.",
      },
      {
        name: "Three pulls",
        title: "Where does the clip stop?",
        lines: ["Say it first: three equal forces, 120° apart. How much is it together?"],
        ticks: ["Put a rubber band over each pin.", "Hook all three into the clip in the middle, one by one.", "Pull the clip a little and let go. Where it stops is its place."],
        ask: "How far is its middle from the dot?",
        unit: "mm",
        replies: {
          right: "It fits! The three forces add up to 0, so the clip stops on the dot. The lower two together pull just as hard as the one above: those are the two robots from the beginning.",
          near: "Close. The three rubber bands are not quite equal. Swap two of them and see which way the clip moves.",
          off: "It should not be that far. See whether the pins are 10 cm away, whether there are 120° between them, and whether the rubber bands are of one size.",
          empty: "Write a number.",
        },
      },
      {
        name: "Closer together",
        title: "And if the lower two move together?",
        lines: ["Now there will be 60° between the two lower pins, not 120°. The rubber bands are the same, only their directions change. Answer the question below first, then do it."],
        ask: "Which way will the clip go?",
        options: ["Down, towards them", "Up", "Nowhere"],
        right: 0,
        replies: [
          "Right. The two now pull more in the same way, so together they are stronger than the one above. As the clip goes down, the upper band gets longer and pulls harder, and the lower two pull less. It stops where all three add up to 0 again. Now try it.",
          "No, down. The two now pull more in the same way, so together they are stronger than the one above. Try it.",
          "No, down. The rubber bands are the same, but the two now pull more in the same way, so together they are stronger than the one above. Try it.",
        ],
        ticks: ["Take the two lower pins out and move them together: 30° to each side of straight down, 10 cm away again.", "Let go of the clip, and see how far down it went."],
        sources: [
          `The earth pulls 1 kg with 9.80665 N (<a href="${GRAVITY}">NIST</a>), the moon with 1.62 N (<a href="${MOON}">NASA</a>). The apple: a small one has 101 g (<a href="${APPLE}">US Department of Agriculture</a>).`,
          "The forces of the robots, the drone, the lamp and the ropes are assumed, and all others are computed from them. None is measured.",
          "How far down the clip goes depends on your rubber bands. The picture assumes bands of 6 cm that pull harder the longer they get.",
        ],
      },
    ],
  },
};
