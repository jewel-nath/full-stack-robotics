// Every word of this lesson, in both languages. The two say the same: whoever changes one changes the other.
//
//   [door:A pin through it]  a word that can be pressed: it changes the picture
//   {swing}                  a number that the picture gives back
//
// `right` names the reply that is right. `aside` is folded: a question that some will ask, and its answer.

const FRICTION = "../friction/";
const TORQUE = "../torque/";
const WORK = "../energy-and-power/";
const MADE = "../safety-factor/";
const COUNTING = "https://www.cs.cmu.edu/~rapidproto/mechanisms/chpt4.html";
const FOUR = "https://www.cs.cmu.edu/~rapidproto/mechanisms/chpt5.html";
const SERVO = "https://towerpro.com.tw/product/mg90s-3/";
const ROBOTIQ = "https://robotiq.com/products/adaptive-grippers";
const JAW = "https://robotics-wiki.jewelnath.dev/wiki/guides/choose-a-gripper-for-a-desk-arm.html";
const THIRD = "https://robotics-wiki.jewelnath.dev/wiki/concepts/size-an-arm-joint.html";
const ARM = "https://robotics-wiki.jewelnath.dev/wiki/robots/so-101.html";

export const WORDS = {
  bn: {
    title: "Linkage আর gripper",
    names: {
      servo: "servo", finger: "আঙুল", held: "এটা ধরা", stiff: "নড়ে না", motors: "motor লাগে: {n}", crank: "crank", rocker: "rocker", floor: "মেঝে", swing: "{n}°", stops: "এখানেই আটকায়",
      tilt: "কাত {n}°", upright: "সোজা", hand: "হাত", cut: "কাটা", locked: "আটকে গেছে", stop: "stop", back: "উল্টো ঠেলে", beside: "rod টানে axis-এর {n} cm পাশে", stuck: "ঘোরে না", foot: "পা", thing: "জিনিস", cm: "{n} cm", mm: "{n} mm",
    },
    kit: {
      card: ["Cereal-এর খালি box", "কাঁচি, ruler, আঠা"],
      pins: ["8টা চ্যাপ্টা মাথার board pin", "বা split pin"],
      eraser: ["টুকরো করা eraser", "প্রতিটা pin-এর ডগায় একটা"],
      board: ["মোটা cardboard", "25 cm লম্বা, এটা মেঝে, আর দুটো বই"],
      box: ["25 cm উঁচু শক্ত box", "ভেতরে একটা ভারী বই"],
      scale: ["রান্নাঘরের scale", "পানির ব্যাগ, সুতা"],
    },
    learn: [
      {
        name: "Servo শুধু ঘোরে",
        title: "ঘোরা থেকে ধরা, কীভাবে?",
        lines: [
          `Robot-এর হাতের মাথায় যা দিয়ে সে জিনিস ধরে, তার নাম <b>gripper</b>। তার <a href="${TORQUE}?bn">servo</a> শুধু ঘুরতে পারে। অথচ নিচের আঙুলটা পাশে সরে, আর সারাক্ষণ সোজা থাকে। মাঝখানটা কাগজে ঢাকা।`,
          "এই lesson-এর পরে তুমি আগেই বলতে পারবে এমন যন্ত্র কীভাবে নড়বে, আর কত জোরে ধরবে।",
        ],
        ask: "কাগজের নিচে কী আছে?",
        options: ["লম্বা একটা হাত", "কয়েকটা strip আর pin", "আরেকটা motor"],
        right: 1,
        replies: [
          "না। একটা হাতে আঙুলটা হাতের সাথেই কাত হতো। দেখো: পাশাপাশি দুটো strip তাকে ধরে আছে। কেন সে সোজা থাকে, সেটা screen 7-এ।",
          "ঠিক। পাশাপাশি দুটো strip আঙুলটাকে ধরে আছে। কেন সে সোজা থাকে, সেটা screen 7-এ।",
          "না, একটা motor-ই যথেষ্ট। দেখো: পাশাপাশি দুটো strip আঙুলটাকে ধরে আছে। কেন সে সোজা থাকে, সেটা screen 7-এ।",
        ],
        remember: "কয়েকটা strip আর pin এক রকম নড়াকে আরেক রকম করে দিতে পারে।",
      },
      {
        name: "কতভাবে নড়ে",
        title: "এটা কতভাবে নড়তে পারে?",
        lines: [
          "Pin দিয়ে জোড়া strip-এর যন্ত্রকে বলে <b>linkage</b>। প্রতিটা strip একটা <b>link</b>, প্রতিটা pin একটা <b>joint</b>। এখানে সব কিছু table-এ চ্যাপ্টা হয়ে শুয়ে আছে, আমরা দেখছি ওপর থেকে।",
          "[card:একটা খোলা card] নড়ে 3 ভাবে: ডানে-বাঁয়ে, ওপরে-নিচে, আর ঘুরে।",
          "[door:একটা pin] তার 2টা কেড়ে নেয়। এখন সে শুধু ঘোরে, দরজার মতো। [scissors:কাঁচিও] তাই, যদি এক অর্ধেক ধরে রাখো। [lamp:দুটো হাত], যেমন table lamp-এ, নড়ে 2 ভাবে: প্রতিটা নিজে নিজে ঘোরে।",
        ],
        after: ["নড়ার এই প্রতিটা উপায়কে বলে একটা <b>degree of freedom</b>। ছবির নিচে তার হিসাব: প্রতিটা জিনিসের জন্য 3, প্রতিটা pin-এর জন্য 2 বাদ।"],
        remember: "Table-এ খোলা জিনিসের degree of freedom 3টা, একটা pin নিয়ে নেয় 2টা।",
      },
      {
        name: "গুনে দেখো",
        title: "বানানোর আগে গোনো",
        lines: [
          "যত strip নড়তে পারে, প্রতিটার জন্য 3। তারপর প্রতিটা pin-এর জন্য 2 বাদ। কাঠটা নড়ে না, তাই গোনায় নেই। এমন স্থির অংশকে আমরা বলবো মেঝে, সেটা যেখানেই থাকুক। ছবি একটা একটা করে গোনে, শেষে নিচের সংখ্যাটাই আসে: [three:2টা strip], [four:3টা strip], [five:4টা strip]।",
        ],
        formula: "3 × {parts} − 2 × {pins} = {ways}",
        after: ["<b>0</b>: শক্ত, নড়ে না। তাই crane-এ এত triangle থাকে।", "<b>1</b>: একটা motor-ই যথেষ্ট, বাকি সব তার পেছনে চলে।", "<b>2</b>: দুটো motor লাগে, নয়তো একটা অংশ নিজের মতো ঝুলতে থাকে। 3 হলে তিনটা, এভাবেই: প্রতিটার জন্য একটা।"],
        remember: "Degree of freedom = 3 × যত strip নড়ে − 2 × যত pin।",
        aside: ["এই গোনা কি সব সময় ঠিক?", "প্রায়। একটা pin তিনটা strip জুড়লে তাকে দুটো ধরো, কারণ সে দুটো strip-কে তৃতীয়টার সাথে আটকায়।", "আর কিছু linkage গোনায় 0 এলেও নড়ে। যেমন সমান লম্বা দুটো strip-এর পাশে ঠিক সমান আরেকটা। সে নতুন কিছু আটকায় না, বাকি দুটো যা করে তা-ই করে।"],
      },
      {
        name: "Robot-এর হাত",
        title: "একটা হাতে এত joint কেন?",
        lines: ["ওপর থেকে দেখা একটা হাত। প্রতিটা joint মানে আরেকটা strip আর আরেকটা pin, তাই 3 − 2 = 1টা উপায় বেশি। হাতটাকে box-এর কাছে যেতে হবে:"],
        sliders: { joints: "কয়টা joint" },
        after: [
          "<b>1</b>: ডগা শুধু একটা গোল দাগে ঘোরে। <b>2</b>: নাগালের ভেতরে সব জায়গায় যায়, কিন্তু সেখানে কোন দিকে মুখ করবে, তা তুমি ঠিক করতে পারো না। <b>3</b>: এবার সেটাও পারো।",
          `Table-এ একটা জিনিস নড়ে 3 ভাবে, আর প্রতিটা joint দেয় একটা করে, তাই 3টা লাগে। ঘরের ভেতরে 6 ভাবে: তিন দিকে সরে, তিন দিকে ঘোরে। <a href="${ARM}">SO-101</a> নামের robot arm-এ 5টা, একটা কম। তাই সে সব জিনিসের কাছে সব দিক থেকে যেতে পারে না।`,
        ],
        remember: "জিনিসটা যতভাবে নড়ে, ততগুলো joint: table-এ 3, ঘরে 6।",
      },
      {
        name: "চারটা bar",
        title: "ঘোরা হয়ে যায় দোলা",
        lines: ["তিনটা strip আর মেঝে, মোট চারটা bar, degree of freedom 1। Motor ছোটটাকে ঘোরায়, একই দিকে, পাকের পর পাক। এর নাম <b>crank</b>। ওপাশেরটা শুধু এদিক-ওদিক দোলে, তার নাম <b>rocker</b>। Crank-টা বদলাও:"],
        sliders: { crank: "Crank" },
        formula: "rocker দোলে {swing}°",
        after: ["Motor-কে কখনো উল্টো ঘুরতে হয় না, code-ও লাগে না। কতটা দুলবে, তা ঠিক করে শুধু bar-গুলোর দৈর্ঘ্য। গাড়ির কাচ মোছার wiper এভাবেই চলে।"],
        remember: "Crank পুরো ঘোরে, rocker দোলে। কতটা, তা বলে দেয় দৈর্ঘ্য।",
      },
      {
        name: "7 cm-এর crank",
        title: "Crank যদি 7 cm হয়?",
        lines: ["বাকি তিনটা bar আগের মতোই: 12 আর 8 cm, আর মেঝেতে দুই pin-এর মাঝে 10 cm। 3 আর 5 cm-এর crank পুরো ঘুরেছিল। এবার crank 7 cm।"],
        ask: "Motor এটাকে ঘোরালে কী হবে?",
        options: ["পুরো ঘুরবে, rocker আরো বেশি দুলবে", "মাঝপথে আটকে যাবে", "Rocker-ও পুরো ঘুরবে"],
        right: 1,
        replies: [
          "না, আটকে যায়। Crank সোজা rocker-এর pin-এর দিকে গেলে লাল দাগটা হতো 10 − 7 = 3 cm। কিন্তু ওই দুই pin-কে জোড়ে 12 আর 8 cm-এর bar দুটো, আর পুরো ভাঁজ করলেও মাঝে থাকে 12 − 8 = 4 cm। তাই crank তার আগেই থামে। ঘুরতে হলে 10 − 7 হতে হবে অন্তত 12 − 8। দুই পাশে 7 আর 8 যোগ করো: 10 + 8 হতে হবে অন্তত 12 + 7। এখানে 18, আর 19। 5 cm-এর crank-এ ছিল 18, আর 17।",
          "ঠিক। Crank সোজা rocker-এর pin-এর দিকে গেলে লাল দাগটা হতো 10 − 7 = 3 cm। কিন্তু ওই দুই pin-কে জোড়ে 12 আর 8 cm-এর bar দুটো, আর পুরো ভাঁজ করলেও মাঝে থাকে 12 − 8 = 4 cm। তাই crank তার আগেই থামে। ঘুরতে হলে 10 − 7 হতে হবে অন্তত 12 − 8। দুই পাশে 7 আর 8 যোগ করো: 10 + 8 হতে হবে অন্তত 12 + 7। এখানে 18, আর 19। 5 cm-এর crank-এ ছিল 18, আর 17।",
          "না, আটকে যায়। Crank সোজা rocker-এর pin-এর দিকে গেলে লাল দাগটা হতো 10 − 7 = 3 cm। কিন্তু ওই দুই pin-কে জোড়ে 12 আর 8 cm-এর bar দুটো, আর পুরো ভাঁজ করলেও মাঝে থাকে 12 − 8 = 4 cm। তাই crank তার আগেই থামে। ঘুরতে হলে 10 − 7 হতে হবে অন্তত 12 − 8। দুই পাশে 7 আর 8 যোগ করো: 10 + 8 হতে হবে অন্তত 12 + 7। এখানে 18, আর 19। 5 cm-এর crank-এ ছিল 18, আর 17।",
        ],
        remember: "সবচেয়ে ছোট + সবচেয়ে লম্বা বাকি দুটোর যোগফলের বেশি না হলে সবচেয়ে ছোটটা পুরো ঘোরে, বেশি হলে আটকায়।",
      },
      {
        name: "Parallelogram",
        title: "আঙুলটা সোজা থাকে কেন?",
        lines: [
          "এখানে মেঝে ওপরে, আর যে strip সেখান থেকে ঝোলে তাকে বলি হাত। আঙুল [one:একটা হাতে] বসালে হাতের সাথে সে-ও কাত হয়, আর জিনিসটাকে বাঁকা হয়ে ছোঁয়।",
          "[equal:সমান দুটো হাতে] আঙুল সোজা থাকে। দুই হাত সমান কাত হয়, তাই দুই মাথা একই দিকে একই দূর যায়। যা দুটো থেকেই ঝোলে, সে সাথে যায়, কিন্তু ঘোরে না। এমন চার bar, যার সামনাসামনি দুটো সমান, তার নাম <b>parallelogram</b>।",
          "[unequal:একটা হাত ছোট] হলেই আঙুল আবার কাত হয়।",
        ],
        after: ["একই কৌশলে table lamp-এর মাথা সমান থাকে, আর মাটি তোলার loader-এর বালতি উপচে পড়ে না।"],
        remember: "পাশাপাশি সমান দুটো হাত যা বয়, তা কাত হয় না।",
        aside: ["কাত হলে কতটা ক্ষতি?", `SO-101-এর gripper-এ আঙুল দোলে একটা হাতে। তার model থেকে <a href="${JAW}">হিসাব করলে</a> 10 mm ফাঁকে সে কাত 8°, 50 mm ফাঁকে 40°। এত কাত আঙুল মসৃণ গোল জিনিসকে ডগার দিকে ঠেলে বের করে দেয়।`, "কিন্তু ওটা সহজ আর হালকা, অনেক কাজে ওটাই যথেষ্ট।"],
      },
      {
        name: "কাঁচি",
        title: "গোড়ায় কাঁচি বেশি জোরে কাটে কেন?",
        lines: ["এক অর্ধেক ধরা। অন্যটাকে একটা হাত ঠেলে pin থেকে 8 cm দূরে, 10 N দিয়ে, 4 cm পথ। কাটো [tip:ডগায়, 8 cm-এ], [middle:মাঝে, 4 cm-এ], [near:গোড়ায়, 2 cm-এ]।"],
        sum: [["হাত", "10 N × 4 cm = 40 N·cm"], ["কাটা", "{newtons} N × {way} cm = 40 N·cm"]],
        after: [
          `হিসাবটা চেনা: এটা <a href="${WORK}?bn#learn-1">work</a>, force × পথ। যতটা work ঢোকে, ততটাই বেরোয় (friction বাদ দিলে)। তাই ছবির area দুটো সমান: উঁচু হলো force, চওড়া হলো পথ।`,
          "যা pin-এর কাছে, তা ছোট গোল দাগে ঘোরে। 2 cm হলো 8-এর চার ভাগের এক ভাগ, তাই পথও: 4 নয়, 1 cm। একই work-এর জন্য জোর হয় 4 গুণ। জোর বাড়ে, পথ কমে।",
        ],
        remember: "Linkage-এর যে জায়গা কম নড়ে, সেটা বেশি জোরে ঠেলে। Force × পথ একই থাকে।",
      },
      {
        name: "হাঁটু",
        title: "সবচেয়ে জোরালো: প্রায় সোজা",
        lines: ["সমান দুটো bar মিলে একটা হাঁটু। এক মাথা ধরা, অন্যটা একটা জিনিসকে ঠেলে। হাত ঠেলে হাঁটুতে, 10 N। সোজা করতে থাকো:"],
        sliders: { lean: "Bar কতটা কাত" },
        sum: [["Force", "10 N ÷ (2 × tan {lean}°) = {pushes} N"], ["পথ", "হাঁটু 1 mm গেলে মাথা {goes} mm"]],
        after: [
          `<a href="${FRICTION}?bn#learn-7">Tan</a> হলো উঁচু ÷ দূরে: 45°-তে 1, কিন্তু 5°-তে মাত্র 0.087। তাই যত সোজা, মাথাটা তত কম নড়ে, আর তত জোরে ঠেলে।`,
          "[lock:সোজা দাগ পার করে দাও], একটা stop পর্যন্ত। জিনিসটা উল্টো ঠেললে হাঁটু stop-এ আরো চেপে বসে, খোলে না। Locking pliers এভাবেই ধরে থাকে।",
        ],
        remember: "প্রায় সোজা হাঁটু অনেক জোরে ঠেলে, কিন্তু নড়ে সামান্য।",
        aside: ["2 × tan কোথা থেকে এলো?", "হাঁটু 1 mm নামলে প্রতিটা bar তার মাথা সামনে ঠেলে tan mm: 45°-তে 1 mm, কিন্তু 5°-তে 0.087 mm। দুটো bar, তাই তার 2 গুণ।", "আর force × পথ দুই পাশে সমান: 10 N × 1 mm = force × 2 × tan mm।"],
      },
      {
        name: "Dead point",
        title: "যেখানে ঠেলে লাভ নেই",
        lines: [
          "পা দিয়ে চালানো একটা sewing machine। পায়ের নিচের পাতটা দোলে, সে-ই এখানে rocker। একটা লম্বা bar, <b>rod</b>, তাকে জোড়ে চাকার crank-এর সাথে। তাই এবার rocker চালায় crank-কে।",
          `[dead:ঠিক এখানে] crank আর rod এক দাগে। পা যত জোরেই চাপুক, rod টানে সোজা চাকার মাঝের pin বরাবর, তার axis। <a href="${TORQUE}?bn">Distance 0, তাই torque 0</a>, চাকা ঘোরে না। এই জায়গার নাম <b>dead point</b>।`,
          "[run:হাতে চাকাটা একটু ঘুরিয়ে দাও]। এরপর ভারী চাকা প্রতি পাকে নিজেই জায়গাটা পার হয়ে যায়।",
        ],
        after: ["আগের screen-এর হাঁটুও প্রায় এক দাগে ছিল। জিনিসটা উল্টো ঠেলেছিল সেই দাগ বরাবর, তাই খুলতে পারেনি। সেখানে dead point ধরে রাখে, কাজে লাগে। এখানে সেটা ঝামেলা।"],
        remember: "দুটো bar এক দাগে এলে, সেই দাগ বরাবর ঠেলে কিছু নাড়ানো যায় না।",
      },
      {
        name: "Gripper",
        title: "আঙুল কত জোরে ঠেলে?",
        lines: [
          `ছোট servo MG90S-এর <a href="${MADE}?bn">stall torque</a> 1.8 kg·cm, মানে 0.18 N·m, কিন্তু শুধু এক মুহূর্তের জন্য। অনেকক্ষণের জন্য ধরো তিন ভাগের এক ভাগ: 0.06 N·m। 1 m-এ 1000 mm, তাই সেটা 60 N·mm।`,
          "Servo ঘোরায় বাঁ দিকের হাতটা, 40 mm লম্বা, আর তাতে ডান আঙুল নড়ে। অন্যটা স্থির, ততটাই জোরে উল্টো ঠেলে। জিনিসটা মোটা করো:",
        ],
        sliders: { open: "জিনিসটা" },
        sum: [["হাত সোজা থাকলে", "60 N·mm ÷ 40 mm = 1.5 N"], ["এখানে", "{finger} N"]],
        after: ["হাত যত কাত, আঙুল পাশে তত কম সরে, তাই তত জোরে ঠেলে।"],
        remember: "আঙুলের force = torque ÷ হাত, আর হাত কাত হলে আরো বেশি।",
        aside: ["ঠিক কত বেশি?", "Force = torque ÷ (হাত × cos কাত)। জিনিসটা 35 mm হলে sin কাত = 35 ÷ 40, তাই হাত 61° কাত: 60 ÷ (40 × cos 61°) = 3.1 N। 5 mm-এ কাত এত কম যে সেটা 1.5 N-ই থাকে।", "আঙুল জিনিসটাকে ওপরে ছোঁয় নাকি নিচে, তাতে কিছু বদলায় না। কেন, সেটা Build-এর শেষে নিজেই দেখবে।"],
      },
      {
        name: "কতটা তুলে রাখে",
        title: "আর কতটা তুলে রাখতে পারে?",
        lines: [`আঙুল শুধু পাশ থেকে চাপে, জিনিসটাকে তুলে রাখে <a href="${FRICTION}?bn#learn-10">friction</a>, দুই আঙুলেই। নরম pad-এর µ 0.6:`],
        sliders: { open: "জিনিসটা" },
        sum: [["বড়জোর", "2 × 0.6 × {finger} N = {holds} N"], ["ধরো অর্ধেক", "{half} N, প্রায় {grams} g"]],
        after: [
          "অর্ধেক কেন? µ আরো কম হতে পারে, আর হাত নড়লে জিনিসটা ঝাঁকি খায়।",
          `এখন তুমি জানো কাগজের নিচে কী ছিল, আর কত জোরে সে ধরে। কারখানার একটা, <a href="${ROBOTIQ}">Robotiq 2F-85</a>, খোলে 85 mm আর চাপে 20 থেকে 235 N, বলেন তার maker।`,
        ],
        remember: "হিসাবে যতটা ধরে, তার অর্ধেকের বেশি তুলতে দিও না।",
        sources: [
          `Table-এ 3টা উপায়, একটা pin নেয় 2টা: <a href="${COUNTING}">Carnegie Mellon, Introduction to Mechanisms, chapter 4</a>। Crank কখন পুরো ঘোরে, dead point আর parallelogram: <a href="${FOUR}">chapter 5</a>।`,
          `MG90S-এর stall torque, 4.8 V-এ: <a href="${SERVO}">TowerPro</a>। Rated torque লেখা না থাকলে stall-এর তিন ভাগের এক ভাগ: <a href="${THIRD}">Robotics Wiki</a>।`,
          `µ 0.6 ধরে নেওয়া, <a href="${JAW}">wiki-র মতোই</a>। SO-101-এর joint-এর সংখ্যা: <a href="${ARM}">wiki</a>।`,
          "Strip আর হাতের দৈর্ঘ্য, কাঁচি আর sewing machine-এর মাপ ধরে নেওয়া। Degree, force আর পথ হিসাব করা, friction বাদ দিয়ে। কোনোটা মাপা নয়।",
        ],
      },
    ],
    practice: [
      {
        name: "গোনো",
        ask: "এই linkage-এর degree of freedom কয়টা?",
        how: "Strip-গুলো teal, pin হলুদ। কাঠ নড়ে না, কিন্তু কাঠের pin-গুলোও গুনতে হয়। তিনটা pin থাকলেও একটা strip একটাই।",
        unit: "টা",
        replies: {
          right: "ঠিক। 5টা strip, 7টা pin: 3 × 5 − 2 × 7 = 1। তাই একটা motor-ই সব নাড়ায়। দেখো।",
          floor: "না। তুমি কাঠটাকেও গুনেছ। কাঠ নড়ে না, তাই strip 5টা।",
          loose: "না, 15 হতো strip-গুলো খোলা থাকলে। প্রতিটা pin-এর জন্য 2 বাদ দাও।",
          wrong: "না। আবার গোনো: নড়তে পারে এমন strip 5টা, pin 7টা।",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "পুরো ঘুরবে?",
        ask: "Crank 5 cm, মাঝের bar 14, rocker 9, মেঝে 11। Crank কি পুরো ঘুরবে?",
        how: "সবচেয়ে ছোট কোনটা, সবচেয়ে লম্বা কোনটা?",
        options: ["হ্যাঁ, পুরো ঘুরবে", "না, মাঝপথে আটকাবে"],
        right: 0,
        replies: [
          "ঠিক। 5 + 14 = 19, আর 9 + 11 = 20। 19 তার বেশি নয়। দুটো ঠিক সমান হলে সাবধান: তখন প্রতি পাকে একবার সব bar এক দাগে আসে, আর rocker ভুল দিকে যেতে পারে।",
          "না, ঘোরে। 5 + 14 = 19, আর 9 + 11 = 20। সবচেয়ে ছোট আর সবচেয়ে লম্বা মিলে বাকি দুটোর বেশি নয়।",
        ],
      },
      {
        name: "আঙুলের জোর",
        ask: "একটা servo অনেকক্ষণ ধরতে পারে 0.12 N·m। তার হাত 30 mm লম্বা, আর এখন সোজা নিচে ঝুলছে। আঙুল কত N দিয়ে ঠেলে?",
        how: "আগে torque-টা N·mm-এ আনো।",
        unit: "N",
        replies: {
          right: "ঠিক। 0.12 N·m হলো 120 N·mm, আর 120 ÷ 30 = 4 N। হাত কাত থাকলে আরো বেশি হতো।",
          unit: "সংখ্যাটা ঠিক, unit নয়। 0.12 N·m-কে আগে 1000 দিয়ে গুণ করো, কারণ হাতটা mm-এ।",
          times: "না, তুমি গুণ করেছ। Torque হলো force × হাত, তাই force পেতে ভাগ করো।",
          wrong: "না। 0.12 N·m হলো 120 N·mm। সেটাকে 30 mm দিয়ে ভাগ করো।",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "চালু হয় না",
        ask: "পা দিয়ে চালানো sewing machine-টা থেমে আছে। তুমি পাত চাপো, কিন্তু চাকা নড়ে না। কী করবে?",
        how: "ছবিতে crank আর rod কীভাবে আছে?",
        options: ["আরো জোরে চাপি", "চাকাটা হাতে একটু ঘুরিয়ে দিই", "আরো লম্বা একটা পাত লাগাই"],
        right: 1,
        replies: [
          "না। Crank আর rod এক দাগে, dead point-এ। যত জোরেই চাপো, rod টানে সোজা axis বরাবর, তাই torque 0-ই থাকে।",
          "ঠিক। ওটা ছিল dead point। একটু ঘোরালেই rod axis-এর পাশ দিয়ে টানে, torque আসে, আর ভারী চাকা বাকিটা পার করে।",
          "না। তাতে rod-এ টান বাড়ে, কিন্তু সেই টান তখনো সোজা axis বরাবর। আরো জোরে 0 দূরে, torque 0-ই।",
        ],
      },
    ],
    build: [
      {
        name: "যা লাগবে",
        title: "Card-এর strip দিয়ে linkage",
        warning: "Board pin-এর ডগা হাতে আর পায়ে ঢোকে। প্রতিটা ডগায় সাথে সাথে eraser-এর টুকরো বসাও, ওপরে তাকানো কোনো ডগা খোলা রেখো না।",
        lines: ["আগে চারটা bar বানাবে, আর বলবে crank ঘুরবে কিনা। তারপর একটা gripper-এর আঙুল, আর scale-এ দেখবে সে কত জোরে ঠেলে।", "শুরু করো আগের দিন: cereal-এর card দুই পরত করে আঠা দিয়ে জোড়ো, আর একটা বইয়ের নিচে শুকাতে দাও। ভেজা card বেঁকে যায়।"],
      },
      {
        name: "চারটা bar",
        title: "চারটা bar, আর একটা আন্দাজ",
        warning: "Pin বসানোর সাথে সাথে ডগায় eraser।",
        ticks: [
          "2 cm চওড়া চারটা strip কাটো। দুই মাথায় গর্ত, মাঝে 4, 8, 12 আর 12 cm। গর্তের পরে আরো 1 cm রাখো। গর্ত করো pin দিয়ে, নিচে eraser রেখে।",
          "মোটা cardboard-এ এক দাগে তিনটা ফোঁটা দাও: 0, 7 আর 10 cm-এ। দুটো বইয়ের ওপর রাখো, যেন নিচে pin-এর জায়গা থাকে।",
          "4 cm-এরটা 0-তে, 8 cm-এরটা 10-এ আটকাও। Pin ওপর থেকে, eraser cardboard-এর নিচে।",
          "একটা 12 cm-এর strip ওপরে রেখে দুটোর খোলা মাথা জোড়ো। এই দুটো pin নিচ থেকে, eraser ওপরে।",
        ],
        ask: "ঘোরানোর আগে বলো: 4 cm-এর crank কী করবে?",
        options: ["পুরো ঘুরবে", "মাঝপথে আটকাবে"],
        right: 0,
        replies: [
          "ঠিক। 4 + 12 = 16, আর 8 + 10 = 18। এবার আস্তে ঘুরিয়ে দেখো। কোথাও ঘষা খেলে pin একটু ঢিলা করো।",
          "না। 4 + 12 = 16, আর 8 + 10 = 18, তাই পুরো ঘোরে। আস্তে ঘুরিয়ে দেখো। কোথাও ঘষা খেলে pin একটু ঢিলা করো।",
        ],
      },
      {
        name: "একটা pin সরাও",
        title: "শুধু একটা pin সরাও",
        warning: "Pin খুললে eraser আবার ডগায় বসাও।",
        ticks: ["8 cm-এর strip-এর pin-টা 10-এর ফোঁটা থেকে খুলে 7-এর ফোঁটায় বসাও। আর কিছু বদলাবে না।"],
        ask: "এবার crank কী করবে?",
        options: ["পুরো ঘুরবে", "মাঝপথে আটকাবে"],
        right: 1,
        replies: [
          "না। এখন 4 + 12 = 16, কিন্তু 7 + 8 = 15। ঘুরিয়ে দেখো কোথায় আটকায়: লম্বা strip আর rocker সেখানে এক দাগে।",
          "ঠিক। এখন 4 + 12 = 16, কিন্তু 7 + 8 = 15। ঘুরিয়ে দেখো কোথায় আটকায়: লম্বা strip আর rocker সেখানে এক দাগে।",
        ],
        remember: "একটা pin 3 cm সরালেই যন্ত্রটা অন্য রকম হয়ে যায়।",
      },
      {
        name: "Scale-এ আঙুল",
        title: "আঙুলটা scale-এ দাঁড় করাও",
        warning: "Box-এর pin-গুলোর ডগা ভেতরে থাকে। সেখানেও eraser বসাও।",
        ticks: [
          "আগের linkage খুলে ফেলো। আঙুলের জন্য 15 cm-এর নতুন strip কাটো: ওপরের মাথা থেকে 1 cm নিচে একটা গর্ত, তার 8 cm নিচে আরেকটা। দুই গর্তের ঠিক মাঝখানে আড়াআড়ি আঠা দাও 14 cm-এর আরেকটা strip, যেন এক পাশে 12 cm বেরিয়ে থাকে। শুকাতে দাও।",
          "Box-এর পেছনটা খোলা রাখো, যেন হাত ঢোকে, আর বইটা ভেতরে রাখো। 12 cm-এর strip দুটো তার গায়ে আটকাও, এরা দুই হাত: নিচেরটা scale-এর পাতের চেয়ে 6 cm উঁচুতে, অন্যটা তার 8 cm ওপরে। আঙুলটা জোড়ো তাদের মাথায়।",
          "আঙুলের নিচের মাথা scale-এ দাঁড় করাও। দুই হাত সমান থাকবে, 1 cm উঁচু-নিচু হলে ক্ষতি নেই। Tare চাপো, তাহলে scale 0 দেখাবে।",
        ],
        after: ["দেখো: আঙুলটা একটু তুলে ছেড়ে দিলে সে সোজা থেকেই নামে।"],
      },
      {
        name: "হাতের মাঝখানে",
        title: "ব্যাগটা হাতের মাঝখানে",
        ticks: ["ব্যাগে 100 ml পানি ঢেলে শক্ত করে বাঁধো। মেপে slider-এ বসাও। তারপর সুতা দিয়ে নিচের হাতের ঠিক মাঝখানে ঝোলাও।"],
        sliders: { bag: "ব্যাগ" },
        after: ["Scale পড়ার আগে লিখে রাখো কত দেখাবে। ভাবো: আঙুল 2 mm নামলে হাতের মাঝখান নামতো তার কত ভাগ? ব্যাগের force-এরও ততটুকুই পৌঁছায় আঙুলে।"],
        ask: "Scale কত দেখালো?",
        unit: "g",
        replies: {
          right: "ঠিক, প্রায় অর্ধেক! হাতের মাঝখান নামে আঙুলের অর্ধেক পথ, তাই আঙুলে আসে অর্ধেক force। বাকিটা বয় box-এর pin।",
          whole: "এটা প্রায় পুরো ব্যাগটাই। সেটা কি হাতের মাঝখানে, নাকি আঙুলের কাছে?",
          less: "হিসাবের চেয়ে অনেক কম। ব্যাগ কি কোথাও ঠেকে আছে, নাকি pin বেশি আঁটসাঁট? একটু নেড়ে আবার পড়ো।",
          wrong: "ব্যাগের চেয়েও বেশি? Tare চেপেছিলে? আবার চেষ্টা করো।",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "কোথায় ঝোলাবে",
        title: "ব্যাগটা আঙুলে, কাছে আর দূরে",
        lines: ["এবার ব্যাগের {bag} g ঝুলবে আঙুলেই।"],
        ticks: ["ব্যাগটা আঙুলের আড়াআড়ি strip-এ ঝোলাও, আঙুল থেকে 2 cm দূরে। Scale দেখাবে প্রায় পুরোটা।"],
        ask: "10 cm দূরে ঝোলালে scale কত দেখাবে?",
        options: ["বেশি, lever-এর মতো", "কম", "ঠিক ততটাই"],
        right: 2,
        replies: [
          "না, ঠিক ততটাই! ঝুলিয়ে দেখো। আঙুল কাত হতে পারে না, শুধু ওপর-নিচ করে। তাই ব্যাগ যেখানেই থাকুক, আঙুলের সমান পথই নামে। Force × পথ একই থাকে, তাই সমান পথে সমান force। কাত হতে দেয় না দুই হাত: একটা টানে, একটা ঠেলে। দোকানের পুরোনো দাঁড়িপাল্লা, যার থালা ওপরে, এভাবেই চলে।",
          "না, ঠিক ততটাই! ঝুলিয়ে দেখো। আঙুল কাত হতে পারে না, শুধু ওপর-নিচ করে। তাই ব্যাগ যেখানেই থাকুক, আঙুলের সমান পথই নামে। Force × পথ একই থাকে, তাই সমান পথে সমান force। কাত হতে দেয় না দুই হাত: একটা টানে, একটা ঠেলে। দোকানের পুরোনো দাঁড়িপাল্লা, যার থালা ওপরে, এভাবেই চলে।",
          "ঠিক! ঝুলিয়ে দেখো। আঙুল কাত হতে পারে না, শুধু ওপর-নিচ করে। তাই ব্যাগ যেখানেই থাকুক, আঙুলের সমান পথই নামে। Force × পথ একই থাকে, তাই সমান পথে সমান force। কাত হতে দেয় না দুই হাত: একটা টানে, একটা ঠেলে। দোকানের পুরোনো দাঁড়িপাল্লা, যার থালা ওপরে, এভাবেই চলে।",
        ],
        remember: "Parallelogram-এ জিনিসটা আঙুলের কোথায়, তাতে force বদলায় না।",
        sources: [
          "Scale-এ কত আসার কথা, সেটা চারটা pin-এর force থেকে হিসাব করা, friction বাদ দিয়ে। কেউ এখনো বানিয়ে মাপেনি। Card বাঁকে আর pin ঘষা খায়, তাই অনেকটা এদিক-ওদিক হলেও ঠিক ধরা হয়।",
          "হাত 5° কাত হলে, মানে মাথায় 1 cm, scale বদলায় বড়জোর 100 ভাগের 5 ভাগ। আঙুলের পা পাতে আটকে থাকলেও।",
        ],
      },
    ],
  },

  en: {
    title: "Linkage and gripper",
    names: {
      servo: "servo", finger: "finger", held: "held still", stiff: "it is stiff", motors: "motors it takes: {n}", crank: "crank", rocker: "rocker", floor: "floor", swing: "{n}°", stops: "here it stops",
      tilt: "tilted {n}°", upright: "upright", hand: "hand", cut: "cut", locked: "locked", stop: "stop", back: "it pushes back", beside: "the rod pulls {n} cm beside the axis", stuck: "it does not turn", foot: "foot", thing: "thing", cm: "{n} cm", mm: "{n} mm",
    },
    kit: {
      card: ["An empty cereal box", "scissors, ruler, glue"],
      pins: ["8 drawing pins, flat heads", "or split pins"],
      eraser: ["An eraser, cut into bits", "one for the point of each pin"],
      board: ["A piece of thick cardboard", "25 cm long, the floor, and two books"],
      box: ["A stiff box, 25 cm high", "with a heavy book in it"],
      scale: ["A kitchen scale", "a bag for water, thread"],
    },
    learn: [
      {
        name: "A servo only turns",
        title: "How does turning become gripping?",
        lines: [
          `At the end of its arm a robot has a <b>gripper</b> to hold things. Its <a href="${TORQUE}?en">servo</a> can only turn. Yet the finger below moves to the side and stays upright. A paper covers what lies between.`,
          "After this lesson you can foretell how such a machine moves, and how hard it grips.",
        ],
        ask: "What is under the paper?",
        options: ["One long arm", "Strips and pins", "A second motor"],
        right: 1,
        replies: [
          "No. On one arm the finger would tilt with it. Look: two strips side by side hold it. Why it stays upright comes on screen 7.",
          "Right. Two strips side by side hold the finger. Why it stays upright comes on screen 7.",
          "No, one motor is enough. Look: two strips side by side hold the finger. Why it stays upright comes on screen 7.",
        ],
        remember: "a few strips and pins can turn one motion into another.",
      },
      {
        name: "Ways to move",
        title: "In how many ways can it move?",
        lines: [
          "A machine of strips and pins is called a <b>linkage</b>. Each strip is a <b>link</b>, each pin is a <b>joint</b>. Everything here lies flat on a table, and we look from above.",
          "[card:A loose card] can move in 3 ways: left and right, up and down, and it can turn.",
          "[door:A pin] takes 2 of them away. Now it can only turn, like a door. So can [scissors:scissors], if you hold one half still. [lamp:Two arms], as on a desk lamp, have 2 ways: each one turns by itself.",
        ],
        after: ["Each of these ways to move is called a <b>degree of freedom</b>. Below the picture they are counted: 3 for each thing, 2 less for each pin."],
        remember: "a loose thing on a table has 3 degrees of freedom, and a pin takes 2.",
      },
      {
        name: "Count",
        title: "Count before you build",
        lines: [
          "Count 3 for each strip that can move. Then take away 2 for each pin. The wood does not move, so it does not count. We call such a part the floor, wherever it is. The picture counts one after the other, and ends at the same number as below: [three:2 strips], [four:3 strips], [five:4 strips].",
        ],
        formula: "3 × {parts} − 2 × {pins} = {ways}",
        after: ["<b>0</b>: it is stiff. That is why cranes are full of triangles.", "<b>1</b>: one motor is enough, and all the rest follows it.", "<b>2</b>: it takes two motors, or a part of it dangles as it likes. 3 takes three, and so on: one for each."],
        remember: "degrees of freedom = 3 × moving strips − 2 × pins.",
        aside: ["Is this count always right?", "Nearly. A pin that joins three strips counts as two, for it holds two of them to the third.", "And some linkages move although the count says 0: put a third strip beside two equal ones, just as long. It holds back nothing new, for it only does what the other two do."],
      },
      {
        name: "A robot's arm",
        title: "Why does an arm have so many joints?",
        lines: ["An arm from above. Each joint is one more strip and one more pin: 3 − 2 = 1 more way to move. Get it to the box:"],
        sliders: { joints: "Joints" },
        after: [
          "<b>1</b>: the tip only goes round in a circle. <b>2</b>: it gets to every place within reach, but you cannot choose which way it points there. <b>3</b>: now you can choose that too.",
          `A thing on a table moves in 3 ways, and each joint gives one, so it takes 3. In a room it is 6: three directions to move in, three to turn. The robot arm <a href="${ARM}">SO-101</a> has 5, one too few. So it cannot get to every thing from every side.`,
        ],
        remember: "as many joints as the thing has ways to move: 3 on a table, 6 in a room.",
      },
      {
        name: "Four bars",
        title: "Turning becomes swinging",
        lines: ["Three strips and the floor: four bars, and 1 degree of freedom. The motor turns the short one, always the same way, round and round. It is called the <b>crank</b>. The one on the other side only swings to and fro, and is called the <b>rocker</b>. Change the crank:"],
        sliders: { crank: "Crank" },
        formula: "the rocker swings by {swing}°",
        after: ["The motor never has to turn back, and it takes no code. Only the lengths of the bars say how far it swings. The wipers of a car work like this."],
        remember: "a crank goes round, a rocker swings, and the lengths say how far.",
      },
      {
        name: "A crank of 7 cm",
        title: "And if the crank is 7 cm long?",
        lines: ["The other three bars are as before: 12 and 8 cm, and 10 cm between the two pins in the floor. A crank of 3 or 5 cm went right round. Now it is 7 cm long."],
        ask: "What happens when the motor turns it?",
        options: ["It goes right round, and the rocker swings further", "It stops on the way", "The rocker goes right round too"],
        right: 1,
        replies: [
          "No, it stops. If the crank pointed straight at the rocker's pin, the red line would be 10 − 7 = 3 cm long. But the bars of 12 and 8 cm join the same two pins, and even folded together they keep them 12 − 8 = 4 cm apart. So the crank stops before that. To get past, 10 − 7 has to be at least 12 − 8. Add 7 and 8 on both sides: 10 + 8 has to be at least 12 + 7. Here that is 18 against 19. With a crank of 5 cm it was 18 against 17.",
          "Right. If the crank pointed straight at the rocker's pin, the red line would be 10 − 7 = 3 cm long. But the bars of 12 and 8 cm join the same two pins, and even folded together they keep them 12 − 8 = 4 cm apart. So the crank stops before that. To get past, 10 − 7 has to be at least 12 − 8. Add 7 and 8 on both sides: 10 + 8 has to be at least 12 + 7. Here that is 18 against 19. With a crank of 5 cm it was 18 against 17.",
          "No, it stops. If the crank pointed straight at the rocker's pin, the red line would be 10 − 7 = 3 cm long. But the bars of 12 and 8 cm join the same two pins, and even folded together they keep them 12 − 8 = 4 cm apart. So the crank stops before that. To get past, 10 − 7 has to be at least 12 − 8. Add 7 and 8 on both sides: 10 + 8 has to be at least 12 + 7. Here that is 18 against 19. With a crank of 5 cm it was 18 against 17.",
        ],
        remember: "if shortest + longest is not more than the other two together, the shortest goes right round. If it is more, it stops.",
      },
      {
        name: "Parallelogram",
        title: "Why does the finger stay upright?",
        lines: [
          "Here the floor is on top, and a strip that hangs from it is an arm. On [one:one arm] the finger leans with it, and meets a thing at a slant.",
          "On [equal:two equal arms] it stays upright. Both arms lean equally, so both their ends go equally far the same way. What hangs from both goes along, but does not turn. Four bars like this, with opposite ones equally long, are a <b>parallelogram</b>.",
          "If [unequal:one arm is shorter], the finger tilts again.",
        ],
        after: ["The same trick keeps the head of a desk lamp level, and the bucket of a loader too, so that it does not spill its earth."],
        remember: "what two equal arms side by side carry does not tilt.",
        aside: ["How bad is a tilt?", `In the SO-101's gripper the finger swings on one arm. <a href="${JAW}">Computed from its model</a>, it tilts by 8° round a thing of 10 mm, and by 40° round one of 50 mm. So slanted, it pushes a smooth round thing out towards its tip.`, "But it is simple and light, and for many things it will do."],
      },
      {
        name: "Scissors",
        title: "Why cut close to the pin?",
        lines: ["One half is held still. A hand pushes the other one 8 cm from the pin, with 10 N, over a way of 4 cm. Cut [tip:at the tip, at 8 cm], [middle:in the middle, at 4 cm] or [near:near the pin, at 2 cm]."],
        sum: [["Hand", "10 N × 4 cm = 40 N·cm"], ["Cut", "{newtons} N × {way} cm = 40 N·cm"]],
        after: [
          `This is <a href="${WORK}?en#learn-1">work</a>, force × way, the area in the picture. What goes in comes out again (friction left aside).`,
          "What is nearer to the pin goes round a smaller circle. 2 cm are a quarter of 8, so the way is a quarter too: 1 cm, not 4. So 4 times the force. What one gains in force, one loses in way.",
        ],
        remember: "where a linkage moves less, it pushes harder. Force × way stays the same.",
      },
      {
        name: "The knee",
        title: "Strongest when nearly straight",
        lines: ["Two equal bars make a knee. One end is held, the other pushes a thing. A hand pushes with 10 N. Make it straighter:"],
        sliders: { lean: "Slant of the bars" },
        sum: [["Force", "10 N ÷ (2 × tan {lean}°) = {pushes} N"], ["Way", "knee goes 1 mm, end {goes} mm"]],
        after: [
          `<a href="${FRICTION}?en#learn-7">Tan</a> is height ÷ distance along: 1 at 45°, only 0.087 at 5°. The straighter, the less the end moves, so the harder it pushes.`,
          "[lock:Push it past the straight line], onto a stop, and it locks: what pushes back only presses it onto the stop. Locking pliers do this.",
        ],
        remember: "a knee that is nearly straight pushes hard, but hardly moves.",
        aside: ["Where does 2 × tan come from?", "When the knee goes down 1 mm, each bar pushes its end forward by tan mm: 1 mm at 45°, but 0.087 mm at 5°. There are two bars, so twice that.", "And force × way is the same on both sides: 10 N × 1 mm = force × 2 × tan mm."],
      },
      {
        name: "The dead point",
        title: "Where pushing is no use",
        lines: [
          "A sewing machine that is driven by foot. The plate under the foot swings, so it is the rocker. A long bar, the <b>rod</b>, joins it to the crank of the wheel. So this time the rocker drives the crank.",
          `[dead:Right here] crank and rod lie in one line. However hard the foot presses, the rod pulls straight at the pin in the middle of the wheel, its axis. <a href="${TORQUE}?en">No distance, so no torque</a>, and the wheel does not turn. This is called a <b>dead point</b>.`,
          "[run:Turn the wheel a little by hand]. From then on the heavy wheel gets itself past that place in each turn.",
        ],
        after: ["The knee's bars lay almost in one line too. The thing pushed back along that line, so it could not open them. There a dead point helps to hold on. Here it is a nuisance."],
        remember: "where two bars lie in one line, a push along that line moves nothing.",
      },
      {
        name: "The gripper",
        title: "How hard does the finger push?",
        lines: [
          `The small servo MG90S has a <a href="${MADE}?en">stall torque</a> of 1.8 kg·cm, so 0.18 N·m, but only for a moment. For long, count on a third: 0.06 N·m. 1 m is 1000 mm, so that is 60 N·mm.`,
          "The servo turns the left arm (40 mm), so the right finger moves. The other one is fixed and pushes back as hard.",
        ],
        sliders: { open: "The thing" },
        sum: [["With the arm upright", "60 N·mm ÷ 40 mm = 1.5 N"], ["Here", "{finger} N"]],
        after: ["The more the arms lean, the less the finger moves to the side, so it pushes harder."],
        remember: "finger force = torque ÷ arm, and more if it leans.",
        aside: ["How much more?", "Force = torque ÷ (arm × cos of its lean). With a thing of 35 mm, sin of the lean is 35 ÷ 40, so it is 61°: 60 ÷ (40 × cos 61°) = 3.1 N. With 5 mm the arm leans so little that it is still 1.5 N.", "Whether the finger touches the thing further up or down makes no difference. At the end of Build you see why."],
      },
      {
        name: "How much it holds",
        title: "And how much can it hold up?",
        lines: [`The fingers press from the sides, and <a href="${FRICTION}?en#learn-10">friction</a> at both holds the thing up. With soft pads µ is 0.6:`],
        sliders: { open: "The thing" },
        sum: [["At most", "2 × 0.6 × {finger} N = {holds} N"], ["Plan with half", "{half} N, so about {grams} g"]],
        after: [
          "Why half? µ may be lower, and a moving arm shakes the thing.",
          `Now you know what was under the paper, and how hard it grips. One for factories, the <a href="${ROBOTIQ}">Robotiq 2F-85</a>, opens 85 mm and presses with 20 to 235 N, says its maker.`,
        ],
        remember: "let a gripper lift no more than half of what the sum says.",
        sources: [
          `3 ways on a table, and a pin takes 2: <a href="${COUNTING}">Carnegie Mellon, Introduction to Mechanisms, chapter 4</a>. When a crank goes right round, the dead point and the parallelogram: <a href="${FOUR}">chapter 5</a>.`,
          `Stall torque of the MG90S, at 4.8 V: <a href="${SERVO}">TowerPro</a>. A third of stall where no rated torque is given: <a href="${THIRD}">Robotics Wiki</a>.`,
          `µ 0.6 is assumed, <a href="${JAW}">as in the wiki</a>. The joints of the SO-101: <a href="${ARM}">the wiki</a>.`,
          "The lengths of strips and arms, and the sizes of scissors and sewing machine, are assumed. Degrees, forces and ways are computed, without friction. None is measured.",
        ],
      },
    ],
    practice: [
      {
        name: "Count it",
        ask: "How many degrees of freedom does this linkage have?",
        how: "Strips are teal, pins are yellow. The wood does not move, but the pins in it count too. A strip with three pins is still one strip.",
        unit: "(a number)",
        replies: {
          right: "Right. 5 strips and 7 pins: 3 × 5 − 2 × 7 = 1. So one motor moves all of it. Watch.",
          floor: "No. You have counted the wood too. It does not move, so there are 5 strips.",
          loose: "No, it would be 15 if the strips were loose. Take away 2 for each pin.",
          wrong: "No. Count again: 5 strips that can move, 7 pins.",
          empty: "Write a number.",
        },
      },
      {
        name: "Right round?",
        ask: "The crank is 5 cm long, the bar in the middle 14, the rocker 9, the floor 11. Does the crank go right round?",
        how: "Which one is the shortest, and which one the longest?",
        options: ["Yes, right round", "No, it stops on the way"],
        right: 0,
        replies: [
          "Right. 5 + 14 = 19, and 9 + 11 = 20. 19 is not more than that. Take care when both are just equal: then all bars lie in one line once in each turn, and the rocker may go the wrong way from there.",
          "No, it does go round. 5 + 14 = 19, and 9 + 11 = 20. Shortest and longest together are not more than the other two.",
        ],
      },
      {
        name: "The finger's force",
        ask: "A servo can hold 0.12 N·m for long. Its arm is 30 mm long and hangs straight down now. With how many N does the finger push?",
        how: "First turn the torque into N·mm.",
        unit: "N",
        replies: {
          right: "Right. 0.12 N·m are 120 N·mm, and 120 ÷ 30 = 4 N. If the arm leaned, it would be more.",
          unit: "The digits are right, the unit is not. First multiply 0.12 N·m by 1000, for the arm is in mm.",
          times: "No, you multiplied. Torque is force × arm, so for the force you have to divide.",
          wrong: "No. 0.12 N·m are 120 N·mm. Divide that by 30 mm.",
          empty: "Write a number.",
        },
      },
      {
        name: "It will not start",
        ask: "The sewing machine that is driven by foot stands still. You press the plate, but the wheel does not move. What do you do?",
        how: "How do crank and rod lie in the picture?",
        options: ["Press harder", "Turn the wheel a little by hand", "Put in a longer plate"],
        right: 1,
        replies: [
          "No. Crank and rod lie in one line, at the dead point. However hard you press, the rod pulls straight along the axis, so the torque stays 0.",
          "Right. It was at the dead point. Once it has turned a little, the rod pulls beside the axis, so there is torque, and the heavy wheel does the rest.",
          "No. That makes the rod pull harder, but still straight along the axis. A harder pull at no distance is still no torque.",
        ],
      },
    ],
    build: [
      {
        name: "What you need",
        title: "A linkage out of strips of card",
        warning: "Drawing pins go into hands and feet. Put a bit of eraser on each point at once, and never leave a bare one that points up.",
        lines: ["First you build four bars, and say beforehand whether the crank goes round. Then the finger of a gripper, and a scale shows how hard it pushes.", "Begin the day before: glue the card of the cereal box double, and let it dry under a book. Wet card bends."],
      },
      {
        name: "Four bars",
        title: "Four bars, and a guess",
        warning: "As soon as a pin is in, eraser on its point.",
        ticks: [
          "Cut four strips, 2 cm wide, with a hole 1 cm from each end: 4, 8, 12 and 12 cm apart. Make the holes with a pin, on top of the eraser.",
          "Mark three dots in one line on the thick cardboard: at 0, 7 and 10 cm. Lay it on two books, so that the pins have room below.",
          "Pin the strip of 4 cm to the dot at 0, the one of 8 cm to the dot at 10. The pins come from above, with the eraser under the cardboard.",
          "Lay a strip of 12 cm on top, and join the free ends of both. These two pins come from below, with the eraser on top.",
        ],
        ask: "Say it before you turn it: what will the crank of 4 cm do?",
        options: ["Go right round", "Stop on the way"],
        right: 0,
        replies: [
          "Right. 4 + 12 = 16, and 8 + 10 = 18. Now turn it slowly and see. If it rubs anywhere, loosen the pin a little.",
          "No. 4 + 12 = 16, and 8 + 10 = 18, so it goes right round. Turn it slowly and see. If it rubs anywhere, loosen the pin a little.",
        ],
      },
      {
        name: "Move one pin",
        title: "Move just one pin",
        warning: "When you take a pin out, put the eraser back on its point.",
        ticks: ["Take the pin of the 8 cm strip out of the dot at 10, and put it into the dot at 7. Change nothing else."],
        ask: "What will the crank do now?",
        options: ["Go right round", "Stop on the way"],
        right: 1,
        replies: [
          "No. Now 4 + 12 = 16, but 7 + 8 = 15. Turn it and see where it stops: there the long strip and the rocker lie in one line.",
          "Right. Now 4 + 12 = 16, but 7 + 8 = 15. Turn it and see where it stops: there the long strip and the rocker lie in one line.",
        ],
        remember: "move one pin by 3 cm, and it is another machine.",
      },
      {
        name: "A finger on the scale",
        title: "Stand the finger on the scale",
        warning: "The pins in the box have their points inside it. Put eraser on them too.",
        ticks: [
          "Take the four bars apart. For the finger cut a new strip of 15 cm: one hole 1 cm below its upper end, another one 8 cm below that. Half way between them glue a strip of 14 cm across it, so that 12 cm stick out on one side. Let it dry.",
          "Leave the back of the box open for your hand, and put the book into it. Pin the two strips of 12 cm, the arms, to its side: one 6 cm higher than the plate of the scale, one 8 cm above that. Join the finger to their ends.",
          "Stand the lower end of the finger on the scale. The arms should be level, but 1 cm up or down does no harm. Press tare, so that the scale shows 0.",
        ],
        after: ["See: lift the finger a little and let go, and it comes down upright."],
      },
      {
        name: "In the middle of an arm",
        title: "The bag in the middle of an arm",
        ticks: ["Pour 100 ml of water into the bag and tie it well. Weigh it, and set the slider to it. Then hang it with thread from the very middle of the lower arm."],
        sliders: { bag: "The bag" },
        after: ["Before you read the scale, write down what it will show. Think: if the finger sank by 2 mm, what part of that would the middle of the arm sink? The same part of the bag's force gets to the finger."],
        ask: "What did the scale show?",
        unit: "g",
        replies: {
          right: "Right, about half! The middle of the arm sinks half as far as the finger, so the finger gets half the force. The pin in the box bears the rest.",
          whole: "This is about the whole bag. Does it hang in the middle of the arm, or near the finger?",
          less: "Far less than the sum. Does the bag touch something, or are the pins too tight? Wiggle it a little and read again.",
          wrong: "More than the bag itself? Did you press tare? Try it again.",
          empty: "Write a number.",
        },
      },
      {
        name: "Where it hangs",
        title: "On the finger, near and far",
        lines: ["Now the {bag} g of the bag will hang on the finger itself."],
        ticks: ["Hang the bag from the strip across the finger, 2 cm away from the finger. The scale shows about all of it."],
        ask: "What will the scale show when it hangs 10 cm away?",
        options: ["More, as on a lever", "Less", "Just as much"],
        right: 2,
        replies: [
          "No, just as much! Hang it there and see. The finger cannot tilt, it only goes up and down. So wherever the bag hangs, it sinks just as far as the finger. Force × way stays the same, so the same way means the same force. The two arms keep it from tilting: one pulls, one pushes. Old shop scales with their plates on top work like this.",
          "No, just as much! Hang it there and see. The finger cannot tilt, it only goes up and down. So wherever the bag hangs, it sinks just as far as the finger. Force × way stays the same, so the same way means the same force. The two arms keep it from tilting: one pulls, one pushes. Old shop scales with their plates on top work like this.",
          "Right! Hang it there and see. The finger cannot tilt, it only goes up and down. So wherever the bag hangs, it sinks just as far as the finger. Force × way stays the same, so the same way means the same force. The two arms keep it from tilting: one pulls, one pushes. Old shop scales with their plates on top work like this.",
        ],
        remember: "on a parallelogram the force is the same wherever on the finger a thing is.",
        sources: [
          "What the scale should show is computed from the forces in the four pins, without friction. Nobody has built and measured it yet. Card bends and pins rub, so a wide range counts as right.",
          "If the arms slant by 5°, so by 1 cm at their ends, the scale changes by 5 in 100 at most, even when the foot sticks to the plate.",
        ],
      },
    ],
  },
};
