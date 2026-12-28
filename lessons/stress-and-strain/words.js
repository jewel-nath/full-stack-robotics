// Every word of this lesson, in both languages. The two say the same: whoever changes one changes the other.
//
//   [steel:steel]                a word that can be pressed: it changes the picture
//   {each}                       a number that the picture gives back
//
// `right` names the reply that is right. `aside` is folded: a question that some will ask, and its answer.

const GRAPH = "../reading-a-graph/";
const SPRINGS = "../springs-and-vibration/";
const PLA = "https://prusament.com/wp-content/uploads/2022/10/PLA_Prusament_TDS_2021_10_EN.pdf";
const PETG = "https://prusament.com/wp-content/uploads/2022/10/PETG_Prusament_TDS_2021_10_EN.pdf";
const METALS = "https://www.engineeringtoolbox.com/young-modulus-d_417.html";
const ALU = "https://www.protolabs.com/media/h54d0gnp/2026-026-cnc-material-data-sheet_aluminum-6061-t651_t6.pdf";
const BOLTS = "https://www.engineeringtoolbox.com/metric-bolts-minimum-ultimate-tensile-proof-loads-d_2026.html";

export const WORDS = {
  bn: {
    title: "Stress আর strain",
    names: {
      end: "কাটা মুখ, সামনে থেকে", each: "প্রতি mm²-এ {n} N", twenty: "লম্বা হওয়াটা 20 গুণ বড় করে আঁকা", rod: "500 N", magnified: "লম্বা হওয়াটা 100 গুণ বড় করে আঁকা", strain: "strain, %", stress: "stress, MPa", steel: "steel", alu: "aluminium", pla: "PLA", petg: "PETG", bolt: "steel, 8.8 bolt",
      yield: "yield: 276 MPa", breaks: "ভাঙে", stiffness: "E, GPa", bears: "yield, MPa", along: "layer বরাবর", across: "layer-এর আড়াআড়ি", fresh: "নতুন", used: "খোলার পরে",
    },
    kit: { bag: ["একটা নরম plastic-এর ব্যাগ", "যেটা খসখস করে না"], rule: ["Ruler, কলম আর কাঁচি", "সাথে একটু tape"], bottle: ["500 ml-এর বোতল", "পানি আর সুতা"], scale: ["রান্নাঘরের scale", "বোতল মাপতে"] },
    learn: [
      {
        name: "দুটো ফিতা",
        title: "কোনটা আগে ছেঁড়ে?",
        lines: ["PLA হলো 3D print-এর সবচেয়ে চেনা plastic। তার দুটো ফিতা, দুটোই 5 mm চওড়া আর 2 mm পুরু। একটা ছোট, একটা দ্বিগুণ লম্বা। দুটোতেই ওজন একই সাথে বাড়ছে।"],
        ask: "কোনটা আগে ছেঁড়ে?",
        options: ["লম্বাটা", "ছোটটা", "দুটো একই ওজনে"],
        right: 2,
        replies: [
          "না, দুটোই ছেঁড়ে 510 N-এ। পুরো টান ফিতার প্রতিটা জায়গা দিয়ে যায়, আর লম্বা হলে কোনো জায়গা সরু হয় না।",
          "না, দুটোই ছেঁড়ে 510 N-এ। পুরো টান ফিতার প্রতিটা জায়গা দিয়ে যায়, আর ছোট হলে কোনো জায়গা চওড়া হয় না।",
          "ঠিক, দুটোই 510 N-এ। পুরো টান ফিতার প্রতিটা জায়গা দিয়ে যায়, আর লম্বা হলে কোনো জায়গা সরু হয় না।",
        ],
        remember: "কত ওজন ধরে, সেটা ঠিক হয় কত চওড়া আর কত পুরু তাতে, কত লম্বা তাতে নয়।",
      },
      {
        name: "Stress",
        title: "প্রতি mm² কতটা টানে?",
        lines: ["ফিতাটা মনে মনে কেটে ফেলো (কাটা দাগ)। কাটা মুখে 1 mm × 1 mm-এর ছোট ছোট ঘর। নিচের টানটা এই ঘরগুলো সমান ভাগে ভাগ করে নেয়। এই ফিতাটা 4 mm পুরু।"],
        sliders: { newtons: "টান", wide: "চওড়া" },
        formula: "{newtons} N ÷ {squares} mm² = {each} MPa",
        after: [
          "প্রতি ঘরের ভাগটার নাম <b>stress</b>, লেখা হয় σ (sigma)। টান হলো F, আর কাটা মুখের area A, তাই σ = F ÷ A।",
          "1 N প্রতি mm² = 1 <b>MPa</b>, megapascal। আঙুলের মাথায় 1 kg রাখলে চামড়ায় হয় প্রায় 0.1 MPa।",
        ],
        remember: "একই টানে দ্বিগুণ চওড়া মানে অর্ধেক stress।",
      },
      {
        name: "Strain",
        title: "কতটা লম্বা হয়?",
        lines: ["টানলে সবকিছু একটু লম্বা হয়, steel-ও। এই ফিতা এতটা টানা যে সে 1% লম্বা হয়েছে। ফিতার প্রতিটা 50 mm টুকরো দেয় নিজের 0.5 mm। শুরু থেকেই লম্বা একটা ফিতা নিলে কী হয়?"],
        sliders: { long: "লম্বা" },
        formula: "{long} mm-এর 1% = {more} mm",
        after: ["কতটা লম্বা হলো ÷ আগে কত লম্বা ছিল, এই ভাগফলের নাম <b>strain</b>, লেখা হয় ε (epsilon)। তার কোনো unit নেই, তাই % দিয়ে বলা সহজ। 1% = 0.01।"],
        remember: "Stress বলে প্রতি mm²-এ কত টান, strain বলে প্রতি mm-এ কতটা লম্বা।",
      },
      {
        name: "কে কত শক্ত",
        title: "একই stress-এ কে কতটা লম্বা হয়?",
        lines: [
          `তিনটা জিনিস টানা হয়েছে: [steel:steel], [alu:aluminium] আর [pla:PLA]। যত খাড়া <a href="${GRAPH}?bn">রেখা</a>, তত stiff: অল্প লম্বা করতেই অনেক stress লাগে।`,
          "রেখাটা কত খাড়া, সেই সংখ্যাটার নাম <b>E</b>, বা Young's modulus। 0.1%, মানে 0.001 strain-এ পড়ো:",
        ],
        formula: "E = {tenth} MPa ÷ 0.001 = {gpa} GPa",
        after: [
          "E = stress ÷ strain, আর 1 <b>GPa</b> = 1000 MPa। Steel-এর E এই PLA-র 87 গুণ, তাই একই stress-এ PLA 87 গুণ বেশি লম্বা হয়।",
          `এটা <a href="${SPRINGS}?bn#learn-1">spring-এর k</a>-এর মতো। কিন্তু k একটা জিনিসের, আর E হলো যা দিয়ে সে বানানো তার।`,
        ],
        remember: "বড় E মানে material-টা অল্পই লম্বা হয়।",
      },
      {
        name: "হিসাব করো",
        title: "একটা rod কতটা লম্বা হবে?",
        lines: ["Rod-টা 200 mm লম্বা, কাটা মুখ 10 × 5 mm, আর টান 500 N, প্রায় 50 kg-এর ওজন। সেটা বানাও [pla:PLA], [alu:aluminium] বা [steel:steel] দিয়ে।"],
        sum: [["stress = 500 ÷ (10 × 5)", "10 MPa"], ["E, MPa-তে লেখা", "{mega} MPa"], ["strain = 10 ÷ {mega}", "{part}"], ["লম্বা হয় = strain × 200 mm", "{far} mm"]],
        after: ["PLA-তে প্রায় 1 mm। Robot-এর হাতে সেটা অনেক। Steel-এ 0.01 mm, চুলের চেয়েও অনেক সরু। E = stress ÷ strain, তাই strain = stress ÷ E।"],
        remember: "তিন ধাপ: টান ÷ area, ÷ E, × লম্বা। Stress আর E দুটোই MPa-তে।",
        aside: ["এক line-এ?", "<code>longer = force * length / (area * E)</code>, সব N, mm আর MPa-তে।"],
      },
      {
        name: "Yield",
        title: "কখন আর ফেরে না?",
        lines: ["একটা paper clip একটু বাঁকালে সে সোজা হয়ে যায়। বেশি বাঁকালে বাঁকাই থাকে। টানলেও তাই হয়: এখানে aluminium-এর একটা rod টেনে ছেড়ে দেওয়া হচ্ছে। কত পর্যন্ত টানলে সে পুরো ফেরে?"],
        sliders: { top: "টানো এই strain পর্যন্ত" },
        formula: "ছাড়ার পরেও {rest}% লম্বা থাকে",
        after: [
          "0.4% পর্যন্ত সে একই রেখা ধরে ফিরে আসে। এটাকে বলে <b>elastic</b>। তার পরে রেখা বাঁকে: material-এর ভেতরে স্তরগুলো একে অন্যের ওপর পিছলে যায়, আর সেখানেই থেকে যায়।",
          "যে stress-এ এটা শুরু হয় তার নাম <b>yield strength</b>। এই aluminium-এ সেটা 276 MPa।",
        ],
        remember: "Yield পার হলে জিনিসটা ভাঙে না, কিন্তু আর আগের মতোও থাকে না।",
      },
      {
        name: "ভাঙা পর্যন্ত",
        title: "কে আগে জানিয়ে দেয়, কে হঠাৎ ভাঙে?",
        lines: [
          "এবার টানতে থাকো ভাঙা পর্যন্ত: [steel:steel], [alu:aluminium], [pla:PLA]।",
          "সাধারণ steel 250 MPa-তে yield হয়, তারপরেও প্রায় 20% লম্বা হয়। সে বেঁকে আগেই জানায় যে কিছু ভুল হচ্ছে। এমন material-কে বলে <b>ductile</b>।",
          "Print করা PLA 51 MPa-তে yield হয়, আর প্রায় সাথে সাথেই ভাঙে, 3 থেকে 4%-এ। এমন material <b>brittle</b>, যেমন কাচ।",
          "রেখার সবচেয়ে উঁচু জায়গাটার নাম <b>ultimate strength</b>। কিন্তু নিজের জিনিসের stress মেলাও yield-এর সাথে: তার ওপরে গেলে জিনিসটা আর আগের মতো থাকে না।",
        ],
        remember: "Ductile আগে বাঁকে, brittle হঠাৎ ভাঙে।",
      },
      {
        name: "শক্ত দুই রকম",
        title: "“শক্ত” মানে দুটো আলাদা জিনিস",
        lines: [
          "<b>Stiff</b>: কম লম্বা হয়, আর তাই কম বাঁকেও। সেটা বলে E, বাঁয়ে। <b>Strong</b>: অনেক stress-এর পরে তবে yield হয়। সেটা ডানে।",
          "কিছু bolt-এর মাথায় লেখা থাকে 8.8। সেই steel সাধারণ steel-এর আড়াই গুণ strong, কিন্তু একটুও বেশি stiff নয়। তাই যা বেশি বাঁকে, দামি steel-এ তার লাভ নেই। সেটাকে মোটা করতে হয়।",
          "M3 মানে 3 mm মোটা bolt। প্যাঁচের খাঁজ বাদ দিলে তার কাটা মুখ 5 mm², তাই 5 × 640 = 3200 N, মানে 320 kg-এর ওজন পর্যন্ত সে ফেরে। PETG হলো print-এর আরেকটা plastic।",
        ],
        remember: "বেশি বাঁকে? E দেখো। বাঁকা থেকে যায়? Yield দেখো।",
      },
      {
        name: "Print-এর দুর্বল দিক",
        title: "কোন দিকে টানলে print ভাঙে?",
        lines: ["3D print হয় layer-এর ওপর layer। PLA নিজে ধরে 51 MPa পর্যন্ত, কিন্তু দুই layer-এর জোড়া মাত্র 17 MPa। দুটো একই মাপের অংশ, 10 × 4 mm:"],
        sliders: { load: "টান" },
        after: [
          "Layer বরাবর 51 × 40 = 2040 N। আড়াআড়ি মাত্র 17 × 40 = 680 N, তিন ভাগের এক ভাগ। তাই print করার আগে ভাবো টান কোন দিকে আসবে।",
          "আসল টান যেন এই হিসাবের অর্ধেকের বেশি না হয়। কেন, সেটা safety factor-এর lesson-এ। এখন তুমি আগেই বলতে পারো কী কতটা লম্বা হবে আর কী ধরে রাখবে।",
        ],
        remember: "টান যেন layer বরাবর যায়, আড়াআড়ি নয়।",
        sources: [
          `PLA: E 2.3 GPa, yield 51 MPa, layer-এর জোড়া 17 MPa: Prusament-এর <a href="${PLA}">data sheet</a>, শোয়ানো print। <a href="${PETG}">PETG</a>: 1.5, 47 আর 18। অন্য print-এ সংখ্যা অন্য হয়।`,
          `সাধারণ steel A36: <a href="${METALS}">200 GPa, 250 আর 400 MPa</a>, aluminium 69 GPa। Aluminium 6061-T6: <a href="${ALU}">276 আর 310 MPa</a>। M3 bolt 8.8: <a href="${BOLTS}">5.03 mm²</a>, 640 MPa।`,
          "Yield-এর পরে রেখাগুলোর আকার আর PLA ঠিক কোথায় ভাঙে, সেটা ধরে নেওয়া।",
        ],
      },
    ],
    practice: [
      {
        name: "একটা stress",
        ask: "একটা ফিতা 5 mm চওড়া আর 3 mm পুরু। তাতে 300 N টান। Stress কত?",
        how: "আগে গোনো কাটা মুখে কয়টা mm², তারপর টানটা ভাগ করে দাও।",
        unit: "MPa",
        replies: {
          right: "ঠিক। 5 × 3 = 15 mm², আর 300 ÷ 15 = 20 MPa। PLA-র 51-এর অনেক নিচে।",
          side: "শুধু এক পাশ দিয়ে ভাগ দিয়েছ। কাটা মুখ হলো চওড়া × পুরু, 15 mm²।",
          times: "না, গুণ নয়। টানটা 15টা ঘরে ভাগ হয়।",
          plus: "Area হলো 5 × 3, 5 + 3 নয়।",
          wrong: "না। আগে area: 5 × 3 = 15 mm²। তারপর 300 ÷ 15।",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "লম্বা হওয়া bolt",
        ask: "একটা bolt খুব জোরে tight করা হয়েছিল। খোলার পরে দেখা গেল সে নতুনটার চেয়ে একটু লম্বা। এর মানে কী?",
        how: "Bolt tight করলে সে লম্বালম্বি টানা থাকে। খুলে ফেললে আর কোনো টান নেই।",
        options: ["কিছু না, সব bolt টানলে লম্বা হয়", "সে yield পার হয়েছে, ফেলে দাও", "তার steel-এর E কম"],
        right: 1,
        replies: [
          "না, টানের সময় সব bolt লম্বা হয় ঠিকই, কিন্তু ছাড়লে ফেরার কথা। এটা ফেরেনি, মানে yield পার হয়েছে। এক জায়গায় সরুও হয়ে গেছে। ফেলে দাও।",
          "ঠিক। টান ছাড়ার পরেও যা লম্বা থাকে, সে yield পার হয়েছে। এক জায়গায় সরুও হয়ে গেছে, তাই পরের বার সেখানেই ভাঙবে।",
          "না, সব steel-এর E প্রায় একই, 200 GPa। টান ছাড়ার পরেও লম্বা থাকা মানে yield পার হয়েছে। ফেলে দাও।",
        ],
      },
      {
        name: "কতটা লম্বা",
        ask: "PLA-র একটা অংশ 100 mm লম্বা, আর তার stress 23 MPa। E = 2300 MPa। সে কত mm লম্বা হয়?",
        how: "আগে strain, তারপর × 100 mm।",
        unit: "mm",
        replies: {
          right: "ঠিক। 23 ÷ 2300 = 0.01, মানে 1%। 100 mm-এর 1% হলো 1 mm।",
          strain: "0.01 হলো strain। এবার সেটাকে 100 mm দিয়ে গুণ করো।",
          upside: "উল্টো ভাগ দিয়েছ। Strain = stress ÷ E = 23 ÷ 2300।",
          wrong: "না। Strain = 23 ÷ 2300 = 0.01। তারপর × 100 mm।",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "Holder-টা নামে",
        ask: "Steel-এর একটা holder ওজনে বেশি নেমে যায়, কিন্তু ওজন সরালে পুরো ফিরে আসে। কী করবে?",
        how: "সে ফিরে আসে। তাহলে সমস্যা yield, না E?",
        options: ["দ্বিগুণ strong একটা steel নেওয়া", "Holder-টা মোটা করা", "কিছু না, ফিরে তো আসে"],
        right: 1,
        replies: [
          "না, strong steel-এরও E একই, 200 GPa, তাই সে ঠিক ততটাই নামবে। মোটা করলে (ছবিতে) সে অনেক কম নামে।",
          "ঠিক। ফিরে আসে মানে yield-এ সমস্যা নেই, সে শুধু যথেষ্ট stiff নয়। সব steel-এর E একই, তাই বদলাতে হয় আকার। মোটা করলে কত কমে, সেটা পরের lesson-এ।",
          "না, holder ভাঙবে না ঠিকই, কিন্তু যা সে ধরে রাখে তা সরে যায়। Robot-এর হাত তখন লক্ষ্য ধরতে পারে না। মোটা করলে (ছবিতে) সে অনেক কম নামে।",
        ],
      },
    ],
    build: [
      {
        name: "যা লাগবে",
        title: "Plastic-এর ব্যাগের yield মাপো",
        lines: [
          "একটা নরম plastic-এর ব্যাগের সরু ফালি হাতের টানেই yield পার হয়, আর সেটা চোখে দেখা যায়।",
          "তুমি তাতে বোতল ঝুলিয়ে মাপবে কত টানে সে আর ফেরে না, আর তার stress বের করবে।",
        ],
      },
      {
        name: "ফালি বানাও",
        title: "একটা সমান ফালি আর দুটো দাগ",
        ticks: [
          "ব্যাগের সমান জায়গা থেকে 1 cm চওড়া, 20 cm লম্বা একটা ফালি কাটো। ধারে যেন কোনো খোঁচা না থাকে।",
          "মাঝখানে কলমে দুটো দাগ দাও, ঠিক 10 cm দূরে।",
          "ওপরের মাথা tape দিয়ে টেবিলের কিনারায় আটকাও, যাতে ফালিটা ঝোলে।",
          "নিচের মাথা ভাঁজ করে সুতা বাঁধো, আর তাতে খালি বোতল ঝোলাও।",
        ],
        after: ["বোতলটা যেন মেঝে থেকে অন্তত 20 cm ওপরে থাকে, আর নিচে একটা কাপড় রাখো। ফালি ছিঁড়লে সে পড়বে।"],
      },
      {
        name: "ছোট টান",
        title: "ছোট টানে সে ফেরে?",
        lines: ["বোতলে পানি দাও, যাতে বোতলসহ 100 g হয়। কয়েক second ঝোলাও, তারপর খুলে নাও, আর দাগ দুটো আবার মাপো। আগে আন্দাজ করো।"],
        ask: "দাগ দুটো এখন কত দূরে?",
        options: ["আবার প্রায় 10 cm", "প্রায় 11 cm", "15 cm-এর বেশি"],
        right: 0,
        replies: [
          "ঠিক। এত ছোট টানে সে elastic: টানের সময় একটু লম্বা, ছাড়লে প্রায় আগের মতো।",
          "না, এত ছোট টানে সে প্রায় পুরো ফেরে, আবার প্রায় 10 cm। তোমারটা না ফিরলে তোমার ফালি পাতলা: পরের ধাপে কম পানি দিয়ে শুরু করো।",
          "না, সেটা হয় yield-এর পরে। এত ছোট টানে সে প্রায় পুরো ফেরে, আবার প্রায় 10 cm।",
        ],
      },
      {
        name: "যখন পালিয়ে যায়",
        title: "কত গ্রামে সে আর থামে না?",
        lines: ["প্রতিবার 50 g পানি বাড়াও, আর 10 second অপেক্ষা করো। একসময় ফালিটা এক জায়গায় সরু হয়, লম্বা হতেই থাকে, আর ওজন সরালেও ফেরে না। সেটাই yield।"],
        ask: "তখন বোতলসহ কত গ্রাম?",
        unit: "g",
        replies: {
          right: "এটাই তোমার ফালির সীমা। পরের screen-এ এখান থেকে তার stress বের হবে।",
          kilo: "এটা kg মনে হচ্ছে। Gram-এ লেখো: 0.24 kg = 240 g।",
          wrong: "1 cm-এর একটা ফালি সাধারণত 100 থেকে 1000 g-এর মধ্যে হার মানে। বোতলসহ ওজনটা gram-এ লেখো।",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "Stress বের করো",
        title: "সেই ওজন থেকে stress",
        lines: ["Stress-এর জন্য লাগে ফালিটা কত পুরু, আর একটা layer মাপার মতো পুরু নয়। ব্যাগের আরেক টুকরো ছয়বার অর্ধেক করে ভাঁজ করো: 64টা layer। চেপে ধরে ruler দিয়ে মাপো, আধা mm পর্যন্ত আন্দাজ করলেই চলে।"],
        sliders: { stack: "64 layer কত পুরু" },
        sum: [["একটা layer = {stack} ÷ 64", "{thick} mm"], ["area = 10 mm × {thick}", "{film_area} mm²"], ["{grams} g × 9.81 ÷ 1000", "{film_pull} N"], ["stress = টান ÷ area", "{film} MPa"]],
        after: ["নরম ব্যাগের plastic-এর data sheet-এ সাধারণত 10 MPa-এর মতো থাকে। তোমারটা দ্বিগুণ বা অর্ধেক হলেও ঠিক আছে: এত পাতলা জিনিসের পুরুত্ব মাপা কঠিন।"],
        remember: "একটা ruler, একটা scale আর একটা বোতল দিয়েই material-এর সীমা মাপা যায়।",
      },
      {
        name: "দ্বিগুণ চওড়া",
        title: "2 cm চওড়া ফালি কত ধরে?",
        lines: ["একই ব্যাগ থেকে 2 cm চওড়া আরেকটা ফালি কাটো। আগে বলো, তারপর ঝুলিয়ে দেখো। এক বোতলে না হলে দুটো ঝোলাও।"],
        ask: "প্রথমটার তুলনায় সে কত ধরবে?",
        options: ["একই", "দ্বিগুণ", "চার গুণ"],
        right: 1,
        replies: [
          "না, টানটা এখন দ্বিগুণ ঘরে ভাগ হয়, তাই দ্বিগুণ ওজনে stress একই। ঝুলিয়ে দেখো।",
          "ঠিক। দ্বিগুণ area, তাই দ্বিগুণ ওজনে stress একই। ঝুলিয়ে দেখো। আর ফালি দ্বিগুণ লম্বা করলে সীমা বদলায় না।",
          "না, area শুধু দ্বিগুণ হয়, পুরু তো একই। তাই দ্বিগুণ ওজন। ঝুলিয়ে দেখো।",
        ],
        remember: "Material-এর সীমা হলো stress। জিনিসের সীমা হলো stress × area।",
      },
    ],
  },
  en: {
    title: "Stress and strain",
    names: {
      end: "the cut, seen from its end", each: "{n} N on each mm²", twenty: "how much longer: drawn 20 times as large", rod: "500 N", magnified: "how much longer: drawn 100 times as large", strain: "strain, %", stress: "stress, MPa", steel: "steel", alu: "aluminium", pla: "PLA", petg: "PETG", bolt: "steel of an 8.8 bolt",
      yield: "yield: 276 MPa", breaks: "breaks", stiffness: "E, GPa", bears: "yield, MPa", along: "along the layers", across: "across the layers", fresh: "new", used: "taken out",
    },
    kit: { bag: ["A soft plastic bag", "one that does not crackle"], rule: ["Ruler, pen and scissors", "and some tape"], bottle: ["A bottle of 500 ml", "water and string"], scale: ["A kitchen scale", "to weigh the bottle"] },
    learn: [
      {
        name: "Two strips",
        title: "Which one tears first?",
        lines: ["PLA is the best known plastic for 3D printing. Here are two strips of it, both 5 mm wide and 2 mm thick. One is short, the other twice as long. The weight on both grows at the same pace."],
        ask: "Which one tears first?",
        options: ["The long one", "The short one", "Both at the same weight"],
        right: 2,
        replies: [
          "No, both tear at 510 N. The whole pull goes through every place of a strip, and being longer makes no place of it narrower.",
          "No, both tear at 510 N. The whole pull goes through every place of a strip, and being shorter makes no place of it wider.",
          "Right, both at 510 N. The whole pull goes through every place of a strip, and being longer makes no place of it narrower.",
        ],
        remember: "How much it carries depends on how wide and thick it is, and not on how long.",
      },
      {
        name: "Stress",
        title: "How hard is each mm² pulled?",
        lines: ["Cut the strip in your mind (the dashed line). The cut is made of small squares, each 1 mm × 1 mm. They share the pull evenly among them. This strip is 4 mm thick."],
        sliders: { newtons: "Pull", wide: "Width" },
        formula: "{newtons} N ÷ {squares} mm² = {each} MPa",
        after: [
          "The share of each square is the <b>stress</b>, written σ (sigma). The pull is F and the area of the cut is A, so σ = F ÷ A.",
          "1 N on each mm² = 1 <b>MPa</b>, megapascal. 1 kg on the tip of your finger makes about 0.1 MPa in its skin.",
        ],
        remember: "With the same pull, twice as wide is half the stress.",
      },
      {
        name: "Strain",
        title: "How much longer does it get?",
        lines: ["Pull at anything and it gets a little longer, even steel. This strip is pulled so hard that it is 1% longer. Every piece of 50 mm gives its own 0.5 mm. What if you begin with a longer strip?"],
        sliders: { long: "Length" },
        formula: "1% of {long} mm = {more} mm",
        after: ["How much longer it got ÷ how long it was is the <b>strain</b>, written ε (epsilon). It has no unit, so one likes to give it in %. 1% = 0.01."],
        remember: "Stress is the pull on each mm², strain is how much longer each mm gets.",
      },
      {
        name: "How stiff",
        title: "The same stress, but how much longer?",
        lines: [
          `Three materials are pulled: [steel:steel], [alu:aluminium] and [pla:PLA]. The steeper the <a href="${GRAPH}?en">line</a>, the stiffer it is: a lot of stress for a little strain.`,
          "How steep the line is, that number is <b>E</b>, or Young's modulus. Read it at a strain of 0.1%, that is 0.001:",
        ],
        formula: "E = {tenth} MPa ÷ 0.001 = {gpa} GPa",
        after: [
          "E = stress ÷ strain, and 1 <b>GPa</b> = 1000 MPa. The E of steel is 87 times that of this PLA, so under the same stress PLA gets longer by 87 times as much.",
          `It is like <a href="${SPRINGS}?en#learn-1">the k of a spring</a>. But k belongs to one thing, and E to what the thing is made of.`,
        ],
        remember: "A large E means that the material gets only a little longer.",
      },
      {
        name: "Work it out",
        title: "How much longer will a rod get?",
        lines: ["The rod is 200 mm long, its cut is 10 × 5 mm, and the pull is 500 N, about the weight of 50 kg. Make it of [pla:PLA], [alu:aluminium] or [steel:steel]."],
        sum: [["stress = 500 ÷ (10 × 5)", "10 MPa"], ["E, written in MPa", "{mega} MPa"], ["strain = 10 ÷ {mega}", "{part}"], ["longer by strain × 200 mm", "{far} mm"]],
        after: ["With PLA almost 1 mm, and that is a lot for a robot's arm. With steel 0.01 mm, much thinner than a hair. E = stress ÷ strain, so strain = stress ÷ E."],
        remember: "Three steps: pull ÷ area, ÷ E, × length. Stress and E both in MPa.",
        aside: ["In one line?", "<code>longer = force * length / (area * E)</code>, all in N, mm and MPa."],
      },
      {
        name: "Yield",
        title: "When does it no longer come back?",
        lines: ["Bend a paper clip a little, and it springs back. Bend it more, and it stays bent. Pulling does the same: here a rod of aluminium is pulled and let go. How far can you pull and still have all of it come back?"],
        sliders: { top: "Pull up to this strain" },
        formula: "let go, and it stays {rest}% longer",
        after: [
          "Up to 0.4% it comes back along the same line. That is called <b>elastic</b>. Then the line bends: inside the material layers slip over each other, and there they stay.",
          "The stress at which that begins is the <b>yield strength</b>. For this aluminium it is 276 MPa.",
        ],
        remember: "Past yield a thing does not break, but it is not what it was either.",
      },
      {
        name: "Until it breaks",
        title: "Which one warns you, which one snaps?",
        lines: [
          "Now go on pulling until it breaks: [steel:steel], [alu:aluminium], [pla:PLA].",
          "Ordinary steel yields at 250 MPa, and after that it still gets about 20% longer. It bends and tells you in time that something is wrong. Such a material is <b>ductile</b>.",
          "Printed PLA yields at 51 MPa and breaks almost at once, at 3 to 4%. Such a material is <b>brittle</b>, like glass.",
          "The highest place of the line is the <b>ultimate strength</b>. But compare the stress in your own part with yield: above it, the part is no longer what it was.",
        ],
        remember: "Ductile bends first, brittle snaps.",
      },
      {
        name: "Two kinds of strong",
        title: "Stiff and strong are two different things",
        lines: [
          "<b>Stiff</b>: gets only a little longer, and so it bends only a little too. That is E, on the left. <b>Strong</b>: bears a lot of stress before it yields. That is on the right.",
          "Some bolts have 8.8 on their head. That steel is two and a half times as strong as ordinary steel, but no stiffer at all. So when something bends too much, better steel does not help. It has to be thicker.",
          "M3 is a bolt 3 mm thick. Without the groove of its thread its cut is 5 mm², so up to 5 × 640 = 3200 N, the weight of 320 kg, it still comes back. PETG is another plastic for printing.",
        ],
        remember: "Bends too much? Look at E. Stays bent? Look at yield.",
      },
      {
        name: "Where a print is weak",
        title: "Which way does a print break?",
        lines: ["A 3D print is layer upon layer. PLA itself holds up to 51 MPa, but the joint between two layers only 17 MPa. Two parts of the same size, 10 × 4 mm:"],
        sliders: { load: "Pull" },
        after: [
          "Along the layers 51 × 40 = 2040 N. Across them only 17 × 40 = 680 N, a third. So before you print, think which way it will be pulled.",
          "Let the real pull be no more than half of that: more in the lesson on the safety factor. Now you can say beforehand how much longer a thing gets, and whether it holds.",
        ],
        remember: "Let the pull run along the layers, not across them.",
        sources: [
          `PLA: E 2.3 GPa, yield 51 MPa, between the layers 17 MPa: Prusament's <a href="${PLA}">data sheet</a>, printed flat. <a href="${PETG}">PETG</a>: 1.5, 47 and 18. Another print has other numbers.`,
          `Ordinary steel, A36: <a href="${METALS}">200 GPa, 250 and 400 MPa</a>, and aluminium 69 GPa. Aluminium 6061-T6: <a href="${ALU}">276 and 310 MPa</a>. An M3 bolt 8.8: <a href="${BOLTS}">5.03 mm²</a>, 640 MPa.`,
          "The shape of the lines after yield, and just where PLA breaks, are assumed.",
        ],
      },
    ],
    practice: [
      {
        name: "A stress",
        ask: "A strip is 5 mm wide and 3 mm thick, and it is pulled with 300 N. What is the stress?",
        how: "First count the mm² of the cut, then share out the pull.",
        unit: "MPa",
        replies: {
          right: "Right. 5 × 3 = 15 mm², and 300 ÷ 15 = 20 MPa. That is far below the 51 of PLA.",
          side: "You divided by one side only. The cut is width × thickness, 15 mm².",
          times: "No, do not multiply. The pull is shared among 15 squares.",
          plus: "The area is 5 × 3, not 5 + 3.",
          wrong: "No. First the area: 5 × 3 = 15 mm². Then 300 ÷ 15.",
          empty: "Write a number.",
        },
      },
      {
        name: "A longer bolt",
        ask: "A bolt was tightened very hard. Taken out, it is a little longer than a new one. What does that mean?",
        how: "A tightened bolt is pulled lengthwise. Once it is taken out, nothing pulls at it.",
        options: ["Nothing, every bolt gets longer when pulled", "It went past yield, throw it away", "Its steel has a small E"],
        right: 1,
        replies: [
          "No. While it is pulled every bolt gets longer, but let go it should come back. This one did not, so it went past yield. In one place it is narrower too. Throw it away.",
          "Right. What stays longer when nothing pulls any more went past yield. In one place it is narrower too, and there it would break the next time.",
          "No, every steel has nearly the same E, 200 GPa. To stay longer when nothing pulls means that it went past yield. Throw it away.",
        ],
      },
      {
        name: "How much longer",
        ask: "A part of PLA is 100 mm long, and its stress is 23 MPa. E = 2300 MPa. How many mm longer does it get?",
        how: "First the strain, then × 100 mm.",
        unit: "mm",
        replies: {
          right: "Right. 23 ÷ 2300 = 0.01, that is 1%. 1% of 100 mm is 1 mm.",
          strain: "0.01 is the strain. Now multiply it by 100 mm.",
          upside: "You divided the wrong way round. Strain = stress ÷ E = 23 ÷ 2300.",
          wrong: "No. Strain = 23 ÷ 2300 = 0.01. Then × 100 mm.",
          empty: "Write a number.",
        },
      },
      {
        name: "A holder that sinks",
        ask: "A steel holder sinks too far under its weight, but comes back fully when the weight is gone. What do you do?",
        how: "It comes back. So is the trouble yield, or E?",
        options: ["Take a steel twice as strong", "Make the holder thicker", "Nothing, it does come back"],
        right: 1,
        replies: [
          "No, stronger steel has the same E, 200 GPa, so it would sink just as far. Thicker (in the picture) it sinks much less.",
          "Right. It comes back, so yield is no trouble. It is only not stiff enough. Every steel has the same E, so its shape has to change. How much a thicker one helps, is the next lesson.",
          "No. The holder will not break, but what it holds moves away, and then a robot's arm misses its goal. Thicker (in the picture) it sinks much less.",
        ],
      },
    ],
    build: [
      {
        name: "What you need",
        title: "Measure the yield of a plastic bag",
        lines: [
          "A narrow strip of a soft plastic bag goes past yield under a pull as small as your hand's, and you can see it happen.",
          "You will hang a bottle from it, measure at which pull it no longer comes back, and work out the stress.",
        ],
      },
      {
        name: "Make the strip",
        title: "An even strip and two marks",
        ticks: [
          "Cut a strip 1 cm wide and 20 cm long from an even part of the bag. Its edges must have no nicks.",
          "Draw two marks on it with the pen, exactly 10 cm apart.",
          "Tape its upper end to the edge of a table, so that the strip hangs down.",
          "Fold its lower end, tie the string to it, and hang the empty bottle on that.",
        ],
        after: ["The bottle should hang at least 20 cm above the floor, with a cloth below it. If the strip tears, it falls."],
      },
      {
        name: "A small pull",
        title: "Does it come back from a small pull?",
        lines: ["Put water in the bottle until both weigh 100 g. Let it hang for a few seconds, take it off, and measure between the marks again. Guess first."],
        ask: "How far apart are the marks now?",
        options: ["About 10 cm again", "About 11 cm", "More than 15 cm"],
        right: 0,
        replies: [
          "Right. Under so small a pull it is elastic: a little longer while it is pulled, and then almost as before.",
          "No, from so small a pull it comes back almost fully, to about 10 cm. If yours did not, your strip is thin: begin the next step with less water.",
          "No, that comes after yield. From so small a pull it comes back almost fully, to about 10 cm.",
        ],
      },
      {
        name: "When it runs away",
        title: "At how many grams does it no longer stop?",
        lines: ["Add 50 g of water each time, and wait 10 seconds. At some weight the strip gets narrow in one place, goes on getting longer, and does not come back when you take the weight off. That is yield."],
        ask: "How many grams is that, with the bottle?",
        unit: "g",
        replies: {
          right: "That is the limit of your strip. On the next screen it becomes a stress.",
          kilo: "That looks like kg. Write it in grams: 0.24 kg = 240 g.",
          wrong: "A strip of 1 cm usually gives in somewhere between 100 and 1000 g. Write the weight with the bottle, in grams.",
          empty: "Write a number.",
        },
      },
      {
        name: "Find the stress",
        title: "From that weight to a stress",
        lines: ["For the stress you need to know how thick the strip is, and one layer is too thin to measure. Fold another piece of the bag in half six times: 64 layers. Press them flat and measure with the ruler. To half a mm is good enough."],
        sliders: { stack: "64 layers together" },
        sum: [["one layer = {stack} ÷ 64", "{thick} mm"], ["area = 10 mm × {thick}", "{film_area} mm²"], ["{grams} g × 9.81 ÷ 1000", "{film_pull} N"], ["stress = pull ÷ area", "{film} MPa"]],
        after: ["Data sheets of the plastic of soft bags usually say about 10 MPa. Twice or half of that is fine too: so thin a thing is hard to measure."],
        remember: "A ruler, a scale and a bottle are enough to measure the limit of a material.",
      },
      {
        name: "Twice as wide",
        title: "How much does a strip of 2 cm hold?",
        lines: ["Cut another strip from the same bag, 2 cm wide. Say it first, then hang the bottle on it and see. If one bottle is not enough, hang two."],
        ask: "How much will it hold, compared with the first?",
        options: ["The same", "Twice as much", "Four times as much"],
        right: 1,
        replies: [
          "No, now twice as many squares share the pull, so with twice the weight the stress is the same. Hang the bottle on it and see.",
          "Right. Twice the area, so with twice the weight the stress is the same. Hang the bottle on it and see. A strip twice as long would hold no more.",
          "No, the area is only twice as large, for it is just as thick. So twice the weight. Hang the bottle on it and see.",
        ],
        remember: "The limit of a material is a stress. The limit of a thing is stress × area.",
      },
    ],
  },
};
