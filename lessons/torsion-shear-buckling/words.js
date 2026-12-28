// Every word of this lesson, in both languages. The two say the same: whoever changes one changes the other.
//
//   [two:in two places]          a word that can be pressed: it changes the picture
//   {folds}                      a number that the picture gives back
//
// `right` names the reply that is right. `aside` is folded: a question that some will ask, and its answer.

const BENDING = "../bending/";
const STRESS = "../stress-and-strain/";
const TORQUE = "../torque/";
const BOLTS = "https://www.engineeringtoolbox.com/metric-bolts-minimum-ultimate-tensile-proof-loads-d_2026.html";
const EULER = "https://www.engineeringtoolbox.com/euler-column-formula-d_1813.html";
const PASTA = "https://arxiv.org/abs/1802.05402";

export const WORDS = {
  bn: {
    title: "Torsion, shear, buckling",
    names: {
      half: "150 mm", whole: "300 mm", sheared: "কেটে গেল", magnified: "মোচড়টা বড় করে আঁকা", closed: "বন্ধ tube", slit: "চেরা tube: {n} গুণ সহজে মোচড়ায়", folds: "বেঁকে গেল", turned: "মোচড়: {n}°", open: "একদিক খোলা", lid: "চার দিক বন্ধ", taped: "tape লাগানো", untaped: "tape কাটা",
    },
    kit: { pasta: ["কয়েকটা spaghetti", "সোজা, শুকনো"], scale: ["রান্নাঘরের scale", "যা 1 g দেখায়"], paper: ["এক পাতা কাগজ", "tape আর কাঁচি"], rule: ["Ruler, coin, আটার দলা", "আর চোখে চশমা"] },
    learn: [
      {
        name: "দুটো খুঁটি",
        title: "চাপ দিলে কোনটা কত ধরে?",
        lines: [
          `<a href="${STRESS}?bn">টানলে</a> লম্বা আর ছোট ফিতা একই ওজন ধরে। এবার টানা নয়, চাপা। Print করা দুটো সরু খুঁটি, 3 mm মোটা, একটা অন্যটার অর্ধেক। মাথায় ওজন বাড়ছে।`,
        ],
        ask: "ছোটটা লম্বাটার কত গুণ ধরবে?",
        options: ["একই", "2 গুণ", "4 গুণ"],
        right: 2,
        replies: [
          "না, ছোটটা 4 গুণ ধরে। লম্বাটা 100 g-তেই হঠাৎ পাশে বেঁকে যায়, ছোটটা 410 g-তে। এটা ভাঙার একটা নতুন উপায়।",
          "না, আরো বেশি: 4 গুণ। লম্বাটা 100 g-তেই হঠাৎ পাশে বেঁকে যায়, ছোটটা 410 g-তে। এটা ভাঙার একটা নতুন উপায়।",
          "ঠিক। লম্বাটা 100 g-তেই হঠাৎ পাশে বেঁকে যায়, ছোটটা 410 g-তে। এটা ভাঙার একটা নতুন উপায়।",
        ],
        remember: "টানা আর বাঁকানো ছাড়াও তিনভাবে জিনিস হার মানে: কাটা, মোচড়ানো, আর হঠাৎ বেঁকে যাওয়া।",
      },
      {
        name: "Shear",
        title: "Bolt-কে কাঁচির মতো কাটা",
        lines: ["দুটো plate একটা M3 bolt দিয়ে জোড়া, আর দুটোকে উল্টো দিকে টানা হচ্ছে। Bolt-টা লম্বালম্বি টানা হয় না। দুই plate তাকে মাঝখানে কাটতে চায়, ঠিক কাঁচির মতো।"],
        sliders: { newtons: "টান" },
        formula: "stress = {newtons} N ÷ 5 mm² = {each} MPa",
        after: [
          "এভাবে আড়াআড়ি কাটাকে বলে <b>shear</b>। হিসাব আগের মতোই: টান ÷ কাটা মুখের area।",
          `<a href="${STRESS}?bn#learn-7">আগের lesson-এর</a> bolt-এর কাটা মুখ 5 mm², আর yield 640 MPa। Shear-এ steel ধরে তার প্রায় 0.6 গুণ: 0.6 × 640 × 5 = প্রায় 1900 N, 190 kg-এর ওজন।`,
        ],
        remember: "Shear: জিনিসটা আড়াআড়ি কাটা পড়ে। ধরে টানার প্রায় 0.6 গুণ।",
      },
      {
        name: "দুই জায়গায় কাটা",
        title: "একই bolt দিয়ে দ্বিগুণ ধরা",
        lines: [
          "দুটো plate হলে bolt-টা [one:এক জায়গায়] কাটলেই সব খুলে যায়। এবার নিচে তৃতীয় একটা plate যোগ করো, ওপরেরটার সাথে জোড়া। একটা plate তখন দুটোর মাঝখানে, যেন কাঁটাচামচের দুই দাঁতের ভেতরে। এখন bolt-কে কাটতে হবে [two:দুই জায়গায়]।",
        ],
        sliders: { newtons: "টান" },
        formula: "প্রতিটা কাটায় {each} MPa",
        after: [
          "দুটো কাটা টানটা ভাগ করে নেয়: 600 ÷ 2 ÷ 5 = 60 MPa। তাই এই bolt এখন দ্বিগুণ পর্যন্ত ধরে, প্রায় 3800 N।",
          "এমন বাইরের দুই plate-কে বলে <b>fork</b>। তাই robot-এর joint আর চাকার shaft প্রায়ই একটা fork-এর ভেতরে বসে।",
        ],
        remember: "Fork-এর ভেতরে bolt দুই জায়গায় কাটতে হয়, তাই দ্বিগুণ ধরে।",
      },
      {
        name: "Torsion",
        title: "Shaft মোচড়ালে ভেতরে কী হয়?",
        lines: [`<b>Shaft</b> হলো সেই গোল rod, যা motor-এর ঘোরা চাকায় নিয়ে যায়। এটা steel-এর, 100 mm লম্বা আর 4 mm মোটা, আর এক মাথা দেয়ালে ধরা। অন্য মাথায় motor <a href="${TORQUE}?bn">torque</a> দেয়। গায়ের সোজা দাগগুলো দেখো:`],
        sliders: { torque: "Torque" },
        after: [
          "দাগগুলো পেঁচিয়ে যায়। প্রতিটা পাতলা চাকতি আগেরটার চেয়ে একটু বেশি ঘুরেছে, তাই তারা একে অন্যের ওপর পিছলাতে চায়, bolt-এর দুই plate-এর মতো। এটাও shear। এর নাম <b>torsion</b>।",
          "একদম মাঝখানটা প্রায় সরে না, বাইরের চামড়া সবচেয়ে বেশি সরে। যেখানে বেশি সরে, সেখানে stress-ও বেশি।",
          "যে shaft বেশি মোচড়ায়, সে robot-কে দেরি করায়: motor ঘোরে, কিন্তু চাকা ঘোরে একটু পরে।",
        ],
        remember: "মোচড়ানোয় কাজ করে বাইরের চামড়া, মাঝখান প্রায় বসে থাকে।",
      },
      {
        name: "একটু মোটা shaft",
        title: "Shaft দ্বিগুণ মোটা হলে?",
        lines: ["Torque একই, 1 N·m, ছোট একটা gear motor-এর মতো। Shaft-টা 4 থেকে 8 mm মোটা করো, আর দুটো সংখ্যা দেখো:"],
        sliders: { thick: "মোটা, d" },
        sum: [["চামড়ায় stress", "{skin} MPa"], ["100 mm-এ মোচড়ায়", "{twists}°"]],
        after: [
          "Area 2 × 2 = 4 গুণ, আর সেটা কাজ করে দ্বিগুণ দূর থেকে। তাই stress 2 × 2 × 2 = 8 ভাগের এক ভাগ, আর shaft-টা 8 গুণ torque ধরে।",
          "মোচড়ে মোটা আরেকবার গোনা হয়: চামড়া দ্বিগুণ দূরে, তাই একই সরায় angle অর্ধেক। 8 × 2 = 16 গুণ কম। তিন গুণ মোটা হলে 27 গুণ torque, 81 গুণ কম মোচড়।",
        ],
        remember: "কত torque ধরে, তাতে লাগে d × d × d। কত কম মোচড়ায়, তাতে d আরেকবার।",
      },
      {
        name: "চেরা tube",
        title: "একটা চির সব নষ্ট করে",
        lines: [
          "মাঝখানটা কাজ করে না, তাই এখানেও ফাঁপা tube ভালো। একটা 20 mm tube, দেয়াল 1 mm: [closed:বন্ধ]। এবার লম্বালম্বি একটা [slit:চির] দাও। Material প্রায় একই থাকে।",
          "চেরা tube প্রায় 270 গুণ সহজে মোচড়ায়! বন্ধ tube-এ চামড়া চারদিকে নিজেকে ধরে রাখে। চির দিলে দুই ধার একে অন্যের পাশে পিছলে যায়, আর ধরে রাখার কেউ থাকে না।",
          "Robot-এর শরীরও তাই। U-আকারের খোলা frame হাতেই মোচড়ানো যায়। তার ওপরে screw দিয়ে একটা ঢাকনা দাও, আর সে শক্ত বাক্স হয়ে যায়।",
        ],
        remember: "মোচড়ের বিরুদ্ধে চারদিক বন্ধ রাখো।",
        aside: ["কাগজে দেখা যায়?", "হ্যাঁ, Build অংশে। একটা কাগজের tube, একবার tape লাগানো, একবার tape কাটা।"],
      },
      {
        name: "Buckling",
        title: "খুঁটি হঠাৎ বেঁকে যায় কেন?",
        lines: ["সেই 300 mm-এর খুঁটি। ওজন ধীরে বাড়াও, আর দেখো 100 g পার হলে কী হয়:"],
        sliders: { push: "ওজন" },
        after: [
          `কোনো খুঁটি একদম সোজা নয়। সে একটু পাশে সরে থাকে, তাই ওজন সেখানে একটা <a href="${TORQUE}?bn">torque</a> পায় আর তাকে আরো বাঁকাতে চায়। খুঁটির stiffness তাকে সোজা করতে চায়।`,
          "অল্প ওজনে খুঁটি জেতে। একটা সীমার পরে ওজন জেতে: একটু বাঁকলে torque বাড়ে, তাই আরো বাঁকে, তাই torque আরো বাড়ে। এক মুহূর্তে সব শেষ। এর নাম <b>buckling</b>।",
        ],
        remember: "Buckling আগে জানায় না। সীমা পর্যন্ত সোজা, তারপর হঠাৎ শেষ।",
      },
      {
        name: "কত ধরে",
        title: "খুঁটি কত ধরবে, আগেই বলো",
        lines: [`<a href="${BENDING}?bn#learn-5">E আর I</a> থেকে হিসাব হয়। গোল PLA-র খুঁটি, L লম্বা আর d মোটা:`],
        sliders: { long: "L", thick: "d" },
        sum: [["I = 3.14 × d⁴ ÷ 64", "{second} mm⁴"], ["E", "2300 MPa"], ["F = 9.87 × E × I ÷ L²", "{folds} N"], ["এই ওজন", "{weighs}"]],
        after: [
          "9.87 হলো pi × pi। অর্ধেক লম্বা ধরে 2 × 2 = 4 গুণ, তিন ভাগের এক ভাগ লম্বা 3 × 3 = 9 গুণ। Yield এখানে নেই, তাই আরো strong material-এ লাভ নেই।",
        ],
        remember: "Buckling-এ লম্বা দুবার গোনা হয়।",
        aside: ["চ্যাপ্টা খুঁটি হলে?", "তার I হলো bending-এর lesson-এর w × h³ ÷ 12, আর h হবে পাতলা মাপটা। কারণ সে সব সময় পাতলা দিকে বাঁকে: একটা ruler চেপে দেখো।"],
      },
      {
        name: "কীভাবে বাঁচাবে",
        title: "একই খুঁটি, চার গুণ ওজন",
        lines: [
          "খুঁটি মোটা না করেও তাকে বাঁচানো যায়:",
          "[free:দুই মাথা ঘুরতে পারে], এতক্ষণের মতো: 100 g।<br>[fast:দুই মাথা শক্ত করে ধরা]: 4 গুণ।<br>[middle:মাঝখানে ধরা]: 4 গুণ, কারণ এখন দুটো অর্ধেক খুঁটি। Tower আর crane-এ তাই এত আড়াআড়ি লাঠি।",
          "এক মাথা একদম খোলা হলে, পতাকার খুঁটির মতো, ধরে মাত্র চার ভাগের এক ভাগ।",
          "এখন কোনো অংশ দেখলে পাঁচটা প্রশ্ন করো: তাকে কি টানা হচ্ছে, বাঁকানো হচ্ছে, কাটা হচ্ছে, মোচড়ানো হচ্ছে, না সে সরু আর চাপা? যেটায় আগে সীমায় পৌঁছায়, সেখানেই সে ভাঙবে।",
        ],
        remember: "সরু খুঁটিকে মাঝখানে ধরে রাখো।",
        sources: [
          `Bolt: <a href="${BOLTS}">5.03 mm², class 8.8</a>, 640 MPa। Shear-এ 0.6 গুণ একটা প্রচলিত নিয়ম, মাপা নয়।`,
          `Buckling-এর formula আর মাথার factor: <a href="${EULER}">Euler</a>। PLA-র E 2.3 GPa, <a href="${STRESS}?bn#learn-8">data sheet</a> থেকে। Steel মোচড়ানোয় 79 GPa, প্রচলিত মান।`,
          `Spaghetti-র E 3.8 GPa, অন্যদের <a href="${PASTA}">মাপা</a>। বাকি সব এই page হিসাব করে।`,
        ],
      },
    ],
    practice: [
      {
        name: "মোটা shaft",
        ask: "একটা 4 mm shaft 2 N·m পর্যন্ত ধরে। একই steel-এর 8 mm shaft কত N·m ধরবে?",
        how: "Area 4 গুণ, আর কাজ করে দ্বিগুণ দূর থেকে।",
        unit: "N·m",
        replies: {
          right: "ঠিক। 2 × 2 × 2 = 8 গুণ, তাই 16 N·m।",
          twice: "না, শুধু দ্বিগুণ নয়। Area 4 গুণ, আর সেটা দ্বিগুণ দূর থেকে কাজ করে: 8 গুণ।",
          times: "8 হলো কত গুণ। এবার সেটাকে 2 N·m দিয়ে গুণ করো।",
          stiff: "16 গুণ হলো কতটা কম মোচড়ায়। কত torque ধরে, সেটা বাড়ে 8 গুণ।",
          wrong: "না। দ্বিগুণ মোটা মানে 8 গুণ torque: 8 × 2 N·m।",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "মোচড়ানো frame",
        ask: "Robot-এর frame একটা U: নিচ আর দুই পাশ আছে, ওপর খোলা। এক চাকা উঁচুতে উঠলে পুরো frame মোচড়ায়। কী করবে?",
        how: "ছবিটা এক মাথা থেকে। উত্তর দিলে দেখো কী বদলায়।",
        options: ["আরো strong aluminium নেওয়া", "নিচের plate-এ আরো কয়েকটা bolt", "ওপরে একটা plate screw করে বন্ধ করা"],
        right: 2,
        replies: [
          "না, strong মানে দেরিতে yield হয়, কিন্তু কম মোচড়ায় না: সব aluminium-এর E প্রায় একই। খোলা দিকটা বন্ধ করো, তাহলে চারদিক একে অন্যকে ধরে রাখে।",
          "না, নিচটা তো আগেই আছে। কম আছে চতুর্থ দিক। সেটা বন্ধ করলে চারদিক একে অন্যকে ধরে রাখে।",
          "ঠিক। চারদিক বন্ধ হলে তারা একে অন্যকে ধরে রাখে, আর একই ধাতু অনেক গুণ কম মোচড়ায়।",
        ],
      },
      {
        name: "অর্ধেক খুঁটি",
        ask: "একটা সরু খুঁটি 40 N-এ বেঁকে যায়। ঠিক একই খুঁটি অর্ধেক লম্বা হলে কত N-এ বাঁকবে?",
        how: "Formula-তে L × L দিয়ে ভাগ দেওয়া হয়।",
        unit: "N",
        replies: {
          right: "ঠিক। অর্ধেক লম্বা, 2 × 2 = 4 গুণ: 160 N।",
          twice: "না, দ্বিগুণ নয়। L দুবার গোনা হয়, তাই 2 × 2 = 4 গুণ।",
          bend: "না, 8 গুণ হয় bending-এ, যেখানে লম্বা তিনবার গোনা হয়। Buckling-এ দুবার: 4 গুণ।",
          less: "না, ছোট খুঁটি বেশি ধরে, কম নয়।",
          wrong: "না। অর্ধেক লম্বা মানে 4 গুণ: 4 × 40 N।",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "Robot-এর পা",
        ask: "একটা robot-এর লম্বা, সরু aluminium পা ওজনে পাশে বেঁকে যায়, আর ওজন সরালে সোজা হয়। কোনটা সবচেয়ে কম ওজনে তাকে বাঁচায়?",
        how: "এটা buckling। Formula-তে কী কী আছে?",
        options: ["দ্বিগুণ strong aluminium", "মাঝখানে দুই পা একটা লাঠি দিয়ে জোড়া", "পায়ের মাথায় নরম রাবার"],
        right: 1,
        replies: [
          "না, buckling-এর formula-তে yield নেই, শুধু E, আর সেটা সব aluminium-এ প্রায় একই। মাঝখানে ধরলে প্রতিটা অর্ধেক লম্বা হয়ে যায়, আর ধরে 4 গুণ।",
          "ঠিক। মাঝখানে ধরলে প্রতিটা পা দুটো অর্ধেক খুঁটি হয়ে যায়, আর ধরে 4 গুণ। লাঠিটাকে জোরে ঠেলতে হয় না, তাই হালকা একটাই যথেষ্ট।",
          "না, নরম মাথা আরো সহজে ঘোরে, তাই লাভ নেই। মাঝখানে ধরলে প্রতিটা অর্ধেক লম্বা হয়ে যায়, আর ধরে 4 গুণ।",
        ],
      },
    ],
    build: [
      {
        name: "যা লাগবে",
        title: "Spaghetti দিয়ে buckling মাপো",
        lines: [
          "একটা spaghetti-কে scale-এর ওপর দাঁড় করিয়ে ওপর থেকে চাপো। Scale বলে দেয় সে কত গ্রামে বেঁকে যায়।",
          "তারপর তুমি আগেই বলবে অর্ধেকটা কত ধরবে। শেষে একটা কাগজের tube মোচড়াবে।",
        ],
        warning: "ভাঙা spaghetti ছিটকে যায়। চশমা পরো, আর মুখ কাছে নিও না।",
      },
      {
        name: "25 cm",
        title: "কত গ্রামে বেঁকে যায়?",
        ticks: [
          "একটা সোজা spaghetti 25 cm-এ ভাঙো। Scale-এ ছোট একটা আটার দলা রাখো, আর scale-কে 0 করো।",
          "Spaghetti-র এক মাথা দলায় হালকা করে বসাও, যাতে সে পিছলে না যায়, আর সোজা দাঁড় করাও।",
          "ওপরের মাথায় একটা coin রেখে আঙুলে খুব ধীরে নিচে চাপো।",
          "সংখ্যাটা বাড়তে বাড়তে একসময় থেমে যায়, আর spaghetti পাশে বাঁকে। সেই সংখ্যাটা slider-এ বসাও।",
        ],
        sliders: { first: "বেঁকে যায়" },
        after: ["Slider শুরুতে 32 g-তে। 1.8 mm মোটা spaghetti-র জন্য formula সেটাই বলে, তার E 3800 MPa ধরে। তোমারটা অনেক আলাদা হতে পারে: একটু মোটা হলেই d⁴ অনেক বড়।"],
      },
      {
        name: "অর্ধেক",
        title: "এবার 12.5 cm: আগে বলো",
        lines: ["25 cm-এ তোমার spaghetti বেঁকেছিল {first} g-তে। অর্ধেকটা কত ধরবে? সংখ্যাটা আগে কাগজে লেখো।", "তারপর তাকে ঠিক মাঝখানে ভাঙো, আর এক টুকরো একইভাবে চাপো। তোমার সংখ্যার এক তৃতীয়াংশ এদিক-ওদিক হলেও ভালো।"],
        ask: "আসলে কত গ্রামে বাঁকল?",
        unit: "g",
        replies: {
          right: "ঠিক, হিসাবের কাছাকাছি। অর্ধেক লম্বা, চার গুণ ওজন, আর তুমি নিজে মেপেছ!",
          twice: "এটা মাত্র দ্বিগুণ। Coin কি ঠিক মাথার ওপরে ছিল? পাশে চাপলে সে আগেই বাঁকে। আরেক টুকরো দিয়ে আবার করো।",
          same: "এটা প্রায় আগের মতো। টুকরোটা কি সত্যিই অর্ধেক, আর সোজা দাঁড়ানো ছিল? আরেক টুকরো দিয়ে আবার করো।",
          wrong: "হিসাব থেকে দূরে। দেখো চাপটা সোজা নিচে কিনা, আর spaghetti-তে আগে থেকে বাঁক আছে কিনা। তিনবার করে মাঝেরটা নাও।",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "মাঝখানে ধরো",
        title: "লম্বাটাকে দিয়ে চার গুণ ধরাও",
        ticks: [
          "নতুন একটা 25 cm-এর spaghetti দাঁড় করাও। কেউ একজন দুটো ruler দিয়ে তার মাঝখানটা দুই পাশ থেকে আলতো করে ধরুক, চেপে নয়।",
          "আবার coin দিয়ে ধীরে চাপো, আর scale দেখো।",
        ],
        after: ["এখন সে প্রায় 4 গুণ ধরে, 12.5 cm-এর টুকরোটার মতো, আর বাঁকে S-এর আকারে। Ruler দুটো প্রায় কোনো বলই নেয় না। তারা শুধু মাঝখানটাকে সরতে দেয় না।"],
        remember: "সরু জিনিসকে বাঁচাতে জোর লাগে না, শুধু মাঝখানে ধরে রাখা লাগে।",
      },
      {
        name: "কাগজের tube",
        title: "একটা tape, আর tube শক্ত হয়ে যায়",
        ticks: [
          "কাগজটা গোল করে 4 থেকে 5 cm মোটা tube বানাও, আর জোড়াটা পুরো লম্বায় tape দিয়ে আটকাও।",
          "দুই হাতে দুই মাথা ধরে মোচড়াও। সে প্রায় নড়ে না।",
          "কাঁচি দিয়ে জোড়া বরাবর tape-টা কেটে দাও।",
          "আবার মোচড়াও।",
        ],
        after: ["একই কাগজ, কিন্তু এখন সে সহজেই মোচড়ায়, আর কাটা ধার দুটো একে অন্যের পাশে সরে যায়। Robot-এর frame-এর ঢাকনা হলো ওই tape।"],
        remember: "মোচড়ের বিরুদ্ধে চারদিক বন্ধ রাখো।",
      },
    ],
  },
  en: {
    title: "Torsion, shear, buckling",
    names: {
      half: "150 mm", whole: "300 mm", sheared: "cut through", magnified: "the twist is drawn larger than it is", closed: "a closed tube", slit: "with a slit: twists {n} times as easily", folds: "it folds", turned: "twisted by {n}°", open: "open on one side", lid: "closed on all four sides", taped: "taped", untaped: "tape cut open",
    },
    kit: { pasta: ["Some spaghetti", "straight and dry"], scale: ["A kitchen scale", "that shows 1 g"], paper: ["A sheet of paper", "tape and scissors"], rule: ["Ruler, coin, bit of dough", "and glasses for your eyes"] },
    learn: [
      {
        name: "Two posts",
        title: "How much does each carry when pressed?",
        lines: [
          `<a href="${STRESS}?en">Pulled</a>, a long strip and a short one carry the same weight. Now we press instead. Two thin printed posts, 3 mm thick, one half as long as the other. The weight on both grows.`,
        ],
        ask: "How many times as much does the short one carry?",
        options: ["The same", "Twice", "4 times"],
        right: 2,
        replies: [
          "No, the short one carries 4 times as much. The long one suddenly folds to the side at only 100 g, the short one at 410 g. This is a new way to break.",
          "No, even more: 4 times. The long one suddenly folds to the side at only 100 g, the short one at 410 g. This is a new way to break.",
          "Right. The long one suddenly folds to the side at only 100 g, the short one at 410 g. This is a new way to break.",
        ],
        remember: "Besides pulling and bending there are three more ways to give in: being cut, being twisted, and folding all at once.",
      },
      {
        name: "Shear",
        title: "A bolt, cut as if by scissors",
        lines: ["One M3 bolt joins two plates, and they are pulled apart sideways. The bolt is not pulled lengthwise. The two plates want to cut it through in its middle, just like scissors."],
        sliders: { newtons: "Pull" },
        formula: "stress = {newtons} N ÷ 5 mm² = {each} MPa",
        after: [
          "To be cut across like this is called <b>shear</b>. The sum is as before: the pull ÷ the area of the cut.",
          `The bolt of <a href="${STRESS}?en#learn-7">an earlier lesson</a> has a cut of 5 mm² and yields at 640 MPa. In shear steel bears about 0.6 of that: 0.6 × 640 × 5 = about 1900 N, the weight of 190 kg.`,
        ],
        remember: "Shear: a thing is cut across. It bears about 0.6 of what it bears when pulled.",
      },
      {
        name: "Cut in two places",
        title: "The same bolt holds twice as much",
        lines: [
          "With two plates it is enough to cut the bolt [one:in one place]. Now add a third plate below, joined to the upper one. The other plate then lies between the two, as between the teeth of a fork, and the bolt has to be cut [two:in two places].",
        ],
        sliders: { newtons: "Pull" },
        formula: "{each} MPa in each cut",
        after: [
          "The two cuts share the pull: 600 ÷ 2 ÷ 5 = 60 MPa. So the bolt now holds up to twice as much, about 3800 N.",
          "Two outer plates like these are called a <b>fork</b>. That is why the joint of a robot or the shaft of a wheel often sits in one.",
        ],
        remember: "In a fork a bolt has to be cut in two places, so it holds twice as much.",
      },
      {
        name: "Torsion",
        title: "Inside a shaft that is twisted",
        lines: [`A <b>shaft</b> is the round rod that takes a motor's turning to a wheel. This one is of steel, 100 mm long, 4 mm thick, and held by a wall. At its other end a motor gives it a <a href="${TORQUE}?en">torque</a>. Watch the straight lines on it:`],
        sliders: { torque: "Torque" },
        after: [
          "The lines wind round it. Each thin slice turns a little more than the one before, so they slip over each other a bit, like the plates at the bolt. That is shear again, called <b>torsion</b>.",
          "The middle hardly slips and the skin slips most, so there the stress is largest.",
          "A shaft that twists makes a robot late: the wheel follows the motor a little after.",
        ],
        remember: "Against a twist the skin does the work.",
      },
      {
        name: "A thicker shaft",
        title: "And if the shaft is twice as thick?",
        lines: ["The torque stays at 1 N·m, as from a small gear motor. Make the shaft 8 mm thick instead of 4:"],
        sliders: { thick: "Thickness, d" },
        sum: [["stress in its skin", "{skin} MPa"], ["over 100 mm it twists", "{twists}°"]],
        after: [
          "4 times the area, twice as far out: 2 × 2 × 2 = 8 times less stress, so it bears 8 times the torque.",
          "For the twist once more: the skin is twice as far out, so the same slip is half the turn. 8 × 2 = 16 times less. Three times as thick: 27 times the torque, 81 times less twist.",
        ],
        remember: "The torque it bears goes with d × d × d. The twist takes one d more.",
      },
      {
        name: "A tube with a slit",
        title: "One slit spoils it all",
        lines: [
          "The middle does no work, so a hollow tube is good here too. This one is 20 mm thick with a wall of 1 mm: [closed:closed]. Now cut a [slit:slit] all along it. There is almost as much material as before.",
          "With the slit it twists about 270 times as easily! In a closed tube the skin holds on to itself all the way round. With a slit the two edges slide along each other, and nothing holds them.",
          "The body of a robot is no different. You can twist an open U-shaped frame with your hands. Screw a lid on it, and it becomes a stiff box.",
        ],
        remember: "Against a twist, close it on all sides.",
        aside: ["Can I see that with paper?", "Yes, in the Build part, with a paper tube: once taped, and once with the tape cut open."],
      },
      {
        name: "Buckling",
        title: "Why does a post fold all at once?",
        lines: ["The post of 300 mm again. Make the weight larger bit by bit, and see what happens beyond 100 g:"],
        sliders: { push: "Weight" },
        after: [
          `No post is perfectly straight. It stands a little to the side, so there the weight has a <a href="${TORQUE}?en">torque</a> that wants to bend it more. The stiffness of the post wants to make it straight.`,
          "With a small weight the post wins. Beyond a limit the weight wins: a little bend makes the torque larger, so it bends more, so the torque grows again. In a moment it is all over. That is called <b>buckling</b>.",
        ],
        remember: "Buckling gives no warning. Straight up to the limit, then suddenly over.",
      },
      {
        name: "How much it carries",
        title: "How much will a post carry?",
        lines: [`That limit can be worked out from <a href="${BENDING}?en#learn-5">E and I</a>. A round post of PLA, with the length L and the thickness d:`],
        sliders: { long: "L", thick: "d" },
        sum: [["I = 3.14 × d⁴ ÷ 64", "{second} mm⁴"], ["E", "2300 MPa"], ["F = 9.87 × E × I ÷ L²", "{folds} N"], ["the weight of", "{weighs}"]],
        after: [
          "9.87 is pi × pi. Half as long carries 2 × 2 = 4 times as much, a third as long 3 × 3 = 9 times. There is no yield in it, so a stronger material does not help.",
        ],
        remember: "In buckling the length counts twice.",
        aside: ["And a flat post?", "Its I is w × h³ ÷ 12, from the lesson on bending, and h is its thin side. For it always folds the thin way: press a ruler and see."],
      },
      {
        name: "How to save it",
        title: "The same post, four times the weight",
        lines: [
          "You can save a post without making it thicker:",
          "[free:Both ends can turn], as until now: 100 g.<br>[fast:Both ends held fast]: 4 times.<br>[middle:Held in its middle]: 4 times, because each half is now a post of its own. That is why towers and cranes have so many struts, bars that go across.",
          "With one end quite free, like a flagpole, it carries only a quarter.",
          "Now ask five questions of any part: is it pulled, bent, cut, twisted, or thin and pressed? Whichever limit it reaches first is where it breaks.",
        ],
        remember: "Hold a thin post in its middle.",
        sources: [
          `The bolt: <a href="${BOLTS}">5.03 mm², class 8.8</a>, 640 MPa. The 0.6 in shear is a usual rule and not measured.`,
          `The formula of buckling and the factors for the ends: <a href="${EULER}">Euler</a>. E of PLA 2.3 GPa, from its <a href="${STRESS}?en#learn-8">data sheet</a>. Steel in a twist 79 GPa, a usual figure.`,
          `E of spaghetti 3.8 GPa, <a href="${PASTA}">measured</a> by others. This page computes all the rest.`,
        ],
      },
    ],
    practice: [
      {
        name: "A thicker shaft",
        ask: "A shaft of 4 mm bears up to 2 N·m. How many N·m does a shaft of 8 mm bear, of the same steel?",
        how: "4 times the area, and it works from twice as far away.",
        unit: "N·m",
        replies: {
          right: "Right. 2 × 2 × 2 = 8 times, so 16 N·m.",
          twice: "No, not only twice. The area is 4 times as large and works from twice as far away: 8 times.",
          times: "8 is how many times. Now multiply the 2 N·m by it.",
          stiff: "16 times is how much less it twists. The torque that it bears grows 8 times.",
          wrong: "No. Twice as thick bears 8 times the torque: 8 × 2 N·m.",
          empty: "Write a number.",
        },
      },
      {
        name: "A frame that twists",
        ask: "The frame of a robot is a U: it has a floor and two sides, and is open above. When one wheel goes over a bump, the whole frame twists. What do you do?",
        how: "You see it from its end. When you have answered, look what changes.",
        options: ["Take a stronger aluminium", "Put more bolts into the floor", "Close it above with a plate, screwed on"],
        right: 2,
        replies: [
          "No, strong means that it yields later, not that it twists less: every aluminium has nearly the same E. Close the open side, and all four sides hold each other.",
          "No, the floor is there already. What is missing is the fourth side. Close it, and all four sides hold each other.",
          "Right. Closed all round, the four sides hold each other, and the same metal twists many times less.",
        ],
      },
      {
        name: "Half a post",
        ask: "A thin post folds at 40 N. At how many N does the same post fold when it is half as long?",
        how: "The formula divides by L × L.",
        unit: "N",
        replies: {
          right: "Right. Half as long, 2 × 2 = 4 times: 160 N.",
          twice: "No, not twice. L counts twice, so 2 × 2 = 4 times.",
          bend: "No, 8 times is for bending, where the length counts three times. In buckling it counts twice: 4 times.",
          less: "No, a shorter post carries more, not less.",
          wrong: "No. Half as long is 4 times: 4 × 40 N.",
          empty: "Write a number.",
        },
      },
      {
        name: "A robot's legs",
        ask: "The long, thin aluminium legs of a robot fold to the side under its weight, and are straight again when the weight is gone. What saves them for the least extra weight?",
        how: "This is buckling. What is in its formula?",
        options: ["An aluminium twice as strong", "A bar that joins the legs in their middle", "Soft rubber at the ends of the legs"],
        right: 1,
        replies: [
          "No, there is no yield in the formula of buckling, only E, and that is nearly the same for every aluminium. Held in its middle, each leg is two of half the length, and carries 4 times as much.",
          "Right. Held in its middle, each leg is two posts of half the length, and carries 4 times as much. The bar does not have to push hard, so a light one is enough.",
          "No, a soft end turns even more easily, so it does not help. Held in its middle, each leg is two of half the length, and carries 4 times as much.",
        ],
      },
    ],
    build: [
      {
        name: "What you need",
        title: "Measure buckling with spaghetti",
        lines: [
          "Stand a piece of spaghetti on a scale and press it from above. The scale tells at how many grams it folds.",
          "Then you will say beforehand how much half of it carries. In the end you twist a tube of paper.",
        ],
        warning: "Pieces of spaghetti fly off when it breaks. Wear glasses, and keep your face away.",
      },
      {
        name: "25 cm",
        title: "At how many grams does it fold?",
        ticks: [
          "Break a straight piece of spaghetti to 25 cm. Put a small bit of dough on the scale, and set the scale to 0.",
          "Set one end of the spaghetti lightly into the dough so that it does not slip, and hold it upright.",
          "Lay a coin on its upper end, and press down very slowly with a finger.",
          "The number grows and then stops growing, and the spaghetti bows to the side. Set the slider to that number.",
        ],
        sliders: { first: "It folds at" },
        after: ["The slider begins at 32 g. That is what the formula gives for spaghetti 1.8 mm thick, with its E of 3800 MPa. Yours may be far from it: a little thicker, and d⁴ is much larger."],
      },
      {
        name: "Half of it",
        title: "Now 12.5 cm: say it first",
        lines: ["At 25 cm your spaghetti folded at {first} g. How much will half of it carry? Write your number down first.", "Then break it exactly in its middle, and press one piece in the same way. Within a third of your number is good."],
        ask: "At how many grams did it really fold?",
        unit: "g",
        replies: {
          right: "Right, near the sum. Half as long, four times the weight, and you measured it yourself!",
          twice: "That is only twice. Was the coin right above the end? Pressed from the side it folds sooner. Try again with another piece.",
          same: "That is almost as before. Is the piece really half as long, and did it stand upright? Try again with another piece.",
          wrong: "That is far from the sum. See whether you press straight down, and whether the spaghetti was bent before. Do it three times and take the middle one.",
          empty: "Write a number.",
        },
      },
      {
        name: "Hold its middle",
        title: "Make the long one carry four times as much",
        ticks: [
          "Stand up a new piece of 25 cm. Let somebody hold its middle between two rulers, one from each side, gently and without squeezing.",
          "Press slowly with the coin again, and watch the scale.",
        ],
        after: ["Now it carries about 4 times as much, like the piece of 12.5 cm, and folds in the shape of an S. The rulers take almost no force. They only keep the middle from moving."],
        remember: "It takes no strength to save a thin thing, only somebody who holds its middle.",
      },
      {
        name: "A paper tube",
        title: "One strip of tape makes a tube stiff",
        ticks: [
          "Roll the paper into a tube 4 to 5 cm thick, and tape the seam along its whole length.",
          "Hold both ends and twist it. It hardly gives.",
          "Cut the tape open along the seam with the scissors.",
          "Twist it again.",
        ],
        after: ["It is the same paper, but now it twists easily, and the two cut edges slide along each other. The lid on a robot's frame is that tape."],
        remember: "Against a twist, close it on all sides.",
      },
    ],
  },
};
