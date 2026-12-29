// Every word of this lesson, in both languages. The two say the same: whoever changes one changes the other.
//
//   [across:Across the way]      words that can be pressed: they do something in the picture
//   {viasWarm}                   a number that the picture gives back
//
// `right` names the reply that is right. `aside` is folded: a question that some will ask, and its answer.

const SHEET = "../datasheet/";
const WAY = "../heat-and-heat-sink/";
const INSIDE = "../inside-a-board/";
const TRACE = "../trace-width/";
const DRIVER = "https://www.ti.com/lit/ds/symlink/drv8833.pdf";
const LM = "https://www.ti.com/lit/ds/symlink/lm1117.pdf";
const INSIGHT = "https://www.ti.com/lit/pdf/snva419";
const EXPOSED = "https://www.ti.com/lit/pdf/snva183";
const POWERPAD = "https://www.ti.com/lit/pdf/slma002";
const MOTORS = "https://www.ti.com/lit/pdf/slva959";
const METRICS = "https://www.ti.com/lit/pdf/spra953";
const COVER = "https://jlcpcb.com/help/article/pcb-via-covering";

export const WORDS = {
  bn: {
    title: "Thermal via",
    names: {
      boards: ["A: via নেই", "B: বারোটা via"], off: "নিজেকে বন্ধ করল", thick: "copper আসলের চেয়ে মোটা করে আঁকা", slice: "copper মোটা করে আঁকা, বারোটার তিনটা via দেখা যায়", scale: "to scale", pad: "pad, 3 mm", ground: "ground", about: "প্রায় {n} °C", each: "প্রায় {n} °C/W",
      vias: "{n}টা via", one_via: "1টা via", chip: "chip", warm: "chip, °C", count: "কয়টা via", limit: "{n} °C-এ বন্ধ",
      places: ["chip", "তার নিচের copper", "ঠিক নিচের ground", "পুরো ground, গড়", "বাতাস"],
      legend: "ground, °C", side: "{n} × {n} mm", drag: "এখানে টানো", ways: "°C/W", copper: "copper, cm²", measured: "মাপা", ours: "আমাদের হিসাব", tab: "regulator", second: "দ্বিতীয় chip",
      joints: { holes: "solder নেমে যাচ্ছে", beside: "mask দিয়ে ঢাকা", filled: "ভরাট করে বন্ধ", loose: "solder নেই, মাঝে বাতাস" }, lengthwise: "লম্বালম্বি কাটা, তাই পাগুলো দেখা যায় না",
      whole: "চারদিকে জোড়া", spokes: "চারটা spoke-এ", part: "চারপাশের copper-এর একটা টুকরো",
      sheet: "DRV8833PWP", its: "তার datasheet-এ", own: "আমাদের board", another: "অন্য একটা chip, মাপা", stacks: ["2 layer", "4 layer", "4 layer, সবটা copper"], together: "মিলে {n} °C/W", single: "প্রতিটা {n} °C/W",
      pads: ["battery-র পা", "chip-এর pad", "via", "plug-এর পা"], bag: "গরম পানি", strips: ["ফালি নেই", "1টা ফালি", "4টা ফালি"], minute: "minute", above: "ওপর থেকে", side_on: "পাশ থেকে, কেটে দেখা", larger: "chip-টা বড় করে আঁকা", over: "{n} °C-এর বেশি", underside: "board-টা নিচ থেকে",
    },
    kit: { card: ["মোটা card", "বড় বাক্সের"], foil: ["রান্নার foil", "আর glue stick"], knife: ["Cutter, ruler", "চিরতে লাগবে"], bag: ["Freezer bag", "zip-সহ"], butter: ["মাখন", "সমান তিন টুকরো"], clock: ["ঘড়ি", "বা ফোন"] },
    learn: [
      {
        name: "দুটো board",
        title: "একই chip, দুটো board। কোনটা নিজেকে বন্ধ করে?",
        lines: [
          `এই chip-টা, <a href="${SHEET}?bn#learn-2">DRV8833PWP</a>, দুটো motor চালায়, প্রতিটায় 1 A। তার switch-গুলোয় 0.6 Ω, তাই 2 × 1 A × 1 A × 0.6 Ω = 1.2 W heat তার ভেতরেই থাকে। 150 °C-এ সে নিজেকে বন্ধ করে, আর robot থেমে যায়।`,
          "তার পেটের নিচে একটা ধাতুর pad, board-এ solder করা। Board-এর উল্টো পিঠে আস্ত এক পাত copper, ground। তফাত একটাই: B board-এ chip-এর নিচে copper-ওয়ালা বারোটা গর্ত আছে, <b>thermal via</b>।",
        ],
        ask: "কোনটা নিজেকে বন্ধ করে?",
        options: ["A", "B", "দুটোই", "কোনোটাই না"],
        right: 0,
        replies: [
          "ঠিক। আমাদের হিসাবে (computer-এর, screen 3 দেখো) A উঠত প্রায় 235 °C-এ, তাই তার অনেক আগেই সে বন্ধ। B থাকে প্রায় 105-এ। আসল board-এ দুটোই একটু ঠান্ডা থাকবে, তবু একটা বন্ধ, আরেকটা চলে।",
          "না, A। আমাদের হিসাবে (computer-এর, screen 3 দেখো) A উঠত প্রায় 235 °C-এ, তাই তার অনেক আগেই সে বন্ধ। B থাকে প্রায় 105-এ: তার heat via দিয়ে নিচের বড় copper-এ নেমে যায়।",
          "না, শুধু A। আমাদের হিসাবে সে উঠত প্রায় 235 °C-এ। B থাকে প্রায় 105-এ: তার heat via দিয়ে নিচের বড় copper-এ নেমে যায়।",
          "না, A করে। আমাদের হিসাবে সে উঠত প্রায় 235 °C-এ, তাই তার অনেক আগেই সে বন্ধ। B থাকে প্রায় 105-এ।",
        ],
        remember: "board-এর copper-ই chip-এর heat sink। Thermal via heat-কে সেখানে নিয়ে যায়।",
        aside: ["আমাদের motor switch-এও কি লাগবে?", "না। তার MOSFET-এ heat মাত্র 0.11 W, বাতাসের চেয়ে প্রায় 14 °C বেশি গরম হয়। তার পাশের তিনটা via আছে current-এর জন্য।"],
      },
      {
        name: "একটা কম্বল",
        title: "একটা কম্বল, আর তাতে একটা ফুটো",
        lines: [
          `নিচের copper হলো heat sink, কিন্তু মাঝখানে board, মানে FR-4। Copper তার চেয়ে 1300 গুণ ভালো heat বয়ে নেয়: 390 আর 0.3। তাই board একটা কম্বল, আর via তাতে ফুটো।`,
          `<a href="${WAY}?bn#learn-1">°C/W</a>-এর হিসাব তারের ohm-এর মতো, metre-এ: কত লম্বা ÷ (কত ভালো বয় × জায়গা)। [blanket:শুধু board], 3 × 3 mm, আর একটা via-র [one:শুধু copper]: 0.3 mm গর্তের দেয়াল, <a href="${TRACE}?bn#learn-7">খুলে বিছালে</a> 1 × 0.018 mm। 1.6 mm = 0.0016 m, 1 mm² = 0.000001 m²।`,
        ],
        sum: [["0.0016 ÷ (0.3 × 0.000009)", "= প্রায় 590 °C/W"], ["0.0016 ÷ (390 × 0.000000018)", "= প্রায় 230 °C/W"]],
        after: ["Via-র জায়গা 500 ভাগের মাত্র এক ভাগ, তবু সে ওই পুরো board-এর চেয়ে বেশি heat নেয়।"],
        remember: "FR-4 heat আটকায়। একটা via-ও 3 × 3 mm board-এর চেয়ে বেশি heat নেয়।",
        aside: ["0.3 আর 390-এর unit কী?", "W/m·K: 1 m লম্বা আর 1 m² চওড়া একটা টুকরোর এক মাথা অন্য মাথার চেয়ে 1 °C গরম হলে যত watt তার ভেতর দিয়ে যায়। K, kelvin, এখানে °C-এরই সমান। FR-4-এর জন্য লেখা পাওয়া যায় 0.23 আর 0.35, copper-এর জন্য 377 থেকে 400। আমরা নিয়েছি 0.3 আর 390।"],
      },
      {
        name: "একটার পর একটা",
        title: "একটা একটা করে via বসাও",
        lines: [
          "পাশাপাশি via heat ভাগ করে নেয়। দুটো দিয়ে যায় দ্বিগুণ, তাই তাদের °C/W অর্ধেক: <b>একটার °C/W ÷ কয়টা</b>।",
          "Board-এর ভেতর দিয়েও কিছু heat পাশে ছড়িয়ে নেমে যায়। তাই via ছাড়া chip ওঠে 235 °C-এ, তার বেশি নয়। প্রথম via-তে সে প্রায় 55 °C ঠান্ডা হয়।",
        ],
        ask: "আর বারো নম্বরটায়?",
        options: ["এটাতেও প্রায় 55 °C", "প্রায় 20 °C", "বড়জোর 2 °C"],
        right: 2,
        replies: [
          "না, বড়জোর 2 °C। এবার নিজে বসাও, আর রেখাটা দেখো। 3টায় chip একদম সীমার কাছে, 6টা থেকে হাতে জায়গা থাকে। Maker-ও বলে: ছোট chip-এ পাঁচ থেকে নয়টাই যথেষ্ট।",
          "না, আরও কম: বড়জোর 2 °C। এবার নিজে বসাও, আর রেখাটা দেখো। 3টায় chip একদম সীমার কাছে, 6টা থেকে হাতে জায়গা থাকে। Maker-ও বলে: ছোট chip-এ পাঁচ থেকে নয়টাই যথেষ্ট।",
          "ঠিক। এবার নিজে বসাও, আর রেখাটা দেখো। 3টায় chip একদম সীমার কাছে, 6টা থেকে হাতে জায়গা থাকে। Maker-ও বলে: ছোট chip-এ পাঁচ থেকে নয়টাই যথেষ্ট।",
        ],
        sliders: { vias: "Via" },
        after: ["আমাদের হিসাবে chip এখন <b>{viasWarm}</b>।"],
        remember: "প্রথম কয়েকটা via-তে অনেক লাভ, দশ নম্বরটায় প্রায় কিছুই না।",
        aside: ["এই সংখ্যাগুলো কোথা থেকে?", "আগের screen-এর 590 ধরে শুধু 3 × 3 mm, সোজা নিচে। আসলে heat পাশেও ছড়ায়, আর সেখানে বেশি জায়গা দিয়ে নামে। তাই via ছাড়া chip থেকে বাতাস পর্যন্ত মিলে প্রায় 180 °C/W: 1.2 W × 180 + 25 = 240, প্রায় 235-ই। এত পথ হাতে গোনা যায় না, তাই computer board-টাকে কয়েক হাজার ছোট ঘরে ভাগ করে হিসাব করেছে।"],
      },
      {
        name: "কোথায় আটকায়?",
        title: "দশ নম্বর via-তে লাভ নেই কেন?",
        lines: [
          `Heat পরপর চারটা ধাপ পার হয়, আর <a href="${WAY}?bn#learn-3">প্রতি ধাপে কিছু °C হারায়</a>: chip থেকে বের হতে, board পার হতে, ground-এ পাশের দিকে ছড়াতে, আর বাতাসে যেতে। চাপো:`,
          "[none:Via নেই]: chip বাতাসের চেয়ে প্রায় 210 °C গরম, আর তার 160-ই হারায় board পার হতে।",
          "[six:6টা via]: board পার হতে এখন মাত্র 35। নিচের ground-এ ছড়াতে লাগে প্রায় ততটাই: copper মাত্র 0.035 mm পুরু, আর 50 × 50 mm board-এর কিনারা 25 mm দূরে।",
          "[twelve:12টা via]: board পার হতে 20। এখন সবচেয়ে বেশি লাগে ground-এ ছড়াতে, 30, আর বাতাসে যেতে, 25। আরও via দিলে এ দুটো কমে না।",
        ],
        remember: "সব সময় সবচেয়ে বড় ধাপটা খোঁজো। একটা ধাপ ছোট হয়ে গেলে, ওখানেই আরও দিয়ে লাভ নেই।",
      },
      {
        name: "Ground বড় করো",
        title: "Ground-টা টেনে বড় করো",
        lines: ["বড় একটা board, 80 × 80 mm, বারোটা via। এবার উল্টো পিঠের copper: ছবিতে তার কোনা ধরে টানো, বা slider নাড়ো। যত গাঢ়, তত গরম। লাল ডোরা মানে board যা সয়, সেই 105 °C-এর বেশি। চারপাশে copper নেই।"],
        sliders: { side: "Ground-এর এক পাশ" },
        after: [
          "{side} × {side} mm-এ chip হয় <b>{sideWarm}</b>।",
          "বেশি copper মানে বাতাসে heat দেওয়ার বেশি জায়গা। কিন্তু কিনারায় heat পৌঁছায় কম, কারণ পথ লম্বা আর copper পাতলা। প্রায় 50 mm-এর পর আর তেমন কিছু বদলায় না।",
        ],
        remember: "via-র নিচে বড়, আস্ত এক পাত copper চাই।",
        aside: ["আর chip-এর নিজের পিঠে copper দিলে?", "Pad যদি ওখানেই একটা বড় pour-এ ছড়াতে পারে, via-তে প্রায় কিছু যায় আসে না: আমাদের হিসাবে via ছাড়া প্রায় 50 °C/W, বারোটায় 44। কিন্তু এই chip-এর দুই পাশে পা, আর trace-গুলোরও জায়গা লাগে। তাই তার heat-কে নিচেই যেতে হয়।"],
      },
      {
        name: "Maker যা মেপেছে",
        title: "এসব কি সত্যি? একজন maker মেপেছে",
        lines: [
          "LM1117 একটা ছোট regulator: বেশি volt থেকে কম volt বানায়, আর তাতে গরম হয়। Heat একটা চওড়া পা দিয়ে নিজের পিঠের copper-এই যায়, via ছাড়া। Maker তাকে ছয়টা board-এ মেপেছে:",
        ],
        sliders: { copper: "Board" },
        sum: [["মাপা, {cm} cm²", "{measured} °C/W"], ["আমাদের হিসাব", "{ours}"]],
        after: [
          "ধরনটা মেলে: শুরুতে অনেক লাভ, পরে কম। কিন্তু হিসাবটা বেশি বলে: copper বেশি হলে প্রায় 20%, কম হলে অনেক। তাই আসল board হিসাবের চেয়ে ঠান্ডা। “কোনটা ভালো” আর “কোথায় আটকায়”, সেটা সে ঠিক বলে, ঠিক কত °C, সেটা নয়।",
        ],
        remember: "হিসাব বলে কীসে লাভ। আসলে কত গরম, সেটা মেপে দেখতে হয়।",
        aside: ["হিসাবটা বেশি বলে কেন?", "আমরা ধরি, 1 °C তফাতে বাতাস প্রতি m² থেকে 10 W নেয়, সবখানে সমান। কিন্তু ছোট আর গরম জিনিসের গায়ে বাতাস দ্রুত ওঠে, তাই সেখান থেকে সে আরও বেশি নেয়।", "আর প্রথম screen-এর chip A? বাতাস সবখানে দ্বিগুণ নিলেও হিসাবে সে ওঠে প্রায় 220 °C-এ। সে বন্ধ হবেই।"],
      },
      {
        name: "কাটা আর প্রতিবেশী",
        title: "Chip-এর কাছ থেকে ground কেড়ে নেয় কে?",
        lines: [
          "Heat chip থেকে চারদিকে ছড়ায়। উল্টো পিঠের একটা trace ground-কে কেটে দেয়। [across:পথের আড়াআড়ি], দেয়ালের মতো: heat-কে ঘুরে যেতে হয়। [along:পথের বরাবর], chip-এর দিকে তাক করা: [whole:আস্ত ground]-এর মতোই, প্রায় 110 °C। কাটাটা সরাও:",
        ],
        sliders: { far: "Chip থেকে কাটা" },
        after: [
          "Chip: <b>{takenWarm}</b>।",
          "[second:আরেকটা chip], সমান গরম, 20 mm দূরে: দুটোই হয় প্রায় 130 °C। প্রত্যেকে heat দেয় এমন ground-এ, যেটা অন্যজন আগেই গরম করেছে।",
        ],
        remember: "গরম chip-এর কাছে heat-এর পথের আড়াআড়ি কাটা নয়, আরেকটা গরম chip-ও নয়।",
        aside: ["এটাও কি কেউ মেপেছে?", "হ্যাঁ, Texas Instruments, নিজেদের একটা board-এ: আড়াআড়ি কাটায় 5.5 °C বেশি গরম, বরাবর কাটায় 1.5 °C। আমাদের হিসাবে 15 পর্যন্ত, আর 1। প্রতিটা board আলাদা, কিন্তু কোনটা বেশি খারাপ, সেটা একই।"],
      },
      {
        name: "Solder গেল কোথায়?",
        title: "গর্তগুলো solder খেয়ে ফেলে",
        lines: [
          "বারোটা via-র ছয়টা pad-এর ঠিক নিচে। ওগুলো [holes:খোলা গর্ত] হলে solder গলে সেখানে নেমে যায়। গর্তে জায়গা 0.68 mm³, solder আছে মাত্র প্রায় 0.36 mm³। তখন chip-এর নিচে কম পড়ে।",
          "[beside:Solder-এর পাশে] দাও, একই copper-এ, solder mask-এ ঢাকা। ওই ছয়টা দিয়ে chip মাত্র প্রায় 5 °C বেশি গরম হয়।",
          "[filled:ভরাট করে বন্ধ]: factory গর্ত ভরে তার ওপর copper দেয়। খুব ভালো, কিন্তু প্রায়ই দাম বেশি।",
          "[loose:Solder-ই হয়নি]: pad আর board-এর মাঝে বাতাস। এমন একটা chip-এ maker-এর হিসাবে solder-সহ 32 °C/W, solder ছাড়া 55 থেকে 66। Heat তখন via পর্যন্তই ভালো পৌঁছায় না।",
        ],
        remember: "solder না থাকলে heat-এর পথও নেই। Via দাও solder-এর পাশে, বা ভরাট করা।",
        aside: ["Pad-এর নিচের গর্তগুলো mask দিয়ে ঢেকে দিলেই তো হয়?", "Solder-এর নিচে mask নিয়ে একই maker দুই কথা বলে। এক লেখায়: chip-এর দিক থেকে ঢেকে দাও। আরেকটা নতুন লেখায়: না দেওয়াই ভালো, নইলে solder-এ বাতাসের বুদবুদ থেকে যায়। তাই যে factory তোমার board solder করবে, তাকে জিজ্ঞেস করো, বা via solder-এর পাশে দাও। তাদের পরীক্ষায় 0.33 mm বা তার ছোট গর্ত ভালো করেছে।"],
      },
      {
        name: "Spoke",
        title: "এখানেও কি spoke?",
        lines: [
          "আবার সেই regulator, এবার 1 W-এ। তার চওড়া পা বড় একটা copper pour-এ solder করা। বাঁয়ে চারদিকে জোড়া, ডানে চারটা spoke-এ, মানে চারটা সরু সেতুতে ঝোলানো।",
          `<a href="${INSIDE}?bn#learn-8">“Board-এর ভেতরটা”</a>-য় হাতে solder করা একটা পায়ের জন্য spoke-ই ভালো ছিল।`,
        ],
        ask: "কোনটা বেশি ঠান্ডা থাকে?",
        options: ["চারদিকে জোড়া", "Spoke-এরটা", "সমান"],
        right: 0,
        replies: [
          "ঠিক: আমাদের হিসাবে প্রায় 105 °C, আর spoke-এ 130। তাহলে সেদিন spoke ভালো ছিল কেন? দুটোই ঠিক: ওখানে হাতের iron দিয়ে pad গরম করতে হয়, তাই heat থাকা চাই। এখানে জিনিসটা কাজের সময় নিজেই গরম হয়, তাই heat যাওয়া চাই।",
          "না, চারদিকে জোড়াটা: আমাদের হিসাবে প্রায় 105 °C, আর spoke-এ 130। তাহলে সেদিন spoke ভালো ছিল কেন? দুটোই ঠিক: ওখানে হাতের iron দিয়ে pad গরম করতে হয়, তাই heat থাকা চাই। এখানে জিনিসটা কাজের সময় নিজেই গরম হয়, তাই heat যাওয়া চাই।",
          "না, চারদিকে জোড়াটা ঠান্ডা থাকে: আমাদের হিসাবে প্রায় 105 °C, আর spoke-এ 130। তাহলে সেদিন spoke ভালো ছিল কেন? দুটোই ঠিক: ওখানে হাতের iron দিয়ে pad গরম করতে হয়, তাই heat থাকা চাই। এখানে জিনিসটা কাজের সময় নিজেই গরম হয়, তাই heat যাওয়া চাই।",
        ],
        remember: "হাতে solder করা পা: spoke। যে pad-এর heat বের করতে হবে, সে আর তার via: চারদিকে জোড়া।",
        aside: ["আর thermal via-গুলো নিজে?", "Maker বলে: ওগুলোও চারদিকে জোড়া দাও। আমাদের হিসাবে ওখানে spoke-এ বাড়ে মাত্র প্রায় 1 °C, কারণ via-র পাতলা দেয়াল তার চেয়ে অনেক বেশি আটকায়। তবু চারদিকে জোড়া দিতে কোনো খরচ নেই। আর এমন pad solder হয় কীভাবে? Oven-এ, সেখানে পুরো board-ই গরম হয়।"],
      },
      {
        name: "কার 40.5?",
        title: "Datasheet বলে 40.5 °C/W। তোমার জন্যও কি তাই?",
        lines: [
          "“Junction-to-ambient, 40.5 °C/W”, লেখে আমাদের chip-এর datasheet। মানে chip থেকে বাতাস পর্যন্ত। সংখ্যাটা এসেছে একটা test board থেকে। এমন board-এ সাধারণত চারটা layer থাকে, আর মাপ 76 × 114 mm।",
        ],
        ask: "দুই layer, 50 × 50 mm, বারোটা via: তুমি কত পাবে?",
        options: ["40.5-ই", "কম", "বেশি"],
        right: 2,
        replies: [
          "না, বেশি: আমাদের হিসাবে প্রায় 65, কারণ তোমারটায় copper কম। ছবির নিচে দেখো: অন্য একটা chip, একই chip তিনটা board-এ মাপা। শুধু board-এর copper-এর তফাতে 43.4 থেকে 25.5।",
          "না, বেশি: আমাদের হিসাবে প্রায় 65, কারণ তোমারটায় copper কম। ছবির নিচে দেখো: অন্য একটা chip, একই chip তিনটা board-এ মাপা। শুধু board-এর copper-এর তফাতে 43.4 থেকে 25.5।",
          "ঠিক: আমাদের হিসাবে প্রায় 65, কারণ তোমারটায় copper কম। ছবির নিচে দেখো: অন্য একটা chip, একই chip তিনটা board-এ মাপা। শুধু board-এর copper-এর তফাতে 43.4 থেকে 25.5।",
        ],
        remember: "বাতাস পর্যন্ত °C/W হলো chip আর board দুজনের সংখ্যা। তা দিয়ে chip-এর সাথে chip মেলাও। নিজের board-এর জন্য হিসাব করো, যেমন Build-এর শেষে, বা মাপো।",
        sources: [
          `Chip: <a href="${DRIVER}">DRV8833</a>, SLVSAR1E: গরমে সর্বোচ্চ 0.6 Ω, 150 °C, 4.8 আর 40.5 °C/W, pad আর copper-এর মাপ। কোন test board, সেটা সে লেখে না: 4 layer আর 76 × 114 mm হলো <a href="${METRICS}">প্রচলিত একটা</a>।`,
          `আবার Texas Instruments: <a href="${INSIGHT}">AN-2020</a>: কাটা, বাতাসের 10 W, FR-4-এর 0.23। <a href="${EXPOSED}">AN-1520</a>: এক chip তিন board-এ, মাপা; FR-4 0.35, copper 377। <a href="${POWERPAD}">SLMA002</a>: পাঁচ থেকে নয়টা via, solder, 32-এর জায়গায় 55 থেকে 66 (তাদের হিসাব)। <a href="${MOTORS}">SLVA959</a>: via চারদিকে জোড়া, ওপরে mask নয়।`,
          `<a href="${LM}">LM1117</a>, table 9-2, মাপা। ভরাট via: <a href="${COVER}">JLCPCB</a>, 10 November 2026-এর পাতা।`,
          "আমাদের হিসাব, মাপা নয়: বাকি সব °C আর °C/W। তাদের একটা board-এ 28.3 °C/W, আমাদের হিসাবে 34: বেশি, প্রায় সব সময়ের মতো। ধরে নেওয়া: দুই পিঠেই বাতাস প্রতি m² আর °C-তে 10 W নেয়, সব heat pad দিয়ে যায়, solder paste-এর অর্ধেক ধাতু, ঘর 25 °C। Robot-এর ভেতরে 40 হতে পারে: তাহলে 15 যোগ করো।",
        ],
      },
    ],
    practice: [
      {
        name: "পাশাপাশি via",
        ask: "0.3 নয়, 0.2 mm-এর সরু গর্ত: একটা via-তে 330 °C/W। এমন ছয়টা পাশাপাশি। মিলে কত?",
        how: "ওরা heat ভাগ করে নেয়।",
        unit: "°C/W",
        replies: {
          right: "ঠিক: 330 ÷ 6 = 55 °C/W। 1 W-এ নিচের ground ওপরের pad-এর চেয়ে 55 °C ঠান্ডা থাকে।",
          added: "না, সেটা হতো একটার পর একটা থাকলে। পাশাপাশি থাকলে প্রত্যেকে heat-এর একটা ভাগ নেয়, তাই কমে।",
          one: "না, এটা একটার একার। ছয়টা দিয়ে ছয় গুণ যায়।",
          wrong: "না। পাশাপাশি ছয়টা দিয়ে ছয় গুণ যায়। তাই 330 ÷ 6।",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "কোথায় আটকায়?",
        ask: "আরেকটা chip, 1 W, ছোট একটা board-এ। সে হয় 115 °C। আগে কী বদলাবে?",
        how: "দুই bar-এর মাঝে সবচেয়ে বড় ধাপটা খোঁজো।",
        options: ["আরও দশটা via", "আরও ভালো solder", "বড় board, বেশি copper"],
        right: 2,
        replies: [
          "না। Board পার হতে হারায় মাত্র 15 °C। পুরোটা চলে গেলেও থাকত 100। সবচেয়ে বড় ধাপটা খোঁজো।",
          "না। Chip থেকে বের হতে হারায় মাত্র 5 °C। সবচেয়ে বড় ধাপটা খোঁজো।",
          "ঠিক। 90 °C-এর মধ্যে 60-ই হারায় ground থেকে বাতাসে। এত ছোট board-এ দ্বিগুণ জায়গা দিলে সেটা প্রায় অর্ধেক হয়: 30 °C কম। একটা fan-ও কাজে লাগত।",
        ],
      },
      {
        name: "চারটা ground",
        ask: "চারটা board, একই chip, 1.2 W, নিচ থেকে দেখা। কোনটায় সে সবচেয়ে ঠান্ডা থাকে?",
        how: "সাদা বিন্দু মানে via। ধূসর জায়গায় copper নেই।",
        options: ["A: 12টা via, ছোট ground", "B: 12টা via, তিন দিকে কাটা", "C: 6টা via, আস্ত ground", "D: via নেই, আস্ত ground"],
        right: 2,
        replies: [
          "না। Via সব আছে, কিন্তু ওরা যায় মাত্র 15 × 15 mm একটা পাতে। সেখান থেকে heat বাতাসে যেতে পারে না: আমাদের হিসাবে প্রায় 185 °C।",
          "না। Heat নিচে ভালোই নামে, কিন্তু বের হতে পারে শুধু এক দিক দিয়ে: আমাদের হিসাবে প্রায় 150 °C।",
          "ঠিক, আমাদের হিসাবে প্রায় 120 °C। ছয়টা via আর চারদিকে খোলা পথ, পথ ছাড়া বারোটা via-র চেয়ে ভালো।",
          "না। Ground সুন্দর, কিন্তু heat সেখানে প্রায় পৌঁছায়ই না: আমাদের হিসাবে প্রায় 235 °C।",
        ],
      },
      {
        name: "কার spoke চাই?",
        ask: "Ground pour-এ চারটা pad। যাদের spoke চাই, সবগুলো চাপো।",
        how: "দুটো পা-ই হাতে solder করা হয়, iron দিয়ে। Chip-টা solder হয় oven-এ, আর কাজের সময় গরম হয়।",
        right: "both",
        replies: {
          none: "এখনো কিছু চাপা হয়নি।",
          some: "একটা ঠিক। কিন্তু আরও একটা আছে, যেটা হাতে solder হয়।",
          chip: "Chip-এর pad নয়: কাজের সময় তার heat বের হওয়া চাই। তাই চারদিকে জোড়া দাও।",
          via: "Via নয়: ওখানে কেউ solder করে না, আর তাকে heat নিয়ে যেতে হবে। তাই চারদিকে জোড়া দাও।",
          both: "ঠিক। দুটো পা iron দিয়ে গরম করা হয়, সেখানে heat pad-এই থাকা চাই। Chip আর via-র heat চলে যাওয়া চাই।",
        },
      },
    ],
    build: [
      {
        name: "যা লাগবে",
        title: "Chip-এর জায়গায় মাখন",
        lines: [
          "Card হলো board, foil হলো copper, আর foil-এর ফালি হলো via। Heat দেয় গরম পানির একটা bag। যেখানে মাখন আগে গলে, সেখানেই heat সবচেয়ে ভালো আসে। হাতে এটা এখনো কেউ করে দেখেনি।",
        ],
        warning: "কলের গরম পানি, সর্বোচ্চ 50 °C, ফুটন্ত কখনো নয়। Bag বন্ধ থাকবে, একটা থালায়, computer আর circuit board থেকে দূরে। Cutter চালাও আঙুলের উল্টো দিকে।",
        ticks: [
          "মোটা card, ভেতরে ঢেউ-ওয়ালা, প্রায় 4 mm পুরু, 18 × 8 cm।",
          "Aluminium foil, glue stick, cutter, ruler।",
          "Zip-ওয়ালা 1 litre-এর একটা freezer bag, আর একটা গভীর থালা।",
          "মাখন, বা chocolate। থাকলে একটা kitchen scale।",
          "একটা ঘড়ি আর একটা thermometer। Thermometer নেই? তাহলে এমন পানি, যাতে হাত রেখে দেওয়া যায়।",
        ],
      },
      {
        name: "তিনটা ঘর",
        title: "তিনটা ঘর: ফালি নেই, একটা, চারটা",
        lines: ["প্রতিটা ঘরে ওপরে আর নিচে 5 × 5 cm foil। তফাত শুধু ফালির সংখ্যায়।"],
        ticks: [
          "Card-এর ওপরে তিন টুকরো foil লাগাও, 5 × 5 cm, মাঝে 1 cm করে ফাঁক। উল্টো পিঠেও তাই, ঠিক তাদের নিচে।",
          "পাঁচটা ফালি বানাও: 4 × 6 cm foil, দুবার ভাঁজ করে 1 × 6 cm। তাতে প্রতিটায় চার পরত।",
          "মাঝের ঘরে সবকিছুর ভেতর দিয়ে 1 cm-এর একটা চির। ডানের ঘরে চারটা, মাঝখানের চারপাশে।",
          "প্রতিটা চিরে একটা ফালি ঢোকাও। দুই মাথা ভাঁজ করে foil-এর গায়ে চেপে সমান করো।",
        ],
        remember: "যে ফালি এক foil থেকে অন্য foil-এ যায়, সেটাই একটা thermal via।",
      },
      {
        name: "আগে বলো",
        title: "আগে বলো: কোনটা আগে গলবে?",
        lines: [
          "আমাদের হিসাবে মাখন পর্যন্ত উঠতে heat-এর পথ ফালি ছাড়া 33 °C/W, একটায় 23, আর চারটায় 14।",
        ],
        ask: "ফালি ছাড়া মাখন যতক্ষণে গলে, তার তুলনায় চারটা ফালিতে কতক্ষণে?",
        options: ["একই সময়ে", "প্রায় তিন ভাগের এক ভাগে", "প্রায় ত্রিশ ভাগের এক ভাগে"],
        right: 1,
        replies: [
          "না। 33-এর জায়গায় 14 মানে দ্বিগুণেরও বেশি heat ওঠে। আর বাতাস প্রতিটা মাখন থেকে কিছুটা নিয়ে যায়: যেখানে কম আসে, সেখানে হাতে থাকে আরও কম। তাই ফালি ছাড়া সময় লাগে প্রায় তিন গুণ।",
          "ঠিক। 33-এর জায়গায় 14 মানে দ্বিগুণেরও বেশি heat ওঠে। আর বাতাস প্রতিটা মাখন থেকে কিছুটা নিয়ে যায়: যেখানে কম আসে, সেখানে হাতে থাকে আরও কম। তাই প্রায় তিন গুণ। আমাদের আন্দাজ: ফালি ছাড়া 23 minute, একটায় 13, চারটায় 7।",
          "না, অতটা নয়। Heat-কে ফালিতে ঢুকতে হয়, বের হতে হয়, তারপর মাখনে যেতে হয়। তাই পথটা মাত্র দ্বিগুণের একটু বেশি সহজ, আর সময় প্রায় তিন ভাগের এক ভাগ।",
        ],

      },
      {
        name: "গলাও",
        title: "তিন টুকরো মাখন",
        lines: ["তিনটা টুকরো সমান হওয়া চাই। Scale নেই? এক টুকরো কেটে সমান তিন ভাগ করো, প্রতিটা coin-এর মতো বড় আর আঙুলের মতো পুরু।"],
        warning: "সর্বোচ্চ 50 °C। আগে sink-এর ওপর দেখে নাও, bag থেকে পানি পড়ে কি না।",
        ticks: [
          "Bag-এ গরম পানি, বাতাস বের করো, বন্ধ করো, থালায় শোয়াও।",
          "Card-টা তার ওপর। তিনটা ঘরই যেন bag ছুঁয়ে থাকে।",
          "প্রতিটা ঘরের মাঝখানে 5 g মাখন। ঘড়ি চালু করো।",
          "কোনটা কখন পুরো গলে গেল, লেখো। 30 minute পর থামো।",
        ],
        ask: "কোনটা আগে গলল?",
        options: ["চারটা ফালি", "একটা ফালি", "ফালি নেই", "সব একসাথে"],
        right: 0,
        replies: [
          "এমনই হওয়ার কথা: চার, তারপর এক, তারপর ফালি ছাড়া। আর দেখো: প্রথম ফালিটা যত সময় বাঁচিয়েছে, পরের তিনটার একেকটা তত বাঁচায়নি। ঠিক via-র মতো।",
          "তাহলে চারটার কয়েকটা ঠিকমতো লেগে নেই। দুই পিঠেই ওদের মাথা চেপে সমান করো, আর নতুন মাখন দিয়ে আবার করো।",
          "এমন হওয়ার কথা নয়। এই ঘরটা কি bag-এর গায়ে, আর বাকিগুলো বাতাসে ঝুলে? Card-টা আলতো করে চেপে দাও।",
          "তাহলে পানি বেশি গরম ছিল, বা card খুব পাতলা: heat এমনিতেই চলে যায়। আরেক পরত card নাও।",
        ],
        remember: "যত বেশি ধাতু এপার থেকে ওপারে যায়, heat তত আগে পৌঁছায়।",
      },
      {
        name: "আসলটা খোঁজো",
        title: "আসল board-এ thermal via খোঁজো",
        lines: ["“Board-এর ভেতরটা”-র সেই নষ্ট gadget-টা আছে? ছোট motor বা LED-র driver-এর নিচে এগুলো প্রায়ই থাকে।"],
        warning: "এগুলো কখনো খুলবে না: যা কিছু দেয়ালের socket-এ লাগে, charger বা power supply, flash-ওয়ালা camera, microwave, TV বা monitor। Plug খোলার পরেও ভেতরের capacitor-এ বিপজ্জনক charge থাকতে পারে। Lithium battery ভেতরে থাকলেও না: ফোন, earbud, power bank। বুঝতে পারছ না? তাহলে বন্ধই থাক।",
        ticks: [
          "Battery বের করো, তার খোলো। তারপর 10 minute অপেক্ষা।",
          "খোলো, আর board-টা নিচ থেকে দেখো।",
          "কাছাকাছি, সারি বেঁধে থাকা একদল ছোট গর্ত খোঁজো। অন্য পিঠে ঠিক ওখানেই একটা chip বসে।",
          "গোনো কয়টা। তাদের চারপাশের copper কি দূর পর্যন্ত যায়, নাকি কোনো trace কেটে দিয়েছে?",
        ],
        aside: ["Gadget নেই?", "Web-এ “DRV8833 breakout board”-এর ছবি খোঁজো। অনেক দোকান নিচ থেকেও দেখায়: মাঝখানে ছোট গর্তের একটা মাঠ।"],
      },
      {
        name: "তোমার নিজের chip",
        title: "এবার তোমার নিজের chip",
        lines: ["আমাদেরটার মতো বড় chip-এর জন্য, নিচে pad, board-এ দুই layer। তোমারটায় কত watt? Driver-এ প্রতি motor-এ current × current × Ω, linear regulator-এ হারানো volt × current। তিনটাই বসাও:"],
        sliders: { watts: "Heat", mine: "Via", wide: "Ground-এর এক পাশ" },
        sum: [["Chip থেকে বাতাস", "প্রায় {mineWay} °C/W"], ["25 °C + {watts} W × {mineWay}", "= {mineWarm}"]],
        after: [
          "150-এর নিচে নামাও: via বাড়ালে বেশি নামে, নাকি ground বাড়ালে? Robot-এর ভেতরে বাতাস 40 °C হতে পারে, তখন ফলে 15 যোগ করো।",
        ],
        remember: "আগে watt কমাও, তারপর সবচেয়ে বড় ধাপটা: via, না copper। আর শেষে thermometer।",
        sources: [
          "হিসাব করা, মাপা নয়। এখানে আমাদের দুটো হিসাব যোগ করা হয়, পুরো হিসাব থেকে তফাত বড়জোর 5%।",
          "ধরে নেওয়া, কেউ মাপেনি: card 0.06 W/m·K আর 4 mm পুরু, foil 0.015 mm, ফালিতে আর মাখনে ঢোকার পথ, মাখন গলে প্রায় 33 °C-এ, আর পানি ঘণ্টায় প্রায় 5 °C ঠান্ডা হয়।",
        ],
      },
    ],
  },
  en: {
    title: "Thermal vias",
    names: {
      boards: ["A: no vias", "B: twelve vias"], off: "switched off", thick: "copper drawn thicker than it is", slice: "copper drawn thicker, three of the twelve vias are seen", scale: "to scale", pad: "pad, 3 mm", ground: "ground", about: "about {n} °C", each: "about {n} °C/W",
      vias: "{n} vias", one_via: "1 via", chip: "chip", warm: "chip, °C", count: "vias", limit: "off at {n} °C",
      places: ["chip", "copper under it", "ground below it", "all ground, mean", "air"],
      legend: "ground, °C", side: "{n} × {n} mm", drag: "pull here", ways: "°C/W", copper: "copper, cm²", measured: "measured", ours: "our sum", tab: "regulator", second: "second chip",
      joints: { holes: "solder runs down", beside: "closed by the mask", filled: "filled and closed", loose: "air instead of solder" }, lengthwise: "cut lengthwise, so its legs are not seen",
      whole: "joined all round", spokes: "on four spokes", part: "a piece of the copper round it",
      sheet: "DRV8833PWP", its: "in its sheet", own: "our board", another: "one other chip, measured", stacks: ["2 layers", "4 layers", "4 layers, all copper"], together: "together {n} °C/W", single: "each {n} °C/W",
      pads: ["battery's leg", "chip's pad", "via", "plug's leg"], bag: "warm water", strips: ["no strip", "1 strip", "4 strips"], minute: "minutes", above: "from above", side_on: "from the side, cut open", larger: "chip drawn larger than it is", over: "over {n} °C", underside: "the board from below",
    },
    kit: { card: ["Card", "of a large box"], foil: ["Kitchen foil", "and a glue stick"], knife: ["Knife, ruler", "for slits"], bag: ["Freezer bag", "with a zip"], butter: ["Butter", "three equal bits"], clock: ["Clock", "or a phone"] },
    learn: [
      {
        name: "Two boards",
        title: "The same chip on two boards. Which one switches off?",
        lines: [
          `This chip, the <a href="${SHEET}?en#learn-2">DRV8833PWP</a>, drives two motors with 1 A each. Its switches have 0.6 Ω, so 2 × 1 A × 1 A × 0.6 Ω = 1.2 W of heat stay in it. At 150 °C it switches itself off, and the robot stands still.`,
          "Beneath it is a metal pad, soldered to the board. On the underside lies a whole sheet of copper, ground. The only difference: board B has twelve holes with copper in them below the chip, <b>thermal vias</b>.",
        ],
        ask: "Which one switches off?",
        options: ["A", "B", "Both", "Neither"],
        right: 0,
        replies: [
          "Right. By our sum (a computer's, see screen 3) A would get to about 235 °C, so it switches off long before. B stays at about 105. On real boards both stay a little cooler, but still one is off and one runs.",
          "No, A. By our sum (a computer's, see screen 3) A would get to about 235 °C, so it switches off long before. B stays at about 105: its heat gets down through the vias into the large copper.",
          "No, only A. By our sum it would get to about 235 °C. B stays at about 105: its heat gets down through the vias into the large copper.",
          "No, A does. By our sum it would get to about 235 °C, so it switches off long before. B stays at about 105.",
        ],
        remember: "the copper of the board is the chip's heat sink. Thermal vias lead the heat to it.",
        aside: ["Does our motor switch need some too?", "No. Its MOSFET makes only 0.11 W and gets about 14 °C warmer than the air. The three vias beside it are there for the current."],
      },
      {
        name: "A blanket",
        title: "A blanket with a hole in it",
        lines: [
          `The copper below is the heat sink, but between lies the board, FR-4. Copper leads heat 1300 times as well: 390 against 0.3. So the board is a blanket, and a via is a hole in it.`,
          `<a href="${WAY}?en#learn-1">°C/W</a> are worked out like the ohms of a wire, in metres: length ÷ (how well it leads × area). [blanket:Only the board], 3 × 3 mm, and [one:only the copper] of one via: the wall of its 0.3 mm hole, <a href="${TRACE}?en#learn-7">rolled out</a> 1 × 0.018 mm. 1.6 mm = 0.0016 m, 1 mm² = 0.000001 m².`,
        ],
        sum: [["0.0016 ÷ (0.3 × 0.000009)", "= about 590 °C/W"], ["0.0016 ÷ (390 × 0.000000018)", "= about 230 °C/W"]],
        after: ["With 1/500 of the area the via lets more heat through."],
        remember: "FR-4 holds heat back. One via lets more through than 3 × 3 mm of board.",
        aside: ["What is the unit of 0.3 and 390?", "W/m·K: so many watts go through a block 1 m long and 1 m² wide when one end is 1 °C warmer than the other. K, kelvin, is here the same as °C. For FR-4 one finds 0.23 and 0.35, for copper 377 to 400. We take 0.3 and 390."],
      },
      {
        name: "One after another",
        title: "Set one via after another",
        lines: [
          "Vias side by side share the heat. Two let through twice as much, so together they have half the °C/W: <b>the °C/W of one ÷ how many</b>.",
          "Some heat also spreads sideways in the board and gets down there. So without a via the chip gets to 235 °C, and not higher. The first via takes about 55 °C off.",
        ],
        ask: "And how much does the twelfth take off?",
        options: ["About 55 °C too", "About 20 °C", "Hardly 2 °C"],
        right: 2,
        replies: [
          "No, hardly 2 °C. Now set them yourself, and watch the line. With 3 the chip is just at its limit, from 6 on it has room. The maker says too: for a small chip five to nine are enough.",
          "No, even less: hardly 2 °C. Now set them yourself, and watch the line. With 3 the chip is just at its limit, from 6 on it has room. The maker says too: for a small chip five to nine are enough.",
          "Right. Now set them yourself, and watch the line. With 3 the chip is just at its limit, from 6 on it has room. The maker says too: for a small chip five to nine are enough.",
        ],
        sliders: { vias: "Vias" },
        after: ["By our sum the chip is now at <b>{viasWarm}</b>."],
        remember: "the first vias help much, the tenth hardly.",
        aside: ["Where do these numbers come from?", "The 590 of the last screen counts only 3 × 3 mm, straight down. In truth the heat also spreads sideways and gets down through a larger area. So without a via it is about 180 °C/W in all, from chip to air: 1.2 W × 180 + 25 = 240, or about 235. So many ways cannot be counted by hand, so a computer did it, with the board divided into some thousand small cells."],
      },
      {
        name: "Where does it stick?",
        title: "Why does the tenth via hardly help?",
        lines: [
          `The heat takes four steps in a row, and <a href="${WAY}?en#learn-3">the °C of each are lost one after another</a>: out of the chip, through the board, sideways through the ground, into the air. Press:`,
          "[none:No vias]: the chip is about 210 °C warmer than the air, and 160 of these get lost through the board.",
          "[six:6 vias]: only 35 through the board. Spreading in the ground below takes nearly as many: its copper is only 0.035 mm thick, and the edge of the 50 × 50 mm board is 25 mm away.",
          "[twelve:12 vias]: 20 through the board. Now most is lost in spreading, 30, and into the air, 25. More vias do not make these smaller.",
        ],
        remember: "always look for the largest step. Once it is small, more of the same does not help.",
      },
      {
        name: "The ground larger",
        title: "Pull the ground larger",
        lines: ["A larger board, 80 × 80 mm, with twelve vias. Now the copper on the underside: pull its corner in the picture, or use the slider. The darker, the warmer. Red stripes: more than the 105 °C that a board bears. Around it there is no copper."],
        sliders: { side: "Side of the ground" },
        after: [
          "With {side} × {side} mm the chip gets to <b>{sideWarm}</b>.",
          "More copper gives the heat more area to the air. But little of it gets to the edges: the way is long and the copper thin. From about 50 mm on hardly anything changes.",
        ],
        remember: "vias need a large, whole sheet of copper to lead to.",
        aside: ["And copper on the side of the chip?", "If the pad can run out into a large pour there, vias hardly matter: by our sum about 50 °C/W without any, 44 with twelve. But this chip has legs on both sides, and the traces need the room. So its heat has to go down."],
      },
      {
        name: "What a maker measured",
        title: "Is this true? A maker measured",
        lines: [
          "The LM1117, a regulator, makes fewer volts out of more and gets hot. A wide leg leads the heat into copper on its own side, without vias. Measured on six boards:",
        ],
        sliders: { copper: "Board" },
        sum: [["Measured, {cm} cm²", "{measured} °C/W"], ["Our sum", "{ours}"]],
        after: [
          "The shape agrees. But our sum is too high: with much copper by about 20%, with little by far. Real boards are cooler. Use it for “which is better” and “where does it stick”, not for °C.",
        ],
        remember: "a sum shows what helps. How warm it really gets, one measures.",
        aside: ["Why is the sum too high?", "We count that the air takes 10 W from each m² for 1 °C of difference, everywhere the same. But air rises faster along something small and hot, so there it takes more.", "And chip A on the first screen? Even if the air took twice as much everywhere, our sum gives about 220 °C. It does switch off."],
      },
      {
        name: "Cut and neighbour",
        title: "What takes the ground away from the chip?",
        lines: [
          "The heat spreads from the chip to all sides. A trace on the underside cuts the ground. [across:Across its way], like a wall: the heat has to go round. [along:Along its way], pointing at the chip: about 110 °C, as with a [whole:whole ground]. Move the cut:",
        ],
        sliders: { far: "From chip to cut" },
        after: [
          "Chip: <b>{takenWarm}</b>.",
          "[second:A second chip], just as hot, 20 mm away: both get to about 130 °C. Each heats a ground that the other has warmed already.",
        ],
        remember: "near a hot chip no cut across the way of the heat, and no second hot one.",
        aside: ["Has somebody measured this too?", "Yes, Texas Instruments on a board of their own: a cut across made it 5.5 °C hotter, one along 1.5 °C. By our sum it is up to 15 and 1. Every board is different, but the order is the same."],
      },
      {
        name: "Where is the solder?",
        title: "The holes drink the solder",
        lines: [
          "Six of the twelve vias lie right under the pad. If they are [holes:open holes], the melted solder runs down into them. They have room for 0.68 mm³, but there is only about 0.36 mm³ of solder. Then it is missing under the chip.",
          "[beside:Beside the solder], in the same copper, covered by the solder mask: with six there the chip gets only about 5 °C hotter.",
          "[filled:Filled and closed]: the factory fills the holes and puts copper on top. Very good, but it often costs more.",
          "[loose:Not soldered at all]: between pad and board there is air. For a similar chip its maker worked out 32 °C/W with solder, 55 to 66 without. The heat hardly gets to the vias.",
        ],
        remember: "no solder, no way for the heat. Vias beside the solder, or filled ones.",
        aside: ["May I just close the holes under the pad with mask?", "On mask under the solder the same maker says two things. One paper: cover them on the side of the chip. A newer one: better not, or air bubbles stay in the solder. So ask the factory that solders your board, or put the vias beside the solder. Holes of 0.33 mm or less did well in their trials."],
      },
      {
        name: "Spokes",
        title: "Spokes here too?",
        lines: [
          "The regulator again, with 1 W. Its wide leg is soldered to a large copper pour. On the left it is joined all round, on the right it hangs on four spokes, that is on four narrow bridges.",
          `In <a href="${INSIDE}?en#learn-8">“The inside of a board”</a> spokes were the better choice, for a leg that is soldered by hand.`,
        ],
        ask: "Which one stays cooler?",
        options: ["All round", "On spokes", "The same"],
        right: 0,
        replies: [
          "Right: by our sum about 105 °C, and 130 on spokes. Then why were spokes good that time? Both are right: there an iron has to heat the pad by hand, so the heat shall stay. Here the part itself gets hot while it works, so the heat shall go.",
          "No, all round: by our sum about 105 °C, and 130 on spokes. Then why were spokes good that time? Both are right: there an iron has to heat the pad by hand, so the heat shall stay. Here the part itself gets hot while it works, so the heat shall go.",
          "No, all round is cooler: by our sum about 105 °C, and 130 on spokes. Then why were spokes good that time? Both are right: there an iron has to heat the pad by hand, so the heat shall stay. Here the part itself gets hot while it works, so the heat shall go.",
        ],
        remember: "a leg soldered by hand: spokes. A pad that has to lose heat, and its vias: joined all round.",
        aside: ["And the thermal vias themselves?", "The maker says: join them all round too. By our sum spokes would cost only about 1 °C there, for the thin walls of the vias hold back far more. But all round costs nothing. And how does one solder such a pad? In an oven, where the whole board gets hot."],
      },
      {
        name: "Whose 40.5?",
        title: "The datasheet says 40.5 °C/W. Is that true for you?",
        lines: [
          "“Junction-to-ambient, 40.5 °C/W” says the datasheet of our chip: from the chip to the air. It was found on a test board. Such boards usually have four layers and are 76 × 114 mm large.",
        ],
        ask: "What do you get on two layers, 50 × 50 mm, with twelve vias?",
        options: ["40.5 too", "Less", "More"],
        right: 2,
        replies: [
          "No, more: by our sum about 65, for yours has less copper. Look below in the picture: another chip, one and the same, measured on three boards. From 43.4 to 25.5, only through the copper of the board.",
          "No, more: by our sum about 65, for yours has less copper. Look below in the picture: another chip, one and the same, measured on three boards. From 43.4 to 25.5, only through the copper of the board.",
          "Right: by our sum about 65, for yours has less copper. Look below in the picture: another chip, one and the same, measured on three boards. From 43.4 to 25.5, only through the copper of the board.",
        ],
        remember: "°C/W up to the air is a number of chip and board together. It compares chips. For your board work it out, as at the end of Build, or measure.",
        sources: [
          `Chip: <a href="${DRIVER}">DRV8833</a>, SLVSAR1E: 0.6 Ω at most when hot, 150 °C, 4.8 and 40.5 °C/W, pad and copper. It does not say which test board: 4 layers of 76 × 114 mm are <a href="${METRICS}">a usual one</a>.`,
          `Texas Instruments again: <a href="${INSIGHT}">AN-2020</a>: the cuts, air 10 W, FR-4 0.23. <a href="${EXPOSED}">AN-1520</a>: one chip on three boards, measured; FR-4 0.35, copper 377. <a href="${POWERPAD}">SLMA002</a>: five to nine vias, solder, 32 against 55 to 66 (worked out by them). <a href="${MOTORS}">SLVA959</a>: vias all round, no mask on them.`,
          `<a href="${LM}">LM1117</a>, table 9-2, measured. Filled vias: <a href="${COVER}">JLCPCB</a>, page of 10 November 2026.`,
          "Computed by us, not measured: all other °C and °C/W. A board of theirs, 28.3 °C/W, gives 34 in our sum: too much, as nearly always. Assumed: air takes 10 W for each m² and °C on both sides, all heat goes through the pad, half of the solder paste is metal, a room of 25 °C. In a robot it may be 40: add 15.",
        ],
      },
    ],
    practice: [
      {
        name: "Vias side by side",
        ask: "A via with a narrower hole, 0.2 mm and not 0.3, has 330 °C/W. How much do six side by side have together?",
        how: "They share the heat.",
        unit: "°C/W",
        replies: {
          right: "Right: 330 ÷ 6 = 55 °C/W. With 1 W the ground below is 55 °C cooler than the pad above.",
          added: "No, that would be one after another. Side by side each one carries only a part of the heat, so it gets less.",
          one: "No, that is one alone. Six let through six times as much.",
          wrong: "No. Six side by side let through six times as much. So 330 ÷ 6.",
          empty: "Write a number.",
        },
      },
      {
        name: "Where does it stick?",
        ask: "Another chip, 1 W, on a small board. It gets to 115 °C. What do you change first?",
        how: "Look for the largest step between two bars.",
        options: ["Ten more vias", "A better solder joint", "A larger board with more copper"],
        right: 2,
        replies: [
          "No. Through the board only 15 °C are lost. Even if they were all gone, it would still be 100. Look for the largest step.",
          "No. Out of the chip only 5 °C are lost. Look for the largest step.",
          "Right. 60 of the 90 °C are lost from the ground to the air. On so small a board twice the area nearly halves that: 30 °C less. A fan would help too.",
        ],
      },
      {
        name: "Four grounds",
        ask: "Four boards with the same chip and 1.2 W, seen from below. On which one does it stay coolest?",
        how: "White dots are vias. Where it is grey, there is no copper.",
        options: ["A: 12 vias, small ground", "B: 12 vias, a cut round three sides", "C: 6 vias, whole ground", "D: no vias, whole ground"],
        right: 2,
        replies: [
          "No. All vias, but they lead to a sheet of 15 × 15 mm. There the heat does not get into the air: about 185 °C by our sum.",
          "No. The heat gets down well, but out only through one side: about 150 °C by our sum.",
          "Right, about 120 °C by our sum. Six vias and a way out on all sides beat twelve vias without one.",
          "No. A fine ground, but the heat hardly gets to it: about 235 °C by our sum.",
        ],
      },
      {
        name: "Who wants spokes?",
        ask: "Four pads in the ground pour. Press all those that want spokes.",
        how: "Both legs are soldered by hand, with an iron. The chip is soldered in an oven, and gets hot while it works.",
        right: "both",
        replies: {
          none: "Nothing is pressed yet.",
          some: "One is right. But there is another that is soldered by hand.",
          chip: "Not the chip's pad: its heat has to get out while it works. So join it all round.",
          via: "Not the via: nobody solders there, and it shall carry off heat. So join it all round.",
          both: "Right. Both legs are heated with an iron, and there the heat shall stay in the pad. Chip and via shall lose theirs.",
        },
      },
    ],
    build: [
      {
        name: "What you need",
        title: "Butter instead of a chip",
        lines: [
          "Card is the board, foil the copper, and strips of foil are the vias. A bag of warm water gives the heat. Where the butter melts first, the heat gets through best. Nobody has tried this by hand yet.",
        ],
        warning: "Water from the tap, at most 50 °C, never boiling. The bag stays shut, on a plate, away from board and computer. With the knife cut away from your fingers.",
        ticks: [
          "Thick card, the kind with waves inside, about 4 mm, 18 × 8 cm.",
          "Aluminium foil, glue stick, knife, ruler.",
          "A freezer bag of 1 litre with a zip, and a deep plate for it.",
          "Butter, or chocolate. A kitchen scale, if there is one.",
          "A clock, and a thermometer. None? Then water in which you can keep your hand.",
        ],
      },
      {
        name: "Three fields",
        title: "Three fields: no strip, one, four",
        lines: ["Each field has foil of 5 × 5 cm above and below. Only the number of strips is different."],
        ticks: [
          "Glue three pieces of foil on the card, 5 × 5 cm, 1 cm apart. The same on the underside, right below them.",
          "Fold five strips: 4 × 6 cm of foil, folded over twice to 1 × 6 cm. So each has four layers.",
          "Middle field: one slit of 1 cm through everything. Right field: four slits, round its middle.",
          "Push a strip through each slit. Bend both ends over and press them flat onto the foil.",
        ],
        remember: "a strip that goes from foil to foil is a thermal via.",
      },
      {
        name: "Foretell",
        title: "First foretell: who melts first?",
        lines: [
          "By our sum the heat has 33 °C/W on its way up to the butter without a strip, 23 with one, and 14 with four.",
        ],
        ask: "How long does the butter take on four strips, compared with none?",
        options: ["Just as long", "About a third of the time", "About a thirtieth of the time"],
        right: 1,
        replies: [
          "No. 14 and not 33 means that more than twice as much heat gets up. And the air takes a little from every butter: where less arrives, even less is left. So without strips it takes about three times as long.",
          "Right. 14 and not 33 means that more than twice as much heat gets up. And the air takes a little from every butter: where less arrives, even less is left. So about three times. Our guess: 23 minutes without a strip, 13 with one, 7 with four.",
          "No, not that much. The heat has to get into the strips, out of them, and into the butter. So the way is only a little more than twice as easy, and it takes about a third of the time.",
        ],

      },
      {
        name: "Melt it",
        title: "Three bits of butter",
        lines: ["Three equal bits. No scale? Cut one slice into three: each as large as a coin, as thick as a finger."],
        warning: "At most 50 °C. First try over the sink whether the bag is tight.",
        ticks: [
          "Warm water into the bag, air out, close it, flat on the plate.",
          "The card on top. All three fields touch the bag.",
          "5 g of butter on each. Start the clock.",
          "Note when each is a puddle. Stop after 30 minutes.",
        ],
        ask: "Which one was first?",
        options: ["Four strips", "One strip", "No strip", "All together"],
        right: 0,
        replies: [
          "So it should be: four, then one, then none. And look: the first strip saved more time than each of the next three. Just like vias.",
          "Then some of the four strips do not touch well. Press their ends flat on both sides, and try again.",
          "That should not be. Does this field lie on the bag, and do the others hang in the air? Press gently on the card.",
          "Then the water was too warm or the card too thin: the heat gets through anyway. Take one more layer of card.",
        ],
        remember: "the more metal goes across, the sooner the heat arrives.",
      },
      {
        name: "Find real ones",
        title: "Look for thermal vias on a real board",
        lines: ["Do you still have the dead gadget from “The inside of a board”? A small motor or LED driver often has them."],
        warning: "Never open these: anything that plugs into the wall, a charger or a power supply, a camera with a flash, a microwave, a TV or a monitor. Even unplugged, the capacitors inside can hold a dangerous charge. Nor anything with a lithium battery inside: a phone, earbuds, a power bank. Not sure? Then leave it shut.",
        ticks: [
          "Take the cells out and the cable off. Then wait 10 minutes.",
          "Open it, and look at the board from below.",
          "Look for a group of tiny holes close together, in rows. On the other side a chip sits just there.",
          "Count them. Does the copper round them go on, or does a trace cut it off?",
        ],
        aside: ["No gadget?", "Look for pictures of a “DRV8833 breakout board” on the web. Many shops show it from below too: in the middle, a small field of holes."],
      },
      {
        name: "Your own chip",
        title: "Now your own chip",
        lines: ["For a chip as large as ours, with a pad beneath, on two layers. How many watts? In a driver current × current × Ω for each motor, in a linear regulator the volts lost × current. Set all three:"],
        sliders: { watts: "Heat", mine: "Vias", wide: "Side of the ground" },
        sum: [["From chip to air", "about {mineWay} °C/W"], ["25 °C + {watts} W × {mineWay}", "= {mineWarm}"]],
        after: [
          "Get it below 150: do more vias help more, or more ground? In a robot the air may have 40 °C, then add 15 to the result.",
        ],
        remember: "first fewer watts, then the largest step: vias or copper. And in the end the thermometer.",
        sources: [
          "Computed, not measured. Two of our sums are added here, which is at most 5% away from the full one.",
          "Assumed, nobody has measured it: card 0.06 W/m·K and 4 mm thick, foil 0.015 mm, the ways into the strips and into the butter, butter that melts at about 33 °C, and water that cools by 5 °C in an hour.",
        ],
      },
    ],
  },
};
