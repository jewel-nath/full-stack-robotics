// The words of this lesson, in both languages. How they are written: ../../docs/words.md

const RINGS = "https://www.euspen.eu/knowledge-base/ICE26126.pdf";
const HOLES = "https://www.mdpi.com/2076-3417/13/1/41";
const TABLE = "https://www.wevolver.com/article/h7-tolerance-explained-iso-286-hole-tolerance-charts";
const STACK = "https://www.wevolver.com/article/tolerance-stack-up-analysis-worst-case-vs-rss-methods";
const JTEKT = "https://koyo.jtekt.co.jp/en/support/bearing-knowledge/7-1000.html";
const HAIR = "https://bionumbers.hms.harvard.edu/bionumber.aspx?id=114258";
const MILL = "https://www.hubs.com/knowledge-base/how-design-parts-cnc-machining/";
const LASER = "https://www.pololu.com/docs/0J24/3";
const SIGNS = "https://www.gdandtbasics.com/flatness/";
const POUND = "https://www.royalmint.com/discover/uk-coins/coin-design-and-specifications/two-pound-coin/";
const EURO = "https://www.ecb.europa.eu/euro/coins/common/html/index.en.html";
const WIKI = "https://github.com/jewel-nath/robotics-wiki/blob/main/skills/cad-design-for-printing/SKILL.md#fits";
const [BEARING, MEAN, CAD] = ["../shaft-and-bearing/", "../mean-and-spread/", "../cad/"];

const sign = (d) => `<svg class="sign" viewBox="0 0 26 16" aria-hidden="true"><path d="${d}"/></svg>`; // as it stands on a drawing
const FLAT = sign("M8 2H25L18 14H1Z");
const SQUARE = sign("M3 14H23M13 14V1");
const PLACE = sign("M8 8a5 5 0 1 0 10 0a5 5 0 1 0 -10 0M4 8H22M13 0V16");

export const WORDS = {
  bn: {
    title: "Fits, tolerances and GD&T",
    names: {
      rings: "প্রতিটা দাগ একটা ring, আসলে কত mm চওড়া হয়েছে", drawn: "আঁকা: 10.00", holes: "print করা গর্ত: {from} থেকে {to}", good: "ভালো", thrown: "ফেলে দেওয়া: {n}",
      step: "এই scale-এর এক ঘর 10 µm = 0.01 mm", hole_zone: "গর্ত", shaft_zone: "shaft", pairs: "না দেখে তোলা 10 জোড়া", has_air: "{n}টায় ফাঁক আছে", too_thick: "{n}টা চেপে ঢোকাতে হয়", clearance: "Clearance fit", transition: "Transition fit", press: "Press fit",
      begins: "শুরু 0-তে", ends: "শেষ −5-এ", wide: "{n} µm চওড়া",
      axle: "ঘোরে, ফাঁক আছে", hub: "হাতে ঠেলে বসে", pin: "চেপে ঢোকানো, আর নড়ে না", seat: "পিছলে ঢোকে", lid: "প্রতি পাশে 0.2 mm", ring: "ring", air: "{n} µm ফাঁক", thick: "{n} µm বেশি মোটা",
      printer: "Printer", laser: "Laser", mill: "Mill", h7: "10 H7 গর্তটা", hair: "একটা চুল: প্রায় 0.07 mm", zone_printer: "± 0.1 থেকে ± 0.3 mm", zone_laser: "শুধু আলোর জন্যই 0.07 mm", zone_mill: "± 0.02 থেকে ± 0.1 mm", zone_h7: "0.015 mm চওড়া",
      tens: "ভুলগুলো 10 গুণ বড় করে আঁকা", room: "জায়গা: {n} mm", over: "{n} mm বেশি লম্বা", under: "{n} mm কম লম্বা", even: "ঠিক মাপে",
      robots: "প্রতিটা দাগ একটা robot, তার সারি কত mm সরে আছে", inside: "± 0.45", worst: "worst case",
      last: "শেষ গর্ত: ± {n} mm", zone: "হলুদ: গর্তের মাঝখান যেখানে যেখানে পড়তে পারে",
      hundred: "কতটা বাঁকা বা হেলানো, তা 100 গুণ বড় করে আঁকা", within: "গা-টা নিজের zone-এর ভেতরে", outside: "গা-টা zone থেকে বেরিয়ে গেছে",
      goes: "Screw ঢোকে", jams: "Screw আটকে যায়", beside: "নিজের জায়গা থেকে {n} mm পাশে", screw: "screw", back: "একটা তুলে নাও", face_a: "A: পেছনের গা", hole_b: "B: shaft-এর গর্ত",
      from_hole: "গর্ত থেকে গর্ত", from_edge: "বাঁ ধার থেকে", digits: "গর্ত থেকে গর্ত, বেশি digit দিয়ে",
      at: "ruler: {n}", down: "রাখো", eye: "চোখের আন্দাজে", stop: "ঠেকনা দিয়ে", sizes: "প্রতিটা দাগ একটা ফালি, mm", example: "একটা উদাহরণ, তোমার নয়", of: "10টার {n}টা", fifth: "পাঁচটা এক সারিতে", jig: "ঠেকনা", cut: "এখানে কাটো",
    },
    kit: { rule: ["একটা ruler", "mm দাগসহ, 30 cm লম্বা"], paper: ["দুটো কাগজ", "A4"], card: ["পাতলা card", "যেমন cereal-এর box"], tools: ["কাঁচি, চোখা pencil, tape", "কাটা, আঁকা, আটকানো"], coin: ["একটা গোল পয়সা", "25 থেকে 33 mm চওড়া"], cup: ["দুটো cup", "ফালিগুলো মেশাতে"] },
    learn: [
      {
        name: "10-এর ভেতরে 10",
        title: "10 mm-এর shaft কেন 10 mm-এর গর্তে ঢোকে না?",
        lines: [
          "তুমি আঁকলে 10 mm মোটা একটা গোল shaft আর 10 mm চওড়া একটা গর্ত, আর দুটোই print করলে। Shaft-টা ঢুকল না। ভুলটা কোথায়?",
          "কয়েকজন গবেষক একই drawing থেকে 100টা ring print করেছেন, বাইরে 10 mm চওড়া, আমাদের shaft-এর মতো। তারপর প্রতিটা মেপেছেন। ছবিতে এমন 100টা ring।",
        ],
        ask: "100টার কয়টা ঠিক 10.00 mm?",
        options: ["সবগুলো", "প্রায় অর্ধেক", "একটাও না"],
        right: 2,
        replies: [
          "না, একটাও নয়। তারা জড়ো হয় 9.88 mm-এর আশেপাশে, আর প্রতিটা একটু আলাদা।",
          "না, একটাও নয়। তারা জড়ো হয় 9.88 mm-এর আশেপাশে, আর প্রতিটা একটু আলাদা।",
          "ঠিক, একটাও নয়। তারা জড়ো হয় 9.88 mm-এর আশেপাশে, আর প্রতিটা একটু আলাদা।",
        ],
        after: [
          `<span class="later">Plastic ঠান্ডা হলে ছোট হয়ে যায়, আর তার সাথে গর্তও। অন্য গবেষকরা 10 mm-এর গর্ত এঁকে পেয়েছেন 9.71 থেকে 9.87, মানে 9.88-এর shaft-এর চেয়েও ছোট। তাই সে বেশির ভাগ সময় আটকে যায়। আর দুটোই ঠিক 10.00 হলেও মাঝে একটুও ফাঁক থাকত না।</span>`,
          `<span class="later">এই lesson-এর পরে তুমি বলতে পারবে, কোন মাপ কতটা এদিক-ওদিক হলেও জিনিসগুলো মেলে।</span>`,
        ],
        remember: "কোনো part-ই ঠিক তার মাপে হয় না। যে-ই বানাক, প্রতিটা একটু আলাদা।",
      },
      {
        name: "এত থেকে এত",
        title: "মাপ মানে একটা zone, একটা সংখ্যা নয়",
        lines: [
          "তাই বলতে হয়, মাপটা কত থেকে কত পর্যন্ত চলবে। এই printer ring বানায় 9.88 mm-এর আশেপাশে, তাই ধরো সেটাই আমরা চাই। কতটা এদিক-ওদিক চলবে?",
        ],
        sliders: { limit: "যতটা চলবে" },
        formula: "9.88 ± {limit}: 100টার {kept}টা ভালো",
        after: [
          "{low} থেকে {high} mm পর্যন্ত সব ভালো। Zone-টা {zone} mm চওড়া: এটাকেই বলে <b>tolerance</b>। লালগুলো ফেলে দেওয়া হয়। 100টা ভালো ring পেতে print করতে হয় প্রায় {printed}টা।",
          "সরু zone সব জায়গায় বেশি দামি: বেশি ফেলে দিতে হয়, বেশি মাপতে হয়, আর লাগে আরও ধীর বা আরও ভালো machine।",
        ],
        remember: "জিনিসটা যতটা সইতে পারে, tolerance ততটাই চওড়া দাও। সরু মানে খরচ।",
      },
      {
        name: "দুটো zone",
        title: "ঢুকবে কি? দুটো zone-কে জিজ্ঞেস করো",
        lines: [
          "ধাতুর একটা গর্তের zone আছে, shaft-এরও আছে: ছবির বাক্স দুটো, বিশাল বড় করে, <b>µm</b>-এ, মানে micrometre। 1 µm = 0.001 mm, আর একটা চুল প্রায় 70 µm। 0 মানে ঠিক 10 mm, তাই −20 মানে 9.980 mm। Shaft-গুলো মোটা করো:",
        ],
        sliders: { shift: "সবচেয়ে সরু shaft" },
        after: [
          "[clear:Clearance fit]: shaft-এর zone নিচে। সব shaft সব গর্তে ঢোকে, ফাঁক রেখে, যেমন পকেটে হাত।",
          "[trans:Transition fit]: zone দুটো কিছুটা একই জায়গায়। এক জোড়ায় ফাঁক থাকে, পরের জোড়া চেপে ঢোকাতে হয়।",
          "[press:Press fit]: shaft-এর zone ওপরে। সব shaft বেশি মোটা, চেপে ঢোকাতে হয়, তারপর নিজেই ধরে থাকে, যেমন কলমের ঢাকনা।",
        ],
        remember: "সংখ্যা দুটো নয়, zone দুটো মেলাও: নিচে, মেশানো, নাকি ওপরে।",
      },
      {
        name: "10 H7/g6",
        title: "10 H7/g6 কীভাবে পড়ে?",
        lines: [
          "প্রতিবার কেউ লেখে না “shaft 9.986 থেকে 9.995 mm”। তার একটা ছোট রূপ আছে, আর তার সংখ্যাগুলো থাকে একটা table-এ। প্রতিটা অংশ চাপো:",
          "[size:10]: মাপটা mm-এ, scale-এর 0।<br>[hole:H]: গর্তের zone কোথায় বসে। বড় হাতের অক্ষর মানে সব সময় গর্ত, আর H শুরু হয় ঠিক 0-তে।<br>[seven:7]: সেটা কত চওড়া, এখানে 15 µm।<br>[shaft:g]: shaft-এর zone কোথায় বসে। ছোট হাতের অক্ষর মানে সব সময় shaft, আর g শেষ হয় 0-র 5 µm নিচে।<br>[six:6]: সেটা কত চওড়া, এখানে 9 µm। সংখ্যা যত ছোট, zone তত সরু।",
        ],
        sum: [["মোটা shaft, সরু গর্ত", "0 − (−5) = 5 µm ফাঁক"], ["সরু shaft, চওড়া গর্ত", "15 − (−14) = 29 µm ফাঁক"]],
        remember: "অক্ষর বলে zone কোথায়, সংখ্যা বলে কত চওড়া।",
        aside: ["Table-টা কোথায়?", `<a href="${TABLE}">এখানে একটা</a>। তোমার মাপের সারিটা খোঁজো: shaft মোটা হলে zone-ও চওড়া হয়। 20 mm-এ H7 আর 15 নয়, 21 µm চওড়া।`],
      },
      {
        name: "কোন fit",
        title: "কোন কাজে কোন fit?",
        lines: ["আগে জিজ্ঞেস করো: এটা কি ঘুরবে, আবার খুলবে, নাকি থেকে যাবে?"],
        after: [
          "[axle:যে shaft ঘোরে]: 10 H7/g6। সব সময় 5 থেকে 29 µm ফাঁক, তেলের জায়গাও হয়।",
          "[hub:যে চাকা আবার খোলে]: 10 H7/h6। h শেষ হয় 0-তে: 0 থেকে 24 µm ফাঁক। হাতে ঠেলে বসে, ধরে রাখে একটা screw।",
          "[pin:যে pin থেকে যায়]: 10 H7/p6। H7 যেখানে শেষ, p সেখানে শুরু: 0 থেকে 24 µm বেশি মোটা, তাই চেপে ঢোকে।",
          `[seat:ধাতুর ঘরে bearing]: 22 H7, বাইরে 22 mm চওড়া bearing-এর জন্য। সে নিজে 0 থেকে 9 µm ছোট, তাই পিছলে ঢোকে: <a href="${BEARING}?bn#learn-7">যেটা ধরা থাকে না</a>, তার মতোই।`,
          `[lid:Print করা ঢাকনা]: অক্ষর নয়, প্রতি পাশে 0.2 mm ফাঁক, মোট 0.4। Print করা ঘরে bearing বসাতে <a href="${BEARING}?bn#learn-10">তিনটা ring print করে দেখো</a>।`,
        ],
        remember: "যা ঘোরে, তার ফাঁক লাগে। যা নিজে নিজে ধরে থাকবে, তাকে একটু বেশি মোটা হতে হয়।",
      },
      {
        name: "কে বানাতে পারে",
        title: "এত সরু zone কে বানাতে পারে?",
        ask: "10 H7 গর্তের zone 15 µm, মানে 0.015 mm। সস্তা একটা printer কি এমনিতেই সেটা বানাতে পারে?",
        options: ["হ্যাঁ, drawing-এ H7 লেখা থাকলে", "না, তার part অনেক বেশি এদিক-ওদিক হয়"],
        right: 1,
        replies: [
          "না। Drawing যা-ই বলুক, তার part 0.1 থেকে 0.3 mm পর্যন্ত সরে যায়।",
          "ঠিক। Drawing যা-ই বলুক, তার part 0.1 থেকে 0.3 mm পর্যন্ত সরে যায়।",
        ],
        after: [
          `<span class="later"><b>Printer</b>: ± 0.1 থেকে ± 0.3 mm, বলেন ওই গবেষকরাই।<br><b>Laser</b>: তার আলো 0.18 থেকে 0.25 mm পোড়ায়, বলে একটা দোকান। তাতেই 0.07 mm তফাত।<br><b>Mill</b>, ঘুরন্ত দাঁত যা ধাতু চাঁছে: ± 0.1 mm স্বাভাবিক, ± 0.02 সম্ভব, বলে এক company।<br><b>Reamer</b>: H7 এভাবেই হয়। আগে একটু ছোট করে drill, তারপর ঠিক এই মাপের জন্য বানানো এই দাঁত বাকিটা চেঁছে নেয়।</span>`,
          `<span class="later">তোমার printer আলাদা। 10.0, 10.1, 10.2 mm গর্তের ring print করো, shaft ঢুকিয়ে দেখো, যেটা মেলে সেটাই আঁকো।</span>`,
        ],
        remember: "Machine-এর tolerance চেয়ে পাওয়া যায় না, মেপে জানতে হয়। তাই আগে একটা test ring।",
        aside: [`<span class="later">Printer কি কখনোই পারে না?</span>`, "পারে। ওই গবেষকরাই মেপেছেন, drawing আর printer শুধরেছেন, আর সেটা দুবার করেছেন। শেষে তাদের ring এমন সরু zone-এর ভেতরেই ছিল। তবে তাদের ছিল খুব ভালো printer আর মাপার আলাদা machine।"],
      },
      {
        name: "পাঁচটা এক সারিতে",
        title: "পাঁচটা ভুল মিলে কত হয়?",
        lines: [
          "Robot-এর দুই দেয়ালের মাঝে পাঁচটা part এক সারিতে, যেমন এক shaft-এ gear আর bearing। প্রতিটা 30 mm লম্বা, আর ± 0.2 mm এদিক-ওদিক হতে পারে।",
          "সবগুলো যদি হয় [long:বেশি লম্বা], সবগুলো [less:কম লম্বা], বা [mixed:মেশানো]?",
        ],
        sliders: { count: "সারিতে কয়টা part" },
        formula: "worst: {count} × 0.2 = {worst} mm",
        after: [
          "সবগুলো নিজের সীমায়, আর সবগুলো এক দিকে: এটাই <b>worst case</b>। তখন ভুলগুলো সোজা যোগ হয়।",
          "{worst} mm বেশি জায়গা রাখলে, মানে {room} mm, কখনো আটকাবে না। কিন্তু সবগুলো কম লম্বা হলে সারিটা মাত্র {row} mm: {double} mm খালি থাকে, আর সে খটখট করে।",
        ],
        remember: "Worst case-এ সব ভুল সোজা যোগ হয়।",
      },
      {
        name: "200টা robot",
        title: "আসল robot-গুলো কতটা সরে?",
        lines: ["আমরা 200টা robot বানাই। প্রতিটার জন্য বড় একটা বাক্স থেকে না দেখে পাঁচটা part তুলি, আর সারিটা মাপি। 0 মানে ঠিক 150 mm।"],
        ask: "প্রায় সব সারি কোথায় পড়ে?",
        options: ["± 1.0 mm-এর কাছে", "± 0.45 mm-এর ভেতরে", "ঠিক 0-তে"],
        right: 1,
        replies: [
          "না। তার জন্য পাঁচটাকেই নিজের সীমায় থাকতে হতো, আর সবগুলোকে এক দিকে। সেটা খুব কম হয়: এখানে 200টার একটাও নয়।",
          "ঠিক। কোনোটা বেশি লম্বা, কোনোটা কম, আর তারা একে অন্যকে কিছুটা কেটে দেয়।",
          "না, তারা একে অন্যকে শুধু কিছুটা কাটে। অনেক সময় তিনটা বা চারটা একই দিকে সরে থাকে।",
        ],
        after: [
          `<span class="later"><a href="${MEAN}?bn#learn-7">চারটার mean</a> ছড়াত একটার অর্ধেক। তাদের যোগফল সেই mean-এর 4 গুণ, তাই সে ছড়ায় একটার 2 গুণ, মানে √4। পাঁচটা ছড়ায় √5 = 2.24 গুণ: √5 × 0.2 = 0.45 mm।</span>`,
          `<span class="later">কিন্তু শুধু যদি ভুলগুলো হয় [centred:দুই দিকেই]। এবার part-গুলো print করা, আর ring-গুলোর মতো [shifted:সবগুলো প্রায় 0.12 কম]। একা একা প্রতিটা ± 0.2-এ পাশ করে। কিন্তু কিছুই কাটে না, তাই সারিগুলো সরে প্রায় 5 × 0.12 = 0.6 mm।</span>`,
        ],
        remember: "দুই দিকের ভুল যোগ হয় root দিয়ে, আর সবার একই offset যোগ হয় পুরোটা।",
        aside: [`<span class="later">কোনটা ধরে design করব?</span>`, "Part কম হলে, বা কারও লাগতে পারে এমন হলে worst case। Part অনেক হলে root, যদি মেপে দেখে থাকো যে তারা দুই দিকেই ছড়ায়।", "Part-গুলোর সীমা আলাদা হলে: প্রতিটার square করো, যোগ করো, তারপর root নাও। এখানে √(5 × 0.04) = 0.45।", "আমরা ± 0.2 ধরেছি তিন spread। যদি সেটা মাত্র দুই spread হয়, 100টার প্রায় 5টা সারি 0.45-এর বাইরে পড়ে।"],
      },
      {
        name: "একটা datum",
        title: "আগেরটা থেকে, নাকি সব এক ধার থেকে?",
        lines: [
          "একটা পাতে পাঁচটা গর্ত, 30 mm পরপর। যে বানায়, সে প্রতিটা গর্ত মেপে বসায়, আর প্রতিবার ± 0.2 mm পর্যন্ত ভুল হয়।",
          "[chain:প্রতিটা আগের গর্ত থেকে], প্রথমটা ধার থেকে। নয়তো [datum:সবগুলো ধার থেকে]।",
        ],
        after: [
          "আগেরটা থেকে মাপলে প্রতিটা গর্ত তার আগের সবগুলোর ভুল পায়। পঞ্চমটা সরতে পারে 5 × 0.2 = 1.0 mm। ধার থেকে মাপলে প্রতিটার শুধু নিজের 0.2।",
          `যে ধার, গা বা গর্ত থেকে সব মাপা হয়, তার নাম <b>datum</b>। Drawing-এ তার পাশে বাক্সে একটা অক্ষর থাকে, যেমন A। <a href="${CAD}?bn#learn-4">CAD</a>-এ সেটা ছিল shaft-এর 0।`,
        ],
        remember: "একটা datum বেছে নাও, আর সব মাপো সেখান থেকে।",
        aside: ["আর এক গর্ত থেকে পরেরটা?", "সেখানে দুটো ভুল মেলে, তাই worst case-এ ± 0.4। দুটো গর্তকে যদি একে অন্যের সাথে মিলতে হয়, যেমন এক motor-এর দুটো screw, তাহলে ঠিক সেই distance-টাই লিখে দাও।"],
      },
      {
        name: "মাপ ঠিক, আকার ভুল",
        title: "মাপ ঠিক, তবু বাঁকা",
        lines: [
          "এই [flat:plate] সব জায়গায় 3.0 mm মোটা, তবু বাঁকা। এই [square:দেয়াল] ঠিক মোটা, কিন্তু হেলে আছে।",
          "তার জন্য আছে <b>GD&T</b>, geometric dimensioning and tolerancing। বাক্সগুলোতে থাকে চিহ্ন, তার zone কত চওড়া, আর datum।",
        ],
        sliders: { bent: "কতটা ভুল" },
        after: [
          `${FLAT} 0.1 <b>flatness</b>: পুরো গা, মোটা দাগটা, থাকবে 0.1 mm দূরের দুটো সমান তলের মাঝে। নইলে motor বাঁকা হয়ে বসে।`,
          `${SQUARE} 0.1 A <b>perpendicularity</b>: একই কথা, তবে তল দুটো datum A-র সাথে সমকোণে। নইলে দেয়ালের bearing হেলে, আর চাকাও।`,
        ],
        remember: "মাপ বলে কত মোটা। সমান আর সোজা কি না, সেটাও আলাদা করে বলতে হয়।",
      },
      {
        name: "নিজের জায়গায়",
        title: "গর্তটা কি নিজের জায়গায়?",
        lines: [
          `আবার <a href="${CAD}?bn#learn-8">motor-এর holder</a>: গর্ত 3.4 mm চওড়া, screw 3 mm, আর screw কোথায় দাঁড়াবে তা ঠিক করে motor। গর্তটা টানো, বা arrow key চাপো।`,
          "3.4 − 3 = 0.4 mm ফাঁক, মানে প্রতি পাশে 0.2। গর্তের মাঝখান, মানে ফোঁটাটা, 0.2 mm-এর বেশি না সরলে screw ঢোকে: [round:একটা circle]-এর ভেতরে, Ø 0.4 mm। Ø বলে circle কত চওড়া। পাশে আর ওপরে ± 0.2 লিখলে হতো [box:একটা square]। তার কোনা 0.28 mm দূরে, কারণ কোনাকুনি পথ লম্বা। নিয়মে চলে, তবু আটকায়।",
        ],
        after: [
          `${PLACE} Ø 0.4 A B <b>position</b>: চিহ্ন, circle কত চওড়া, আর কোন datum থেকে মাপা: A, motor-এ লাগা গা, আর B, shaft-এর গর্ত। এটা না লিখলে একটা screw ঢোকে, পরেরটা ঢোকে না।`,
        ],
        remember: "এখন তুমি প্রতিটা মাপ, গা আর গর্তের জন্য বলতে পারো কতটা সরলেও সব মেলে।",
        sources: [
          `100টা ring, 0.12 mm ছোট আর spread 0.03 থেকে 0.04, printer-এর ± 0.1 থেকে ± 0.3, আর যে আরও ভালোও হয়: <a href="${RINGS}">Byczuk ও অন্যরা, euspen 2026</a>, তাদের মাপা। আমাদের 100টা ring এই দুটো সংখ্যা দিয়ে একটা random generator বানিয়েছে, তাদের নিজের ring নয়।`,
          `10 mm-এর print করা গর্ত, printer বারোভাবে সাজিয়ে, 9.71 থেকে 9.87 mm: <a href="${HOLES}">Applied Sciences 13, 41</a>, তাদের মাপা।`,
          `H7, g6, h6, k6, p6 আর কোনটা কোন কাজে: <a href="${TABLE}">Wevolver</a>, ISO 286 থেকে। Bearing-এর বাইরের ring: <a href="${JTEKT}">JTEKT</a>। চুল, 60 থেকে 80 µm: <a href="${HAIR}">BioNumbers</a>। Print করা ঢাকনার 0.2 mm: <a href="${WIKI}">Robotics Wiki</a>।`,
          `Mill: <a href="${MILL}">Protolabs Network</a>। Laser: <a href="${LASER}">Pololu</a>। Worst case আর root: <a href="${STACK}">Wevolver</a>। চিহ্ন তিনটা: <a href="${SIGNS}">GD&T Basics</a>।`,
          "30 mm-এর part, holder, মাপগুলো যে একটা bell বানায়, আর ± 0.2 যে তিন spread: এগুলো ধরে নেওয়া। 200টা robot, 0.45, 0.6 আর 0.28 mm এই page হিসাব করে।",
        ],
      },
    ],
    practice: [
      {
        name: "20 H7/k6",
        ask: "20 H7/k6। 20 mm-এর জন্য table বলে: H7 হলো 0 থেকে +21 µm, k6 হলো +2 থেকে +15 µm। এটা কোন fit?",
        how: "আগে সবচেয়ে মোটা shaft, সবচেয়ে সরু গর্তে। তারপর সবচেয়ে সরু shaft, সবচেয়ে চওড়া গর্তে।",
        options: ["Clearance fit", "Transition fit", "Press fit"],
        right: 1,
        replies: [
          "না। সবচেয়ে মোটা shaft +15, সবচেয়ে সরু গর্ত 0: shaft 15 µm বেশি মোটা। উল্টোটায় ফাঁক থাকে 21 − 2 = 19 µm। কখনো এমন, কখনো তেমন: transition fit।",
          "ঠিক। একদিকে 15 µm বেশি মোটা, অন্যদিকে 21 − 2 = 19 µm ফাঁক। কখনো এমন, কখনো তেমন।",
          "না। সবচেয়ে সরু shaft +2, সবচেয়ে চওড়া গর্ত +21: ফাঁক থাকে 19 µm। শুধু উল্টোটায় shaft 15 µm বেশি মোটা। কখনো এমন, কখনো তেমন: transition fit।",
        ],
      },
      {
        name: "তিনটা এক সারিতে",
        ask: "তিনটা part এক সারিতে: 40 ± 0.1, 12 ± 0.3 আর 25 ± 0.1 mm। Worst case-এ সারিটা কত mm সরতে পারে?",
        how: "তিনটাই নিজের সীমায়, আর তিনটাই এক দিকে।",
        unit: "mm",
        replies: {
          right: "ঠিক। 0.1 + 0.3 + 0.1 = 0.5 mm। তার অর্ধেকের বেশি আসে একটা part থেকে। সারিটা আরও নিখুঁত চাইলে শুরু করো সেটা দিয়ে।",
          usual: "বেশির ভাগ সময় এমন হয়, root দিয়ে। Worst case-এ তারা সোজা যোগ হয়।",
          largest: "এটা তিনটার সবচেয়ে বড়টা। বাকি দুটোও তার সাথে যোগ হয়।",
          both: "এটা সবচেয়ে ছোট সারি থেকে সবচেয়ে লম্বা সারি পর্যন্ত। প্রশ্ন হলো এক দিকে কতটা সরে।",
          long: "এটা সারিটা কত লম্বা। প্রশ্ন হলো সেটা কতটা সরতে পারে: ±-এর পরের সংখ্যাগুলো দেখো।",
          wrong: "না। প্রতিটা ±-এর পরে যা লেখা, সেগুলো যোগ করো।",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "চাকা পিছলায়",
        ask: "একটা চাকা shaft-এ শুধু ঠেলে বসানো, 10 H7/g6। Shaft ঘোরে, চাকা দাঁড়িয়ে থাকে। চাকাটা আর খুলতে হবে না। কী বদলাবে?",
        how: "Shaft-এর zone কোথায়, গর্তেরটার নিচে না ওপরে?",
        options: ["Shaft: g6-এর বদলে p6", "Shaft: g6-এর বদলে g5", "গর্ত: H7-এর বদলে H8"],
        right: 0,
        replies: [
          "ঠিক। H7 যেখানে শেষ, p সেখানে শুরু। তাই shaft গর্তের চেয়ে মোটা, চেপে ঢোকাতে হয়, আর ধরে থাকে। Motor জোরালো হলে একটা screw-ও দাও।",
          "না। 5 শুধু zone-টা সরু করে। g তো রয়েই গেল, তাই সব সময় ফাঁক থাকে, আর চাকা পিছলাতেই থাকে। অক্ষরটা বদলাতে হবে: p6।",
          "না। 8 গর্তের zone চওড়া করে, তাই ফাঁক আরও বাড়ে। Shaft-কে মোটা হতে হবে: p6।",
        ],
      },
      {
        name: "তিনটা drawing",
        ask: "চারটা গর্তকে চারটা বসানো screw-এর সাথে মিলতে হবে। প্রতিটা মাপ ± 0.1 mm সরতে পারে। কোন drawing শেষ গর্তটাকে তার জায়গার সবচেয়ে কাছে রাখে?",
        how: "প্রতিটা drawing-এ গোনো, ধার থেকে শেষ গর্ত পর্যন্ত কয়টা মাপ।",
        options: ["A: গর্ত থেকে গর্ত", "B: সবগুলো ধার থেকে", "C: গর্ত থেকে গর্ত, আরও দুটো digit সহ"],
        right: 1,
        replies: [
          "না। শেষ গর্ত পর্যন্ত চারটা মাপ, একটার পর একটা, তাই 4 × 0.1 = 0.4 mm। B-তে মাত্র একটা, তাই 0.1।",
          "ঠিক। শেষ গর্তে যায় মাত্র একটা মাপ, তাই 0.1 mm। A আর C-তে চারটা, 0.4 mm।",
          "না। Digit বেশি লিখলে কিছু নিখুঁত হয় না: প্রতিটা মাপ আগের মতোই 0.1 সরতে পারে। চারটা মাপ, তাই 0.4 mm। B-তে 0.1।",
        ],
      },
    ],
    build: [
      {
        name: "যা লাগবে",
        title: "এবার machine তুমি",
        lines: [
          "তুমি card থেকে 30 mm লম্বা দশটা ফালি কাটবে চোখের আন্দাজে, আর দশটা একটা ঠেকনা দিয়ে, মানে এমন একটা ধার যেখানে ঠেলে ঠেকানো যায়। দেখবে দুদল কীভাবে ছড়ায়, তারপর আগে থেকে বলবে পাঁচটা এক সারিতে কত লম্বা হবে।",
          "Ruler দেখায় প্রায় আধা mm, আর তোমার কিছু ফালির তফাত তার চেয়েও কম। তাই আগে একটা দাগ আর একটা ruler দিয়ে মাপার যন্ত্র বানাবে। সব মিলে লাগে প্রায় 45 minute, আমাদের আন্দাজ।",
          "এই অংশটা আমরা শুধু হিসাব করেছি, কেউ এখনো করে দেখেনি। কিছু অন্যরকম হলে Feedback-এ লিখো।",
        ],
      },
      {
        name: "মাপার যন্ত্র",
        title: "বিনা পয়সায় একটা মাপার যন্ত্র",
        ticks: [
          "একটা কাগজ আড়াআড়ি রাখো। নিচের ধার থেকে এক হাতের তালু ওপরে 240 mm লম্বা একটা সোজা দাগ টানো। বাঁ মাথায় ছোট একটা চিহ্ন দাও, 0, ডান মাথায় আরেকটা, 240।",
          "দ্বিতীয় কাগজের কোনাটা 0-তে ধরো, সমকোণ পেতে। সোজা 25 mm ওপরে একটা ফোঁটা দাও। 240-এও তাই, 33 mm ওপরে।",
          "চোখা pencil দিয়ে ফোঁটা দুটো জোড়ো। 150-তে মিলিয়ে দেখো: সেখানে 30 mm হতেই হবে।",
          "Ruler-টা প্রথম দাগের নিচে রাখো, মানে সোজাটার, mm-এর ধার ঠিক দাগের ওপর, তার 0 বাঁ চিহ্নে। Tape লাগাও।",
        ],
        after: ["Ruler আর তেরছা দাগটার মাঝে এখন একটা <b>wedge</b>, মানে গোঁজের মতো ফাঁক: 240 mm গেলে 8 mm চওড়া হয়, তাই 30 mm গেলে 1 mm। Ruler বরাবর 1 mm মানে চওড়ায় 1 ÷ 30 = 0.033 mm।"],
        remember: "Wedge ছোট একটা তফাতকে লম্বা একটা পথ বানিয়ে দেয়।",
      },
      {
        name: "পয়সাকে জিজ্ঞেস করো",
        title: "যন্ত্রটা কি ঠিক? পয়সাকে জিজ্ঞেস করো",
        lines: [
          `এমন একটা গোল পয়সা নাও, যার মাপ তার নির্মাতা লিখে দেয়: £2 <a href="${POUND}">28.4 mm</a> চওড়া, €2 <a href="${EURO}">25.75 mm</a>। অন্যগুলোর জন্য bank-এর page দেখো।`,
          "Ruler-এ ঠেকিয়ে রাখো, আর বাঁ দিকে ঠেলো, যতক্ষণ না দাগটা ছোঁয়। পয়সার বাঁ আর ডান ধারে ruler পড়ো। দুটোর ঠিক মাঝখানটা তার জায়গা।",
        ],
        sliders: { coin: "পয়সাটা", at: "Ruler-এ তার জায়গা" },
        sum: [["যন্ত্র বলে", "25 + {at} ÷ 30 = {says} mm"], ["ভুল হয়", "{says} − {coin} = {offset} mm"]],
        after: ["0.2 mm পর্যন্ত ভালো, আর এই lesson সেটা তোমার ফালির মাপ থেকে বাদ দেয়। তার বেশি? 25 আর 33 আবার মাপো। এমন পয়সা নেই? Slider দুটো রেখে দাও: 150-তে 30 mm-ই ছিল যাচাই।"],
        remember: "যন্ত্রকে বিশ্বাস করার আগে এমন কিছু মাপো, যার মাপ তুমি জানো।",
      },
      {
        name: "চোখের আন্দাজে",
        title: "চোখের আন্দাজে দশটা ফালি",
        ticks: [
          "Card থেকে 20 mm চওড়া কয়েকটা লম্বা ফিতা কাটো। কাগজে 30 mm-এর একটা দাগ টানো, নমুনা হিসেবে।",
          "নমুনাটা শুধু দেখো, তার ওপর কিছু রেখো না। ফিতা থেকে দশটা টুকরো কাটো, প্রতিটা দাগটার সমান লম্বা।",
          "একটা টুকরোর কাটা মাথা ruler-এ ঠেকাও, আর বাঁ দিকে ঠেলো, যতক্ষণ না তার ওপরের বাঁ কোনা দাগটা ছোঁয়। তার বাঁ ধারে ruler পড়ো।",
        ],
        after: [
          "ছবিতে ফালিটা টেনে একই জায়গায় আনো, আর “রাখো” চাপো: 150 হয়ে যায় 25 + 150 ÷ 30 = 30 mm। দশটাই এভাবে করো, তারপর একটা cup-এ রাখো। কাটোনি? [example:একটা উদাহরণ নাও]।",
          `<span class="later">এই দশটা: mean {mean} mm, spread {spread} mm।</span>`,
        ],
        remember: "সবগুলোর 30 mm হওয়ার কথা ছিল। স্তূপটা দেখায় তোমার চোখ আর হাত তা থেকে কী বানায়।",
      },
      {
        name: "ঠেকনা দিয়ে",
        title: "আরও দশটা, এবার ঠেকনা দিয়ে",
        lines: ["এবার কাটার আগে প্রতিটা ফালি একটা ঠেকনায় ঠেকানো হবে, মানে এমন কিছু যেখানে সে থেমে যায়। আগে আন্দাজ করো:"],
        ask: "ঠেকনাটা কী বদলাবে?",
        options: ["কিছুই না", "তারা আরও কাছাকাছি থাকবে", "সবগুলো ঠিক 30 mm"],
        right: 1,
        replies: [
          "আমাদের মনে হয় বদলাবে: হাতকে আর আন্দাজ করতে হয় না 30 mm কতটুকু। দেখো তোমার স্তূপ কী বলে।",
          "আমাদেরও তাই মনে হয়: হাতকে আর আন্দাজ করতে হয় না 30 mm কতটুকু। দেখো তোমার স্তূপ কী বলে।",
          "মনে হয় না। তারা আরও কাছাকাছি থাকবে, কিন্তু ঠেকনা যেখানে তার আশেপাশে। সেটা 30.3-এ থাকলে সবগুলো সেখানেই জড়ো হয়। দেখো তোমার স্তূপ কী বলে।",
        ],
        after: [
          `<span class="later">60 × 60 mm-এর একটা card কাটো, একটা ধার একদম সোজা। তার ওপর card-এর সরু একটা টুকরো tape দিয়ে আটকাও, পুরোটা জুড়ে ওই ধার থেকে 30 mm দূরে: এটাই [jig:ঠেকনা]। একটা ফিতা তার ওপর রাখো, মাথাটা ঠেকনায় ঠেকাও, আর সোজা ধার বরাবর কাটো। এভাবে দশবার।</span>`,
          `<span class="later">[wedge:Wedge-এ] মাপো আর আগের মতো রাখো। কাটোনি? [example:একটা উদাহরণ নাও]।</span>`,
          `<span class="later">চোখের আন্দাজে: mean {mean_eye}, spread {spread_eye} mm। ঠেকনা দিয়ে: mean {mean_stop}, spread {spread_stop} mm। বেশি লম্বা? ঠেকনাটা ততটুকু ধারের কাছে আনো।</span>`,
        ],
        remember: "ঠেকনা সবগুলোকে একরকম করে, ঠিক করে না। Precise মানে এখনো accurate নয়।",
      },
      {
        name: "সারিটা আগে বলো",
        title: "পাঁচটা এক সারিতে: আগে থেকে বলো",
        lines: ["[eye:চোখের আন্দাজের] বা [stop:ঠেকনা দেওয়া] ফালি cup-এ মেশাও, না দেখে পাঁচটা তোলো। সারিটা কত লম্বা হবে?"],
        sum: [["মাঝখান", "5 × {mean} = {middle} mm"], ["± দুই spread", "2 × √5 × {spread} = {aside} mm"], ["তাহলে", "{low} থেকে {high} mm"]],
        after: ["{spread} এক spread, সীমা নয়। দুটোয় থাকে 100টার প্রায় 95টা।", "এবার wedge থেকে ruler-টা খোলো, আর পাঁচটা তার ধারে রাখো, মাথায় মাথায়, ফাঁক ছাড়া।"],
        ask: "সারিটা",
        unit: "mm",
        replies: {
          right: "হ্যাঁ, যেখানে বলেছিলে সেখানেই। দশটা একা একা ফালি থেকে তুমি জানতে পাঁচটা মিলে কত লম্বা।",
          calm: "হ্যাঁ, ruler যতটা বলতে পারে, ততটাই মেলে। তোমার বলা সীমাটা ruler-এর আধা mm-এর চেয়েও সরু, তাই এই সারিতে তোমার ফালির তফাত দেখাই যায় না। এটাও একটা ফল, আর চমৎকার ফল: তোমার ফালিগুলো এত একরকম যে ruler তা ধরতে পারে না।",
          longer: "যত বলেছিলে, তার চেয়ে লম্বা। দেখো কোথাও ছোট একটা ফাঁক আছে কি না, বা কোনো মাথা তেরছা কাটা কি না। না থাকলে: এমনি এমনিই 100টার প্রায় 5টা সারি বাইরে পড়ে।",
          shorter: "যত বলেছিলে, তার চেয়ে ছোট। দেখো দুটো ফালি একটার ওপর আরেকটা উঠে গেছে কি না। না হলে: এমনি এমনিই 100টার প্রায় 5টা সারি বাইরে পড়ে।",
          wrong: "30 mm-এর পাঁচটা ফালি প্রায় 150 mm লম্বা। পাঁচটাই গুনেছ, আর mm-এ লিখেছ?",
          empty: "একটা সংখ্যা লেখো।",
        },
        remember: "একটা part-এর spread জানলে পুরো সারিটা আগে থেকে বলা যায়।",
        sources: [
          `পয়সা: <a href="${POUND}">The Royal Mint</a>, <a href="${EURO}">European Central Bank</a>।`,
          "ধরে নেওয়া: wedge 0.1 বা 0.2 mm পর্যন্ত ঠিক, ruler আধা mm দেখায়, আর ঠেকনা স্তূপটা সরু করে। উদাহরণগুলো একটা random generator থেকে।",
          "আগে থেকে বলা সীমাটা দুদিকে দুই spread, মানে 100টার প্রায় 95টা সারি। এটা হিসাব করা। দশটা ফালি কম, তাই তোমার spread-ও মোটামুটি ঠিক।",
        ],
      },
    ],
  },
  en: {
    title: "Fits, tolerances and GD&T",
    names: {
      rings: "each dot is one ring, how wide it came out in mm", drawn: "drawn: 10.00", holes: "printed holes: {from} to {to}", good: "good", thrown: "thrown away: {n}",
      step: "one step on this scale is 10 µm = 0.01 mm", hole_zone: "hole", shaft_zone: "shaft", pairs: "10 pairs, taken blindly", has_air: "{n} with air", too_thick: "{n} to be pressed", clearance: "Clearance fit", transition: "Transition fit", press: "Press fit",
      begins: "begins at 0", ends: "ends at −5", wide: "{n} µm wide",
      axle: "turns, with air", hub: "pushed on by hand", pin: "pressed in, stays", seat: "slides in", lid: "0.2 mm on each side", ring: "ring", air: "{n} µm of air", thick: "{n} µm too thick",
      printer: "Printer", laser: "Laser", mill: "Mill", h7: "The hole 10 H7", hair: "a hair: about 0.07 mm", zone_printer: "± 0.1 to ± 0.3 mm", zone_laser: "0.07 mm from the beam alone", zone_mill: "± 0.02 to ± 0.1 mm", zone_h7: "0.015 mm wide",
      tens: "the errors are drawn 10 times as large", room: "room: {n} mm", over: "{n} mm too long", under: "{n} mm too short", even: "fits",
      robots: "each dot is one robot, how far off its row is in mm", inside: "± 0.45", worst: "worst case",
      last: "the last hole: ± {n} mm", zone: "yellow: where the middle of a hole may come to lie",
      hundred: "how far it bends or leans is drawn 100 times as large", within: "the face stays in its zone", outside: "the face leaves its zone",
      goes: "The screw goes in", jams: "The screw jams", beside: "{n} mm beside its place", screw: "screw", back: "Take one back", face_a: "A: the face behind it", hole_b: "B: the hole of the shaft",
      from_hole: "from hole to hole", from_edge: "from the left edge", digits: "from hole to hole, with more digits",
      at: "ruler: {n}", down: "Put it down", eye: "by eye", stop: "with a stop", sizes: "each dot is one strip, mm", example: "an example, not yours", of: "{n} of 10", fifth: "five in a row", jig: "stop", cut: "cut here",
    },
    kit: { rule: ["A ruler", "with mm, 30 cm long"], paper: ["Two sheets of paper", "A4"], card: ["Thin card", "the box of some cereal"], tools: ["Scissors, sharp pencil, tape", "to cut, to draw, to hold"], coin: ["A round coin", "25 to 33 mm wide"], cup: ["Two cups", "to mix the strips"] },
    learn: [
      {
        name: "10 into 10",
        title: "Why doesn't a 10 mm shaft go into a 10 mm hole?",
        lines: [
          "You draw a round shaft 10 mm thick and a hole 10 mm wide, and print both. The shaft does not go in. What went wrong?",
          "Researchers printed 100 rings from one drawing, 10 mm wide on the outside like our shaft, and measured each one. The picture has 100 such rings.",
        ],
        ask: "How many of the 100 measure 10.00 mm?",
        options: ["All", "About half", "None"],
        right: 2,
        replies: [
          "No, not a single one. They gather round 9.88 mm, and each is a little different.",
          "No, not a single one. They gather round 9.88 mm, and each is a little different.",
          "Right, not a single one. They gather round 9.88 mm, and each is a little different.",
        ],
        after: [
          `<span class="later">Plastic shrinks as it cools, and a hole shrinks with it. Other researchers drew holes of 10 mm and got 9.71 to 9.87, smaller still than a shaft of 9.88. So it mostly sticks. And if both were exactly 10.00, there would be no air left between them either.</span>`,
          `<span class="later">After this lesson you can say how far each size may be off, so that things fit.</span>`,
        ],
        remember: "no part has exactly its size. Each is a little different, whoever makes it.",
      },
      {
        name: "From, to",
        title: "A size is a zone, not a number",
        lines: [
          "So one says from where to where a size may go. The printer makes these rings about 9.88 mm, so take that as the size we count on. How far off may they be?",
        ],
        sliders: { limit: "Allowed" },
        formula: "9.88 ± {limit}: {kept} of 100 are good",
        after: [
          "All from {low} to {high} mm are good. The zone is {zone} mm wide: this is called its <b>tolerance</b>. The red ones are thrown away. For 100 good rings one has to print about {printed}.",
          "A narrow zone costs more, whoever makes the part: more is thrown away, more is measured, and the machine has to be slower or better.",
        ],
        remember: "give a size as wide a tolerance as the thing can bear. Narrow costs money.",
      },
      {
        name: "Two zones",
        title: "Does it go in? Ask both zones",
        lines: [
          "A hole in metal has a zone, and its shaft has one: the two boxes, hugely enlarged, in <b>µm</b>, micrometres. 1 µm = 0.001 mm, and a hair is about 70 µm. The 0 is exactly 10 mm, so −20 is 9.980 mm. Make the shafts thicker:",
        ],
        sliders: { shift: "Thinnest shaft" },
        after: [
          "[clear:Clearance fit]: the shaft's zone lies below. Every shaft goes in with air, as a hand does into a pocket.",
          "[trans:Transition fit]: the zones overlap. Some pairs have air, some do not.",
          "[press:Press fit]: the shaft's zone lies above. Every shaft is pressed in and holds by itself, as a cap does on its pen.",
        ],
        remember: "compare the zones, not the two numbers: below, overlapping, or above.",
      },
      {
        name: "10 H7/g6",
        title: "How does one read 10 H7/g6?",
        lines: [
          "Nobody writes “shaft from 9.986 to 9.995 mm” each time. It has a short form, with a table behind it. Press each part:",
          "[size:10]: the size in mm, the 0 of the scale.<br>[hole:H]: where the hole's zone lies. Capitals are for holes, and H begins at 0.<br>[seven:7]: how wide it is, here 15 µm.<br>[shaft:g]: where the shaft's zone lies. Small letters are for shafts, and g ends 5 µm below 0.<br>[six:6]: how wide that is, here 9 µm. Smaller numbers are narrower.",
        ],
        sum: [["Thickest shaft, narrowest hole", "0 − (−5) = 5 µm of air"], ["Thinnest shaft, widest hole", "15 − (−14) = 29 µm"]],
        remember: "the letter says where the zone lies, the number how wide it is.",
        aside: ["Where is the table?", `<a href="${TABLE}">Here is one</a>. Look for the row of your size: a thicker shaft gets a wider zone. For 20 mm, H7 is 21 µm wide and no longer 15.`],
      },
      {
        name: "Which fit",
        title: "Which fit for which job?",
        lines: ["Ask first: should it turn, come off again, or stay?"],
        after: [
          "[axle:A shaft that turns]: 10 H7/g6. Always 5 to 29 µm of air, with room for oil.",
          "[hub:A wheel that comes off again]: 10 H7/h6. h ends at 0: 0 to 24 µm of air. Pushed on by hand, held by a small screw.",
          "[pin:A pin that stays]: 10 H7/p6. p begins where H7 ends: 0 to 24 µm too thick, so it is pressed in.",
          `[seat:A bearing in a metal seat]: 22 H7, for one 22 mm wide outside. The bearing itself is 0 to 9 µm smaller. So it slides in, as it should for the <a href="${BEARING}?en#learn-7">one that is not held</a>.`,
          `[lid:A printed lid]: no letters, but 0.2 mm of air on each side, 0.4 in all. For a bearing in a print, <a href="${BEARING}?en#learn-10">print three rings to try</a>.`,
        ],
        remember: "what turns needs air. What has to hold by itself must be too thick.",
      },
      {
        name: "Who can make it",
        title: "Who can make such a narrow zone?",
        ask: "The hole 10 H7 has a zone of 15 µm, so 0.015 mm. Can a cheap printer make it, just as it comes?",
        options: ["Yes, if the drawing says H7", "No, its parts scatter too much"],
        right: 1,
        replies: [
          "No. Its parts are off by up to 0.1 to 0.3 mm, whatever the drawing says.",
          "Right. Its parts are off by up to 0.1 to 0.3 mm, whatever the drawing says.",
        ],
        after: [
          `<span class="later"><b>Printer</b>: ± 0.1 to ± 0.3 mm, say the same researchers.<br><b>Laser</b>: its light burns away 0.18 to 0.25 mm, says a shop. That alone makes 0.07 of difference.<br><b>Mill</b>, a turning cutter: usually ± 0.1 mm, at best ± 0.02, says a company.<br><b>Reamer</b>: made for one size, it widens a hole drilled a little too small. So H7 is made.</span>`,
          `<span class="later">Your printer is different. Print rings with holes of 10.0, 10.1, 10.2 mm, try your shaft, and draw what fits.</span>`,
        ],
        remember: "a machine's tolerance is not wished for, it is measured. So a test ring first.",
        aside: [`<span class="later">Can a printer never do it?</span>`, "It can. The same researchers measured, corrected the drawing and the printer, and did that twice. In the end their rings lay in a zone as narrow as this one. But they had a very good printer and a machine for measuring."],
      },
      {
        name: "Five in a row",
        title: "What do five errors add up to?",
        lines: [
          "Five parts stand in a row between two walls of a robot, such as gears and bearings on one shaft. Each is 30 mm long and may be off by ± 0.2 mm.",
          "What if all are [long:too long], all [less:too short], or [mixed:mixed]?",
        ],
        sliders: { count: "Parts in the row" },
        formula: "worst: {count} × 0.2 = {worst} mm",
        after: [
          "All at their limit, all to one side: this is the <b>worst case</b>. Then the errors simply add up.",
          "With {worst} mm more room, {room} mm, it never jams. But if all are too short, the row is only {row} mm long: {double} mm stay empty, and it rattles.",
        ],
        remember: "in the worst case all errors simply add up.",
      },
      {
        name: "200 robots",
        title: "And how far off are real robots?",
        lines: ["We build 200 robots. For each one we take five parts blindly from a large box and measure the row. 0 is exactly 150 mm."],
        ask: "Where do nearly all the rows end up?",
        options: ["Near ± 1.0 mm", "Within ± 0.45 mm", "Exactly at 0"],
        right: 1,
        replies: [
          "No. For that all five would have to be at their limit, and all to one side. That is very rare: here not one of 200.",
          "Right. Some are too long and some too short, and they partly cancel.",
          "No, they cancel only partly. Often three or four are off to the same side.",
        ],
        after: [
          `<span class="later">The <a href="${MEAN}?en#learn-7">mean of four</a> scattered half as much as one. Their sum is 4 times that mean, so it scatters 2 times as much as one, which is √4. Five scatter √5 = 2.24 times: √5 × 0.2 = 0.45 mm.</span>`,
          `<span class="later">But only when the errors go [centred:to both sides]. Now the parts are printed, [shifted:all about 0.12 too small] like the rings. Each alone still passes with its ± 0.2. But nothing cancels, and the rows are off by about 5 × 0.12 = 0.6 mm.</span>`,
        ],
        remember: "errors to both sides add up by the root, a shared offset adds up fully.",
        aside: [`<span class="later">Which one do I plan with?</span>`, "With the worst case when there are few parts, or when somebody could get hurt. With the root when there are many, and you have measured that they scatter to both sides.", "If the parts have different limits: square each one, add the squares up, and take the root. Here √(5 × 0.04) = 0.45.", "We have taken ± 0.2 for three spreads. If it is only two, about 5 of 100 rows lie beyond 0.45."],
      },
      {
        name: "One datum",
        title: "Each from the last, or all from one edge?",
        lines: [
          "A strip with five holes, 30 mm apart. Whoever makes it measures each hole, and is off by up to ± 0.2 mm each time.",
          "[chain:Each from the hole before it], the first from the edge. Or [datum:all from the edge].",
        ],
        after: [
          "In the chain each hole takes over the errors of all before it. The fifth may be off by 5 × 0.2 = 1.0 mm. From the edge each one has only its own 0.2.",
          `An edge, a face or a hole from which everything is measured is called a <b>datum</b>. On a drawing it has a letter in a box, such as A. In <a href="${CAD}?en#learn-4">CAD</a> it was the 0 at the shaft.`,
        ],
        remember: "choose one datum, and measure everything from there.",
        aside: ["And from one hole to the next?", "There two errors meet, so ± 0.4 in the worst case. If two holes have to match each other, such as those for the two screws of one motor, then give exactly that distance."],
      },
      {
        name: "Right size, wrong shape",
        title: "The right size, and still crooked",
        lines: [
          "This [flat:plate] is 3.0 mm thick everywhere, and still bowed. This [square:wall] has the right size too, and leans.",
          "For that there is <b>GD&T</b>, geometric dimensioning and tolerancing. In the frame stand the sign, how wide its zone is, and the datum.",
        ],
        sliders: { bent: "Off by" },
        after: [
          `${FLAT} 0.1 <b>flatness</b>: the whole face, the thick line, lies between two flat planes 0.1 mm apart. Without it a motor sits crooked on a bowed plate.`,
          `${SQUARE} 0.1 A <b>perpendicularity</b>: the same, with planes at a right angle to datum A. Without it the bearing in the wall leans.`,
        ],
        remember: "a size says how thick, not whether flat or upright.",
      },
      {
        name: "In its place",
        title: "Is the hole in its place?",
        lines: [
          `The <a href="${CAD}?en#learn-8">motor's holder</a> again: hole 3.4 mm, screw 3 mm, and the motor says where the screw stands. Drag the hole, or use the arrow keys.`,
          "3.4 − 3 = 0.4 mm of air, so 0.2 on each side. The screw goes in while the hole's middle, the dot, is at most 0.2 mm off: in [round:a circle], Ø 0.4 mm. Ø says how wide a circle is. ± 0.2 to the side and up would be [box:a square]. Its corner is 0.28 mm off, for the slant is longer. Allowed, yet it jams.",
        ],
        after: [
          `${PLACE} Ø 0.4 A B <b>position</b>: the sign, how wide the circle is, and the datums to measure from: A, the face at the motor, and B, the shaft's hole. Without it one screw goes in and the next does not.`,
        ],
        remember: "now you can say of each size, face and hole how far off it may be, and still all fits.",
        sources: [
          `100 rings, 0.12 mm too small with a spread of 0.03 to 0.04, ± 0.1 to ± 0.3 for printers, and that it can be done better: <a href="${RINGS}">Byczuk and others, euspen 2026</a>, measured by them. Our 100 rings come from a random generator with these two numbers. They are not theirs.`,
          `Printed holes of 10 mm, twelve ways to set the printer, 9.71 to 9.87 mm: <a href="${HOLES}">Applied Sciences 13, 41</a>, measured by them.`,
          `H7, g6, h6, k6, p6 and what they are used for: <a href="${TABLE}">Wevolver</a>, after ISO 286. The outer ring of a bearing: <a href="${JTEKT}">JTEKT</a>. A hair, 60 to 80 µm: <a href="${HAIR}">BioNumbers</a>. 0.2 mm for a printed lid: <a href="${WIKI}">Robotics Wiki</a>.`,
          `Mill: <a href="${MILL}">Protolabs Network</a>. Laser: <a href="${LASER}">Pololu</a>. Worst case and root: <a href="${STACK}">Wevolver</a>. The three signs: <a href="${SIGNS}">GD&T Basics</a>.`,
          "The parts of 30 mm, the holder, that sizes make a bell, and that ± 0.2 is three spreads are assumed. This page computes the 200 robots, 0.45, 0.6 and 0.28 mm.",
        ],
      },
    ],
    practice: [
      {
        name: "20 H7/k6",
        ask: "20 H7/k6. For 20 mm the table says: H7 from 0 to +21 µm, k6 from +2 to +15 µm. Which fit is that?",
        how: "First the thickest shaft in the narrowest hole. Then the thinnest shaft in the widest hole.",
        options: ["Clearance fit", "Transition fit", "Press fit"],
        right: 1,
        replies: [
          "No. The thickest shaft has +15, the narrowest hole 0: it is 15 µm too thick. The other way round there are 21 − 2 = 19 µm of air. Sometimes so, sometimes so: a transition fit.",
          "Right. At worst 15 µm too thick, at best 21 − 2 = 19 µm of air. Sometimes so, sometimes so.",
          "No. The thinnest shaft has +2, the widest hole +21: that leaves 19 µm of air. Only the other way round is the shaft 15 µm too thick. Sometimes so, sometimes so: a transition fit.",
        ],
      },
      {
        name: "Three in a row",
        ask: "Three parts in a row: 40 ± 0.1, 12 ± 0.3 and 25 ± 0.1 mm. By how much may the row be off in the worst case?",
        how: "All three at their limit, and all to one side.",
        unit: "mm",
        replies: {
          right: "Right. 0.1 + 0.3 + 0.1 = 0.5 mm. More than half of it comes from one part. So if the row has to become more exact, begin with that one.",
          usual: "This is what it mostly comes to, with the root. In the worst case they simply add up.",
          largest: "That is the largest of the three. The other two come on top.",
          both: "That is from the shortest row to the longest. The question is how far it is off to one side.",
          long: "That is how long the row is. The question is by how much it may be off: look at the numbers after the ±.",
          wrong: "No. Add up what stands after each ±.",
          empty: "Write a number.",
        },
      },
      {
        name: "The wheel slips",
        ask: "A wheel is only pushed onto its shaft, 10 H7/g6. The shaft turns, the wheel stands still. It need not come off again. What do you change?",
        how: "Where does the shaft's zone lie, below the hole's or above it?",
        options: ["The shaft: p6 and not g6", "The shaft: g5 and not g6", "The hole: H8 and not H7"],
        right: 0,
        replies: [
          "Right. p begins where H7 ends. So the shaft is too thick for its hole, has to be pressed in, and holds. For a strong motor take a screw as well.",
          "No. The 5 only makes the zone narrower. The g stays, so there is always air, and the wheel goes on slipping. The letter has to change: p6.",
          "No. The 8 makes the hole's zone wider, so there is even more air. The shaft has to become thicker: p6.",
        ],
      },
      {
        name: "Three drawings",
        ask: "Four holes have to meet four screws that are already there. Each size may be off by ± 0.1 mm. Which drawing keeps the last hole nearest to its place?",
        how: "Count for each drawing how many sizes lie between the edge and the last hole.",
        options: ["A: from hole to hole", "B: all from the edge", "C: from hole to hole, with two more digits"],
        right: 1,
        replies: [
          "No. There are four sizes one after the other up to the last hole, so 4 × 0.1 = 0.4 mm. In B there is only one, so 0.1.",
          "Right. Only one size leads to the last hole, so 0.1 mm. In A and C there are four, 0.4 mm.",
          "No. More digits make nothing more exact: each size may still be off by 0.1. There are four of them, so 0.4 mm. In B it is 0.1.",
        ],
      },
    ],
    build: [
      {
        name: "What you need",
        title: "Now you are the machine",
        lines: [
          "You cut ten strips of card, 30 mm long, by eye, and ten more with a stop, an edge that each is pushed against. You see how both scatter, and foretell how long a row of five will be.",
          "A ruler shows about half a mm, and some of your strips will differ by less. So first you build a gauge out of a line and a ruler. It takes about 45 minutes, we guess.",
          "We have only worked this part out, and nobody has tried it yet. Is something different? Write it under Feedback.",
        ],
      },
      {
        name: "A gauge",
        title: "A gauge: something to measure with",
        ticks: [
          "Lay a sheet of paper sideways. Draw a straight line 240 mm long, a hand's width above its lower edge. Mark its left end 0 and its right end 240.",
          "Hold the corner of the second sheet at the 0, as a right angle. Go straight up 25 mm and make a dot. At the 240 the same with 33 mm.",
          "Join the two dots with a sharp pencil. Check at 150: there it must be 30 mm.",
          "Lay the ruler below the first, level line, its mm edge exactly on it, its 0 at the left mark. Tape it down.",
        ],
        after: ["Between the ruler and the slanting line there is a <b>wedge</b>: 8 mm wider after 240 mm, so 1 mm wider after 30. So 1 mm along the ruler is only 1 ÷ 30 = 0.033 mm in width."],
        remember: "the wedge makes a long way out of a small difference.",
      },
      {
        name: "Ask a coin",
        title: "Is the gauge right? Ask a coin",
        lines: [
          `Take a round coin whose size its maker states: £2 is <a href="${POUND}">28.4 mm</a> wide, €2 is <a href="${EURO}">25.75 mm</a>. For others see the page of your bank.`,
          "Lay it against the ruler and push it to the left until it touches the slanting line. Read the ruler at its left and right edge: its place is halfway between.",
        ],
        sliders: { coin: "The coin is", at: "Its place on the ruler" },
        sum: [["The gauge says", "25 + {at} ÷ 30 = {says} mm"], ["That is off by", "{says} − {coin} = {offset} mm"]],
        after: ["Up to 0.2 mm is good, and this lesson takes it off the size of your strips. More? Then measure 25 and 33 again. No such coin? Leave both sliders: the 30 mm at 150 was your check."],
        remember: "before you trust a gauge, measure something that you know.",
      },
      {
        name: "By eye",
        title: "Ten strips by eye",
        ticks: [
          "Cut long bands of card, 20 mm wide. Draw one line of 30 mm on paper, as a model.",
          "Look at the model, but do not lay anything on it. Cut ten pieces off the bands, each as long as the line.",
          "Lay one piece with its cut end against the ruler, and push it to the left until its upper left corner touches the line. Read the ruler at its left edge.",
        ],
        after: [
          "In the picture pull the strip to the same place, and press “Put it down”: 150 becomes 25 + 150 ÷ 30 = 30 mm. Do that with all ten, then keep them in a cup. None cut? [example:Take an example].",
          `<span class="later">These ten: mean {mean} mm, spread {spread} mm.</span>`,
        ],
        remember: "all were meant to be 30 mm. The heap shows what your eye and hand make of it.",
      },
      {
        name: "With a stop",
        title: "Ten more, with a stop",
        lines: ["Now each strip is pushed against a stop before you cut. Foretell it first:"],
        ask: "What will the stop change?",
        options: ["Nothing", "They lie closer together", "All are exactly 30 mm"],
        right: 1,
        replies: [
          "We think it does: the hand no longer has to judge how long 30 mm is. See what your own heap says.",
          "So we think too: the hand no longer has to judge how long 30 mm is. See what your own heap says.",
          "Hardly. They will lie closer together, but round what your stop is. If it sits at 30.3, all of them gather there. See what your own heap says.",
        ],
        after: [
          `<span class="later">Cut a piece of card, 60 × 60 mm, with one very straight edge. Tape a narrow strip of card on it, 30 mm from that edge all along: [jig:the stop]. Lay a band on it, push its end against the stop, and cut along the straight edge. Ten times.</span>`,
          `<span class="later">Measure them [wedge:in the wedge] as before. None cut? [example:Take an example].</span>`,
          `<span class="later">By eye: mean {mean_eye}, spread {spread_eye} mm. With the stop: mean {mean_stop}, spread {spread_stop} mm. Too long? Move the stop that much nearer to the edge.</span>`,
        ],
        remember: "a stop makes them alike, not right. Precise is not yet accurate.",
      },
      {
        name: "Foretell the row",
        title: "Five in a row: foretell it",
        lines: ["Mix one kind, [eye:by eye] or [stop:with the stop], in its cup. Take five without looking. How long will the row be?"],
        sum: [["Its middle", "5 × {mean} = {middle} mm"], ["± two spreads", "2 × √5 × {spread} = {aside} mm"], ["So", "{low} to {high} mm"]],
        after: ["{spread} is one spread, not a limit: two hold 95 of 100 rows.", "Now take the ruler off the wedge and lay the five along it, end to end, with no gaps."],
        ask: "The row is",
        unit: "mm",
        replies: {
          right: "Yes, it lies where you foretold it. From ten single strips you knew how long five together are.",
          calm: "Yes, as near as a ruler can tell. What you foretold is narrower than the half mm that it shows, so you cannot see your scatter in this row at all. That is a result too, and a fine one: your strips are more alike than your ruler can show.",
          longer: "It is longer than foretold. Look for a small gap, or an end that is cut at a slant. If there is none: about 5 of 100 rows lie outside, just by chance.",
          shorter: "It is shorter than foretold. Look whether two strips lie on top of each other. If not: about 5 of 100 rows lie outside, just by chance.",
          wrong: "Five strips of 30 mm are about 150 mm long. Did you count five, and write mm?",
          empty: "Write a number.",
        },
        remember: "whoever knows the scatter of one part can foretell the whole row.",
        sources: [
          `The coins: <a href="${POUND}">The Royal Mint</a>, <a href="${EURO}">European Central Bank</a>.`,
          "Assumed: that the wedge is right to 0.1 or 0.2 mm, that a ruler shows half a mm, and that the stop makes the heap narrower. The examples come from a random generator.",
          "The foretelling takes two spreads to each side, so about 95 of 100 rows. It is computed. Your ten strips are few, so your spread itself is only roughly right.",
        ],
      },
    ],
  },
};
