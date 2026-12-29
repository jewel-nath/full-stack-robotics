// Every word of this lesson, in both languages. The two say the same: whoever changes one changes the other.
//
//   [oil:with oil]               a word that can be pressed: it changes the picture
//   {pull}                       a number that the picture gives back
//
// `right` names the reply that is right. `aside` is folded: a question that some will ask, and its answer.

const FRICTION = "../friction/";
const TORQUE = "../torque/";
const STRESS = "../stress-and-strain/";
const ENERGY = "../energy-and-power/";
const SHEAR = "../torsion-shear-buckling/";
const MATERIAL = "../choosing-a-material/";
const NASA = "https://ntrs.nasa.gov/citations/19900009424";
const ECCLES = "https://clok.uclan.ac.uk/6649/2/Eccles%20William%20Final%20e-Thesis%20%28Master%20Copy%29.pdf";
const MISUMI = "https://sg.misumi-ec.com/tech-info/categories/technical_data/td01/a0198.html";
const LOCK = "https://assets.testequity.com/te1/Documents/pdf/loctite/Loctite_1329505_243_Technical-Datasheet_0125.pdf";
const PETG = "https://www.cnckitchen.com/blog/helicoils-threaded-insets-and-embedded-nuts-in-3d-prints-strength-amp-strength-assessment";
const PLA = "https://www.cnckitchen.com/blog/threaded-inserts-for-3d-prints-cheap-vs-expensive";
const HOLES = "https://get-it-made.co.uk/thread/m3-metric-thread";
const STAINLESS = "https://cdn.standards.iteh.ai/samples/8862/d4ac47cf8ccd45ad84dd3fa786d3a216/ISO-3506-1-1997.pdf";

export const WORDS = {
  bn: {
    title: "Screws and inserts",
    names: {
      slope: "কাগজের ঢাল", went: "{n} mm এগিয়েছে", hundred: "লম্বা হওয়াটা 100 গুণ বড় করে আঁকা", longer: "{n} mm লম্বা", sticks: "Friction ধরে রেখেছে", slipped: "পিছলে গেছে: এখন bolt-এর গায়ে ঠেকেছে",
      pull: "bolt-এর টান", arm: "5 cm", work_head: "মাথার নিচে", work_thread: "প্যাঁচে", work_pull: "টান", work: "এক পাকে হাতের সব কাজ", larger: "পিছলানোটা বড় করে আঁকা", stays: "কিছুই পিছলায় না", creeps: "nut পেছনে ঘুরছে", loose: "ঢিলা",
      shakes: "কতবার ঝাঁকানো হলো", kept: "টান কতটা বাকি", help_plain: "শুধু nut", help_spring: "Spring washer", help_nylon: "Nylon nut", help_lock: "Thread lock (আরেক test)", help_more: "যথেষ্ট টান: পিছলায় না",
      stretch: "bolt লম্বা হয়েছে {n} mm, অংশগুলো দেবেছে {m} mm", plastic: "PLA", metal: "ধাতু", weeks: "কয়েক সপ্তাহে", carried: "ধাতুর ওপর ধাতু",
      thread_cut: "নিজে কাটা", thread_insert: "Insert", thread_side: "Nut, পাশে", thread_below: "Nut, নিচে", hole_cut: "গর্ত 2.7 mm", hole_insert: "গর্ত 4.0 mm", hole_side: "গর্ত 3.4 mm", hole_below: "গর্ত 3.4 mm",
      cap: "Cap", button: "Button", counter: "Countersunk", means_size: "3 mm মোটা", means_length: "10 mm লম্বা", means_strength: "800 MPa-এ ছেঁড়ে, 640-এ yield", means_stainless: "stainless, 700 MPa-এ ছেঁড়ে", worn: "প্যাঁচ ক্ষয়ে যায়", again: "বারবার খোলা যায়",
      mm: "mm", quarter: "সিকি পাক", half: "আধা পাক", morning: "পরদিন সকাল", more: "আরো বেশি পানিতে", less: "কম পানিতে", flat: "ঠিক সমান",
    },
    kit: { bolt: ["M6 × 40 bolt আর nut", "আর দুটো চওড়া washer"], card: ["মোটা carton-এর দুই ফালি", "কাঁচি, pencil, eraser, কলম"], bottle: ["2 litre-এর বোতল, পানি, সুতা", "আর একটা নরম বালিশ"], scale: ["রান্নাঘরের scale, ruler", "আর কয়েকটা ভারী বই"] },
    learn: [
      {
        name: "ঘোরানো ঢাল",
        title: "Screw মানে প্যাঁচানো একটা ঢাল",
        lines: [
          "Robot-এর সব অংশ screw দিয়ে জোড়া, আর একদিন সেগুলো ঢিলা হয়ে যায়। এই lesson-এর পরে তুমি জানবে কেন, আর কী করলে হয় না।",
          "বাঁয়ে কাগজের একটা লম্বা ঢাল একটা rod-এ জড়ানো হচ্ছে। তার ওপরের ধারটাই হয়ে যায় screw-র <b>thread</b>, মানে প্যাঁচ।",
          "ডানে আসল একটা M3 screw, 3 mm মোটা। চারপাশের ধাতুটা কেটে খোলা, যাতে ভেতরটা দেখা যায়। Screw-টা ঘোরাও:",
        ],
        sliders: { turns: "কয় পাক" },
        after: ["ধাতুর গর্তের ভেতরেও একই ঢাল কাটা, আর ধাতুটা ঘোরে না। তাই screw ঘুরলে তাকে ঢাল ধরে এগোতে হয়। এক পাকে সে যতটা এগোয়, তার নাম <b>pitch</b>। M3-তে সেটা 0.5 mm।"],
        remember: "এক পাক মানে এক pitch। M3-তে 0.5 mm।",
        aside: ["কোন দিকে ঘোরালে ঢোকে?", "মাথার দিক থেকে দেখলে, ঘড়ির কাঁটা যেদিকে ঘোরে। প্রায় সব screw এভাবেই বানানো।"],
      },
      {
        name: "Bolt একটা spring",
        title: "Tight হয়ে গেছে। এবার আরেকটু?",
        lines: [
          "<b>Nut</b> হলো ভেতরে প্যাঁচ কাটা একটা ধাতুর টুকরো। যে screw nut-এ ঢোকে, তাকে প্রায়ই <b>bolt</b> বলে।",
          "এখানে মাথা আর nut-এর মাঝে দুটো ধাতুর plate, মিলে 20 mm। Nut-টা plate ছুঁয়েছে। এবার তাকে আরেকটু ঘোরাই, 25 ভাগের এক পাক, মানে 14°। ধরো plate দুটো একটুও দাবে না।",
        ],
        ask: "তখন bolt-এর কী হয়?",
        options: ["কিছু না, সে তো steel", "সে একটু লম্বা হয়", "সে nut-এর সাথে ঘোরে"],
        right: 1,
        replies: [
          "না, steel-ও লম্বা হয়। Nut মাথার দিকে এগোতে চায়, কিন্তু plate তাকে আটকায়, তাই bolt-কেই টান খেতে হয়। পুরো এক পাক 0.5 mm, তাই সে 0.5 ÷ 25 = 0.02 mm লম্বা হয়। খুব কম, কিন্তু steel খুব শক্ত spring: এতেই সে 1000 N-এ টেনে ধরে, 100 kg-এর ওজনের মতো।",
          "ঠিক। Nut মাথার দিকে এগোতে চায়, কিন্তু plate তাকে আটকায়, তাই bolt-কেই টান খেতে হয়। পুরো এক পাক 0.5 mm, তাই সে 0.5 ÷ 25 = 0.02 mm লম্বা হয়। খুব কম, কিন্তু steel খুব শক্ত spring: এতেই সে 1000 N-এ টেনে ধরে, 100 kg-এর ওজনের মতো।",
          "না, মাথাটা ধরা আছে। Nut মাথার দিকে এগোতে চায়, কিন্তু plate তাকে আটকায়, তাই bolt লম্বা হয়। পুরো এক পাক 0.5 mm, তাই সে 0.5 ÷ 25 = 0.02 mm লম্বা হয়। খুব কম, কিন্তু steel খুব শক্ত spring: এতেই সে 1000 N-এ টেনে ধরে, 100 kg-এর ওজনের মতো।",
        ],
        remember: "Tight করা bolt একটা টানা spring। সে plate দুটোকে যে জোরে চেপে ধরে, তার নাম <b>preload</b>।",
      },
      {
        name: "পাশে টান",
        title: "পাশের টান কে ধরে?",
        lines: ["Bolt plate দুটোকে 1000 N-এ চেপে ধরে আছে। এবার তাদের পাশাপাশি উল্টো দিকে টানা হচ্ছে। গর্তটা bolt-এর চেয়ে একটু বড়, তাই bolt গর্তের গা ছোঁয় না। টান বাড়াও, যতক্ষণ না কিছু ঘটে:"],
        sliders: { side: "পাশের টান" },
        after: [
          `Plate দুটো একে অন্যকে <a href="${FRICTION}?bn#learn-3">friction</a> দিয়ে ধরে: 1000 N × 0.2 (µ) = 200 N, 20 kg-এর ওজন। ততক্ষণ bolt পাশের টান টেরই পায় না।`,
          `তার বেশি হলে plate পিছলায়, আর গর্তের গা bolt-এ ঠেকে। এখন bolt <a href="${SHEAR}?bn#learn-1">আড়াআড়ি কাটা</a> পড়ার মুখে, shear-এ। সেই lesson-এ হিসাব করা, M3 ধরে 1900 N পর্যন্ত, তাই তখনই ভাঙে না। কিন্তু plate এখন এপাশ-ওপাশ নড়তে পারে।`,
        ],
        remember: "পাশের টান ধরে friction। Bolt-এর কাজ শুধু চেপে রাখা।",
        aside: ["0.02 mm লম্বা হলে টান 1000 N কেন?", `<a href="${STRESS}?bn#learn-4">Stress আর strain</a> থেকে। 0.02 mm হলো 20 mm-এর হাজার ভাগের এক ভাগ। Steel-এর E 200,000 MPa, তাই stress 200 MPa। M3-র কাটা মুখ প্যাঁচের খাঁজ বাদে 5 mm²: 200 × 5 = 1000 N। এই bolt-এর yield 640 MPa, তাই ছাড়লে সে ফিরে আসে।`, "আসলে plate-ও একটু দাবে, তাই 14°-এর চেয়ে কিছু বেশি ঘোরাতে হয়।"],
      },
      {
        name: "হাত থেকে টান",
        title: "তোমার হাত কত জোরে টানায়?",
        lines: [`<b>Hex key</b> হলো ছয় কোনার একটা রড, screw-র মাথায় বসে। তুমি 5 cm দূরে তার মাথায় ঠেলছ। সেটা একটা <a href="${TORQUE}?bn">torque</a>:`],
        sliders: { hand: "হাতের ঠেলা" },
        sum: [["T = {hand} N × 0.05 m", "{turning} N·m"], ["F = {turning} ÷ (0.2 × 0.003)", "{pull} N"]],
        after: [
          "F = T ÷ (K × d)। F হলো bolt-এর টান, T তোমার torque, আর d screw কত মোটা, এখানে 0.003 m। মোটা screw-র প্যাঁচ অক্ষ থেকে দূরে ঘষা খায়, তাই তার বেশি torque লাগে। K বলে ঘষা কতটা: মাপা একটা সংখ্যা, শুকনো steel-এ প্রায় 0.2।",
        ],
        remember: "T = K × F × d, K প্রায় 0.2। উত্তরটা মোটামুটি: torque মেপে tight করলেও টান 25% কম-বেশি হয়, হাতের আন্দাজে 35%।",
        aside: ["M3 কত জোরে tight করব?", `Steel-এর ভেতরে 8.8-এর জন্য এক বিক্রেতা দেয় প্রায় <a href="${MISUMI}">1 N·m</a>, তেল দেওয়া। Plastic-এ অনেক কম: plastic-এ কাটা প্যাঁচ 1 N·m-এই নষ্ট হয়, তাই আমরা 0.5-এর নিচে থাকব। এটা আমাদের আন্দাজ, আগে একটা বাড়তি টুকরোয় দেখো। 12 N কেমন লাগে জানতে রান্নাঘরের scale-এ চাপ দাও, যতক্ষণ না 1.2 kg দেখায়।`],
      },
      {
        name: "কাজ কোথায় যায়",
        title: "হাতের কাজ কোথায় হারায়?",
        lines: [`কিছুই ঘষা না খেলে 0.6 N·m থেকে 7500 N টান আসত। আসে মাত্র 1000। নিচের পুরো দাগটা তোমার হাতের সব <a href="${ENERGY}?bn#learn-1">কাজ</a>। Screw [dry:শুকনো], আর [oil:তেল দেওয়া]:`],
        after: [
          "শুকনো হলে অর্ধেক কাজ ঘষায় হারায় মাথার নিচে, এক তৃতীয়াংশ প্যাঁচে। মাত্র 13% bolt-কে টানে।",
          "তেল দিলে ঘষা কমে, তাই একই হাতে টান বেশি। তাই শুকনো screw-র জন্য ঠিক torque-এ তেল দেওয়া screw ছিঁড়েও যেতে পারে।",
          `তবে ওই ঘষাই screw-কে আটকে রাখে। শুকনো steel <a href="${FRICTION}?bn#learn-7">নিজে নিজে পিছলায়</a> 8° বা বেশি খাড়া ঢালে। M3-র ঢাল মাত্র 3.4°, তাই সে নিজে নিজে খোলে না।`,
        ],
        remember: "Torque-এর বেশির ভাগ friction-এ যায়। সেটা টান কমায়, কিন্তু screw-কে আটকে রাখে।",
        aside: ["7500 N আর 13% কোথা থেকে এলো?", "এক পাকে হাতের কাজ 0.6 N·m × 6.28 = 3.77 J। কিছু না হারালে তার সবটা যায় 0.5 mm এগোতে: 3.77 J ÷ 0.0005 m = প্রায় 7500 N।", "আসলে আসে 1000 N, আর 1000 ÷ 7500 = 13%। বাকিটা ভাগ করা হয়েছে মাথা আর প্যাঁচ কত চওড়া তা থেকে, screw-তে µ 0.14 ধরে। সেটা plate-এর µ নয়, কারণ গা দুটো আলাদা। সেটাই K-কে 0.2 করে।"],
      },
      {
        name: "ঝাঁকুনি",
        title: "নিজে নিজে ঢিলা হয় কেন?",
        lines: ["Motor জোড়াটাকে এপাশ-ওপাশ ঝাঁকায়। Bolt টানে 1000 N, তাই friction ধরে 200 N। ঝাঁকুনি বাড়াও, 200 N পার করে:"],
        sliders: { shake: "ঝাঁকুনি" },
        after: [
          "200 N পর্যন্ত কিছু পিছলায় না। টানটা সব সময় nut-কে তার প্যাঁচের ঢাল বেয়ে নামাতে চায়, যেমন ঢালু তক্তায় একটা বাক্স নামতে চায়। দুটোকেই আটকে রাখে friction।",
          "কিন্তু জিনিস যেদিকে পিছলায়, friction লাগে শুধু তার উল্টো দিকে। বাক্সটাকে পাশে ঠেললে তার সব friction পাশের দিকে লেগে যায়। ঢালে ধরে রাখার মতো কিছু বাকি থাকে না, তাই সে একটু একটু নামে। 200 N-এর পরে plate দুটো প্যাঁচকেও এভাবে পাশে টানে, আর nut প্রতিবার একটু খোলে।",
        ],
        remember: "অংশগুলো এপাশ-ওপাশ পিছলালে screw ঢিলা হয়। না পিছলালে সে আটকেই থাকে।",
      },
      {
        name: "কী কাজে দেয়",
        title: "ঝাঁকুনির বিরুদ্ধে কী কাজে দেয়?",
        lines: [
          "একটা machine nut-কে 1000 বার ঝাঁকিয়েছে, 80 second ধরে। Graph বলে টান কতটা বাকি থাকে। কাটা কাটা দাগটা শুধু nut-এর।",
          "[more:যথেষ্ট টান]: plate পিছলায়ই না, তাই শুরুই হয় না।<br>[lock:Thread lock], প্যাঁচের আঠা: আরেকটা test-এ, সেটাও 80 second, প্রায় 95% বাকি। Plastic-এ কখনো দিও না, সে ফেটে যেতে পারে।<br>[nylon:Nylon nut], ভেতরের plastic-এর ring প্যাঁচ চেপে ধরে: nut থাকে, টান থাকে না।",
        ],
        ask: "আর spring washer, nut-এর নিচের কাটা ring-টা?",
        options: ["সে টান ধরে রাখে", "টান আরো আগে যায়", "টান একটু পরে যায়"],
        right: 1,
        replies: [
          "না। দশবার চেষ্টা হয়েছে, নয়বারই সব টান চলে গেছে, আর শুধু nut-এর চেয়েও আগে। Tight করলে ring-টা চ্যাপ্টা হয়ে যায়, আর spring থাকে না। তবু অনেক মানুষ আর অনেক machine এটা ব্যবহার করে, তাই তুমি এটা সবখানে দেখবে।",
          "ঠিক। দশবার চেষ্টা হয়েছে, নয়বারই সব টান চলে গেছে, আর শুধু nut-এর চেয়েও আগে। Tight করলে ring-টা চ্যাপ্টা হয়ে যায়, আর spring থাকে না। তবু অনেক মানুষ আর অনেক machine এটা ব্যবহার করে, তাই তুমি এটা সবখানে দেখবে।",
          "এই test-এ না। দশবার চেষ্টা হয়েছে, নয়বারই সব টান চলে গেছে, আর শুধু nut-এর চেয়েও আগে। পুরোনো আরেক test-এ সে সামান্য ভালো ছিল, কিন্তু সেখানেও আধা minute-এ শেষ। তবু অনেক মানুষ আর অনেক machine এটা ব্যবহার করে।",
        ],
        remember: "আগে যথেষ্ট টান, তারপর ধাতুতে thread lock। Nylon nut শুধু nut-টা ধরে রাখে।",
      },
      {
        name: "লম্বা bolt",
        title: "ছোট bolt আগে টান হারায় কেন?",
        lines: [`না ঝাঁকালেও টান কমে। চাপে দুই গায়ের <a href="${FRICTION}?bn#learn-2">ছোট ছোট চূড়া</a> চ্যাপ্টা হয়, আর অংশগুলো একটু দেবে যায়, ধরো 0.005 mm। এটা আমাদের আন্দাজ। Bolt তখন ততটা কম টানা থাকে:`],
        sliders: { length: "মাথা থেকে nut" },
        sum: [["1000 N-এ লম্বা হয়", "{longer} mm"], ["দেবে যাওয়ার পরে টান", "{kept} N"]],
        after: [
          "20 mm-এ 0.005 হলো 0.02-এর চার ভাগের এক ভাগ, তাই টানেরও ততটা যায়। দ্বিগুণ লম্বা bolt একই টানে দ্বিগুণ বাড়ে, তাই যায় তার অর্ধেক।",
          "তাই পাতলা অংশেও লম্বা bolt দাও, মাথার নিচে ধাতুর নল বসিয়ে। এক ঘণ্টা চলার পরে সব দেখো।",
        ],
        remember: "লম্বা bolt নরম spring, সে টান ধরে রাখে।",
      },
      {
        name: "Plastic দেবে যায়",
        title: "আর অংশটা plastic হলে?",
        lines: [
          `একই 1000 N, কিন্তু PLA-র ওপর। মাথা 5.5 mm চওড়া, গর্ত 3.4 mm। তাই মাথার নিচে থাকে মাত্র 14.7 mm²: 1000 ÷ 14.7 = 68 MPa। PLA ধরে <a href="${STRESS}?bn#learn-6">51 MPa</a>।`,
          `[bare:শুধু মাথা]: সে দেবে যায়।<br>[washer:Washer], 7 mm চওড়া একটা ring: চাপ ছড়িয়ে হয় 34 MPa। প্রথমে ধরে, কিন্তু plastic <a href="${MATERIAL}?bn#learn-7">creep</a> করে: সপ্তাহের পর সপ্তাহ ধীরে ধীরে সরে যায়।<br>[sleeve:ধাতুর sleeve], গর্তের ভেতরে একটা নল, plastic যত পুরু তত লম্বা: মাথা চাপ দেয় ধাতুর ওপর, তাই কিছু দাবে না।`,
        ],
        after: ["Plastic-এ টান ঠিক কত দ্রুত কমে, তার কোনো মাপ আমরা পাইনি। ছবিটা শুধু দেখায় কোনটা কোন দিকে যায়।"],
        remember: "Plastic সরে যায়। তাই bolt যেন ধাতুকে ধাতুর ওপর চাপে।",
        aside: ["14.7 mm² কীভাবে বের হলো?", "গোল জিনিসের area 0.785 × চওড়া × চওড়া। মাথা: 0.785 × 5.5 × 5.5 = 23.8 mm²। গর্ত: 0.785 × 3.4 × 3.4 = 9.1 mm²। মাঝে থাকে 14.7 mm²।"],
      },
      {
        name: "Plastic-এ প্যাঁচ",
        title: "Plastic-এ প্যাঁচ আসে কোথা থেকে?",
        lines: [
          "চার উপায়, সব M3-র জন্য। ছোট গর্তে screw নিজেই প্যাঁচ কেটে নেয়। পিতলের একটা <b>insert</b> গরম soldering iron দিয়ে গলিয়ে বসানো হয়। আর nut বসে একটা খোপে, পাশ থেকে বা নিচ থেকে।",
          "এক জন PETG-তে চারটাই বানিয়ে ভেঙে দেখেছেন: [out:সোজা টেনে], আর [turn:বেশি ঘুরিয়ে]। বেশি ঘোরালে নিজে কাটা প্যাঁচ নষ্ট হয় 1 N·m-এ, nut 2 N·m-এ, insert 3 N·m-এ।",
        ],
        ask: "সোজা টানলে কে বেশি ধরে, নিজে কাটা প্যাঁচ না insert?",
        options: ["Insert", "নিজে কাটা প্যাঁচ", "প্রায় সমান"],
        right: 2,
        replies: [
          "না, প্রায় সমান: 119 kg আর 118 kg। দুটোতেই plastic হার মানে। নিচের nut ধরে 166 kg, কারণ তার ওপরের সব plastic ভাঙতে হয়। পাশেরটা মাত্র 86 kg, সে plastic কেটে বেরিয়ে যায়।",
          "না, প্রায় সমান: 118 kg আর 119 kg। দুটোতেই plastic হার মানে। নিচের nut ধরে 166 kg, কারণ তার ওপরের সব plastic ভাঙতে হয়। পাশেরটা মাত্র 86 kg, সে plastic কেটে বেরিয়ে যায়।",
          "ঠিক: 118 kg আর 119 kg। দুটোতেই plastic হার মানে। নিচের nut ধরে 166 kg, কারণ তার ওপরের সব plastic ভাঙতে হয়। পাশেরটা মাত্র 86 kg, সে plastic কেটে বেরিয়ে যায়।",
        ],
        remember: "একবার লাগিয়ে রেখে দেবে? নিজে কাটা প্যাঁচ। বারবার খুলবে? Insert: প্যাঁচ ধাতুর, আর পড়েও যায় না। অনেক টান পড়বে? নিচে nut।",
      },
      {
        name: "Bag-এর লেখা",
        title: "Screw-র bag-এ কী লেখা থাকে?",
        lines: [
          "[size:M3]: 3 mm মোটা। M মানে metric, mm-এ মাপা।<br>[length:× 10]: 10 mm লম্বা, মাথা বাদে। শুধু countersunk-এ মাথাও গোনা হয়।<br>[strength:8.8]: 8 × 100 = 800 MPa-এ ছেঁড়ে, আর yield তার 0.8 গুণ, 640।<br>[stainless:A2-70]: A2 এক রকম stainless steel, মরিচা প্রায় ধরে না। ছেঁড়ে 70 × 10 = 700 MPa-এ।",
          "মাথা তিন রকম। Cap: key-তে সবচেয়ে ভালো ধরে। Button: নিচু আর মসৃণ, ঢাকনার জন্য। Countersunk: গায়ের সাথে সমান হয়ে যায়।",
        ],
        remember: "Screw ঢিলা? তিনটা প্রশ্ন করো: টান কি যথেষ্ট, মাথার নিচে কি ধাতু, আর কিছু কি পিছলাচ্ছে?",
        aside: ["Plastic-এর প্যাঁচের সংখ্যাগুলো কতটা পাকা?", "এক জনের অল্প কয়েকটা চেষ্টা: PETG-তে, টানার জন্য প্রতিটা তিনবার। তিনি নিজে insert বিক্রিও করেন। তাঁর PLA-র test-এ insert এগিয়ে ছিল, 181 kg আর 142 kg। আর একটা সস্তা insert ধরেছে মাত্র 39 kg। তাই insert কি বেশি ধরে, সেটা plastic আর insert-এর ওপর। তবে দুটোই ঢাকনার জন্য যথেষ্টর চেয়ে অনেক বেশি। নিজের printer-এ একটা টুকরো বানিয়ে দেখো। আর গর্তটা 0.1 mm বড় আঁকো, কারণ print করলে সে ছোট হয়।"],
        sources: [
          `K, হাতের আন্দাজ (±35%) আর spring washer-এর কথা: <a href="${NASA}">NASA-র bolt-এর বই</a>, RP-1228। সে বলে steel-এ K 0.15-ও হয়। M3 8.8-এর জন্য এক বিক্রেতা বেশির বেশি <a href="${MISUMI}">2254 N</a> দেয়।`,
          `ঝাঁকুনির graph: <a href="${ECCLES}">W. Eccles-এর thesis</a>, M8 nut, 15 kN টান। দাগগুলো তাঁর graph থেকে চোখে পড়া। Thread lock-এর 95% Pearce-এর (1973), Eccles যেমন লিখেছেন। Plastic নিয়ে সাবধান করে <a href="${LOCK}">Loctite-এর data sheet</a>।`,
          `Plastic-এ প্যাঁচ আর গর্ত: CNC Kitchen, <a href="${PETG}">PETG</a> আর <a href="${PLA}">PLA</a>। 3.4 mm: <a href="${HOLES}">Get It Made</a>। A2-70: <a href="${STAINLESS}">ISO 3506-1</a>।`,
          "ধরে নেওয়া: plate-এর µ 0.2, screw-র µ 0.14, আর 0.005 mm দেবে যাওয়া। হাতের কাজের তিন ভাগ, লম্বা হওয়া আর চাপ এই page হিসাব করে।",
        ],
      },
    ],
    practice: [
      {
        name: "দশ পাক",
        ask: "একটা M4 screw-র pitch 0.7 mm। 10 পাকে সে কত mm এগোয়?",
        how: "এক পাকে এক pitch।",
        unit: "mm",
        replies: {
          right: "ঠিক। 10 × 0.7 = 7 mm।",
          one: "সেটা এক পাকের কাছাকাছি। এখানে 10 পাক: 10 দিয়ে গুণ করো।",
          divided: "না, তুমি ভাগ করেছ। প্রতি পাকে 0.7 mm করে যোগ হয়, তাই গুণ।",
          three: "না, 0.5 mm হলো M3-র pitch। M4-এর 0.7।",
          wrong: "না। প্রতি পাকে 0.7 mm, আর পাক 10টা।",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "কত টান",
        ask: "একটা M4 bolt 1.2 N·m-এ tight করা হলো। K 0.2। সে কত N-এ টানে?",
        how: "F = T ÷ (K × d), আর M4 মানে d = 4 mm। mm-কে আগে m করো।",
        unit: "N",
        replies: {
          right: "ঠিক। 1.2 ÷ (0.2 × 0.004) = 1500 N।",
          metres: "প্রায়। Torque N·m-এ, তাই d-ও m-এ হতে হবে: 4 mm = 0.004 m।",
          friction: "K বাদ পড়েছে। সে ভাগের নিচে, d-এর সাথে গুণ।",
          three: "না, সেটা 3 mm মোটা bolt-এর জন্য। M4 মানে d = 0.004 m।",
          wrong: "না। আগে 0.2 × 0.004 = 0.0008। তারপর 1.2-কে তা দিয়ে ভাগ।",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "Motor নড়ে",
        ask: "PLA-র একটা অংশে motor চারটা screw দিয়ে লাগানো, মাথাগুলো সোজা plastic-এর ওপর। প্রতি সোমবার tight করো, শুক্রবারে আবার ঢিলা। কী করবে?",
        how: "ছবিতে দেখো মাথার নিচে কী হয়।",
        options: ["আরো জোরে tight করা", "মাথার নিচে spring washer", "গর্তে ধাতুর sleeve বসানো"],
        right: 2,
        replies: [
          "না, তাতে মাথা আরো জোরে চাপে, আর plastic আরো দ্রুত সরে। ধাতুর একটা নল লাগবে, যেন চাপটা plastic-এর ওপর না পড়ে।",
          "না, tight করলে সে চ্যাপ্টা হয়ে যায়, আর plastic তার নিচেও সরে। ধাতুর একটা নল লাগবে, যেন চাপটা plastic-এর ওপর না পড়ে।",
          "ঠিক। Sleeve-এ মাথা ধাতুর ওপর বসে, তাই টান থাকে। Plastic-এর কাজ শুধু জায়গায় থাকা।",
        ],
      },
      {
        name: "ঢাকনা",
        ask: "Print করা একটা ঢাকনা battery বদলাতে প্রতি সপ্তাহে খুলতে হয়। প্যাঁচ হবে কোনটা?",
        how: "ঢাকনার ওপর টান কম। কিন্তু screw বছরে 50 বার ঢোকে আর বের হয়।",
        options: ["নিজে কাটা প্যাঁচ", "পিতলের insert", "নিজে কাটা প্যাঁচ আর thread lock"],
        right: 1,
        replies: [
          "না। প্রতিবার screw plastic-এর প্যাঁচ একটু ক্ষয় করে, আর বেশি ঘোরালে সেটা 1 N·m-এই শেষ। Insert-এর প্যাঁচ ধাতুর, তাই বারবার খোলা যায়।",
          "ঠিক। তার প্যাঁচ ধাতুর, তাই বারবার খোলা যায়, আর বেশি ঘোরালেও সে সবচেয়ে দেরিতে হার মানে।",
          "না, thread lock plastic ফাটাতে পারে, আর প্রতি সপ্তাহে খুলতেও হবে। Insert-এর প্যাঁচ ধাতুর, তাই বারবার খোলা যায়।",
        ],
      },
    ],
    build: [
      {
        name: "যা লাগবে",
        title: "একটা bolt, দুই ফালি carton",
        lines: [
          "শুধু friction একটা বোতল ধরে রাখবে। তুমি বের করবে bolt কত জোরে টানছে, আর রাতভর কত টান হারায়। M5 বা M8 bolt-ও চলে। Washer 18 mm বা বেশি চওড়া নাও।",
          "এই অংশটা আমরা হিসাব আর চিন্তা করে বানিয়েছি, নিজেরা করে দেখিনি। কিছু অন্যরকম হলে Feedback-এ লেখো।",
        ],
        warning: "গর্ত করো টেবিলে, pencil দিয়ে, নিচে eraser রেখে। Carton হাতে ধরে কাঁচির মাথা দিয়ে নয়।",
        ticks: ["6 × 20 cm-এর দুটো ফালি কাটো। প্রথমটার নিচের মাথায় bolt-এর একটা গর্ত করো।", "দ্বিতীয়টার ওপরের দিকে 3 cm লম্বা একটা চির কাটো, bolt-এর মতো চওড়া। নিচে সুতার জন্য একটা ছোট গর্ত।"],
      },
      {
        name: "দশ পাক",
        title: "10 পাকে nut কত দূর যায়?",
        lines: ["M6-এর pitch 1 mm (M5: 0.8, M8: 1.25)। আগে বলো কত হবে, তারপর মাপো।"],
        ticks: [
          "Nut-টা হাতে কয়েক পাক ঘোরাও। Nut-এর এক কোনায় কলমের দাগ দাও।",
          "Bolt-এর মাথা থেকে nut পর্যন্ত কত mm, মাপো আর লেখো।",
          "মাথার দিকে ঠিক 10 পাক ঘোরাও। দাগটা প্রতিবার একই জায়গায় ফিরলে এক পাক। আবার মাপো।",
        ],
        ask: "দুই মাপের বিয়োগফল?",
        unit: "mm",
        replies: {
          right: "ঠিক, 10 পাকে 10 mm। আধা mm এদিক-ওদিক হলে সেটা মাপার ভুল।",
          one: "সেটা এক পাকের মতো। সত্যিই 10 পাক ঘুরিয়েছ?",
          five: "এটা M5-এর মতো: 10 × 0.8 = 8 mm। তোমার bolt কি M5? তাহলে ঠিক। না হলে পাক আবার গোনো।",
          eight: "এটা M8-এর মতো: 10 × 1.25 = 12.5 mm। তোমার bolt কি M8? তাহলে ঠিক। না হলে পাক আবার গোনো।",
          wrong: "M6-এ প্রায় 10 mm হওয়ার কথা। পাক আবার গোনো, আর মাথা থেকে nut পর্যন্ত মাপো।",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "সিকি পাক",
        title: "শুধু friction-এ ঝোলানো বোতল",
        warning: "বোতলটা নেমে আসতে পারে। নিচে বালিশ রাখো, আর পা দূরে।",
        ticks: [

          "Bolt দুটোর ভেতর দিয়ে দাও, চিরের একদম নিচের মাথায়। Washer দুই পাশে, তারপর nut।",
          "মাথাটা ধরে nut ঘোরাও, যতক্ষণ না ঠিক ছোঁয়। তারপর আরো সিকি পাক।",
          "প্রথম ফালির মাথা বইয়ের নিচে চাপা দাও, বাকিটা টেবিলের কিনারা থেকে ঝুলুক। খালি বোতল বালিশের 5 cm ওপরে।",
          "আস্তে পানি ঢালো, যতক্ষণ না ফালিটা পিছলে নামে। বোতলটা ওজন করো, slider-এ বসাও, লিখে রাখো।",
        ],
        sliders: { slips: "পিছলেছে" },
        formula: "{slips} g → bolt-এর টান প্রায় {squeeze} N",
        after: ["ভরলেও পিছলায় না? একটু ঢিলা করো। খালিতেই পিছলায়? আরো ঘোরাও।"],
        aside: ["টানটা কীভাবে বের হলো?", "Page-টা ওজনকে (N-এ) 2 × µ দিয়ে ভাগ করে, µ 0.3 ধরে নিয়ে। 2, কারণ ফালিটা দুই দিকেই ঘষা খায়: অন্য ফালিতে আর washer-এ।", "1000 N-এর পাশে এটা এত কম, কারণ carton নরম: সে দেবে যায়, আর bolt প্রায় লম্বা হয় না।"],
      },
      {
        name: "আধা পাক",
        title: "দ্বিগুণ ঘোরালে?",
        ticks: ["Bolt ঢিলা করো, ফালিটা আবার ওপরে তোলো, যাতে bolt চিরের নিচের মাথায় থাকে।", "Nut ঠিক ছোঁয়া পর্যন্ত, তারপর আগের দ্বিগুণ ঘোরাও, সিকির জায়গায় আধা পাক। খালি বোতল ঝোলাও।"],
        ask: "এখন কখন পিছলাবে? আগে বলো, তারপর পানি ঢালো।",
        options: ["আগের চেয়ে কম পানিতে", "একই পানিতে", "আরো বেশি পানিতে"],
        right: 2,
        replies: [
          "না, বেশি পানিতে। বেশি ঘোরালে carton আর bolt বেশি চাপে আর টানে, তাই friction-ও বেশি ধরে। পুরো বোতলেও না পিছলালে সেটাও একটা উত্তর: সে আরো বেশি ধরে।",
          "না, বেশি পানিতে। বেশি ঘোরালে carton আর bolt বেশি চাপে আর টানে, তাই friction-ও বেশি ধরে। পুরো বোতলেও না পিছলালে সেটাও একটা উত্তর: সে আরো বেশি ধরে।",
          "ঠিক। বেশি ঘোরালে carton আর bolt বেশি চাপে আর টানে, তাই friction-ও বেশি ধরে। পুরো বোতলেও না পিছলালে সেটাও একটা উত্তর: সে আরো বেশি ধরে।",
        ],
        remember: "Bolt-এর গায়ে কিছু ঠেকেনি। বোতলটা ধরে রেখেছে শুধু friction।",
      },
      {
        name: "পরদিন সকাল",
        title: "রাতভর রেখে দাও",
        ticks: ["Bolt ঢিলা করো, ফালি আবার ওপরে তোলো, আর আগের মতো: nut ঠিক ছোঁয়া পর্যন্ত, তারপর সিকি পাক। বোতল ছাড়া রেখে দাও।", "পরদিন nut-এ হাত না দিয়ে খালি বোতলটা ঝোলাও।"],
        ask: "সিকি পাকে প্রথমবার যত গ্রামে পিছলেছিল, এবার?",
        options: ["আগের চেয়ে বেশি ওজনে", "একই ওজনে", "আগের চেয়ে কম ওজনে"],
        right: 2,
        replies: [
          "না, কমে হওয়ার কথা। Carton রাতভর চাপে ধীরে ধীরে সরে যায়, PLA-র মতো, তাই bolt কম টানে। আমাদের আন্দাজ দশ ভাগের এক ভাগ থেকে এক তৃতীয়াংশ কম। দশ ভাগের এক ভাগের কম হলে সেটা মাপার ভুলও হতে পারে: সেটাও একটা ফল।",
          "হতে পারে, যদি তফাতটা ছোট হয়। আশা করি কম: carton রাতভর চাপে ধীরে ধীরে সরে যায়, PLA-র মতো, তাই bolt কম টানে। আমাদের আন্দাজ দশ ভাগের এক ভাগ থেকে এক তৃতীয়াংশ কম। দশ ভাগের এক ভাগের কম হলে সেটা মাপার ভুলও হতে পারে: সেটাও একটা ফল।",
          "ঠিক, আমরাও তাই ভাবি। Carton রাতভর চাপে ধীরে ধীরে সরে যায়, PLA-র মতো, তাই bolt কম টানে। আমাদের আন্দাজ দশ ভাগের এক ভাগ থেকে এক তৃতীয়াংশ কম। দশ ভাগের এক ভাগের কম হলে সেটা মাপার ভুলও হতে পারে: সেটাও একটা ফল।",
        ],
        remember: "নরম জিনিস চাপা দিয়ে রাখলে টান কমে। তাই robot-এর screw আবার দেখো।",
      },
      {
        name: "চাইলে: insert",
        title: "চাইলে: একটা insert বসাও",
        lines: ["শুধু যদি print করা একটা টুকরো আর soldering iron থাকে, মানে গরম মাথার সেই কলম। গর্ত 4.0 mm, আর insert-এর চেয়ে 1 mm গভীর, গলা plastic-এর জন্য।"],
        warning: "Iron 200 °C-এর বেশি গরম, আর insert-ও। আঙুল দূরে রাখো, iron রাখো তার stand-এ, আর কাছে কোনো ছোট বাচ্চা যেন না থাকে। গলা plastic-এর ধোঁয়া শুঁকো না: জানালা খোলো।",
        ticks: [
          "টুকরোটা এমনভাবে আটকাও, যাতে হাতে ধরতে না হয়। Insert গর্তের মুখে সোজা বসাও। এক মাথা সরু হলে সেটা নিচে।",
          "Iron গরম করো, PLA-র জন্য 210 °C, আর তার মাথা insert-এর ভেতরে বসাও। কয়েক second দাও, প্রায় কোনো চাপ ছাড়া।",
          "সে নিজে নামতে শুরু করলে সোজা রাখো, যতক্ষণ না ওপরটা প্রায় সমান হয়।",
          "Iron তুলে stand-এ রাখো। একটা ঠান্ডা ধাতুর টুকরো ওপরে চেপে ধরো, যাতে সে ঠিক সমান হয়। পাঁচ minute পরে screw দাও।",
        ],
        remember: "আস্তে, সোজা, আর প্রায় কোনো চাপ ছাড়া। গরমটাই কাজ করে।",
      },
    ],
  },
  en: {
    title: "Screws and inserts",
    names: {
      slope: "a slope of paper", went: "{n} mm further", hundred: "how much longer: drawn 100 times as large", longer: "{n} mm longer", sticks: "Friction holds them", slipped: "They slipped: now the bolt is in the way",
      pull: "the bolt's pull", arm: "5 cm", work_head: "under the head", work_thread: "in the thread", work_pull: "pull", work: "all the work of your hand in one turn", larger: "the slip is drawn larger than it is", stays: "nothing slips", creeps: "the nut turns back", loose: "loose",
      shakes: "how often it was shaken", kept: "how much of the pull is left", help_plain: "Only a nut", help_spring: "Spring washer", help_nylon: "Nylon nut", help_lock: "Thread lock (another test)", help_more: "Enough pull: no slip",
      stretch: "the bolt is {n} mm longer, the parts sink by {m} mm", plastic: "PLA", metal: "metal", weeks: "over some weeks", carried: "metal on metal",
      thread_cut: "Cut", thread_insert: "Insert", thread_side: "Nut, side", thread_below: "Nut, below", hole_cut: "hole 2.7 mm", hole_insert: "hole 4.0 mm", hole_side: "hole 3.4 mm", hole_below: "hole 3.4 mm",
      cap: "Cap", button: "Button", counter: "Countersunk", means_size: "3 mm thick", means_length: "10 mm long", means_strength: "tears at 800 MPa, yields at 640", means_stainless: "stainless, tears at 700 MPa", worn: "its thread wears out", again: "opens again and again",
      mm: "mm", quarter: "a quarter turn", half: "half a turn", morning: "the next morning", more: "with more water", less: "with less water", flat: "level with the top",
    },
    kit: { bolt: ["An M6 × 40 bolt and nut", "and two wide washers"], card: ["Two strips of a thick carton", "scissors, pencil, eraser, pen"], bottle: ["A 2 litre bottle, water, string", "and a soft cushion"], scale: ["A kitchen scale, a ruler", "and some heavy books"] },
    learn: [
      {
        name: "A slope, wound up",
        title: "A screw is a slope that is wound up",
        lines: [
          "Screws hold every robot together, and one day they come loose. After this lesson you know why, and what helps.",
          "On the left a long slope of paper is wound round a rod. Its upper edge becomes the <b>thread</b> of a screw.",
          "On the right is a real screw, an M3, 3 mm thick. The metal round it is cut open. Turn it:",
        ],
        sliders: { turns: "Turns" },
        after: ["The hole has the same slope inside and does not turn, so the screw has to go along it. How far it goes in one turn is its <b>pitch</b>. For an M3 it is 0.5 mm."],
        remember: "one turn is one pitch. For an M3 that is 0.5 mm.",
        aside: ["Which way does it go in?", "The way the hands of a clock turn, when you look at its head. Nearly all screws are made like that."],
      },
      {
        name: "A bolt is a spring",
        title: "It is tight. A little more?",
        lines: [
          "A <b>nut</b> is a piece of metal with a thread inside. A screw with a nut is often called a <b>bolt</b>.",
          "Two metal plates, 20 mm together. The nut just touches them. Now we turn it a 25th of a turn further, 14°. Say the plates do not give way.",
        ],
        ask: "What does the bolt do then?",
        options: ["Nothing, it is steel", "It gets a little longer", "It turns with the nut"],
        right: 1,
        replies: [
          "No, steel gets longer too. The nut wants to go towards the head, but the plates stop it, so the bolt has to stretch. A whole turn is 0.5 mm, so it is 0.5 ÷ 25 = 0.02 mm longer. That is very little, but steel is a very stiff spring: it already pulls back with 1000 N, the weight of 100 kg.",
          "Right. The nut wants to go towards the head, but the plates stop it, so the bolt has to stretch. A whole turn is 0.5 mm, so it is 0.5 ÷ 25 = 0.02 mm longer. That is very little, but steel is a very stiff spring: it already pulls back with 1000 N, the weight of 100 kg.",
          "No, its head is held. The nut wants to go towards the head, but the plates stop it, so the bolt gets longer. A whole turn is 0.5 mm, so it is 0.5 ÷ 25 = 0.02 mm longer. That is very little, but steel is a very stiff spring: it already pulls back with 1000 N, the weight of 100 kg.",
        ],
        remember: "a tightened bolt is a stretched spring. How hard it presses the plates together is called its <b>preload</b>.",
      },
      {
        name: "A pull to the side",
        title: "Who carries a pull to the side?",
        lines: ["The bolt presses the plates together with 1000 N. Now they are pulled apart sideways. The hole is a little wider than the bolt, so its edge does not touch. Pull harder:"],
        sliders: { side: "Pull to the side" },
        after: [
          `The plates hold each other by <a href="${FRICTION}?en#learn-3">friction</a>: 1000 N × 0.2 (µ) = 200 N, the weight of 20 kg. Until then the bolt feels nothing.`,
          `Beyond that the plates slip until the edge of the hole meets the bolt. Now it is in <a href="${SHEAR}?en#learn-1">shear</a>. As worked out there, an M3 bears 1900 N, so it does not break yet. But the plates can now move to and fro.`,
        ],
        remember: "friction carries a pull to the side. The bolt only has to press.",
        aside: ["Why do 0.02 mm make a pull of 1000 N?", `From <a href="${STRESS}?en#learn-4">stress and strain</a>. 0.02 mm is a thousandth of 20 mm. The E of steel is 200,000 MPa, so the stress is 200 MPa. Without the groove of its thread the cut of an M3 is 5 mm²: 200 × 5 = 1000 N. This bolt yields at 640 MPa, so it comes back when it is let go.`, "In truth the plates give way a little too, so it takes somewhat more than 14°."],
      },
      {
        name: "From hand to pull",
        title: "How hard does your hand make it pull?",
        lines: [`A <b>hex key</b> is a rod with six sides that fits into a screw's head. You push at its end, 5 cm out. That is a <a href="${TORQUE}?en">torque</a>:`],
        sliders: { hand: "Your push" },
        sum: [["T = {hand} N × 0.05 m", "{turning} N·m"], ["F = {turning} ÷ (0.2 × 0.003)", "{pull} N"]],
        after: [
          "F = T ÷ (K × d). F is the pull of the bolt, T your torque, and d how thick the screw is, here 0.003 m. The thread of a thick screw rubs further out, so it takes more torque. K says how much it rubs: a measured number, about 0.2 for dry steel.",
        ],
        remember: "T = K × F × d, with K about 0.2. It is rough: 25% off even with a measured torque, 35% by feel.",
        aside: ["How hard do I tighten an M3?", `Into steel, for 8.8, one seller gives about <a href="${MISUMI}">1 N·m</a>, oiled. Into plastic far less: a thread cut in plastic is gone at 1 N·m, so we would stay below 0.5. That is our rule of thumb, so try it on a spare piece. To feel 12 N, press on a kitchen scale until it shows 1.2 kg.`],
      },
      {
        name: "Where the work goes",
        title: "Where does the work of your hand go?",
        lines: [`If nothing rubbed, 0.6 N·m would give a pull of 7500 N. It gives only 1000. The whole bar below is the <a href="${ENERGY}?en#learn-1">work</a> of your hand. With the screw [dry:dry], and [oil:oiled]:`],
        after: [
          "When it is dry, half of the work rubs away under the head and a third in the thread. Only 13% pulls at the bolt.",
          "With oil less rubs away, so the same hand pulls harder. That is why an oiled screw may tear at a torque that is right for a dry one.",
          `But the same rubbing keeps the screw shut. Dry steel <a href="${FRICTION}?en#learn-7">slides by itself</a> on a slope of 8° or more. The slope of an M3 is only 3.4°, so it does not turn back by itself.`,
        ],
        remember: "most of the torque goes into friction. It costs pull, but it keeps the screw shut.",
        aside: ["Where do the 7500 N and the 13% come from?", "In one turn the hand does 0.6 N·m × 6.28 = 3.77 J of work. If none were lost, all of it would go into 0.5 mm of way: 3.77 J ÷ 0.0005 m = about 7500 N.", "It really gives 1000 N, and 1000 ÷ 7500 = 13%. The rest is shared out by how wide the head and the thread are, with a µ of 0.14 in the screw. Its surfaces are not those of the plates, so its µ is another one. That is what makes K 0.2."],
      },
      {
        name: "Shaken",
        title: "Why does it come loose by itself?",
        lines: ["A motor shakes the joint to and fro. The bolt pulls with 1000 N, so friction holds 200 N. Shake harder, beyond 200 N:"],
        sliders: { shake: "Shaking" },
        after: [
          "Up to 200 N nothing slips. The pull always wants to turn the nut down the slope of its thread, as a box wants to slide down a sloping board. Friction holds both.",
          "But friction only works against the way a thing slides. Push the box sideways, and all its friction points to the side. None is left to hold it on the slope, so it creeps down. Beyond 200 N the plates drag the thread sideways in the same way, and the nut turns open a little each time.",
        ],
        remember: "a screw comes loose when its parts slip to and fro. When nothing slips, it stays shut.",
      },
      {
        name: "What helps",
        title: "What helps against shaking?",
        lines: [
          "A machine shook nuts 1000 times, for 80 seconds. The graph says how much of the pull is left. The dashed line is a nut alone.",
          "[more:Enough pull]: the plates do not slip, so it never begins.<br>[lock:Thread lock], a glue for threads: in another test of 80 seconds about 95% was left. Never on plastic, it can crack.<br>[nylon:Nylon nut], with a plastic ring inside that grips the thread: the nut stays, the pull does not.",
        ],
        ask: "And a spring washer, the cut ring under the nut?",
        options: ["It keeps the pull", "The pull goes sooner", "The pull goes later"],
        right: 1,
        replies: [
          "No. It was tried ten times. Nine times all of the pull was gone, and sooner than with the nut alone. Once it is tight, the ring is pressed flat and no spring any more. Still, many people and many machines use it, so you will see it everywhere.",
          "Right. It was tried ten times. Nine times all of the pull was gone, and sooner than with the nut alone. Once it is tight, the ring is pressed flat and no spring any more. Still, many people and many machines use it, so you will see it everywhere.",
          "Not in this test. It was tried ten times. Nine times all of the pull was gone, and sooner than with the nut alone. In an older test it was a little better, but there too it was over in half a minute. Still, many people and many machines use it.",
        ],
        remember: "first enough pull, then thread lock on metal. A nylon nut only keeps the nut on.",
      },
      {
        name: "A longer bolt",
        title: "Why is a short bolt worse?",
        lines: [`Even without shaking the pull gets less. The <a href="${FRICTION}?en#learn-2">rough tips</a> of the surfaces are pressed flat, so the parts sink a little: say 0.005 mm, our guess. Then the bolt is stretched less:`],
        sliders: { length: "Head to nut" },
        sum: [["1000 N make it longer by", "{longer} mm"], ["the pull after sinking", "{kept} N"]],
        after: [
          "At 20 mm, 0.005 is a quarter of 0.02, so a quarter of the pull goes. Twice as long, the same pull stretches it twice as far, so only an eighth.",
          "So take a long bolt for a thin part too: a tube under its head fills the rest. Check every screw after an hour.",
        ],
        remember: "a long bolt keeps more of its pull.",
      },
      {
        name: "Plastic gives way",
        title: "And if the part is plastic?",
        lines: [
          `The same 1000 N, but on PLA. The head is 5.5 mm wide, the hole 3.4 mm. That leaves 14.7 mm² under the head: 1000 ÷ 14.7 = 68 MPa. PLA bears <a href="${STRESS}?en#learn-6">51 MPa</a>.`,
          `[bare:Only the head]: it sinks in.<br>[washer:A washer], a ring 7 mm wide, spreads it to 34 MPa. That holds at first, but plastic <a href="${MATERIAL}?en#learn-7">creeps</a>: it slowly gives way, week after week.<br>[sleeve:A metal sleeve], a tube in the hole, as long as the plastic is thick: the head presses on metal, so nothing sinks.`,
        ],
        after: ["How fast the pull goes in plastic we found nowhere measured. The picture only shows which way each of them goes."],
        remember: "plastic gives way. So let the bolt press metal on metal.",
        aside: ["How do you get 14.7 mm²?", "A circle has 0.785 × its width × its width. The head: 0.785 × 5.5 × 5.5 = 23.8 mm². The hole: 0.785 × 3.4 × 3.4 = 9.1 mm². What is left between them is 14.7 mm²."],
      },
      {
        name: "A thread in plastic",
        title: "Where does a thread in plastic come from?",
        lines: [
          "Four ways, all for M3. In a small hole the screw cuts its own thread. A brass <b>insert</b> is melted in with a hot soldering iron. A nut sits in a pocket, from the side or from below.",
          "One person broke all four, in PETG: [out:pulled out] and [turn:turned too far]. Turned, the cut thread is gone at 1 N·m, the nuts at 2 N·m, the insert at 3 N·m.",
        ],
        ask: "Pulled straight: does the cut thread or the insert hold more?",
        options: ["The insert", "The cut thread", "About the same"],
        right: 2,
        replies: [
          "No, about the same: 119 kg and 118 kg. In both the plastic gives in. The nut below holds 166 kg, because all the plastic above it has to break. The one from the side cuts its way out at only 86 kg.",
          "No, about the same: 118 kg and 119 kg. In both the plastic gives in. The nut below holds 166 kg, because all the plastic above it has to break. The one from the side cuts its way out at only 86 kg.",
          "Right: 118 kg and 119 kg. In both the plastic gives in. The nut below holds 166 kg, because all the plastic above it has to break. The one from the side cuts its way out at only 86 kg.",
        ],
        remember: "screwed in once and left? A cut thread. Opened often? An insert: metal, and it cannot fall out. A strong pull? A nut below.",
      },
      {
        name: "On the bag",
        title: "What does it say on a bag of screws?",
        lines: [
          "[size:M3]: 3 mm thick. M stands for metric, measured in mm.<br>[length:× 10]: 10 mm long, without the head. Only a countersunk screw is measured with its head.<br>[strength:8.8]: it tears at 8 × 100 = 800 MPa, and yields at 0.8 of that, 640.<br>[stainless:A2-70]: A2 is a stainless steel, which hardly rusts. It tears at 70 × 10 = 700 MPa.",
          "Three kinds of head. Cap: the key grips it best. Button: low and smooth, for covers. Countersunk: level with the surface.",
        ],
        remember: "a screw is loose? Ask three things: is there enough pull, is there metal under the head, and does anything slip?",
        aside: ["How sure are the numbers of the threads in plastic?", "They are a few tries by one person: in PETG, three of each for the straight pull. He also sells inserts. In his test with PLA the insert was ahead, 181 kg to 142 kg. And one cheap insert held only 39 kg. So whether an insert holds more depends on the plastic and on the insert. Both hold far more than a cover needs. Print a piece on your own printer and try. And draw the hole 0.1 mm wider, for it comes out smaller."],
        sources: [
          `K, tightening by feel (±35%) and what it says of spring washers: <a href="${NASA}">NASA's book on bolts</a>, RP-1228. It says that K may be 0.15 for steel too. For M3 in 8.8 one seller gives at most <a href="${MISUMI}">2254 N</a>.`,
          `The graph of the shaking: <a href="${ECCLES}">the thesis of W. Eccles</a>, M8 nuts with a pull of 15 kN. The lines are read from his graphs by eye. The 95% of thread lock are Pearce's (1973), as Eccles reports them. <a href="${LOCK}">Loctite's data sheet</a> warns about plastic.`,
          `Threads and holes in plastic: CNC Kitchen, <a href="${PETG}">PETG</a> and <a href="${PLA}">PLA</a>. 3.4 mm: <a href="${HOLES}">Get It Made</a>. A2-70: <a href="${STAINLESS}">ISO 3506-1</a>.`,
          "Assumed: µ 0.2 between the plates, µ 0.14 in the screw, and the 0.005 mm of sinking. This page computes the three parts of the hand's work, the stretching and the pressures.",
        ],
      },
    ],
    practice: [
      {
        name: "Ten turns",
        ask: "An M4 screw has a pitch of 0.7 mm. How many mm does it go in 10 turns?",
        how: "One turn is one pitch.",
        unit: "mm",
        replies: {
          right: "Right. 10 × 0.7 = 7 mm.",
          one: "That is near one turn. Here it is 10 turns: multiply by 10.",
          divided: "No, you divided. Each turn adds another 0.7 mm, so multiply.",
          three: "No, 0.5 mm is the pitch of an M3. That of an M4 is 0.7.",
          wrong: "No. 0.7 mm for each turn, and there are 10 turns.",
          empty: "Write a number.",
        },
      },
      {
        name: "How much pull",
        ask: "An M4 bolt is tightened with 1.2 N·m. K is 0.2. With how many N does it pull?",
        how: "F = T ÷ (K × d), and for an M4 d = 4 mm. Turn the mm into m first.",
        unit: "N",
        replies: {
          right: "Right. 1.2 ÷ (0.2 × 0.004) = 1500 N.",
          metres: "Nearly. The torque is in N·m, so d has to be in m too: 4 mm = 0.004 m.",
          friction: "K is missing. It stands below the line, multiplied by d.",
          three: "No, that is for a bolt 3 mm thick. For an M4 d = 0.004 m.",
          wrong: "No. First 0.2 × 0.004 = 0.0008. Then divide 1.2 by that.",
          empty: "Write a number.",
        },
      },
      {
        name: "A loose motor",
        ask: "Four screws hold a motor on a part of PLA, with their heads right on the plastic. Each Monday you tighten them, and by Friday they are loose again. What do you do?",
        how: "See in the picture what happens under the head.",
        options: ["Tighten them harder", "Put spring washers under the heads", "Put metal sleeves into the holes"],
        right: 2,
        replies: [
          "No, then the head presses even harder, and the plastic gives way faster. It takes a metal tube, so that the plastic is not pressed.",
          "No, it is flat once it is tight, and the plastic gives way under it too. It takes a metal tube, so that the plastic is not pressed.",
          "Right. With a sleeve the head sits on metal, so the pull stays. The plastic only has to keep its place.",
        ],
      },
      {
        name: "A cover",
        ask: "A printed cover has to be opened every week to change a battery. Which thread do you take?",
        how: "Little pulls at the cover. But the screw goes in and out 50 times a year.",
        options: ["A thread cut by the screw", "A brass insert", "A cut thread with thread lock"],
        right: 1,
        replies: [
          "No. Each time the screw wears the plastic thread a little, and turned too far it is gone at only 1 N·m. The thread of an insert is metal, so it can be opened again and again.",
          "Right. Its thread is metal, so it can be opened again and again, and turned too far it gives in last of all.",
          "No, thread lock can crack plastic, and you want to open it every week. The thread of an insert is metal, so it can be opened again and again.",
        ],
      },
    ],
    build: [
      {
        name: "What you need",
        title: "One bolt, two strips of carton",
        lines: [
          "Friction alone will hold a bottle. You find out how hard the bolt pulls, and how much of that it loses overnight. An M5 or M8 bolt will do too. Take washers 18 mm wide or more.",
          "We worked this part out by sums and thinking, and have not tried it ourselves. If something turns out differently, write it under Feedback.",
        ],
        warning: "Make the holes on the table, with a pencil and an eraser below. Do not hold the carton in your hand and push with the tip of the scissors.",
        ticks: ["Cut two strips of 6 × 20 cm. Make a hole for the bolt near the lower end of the first.", "Cut a slot 3 cm long near the upper end of the second, as wide as the bolt. Make a small hole for the string near its lower end."],
      },
      {
        name: "Ten turns",
        title: "How far does the nut go in 10 turns?",
        lines: ["The pitch of an M6 is 1 mm (M5: 0.8, M8: 1.25). Say first how far it will be, then measure."],
        ticks: [
          "Turn the nut on by hand for a few turns. Mark one corner of the nut with the pen.",
          "Measure how many mm it is from the head of the bolt to the nut, and write it down.",
          "Turn it exactly 10 turns towards the head. One turn is over each time the mark comes back to its place. Measure again.",
        ],
        ask: "What is the difference between the two?",
        unit: "mm",
        replies: {
          right: "Right, 10 mm in 10 turns. Half a mm more or less comes from the measuring.",
          one: "That is like one turn. Did you really turn it 10 times?",
          five: "That is like an M5: 10 × 0.8 = 8 mm. Is your bolt an M5? Then it is right. If not, count the turns again.",
          eight: "That is like an M8: 10 × 1.25 = 12.5 mm. Is your bolt an M8? Then it is right. If not, count the turns again.",
          wrong: "With an M6 it should be about 10 mm. Count the turns again, and measure from the head to the nut.",
          empty: "Write a number.",
        },
      },
      {
        name: "A quarter turn",
        title: "A bottle held by friction",
        warning: "The bottle may come down: cushion below it, feet away.",
        ticks: [

          "Put the bolt through both, at the slot's lower end, a washer on each side.",
          "Hold the bolt's head. Turn the nut until it touches, then a quarter turn more.",
          "Lay the first strip under the books, over the table's edge. Hang up the empty bottle, 5 cm above the cushion.",
          "Pour in water slowly until it slips. Weigh it, set the slider, note it.",
        ],
        sliders: { slips: "It slipped at" },
        formula: "{slips} g → the bolt pulls with about {squeeze} N",
        after: ["Never slips? Turn it back a bit. Slips empty? Tighter."],
        aside: ["How does the page find the pull?", "It divides the weight (in N) by 2 × µ, with a µ of 0.3, which is assumed. 2, because the strip rubs on both sides: on the other strip and on the washer.", "It is so little beside 1000 N because carton is soft: it gives way, and the bolt hardly stretches."],
      },
      {
        name: "Half a turn",
        title: "And if you turn it twice as far?",
        ticks: ["Loosen the bolt and push the strip up again, so that the bolt is at the lower end of the slot.", "Turn the nut until it just touches, then twice as far as before: half a turn instead of a quarter. Hang up the empty bottle."],
        ask: "When will it slip now? Say it first, then pour.",
        options: ["With less water than before", "With the same water", "With more water"],
        right: 2,
        replies: [
          "No, with more. Turned further, the carton is pressed more and the bolt pulls more, so friction holds more too. If it does not slip even with a full bottle, that is an answer as well: it holds still more.",
          "No, with more. Turned further, the carton is pressed more and the bolt pulls more, so friction holds more too. If it does not slip even with a full bottle, that is an answer as well: it holds still more.",
          "Right. Turned further, the carton is pressed more and the bolt pulls more, so friction holds more too. If it does not slip even with a full bottle, that is an answer as well: it holds still more.",
        ],
        remember: "nothing leaned on the bolt. Friction alone held the bottle.",
      },
      {
        name: "The next morning",
        title: "Leave it overnight",
        ticks: ["Loosen the bolt, push the strip up again, and do as at first: until the nut touches, then a quarter turn. Leave it without the bottle.", "The next day hang up the empty bottle, and do not touch the nut."],
        ask: "And now, compared with the first quarter turn?",
        options: ["It slips with more", "With the same", "It slips with less"],
        right: 2,
        replies: [
          "No, it should be less. All night the pressed carton slowly gives way, as PLA does, so the bolt pulls less. We guess a tenth to a third less. If it is under a tenth, it may be only the measuring: that is a result too.",
          "It may be, if the difference is small. We expect less: all night the pressed carton slowly gives way, as PLA does, so the bolt pulls less. We guess a tenth to a third less. If it is under a tenth, it may be only the measuring: that is a result too.",
          "Right, so we think too. All night the pressed carton slowly gives way, as PLA does, so the bolt pulls less. We guess a tenth to a third less. If it is under a tenth, it may be only the measuring: that is a result too.",
        ],
        remember: "what presses on something soft loses its pull. So look at your robot's screws again.",
      },
      {
        name: "If you like: an insert",
        title: "If you like: put in an insert",
        lines: ["Only with a printed piece and a soldering iron, the pen with a hot tip. The hole is 4.0 mm wide, and 1 mm deeper than the insert."],
        warning: "Iron and insert are hotter than 200 °C. Fingers away, the iron on its stand, no small child near. Do not breathe the fumes of melted plastic: open a window.",
        ticks: [
          "Fix the piece so that no hand holds it. Set the insert into the hole, a narrow end first, if it has one.",
          "Heat the iron, for PLA to 210 °C, and put its tip into the insert. Wait some seconds, almost without pressure.",
          "When it sinks by itself, keep it straight until its top is almost level.",
          "Put the iron on its stand. Press cold metal on top until it is level. Put in the screw after five minutes.",
        ],
        remember: "slowly, straight, and with almost no pressure. The heat does the work.",
      },
    ],
  },
};
