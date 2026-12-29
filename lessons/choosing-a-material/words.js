// Every word of this lesson, in both languages. The two say the same: whoever changes one changes the other.
//
//   [alu:aluminium]              a word that can be pressed: it changes the picture
//   {sink}                       a number that the picture gives back
//
// `right` names the reply that is right. What a screen can have: html() in ../player/player.js.

const SAFETY = "../safety-factor/";
const FATIGUE = "../stress-concentration-fatigue/";
const BENDING = "../bending/";
const STRESS = "../stress-and-strain/";
const HEAT = "../heat-and-heat-sink/";
const FRAMES = "https://robotics-wiki.jewelnath.dev/wiki/components/mechanical/frame-fastener.html";
const ALU = "https://www.protolabs.com/media/h54d0gnp/2026-026-cnc-material-data-sheet_aluminum-6061-t651_t6.pdf";
const STEEL = "https://www.engineeringtoolbox.com/metal-alloys-densities-d_50.html";
const PLA = "https://prusament.com/wp-content/uploads/2022/10/PLA_Prusament_TDS_2021_10_EN.pdf";
const NYLON = "https://polymaker.com/wp-content/uploads/lana-downloads/TDS_Polymaker_PolyMide-CoPA_V5.5_2026-01-06_EN.pdf";
const CARBON = "https://hexcel.com/wp-content/uploads/2025/12/HexPly_8552_eu_DataSheet1.pdf";
const STRIP = "https://dragonplate.com/dragonplate-carbon-strip-rectangle-196-x-787-x-24";
const CAR = "https://news.asu.edu/20180516-discoveries-asu-study-hot-cars-can-hit-deadly-temperatures-within-one-hour";
const CREEP = "https://arxiv.org/abs/2302.11240";
const ALU_BAR = "https://www.metals4uonline.com/aluminum-flat-bar-6061-3_8thsx3_4ths";
const STEEL_BAR = "https://www.metals4uonline.com/steel-flat-bar-hot-3_8thx3_4ths/";
const PLA_SPOOL = "https://www.matterhackers.com/store/l/black-mh-build-series-pla-filament-175mm-1kg-cardboard/sk/M-NCJ-PEK5";
const NYLON_SPOOL = "https://www.matterhackers.com/store/l/natural-mh-build-series-nylon-filament-175mm-1kg/sk/M41S86CY";

export const WORDS = {
  bn: {
    title: "Choosing a material",
    names: {
      steel: "Steel", alu: "Aluminium", carbon: "Carbon", pla: "PLA", nylon: "Nylon",
      five: "কতটা নামে, 5 গুণ বড় করে আঁকা", sinks: "নামে {n} mm", tall: "{name}, {n} mm উঁচু",
      above: "হাতটা, ওপর থেকে দেখা", cubes: "1 cm-এর 40টা cube", cube: "1 cm³ = {n} g",
      limit: "সীমা", of: "{b}-এর {a}", unknown: "জানা নেই", worst: "সবচেয়ে খারাপ মুহূর্ত", daily: "প্রতিদিন", weighs: "হাতের ওজন",
      fibres_above: "Carbon-এর হাত, ওপর থেকে দেখা", along: "Carbon, fibre লম্বালম্বি", across: "Carbon, fibre আড়াআড়ি", woven: "Carbon, বোনা",
      around: "চারপাশের গরম", softens: "যেখানে নরম হয়", room: "ঘর, {n} °C", motor: "motor, {n} °C", car: "গাড়িতে, রোদে, {n} °C", soft_pla: "PLA, {n} °C", soft_nylon: "nylon, {n} °C", soft_carbon: "carbon-এর আঠা, {n} °C", metals: "ধাতু: এর অনেক ওপরে",
      dry: "শুকনা nylon", damp: "ভেজা nylon", fresh: "PLA, load দেওয়ার পরপর", week: "PLA, একই load-এ এক সপ্তাহ পরে",
      per_kilo: "এক kg-র দাম", per_arm: "একটা হাতের material-এর দাম",
      asks: ["1. Stiff? কত জায়গা?", "2. চারপাশে কী আছে?", "3. কীভাবে, কত দ্রুত?", "4. গ্রাম, না টাকা?"],
      answers: { arm: ["10 mm-এর বেশি না", "ঠান্ডা, শুকনা", "সোজা bar, কেটে", "দুটোই জরুরি"], finger: ["উঁচু করা যায়", "ঠান্ডা, হালকা load", "আঁকাবাঁকা, আজই", "টাকা"], bumper: ["না, দেবে যেতে হবে", "ধাক্কা খায়", "print করে", "একটাই বাকি"], drone: ["10 mm-এর বেশি না", "বৃষ্টি, গরম না", "সোজা bar, কেটে", "প্রতিটা গ্রাম"] },
      takes: "নাও: {name}",
      plate: "aluminium-এর একটা plate", first: "প্রথম হাত", second: "অন্য material", alike: "দুটো হাতই সমান stiff হতে হবে",
      mount: "motor-এর mount", bends: "নরম হয়ে বেঁকে যায়", little: "প্রায় নরম, একটু বেঁকে গেছে", holds: "ধরে রাখে, আর গরমটা নিয়ে যায়",
      dry_season: "Nylon, শীতকালে", wet_season: "একই হাত, বর্ষাকালে", grown: "বর্ষাকালে, {n} mm উঁচু",
      steel_ruler: "Steel", plastic_ruler: "Plastic", wood_ruler: "কাঠ", weighed: "তোমার ruler-গুলোর ওজন", guessed: "আমাদের আন্দাজ, তোমার মাপ নয়", evened: "সবাই plastic-টার সমান stiff হলে",
      first_strip: "লম্বালম্বি", second_strip: "আড়াআড়ি",
    },
    kit: { rulers: ["30 cm-এর তিনটা ruler", "পাতলা steel, plastic, কাঠ"], bag: ["ব্যাগে 100 ml পানি", "সুতা, tape, ভারী বই"], scale: ["রান্নাঘরের scale", "আর মাপার ফিতা"], card: ["Cereal-এর খালি বাক্স", "কাঁচি, দুটো একই coin"] },
    learn: [
      {
        name: "পাঁচটা material",
        title: "কোন হাতটা সবচেয়ে কম নামে?",
        lines: [`Robot-এর পাঁচটা হাত। সবগুলোর আকার <a href="${SAFETY}?bn">আগের lesson-এর</a> মতো: 200 mm লম্বা, 20 mm চওড়া, 10 mm উঁচু। শুধু material আলাদা।`, "PLA আর nylon হলো 3D printer-এর plastic। Carbon মানে আঠায় জমানো খুব সরু carbon-এর fibre।", "প্রতিটার মাথায় 10 N ঝুলবে, প্রায় 1 kg। এই lesson-এর পরে তুমি বলতে পারবে কোন জিনিস কী দিয়ে বানাতে হয়।"],
        ask: "কোনটা সবচেয়ে কম নামবে?",
        options: ["Steel", "Aluminium", "Carbon", "PLA", "Nylon"],
        right: 0,
        replies: [
          "ঠিক, steel: মাত্র 0.08 mm। আকার আর load সবার একই, তাই শুধু E-ই ঠিক করে কতটা নামে, মানে material কত stiff। Steel-এর E 200 GPa, মানে 200,000 MPa, carbon 141 GPa, aluminium 69, nylon 2.7, PLA 2.3।",
          "না, steel, মাত্র 0.08 mm। আকার আর load সবার একই, তাই শুধু E-ই ঠিক করে কতটা নামে, মানে material কত stiff। Steel-এর E 200 GPa, মানে 200,000 MPa, carbon 141 GPa, aluminium 69, nylon 2.7, PLA 2.3।",
          "না, তবে কাছাকাছি। Steel নামে মাত্র 0.08 mm। আকার আর load সবার একই, তাই শুধু E-ই ঠিক করে কতটা নামে, মানে material কত stiff। Steel-এর E 200 GPa, মানে 200,000 MPa, carbon 141 GPa, aluminium 69, nylon 2.7, PLA 2.3।",
          "না, PLA-ই সবচেয়ে বেশি নামে, steel-এর 87 গুণ। আকার আর load সবার একই, তাই শুধু E-ই ঠিক করে কতটা নামে, মানে material কত stiff। Steel-এর E 200 GPa, মানে 200,000 MPa, carbon 141 GPa, aluminium 69, nylon 2.7, PLA 2.3।",
          "না, steel, মাত্র 0.08 mm। আকার আর load সবার একই, তাই শুধু E-ই ঠিক করে কতটা নামে, মানে material কত stiff। Steel-এর E 200 GPa, মানে 200,000 MPa, carbon 141 GPa, aluminium 69, nylon 2.7, PLA 2.3।",
        ],
        remember: "আকার একই হলে, E যত বড়, হাত তত কম নামে।",
      },
      {
        name: "ওজন",
        title: "কোন হাতের ওজন কত?",
        lines: ["10 mm মানে 1 cm, তাই হাতটা 20 cm লম্বা, 2 cm চওড়া, 1 cm উঁচু। ওপর থেকে দেখলে 1 cm-এর 40টা cube: 20 × 2 × 1 = 40 cm³।", "এমন একটা cube-এর ওজন হলো material-টার <b>density</b>, প্রতি cm³-এ কত গ্রাম। বেছে নাও: [steel:steel], [alu:aluminium], [carbon:carbon], [pla:PLA], [nylon:nylon]।"],
        formula: "40 cm³ × {dense} = {gram} g",
        after: ["Steel aluminium-এর 2.9 গুণ ভারী, আর plastic দুটোর 6 থেকে 7 গুণ। Motor সেটা টের পায়, কারণ তাকে শুধু load নয়, হাতটাও তুলতে হয়।"],
        remember: "ওজন = cm³ × density।",
        aside: ["আর mm³ দিয়ে শুরু করলে?", "হাতটা 200 × 20 × 10 = 40,000 mm³। 1 cm মানে 10 mm, তাই একটা cube-এ আছে 10 × 10 × 10 = 1000 mm³। তাই 1000 দিয়ে ভাগ: 40,000 ÷ 1000 = 40 cm³।"],
      },
      {
        name: "ধরে তো?",
        title: "একবার ধরে, কিন্তু প্রতিদিন?",
        lines: [`আকার একই, তাই load পাঁচটাতেই একই stress দেয়: 7.2 MPa। তার ওপর আসে আগের lesson-এর অজানাগুলো, <a href="${SAFETY}?bn#learn-5">দুটো প্রশ্নের</a> জন্য: সবচেয়ে খারাপ মুহূর্ত, আর প্রতিদিন।`, "কাটা দাগে পৌঁছালে material যত ধরে, সবটা শেষ। Bar-এর পাশে লেখা: কত MPa-র মধ্যে কত চাওয়া হয়।"],
        after: [
          "সবচেয়ে খারাপ মুহূর্তটা পাঁচটাই ধরে। প্রতিদিনের বেলায় দুটো ধাতুর অনেক জায়গা বাকি, কিন্তু PLA সীমার বাইরে, একদিন ফাটবে। Carbon আর nylon-এর বেলায় আমাদের data sheet তা বলে না: কোম্পানিকে জিজ্ঞেস করো, বা test করো।",
          `একবারের সীমা: ধাতুর জন্য yield, তার পরে সে বাঁকা থেকে যায়। বাকিরা সেখানে ভাঙে। প্রতিদিনের সীমা আরো নিচে, কারণ লাখ লাখ cycle-এ জিনিস ক্ষয়ে যায়: সেটাই <a href="${FATIGUE}?bn#learn-9">fatigue</a>।`,
        ],
        remember: "আগে দেখো ধরে কি না, একবার আর প্রতিদিন। তারপর দেখো কতটা নামে।",
        aside: ["34, 157 আর 9.4 কোথা থেকে এল?", "আগের lesson থেকে। Load দেয় 6 MPa, গোল কোনায় 6 × 1.2 = 7.2। তারপর ধাক্কা × ভোলা gripper × print, PLA-র জন্য 7.2 × 3 × 1.3 × 1.2 = 34। ধাতুর বেলায় print-এর 1.2 নেই। কিন্তু steel প্রায় নড়ে না, তাই পড়ন্ত load-কে আরো হঠাৎ থামায়, আর তার ধাক্কা 16.8: 7.2 × 16.8 × 1.3 = 157।", "প্রতিদিনের বেলায় ধাক্কা নেই। ধাতুর জন্য 7.2 × 1.3 = 9.4। Print-এর জন্য 1.3 × 1.2 = 1.6, আর 7.2 × 1.6 = 11.5। বাকি bar-গুলোও একই ভাবে।"],
      },
      {
        name: "সমান stiff",
        title: "PLA-র হাত হালকা, কিন্তু অনেক নামে",
        lines: ["Aluminium-এর হাত 0.23 mm নামে, PLA-রটা 7 mm। তাই PLA-র হাতটাকে উঁচু করা হবে, যতক্ষণ না সে-ও মাত্র 0.23 mm নামে। লম্বা আর চওড়া একই থাকবে।"],
        ask: "তখন তার ওজন কত, aluminium-এর 108 g-এর পাশে?",
        options: ["তবু কম, PLA তো হালকা", "প্রায় সমান", "বেশি"],
        right: 2,
        replies: [
          "না, বেশি: 154 g। PLA-র E aluminium-এর 30 ভাগের এক ভাগ। তাই তাকে 3.1 গুণ উঁচু হতে হয়, কারণ 3.1 × 3.1 × 3.1 = 30। তাতে plastic-ও লাগে 3.1 গুণ।",
          "না, বেশি: 154 g। PLA-র E aluminium-এর 30 ভাগের এক ভাগ। তাই তাকে 3.1 গুণ উঁচু হতে হয়, কারণ 3.1 × 3.1 × 3.1 = 30। তাতে plastic-ও লাগে 3.1 গুণ।",
          "ঠিক, 154 g। PLA-র E aluminium-এর 30 ভাগের এক ভাগ। তাই তাকে 3.1 গুণ উঁচু হতে হয়, কারণ 3.1 × 3.1 × 3.1 = 30। তাতে plastic-ও লাগে 3.1 গুণ।",
        ],
        remember: "হালকা material মানেই হালকা জিনিস নয়। তুলনা করো সমান stiff হলে।",
      },
      {
        name: "Steel না aluminium",
        title: "Aluminium-এর হাত কেন হালকা?",
        lines: ["Steel aluminium-এর 200 ÷ 69 = 2.9 গুণ stiff। আবার 7.85 ÷ 2.7 = 2.9 গুণ ভারী। মনে হয় সমান সমান।", "দেখো তো। Steel-এর হাতটা দরকারের চেয়ে বেশি stiff। তাকে নিচু করো, যতক্ষণ না সে-ও 0.23 mm নামে:"],
        sliders: { high: "Steel-এর হাতের উচ্চতা" },
        formula: "steel: নামে {sink} mm, ওজন {steel} g",
        replies: {
          high: "এখনো দরকারের চেয়ে বেশি stiff। আরো নিচু করো।",
          right: "হ্যাঁ, 7 mm! তার মানে aluminium-এর হাত 10 ÷ 7 = 1.43 গুণ উঁচু। উচ্চতা তিনবার গোনা হয়: 1.43 × 1.43 × 1.43 = 2.9, তাতেই তার কম E পুষিয়ে যায়। তাই material লাগে মাত্র 1.43 গুণ, অথচ প্রতিটা cm³ 2.9 গুণ হালকা: 1.43 ÷ 2.9 = 0.5, মানে অর্ধেক ওজন।",
          low: "বেশি নিচু, এখন সে aluminium-এর চেয়ে বেশি নামে।",
        },
        right: "right",
        remember: "একটা material যত গুণ কম stiff, ঠিক তত গুণ হালকা? তাহলে বাঁকার বেলায় সে-ই জেতে।",
      },
      {
        name: "পাঁচটাই সমান stiff",
        title: "পাঁচটাই সমান stiff: কে হালকা?",
        lines: ["হাতগুলো এক মাথা থেকে দেখা। [stiff:সমান stiff], মানে সবাই প্রায় 0.23 mm নামে। নাকি [same:সমান উঁচু], শুরুর মতো।"],
        after: [
          "Aluminium-এর হাতের পাশে carbon-এরটার ওজন অর্ধেক, steel-এরটার দ্বিগুণ। PLA-র প্রতিটা cm³-এর ওজন প্রায় অর্ধেক, কিন্তু E 30 ভাগের এক ভাগ। এত নরম বলে সে শেষে aluminium-এর চেয়ে ভারী। Nylon-ও তাই।",
          "তবু উচ্চতা PLA-র প্রতিদিনের কাজে লাগে: উঁচু হাতে stress কম, 31 mm-এ 11.5-এর জায়গায় মাত্র 1.6 MPa। সে ধরে 5.1, তাই এবার টেকে।",
          "এর জন্য জায়গা লাগে। যেখানে উঁচু করা যায় না, সেখানে শুধু বড় E-ই কাজে আসে: ধাতু বা carbon।",
        ],
        remember: "উঁচু হওয়ার জায়গা আছে? সমান stiff করে ওজন তুলনা করো। জায়গা নেই? বড় E নাও।",
        aside: ["Infill থাকলে? আর শুধু টানা হলে?", `এখানে print ভেতরে ভরাট ধরা। Infill দিলে ওজন অনেক কমে, কিন্তু stiffness কমে অল্প, কারণ কাজের বেশিটা করে বাইরের দেয়াল, <a href="${BENDING}?bn#learn-6">ফাঁপা tube-এর</a> মতো। তবে aluminium-ও ফাঁপা হতে পারে।`, "যে rod-কে শুধু টানা হয়, তার উচ্চতা তিনবার গোনা হয় না। E যত গুণ কম, তত গুণ মোটা হতে হয়। তাই সেখানে steel আর aluminium সমান ভারী। PLA লাগে 30 গুণ, প্রতিটা cm³-এর ওজন 0.46 গুণ: 30 × 0.46 = 14 গুণ ভারী।"],
      },
      {
        name: "Carbon-এর দিক",
        title: "Carbon: fibre কোন দিকে?",
        lines: ["একটা carbon-এর fibre চুলের চেয়েও সরু, আর stiff শুধু লম্বালম্বি টানলে। অনেকগুলোকে ধরে রাখে একটা আঠা, epoxy। Fibre-গুলো ঘোরাও: [along:লম্বালম্বি], [across:আড়াআড়ি], বা [woven:বোনা], অর্ধেক এদিকে, অর্ধেক ওদিকে।"],
        after: [
          "আড়াআড়ি হলে টানটা পড়ে প্রায় শুধু আঠার ওপর। E তখন 141-এর জায়গায় 10 GPa, তাই সে 14 গুণ নামে। আড়াআড়ি টানলে ভাঙে 81 MPa-এ, লম্বালম্বি 2207-এ। (আগের 1531 ছিল চাপের জন্য, চাপ সে কম সয়।)",
          "বোনা হলে E 68 GPa, প্রায় aluminium-এর সমান, দুই দিকেই। ওজন তবু 108-এর জায়গায় 63 g।",
        ],
        remember: "Fibre রাখো যেদিকে টান। 3D print-এর layer-এর মতো, carbon-এরও দিক আছে।",
        aside: ["Carbon নিজে কাটার আগে?", `দুটো কথা। তার গুঁড়া ফুসফুস আর চোখের ক্ষতি করে, তাই অন্যকে দিয়ে কাটাও, বা ভিজিয়ে, mask আর চশমা পরে কাটো। আর তার ভেতর দিয়ে current যায়, তাই circuit board তার গায়ে লাগলে short হয়। বাকিটা <a href="${FRAMES}">wiki-তে</a>।`],
      },
      {
        name: "গরম, পানি, সময়",
        title: "Table-এর সংখ্যা যা বলে না",
        lines: [
          "E মাপা হয় ঠান্ডা, শুকনা ঘরে, কয়েক minute-এ। Robot থাকে অন্য জায়গায়। তিনটাই চেপে দেখো।",
          `[heat:গরম]: PLA 55 °C-এ নরম হয়। তাই <a href="${HEAT}?bn">motor-এর</a> 60 °C-এর housing-ই যথেষ্ট, বা রোদে রাখা গাড়ির dashboard। Nylon-ও মাত্র 70 পর্যন্ত।`,
          "[water:পানি]: nylon বাতাস থেকে পানি টানে। শুকনা nylon প্রায় PLA-র সমান stiff। ভেজা nylon-এর থাকে মাত্র চার ভাগের এক ভাগ, তাই 5.9-এর জায়গায় 22 mm নামে। শুকালে আবার stiff হয়। আর ভেজা থাকতে সে ধাক্কা বেশি সয়।",
          "[time:সময়]: load সরিয়ে না নিলে PLA আস্তে আস্তে নামতেই থাকে। এর নাম <b>creep</b>। এক test-এ এক সপ্তাহ পরে তার stiffness বাকি ছিল 56%, আর সে তখনো নামছিল। তাই 7 mm হয় 12। ধাতু ঘরের গরমে প্রায় এমন করে না।",
        ],
        remember: "জিজ্ঞেস করো: কত গরম, কত ভেজা, কতদিন ধরে?",
      },
      {
        name: "একটা হাতের দাম",
        title: "Steel-এর kg সস্তা। হাতটাও?",
        lines: ["ওপরে এক kg-র দাম, USA-র কয়েকটা দোকানে, ছোট টুকরো কিনলে। Steel-এর দাম aluminium-এর তিন ভাগের এক ভাগেরও কম।", "কাটা, drill করা, print করা আর অপেক্ষা এর বাইরে। ছোট একটা জিনিসে সেটাই প্রায়ই বেশি পড়ে, কিন্তু তার কোনো সংখ্যা আমরা দিচ্ছি না।"],
        ask: "10 mm উঁচু steel-এর হাতের দাম, aluminium-এরটার পাশে?",
        options: ["এটাও তিন ভাগের এক ভাগ", "প্রায় সমান", "অনেক বেশি"],
        right: 1,
        replies: [
          "না, প্রায় সমান: $3.1 আর $3.6। Steel-এর হাতে 2.9 গুণ বেশি গ্রাম লাগে। Carbon-এর kg aluminium-এর 9 গুণ, কিন্তু হাতটা মাত্র 5 গুণ, কারণ সেটা হালকা। এসব সমান উঁচু হাতের কথা। সমান stiff করলে steel লাগে $2.2, aluminium $3.6, আর PLA $1 নয়, $3.1।",
          "ঠিক: $3.1 আর $3.6। Steel-এর হাতে 2.9 গুণ বেশি গ্রাম লাগে। Carbon-এর kg aluminium-এর 9 গুণ, কিন্তু হাতটা মাত্র 5 গুণ, কারণ সেটা হালকা। এসব সমান উঁচু হাতের কথা। সমান stiff করলে steel লাগে $2.2, aluminium $3.6, আর PLA $1 নয়, $3.1।",
          "না, প্রায় সমান: $3.1 আর $3.6। Steel-এর হাতে 2.9 গুণ বেশি গ্রাম লাগে, কিন্তু প্রতি গ্রাম সস্তা। Carbon-এর kg aluminium-এর 9 গুণ, কিন্তু হাতটা মাত্র 5 গুণ, কারণ সেটা হালকা। এসব সমান উঁচু হাতের কথা। সমান stiff করলে steel লাগে $2.2, aluminium $3.6, আর PLA $1 নয়, $3.1।",
        ],
        remember: "Material-এর দাম = এক kg-র দাম × কত kg লাগে।",
        aside: ["এক kg-র দাম জানলাম কীভাবে?", "9.5 × 19 × 610 mm aluminium-এর একটা bar-এর দাম $9.88। সেটা প্রায় 110 cm³, আর 110 × 2.7 = 297 g, মানে 0.297 kg। তাই 9.88 ÷ 0.297 = 33 dollar প্রতি kg। বড় টুকরো কিনলে প্রতি kg কম পড়ে।"],
      },
      {
        name: "বেছে নেওয়া",
        title: "চারটা প্রশ্ন, আর একটা material বাকি",
        lines: [
          "একবার আর প্রতিদিন ধরে তো? তাহলে আরো চারটা প্রশ্ন, এই ক্রমে। কাটা মানে বাদ, হলুদ মানে এটা নাও: [arm:robot-এর হাত], [finger:gripper-এর আঙুল], [bumper:bumper], [drone:drone-এর হাত]।",
          "হাতটা 10 mm-এর বেশি উঁচু হতে পারবে না, তাই plastic বাদ। সেই উচ্চতায় steel aluminium-এর তিন গুণ ভারী, carbon পাঁচ গুণ দামি: থাকে aluminium। Drone-এ প্রতিটা গ্রাম জরুরি, তাই সেখানে carbon।",
          "আঙুলটা আঁকাবাঁকা আর আজই চাই, তাই print, সস্তা PLA-তে। Bumper-কে ধাক্কায় দেবে যেতে হয়, কিন্তু ভাঙা চলবে না: nylon, কারণ PLA brittle।",
          "সরু shaft-এর মতো একদম জায়গা নেই? Steel। কিছুই বাকি নেই? আকার বদলাও।",
        ],
        remember: "আগে জায়গা, তারপর চারপাশ, বানানো, শেষে দাম।",
        aside: ["কোনটা কত দ্রুত হয়?", "নিজের printer থাকলে ছোট একটা print আজই হয়, যেকোনো আকারে। সোজা bar বা চ্যাপ্টা plate কাটা আর drill করা সহজ। আঁকাবাঁকা জিনিস ধাতু থেকে বানাতে সাধারণত অন্যের machine আর কয়েক দিন লাগে। এটা মোটামুটি কথা, মাপা নয়। কোন উপায় কোন আকারের জন্য, সেটা পরের একটা lesson।"],
        sources: [
          `Steel A36, aluminium 6061-T6, PLA: E আর সীমা <a href="${STRESS}?bn#learn-8">stress and strain</a> থেকে, প্রতিদিনেরটা <a href="${FATIGUE}?bn#learn-9">fatigue</a> থেকে। Density: <a href="${STEEL}">steel</a>, <a href="${ALU}">aluminium</a>, <a href="${PLA}">PLA</a>। কতটা নামে, ওজন আর উচ্চতা হিসাব করা, উচ্চতা আধা mm পর্যন্ত।`,
          `Nylon: Polymaker-এর <a href="${NYLON}">PolyMide CoPA</a>, print করা। শুকনা 2.7 GPa আর 78 MPa, ভেজা 0.72 GPa। শুকনা nylon আমাদের PLA-র চেয়ে একটু stiff দেখায়, কিন্তু দুটো মেপেছে দুই কোম্পানি, নিজের মতো করে। ধাক্কার test-এ ভেজা nylon শুকনার 4 গুণ সয়।`,
          `Carbon: Hexcel-এর <a href="${CARBON}">HexPly 8552</a>, AS4 fibre। সীমা 1531 MPa, সেটা চাপের বেলায়, কারণ চাপে সে টানের চেয়ে আগে ভাঙে। আঠার 93 °C: <a href="${STRIP}">এই strip-এর</a> সর্বোচ্চ 200 °F।`,
          `PLA আর nylon-এর নরম হওয়া: 1.8 MPa stress-এ মাপা। <a href="${CAR}">গাড়ির dashboard</a>: Arizona-র রোদে গড়ে 69 °C। <a href="${CREEP}">Creep</a>: PLA-র একটা মাত্র টুকরো, 10 N, 170 ঘণ্টা। আমাদের হাতের 12 mm তা থেকে হিসাব করা।`,
          `দাম 29 December 2026-এ দেখা, পাঠানোর খরচ ছাড়া: <a href="${ALU_BAR}">aluminium</a>, <a href="${STEEL_BAR}">steel</a>, <a href="${STRIP}">carbon</a>, <a href="${PLA_SPOOL}">PLA</a>, <a href="${NYLON_SPOOL}">nylon</a>। Filament দুটো data sheet-এর কোম্পানির নয়। দাম বদলায়, তুলনাটাই আসল। কোনো দোকানকে আমরা ভালো বলছি না।`,
          "ধরে নেওয়া: print ভেতরে ভরাট, আর robot-এর চারটা জিনিসের কী দরকার।",
        ],
      },
    ],
    practice: [
      {
        name: "একটা plate",
        ask: "Aluminium-এর একটা plate 100 × 50 × 4 mm। তার density 2.7 g/cm³। ওজন কত গ্রাম?",
        how: "আগে mm³, তারপর cm³, তারপর গ্রাম।",
        unit: "g",
        replies: {
          right: "ঠিক। 100 × 50 × 4 = 20,000 mm³, মানে 20 cm³। আর 20 × 2.7 = 54 g।",
          volume: "20 হলো কত cm³। এবার density দিয়ে গুণ করো।",
          small: "না, এটা তো 54 kg! 1 cm³-এ 1000 mm³ থাকে, তাই আগে 1000 দিয়ে ভাগ করো।",
          upside: "না, ভাগ নয়। প্রতি cm³-এ 2.7 g, তাই গুণ।",
          wrong: "না। 100 × 50 × 4 mm³-কে 1000 দিয়ে ভাগ করো, তারপর 2.7 দিয়ে গুণ।",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "সমান stiff",
        ask: "একটা হাতের ওজন 80 g। আরেকটা material-এর E 8 ভাগের এক ভাগ, density 4 ভাগের এক ভাগ। সমান stiff আর সমান চওড়া হলে তার হাতের ওজন কত?",
        how: "আগে মনে মনে উচ্চতা: কোন সংখ্যাকে তিনবার গুণ করলে 8 হয়? তারপর ওজন, সেটাই লেখো।",
        unit: "g",
        replies: {
          right: "ঠিক। 2 × 2 × 2 = 8, তাই দ্বিগুণ উঁচু। দ্বিগুণ material, 4 ভাগের এক ভাগ density: 80 × 2 ÷ 4 = 40 g।",
          low: "এটা সমান উঁচু হলে। কিন্তু তখন সে 8 গুণ নামে। তাকে উঁচু হতে হবে।",
          eight: "8 গুণ উঁচু লাগে না। উচ্চতা তিনবার গোনা হয়, 2 × 2 × 2 = 8।",
          wrong: "না। দ্বিগুণ উঁচু হলেই 8 গুণ stiff। তাই 80 × 2, তারপর ÷ 4।",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "গরম motor",
        ask: "একটা motor-এর housing সারাদিন 60 °C থাকে। তাকে ধরে রাখার mount কী দিয়ে বানাবে?",
        how: "এবার আগে দ্বিতীয় প্রশ্নটা: চারপাশে কী আছে?",
        options: ["PLA, কিন্তু দ্বিগুণ মোটা", "Nylon, সে তো 70 °C পর্যন্ত", "Aluminium"],
        right: 2,
        replies: [
          "না। PLA 55 °C-এ নরম হয়, মোটা হলেও। আর plastic-এর ভেতর দিয়ে heat প্রায় যায় না, তাই motor আরো গরম হতো।",
          "না, 70 খুব কাছে। Motor একটু বেশি খাটলেই সেখানে পৌঁছায়। আর nylon ভেজা হলে তার আগেই অনেক কম stiff।",
          "ঠিক। 60 °C-এ তার কিছু হয় না। আর ধাতুর ভেতর দিয়ে heat সহজে যায়, তাই সে motor থেকে কিছুটা heat সরিয়ে নেয়, আর motor কম গরম হয়।",
        ],
      },
      {
        name: "বর্ষাকালে নামে",
        ask: "Nylon-এর একটা print করা হাত শীতকালে ঠিক ছিল। বর্ষাকালে সে অনেক বেশি নামে। কী করবে?",
        how: "Load একই, কোথাও ফাটেওনি। Load সরালে ফিরে আসে। Nylon-এ কী বদলেছে?",
        options: ["একই হাত আবার print করব, এটা খারাপ ছিল", "ভেজা nylon-এর E ধরে হিসাব করে হাতটা উঁচু করব", "Load কমাব, হাতটা প্রায় ভাঙছে"],
        right: 1,
        replies: [
          "না, নতুনটাও কয়েক সপ্তাহে পানি টানবে, আর একই রকম নামবে।",
          "ঠিক। সে পানি টেনেছে, তাই তার E কমেছে। সবচেয়ে খারাপ অবস্থা ধরে হিসাব করো: ভেজা হলে E 2.7 ÷ 0.72 = 3.75 গুণ কম। প্রায় ততটাই 1.55 × 1.55 × 1.55 = 3.7, তাই 10-এর জায়গায় 15.5 mm উঁচু হলেই চলে। নয়তো এমন material নাও, যা পানি টানে না, যেমন aluminium।",
          "না। Load সরালে সে পুরো ফিরে আসে, তাই ভাঙার কাছে নেই। সে শুধু কম stiff হয়েছে, কারণ পানি টেনেছে।",
        ],
      },
    ],
    build: [
      {
        name: "যা লাগবে",
        title: "তিনটা ruler: ওজনের তুলনায় কে সবচেয়ে stiff?",
        lines: [
          "তিনটা ruler-এ একই ব্যাগ ঝোলাবে, তাদের ওজন মাপবে, আর বের করবে সমান stiff হলে কে সবচেয়ে হালকা। সব মিলে প্রায় আধা ঘণ্টা, সেটা আমাদের আন্দাজ।",
          "সাধারণ চ্যাপ্টা ruler নাও। ভেতরে ধাতুর ধার বসানো কাঠের ruler বা মাঝখানে খাঁজকাটা ruler ঠকায়: সে তার material-এর চেয়ে বেশি stiff।",
          "মাত্র দুটো আছে? শুধু সেই দুটো তুলনা করো। ওজন মাপার screen-এ যেটা নেই, তাকে 100 g-এ রাখো, যেন সে জিততে না পারে। Plastic-টা না থাকলে তার জায়গায় অন্য কোনো সমান লম্বা, চ্যাপ্টা ফালি নাও।",
        ],
        warning: "Steel-এর ruler-এর ধার আর কোনা কাটতে পারে, আর বাঁকিয়ে ছেড়ে দিলে সে ছিটকে ওঠে। আস্তে ছাড়ো, আর মুখ দূরে রাখো।",
      },
      {
        name: "কে কত নামে",
        title: "আগে ক্রমটা বলো, তারপর মাপো",
        ticks: [
          "লেখো কোনটা সবচেয়ে বেশি নামবে, আর কোনটা সবচেয়ে কম।",
          "Steel-এর ruler শুইয়ে রাখো, 20 cm টেবিলের বাইরে। বাকিটার ওপর ভারী বই চাপাও, একদম কিনারা পর্যন্ত।",
          "মেঝে থেকে মাথা কত উঁচুতে মাপো। ব্যাগের সুতা মাথায় tape দিয়ে লাগাও, আবার মাপো। বিয়োগফলটা slider-এ বসাও।",
          "Plastic-এরটা, তারপর কাঠেরটাও ঠিক একই ভাবে: 20 cm, একই বই, একই ব্যাগ।",
        ],
        sliders: { steelSag: "Steel", plasticSag: "Plastic", woodSag: "কাঠ" },
        after: ["কোনোটা 60 mm-এর বেশি নামলে তিনটার জন্যই অর্ধেক পানি নাও: এত বাঁকলে ব্যাগটা টেবিলের কাছে সরে আসে, আর আমাদের হিসাব খাটে না।"],
      },
      {
        name: "সমান stiff হলে",
        title: "তিনটাই সমান stiff হলে?",
        lines: ["তিনটা ruler-এর ওজন মেপে বসাও। এবার মনে মনে প্রতিটাকে মোটা বা পাতলা করো, যতক্ষণ না সে plastic-টার সমান নামে। দ্বিগুণ মোটা মানে 8 গুণ stiff, কিন্তু মাত্র দ্বিগুণ ভারী।"],
        sliders: { steelGram: "Steel", plasticGram: "Plastic", woodGram: "কাঠ" },
        ask: "তখন কোনটা সবচেয়ে হালকা?",
        options: ["Steel", "Plastic", "কাঠ"],
        right: 2,
        replies: {
          right: "ঠিক, তোমার মাপ তাই বলে। ছবিতে দেখো তখন কার ওজন কত। বেশির ভাগ সময় কাঠ জেতে: তার E steel-এর চেয়ে অনেক কম, কিন্তু সে হালকা, তাই অল্প ওজনেই মোটা হতে পারে, আর মোটা তিনবার গোনা হয়।",
          wrong: "না, তোমার মাপ অন্যটার কথা বলে। ছবিতে দেখো তখন কার ওজন কত। যে material হালকা, সে অল্প ওজনেই মোটা হতে পারে, আর মোটা তিনবার গোনা হয়।",
          right_ours: "ঠিক, আমাদের আন্দাজ ধরলে: তুমি কিছু বসাওনি, তাই slider-এ এখন আমাদেরটা। Steel নেমেছে 50 mm, কারণ সে মাত্র 0.5 mm পুরু। Plastic 23, কাঠ 4। তাই steel plastic-এর 50 ÷ 23 = 2.2 গুণ নামে। 1.3 × 1.3 × 1.3 = 2.2, তাই তাকে 1.3 গুণ মোটা হতে হয়, আর ওজন হয় 1.3 × 29 = 38 g। কাঠের লাগে নিজের অর্ধেকের একটু বেশি পুরুত্ব, তাই 9 g, আর সে জেতে। এবার নিজের মাপ বসাও, আর আবার উত্তর দাও।",
          wrong_ours: "না, আমাদের আন্দাজে সেটা কাঠ। তুমি কিছু বসাওনি, তাই slider-এ এখন আমাদেরটা। Steel নেমেছে 50 mm, কারণ সে মাত্র 0.5 mm পুরু। Plastic 23, কাঠ 4। তাই steel plastic-এর 50 ÷ 23 = 2.2 গুণ নামে। 1.3 × 1.3 × 1.3 = 2.2, তাই তাকে 1.3 গুণ মোটা হতে হয়, আর ওজন হয় 1.3 × 29 = 38 g। কাঠের লাগে নিজের অর্ধেকের একটু বেশি পুরুত্ব, তাই 9 g, আর সে জেতে। এবার নিজের মাপ বসাও, আর আবার উত্তর দাও।",
        },
        remember: "বাঁকার বেলায় সবচেয়ে stiff material নয়, ওজনের তুলনায় যে stiff, সে জেতে।",
        aside: ["Page-টা কীভাবে হিসাব করে?", "যে ruler plastic-টার 8 গুণ নামে, তাকে দ্বিগুণ মোটা হতে হয়, কারণ 2 × 2 × 2 = 8। তাই তার ওজনও দ্বিগুণ হয়। অন্য সংখ্যাতেও একই: page খোঁজে কোন সংখ্যাকে তিনবার গুণ করলে সেই কত গুণটা আসে। তোমার ruler-গুলো ঠিক সমান চওড়া না হলে ফল একটু সরে।"],
      },
      {
        name: "Card-এর দিক",
        title: "Card-এরও কি দিক আছে?",
        ticks: [
          "বাক্সের বড় পাশ থেকে 2 × 12 cm-এর দুটো ফালি কাটো, একটা বাক্সের লম্বা দিক ধরে, আরেকটা আড়াআড়ি। তাতে যেন ভাঁজ না থাকে।",
          "দুটোর মাথায় একই রকম coin tape দিয়ে লাগাও। পাশাপাশি শোয়াও, 8 cm বাইরে, ভেতরের অংশে বই। মাথা দুটো আঙুলে ধরে রাখো।",
        ],
        ask: "আঙুল সরালে কী হবে? আগে বলো।",
        options: ["দুটো সমান ঝুলবে", "একটা বেশি ঝুলবে"],
        right: 1,
        replies: [
          "না, একটা বেশি ঝোলার কথা। এবার আঙুল সরাও। Card হলো কাঠের সরু fibre, আর machine তাদের বেশির ভাগকে এক দিকে শোয়ায়। যে ফালিতে তারা আড়াআড়ি, সে বেশি ঝোলে, carbon-এর হাতের মতো। ছবিতে সেটা আড়াআড়ি কাটা ফালিটা, তোমার বাক্সে অন্যটাও হতে পারে।",
          "ঠিক। এবার আঙুল সরাও। Card হলো কাঠের সরু fibre, আর machine তাদের বেশির ভাগকে এক দিকে শোয়ায়। যে ফালিতে তারা আড়াআড়ি, সে বেশি ঝোলে, carbon-এর হাতের মতো। ছবিতে সেটা আড়াআড়ি কাটা ফালিটা, তোমার বাক্সে অন্যটাও হতে পারে।",
        ],
        remember: "Fibre ধরে রাখে নিজের লম্বা দিকে: card-এ, কাঠে, carbon-এ।",
      },
    ],
  },

  en: {
    title: "Choosing a material",
    names: {
      steel: "Steel", alu: "Aluminium", carbon: "Carbon", pla: "PLA", nylon: "Nylon",
      five: "how far they sink: drawn 5 times as large", sinks: "sinks {n} mm", tall: "{name}, {n} mm high",
      above: "the arm, seen from above", cubes: "40 cubes of 1 cm", cube: "1 cm³ = {n} g",
      limit: "limit", of: "{a} of {b}", unknown: "not known", worst: "worst moment", daily: "every day", weighs: "weight of the arm",
      fibres_above: "the carbon arm, seen from above", along: "Carbon, fibres along", across: "Carbon, fibres across", woven: "Carbon, woven",
      around: "what is warm", softens: "what gets soft", room: "a room, {n} °C", motor: "a motor, {n} °C", car: "car in the sun, {n} °C", soft_pla: "PLA, {n} °C", soft_nylon: "nylon, {n} °C", soft_carbon: "carbon's glue, {n} °C", metals: "metals: far above this",
      dry: "Dry nylon", damp: "Wet nylon", fresh: "PLA, just loaded", week: "PLA, a week under the same load",
      per_kilo: "price of one kg", per_arm: "price of the material of one arm",
      asks: ["1. Stiff? What room?", "2. What is around it?", "3. Made how, when?", "4. Grams or money?"],
      answers: { arm: ["at most 10 mm high", "cool and dry", "a straight bar, cut", "both matter"], finger: ["it may be higher", "cool, light load", "odd shape, today", "money"], bumper: ["not stiff, it must give", "it gets knocks", "printed", "only one is left"], drone: ["at most 10 mm high", "rain, but no heat", "a straight bar, cut", "every gram"] },
      takes: "Take: {name}",
      plate: "a plate of aluminium", first: "the first arm", second: "the other material", alike: "both arms have to be equally stiff",
      mount: "the motor's mount", bends: "gets soft and bends", little: "nearly soft, and it bends a little", holds: "holds, and carries the heat away",
      dry_season: "Nylon, in the dry winter", wet_season: "The same arm, in the rainy season", grown: "In the rainy season, {n} mm high",
      steel_ruler: "Steel", plastic_ruler: "Plastic", wood_ruler: "Wood", weighed: "weight of your rulers", guessed: "our guess, not yours", evened: "if all were as stiff as the plastic one",
      first_strip: "lengthwise", second_strip: "crosswise",
    },
    kit: { rulers: ["Three rulers of 30 cm", "thin steel, plastic, wood"], bag: ["100 ml of water in a bag", "string, tape, heavy books"], scale: ["A kitchen scale", "and a tape measure"], card: ["An empty cereal box", "scissors, two equal coins"] },
    learn: [
      {
        name: "Five materials",
        title: "Which arm sinks least?",
        lines: [`Five arms of a robot. All have the shape from <a href="${SAFETY}?en">the last lesson</a>: 200 mm long, 20 mm wide, 10 mm high. Only the material differs.`, "PLA and nylon are plastics from a 3D printer. Carbon means very thin carbon fibres, held together by glue.", "10 N will hang from each tip, about 1 kg. After this lesson you can say what to make a part of."],
        ask: "Which one will sink least?",
        options: ["Steel", "Aluminium", "Carbon", "PLA", "Nylon"],
        right: 0,
        replies: [
          "Right, steel: only 0.08 mm. Shape and load are the same for all, so only E counts: how stiff the material is. The E of steel is 200 GPa, that is 200,000 MPa, carbon 141 GPa, aluminium 69, nylon 2.7, PLA 2.3.",
          "No, steel, only 0.08 mm. Shape and load are the same for all, so only E counts: how stiff the material is. The E of steel is 200 GPa, that is 200,000 MPa, carbon 141 GPa, aluminium 69, nylon 2.7, PLA 2.3.",
          "No, but it is close. Steel sinks only 0.08 mm. Shape and load are the same for all, so only E counts: how stiff the material is. The E of steel is 200 GPa, that is 200,000 MPa, carbon 141 GPa, aluminium 69, nylon 2.7, PLA 2.3.",
          "No, PLA sinks most of all, 87 times as far as steel. Shape and load are the same for all, so only E counts: how stiff the material is. The E of steel is 200 GPa, that is 200,000 MPa, carbon 141 GPa, aluminium 69, nylon 2.7, PLA 2.3.",
          "No, steel, only 0.08 mm. Shape and load are the same for all, so only E counts: how stiff the material is. The E of steel is 200 GPa, that is 200,000 MPa, carbon 141 GPa, aluminium 69, nylon 2.7, PLA 2.3.",
        ],
        remember: "In the same shape: the larger E, the less an arm sinks.",
      },
      {
        name: "Weight",
        title: "How much does each arm weigh?",
        lines: ["10 mm are 1 cm, so the arm is 20 cm long, 2 cm wide and 1 cm high. Seen from above, that is 40 cubes of 1 cm: 20 × 2 × 1 = 40 cm³.", "What one such cube weighs is the <b>density</b> of its material, in grams for each cm³. Take one: [steel:steel], [alu:aluminium], [carbon:carbon], [pla:PLA], [nylon:nylon]."],
        formula: "40 cm³ × {dense} = {gram} g",
        after: ["Steel is 2.9 times as heavy as aluminium, and 6 to 7 times as heavy as the two plastics. A motor feels that, for it has to lift the arm too, not only the load."],
        remember: "Weight = cm³ × density.",
        aside: ["And if I begin with mm³?", "The arm has 200 × 20 × 10 = 40,000 mm³. 1 cm is 10 mm, so one cube holds 10 × 10 × 10 = 1000 mm³. So divide by 1000: 40,000 ÷ 1000 = 40 cm³."],
      },
      {
        name: "Does it hold?",
        title: "It holds once, but every day?",
        lines: [`The load makes the same stress in all five, for the shape is the same: 7.2 MPa. On top come the unknowns of the last lesson, for <a href="${SAFETY}?en#learn-5">two questions</a>: the worst moment, and every day.`, "At the dashed line all that the material bears is used up. Beside it: MPa asked, of MPa borne."],
        after: [
          "All five bear the worst moment. Every day, the two metals have a lot of room, but PLA is beyond its limit and will crack. For carbon and nylon our data sheets do not say: ask or test.",
          `The limit once: for metals it is yield, beyond which they stay bent. The others break. Every day's limit is lower, for millions of cycles wear things out: <a href="${FATIGUE}?en#learn-9">fatigue</a>.`,
        ],
        remember: "First see whether it holds, once and every day. Then see how far it sinks.",
        aside: ["Where do 34, 157 and 9.4 come from?", "From the last lesson. The load makes 6 MPa, at the round corner 6 × 1.2 = 7.2. Then come knock × forgotten gripper × print, for PLA 7.2 × 3 × 1.3 × 1.2 = 34. Metal has no 1.2 of a print. But steel hardly gives way, so it stops a falling load more suddenly, and its knock is 16.8: 7.2 × 16.8 × 1.3 = 157.", "Every day there is no knock. For metal 7.2 × 1.3 = 9.4. For prints 1.3 × 1.2 = 1.6, and 7.2 × 1.6 = 11.5. The other bars come about in the same way."],
      },
      {
        name: "Equally stiff",
        title: "The PLA arm is light, but it sinks too far",
        lines: ["The arm of aluminium sinks 0.23 mm, the one of PLA 7 mm. So the PLA arm will be made higher, until it sinks only 0.23 mm too. Its length and width stay."],
        ask: "What will it weigh then, beside the 108 g of aluminium?",
        options: ["Still less, for PLA is light", "About the same", "More"],
        right: 2,
        replies: [
          "No, more: 154 g. The E of PLA is a 30th of that of aluminium. So it has to be 3.1 times as high, because 3.1 × 3.1 × 3.1 = 30. And that takes 3.1 times as much plastic.",
          "No, more: 154 g. The E of PLA is a 30th of that of aluminium. So it has to be 3.1 times as high, because 3.1 × 3.1 × 3.1 = 30. And that takes 3.1 times as much plastic.",
          "Right, 154 g. The E of PLA is a 30th of that of aluminium. So it has to be 3.1 times as high, because 3.1 × 3.1 × 3.1 = 30. And that takes 3.1 times as much plastic.",
        ],
        remember: "A light material does not make a light part. Compare them when they are equally stiff.",
      },
      {
        name: "Steel or aluminium",
        title: "Why is the aluminium arm lighter?",
        lines: ["Steel is 200 ÷ 69 = 2.9 times as stiff as aluminium. It is also 7.85 ÷ 2.7 = 2.9 times as heavy. That looks like a draw.", "See for yourself. The steel arm is stiffer than it has to be. Make it lower until it sinks 0.23 mm too:"],
        sliders: { high: "Height of the steel arm" },
        formula: "steel: sinks {sink} mm, weighs {steel} g",
        replies: {
          high: "Still stiffer than it has to be. Make it lower.",
          right: "Yes, 7 mm! So the aluminium arm is 10 ÷ 7 = 1.43 times as high. Height counts three times: 1.43 × 1.43 × 1.43 = 2.9, and that makes up for its smaller E. So it takes only 1.43 times the material, and each cm³ is 2.9 times lighter: 1.43 ÷ 2.9 = 0.5, half the weight.",
          low: "Too low, now it sinks further than the aluminium one.",
        },
        right: "right",
        remember: "Is a material as many times lighter as it is less stiff? Then it wins where something bends.",
      },
      {
        name: "All equally stiff",
        title: "All five equally stiff: which is lightest?",
        lines: ["You see the arms from their ends. [stiff:Equally stiff], so each sinks about 0.23 mm. Or [same:equally high], as in the beginning."],
        after: [
          "Carbon takes half the weight of aluminium, steel twice. Each cm³ of PLA weighs about half, but its E is a 30th. That is too soft, so it ends up heavier than aluminium, like nylon.",
          "Yet a higher arm has less stress: every day 1.6 MPa instead of 11.5. PLA bears 5.1, so now it lasts.",
          "All this needs room. Where a part may not be higher, only a large E helps: a metal or carbon.",
        ],
        remember: "Room to be higher? Compare the weights at equal stiffness. No room? Take a large E.",
        aside: ["And with infill? And when a rod is only pulled?", `Here prints are taken as solid. Infill takes away much of the weight but only a little of the stiffness, because the outer walls do most of the work, as in the <a href="${BENDING}?en#learn-6">hollow tube</a>. But aluminium can be hollow too.`, "In a rod that is only pulled, height does not count three times. It has to be thicker by as many times as its E is smaller. So steel and aluminium weigh the same there. PLA needs 30 times the material, each cm³ of 0.46 times the weight: 30 × 0.46 = 14 times as heavy."],
      },
      {
        name: "Carbon's direction",
        title: "Carbon: which way do the fibres run?",
        lines: ["A carbon fibre is thinner than a hair, and stiff only when it is pulled along its length. A glue, epoxy, holds many of them together. Turn the fibres: [along:along the arm], [across:across it], or [woven:woven], half one way and half the other."],
        after: [
          "Across, almost only the glue takes the pull. E is then 10 GPa instead of 141, so it sinks 14 times as far. Pulled across it breaks at 81 MPa, along the fibres at 2207. (The 1531 of before is for a push, of which it bears less.)",
          "Woven, E is 68 GPa, about that of aluminium, both ways. Yet it weighs 63 g instead of 108.",
        ],
        remember: "Lay the fibres the way of the pull. Like the layers of a 3D print, carbon has a direction.",
        aside: ["What should I know before I cut carbon?", `Two things. Its dust harms lungs and eyes, so have it cut, or cut it wet, with a mask and glasses. And current runs through it, so a circuit board that touches it gets a short. More in <a href="${FRAMES}">the wiki</a>.`],
      },
      {
        name: "Heat, water, time",
        title: "What the numbers in a table do not say",
        lines: [
          "E is measured in a cool, dry room, in minutes. A robot lives elsewhere. Press all three.",
          `[heat:Heat]: PLA gets soft at 55 °C. A <a href="${HEAT}?en">motor's</a> housing at 60 °C is enough, or a car's dashboard in the sun. Nylon: 70.`,
          "[water:Water]: nylon draws water from the air. Dry nylon is about as stiff as PLA. Wet, only a quarter of that is left, so it sinks 22 mm instead of 5.9. Dry again, it is stiff again. Wet, it takes knocks better.",
          "[time:Time]: while a load stays on, PLA slowly goes on sinking. This is called <b>creep</b>. After a week in a test it had 56% of its stiffness left, so 7 mm becomes 12, and it went on. Metals hardly creep in a room.",
        ],
        remember: "Ask: how warm, how wet, and for how long?",
      },
      {
        name: "Price of an arm",
        title: "A kg of steel is cheap. The arm too?",
        lines: ["Above is the price of one kg, in some shops in the USA, for small pieces. Steel costs less than a third of aluminium.", "Cutting, drilling, printing and waiting come on top. For a small part that is often more, but we give no number for it."],
        ask: "What does the steel arm cost, 10 mm high, beside the aluminium one?",
        options: ["Less than a third too", "Nearly the same", "Much more"],
        right: 1,
        replies: [
          "No, nearly the same: $3.1 and $3.6. The steel arm takes 2.9 times as many grams. A kg of carbon costs 9 times as much as aluminium, the arm only 5 times, for it is lighter. All this is at equal height. Equally stiff, steel takes $2.2, aluminium $3.6, and PLA no longer $1 but $3.1.",
          "Right: $3.1 and $3.6. The steel arm takes 2.9 times as many grams. A kg of carbon costs 9 times as much as aluminium, the arm only 5 times, for it is lighter. All this is at equal height. Equally stiff, steel takes $2.2, aluminium $3.6, and PLA no longer $1 but $3.1.",
          "No, nearly the same: $3.1 and $3.6. The steel arm takes 2.9 times as many grams, but each gram is cheaper. A kg of carbon costs 9 times as much as aluminium, the arm only 5 times, for it is lighter. All this is at equal height. Equally stiff, steel takes $2.2, aluminium $3.6, and PLA no longer $1 but $3.1.",
        ],
        remember: "Price of the material = price of a kg × how many kg it takes.",
        aside: ["How do we know the price of a kg?", "An aluminium bar of 9.5 × 19 × 610 mm costs $9.88. That is about 110 cm³, and 110 × 2.7 = 297 g, so 0.297 kg. And 9.88 ÷ 0.297 = 33 dollars for a kg. Larger pieces cost less for each kg."],
      },
      {
        name: "Choosing",
        title: "Four questions, and one material is left",
        lines: [
          "It holds, once and daily? Then ask four more. Crossed means out, yellow means take it: [arm:a robot's arm], [finger:a gripper's finger], [bumper:a bumper], [drone:a drone's arm].",
          "The arm has 10 mm of room, so no plastics. At that height steel weighs three times as much as aluminium, and carbon costs five times: take aluminium. On a drone each gram counts: carbon.",
          "The finger, odd in shape, is needed today: print it, in cheap PLA. A bumper must give way. PLA is brittle, so nylon.",
          "No room at all, as in a thin shaft? Steel. Nothing left? Change the shape.",
        ],
        remember: "Room, surroundings, making, price, in order.",
        aside: ["Which is made how soon?", "With a printer of your own a small print is ready today, in any shape. A straight bar or a flat plate is easy to cut and drill. An odd shape in metal usually takes somebody else's machine and some days. That is a rough guide, not measured. Which way of making suits which shape is a later lesson."],
        sources: [
          `Steel A36, aluminium 6061-T6, PLA: E and the limits are from <a href="${STRESS}?en#learn-8">stress and strain</a>, those of every day from <a href="${FATIGUE}?en#learn-9">fatigue</a>. Density: <a href="${STEEL}">steel</a>, <a href="${ALU}">aluminium</a>, <a href="${PLA}">PLA</a>. How far they sink, weights and heights are computed, heights to half a mm.`,
          `Nylon: <a href="${NYLON}">PolyMide CoPA</a> by Polymaker, printed. Dry 2.7 GPa and 78 MPa, wet 0.72 GPa. Dry nylon looks a little stiffer than our PLA, but two makers measured them, each in their own way. In a test with a knock, wet nylon bears 4 times as much as dry.`,
          `Carbon: <a href="${CARBON}">HexPly 8552</a> by Hexcel, with AS4 fibres. Its limit of 1531 MPa is for a push, because it breaks earlier when pushed than when pulled. The glue's 93 °C: <a href="${STRIP}">this strip</a> is allowed up to 200 °F.`,
          `Where PLA and nylon get soft: measured under a stress of 1.8 MPa. <a href="${CAR}">Dashboards of cars</a>: 69 °C on average, in the sun of Arizona. <a href="${CREEP}">Creep</a>: a single piece of PLA, 10 N, 170 hours. The 12 mm of our arm are computed from that.`,
          `Prices were read on 29 December 2026, without shipping: <a href="${ALU_BAR}">aluminium</a>, <a href="${STEEL_BAR}">steel</a>, <a href="${STRIP}">carbon</a>, <a href="${PLA_SPOOL}">PLA</a>, <a href="${NYLON_SPOOL}">nylon</a>. The two filaments are not by the makers of the data sheets. Prices change, what counts is how they compare. We do not recommend any shop.`,
          "Assumed: that prints are solid inside, and what the four parts of a robot need.",
        ],
      },
    ],
    practice: [
      {
        name: "A plate",
        ask: "A plate of aluminium is 100 × 50 × 4 mm. Its density is 2.7 g/cm³. How many grams does it weigh?",
        how: "First mm³, then cm³, then grams.",
        unit: "g",
        replies: {
          right: "Right. 100 × 50 × 4 = 20,000 mm³, that is 20 cm³. And 20 × 2.7 = 54 g.",
          volume: "20 is how many cm³. Now multiply by the density.",
          small: "No, that would be 54 kg! 1 cm³ holds 1000 mm³, so divide by 1000 first.",
          upside: "No, do not divide. Each cm³ weighs 2.7 g, so multiply.",
          wrong: "No. Divide 100 × 50 × 4 mm³ by 1000, then multiply by 2.7.",
          empty: "Write a number.",
        },
      },
      {
        name: "Equally stiff",
        ask: "An arm weighs 80 g. Another material has an eighth of the E and a quarter of the density. What does an arm of it weigh that is equally stiff and equally wide?",
        how: "Think first of the height: which number, multiplied three times, makes 8? Then of the weight, and write that.",
        unit: "g",
        replies: {
          right: "Right. 2 × 2 × 2 = 8, so it is twice as high. Twice the material at a quarter of the density: 80 × 2 ÷ 4 = 40 g.",
          low: "That is when it is equally high. But then it sinks 8 times as far. It has to be higher.",
          eight: "It need not be 8 times as high. Height counts three times, 2 × 2 × 2 = 8.",
          wrong: "No. Twice as high is already 8 times as stiff. So 80 × 2, then ÷ 4.",
          empty: "Write a number.",
        },
      },
      {
        name: "A warm motor",
        ask: "The housing of a motor is at 60 °C all day. What do you make its mount of?",
        how: "Here the second question comes first: what is around it?",
        options: ["PLA, but twice as thick", "Nylon, it goes up to 70 °C", "Aluminium"],
        right: 2,
        replies: [
          "No. PLA gets soft at 55 °C, however thick it is. And heat hardly gets through plastic, so the motor would only get hotter.",
          "No, 70 is too near. The motor gets there as soon as it works a little harder. And when nylon is wet, it is much less stiff long before that.",
          "Right. 60 °C does nothing to it. And heat runs through metal easily, so it leads some away from the motor, which stays cooler.",
        ],
      },
      {
        name: "It sinks when it rains",
        ask: "A printed nylon arm was fine in the dry winter. In the rainy season it sinks much further. What do you do?",
        how: "The load is the same, and there is no crack. Without the load it comes back. What has changed in the nylon?",
        options: ["Print the same arm again, this one was bad", "Compute with the E of wet nylon, and make it higher", "Lift less, the arm is about to break"],
        right: 1,
        replies: [
          "No, in a few weeks the new one will draw water too, and sink just as far.",
          "Right. It has drawn water, so its E has fallen. Compute with the worst it will meet: wet, its E is 2.7 ÷ 0.72 = 3.75 times smaller. About that is 1.55 × 1.55 × 1.55 = 3.7, so 15.5 mm instead of 10 is enough. Or take a material that draws no water, such as aluminium.",
          "No. Without the load it comes back fully, so it is not about to break. It is only less stiff, because it has drawn water.",
        ],
      },
    ],
    build: [
      {
        name: "What you need",
        title: "Three rulers: which is stiffest for its weight?",
        lines: [
          "You hang the same bag from three rulers, weigh them, and find out which would be lightest if all were equally stiff. It takes about half an hour, we guess.",
          "Take plain, flat rulers. A wooden one with a metal edge let into it, or one with a groove along its middle, deceives you: it is stiffer than its material.",
          "Only two of them? Compare just those. On the screen where you weigh them, set the missing one to 100 g, so that it cannot win. If the plastic one is missing, put another flat strip of the same length in its place.",
        ],
        warning: "The edges and corners of a steel ruler can cut, and when it is bent and let go it springs up. Let go slowly, and keep your face away.",
      },
      {
        name: "How far each sinks",
        title: "First say the order, then measure",
        ticks: [
          "Write down which will sink furthest, and which least.",
          "Lay the steel ruler flat, 20 cm of it over the edge of the table. Press heavy books on the rest, right up to the edge.",
          "Measure how high the tip is. Tape the string of the bag to it, and measure again. Set the slider to the difference.",
          "Do the plastic and then the wooden one just the same: 20 cm, same books, same bag.",
        ],
        sliders: { steelSag: "Steel", plasticSag: "Plastic", woodSag: "Wood" },
        after: ["More than 60 mm? Then take half the water for all: bent so far, the bag hangs nearer to the table, and our sum fails."],
      },
      {
        name: "If equally stiff",
        title: "And if all three were equally stiff?",
        lines: ["Weigh the three rulers and set the sliders. Now make each one thicker or thinner in your mind, until it sinks as far as the plastic one. Twice as thick is 8 times as stiff, but only twice as heavy."],
        sliders: { steelGram: "Steel", plasticGram: "Plastic", woodGram: "Wood" },
        ask: "Which one would then be lightest?",
        options: ["Steel", "Plastic", "Wood"],
        right: 2,
        replies: {
          right: "Right, your numbers say so. The picture shows what each would weigh then. Mostly it is wood that wins: its E is far smaller than that of steel, but it is light, so it can be thick at little weight, and thickness counts three times.",
          wrong: "No, your numbers say it is another one. The picture shows what each would weigh then. A light material can be thick at little weight, and thickness counts three times.",
          right_ours: "Right, by our guess: you had set nothing, so the sliders now show ours. Steel sank 50 mm, for it is only 0.5 mm thick, plastic 23, wood 4. So steel sinks 50 ÷ 23 = 2.2 times as far as plastic. 1.3 × 1.3 × 1.3 = 2.2, so it has to be 1.3 times as thick, and weighs 1.3 × 29 = 38 g. Wood needs little more than half its thickness, so 9 g, and wins. Now set your own numbers and answer again.",
          wrong_ours: "No, by our guess it is wood. You had set nothing, so the sliders now show ours. Steel sank 50 mm, for it is only 0.5 mm thick, plastic 23, wood 4. So steel sinks 50 ÷ 23 = 2.2 times as far as plastic. 1.3 × 1.3 × 1.3 = 2.2, so it has to be 1.3 times as thick, and weighs 1.3 × 29 = 38 g. Wood needs little more than half its thickness, so 9 g, and wins. Now set your own numbers and answer again.",
        },
        remember: "Where something bends, it is not the stiffest material that wins, but the one that is stiff for its weight.",
        aside: ["How does the page work that out?", "A ruler that sinks 8 times as far as the plastic one has to be twice as thick, because 2 × 2 × 2 = 8. So it weighs twice as much too. With other numbers it is the same: the page looks for the number that, multiplied three times, gives how many times as far it sinks. If your rulers are not equally wide, the result is a little off."],
      },
      {
        name: "Card's direction",
        title: "Does card have a direction too?",
        ticks: [
          "Cut two strips of 2 × 12 cm from the large side of the box, one along the length of the box, the other across it. There must be no fold in them.",
          "Tape an equal coin to the end of each. Lay them side by side with 8 cm sticking out, and a book on the rest. Hold up both tips with a finger.",
        ],
        ask: "What will happen when you take the finger away? Say it first.",
        options: ["Both will droop equally", "One will droop further"],
        right: 1,
        replies: [
          "No, one should droop further. Now take the finger away. Card is made of thin fibres of wood, and the machine lays most of them one way. The strip in which they lie across droops further, like the arm of carbon. In the picture that is the crosswise one, but in your box it may be the other.",
          "Right. Now take the finger away. Card is made of thin fibres of wood, and the machine lays most of them one way. The strip in which they lie across droops further, like the arm of carbon. In the picture that is the crosswise one, but in your box it may be the other.",
        ],
        remember: "Fibres hold along their length: in card, in wood, in carbon.",
      },
    ],
  },
};
