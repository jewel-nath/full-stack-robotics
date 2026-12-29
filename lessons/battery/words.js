// Every word of this lesson, in both languages. The two say the same: whoever changes one changes the other.
//
//   [old:old ones]               a word that can be pressed: it changes the picture
//   {left}                       a number that the picture gives back
//
// `right` names the reply that is right. `aside` is folded: a question that some will ask, and its answer.

const PARTS = "../series-and-parallel/";
const POWER = "../power-and-heat/";
const RULES = "https://robotics-wiki.jewelnath.dev/wiki/components/power/battery.html";
const GUARDS = "https://robotics-wiki.jewelnath.dev/wiki/components/power/bms.html";
const SUMS = "https://robotics-wiki.jewelnath.dev/wiki/concepts/battery-run-time-and-peak-current.html";
const TOOLS = "https://robotics-wiki.jewelnath.dev/wiki/lab-tools/sets/build-a-battery-pack/";
const E91 = "https://assets.rs-online.com/v1698849996/Datasheets/593a7f4e6a111ca5ce7b3248e0d31bbe.pdf";
const INNER = "https://data.energizer.com/pdfs/batteryir.pdf";
const ALKALINE = "https://data.energizer.com/pdfs/alkaline_appman.pdf";
const ENELOOP = "https://farnell.com/datasheets/3684493.pdf";
const SISTER = "https://docs.rs-online.com/bfdc/A700000015963728.pdf";
const P28A = "https://www.molicel.com/wp-content/uploads/INR18650P28A-V2-80093.pdf";
const LFP = "https://lithiumwerks.com/wp-content/uploads/2022/08/26650-Power-Cell-080322.pdf";
const FIRE = "https://www.usfa.fema.gov/a-z/lithium-ion-batteries/community-education/";
const STORE = "https://www.usfa.fema.gov/prevention/home-fires/prevent-fires/batteries/";
const SWOLLEN = "https://www.epa.gov/system/files/documents/2026-05/collecting_household_small_format_damaged_and_defective_batteries.pdf";
const OUTDOORS = "https://esa.act.gov.au/be-emergency-ready/lithium-ion-batteries";
const PIERCE = "https://www.reading.ac.uk/health-safety-services/fire-safety/lithium-battery-information/i-have-a-swollen-lithium-ion-battery-what-should-i-do";
const RESISTOR = "https://cdn.sparkfun.com/assets/a/9/3/0/e/yageo-cfr_datasheet.pdf";
const PLANE = "https://www.faa.gov/hazmat/packsafe/lithium-batteries";

export const WORDS = {
  bn: {
    title: "Battery",
    names: {
      hours: "সময়, h", mean: "current, mA", used: "কতটা খরচ হয়েছে, %", volts: "voltage, V", empty: "খালি: {n} V", gave: "এ পর্যন্ত কত দিয়েছে, mAh", soft: "আস্তে: 0.12 A", hard: "জোরে: 0.28 A", here_empty: "0.8 V: খালি", minutes: "সময়, min", volts_cell: "cell-এর দুই মাথায় voltage, V", amps: "current, A", same_amps: "current একই থাকে", same_volts: "voltage একই থাকে",
      alkaline: "Alkaline", nimh: "NiMH", liion: "Li-ion", lfp: "LiFePO4", needs: "brain-এর 4 V লাগে", restarts: "brain restart নিল", motors_on: "motor চালু", boxes: "{n}টা ঘর", box: "এক ঘর: 3.6 V × 1 Ah = 3.6 Wh", load: "motor", battery: "battery-র ভেতর",
      maker_most: "সবচেয়ে বেশি {n}C", pouch: "চ্যাপ্টা cell, 2 Ah", power: "গোল cell, 2.8 Ah", v: "V", full_volts: "ভরা: {n} V", too_full: "4.25 V-এর ওপরে নয়", too_empty: "2.7 V-এর নিচে নয়",
      does_fine: "সব ঠিক: switch জোড়া, current চলে", does_empty: "একটা cell প্রায় খালি: current কেটে দেয়", does_full: "একটা cell ভরে গেছে: charge থামায়", does_much: "50 A পার: সাথে সাথে কাটে", does_ahead: "এগিয়ে থাকা cell-টা থেকে একটু ঝরায়",
      hotter: "cell গরম হয়", faster: "রাসায়নিক reaction জোরে চলে", more_heat: "আরো heat", no_end: "এমন এক loop, যার শেষ নেই", ours: "3S2P: 60 Wh", large: "24 V, 20 Ah: 480 Wh", comes: "সাথে নেওয়া যায়", asks: "airline হ্যাঁ বললে, দুটো পর্যন্ত", stays: "যাত্রীর সাথে যাবে না",
      far: "ঘর থেকে দূরে, বাইরে", taped: "দুই মাথায় tape", sand: "বালি", do_not_fight: "নেভাতে যেও না", call: "বাইরে, তারপর ফোন", swollen_pack: "ওপরের battery-টা ফুলে গেছে", fresh: "নতুন", own_load: "তিনটা 22 Ω", own_cell: "তোমার cell",
    },
    kit: { cell: ["নতুন AA cell", "alkaline"], used: ["পুরনো AA cell", "remote বা ঘড়ির"], parts: ["22 Ω, তিনটা", "red, red, black"], meter: ["Multimeter", "volt মাপে"], board: ["Breadboard", "সব জোড়ে"] },
    learn: [
      {
        name: "5.9 V, তবু restart",
        title: "Meter বলে 5.9 V। তবু restart কেন?",
        lines: [
          "একটা robot চারটা পুরনো AA-তে চলে। দাঁড়িয়ে থাকলে meter দেখায় 5.9 V, প্রায় নতুনের মতো। তার brain, মানে যে chip program চালায়, তার অন্তত 4 V চাই। কিন্তু motor চালু হলেই brain restart নেয়।",
          "এই lesson-এর পরে তুমি বলতে পারবে একটা battery কতক্ষণ চলবে, কতটা current দিতে পারে, আর lithium battery-কে কেন সাবধানে রাখতে হয়।",
        ],
        ask: "Motor চালু হওয়ার মুহূর্তে meter কী দেখাবে?",
        options: ["তখনও 5.9 V", "কম, পরে আবার 5.9 V", "0 V, battery শেষ"],
        right: 1,
        replies: [
          "না, দেখো: নেমে যায় 3.5 V-এ, 4-এর নিচে। Motor থামলে আবার 5.9 V। তাই পরে মেপে কিছুই ধরা পড়ে না। কেন নামে, সেটা একটু পরেই।",
          "ঠিক। নেমে যায় 3.5 V-এ, 4-এর নিচে। Motor থামলে আবার 5.9 V। তাই পরে মেপে কিছুই ধরা পড়ে না। কেন নামে, সেটা একটু পরেই।",
          "না, শেষ নয়: নামে 3.5 V-এ, আর motor থামলে আবার 5.9 V। তাই পরে মেপে কিছুই ধরা পড়ে না। কেন নামে, সেটা একটু পরেই।",
        ],
        remember: "battery-কে বিচার করো কাজের সময়, বিশ্রামের সময় নয়।",
      },
      {
        name: "mAh",
        title: "কতক্ষণ চলবে? mAh",
        lines: [
          "Battery-র গায়ে লেখা <b>2000 mAh</b>, milliampere-hour। মানে current × ঘণ্টা (h): 2000 mA এক ঘণ্টা, বা 200 mA দশ ঘণ্টা। 1000 mAh = 1 Ah।",
          "ছবিতে এটা একটা area, current যত উঁচু আর সময় যত চওড়া। বেশি টানলে সেটা উঁচু আর সরু হয়, কিন্তু প্রায় তত বড়ই থাকে।",
        ],
        sliders: { mean: "গড় current" },
        formula: "1700 mAh ÷ {mean} mA = {hours} h",
        after: [
          "2000 নয়, 1700 কেন? কাটা কাটা দাগের অংশটা হিসাবে ধরি না: battery বুড়ো হয়, আর একদম খালি করা ভালো নয়। তাই ধরি 85%, এটা আন্দাজ। আর robot-এর current সারাক্ষণ ওঠানামা করে, তাই নিই তার গড়।",
        ],
        remember: "কতক্ষণ চলবে = যে mAh ব্যবহার করা যায় ÷ গড় current।",
      },
      {
        name: "Wh",
        title: "10,000 mAh কি 4000 mAh-এর চেয়ে বেশি?",
        lines: ["একটা power bank-এ লেখা 10,000 mAh। একটা drill-এর battery-তে মাত্র 4000 mAh। কিন্তু power bank-এর ভেতরের <b>cell</b>, মানে battery-র একেকটা টুকরো, দেয় 3.6 V। Drill-এর battery-তে 5টা cell এক সারিতে, তাই 18 V।"],
        ask: "কোনটায় energy বেশি?",
        options: ["Power bank-এ", "Drill-এর battery-তে", "দুটোতেই সমান"],
        right: 1,
        replies: [
          "না, drill-এর battery-তে, দ্বিগুণ! Charge হলো তারের ভেতর যা চলে, আর mAh শুধু বলে কতটা charge বের হয়। কিন্তু volt যত বেশি, সেই charge তত বেশি energy আনে। তাই দুটো গুণ করতে হয়: 10 Ah × 3.6 V = 36 Wh, আর 4 Ah × 18 V = 72 Wh। Wh মানে watt-hour।",
          "ঠিক, দ্বিগুণ! Charge হলো তারের ভেতর যা চলে, আর mAh শুধু বলে কতটা charge বের হয়। কিন্তু volt যত বেশি, সেই charge তত বেশি energy আনে। তাই দুটো গুণ করতে হয়: 10 Ah × 3.6 V = 36 Wh, আর 4 Ah × 18 V = 72 Wh। Wh মানে watt-hour।",
          "না, drill-এর battery-তে দ্বিগুণ। Charge হলো তারের ভেতর যা চলে, আর mAh শুধু বলে কতটা charge বের হয়। কিন্তু volt যত বেশি, সেই charge তত বেশি energy আনে। তাই দুটো গুণ করতে হয়: 10 Ah × 3.6 V = 36 Wh, আর 4 Ah × 18 V = 72 Wh। Wh মানে watt-hour।",
        ],
        remember: "Wh = Ah × V। দুটো battery-র তুলনা করো Wh দিয়ে, mAh দিয়ে নয়।",
        aside: ["আমার power bank 10,000 mAh দেয় না কেন?", "10,000 হলো ভেতরের 3.6 V-এ। বাইরে আসে 5 V: volt বেশি, তাই mAh কম, বড়জোর 10,000 × 3.6 ÷ 5 = 7200। Volt বদলাতে গিয়ে তারও কিছু heat হয়ে যায়।"],
      },
      {
        name: "Volt কীভাবে নামে",
        title: "Volt কীভাবে নামে?",
        lines: [
          "[alkaline:Alkaline], সাধারণ AA: সারা পথ নামে।<br>[nimh:NiMH], যে AA charge করা যায়: প্রায় সমান, শেষে হঠাৎ পড়ে।<br>[liion:Li-ion], ফোনে আর বেশির ভাগ robot-এ: 4.2 থেকে ধীরে নামে। LiPo-ও তাই, শুধু নরম প্যাকেটে।<br>[lfp:LiFePO4], বড় robot-এর lithium: প্রায় সমতল।",
          "প্রতিটা রেখা তার maker-এর graph থেকে, অল্প current-এ। যেখানে maker থামে, সেটাই “খালি”। ফ্যাকাশে রেখা: যেগুলো আগে এঁকেছ।",
        ],
        sliders: { used: "খরচ হয়েছে" },
        after: ["20 থেকে 70% খরচ হতে Li-ion হারায় 0.42 V, কিন্তু LiFePO4 মাত্র 0.08 V। সেখানে meter দিয়ে বোঝা যায় না কতটা বাকি।"],
        remember: "রেখা যত সমতল, volt তত কম বলে battery কতটা ভরা।",
        aside: ["তাহলে robot জানবে কীভাবে?", "সে গোনে: কত current কতক্ষণ গেল, ঠিক যেমন তুমি mAh হিসাব করো। Volt দেখে শুধু ভরা আর খালি, এই দুই মাথা চেনা যায়।"],
      },
      {
        name: "ভেতরের resistor",
        title: "Battery-র ভেতরে একটা resistor",
        lines: ["প্রতিটা battery নিজেও একটু বাধা দেয়, যেন ভেতরে একটা ছোট resistor বসা: <b>internal resistance</b>। সেই robot-এর চারটা [old:পুরনো AA] মিলে 2.4 Ω। Motor চালু হতে 1 A টানলে থাকে 3.5 V: এজন্যই restart! [fresh:নতুন চারটায়] মাত্র 1 Ω, তাই থাকে 5 V:"],
        sliders: { amps: "Motor টানে" },
        formula: "{open} V − {amps} A × {ohms} Ω = {left} V",
        after: [
          `হারানো volt battery-র ভেতরেই <a href="${POWER}?bn">heat</a> হয়: {amps} A × {lost} V = {warm} W। Meter একা প্রায় কিছুই টানে না, তাই সে দেখে পুরো {open} V। পুরনো, ঠান্ডা বা প্রায় খালি হলে Ω বাড়ে।`,
          "একটা নতুন AA-কে [hard:জোরে টানলে] ভেতরে বেশি volt হারায়, তাই রেখা নিচে থাকে আর আগে 0.8 V ছোঁয়: 2120 mAh-এ, 2470-এ নয়।",
        ],
        remember: "কাজের সময়ের volt = বিশ্রামের volt − current × ভেতরের Ω।",
      },
      {
        name: "C",
        title: "কতটা জোরে টানা যায়? C",
        lines: [
          "বড় cell বেশি current দিতে পারে। তাই current-টা বলা হয় cell-এর Ah-এর কত গুণ, এই হিসাবে: <b>C</b>। 2 Ah-এর cell-এ 1C মানে 2 A, আর সে এক ঘণ্টায় খালি। 2C মানে 4 A, আধা ঘণ্টায়।",
          "[pouch:ছোট gadget-এর চ্যাপ্টা cell], বা [power:drill-এর জন্য বানানো গোল cell]:",
        ],
        sliders: { pull: "টানো" },
        sum: [["{pull}C × {ah} Ah", "= {pulls} A"], ["60 min ÷ {pull}", "= {min} min"]],
        after: ["সীমাটা data sheet-এ লেখা থাকে। তার ওপরে গেলে cell বেশি গরম হয় আর নষ্ট হয়। Motor আটকে গেলে যত টানে, সেটাও সীমার নিচে থাকতে হবে।"],
        remember: "সবচেয়ে বেশি current = C × Ah।",
        aside: ["Label-এ লেখা 100C। সত্যি?", `প্রায়ই না। একটা দোকান ছোট drone-এর আটটা cell মেপেছে, label-এ 75C থেকে 150C। মাত্র 30C-তেই, আধা খালি অবস্থায়, কাজের সময় সবচেয়ে খারাপটায় ছিল 3.19 V, সবচেয়ে ভালোটায় 3.44 V, বিশ্রামের 3.7-এর জায়গায়: <a href="${RULES}">Robotics Wiki</a>।`],
      },
      {
        name: "S আর P",
        title: "3S2P মানে কী?",
        lines: [`একটা lithium cell দেয় গড়ে 3.6 V (ভরা 4.2), আর এখানে 2.8 Ah। <b>S</b> বলে কয়টা এক সারিতে (<a href="${PARTS}?bn">series</a>), <b>P</b> বলে কয়টা পাশাপাশি (parallel)। নিজে সাজাও:`],
        sliders: { rows: "S", aside: "P" },
        formula: "{rows}S{aside}P: {packs} V, {ah} Ah, {wh} Wh",
        after: [
          "3S2P: 3 × 3.6 = 10.8 V, পুরো ভরা 3 × 4.2 = 12.6 V, আর 2 × 2.8 = 5.6 Ah। ফাঁদ: কোনো দোকান একই pack-কে লেখে 2P3S, আর cell-প্রতি 3.7 V ধরে 11.1 V।",
          `এক pack-এ কখনো দুই রকম বা দুই বয়সের <a href="${GUARDS}">cell নয়</a>: দুর্বলটা আগে খালি হয়, আগে ভরে। আর cell-এ কখনো <a href="${TOOLS}">solder নয়</a>, সেই heat তার ক্ষতি করে।`,
        ],
        remember: "S দেয় volt, P দেয় Ah। যেভাবেই সাজাও, প্রতিটা cell নিজের Wh-টা আনে।",
      },
      {
        name: "Lithium charge",
        title: "Lithium cell কীভাবে ভরে?",
        lines: ["Charger current-কে উল্টো দিকে cell-এর ভেতর ঠেলে, প্রথমে সব সময় একই, এখানে 2.8 A (1C)। Volt ওঠে, আর 54 minute পরে পৌঁছায় 4.20 V-এ। তখন 91% ভরা।"],
        ask: "এবার charger কী করবে?",
        options: ["থেমে যাবে", "4.20 V ধরে রাখবে", "2.8 A ধরে রাখবে"],
        right: 1,
        replies: [
          "না, তাহলে শেষ 9% ঢুকত না। সে 4.20 V ধরে রাখে। Cell-এর নিজের volt তার যত কাছে আসে, current তত কমে। খুব ছোট হলে তবে থামে।",
          "ঠিক। দুই মাথায় charger-এর 4.20 V, কিন্তু ভেতরে cell-এর নিজের volt এখনো একটু কম। সেটা যত কাছে আসে, current তত কমে। খুব ছোট হলে charger থামে।",
          "না, তাহলে volt 4.20-এর ওপরে যেত, আর সেখানে cell নষ্ট হয়, এমনকি জ্বলতে পারে। সে 4.20 V ধরে রাখে, আর current কমে আসে।",
        ],
        warning: `বোঝার জন্য, করে দেখার জন্য নয়: এই course-এ ধাপ 10-এর আগে কোনো lithium battery নেই। আগে পড়ো <a href="${RULES}">battery-র নিয়মগুলো</a>।`,
        remember: "আগে constant current, তারপর constant voltage: CC-CV। 4.20 V-এর ওপরে নয়।",
        aside: ["সব cell-এর জন্যই কি 4.20 V?", "না। LiFePO4-এর জন্য 3.6 V, আর NiMH-এর নিয়ম একদম আলাদা। তাই charger হতে হয় ঠিক এই ধরনের আর ঠিক এতগুলো cell-এর জন্য।"],
      },
      {
        name: "BMS",
        title: "Pack-এর পাহারাদার: BMS",
        lines: [
          "ভালো একটা lithium pack-এর ভেতরে একটা ছোট board থাকে, <b>BMS</b> (battery management system)। সে প্রতিটা cell আলাদা করে দেখে, আর দরকার হলে switch খুলে current কেটে দেয়। Charger 4.20 V-এ না থামলে সে কাটে, এখানে 4.25-এ।",
          "[fine:সব ঠিক]। একটা cell [empty:বেশি খালি] বা [full:বেশি ভরা]। [much:বেশি current]।",
          "[ahead:একটা cell এগিয়ে]: charge-এর সময় সেটা থেকে একটা resistor দিয়ে একটু ঝরায়, যতক্ষণ না বাকিরা ধরে ফেলে: <b>balancing</b>।",
          "সে নষ্ট cell সারাতে পারে না, টোল পড়লে টের পায় না। কাটলে robot যা তুলে রেখেছে তা পড়ে যায়। তাই তার program volt দেখে আগেই থামে।",
        ],
        warning: `শুধু বোঝার জন্য, করে দেখার জন্য নয়: lithium আসবে ধাপ 10-এ, <a href="${RULES}">নিয়মগুলোর</a> পরে।`,
        remember: "BMS charger-এর বদলি নয়, fuse-এরও নয়।",
        aside: ["Fuse কেন, BMS তো কাটেই?", `BMS-ও একটা board, আর সে নষ্ট হতে পারে। তখন তারটাকে বাঁচায় fuse। সেটাই পরের lesson। কোন BMS কোথায় লাগে, তা আছে <a href="${GUARDS}">Robotics Wiki-তে</a>।`],
      },
      {
        name: "Lithium কেন বিপদ",
        title: "Lithium cell কেন জ্বলে ওঠে?",
        lines: [
          "[run:থেঁতলে গেলে, বেশি ভরলে, বা দুই মাথা ধাতুতে জুড়ে গেলে] cell নিজেকে নিজেই গরম করে। এর নাম <b>thermal runaway</b>।",
          "রেখে দিলে: প্রায় আধা ভরা, ঘরের temperature-এ, যা জ্বলে তা থেকে দূরে। [plane:প্লেনে]: শুধু সাথে, cabin-এ, দুই মাথা ঢাকা।",
          "[swollen:ভেতরে gas হয়ে ফুলে গেলে]: চালিও না, charge কোরো না, চেপো না, ফুটো কোরো না। ঠান্ডা থাকলে gloves পরে দুই মাথায় tape দাও, plastic-এর বাক্সে বালির মধ্যে রাখো, বাইরে। তারপর battery জমা নেয় এমন জায়গায় ফোন করো।",
          "[fire:গরম, ধোঁয়া বা আগুন]: ছুঁয়ো না, নেভাতে যেও না। সবাই বাইরে, দরজা বন্ধ, fire service-এ ফোন।",
        ],
        warning: `বোঝার জন্য, করে দেখার জন্য নয়: ধাপ 10-এর আগে lithium নয়, আর আগে <a href="${RULES}">নিয়মগুলো</a>।`,
        remember: "যে lithium cell-এর চেহারা বদলেছে, তাকে আর কখনো charge নয়।",
      },
    ],
    practice: [
      {
        name: "কতক্ষণ?",
        ask: "একটা robot-এর battery-তে লেখা 2600 mAh, তার 85% ব্যবহার করা যায়। Robot গড়ে 650 mA টানে। কত ঘণ্টা চলবে?",
        how: "আগে বের করো কত mAh ব্যবহার করা যায়।",
        unit: "h",
        replies: {
          right: "ঠিক। 2600 × 0.85 = 2210 mAh। 2210 ÷ 650 = 3.4 ঘণ্টা।",
          all: "না, 4 ঘণ্টা হতো পুরো label ধরলে। ব্যবহার করা যায় 85%: 2210 mAh।",
          turned: "না, উল্টো ভাগ করেছ। mAh-কে current দিয়ে ভাগ করো।",
          wrong: "না। 2600 × 0.85, তারপর 650 দিয়ে ভাগ।",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "Label পড়ো",
        ask: "Label-এ লেখা 2S2P, cell-প্রতি 3.6 V আর 2.8 Ah। পুরো charge হলে কত volt?",
        how: "Lithium cell ভরা হলে কত volt, সেটা charge-এর screen-এ ছিল।",
        unit: "V",
        replies: {
          right: "ঠিক। দুটো সারিতে: 2 × 4.2 = 8.4 V। পাশের দুটো volt বাড়ায় না, দেয় Ah: 5.6। তোমার board-কে এই 8.4 V সইতে হবে, 7.2 নয়।",
          usual: "না, 7.2 V হলো label-এর volt, 2 × 3.6। পুরো ভরা cell-এ থাকে 4.2 V।",
          four: "না, চারটা cell হলেও সারিতে মাত্র দুটো। বাকি দুটো পাশে, তারা বাড়ায় Ah।",
          one: "না, সেটা একটা cell। সারিতে দুটো।",
          wrong: "না। S বলে কয়টা volt যোগ হয়: 2। ভরা cell-এ 4.2 V।",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "চড়াইয়ে",
        ask: "চারটা নতুন AA বিশ্রামে দেয় 6 V, প্রতিটার ভেতরে 0.25 Ω। চড়াইয়ে motor টানে 1.5 A। Motor কত volt পায়?",
        how: "চারটা এক সারিতে, তাই তাদের Ω যোগ হয়।",
        unit: "V",
        replies: {
          right: "ঠিক। 4 × 0.25 = 1 Ω। 1.5 A × 1 Ω = 1.5 V হারায়, থাকে 4.5 V।",
          lost: "না, 1.5 V হলো যা হারায়। 6 থেকে সেটা বাদ দাও।",
          one: "না, এটা একটা cell-এর Ω। সারিতে চারটা, তাই 1 Ω।",
          wrong: "না। আগে সব Ω যোগ করো, 1.5 A দিয়ে গুণ করো, তারপর 6 থেকে বাদ দাও।",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "Robot চড়াইয়ে থামে",
        ask: "একটা robot মেঝেতে ঠিক চলে, কিন্তু চড়াইয়ে restart নেয়। তুমি দেখলে তার LiPo battery ফুলে গেছে। সবার আগে কী করবে?",
        options: ["পুরো charge দেবে, তারপর আবার চালাবে", "থামাবে, এই battery আর চালাবে না, charge-ও দেবে না", "একটা ফুটো করে gas বের করে দেবে"],
        right: 1,
        replies: [
          "না, কখনো না। ফোলা cell-এ charge দিলে জ্বলে উঠতে পারে। থামাও, আর সেটাকে আর কখনো charge দিও না।",
          "ঠিক। চড়াইয়ে বেশি current, আর নষ্ট cell-এর ভেতরে Ω বেশি, তাই volt নামে আর brain restart নেয়। কিন্তু এখন সেটা বড় কথা নয়: ঠান্ডা থাকলে gloves পরে খুলে নাও, দুই মাথায় tape, বালির বাক্সে, বাইরে। নতুন battery ছাড়া এই robot আর চলবে না।",
          "না, কখনো না। ফুটো করলে আগুন ধরতে পারে, আর বের হওয়া gas বিষাক্ত। থামাও, আর হাত দিয়ে চেপো না।",
        ],
      },
    ],
    build: [
      {
        name: "কী কী লাগবে",
        title: "তোমার AA cell-এর ভেতরে কত Ω?",
        lines: [
          "তুমি মাপবে একটা নতুন আর একটা পুরনো AA, আর আগেই বলবে সেটা তিনটা resistor-কে কতক্ষণ চালাবে। সব সংখ্যা হিসাব করা; কেউ এখনো হাতে করে দেখেনি।",
          "Charge করা যায় এমন NiMH AA-ও চলে, তবে কাজের সময় তার volt নামে মাত্র 5 mV-এর মতো (0.005 V)। সেটা দেখা কঠিন।",
        ],
        warning: "শুধু alkaline বা NiMH AA, একবারে একটা। “Lithium” লেখা থাকলে নয়। কিছু charge কোরো না। + থেকে − পর্যন্ত কখনো সোজা তার নয়। পুরনো cell ভেজা বা সাদা গুঁড়ো থাকলে ছুঁয়ো না; ছুঁয়ে ফেললে হাত ধোও।",
        ticks: [
          "একটা নতুন alkaline AA, আর একটা পুরনো, যেমন remote বা দেয়াল ঘড়ি থেকে।",
          "একটা cell-এর holder, একটা লাল আর একটা কালো তার সহ।",
          "22 Ω-এর তিনটা resistor (red, red, black), 1/4 W।",
          "Breadboard, multimeter, আর একটা ঘড়ি।",
        ],
      },
      {
        name: "বিশ্রামের volt",
        title: "বিশ্রামে কার কত volt?",
        lines: ["এখনো কিছু জোড়া নেই, শুধু meter। আগে বলো: পুরনোটা কত দেখাবে?"],
        warning: "Holder-এর দুটো তারের খোলা মাথা যেন কখনো না ছোঁয়।",
        ticks: [
          "Meter: কালো তার COM-এ, লাল তার VΩmA-তে। Dial V-এ, 2 থাকলে 2-এ।",
          "Holder-এর কালো তার − rail-এ, লালটা মুক্ত। নতুন cell বসাও।",
          "Probe ধরো cell-এর দুই মাথার খোলা ধাতুতে, লালটা +-এ। জায়গা না পেলে holder-এর ধাতুতে, তবে প্রতিবার একইভাবে। পড়ো, লিখে রাখো।",
          "পুরনোটা বসাও, একইভাবে পড়ো, লিখে রাখো।",
          "Cell খুলে রাখো।",
        ],
        ask: "পুরনোটা কত দেখাল?",
        options: ["1.5 V-এর বেশি", "1.1 থেকে 1.5 V", "প্রায় 0 V"],
        right: 1,
        replies: [
          "তাহলে সেটা প্রায় নতুন। আরেকটা পুরনো খোঁজো, যেটা remote আর চালাতে পারে না। নইলে এটাতেই চলো।",
          "হ্যাঁ, এমনটাই ভেবেছিলাম। অনেকটা খালি হলেও এক volt-এর বেশি থাকে, তাই বিশ্রামের volt শুনতে ভালোই লাগে।",
          "তাহলে cell-টা একদম শেষ, বা probe ঠিকমতো লাগেনি। Probe আবার ধরো। তাও 0 হলে আরেকটা নাও।",
        ],
      },
      {
        name: "কাজের volt",
        title: "এবার cell-কে কাজ দাও",
        lines: ["পাশাপাশি তিনটা 22 Ω মানে 22 ÷ 3 = 7.33 Ω। এটাই load। নতুন cell দেয় প্রায় 1.55 V, তাই চলবে 1.55 ÷ 7.33 = 0.21 A। Maker বলে ভেতরে 0.15 থেকে 0.3 Ω। আগে বলো নতুনটা কতটা নামবে। আর পুরনোটা?"],
        warning: "Cell সবার শেষে, আর বড়জোর 20 second। Resistor-গুলো গরম হয়, হয়তো 60 °C: ছুঁয়ো না।",
        ticks: [
          "তিনটা 22 Ω, প্রতিটা + rail থেকে − rail-এ। একটা যেন আরেকটাকে না ছোঁয়।",
          "লাল তার + rail-এ।",
          "নতুন cell বসাও, probe আবার তার নিজের দুই মাথায়। 5 second গুনে পড়ো, লিখে রাখো।",
          "এবার পুরনোটা, একইভাবে।",
          "Cell খুলে ফেলো।",
        ],
        ask: "বিশ্রামের volt − কাজের volt: নতুনটা কতটা নামল?",
        options: ["0.02 থেকে 0.15 V", "আরো বেশি", "একটুও না"],
        right: 0,
        replies: [
          "ঠিক এমনটাই হওয়ার কথা। ভেতরে 0.2 Ω ধরলে 0.21 A × 0.2 Ω = 0.042 V, মানে প্রায় 40 mV। একটু বেশিও হতে পারে। আর পুরনোটা? সেটার আরো বেশি নামার কথা, 0.1 V বা তারও বেশি।",
          "Probe কি spring-এ বা breadboard-এ লেগেছে? তাহলে holder-এর Ω-ও ঢুকে গেছে। Cell-এর নিজের মাথায় ধরো। তাও বেশি হলে cell-টা নতুন নয়।",
          "লাল তার কি + rail-এ, resistor-গুলো কি দুই rail-এ? আর dial 20-এ থাকলে meter 0.01 V-এর ছোট কিছু ভালো দেখায় না, 2-এ দাও। NiMH হলে মাত্র 5 mV নামে।",
        ],
      },
      {
        name: "ভেতরের Ω",
        title: "হিসাব করো: ভেতরে কত Ω?",
        lines: ["যতটা নামল × 1000 = mV-এ। Slider সরিয়ে তোমার লেখা সংখ্যাগুলো বসাও। পুরনোটা page করে দেয়:"],
        sliders: { fell: "নতুন: নামল", held: "কাজের সময়", oldFell: "পুরনো: নামল", oldHeld: "কাজের সময়" },
        sum: [["পুরনো: {oldHeld} V ÷ 7.33 Ω", "= {oldAmps} A"], ["{oldLost} V ÷ {oldAmps} A", "= ভেতরে {oldOhms} Ω"]],
                ask: "নতুনটা তুমি করো:",
        unit: "Ω",
        replies: {
          right: "ঠিক! এমন একটা জিনিস মাপলে যা চোখে দেখা যায় না। Maker বলে 0.15 থেকে 0.3 Ω। পুরনোটায় আমরা ধরি 0.4 থেকে 1। 0.5-এর ওপরে হলে সেটা remote-এর জন্য ভালো, motor-এর জন্য নয়: এমন চারটা দিয়েই প্রথম screen-এর robot restart নেয়।",
          milli: "এটা mΩ-এ। 1000 দিয়ে ভাগ করে Ω-এ লেখো।",
          turned: "না, উল্টো ভাগ করেছ। যতটা নামল, তাকে current দিয়ে ভাগ করো।",
          amps: "এটা current। এবার যতটা নামল, V-এ, তাকে এই current দিয়ে ভাগ করো।",
          wrong: "না। আগে কাজের volt ÷ 7.33: সেটা current। তারপর mV ÷ 1000, আর সেটাকে current দিয়ে ভাগ।",
          empty: "একটা সংখ্যা লেখো।",
        },
        remember: "cell ভালো কি না, বলে তার কাজের volt।",
        aside: ["আমারটা maker-এর চেয়ে বেশি কেন?", "Maker মাপে খুব ছোট একটা ধাক্কায়: Energizer 0.1 second-এ, অন্যরা second-এ 1000 বার বদলে (1 kHz)। Cell-এর ভেতরে charge-কে ভেজা একটা paste-এর ভেতর দিয়ে যেতে হয়, আর সেটা ধীর। অত অল্প সময়ে সেই বাধা পুরো দেখা যায় না। তুমি 5 second অপেক্ষা করেছ, তাই তোমারটা বড়।", "আর probe holder-এর ধাতুতে ধরলে তার Ω-ও যোগ হয়। তাই cell-এর নিজের মাথায় ধরা ভালো।"],
      },
      {
        name: "কতক্ষণ চলবে",
        title: "কতক্ষণ চলবে? মাপার আগে বলো",
        lines: ["এবার নতুন cell-টা চলবে একদম খালি হওয়া পর্যন্ত, তাই এখানে 85% নয়। যেকোনো load-এর জন্য হিসাবটা এমন:"],
        sum: [["1. গড় volt", "প্রায় 1.2 V"], ["2. 1.2 V ÷ 7.33 Ω", "= 0.16 A"], ["3. 0.16 A-তে mAh", "প্রায় 2300"]],
        after: ["তার রেখা ধরে 1.5 থেকে 0.8 V-এ নামতে গড়টা প্রায় 1.2। 2300 আসে maker-এর রেখা থেকে: 0.12 A-তে 2470 mAh, 0.28 A-তে 2120, আর আমরা এ দুটোর মাঝে। অন্য load হলে তার নিজের Ω বসাও, আর mAh নাও তোমার cell-এর data sheet থেকে। শেষ ধাপটা তোমার।"],
        ask: "কত ঘণ্টা চলবে?",
        unit: "h",
        replies: {
          right: "ঠিক। 0.16 A = 160 mA। 2300 ÷ 160 = 14 ঘণ্টার মতো, 0.8 V পর্যন্ত। এটা ঠিক হবে যদি cell তার রেখা ধরে চলে। পরের screen-এ সেটাই দেখো।",
          milli: "Unit মেলেনি: 0.16 A মানে 160 mA। 2300-কে 160 দিয়ে ভাগ করো।",
          turned: "না, উল্টো ভাগ করেছ। mAh ÷ mA = ঘণ্টা।",
          wrong: "না। 0.16 A = 160 mA। তারপর 2300 mAh ÷ 160 mA।",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "এক ঘণ্টা",
        title: "এক ঘণ্টা চালিয়ে দেখো",
        lines: ["এক ঘণ্টায় যায় 2300-এর মধ্যে 160 mAh, মানে 7%। আস্তে আর জোরে টানার রেখা দুটোর মাঝে সেখানে প্রায় 1.4 V (NiMH: 1.3)। তেমনটা পড়লে তোমার cell রেখা ধরেই চলছে।"],
        warning: "Breadboard একটা থালার ওপর, আশেপাশে কাগজ বা কাপড় নয়: resistor-গুলো মিলে 0.33 W দেয়, আর গরম থাকে। ঘর ছাড়ার বা ঘুমানোর আগে cell খুলে নাও। NiMH হলে 1.0 V-এ থামো।",
        ticks: [
          "নতুন cell বসাও। সময় লেখো, আর volt পড়ো আগের মতো। Resistor তিনটাই থাকবে।",
          "চালু করার 30 minute পরে পড়ো।",
          "আর চালু করার 60 minute পরে। 1.4 V-এর কাছে? অনেক কম হলে দেখো কোনো তার ঢিলা কি না।",
          "Cell খুলে ফেলো। শেষ পর্যন্ত চালাবে শুধু alkaline, আর জেগে থাকতে: 14 ঘণ্টায় 0.8 V?",
        ],
        remember: "গড় volt ÷ Ω দেয় current, আর mAh ÷ current দেয় ঘণ্টা।",
        sources: [
          `Alkaline AA: রেখা, 100 mA-তে 2480 mAh আর 500 mA-তে 1400, নতুন হলে 0.15 থেকে 0.3 Ω: <a href="${E91}">Energizer E91</a>। 0.1 second-এর মাপ আর 1 kHz: <a href="${INNER}">Energizer</a>। পুরনো-নতুন মেশানো আর charge করা কেন নয়: <a href="${ALKALINE}">তার বই</a>। 2470 আর 2120 mAh আমরা তার রেখা থেকে যোগ করে পেয়েছি।`,
          `NiMH: <a href="${ENELOOP}">Panasonic eneloop</a>, 1900 mAh আর 1 kHz-এ 25 mΩ। রেখাটা তার 2000 mAh-এর <a href="${SISTER}">বোনের</a>, চোখে পড়া। Li-ion: <a href="${P28A}">Molicel P28A</a>। LiFePO4: <a href="${LFP}">Lithium Werks</a>।`,
          `হিসাব মেলানো <a href="${SUMS}">Robotics Wiki-র উদাহরণের</a> সাথে। BMS-এর 2.7 V, 4.25 V আর 50 A: <a href="${GUARDS}">সেখানকার</a> একটা board।`,
          `আগুন: <a href="${FIRE}">U.S. Fire Administration</a>। রাখা: <a href="${STORE}">সেখানেই</a>। ফোলা cell: <a href="${SWOLLEN}">EPA</a>, <a href="${OUTDOORS}">ACT-র fire service</a> আর <a href="${PIERCE}">University of Reading</a>। প্লেন: <a href="${PLANE}">FAA</a>।`,
          `আন্দাজ: 85%, পুরনো cell-এর Ω, আর 0.5 Ω যে motor-এর জন্য বেশি, robot-এর current আর তার 4 V। 14 ঘণ্টা, 1.4 V আর 60 °C হিসাব করা, কেউ মাপেনি; 60 °C এসেছে <a href="${RESISTOR}">resistor-এর maker-এর</a> সীমা থেকে, 25 °C-এর ঘরে।`,
        ],
      },
    ],
  },
  en: {
    title: "Battery",
    names: {
      hours: "time, h", mean: "current, mA", used: "used up, %", volts: "voltage, V", empty: "empty: {n} V", gave: "given so far, mAh", soft: "softly: 0.12 A", hard: "hard: 0.28 A", here_empty: "0.8 V: empty", minutes: "time, min", volts_cell: "voltage at the poles of the cell, V", amps: "current, A", same_amps: "the current stays", same_volts: "the volts stay",
      alkaline: "Alkaline", nimh: "NiMH", liion: "Li-ion", lfp: "LiFePO4", needs: "the brain needs 4 V", restarts: "the brain restarts", motors_on: "motors on", boxes: "{n} boxes", box: "one box: 3.6 V × 1 Ah = 3.6 Wh", load: "motors", battery: "inside the battery",
      maker_most: "{n}C at most", pouch: "flat cell, 2 Ah", power: "round cell, 2.8 Ah", v: "V", full_volts: "full: {n} V", too_full: "not above 4.25 V", too_empty: "not below 2.7 V",
      does_fine: "all is well: the switch is closed, current flows", does_empty: "one cell is nearly empty: it cuts off", does_full: "one cell is full: it stops the charging", does_much: "over 50 A: it cuts off at once", does_ahead: "it bleeds the cell that is ahead",
      hotter: "the cell gets hot", faster: "its chemistry speeds up", more_heat: "more heat", no_end: "a loop without an end", ours: "3S2P: 60 Wh", large: "24 V, 20 Ah: 480 Wh", comes: "may come along", asks: "if the airline says yes, two at most", stays: "not with a passenger",
      far: "outside, away from the house", taped: "tape on both poles", sand: "sand", do_not_fight: "do not fight it", call: "out, then call", swollen_pack: "the battery on top has swollen", fresh: "new", own_load: "three 22 Ω", own_cell: "your cell",
    },
    kit: { cell: ["New AA cell", "alkaline"], used: ["Used AA cell", "from a remote or clock"], parts: ["22 Ω, three", "red, red, black"], meter: ["Multimeter", "reads volts"], board: ["Breadboard", "joins it all"] },
    learn: [
      {
        name: "5.9 V, yet it restarts",
        title: "The meter says 5.9 V. So why does it restart?",
        lines: [
          "A robot runs on four old AA cells. While it stands, the meter shows 5.9 V, nearly as much as with new ones. Its brain, the chip that runs the program, needs at least 4 V. Yet it restarts whenever the motors start.",
          "After this lesson you can say how long a battery lasts, how much it can give, and why lithium needs care.",
        ],
        ask: "What does the meter show just when the motors start?",
        options: ["Still 5.9 V", "Less, then 5.9 V again", "0 V, it is dead"],
        right: 1,
        replies: [
          "No, look: it sinks to 3.5 V, below the 4. Later it is 5.9 V again, so whoever measures then finds nothing. Why it sinks comes soon.",
          "Right, it sinks to 3.5 V, below the 4. Later it is 5.9 V again, so whoever measures then finds nothing. Why it sinks comes soon.",
          "No, it only sinks to 3.5 V, below the 4. Later it is 5.9 V again, so whoever measures then finds nothing. Why it sinks comes soon.",
        ],
        remember: "judge a battery while it works, not while it rests.",
      },
      {
        name: "mAh",
        title: "How long does it last? mAh",
        lines: [
          "On a battery stands <b>2000 mAh</b>, milliampere-hours. That is current × hours (h): 2000 mA for one hour, or 200 mA for ten. 1000 mAh = 1 Ah.",
          "In the picture it is an area, as high as the current and as wide as the time. With more current it gets higher and narrower, but stays nearly as large.",
        ],
        sliders: { mean: "Mean current" },
        formula: "1700 mAh ÷ {mean} mA = {hours} h",
        after: [
          "Why 1700 and not 2000? We leave out the dashed part, for a battery gets old: 85% is assumed. A robot's current goes up and down, so take its mean.",
        ],
        remember: "run time = the mAh that one can use ÷ the mean current.",
      },
      {
        name: "Wh",
        title: "Are 10,000 mAh more than 4000 mAh?",
        lines: ["A power bank says 10,000 mAh. The battery of a cordless drill says only 4000 mAh. But a <b>cell</b>, one of the pieces that a battery is made of, gives 3.6 V, and that is all the power bank has inside. The drill's battery has 5 cells in a row, so 18 V."],
        ask: "Which one holds more energy?",
        options: ["The power bank", "The drill's battery", "Both the same"],
        right: 1,
        replies: [
          "No, the drill's battery, twice as much! Charge is what flows in a wire, and mAh only say how much of it comes out. But the more volts, the more energy the same charge brings along. So one multiplies the two: 10 Ah × 3.6 V = 36 Wh, and 4 Ah × 18 V = 72 Wh. Wh are watt-hours.",
          "Right, twice as much! Charge is what flows in a wire, and mAh only say how much of it comes out. But the more volts, the more energy the same charge brings along. So one multiplies the two: 10 Ah × 3.6 V = 36 Wh, and 4 Ah × 18 V = 72 Wh. Wh are watt-hours.",
          "No, the drill's battery holds twice as much. Charge is what flows in a wire, and mAh only say how much of it comes out. But the more volts, the more energy the same charge brings along. So one multiplies the two: 10 Ah × 3.6 V = 36 Wh, and 4 Ah × 18 V = 72 Wh. Wh are watt-hours.",
        ],
        remember: "Wh = Ah × V. Compare two batteries by their Wh, not by their mAh.",
        aside: ["Why does my power bank not give 10,000 mAh?", "The 10,000 are at the 3.6 V inside. What comes out has 5 V: more volts, so fewer mAh, at most 10,000 × 3.6 ÷ 5 = 7200. And some of that becomes heat when the volts are changed."],
      },
      {
        name: "The way down",
        title: "How do the volts sink?",
        lines: [
          "[alkaline:Alkaline], the usual AA: downhill all the way.<br>[nimh:NiMH], the AA one can charge: nearly level, then it falls.<br>[liion:Li-ion], in phones and most robots: slowly down from 4.2. LiPo is that in a soft bag.<br>[lfp:LiFePO4], lithium for large robots: flat.",
          "From the makers' graphs, at a small current. “Empty” is where they stop. Faint lines are those drawn before.",
        ],
        sliders: { used: "Used up" },
        after: ["From 20 to 70% used, Li-ion loses 0.42 V, but LiFePO4 only 0.08 V. There a meter cannot tell how much is left."],
        remember: "the flatter the line, the less the volts say how full the battery is.",
        aside: ["Then how does the robot know?", "It counts: how much current flowed for how long, just as you do with mAh. The volts only show the two ends, full and empty."],
      },
      {
        name: "The resistor inside",
        title: "A resistor inside the battery",
        lines: ["Every battery resists a little, as if a resistor sat inside: its <b>internal resistance</b>. In that robot's four [old:old AA cells] it is 2.4 Ω together. To start, the motors take 1 A, and 3.5 V are left: the restart! With [fresh:new ones], only 1 Ω, 5 V stay:"],
        sliders: { amps: "The motors take" },
        formula: "{open} V − {amps} A × {ohms} Ω = {left} V",
        after: [
          `The lost volts become <a href="${POWER}?en">heat</a> inside: {amps} A × {lost} V = {warm} W. A meter alone takes almost no current, so nothing is lost and it sees {open} V. Old, cold or nearly empty means more ohms.`,
          "One new AA [hard:pulled hard] loses more inside, so its line lies lower and reaches 0.8 V sooner: after 2120 mAh, not 2470.",
        ],
        remember: "volts at work = at rest − current × ohms inside.",
      },
      {
        name: "C",
        title: "How hard may one pull? C",
        lines: [
          "A large cell can give more current. So the current is told as so many times the cell's Ah: <b>C</b>. For a cell of 2 Ah, 1C is 2 A, and it is empty in an hour. 2C is 4 A, half an hour.",
          "[pouch:A flat cell for a small gadget], or [power:a round one made for drills]:",
        ],
        sliders: { pull: "Pull" },
        sum: [["{pull}C × {ah} Ah", "= {pulls} A"], ["60 min ÷ {pull}", "= {min} min"]],
        after: ["The limit stands in the data sheet. Beyond it a cell gets too hot and is damaged. What blocked motors take has to stay below it too."],
        remember: "the largest current = C × Ah.",
        aside: ["The label says 100C. Is that true?", `Often not. A shop measured eight cells for small drones, labelled 75C to 150C. At only 30C, half empty, the worst had 3.19 V left at work and the best 3.44 V, not the 3.7 of a cell at rest: <a href="${RULES}">Robotics Wiki</a>.`],
      },
      {
        name: "S and P",
        title: "What does 3S2P mean?",
        lines: [`A lithium cell gives 3.6 V on average (4.2 when full), and here 2.8 Ah. <b>S</b> says how many are in a row (<a href="${PARTS}?en">series</a>), <b>P</b> how many side by side (parallel). Stack them yourself:`],
        sliders: { rows: "S", aside: "P" },
        formula: "{rows}S{aside}P: {packs} V, {ah} Ah, {wh} Wh",
        after: [
          "3S2P: 3 × 3.6 = 10.8 V, when full 3 × 4.2 = 12.6 V, and 2 × 2.8 = 5.6 Ah. A trap: some shops write 2P3S for the same pack, and 11.1 V, for they count 3.7 V a cell.",
          `Never put unlike cells, or cells of two ages, <a href="${GUARDS}">into one pack</a>: the weak one is empty and full first. And never <a href="${TOOLS}">solder on a cell</a>, that heat harms it.`,
        ],
        remember: "S gives the volts, P the Ah. Each cell brings its own Wh, however you stack them.",
      },
      {
        name: "Charging lithium",
        title: "How is a lithium cell filled?",
        lines: ["A charger pushes current backwards into the cell, at first always the same, here 2.8 A (1C). The volts climb, and after 54 minutes they are at 4.20 V. 91% are in."],
        ask: "What does the charger do now?",
        options: ["It stops", "It holds 4.20 V", "It holds 2.8 A"],
        right: 1,
        replies: [
          "No, then the last 9% would never get in. It holds 4.20 V. The nearer the cell's own volts come to that, the less current flows. When it is very small, the charger stops.",
          "Right. At the poles stand the charger's 4.20 V, but inside, the cell's own volts are still a bit lower. The nearer they come, the less current flows. When it is very small, the charger stops.",
          "No, then the volts would go above 4.20, and there the cell is ruined and may even burn. It holds 4.20 V, and the current shrinks.",
        ],
        warning: `To understand, not to try: no lithium battery before step 10 of this course. First read <a href="${RULES}">the rules for batteries</a>.`,
        remember: "first constant current, then constant voltage: CC-CV. Not above 4.20 V.",
        aside: ["Is it 4.20 V for all cells?", "No. For LiFePO4 it is 3.6 V, and NiMH has quite other rules. So a charger has to be made for just this kind, and for just this number of cells."],
      },
      {
        name: "BMS",
        title: "The guard in the pack: the BMS",
        lines: [
          "In a good lithium pack sits a small board, the <b>BMS</b>, battery management system. It watches each cell and has a switch. If a charger does not stop at 4.20 V, it cuts off, here at 4.25.",
          "[fine:All is well]. A cell [empty:too empty] or [full:too full]. [much:Too much current].",
          "[ahead:One cell ahead]: a resistor bleeds it while charging, until all are even: <b>balancing</b>.",
          "It cannot mend a cell or feel a dent. When it cuts, whatever the robot holds up falls. So its program stops earlier.",
        ],
        warning: `To understand, not to try: lithium comes in step 10, after <a href="${RULES}">the rules</a>.`,
        remember: "a BMS replaces neither the charger nor the fuse.",
        aside: ["Why a fuse, if the BMS cuts off?", `A BMS is a board too, and can break. Then the fuse saves the wire. That is the next lesson. Which BMS fits where stands in the <a href="${GUARDS}">Robotics Wiki</a>.`],
      },
      {
        name: "Why lithium is dangerous",
        title: "Why does a lithium cell catch fire?",
        lines: [
          "[run:Crushed, overfilled or shorted by metal], a cell heats itself: <b>thermal runaway</b>.",
          "Put away: about half full, at room temperature, away from what burns. [plane:In a plane]: in the cabin only, poles covered.",
          "[swollen:Swollen with gas]: do not use it, charge it, press it or pierce it. If it is cool, put on gloves, tape both poles, and lay it in sand in a plastic box, outside. Then call a place that takes batteries.",
          "[fire:Hot, smoking or on fire]: do not touch or fight it. Everybody out, door shut, call the fire service.",
        ],
        warning: `To understand, not to try: no lithium before step 10, and first <a href="${RULES}">the rules</a>.`,
        remember: "a lithium cell that has changed its shape is never charged again.",
      },
    ],
    practice: [
      {
        name: "How long?",
        ask: "A robot's battery says 2600 mAh, and 85% of it can be used. The robot takes 650 mA on average. How many hours does it run?",
        how: "First find how many mAh can be used.",
        unit: "h",
        replies: {
          right: "Right. 2600 × 0.85 = 2210 mAh. 2210 ÷ 650 = 3.4 hours.",
          all: "No, 4 hours would be with the whole label. 85% can be used: 2210 mAh.",
          turned: "No, you divided the wrong way round. Divide the mAh by the current.",
          wrong: "No. 2600 × 0.85, then divided by 650.",
          empty: "Write a number.",
        },
      },
      {
        name: "Read the label",
        ask: "A label says 2S2P, with 3.6 V and 2.8 Ah for each cell. How many volts does it have when it is fully charged?",
        how: "How many volts a full lithium cell has stood on the screen about charging.",
        unit: "V",
        replies: {
          right: "Right. Two in a row: 2 × 4.2 = 8.4 V. The two beside them add no volts but Ah: 5.6. Your board has to bear these 8.4 V, not 7.2.",
          usual: "No, 7.2 V are the volts of the label, 2 × 3.6. A full cell has 4.2 V.",
          four: "No, there are four cells, but only two in a row. The other two stand beside them and add Ah.",
          one: "No, that is one cell. There are two in a row.",
          wrong: "No. S says how many volts add up: 2. A full cell has 4.2 V.",
          empty: "Write a number.",
        },
      },
      {
        name: "Uphill",
        ask: "Four new AA cells give 6 V at rest, with 0.25 Ω inside each. Uphill the motors take 1.5 A. How many volts do they get?",
        how: "The four are in a row, so their ohms add up.",
        unit: "V",
        replies: {
          right: "Right. 4 × 0.25 = 1 Ω. 1.5 A × 1 Ω = 1.5 V are lost, and 4.5 V are left.",
          lost: "No, 1.5 V are what is lost. Take them away from the 6.",
          one: "No, those are the ohms of one cell. There are four in a row, so 1 Ω.",
          wrong: "No. First add up all the ohms, multiply by 1.5 A, then take that away from the 6.",
          empty: "Write a number.",
        },
      },
      {
        name: "It stops uphill",
        ask: "A robot runs well on the floor, but restarts uphill. You see that its LiPo battery has swollen. What do you do first?",
        options: ["Charge it fully, then drive on", "Stop it, and never use or charge this battery again", "Prick a hole to let the gas out"],
        right: 1,
        replies: [
          "No, never. A swollen cell can catch fire when it is charged. Stop the robot, and never charge this battery again.",
          "Right. Uphill the current is larger, and a spoiled cell has more ohms inside, so the volts sink and the brain restarts. But that does not matter now: if it is cool, take it out with gloves, tape both poles, into the box with sand, outside. This robot does not run again without a new battery.",
          "No, never. A hole can set it on fire, and the gas is poisonous. Stop the robot, and do not press on the battery.",
        ],
      },
    ],
    build: [
      {
        name: "What you need",
        title: "How many ohms are inside your AA cell?",
        lines: [
          "You measure a new and a used AA, and foretell how long the new one feeds three resistors. All is computed, nobody has tried it yet.",
          "A NiMH AA works too, but sinks by only 5 mV (0.005 V) at work.",
        ],
        warning: "Only alkaline or NiMH AA, one at a time. Not if “Lithium” is written on it. Charge nothing. Never a wire straight from + to −. If the old cell is wet or has a white crust, do not touch it; if you did, wash your hands.",
        ticks: [
          "A new alkaline AA cell, and a used one, from a remote or a wall clock.",
          "A holder for one cell, with a red and a black wire.",
          "Three resistors of 22 Ω (red, red, black), 1/4 W.",
          "A breadboard, a multimeter, and a clock.",
        ],
      },
      {
        name: "Volts at rest",
        title: "How many volts at rest?",
        lines: ["Only the meter for now. Say first: what will the used one show?"],
        warning: "The holder's two bare wire ends must never touch.",
        ticks: [
          "Meter: black lead into COM, red into VΩmA. Dial to V, to 2 if there is one.",
          "Black wire into the − rail, the red one stays free. Put in the new cell.",
          "Probes to bare metal at the cell's two ends, red to the +. No room? Use the holder's metal, but every time. Write it down.",
          "Now the used one, in the same way.",
          "Take the cell out.",
        ],
        ask: "What did the used one show?",
        options: ["Over 1.5 V", "1.1 to 1.5 V", "Nearly 0 V"],
        right: 1,
        replies: [
          "Then it is nearly new. Better take one that no longer works a remote.",
          "Yes. Even a much used one has over one volt, so its volts at rest sound quite good.",
          "Then it is dead, or the probes did not touch. Try again, or take another one.",
        ],
      },
      {
        name: "Volts at work",
        title: "Now let the cell work",
        lines: ["The load is three times 22 Ω side by side: 22 ÷ 3 = 7.33 Ω. A new cell gives about 1.55 V, so 0.21 A. Its maker says 0.15 to 0.3 Ω inside. Say first how far it will sink. And the used one?"],
        warning: "The cell goes in last, and for 20 seconds at most. The resistors get hot, perhaps 60 °C: do not touch them.",
        ticks: [
          "Three times 22 Ω, each from the + rail to the − rail, apart from each other.",
          "The red wire into the + rail.",
          "New cell in, probes to its two ends. Count 5 seconds, read, write it down.",
          "Now the used one, in the same way.",
          "Take the cell out.",
        ],
        ask: "Volts at rest − at work: how far did the new one sink?",
        options: ["0.02 to 0.15 V", "More", "Not at all"],
        right: 0,
        replies: [
          "Good. With 0.2 Ω inside, 0.21 A × 0.2 Ω = 0.042 V, about 40 mV. The used one should sink more, 0.1 V or over.",
          "Were the probes on the spring? Then the ohms of the holder are in it too. Hold them to the cell itself. If it is still more, the cell is not new.",
          "Is the red wire in, does each resistor reach both rails? With the dial at 20 a meter shows steps of 0.01 V, so set it to 2. NiMH sinks by only 5 mV.",
        ],
      },
      {
        name: "Ohms inside",
        title: "Work it out: ohms inside",
        lines: ["Volts at rest − at work, × 1000, gives mV. Move the sliders to what you wrote down. The page does the used one:"],
        sliders: { fell: "New: sank", held: "At work", oldFell: "Used: sank", oldHeld: "At work" },
        sum: [["used: {oldHeld} V ÷ 7.33 Ω", "= {oldAmps} A"], ["{oldLost} V ÷ {oldAmps} A", "= {oldOhms} Ω inside"]],
                ask: "You do the new one:",
        unit: "Ω",
        replies: {
          right: "Right! Nobody can see that, and you have measured it. Its maker says 0.15 to 0.3 Ω. For the used one we expect 0.4 to 1. Above 0.5 it is still good for a remote, but not for motors: four of those make the robot of the first screen restart.",
          milli: "That is in mΩ. Divide by 1000 and write Ω.",
          turned: "No, you divided the wrong way round. Divide what it sank by by the current.",
          amps: "That is the current. Now divide what it sank by, in V, by this current.",
          wrong: "No. First volts at work ÷ 7.33: that is the current. Then mV ÷ 1000, and divide that by the current.",
          empty: "Write a number.",
        },
        remember: "judge a cell by its volts at work.",
        aside: ["Why is mine larger than the maker's?", "Makers measure with a very short push: Energizer in 0.1 seconds, others by turning the current round 1000 times a second (1 kHz). Inside the cell charge has to travel through a wet paste, and that is slow. In so short a time one does not see all of this resistance. You waited for 5 seconds, so yours is larger.", "And with the probes on the holder's metal its ohms are added. So the cell itself is the better place."],
      },
      {
        name: "How long it lasts",
        title: "How long will it last? Say it before you measure",
        lines: ["Now the new cell will run until it is empty, so no 85% here. For any load it goes like this:"],
        sum: [["1. mean volts", "about 1.2 V"], ["2. 1.2 V ÷ 7.33 Ω", "= 0.16 A"], ["3. mAh at 0.16 A", "about 2300"]],
        after: ["1.2 V is about the mean along its line, from 1.5 down to 0.8. The 2300 come from the maker's lines: 2470 mAh at 0.12 A, 2120 at 0.28 A, and we are between them. For another load put in its own ohms, and take the mAh from your cell's data sheet. The last step is yours."],
        ask: "How many hours will it last?",
        unit: "h",
        replies: {
          right: "Right. 0.16 A = 160 mA. 2300 ÷ 160 is about 14 hours, down to 0.8 V. That is only true if the cell follows its line, and the next screen checks that.",
          milli: "The units do not match: 0.16 A are 160 mA. Divide 2300 by 160.",
          turned: "No, you divided the wrong way round. mAh ÷ mA = hours.",
          wrong: "No. 0.16 A = 160 mA. Then 2300 mAh ÷ 160 mA.",
          empty: "Write a number.",
        },
      },
      {
        name: "An hour",
        title: "Let it run for an hour",
        lines: ["An hour takes 160 of the 2300 mAh, 7%. There, between the lines for soft and hard, it is about 1.4 V (NiMH: 1.3). Does your cell do that?"],
        warning: "Breadboard on a plate, no paper or cloth near: the resistors stay hot, 0.33 W together. Take the cell out before you leave or go to sleep. With NiMH stop at 1.0 V.",
        ticks: [
          "New cell in. Note the time, read the volts as before. The resistors stay in.",
          "Read 30 minutes after the start.",
          "And 60 minutes after the start. Near 1.4 V? If much less, look for a loose wire.",
          "Take the cell out. To the end only with alkaline, and while you are awake: 0.8 V after 14 hours?",
        ],
        remember: "mean volts ÷ ohms gives the current, and mAh ÷ current the hours.",
        sources: [
          `Alkaline AA: its line, 2480 mAh at 100 mA and 1400 at 500 mA, 0.15 to 0.3 Ω when new: <a href="${E91}">Energizer E91</a>. The push of 0.1 seconds and 1 kHz: <a href="${INNER}">Energizer</a>. Why not to mix old and new ones, nor charge them: <a href="${ALKALINE}">its handbook</a>. The 2470 and 2120 mAh we added up from its lines.`,
          `NiMH: <a href="${ENELOOP}">Panasonic eneloop</a>, 1900 mAh and 25 mΩ at 1 kHz. The line is that of its <a href="${SISTER}">sister</a> of 2000 mAh, read by eye. Li-ion: <a href="${P28A}">Molicel P28A</a>. LiFePO4: <a href="${LFP}">Lithium Werks</a>.`,
          `The sums agree with <a href="${SUMS}">the example of the Robotics Wiki</a>. The 2.7 V, 4.25 V and 50 A of the BMS: a board <a href="${GUARDS}">from there</a>.`,
          `Fire: <a href="${FIRE}">U.S. Fire Administration</a>. Storing: <a href="${STORE}">the same</a>. A swollen cell: <a href="${SWOLLEN}">EPA</a>, the <a href="${OUTDOORS}">fire service of the ACT</a> and the <a href="${PIERCE}">University of Reading</a>. Planes: <a href="${PLANE}">FAA</a>.`,
          `Assumed: the 85%, the ohms of old cells and that 0.5 Ω are too many for motors, the robot's current and its 4 V. The 14 hours, 1.4 V and 60 °C are computed, nobody has measured them; the 60 °C from the limits of <a href="${RESISTOR}">a resistor's maker</a>, in a room of 25 °C.`,
        ],
      },
    ],
  },
};
