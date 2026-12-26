// Every word of this lesson, in both languages. The two say the same: whoever changes one changes the other.
//
//   [lm:mA]     words that can be pressed: they do something in the picture
//   {speed}     a number that the picture gives back
//
// `right` names the reply that is right. `aside` is folded: a question that some will ask, and its answer.

const WIKI = "https://robotics-wiki.jewelnath.dev/wiki";
const DRIVERS = `${WIKI}/components/motor-drivers/dc-motor-driver.html`;
const FAULTS = `${WIKI}/guides/find-a-fault.html`;
const FASTBOT = `${WIKI}/robots/fastbot.html`;
const L9110 = "https://elecrow.com/download/Datasheet-l9110.pdf";
const TOSHIBA = "https://toshiba.semicon-storage.com/info/docget.jsp?did=10660";
const ADAFRUIT = "https://www.adafruit.com/product/3777";
const CHARGER = "https://www.belkin.com/support-article?articleNum=317196";
const PREFIXES = "https://www.bipm.org/en/measurement-units/si-prefixes";
const KIBI = "https://physics.nist.gov/cuu/Units/binary.html";
const CARD = "https://cdn.standards.iteh.ai/samples/70483/f0065b890d324ae781b41708b194326a/ISO-IEC-7810-2019.pdf";
const TABLET = "https://www.medicines.org.uk/emc/product/5164/smpc";
const KIT = "https://www.sparkfun.com/resistor-kit-1-4w-500-total.html";
const HAIR = "https://bionumbers.hms.harvard.edu/bionumber.aspx?id=114258";
const PITCH = "https://www.icc-cricket.com/news/mens-test-match-clause-6-the-pitch";
const NASA = "https://llis.nasa.gov/llis_lib/pdf/1009464main1_0641-mr.pdf";
const FSHARP = "https://learn.microsoft.com/en-us/dotnet/fsharp/language-reference/units-of-measure";
const WHEEL = "https://www.sparkfun.com/products/13259";
const LINO = "https://github.com/linorobot/linorobot2_hardware";
const MULTICOPY = "https://dgduupz79pcvd.cloudfront.net/documents/sylvamo/multicopy_product_data_sheet.pdf";
const EXPLORER = "https://www.paper.co.uk/wp-content/uploads/2021/12/Explorer-80-iPerformance-data-sheet-11-21.pdf";

export const WORDS = {
  bn: {
    title: "Unit: mA, kΩ আর mm",
    steps: { M: "mega", k: "kilo", m: "milli", µ: "micro" },
    own: { A: "ampere", m: "metre", g: "gram", Ω: "ohm", B: "byte" },
    drivers: { first: "Driver 1", second: "Driver 2", motor: "Motor টানে", most: "1 A পর্যন্ত" },
    rows: { motor: "Motor টানে", first: "Driver 1 সইতে পারে", second: "Driver 2 সইতে পারে", yours: "তোমার উত্তর", least: "সবচেয়ে ছোট", most: "সবচেয়ে বড়" },
    cut: { pieces: "{whole}-এ {n} ভাগ", many: "{n} × {least}", card: "Bank card: 0.76 mm", pill: "Paracetamol: 500 mg", driver: "Driver 1: 800 mA" },
    reach: { here: "হাতটা এখানে", pitch: "একটা cricket pitch: 20 m" },
    mars: { goal: "যেখান দিয়ে যাওয়ার কথা", least: "80 km: এর নিচে টেকে না", lost: "হারিয়ে গেল" },
    drive: { each: "প্রতি second-এ {n} m", nothing: "এটা speed না", asked: "4 s-এ কতদূর?", fits: "Distance-এর unit", not: "এটা শুধু m না", really: "আসলে গেছে 2 m", thinks: "Program-এর হিসাবে", yours: "তোমার উত্তর", wheel: "আসল চাকা", taken: "Program ভাবে: 65 m" },
    kit: { ruler: "Ruler", book: "মোটা বই", charger: "Charger", pills: "ওষুধের পাতা", bottle: "পানির বোতল" },
    paper: { one: "1টা পাতা", some: "{n}টা পাতা", sheet: "এক পাতা", head: "চেনা কিছু পুরুত্ব", rows: [["চুল", "60 থেকে 80 µm"], ["Office-এর কাগজ", "104 থেকে 108 µm"], ["Bank card", "760 µm"]], yours: "তোমার পাতা" },
    learn: [
      {
        name: "800 না 1.2",
        title: "800 আর 1.2: কোনটা বেশি?",
        lines: [
          "Robot-এর চাকা ঘোরায় motor। Motor-কে বিদ্যুৎ দেয় ছোট একটা board, নাম <b>motor driver</b>। দোকানে দুটো আছে, নিতে হবে একটা।",
          "এই motor খাটলে 1 A পর্যন্ত বিদ্যুৎ টানে। A মানে <b>ampere</b>, কতটা বিদ্যুৎ চলছে তার মাপ: charge হওয়ার সময় phone টানে প্রায় 2 A। Motor যা টানে, driver-কে তা সইতে হয়, নইলে সে গরম হয়ে নষ্ট হয়।",
          "একটার গায়ে লেখা 800 mA, অন্যটার গায়ে 1.2 A। এই lesson-এর পরে দেখেই বলতে পারবে কোনটা বেশি। আগে আন্দাজ করো।",
        ],
        ask: "কোন driver এই motor চালাতে পারবে?",
        options: ["800 mA", "1.2 A", "দুটোই"],
        right: 1,
        replies: [
          "না। কালো দাগ যত লম্বা, driver তত বেশি সইতে পারে। 800 mA-র দাগ motor পর্যন্ত পৌঁছায় না। 800 সংখ্যাটা বড়, কিন্তু mA মাপটা A-র চেয়ে অনেক ছোট।",
          "ঠিক। কালো দাগ যত লম্বা, driver তত বেশি সইতে পারে। 800 mA-র দাগ motor পর্যন্ত পৌঁছায় না। 800 সংখ্যাটা বড়, কিন্তু mA মাপটা A-র চেয়ে অনেক ছোট।",
          "না, শুধু 1.2 A। কালো দাগ যত লম্বা, driver তত বেশি সইতে পারে। 800 mA-র দাগ motor পর্যন্ত পৌঁছায় না। 800 সংখ্যাটা বড়, কিন্তু mA মাপটা A-র চেয়ে অনেক ছোট।",
        ],
        remember: "সংখ্যার পাশে কী লেখা, সেটাও দেখো।",
      },
      {
        name: "মাপার কাঠি",
        title: "Unit হলো মাপার কাঠি",
        lines: [
          "Robot-এর এই হাত কাঁধ থেকে আঙুলের মাথা পর্যন্ত কত লম্বা? মাপতে একটা কাঠি নাও, আর গোনো সেটা কতবার বসে।",
          "[sm:1 metre-এর কাঠি] হাতের চেয়ে লম্বা। কাঠির 10 ভাগের 3 ভাগেই হাত শেষ, তাই 0.3 বার। [scm:1 centimetre-এর কাঠি] বসে 30 বার। [smm:1 millimetre-এর কাঠি] বসে 300 বার।",
          "0.3 m, 30 cm আর 300 mm: তিনটাই একই হাত। হাত বদলায়নি, বদলেছে কাঠি।",
          "সংখ্যার পাশের m, cm বা mm বলে কোন কাঠি। এর নাম <b>unit</b>, বাংলায় একক। কেউ শুধু “হাতটা 300 লম্বা” বললে কিছু বোঝা যায় না: 300টা কী?",
        ],
        remember: "সংখ্যা বলে কতবার, unit বলে কোন কাঠি।",
      },
      {
        name: "Milli",
        title: "Milli: হাজার ভাগের এক ভাগ",
        lines: [
          "1 metre-কে 10 ভাগ করো। তার এক ভাগকে আবার 10 ভাগ, আর সেটার এক ভাগকে আবার 10 ভাগ। 10 × 10 × 10 = 1000, তাই পুরো metre-এ এমন টুকরা 1000টা।",
          "একটা টুকরার নাম <b>milli</b>metre, লেখা হয় mm। প্রথম m মানে milli, পরের m মানে metre। একটা bank card তার চেয়েও একটু পাতলা, 0.76 mm।",
          "Milli সব unit-এর আগে বসতে পারে, আর মানে একই থাকে: [cm:metre, m], [cg:gram, g], [cA:ampere, A]। Gram বা ampere হাতে ধরা যায় না, তবু ওরাও মাপকাঠি, আর ভাগ হয় একইভাবে।",
          "একটা paracetamol-এ ওষুধ 500 mg: এক gram-এর 1000 ভাগের 500, মানে আধা gram। আর প্রথম driver-এর 800 mA? 1 A-র 1000 ভাগের 800। পুরো 1 A-ও না।",
        ],
        remember: "সামনে ছোট m মানে হাজার ভাগের এক ভাগ।",
        aside: ["Code-এ milli কোথায় দেখেছি?", "JavaScript-এ setTimeout(f, 500), Python-এ time.sleep(0.5)। দুটোই আধা second থামে। প্রথমটা গোনে millisecond-এ, লেখা হয় ms, পরেরটা second-এ।"],
      },
      {
        name: "Kilo",
        title: "Kilo: এক হাজার একসাথে",
        lines: [
          "দোকানে “এক কিলো চাল” বললে আসলে শুধু বলো “এক হাজার চাল”। কীসের হাজার, সেটা বাদ পড়ে যায়: gram-এর। পুরো নাম <b>kilo</b>gram, লেখা হয় kg।",
          "ছবিতে দেখো: 10টা মিলে একটা, তেমন 10টা মিলে আরেকটা, আবার তেমন 10টা। 1000টা ছোট মিলে একটা বড়।",
          "Kilo-ও সব unit-এর আগে বসতে পারে: [kg:চাল], [km:রাস্তা], [kohm:resistor]। 1 km মানে 1000 m, হাঁটলে 12 minute-এর মতো।",
          `1 kΩ মানে 1000 Ω। Ω, পড়ো ohm, বলে একটা জিনিস বিদ্যুৎকে কতটা আটকায়। Resistor বানানোই হয় আটকাতে, গায়ের রঙিন দাগ বলে কত Ω: কয়েকশো থেকে হাজার হাজার। কেন আটকাতে হয়, সেটা <a href="../voltage-current-resistance/?bn">বিদ্যুতের প্রথম lesson-এ</a>।`,
        ],
        remember: "সামনে k মানে এক হাজার একসাথে।",
        aside: ["1 KB তো 1024 byte, তাহলে 1000 কেন?", "Computer গোনে 2 দিয়ে, আর দশটা 2 গুণ করলে হয় 1024। সেটা 1000-এর কাছাকাছি, তাই programmer-রা ওটাকেও kilo বলা শুরু করে। মাপজোকে kilo সব সময় ঠিক 1000। 1024-এর আলাদা নাম আছে: kibi, লেখা হয় KiB।"],
      },
      {
        name: "হাজারের সিঁড়ি",
        title: "হাজারের সিঁড়ি",
        lines: [
          "Kilo, unit নিজে, আর milli একটা সিঁড়ির তিন ধাপ। এক ধাপ নামলে unit 1000 গুণ ছোট।",
          "নিচে সেই হাত, আর ধাপের নিচে লেখা সেটা কত লম্বা। দেখো [l1:m]-এ, তারপর [lm:mm]-এ: 0.3 হয়ে গেল 300। mm ছোট কাঠি, বেশি বার বসে, তাই সংখ্যা বড়।",
          "হাত বদলায়নি, অঙ্কগুলোও নড়েনি। নড়েছে শুধু হলুদ বিন্দুটা, মানে decimal point: এক ধাপ নামলে তিন ঘর ডানে, উঠলে তিন ঘর বাঁয়ে।",
          "কেন তিন? এক ঘর সরলে 10 গুণ, তাই তিন ঘরে 10 × 10 × 10 = 1000 গুণ। ফাঁকা ঘরে বসে 0।",
          "অন্য জিনিসেও একই সিঁড়ি: [amp:খালি ঘোরা motor], [pill:একটা ওষুধ], [ohm:একটা resistor]।",
        ],
        remember: "এক ধাপে 1000 গুণ, তাই বিন্দু সরে তিন ঘর।",
        aside: ["আর cm?", "Centi মানে একশো ভাগের এক ভাগ, তাই বিন্দু সরে দুই ঘর: 0.3 m মানে 30 cm। রোজকার মাপে চলে। Robot-এর নকশায় লেখা হয় mm।"],
      },
      {
        name: "Mega আর micro",
        title: "আরও দুই ধাপ: mega আর micro",
        lines: [
          "Kilo-র ওপরে আরেক ধাপ, <b>mega</b>, লেখা হয় M: 1000 × 1000, মানে দশ লাখ। [photo:Phone-এর একটা ছবি] 3 MB, মানে 30 লাখ byte।",
          "Milli-র নিচে আরেক ধাপ, <b>micro</b>: milli-র এক টুকরাকে আবার 1000 ভাগ করলে তার একটা। লেখা হয় µ। [hair:একটা চুল] প্রায় 70 µm মোটা। Keyboard-এ µ নেই, তাই অনেকে লেখে um।",
          "ছবির যেকোনো ধাপ চাপো, অন্য unit-এ দেখাবে। চুলটা mm-এ 0.07, m-এ 0.00007। এই জন্যই এতগুলো unit: সেটাই নাও, যেটায় সংখ্যাটা পড়তে সহজ।",
          "বড় M আর ছোট m এক না: একটা দশ লাখ, অন্যটা হাজার ভাগের এক ভাগ।",
        ],
        remember: "M, k, unit নিজে, m, µ: প্রতি ধাপে 1000 গুণ ছোট।",
      },
      {
        name: "গুণ, না ভাগ",
        title: "গুণ, না ভাগ?",
        lines: [
          "1.2 A-কে mA-তে লিখতে চাও। 1000 দিয়ে গুণ, নাকি ভাগ? মুখস্থ করার কিছু নেই, কাঠির কথা ভাবো।",
          "[lm:সব mA-তে দেখো]। mA ছোট কাঠি, তাই বেশি বার বসে, সংখ্যা বড় হয়। মানে গুণ: 1.2 × 1000 = 1200।",
          "[l1:সব A-তে দেখো]। A বড় কাঠি, তাই কম বার বসে, সংখ্যা ছোট হয়। মানে ভাগ: 800 ÷ 1000 = 0.8।",
          "এবার প্রথম প্রশ্নের উত্তর চোখের সামনে। Motor টানে 1000 mA, প্রথম driver সইতে পারে 800, দ্বিতীয়টা 1200। এক unit-এ আনলে সংখ্যাই বলে দেয়, কোনটা বেশি।",
        ],
        remember: "কাঠি যত ছোট, সংখ্যা তত বড়।",
      },
      {
        name: "আগে এক unit",
        title: "0.3 m আর 50 mm মিলে 50.3 হয় না",
        lines: [
          "সেই 0.3 m লম্বা হাত এবার একটা কলম ধরে আছে। আঙুলের মাথা থেকে কলমটা আরও 50 mm বেরিয়ে আছে। কাঁধ থেকে কলমের মাথা কতদূর?",
          "[plain:সোজা যোগ করে দেখো]: 0.3 + 50 = 50.3। Metre ধরলে সেটা আড়াইটা cricket pitch! Computer আপত্তি করে না, সে শুধু সংখ্যা দেখে।",
          "দুই কাঠির সংখ্যা এভাবে যোগ হয় না, যেমন 5 টাকা আর 50 পয়সা মিলে 55 টাকা না। [same:আগে এক কাঠিতে আনো]: 300 + 50 = 350 mm, মানে 0.35 m।",
          "কোন কাঠিতে আনবে, সেটা তোমার ইচ্ছা, শুধু দুটো এক হতে হবে। Robot-এর নকশায় সাধারণত সব mm-এ লেখা হয়।",
        ],
        remember: "আগে এক unit, তারপর হিসাব।",
      },
      {
        name: "Mars-এর পথে",
        title: "এই ভুলে একটা মহাকাশযান হারিয়েছে",
        lines: [
          "1999 সালে NASA-র <b>Mars Climate Orbiter</b> নয় মাস উড়ে Mars-এর কাছে পৌঁছায়। পথে ছোট ছোট rocket মাঝে মাঝে তাকে একটু ঠেলা দিত।",
          "ঠেলা কত জোরে, সেটাও মাপা যায়, আর তার unit দুটো। 1 newton: 100 gram-এর একটা আপেল হাতে যতটা চাপ দেয়। 1 pound: তার 4.45 গুণ। পৃথিবীতে একটা program লিখতো pound-এ, আরেকটা পড়তো newton ভেবে।",
          "ধরো ঠেলা 10 pound, মানে 44.5 newton। পড়া হলো 10 newton, 4.45 গুণ কম। যানটার পথ হিসাব হতো এই ঠেলাগুলো ধরে। তাই নয় মাস পরে আসল পথ ছিল হিসাবের পথের অনেক নিচে।",
          "[goal:যাওয়ার কথা ছিল] Mars-এর 226 km ওপর দিয়ে। [real:আসলে গেল] 57 km ওপর দিয়ে। 80 km-এর নিচে Mars-এর বাতাসে তার টেকার কথা না। সে হারিয়ে গেল।",
        ],
        remember: "সংখ্যা যেখানেই লেখো, পাশে unit-ও লেখো।",
        aside: ["Programmer হিসেবে কীভাবে বাঁচবো?", "সেদিন সবাই ধরে নিয়েছিল unit ঠিক আছে, কেউ মিলিয়ে দেখেনি। তাই unit-কে type ভাবো। F# নামের programming language-এ unit সত্যিই type-এর অংশ: metre-এর সাথে second যোগ করতে গেলে program চলার আগেই সে আটকে দেয়।", "অন্য ভাষায় unit লেখো নামের মধ্যে: arm_length_m, timeout_ms। আর দেখো সংখ্যাটা আদৌ সম্ভব কি না: ছোট robot-এর চাকা 65 metre হয় না।"],
      },
      {
        name: "Unit-এর হিসাব",
        title: "Unit-এরও হিসাব হয়",
        lines: ["Robot কত দ্রুত চলে, মানে ওর <b>speed</b> কত? যতটা পথ গেল, তাকে সময় দিয়ে ভাগ করো, আর unit-গুলোকেও। s মানে second। হলুদ দুটো টেনে দেখো:"],
        formula: "{far} m ÷ {time} s = {speed} m/s",
        sliders: { far: "পথ", time: "সময়" },
        after: [
          "/ চিহ্নটাও ভাগ। তাই m/s মানে metre ভাগ second: প্রতি second-এ কত metre। ছবির সবুজ দাগগুলো প্রতি second-এর।",
          "ভুল করে [times:গুণ করলে] আসে {product}। সংখ্যাটা যে ভুল, দেখে বোঝার উপায় নেই। কিন্তু unit-টা হয় m\u00a0×\u00a0s, metre গুণ second, আর সেটা speed-এর unit না।",
        ],
        remember: "সংখ্যার সাথে unit-এরও হিসাব করো।",
      },
      {
        name: "Unit ভুল ধরে",
        title: "Unit বলে দেয় কোন হিসাব ঠিক",
        lines: [
          "Robot চলে 0.5 m/s-এ। 4 s-এ কতদূর যাবে? গুণ, না ভাগ, মনে নেই? Unit-কে জিজ্ঞেস করো।",
          "আগে ভাবো উত্তরের unit কী হবে: distance চাও, তাই m। তারপর দেখো, কোন হিসাবে m আসে।",
        ],
        ask: "কোন হিসাবটা ঠিক?",
        options: ["0.5 m/s × 4 s", "0.5 m/s ÷ 4 s", "4 s ÷ 0.5 m/s"],
        right: 0,
        replies: [
          "ঠিক। m/s-এ s দিয়ে ভাগ করা আছে, আর এখানে s দিয়ে গুণ। দুটো কেটে যায়, যেমন 6 ÷ 3 × 3 = 6। থাকে শুধু m, আর distance হয় 0.5 × 4 = 2 m।",
          "না। m/s-এ s দিয়ে ভাগ একবার করাই আছে, এখানে হলো আরেকবার। থাকে metre ভাগ second ভাগ second। সেটা শুধু m না, তাই উত্তরটা distance হতে পারে না।",
          "না। এখানে second-কে ভাগ করা হলো m/s দিয়ে, তাই m পড়লো ভাগের দিকে। সেটা শুধু m না, তাই উত্তরটা distance হতে পারে না।",
        ],
        remember: "আগে ভাবো উত্তরের unit কী হবে, তারপর হিসাব করো।",
        aside: ["এই lesson-এ কী কী শিখলাম?", "যেকোনো সংখ্যার পাশের unit পড়তে। দুটো সংখ্যাকে এক unit-এ এনে মেলাতে। আর উত্তরের unit দেখে ভুল হিসাব ধরতে।"],
      },
    ],
    practice: [
      {
        name: "kΩ থেকে Ω",
        ask: "2.2 kΩ মানে কত Ω?",
        how: "দোকানের তালিকায় একটা resistor-এর মাপ লেখা 2.2 kΩ। তোমার জানা দরকার কত Ω। আগে ভাবো: Ω কি kΩ-এর চেয়ে ছোট কাঠি, না বড়? তারপর বিন্দু সরাও।",
        unit: "Ω",
        replies: {
          right: "ঠিক। Ω ছোট কাঠি, তাই সংখ্যা বড় হয়: 2.2 × 1000 = 2200।",
          back: "না, উল্টো দিকে গেছে। Ω ছোট কাঠি, বেশি বার বসে। তাই সংখ্যাটা বড় হবে, মানে গুণ।",
          same: "না। সংখ্যা একই রেখে শুধু unit বদলালে জিনিসটাই 1000 গুণ ছোট হয়ে যায়।",
          lost: "না, বিন্দুর পরের 2 হারিয়ে গেছে। 2 kΩ মানে 2000 Ω, আর 0.2 kΩ মানে আরও 200 Ω।",
          places: "না, দিক ঠিক আছে, কিন্তু বিন্দু ঠিক তিন ঘর সরেনি। এক ঘরে 10 গুণ, এক ধাপে লাগে 1000 গুণ।",
          wrong: "না। 2.2-কে 1000 দিয়ে গুণ করো: বিন্দু তিন ঘর ডানে, ফাঁকা ঘরে 0।",
          empty: "একটা সংখ্যা লেখো।",
        },
        aside: ["আটকে গেলে: অন্য সংখ্যায় পুরো হিসাব", "3.5 kg কত g? g ছোট কাঠি, তাই সংখ্যা বড় হবে, বিন্দু যাবে ডানে।", "এক ঘর সরলে 35, দুই ঘরে 350, তিন ঘরে 3500। তাই 3500 g।"],
      },
      {
        name: "mA থেকে A",
        ask: "20 mA মানে কত A?",
        how: "ছোট একটা আলো, LED, টানে 20 mA। তোমার program সংখ্যাটা চায় A-তে। আগে ভাবো: A কি mA-র চেয়ে ছোট কাঠি, না বড়?",
        unit: "A",
        replies: {
          right: "ঠিক। A বড় কাঠি, তাই সংখ্যা ছোট হয়: 20 ÷ 1000 = 0.02।",
          back: "না, উল্টো দিকে গেছে। A বড় কাঠি, কম বার বসে। তাই সংখ্যাটা ছোট হবে, মানে ভাগ।",
          same: "না। সংখ্যা একই রেখে শুধু unit বদলালে জিনিসটাই 1000 গুণ বড় হয়ে যায়।",
          places: "না, দিক ঠিক আছে, কিন্তু বিন্দু ঠিক তিন ঘর সরেনি। 20-এর বিন্দু থাকে শেষে, 0-এর পরে। সেখান থেকে তিন ঘর বাঁয়ে, আর ফাঁকা ঘরে 0।",
          wrong: "না। 20-কে 1000 দিয়ে ভাগ করো: বিন্দু তিন ঘর বাঁয়ে, ফাঁকা ঘরে 0।",
          empty: "একটা সংখ্যা লেখো।",
        },
        aside: ["আটকে গেলে: অন্য সংখ্যায় পুরো হিসাব", "5 mA কত A? A বড় কাঠি, তাই সংখ্যা ছোট হবে, বিন্দু যাবে বাঁয়ে। 5-এর বিন্দু থাকে শেষে, শুধু লেখা হয় না।", "এক ঘর সরলে 0.5, দুই ঘরে 0.05, তিন ঘরে 0.005। তাই 0.005 A।"],
      },
      {
        name: "ছোট থেকে বড়",
        ask: "চারটাকে ছোট থেকে বড় সাজাও",
        how: "চারটা জিনিস কতটা বিদ্যুৎ নেয়। সবচেয়ে ছোটটা আগে চাপো, তারপর তার চেয়ে বড়টা: [a200:200 mA], [a005:0.05 A], [a15:1.5 A], [a900:900 µA]।",
        right: "right",
        replies: {
          start: "",
          going: "এই পর্যন্ত ঠিক। এবার বাকিগুলোর মধ্যে সবচেয়ে ছোটটা।",
          number: "না। 0.05 সবচেয়ে ছোট সংখ্যা, কিন্তু তার unit A। mA-তে আনলে 0.05 A হয় 50, আর 900 µA মাত্র 0.9।",
          early: "না, এর চেয়ে ছোট একটা এখনো বাকি। সবগুলোকে mA-তে আনো, তারপর মেলাও।",
          right: "ঠিক। mA-তে আনলে 0.9, 50, 200 আর 1500। ছবিতে দেখো, অঙ্কগুলো ধাপে ধাপে বাঁয়ে সরছে, মানে বড় হচ্ছে।",
        },
      },
      {
        name: "ভুল unit",
        ask: "Program-এর হিসাবে robot কতদূর গেছে?",
        how: [
          "চাকার এক ধার থেকে অন্য ধার 65 mm। Program-এ মাপটা দিতে হয় metre-এ, কিন্তু একজন লিখে দিল শুধু 65। তাই program ভাবে, চাকাটা 65 metre।",
          "Program distance বের করে চাকার পাক গুনে। বড় চাকা এক পাকে বেশি পথ যায়: 10 গুণ বড় চাকা, 10 গুণ পথ। Robot আসলে গেছে 2 m। Program ভাবে কত?",
        ],
        unit: "m",
        replies: {
          right: "ঠিক। 65 m হলো 65 mm-এর 1000 গুণ, তাই program-এর হিসাবে 2 m হয়ে গেল 2000 m, মানে 2 km। সব মাপ একই গুণে ভুল এলে আগে unit দেখো।",
          truth: "না, 2 m সে আসলে গেছে। কিন্তু program ভাবছে চাকাটা অনেক বড়, তাই তার হিসাব আলাদা। (2 km ভেবে থাকলে metre-এ লেখো।)",
          number: "না, 65 দিয়ে গুণ না। প্রশ্ন হলো, program চাকাটাকে কত গুণ বড় ভাবছে: 65 m হলো 65 mm-এর কত গুণ?",
          back: "না, উল্টো দিকে গেছে। চাকা বড় ভাবলে program প্রতি পাকে বেশি পথ ধরে, কম না।",
          wrong: "না। mm থেকে m এক ধাপ, মানে 1000 গুণ। চাকা 1000 গুণ বড় ভাবলে পথও 1000 গুণ। 2 m তাহলে কত হয়?",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
    ],
    build: [
      {
        name: "যা লাগবে",
        title: "একটা কাগজ কত পুরু?",
        lines: [
          "Ruler-এর সবচেয়ে ছোট ঘর 1 mm। একটা কাগজ তার চেয়েও অনেক পাতলা। তবু ওই ruler দিয়েই তুমি মাপবে, আর উত্তর দেবে mm আর µm-এ।",
          "লাগবে একটা ruler আর একটা মোটা বই, 200 পৃষ্ঠার বেশি। বই না থাকলে 100 পাতা কাগজ।",
          "তার আগে ঘরের তিনটা জিনিসের গায়ে unit পড়বে: phone-এর charger, ওষুধের পাতা আর পানির বোতল।",
        ],
      },
      {
        name: "গায়ে কী লেখা",
        title: "ঘরের জিনিসের গায়ে unit",
        lines: ["তিনটা জিনিস হাতে নাও। প্রতিটার সংখ্যা আর unit পড়ো, তারপর অন্য unit-এ লেখো। ছবিতে আমাদের তিনটা, তোমার সংখ্যা আলাদা হতে পারে। করা হলে টিক দাও, ছবি আমাদের উত্তরটা দেখাবে।"],
        ticks: [
          "Charger: “Output” লেখা লাইনে A-র আগের সংখ্যাটা mA-তে লেখো। mA থাকলে লেখো A-তে, কয়েকটা থাকলে যেকোনো একটা নাও। V, W আর বাকি চিহ্ন আসবে বিদ্যুতের lesson-এ।",
          "ওষুধের পাতা: mg-র আগের সংখ্যাটা g-তে লেখো।",
          "পানির বোতল: ml লেখা থাকলে L-এ, L লেখা থাকলে ml-এ। L মানে লিটার, ml মানে milli-লিটার।",
        ],
        after: ["নিজে মিলিয়ে নাও: ছোট কাঠিতে সংখ্যাটা বড় হয়েছে তো? বিন্দু তিন ঘর সরেছে তো?"],
      },
      {
        name: "100 পাতা",
        title: "100 পাতা একসাথে মাপো",
        lines: ["পাতা রেখে দেখো: [p1:1টা], [p10:10টা], [p100:100টা]। 1টায় ruler-এ কিছুই পড়া যায় না, 100টায় যায়। আর মাপতে একটু ভুল হলে সেটাও 100 পাতায় ভাগ হয়ে যায়, তাই এক পাতায় ভুলটা 100 গুণ ছোট।"],
        ticks: [
          "বইয়ের 1 থেকে 200 পৃষ্ঠা আলাদা করে ধরো। এক পাতার দুই পিঠে দুই পৃষ্ঠা, তাই পাতা 100টা। আলাদা কাগজ হলে 100টা গুনে নাও।",
          "পাতাগুলো শক্ত করে চেপে ধরো, মাঝে যেন বাতাস না থাকে।",
          "Ruler-এর 0 দাগ মেলাও প্রথম পাতার সাথে, আর দেখো শেষ পাতা কোথায় পড়ে। ওর 1, 2, 3 হলো cm, মাঝের ছোট ঘরগুলো mm। দুই দাগের মাঝে পড়লে আধা ধরো, যেমন 10.5।",
        ],
        ask: "100 পাতা কত mm?",
        unit: "mm",
        replies: {
          right: "ঠিক আছে। এই সংখ্যাটা পরের ধাপে লাগবে।",
          centi: "না, এটা মনে হয় cm। 1 cm মানে 10 mm, তাই 10 দিয়ে গুণ করে লেখো।",
          low: "কম মনে হচ্ছে। 1 থেকে 200 পৃষ্ঠা নিয়েছ তো? শুধু 100 পৃষ্ঠা মানে মাত্র 50 পাতা।",
          high: "বেশি মনে হচ্ছে। 200 পাতা নাওনি তো? লাগবে 200 পৃষ্ঠা, মানে 100 পাতা। আর শক্ত করে চাপো।",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "এক পাতা",
        title: "এবার একটা পাতা",
        lines: [
          "100 পাতা {pile} mm। একটা পাতা তার 100 ভাগের এক ভাগ, তাই 100 দিয়ে ভাগ করো।",
          "এক ঘর সরলে 10 গুণ, দুই ঘরে 10 × 10 = 100 গুণ। তাই বিন্দু যায় দুই ঘর বাঁয়ে।",
        ],
        ask: "একটা পাতা কত mm?",
        unit: "mm",
        replies: {
          right: "ঠিক। Ruler-এর সবচেয়ে ছোট ঘরের চেয়েও পাতলা জিনিস মেপে ফেললে।",
          back: "না, গুণ হয়ে গেছে। একটা পাতা 100টার চেয়ে পাতলা, তাই সংখ্যাটা ছোট হবে।",
          places: "না, দিক ঠিক আছে, কিন্তু বিন্দু ঠিক দুই ঘর সরেনি। ফাঁকা ঘরে 0 বসাও।",
          wrong: "না। 100 পাতার সংখ্যাটা নাও, আর তার বিন্দু দুই ঘর বাঁয়ে সরাও।",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "µm-এ",
        title: "আর সেটা µm-এ?",
        lines: ["একটা পাতা {sheet} mm। 0-গুলো পড়তে ঝামেলা, তাই এক ধাপ নিচের unit নাও, µm। কাঠি ছোট হলে সংখ্যা কোন দিকে যায়?"],
        ask: "একটা পাতা কত µm?",
        unit: "µm",
        replies: {
          right: "ঠিক। ছবির ছকে মেলাও। সব কাগজ সমান পুরু না, আর বইয়ের কাগজ আরও পাতলা হতে পারে। তাই তোমারটা একটু কম এলে ভুল না।",
          back: "না, উল্টো দিকে গেছে। µm ছোট কাঠি, বেশি বার বসে, তাই সংখ্যাটা বড় হবে।",
          places: "না, দিক ঠিক আছে, কিন্তু বিন্দু ঠিক তিন ঘর সরেনি। mm থেকে µm এক ধাপ, মানে 1000 গুণ।",
          wrong: "না। mm-এর সংখ্যাটাকে 1000 দিয়ে গুণ করো: বিন্দু তিন ঘর ডানে।",
          empty: "একটা সংখ্যা লেখো।",
        },
        sources: [
          `Driver-এর 800 mA আর 1.2 A: <a href="${L9110}">L9110S</a> আর Toshiba-র <a href="${TOSHIBA}">TB6612FNG</a>, যারা বানায় তাদের সংখ্যা। 1.2 A হলো সীমা, কাজের জন্য Toshiba বলে 1.0 A পর্যন্ত। আরও <a href="${DRIVERS}">driver</a> আছে wiki-তে।`,
          `Motor-এর 1 A: ধরে নেওয়া। <a href="${ADAFRUIT}">Adafruit</a> ছোট একটা motor মেপে পেয়েছে খালি ঘুরলে 0.16 A, আটকে দিলে 1.5 A। Phone-এর 2 A: charger-এর গায়ে যা লেখা থাকে, <a href="${CHARGER}">Belkin-এর একটায়</a> 2.4 A পর্যন্ত।`,
          `Mega, kilo, milli, micro: <a href="${PREFIXES}">BIPM</a>, যারা unit-এর নিয়ম ঠিক করে। 1024 আর kibi: <a href="${KIBI}">NIST</a>।`,
          `Bank card 0.76 mm: <a href="${CARD}">ISO/IEC 7810</a>। Paracetamol 500 mg: <a href="${TABLET}">ওষুধের কাগজে</a>। চুল 60 থেকে 80 µm: <a href="${HAIR}">মাপা</a>। Resistor কত Ω-এর হয়: <a href="${KIT}">SparkFun-এর kit-এ</a> যেমন। 3 MB ছবি আর Practice-এর চারটা সংখ্যা: বানানো উদাহরণ।`,
          `হাঁটার 12 minute: হিসাব করা, ঘণ্টায় 5 km ধরে। Cricket pitch 20.12 m: <a href="${PITCH}">ICC</a>, আর 50.3 ÷ 20.12 = 2.5। হাত 0.3 m, কলম 50 mm: ধরে নেওয়া।`,
          `Mars Climate Orbiter: <a href="${NASA}">NASA-র তদন্ত</a>, পৃষ্ঠা 6, 13, 14, 16 আর 17। 57 km পরে হিসাব করে পাওয়া। আরও কিছু ভুল মিলে এটা ধরা পড়েনি। আসলে লেখা হতো pound-second-এ, মানে ঠেলা গুণ সময়। 10 pound: উদাহরণ। আপেলের 1 newton: হিসাব করা, 0.1 kg × 9.8। F#: <a href="${FSHARP}">Microsoft</a>।`,
          `চাকা 65 mm: <a href="${WHEEL}">SparkFun</a>, আর <a href="${FASTBOT}">FastBot</a>-এও। Program metre-এ চায়: <a href="${LINO}">linorobot2</a>। একই গুণে ভুল হলে unit দেখা: <a href="${FAULTS}">wiki-র পরামর্শ</a>।`,
          `Office-এর কাগজ 104 থেকে 108 µm: যারা বানায় তাদের সংখ্যা, যেমন <a href="${MULTICOPY}">Multicopy</a> আর <a href="${EXPLORER}">Explorer</a>।`,
        ],
      },
    ],
  },
  en: {
    title: "Units: mA, kΩ and mm",
    steps: { M: "mega", k: "kilo", m: "milli", µ: "micro" },
    own: { A: "ampere", m: "metre", g: "gram", Ω: "ohm", B: "byte" },
    drivers: { first: "Driver 1", second: "Driver 2", motor: "The motor draws", most: "up to 1 A" },
    rows: { motor: "The motor draws", first: "Driver 1 can bear", second: "Driver 2 can bear", yours: "Your answer", least: "The smallest", most: "The largest" },
    cut: { pieces: "{n} pieces in {whole}", many: "{n} × {least}", card: "Bank card: 0.76 mm", pill: "Paracetamol: 500 mg", driver: "Driver 1: 800 mA" },
    reach: { here: "The arm is here", pitch: "One cricket pitch: 20 m" },
    mars: { goal: "Where it was to pass", least: "80 km: below, it cannot last", lost: "lost" },
    drive: { each: "{n} m in each second", nothing: "This is no speed", asked: "How far in 4 s?", fits: "a unit of distance", not: "This is not plain m", really: "It has really gone 2 m", thinks: "The program reckons", yours: "Your answer", wheel: "The real wheel", taken: "To the program: 65 m" },
    kit: { ruler: "Ruler", book: "Thick book", charger: "Charger", pills: "Tablets", bottle: "Water bottle" },
    paper: { one: "1 sheet", some: "{n} sheets", sheet: "One sheet", head: "How thick some things are", rows: [["Hair", "60 to 80 µm"], ["Office paper", "104 to 108 µm"], ["Bank card", "760 µm"]], yours: "Your sheet" },
    learn: [
      {
        name: "800 or 1.2",
        title: "800 or 1.2: which is more?",
        lines: [
          "A motor turns a robot's wheel. It gets its electricity from a small board, the <b>motor driver</b>. Choose one of two.",
          "This motor draws up to 1 A when it works hard. A stands for <b>ampere</b> and says how much electricity flows: a phone that charges draws about 2 A. What the motor draws, the driver has to bear, or it gets hot and breaks.",
          "One is marked 800 mA, the other 1.2 A. After this lesson you see at a glance which is more. Guess first.",
        ],
        ask: "Which driver can run this motor?",
        options: ["800 mA", "1.2 A", "Both"],
        right: 1,
        replies: [
          "No. The longer the black bar, the more a driver can bear. That of 800 mA does not reach the motor's line. The number 800 is large, but an mA is much smaller than an A.",
          "Right. The longer the black bar, the more a driver can bear. That of 800 mA does not reach the motor's line. The number 800 is large, but an mA is much smaller than an A.",
          "No, only 1.2 A. The longer the black bar, the more a driver can bear. That of 800 mA does not reach the motor's line. The number 800 is large, but an mA is much smaller than an A.",
        ],
        remember: "look at what stands beside a number too.",
      },
      {
        name: "A stick to measure with",
        title: "A unit is a stick to measure with",
        lines: [
          "How long is this robot's arm, from its shoulder to its fingertips? To measure it, take a stick and count how often it fits in.",
          "[sm:A stick of 1 metre] is longer than the arm, which ends after 3 of the stick's 10 parts: 0.3 times. [scm:A stick of 1 centimetre] fits in 30 times, [smm:one of 1 millimetre] 300 times.",
          "0.3 m, 30 cm and 300 mm: all three are the same arm. The arm has not changed, only the stick.",
          "The m, cm or mm beside the number says which stick it was. This is called the <b>unit</b>. If somebody only says “the arm is 300 long”, you know nothing: 300 of what?",
        ],
        remember: "the number says how often, the unit says which stick.",
      },
      {
        name: "Milli",
        title: "Milli: one of a thousand pieces",
        lines: [
          "Cut 1 metre into 10 pieces. Cut one of them into 10 again, and one of those into 10 once more. 10 × 10 × 10 = 1000, so a metre has 1000 such pieces.",
          "One of them is called a <b>milli</b>metre, written mm. The first m says milli, the second m metre. A bank card is even a little thinner, 0.76 mm.",
          "Milli can stand before any unit, and means the same: [cm:metre, m], [cg:gram, g], [cA:ampere, A]. A gram or an ampere is no stick to hold, but it is cut the same way.",
          "A tablet of paracetamol holds 500 mg: 500 of the 1000 pieces of a gram, so half of it. And the first driver's 800 mA? 800 of 1000 pieces, not even 1 A.",
        ],
        remember: "a small m in front means one of a thousand pieces.",
        aside: ["Where have I seen milli in code?", "In JavaScript it is setTimeout(f, 500), in Python time.sleep(0.5). Both wait half a second. The first one counts in milliseconds, written ms, the second in seconds."],
      },
      {
        name: "Kilo",
        title: "Kilo: a thousand together",
        lines: [
          "Ask for “a kilo of rice”, and all you have said is “a thousand of rice”. A thousand of what is left out: of grams. In full it is <b>kilo</b>gram, written kg.",
          "See the picture: 10 make one, 10 of those make a larger one, and 10 of those again. 1000 small ones make one large one.",
          "Kilo can stand before any unit too: [kg:rice], [km:a road], [kohm:a resistor]. 1 km is 1000 m, about 12 minutes on foot.",
          `1 kΩ is 1000 Ω. Ω, read ohm, says how much a thing holds electricity back. A resistor is made just for that, and its coloured rings say how many Ω: a few hundred to many thousands. Why one wants to hold electricity back is in <a href="../voltage-current-resistance/?en">the first lesson on electricity</a>.`,
        ],
        remember: "a k in front means a thousand together.",
        aside: ["1 KB has 1024 bytes, so why 1000?", "Computers count in twos, and ten twos multiplied make 1024. That is close to 1000, so programmers began to call it kilo as well. Where things are measured, kilo is always exactly 1000. 1024 has a name of its own: kibi, written KiB."],
      },
      {
        name: "Stairs of thousands",
        title: "Stairs of thousands",
        lines: [
          "Kilo, the unit itself, and milli are three steps of the same stairs. One step down, the unit is 1000 times smaller.",
          "Below is the same arm, and above it how long it is. See it in [l1:m], then in [lm:mm]: 0.3 becomes 300. mm is the smaller stick, so the number is larger.",
          "The arm and the digits stay as they are. Only the yellow decimal point moves: three places to the right for a step down, to the left for a step up.",
          "Why three? One place is 10 times, so three are 10 × 10 × 10 = 1000 times. An empty place gets a 0.",
          "It is the same with other things: [amp:a motor turning freely], [pill:a medicine], [ohm:a resistor].",
        ],
        remember: "each step is 1000 times, so three places.",
        aside: ["And cm?", "Centi means one of a hundred pieces, so the point moves two places: 0.3 m are 30 cm. It is used for everyday things. The drawings of a robot have mm."],
      },
      {
        name: "Mega and micro",
        title: "Two more steps: mega and micro",
        lines: [
          "One step above kilo is <b>mega</b>, written M: 1000 × 1000, a million. [photo:A photo on a phone] has 3 MB, which is 3 million bytes.",
          "One step below milli is <b>micro</b>: cut a milli piece into 1000 again, and take one. It is written µ. [hair:A hair] is about 70 µm thick. Keyboards have no µ, so many people write um.",
          "Press any step in the picture to see it in another unit. The hair is 0.07 in mm and 0.00007 in m. That is why there are so many units: take the one that makes the number easy to read.",
          "A large M and a small m are not the same: one is a million, the other one of a thousand pieces.",
        ],
        remember: "M, k, the unit itself, m, µ: each step is 1000 times smaller.",
      },
      {
        name: "Multiply or divide",
        title: "Multiply or divide?",
        lines: [
          "You want to write 1.2 A in mA. Multiply by 1000, or divide? There is nothing to learn by heart, think of the sticks.",
          "[lm:See all in mA]. mA is the smaller stick, so it fits in more often, and the number gets larger. That is multiplying: 1.2 × 1000 = 1200.",
          "[l1:See all in A]. A is the larger stick, so it fits in less often, and the number gets smaller. That is dividing: 800 ÷ 1000 = 0.8.",
          "Now you see the answer to the first question. The motor draws 1000 mA, the first driver can bear 800, the second 1200. In the same unit, the numbers themselves say which is more.",
        ],
        remember: "the smaller the stick, the larger the number.",
      },
      {
        name: "First the same unit",
        title: "0.3 m and 50 mm are not 50.3",
        lines: [
          "The arm of 0.3 m now holds a pen, which sticks out 50 mm beyond its fingertips. How far is it from the shoulder to the tip of the pen?",
          "[plain:Just add them]: 0.3 + 50 = 50.3. Taken as metres, that is two and a half cricket pitches! The computer does not mind, it only sees numbers.",
          "Numbers from two sticks cannot be added like that, just as 5 taka and 50 poisha are not 55 taka. [same:First bring them to one stick]: 300 + 50 = 350 mm, which is 0.35 m.",
          "Which stick you bring them to is up to you, as long as it is the same one. The drawings of a robot usually have everything in mm.",
        ],
        remember: "first the same unit, then the sum.",
      },
      {
        name: "On the way to Mars",
        title: "This mistake lost a spacecraft",
        lines: [
          "In 1999 NASA's <b>Mars Climate Orbiter</b> reached Mars after nine months. Small rockets gave it a push now and then.",
          "How hard a push is can be measured too, in two units. 1 newton: as hard as an apple of 100 grams presses on your hand. 1 pound: 4.45 times that. On Earth one program wrote pounds, and another one read them as newtons.",
          "Say 10 pounds, so 44.5 newtons: read as 10 newtons, 4.45 times too weak. The path was worked out with these pushes, so after nine months the real one was far below it.",
          "[goal:It was to pass] 226 km above Mars. [real:It really passed] 57 km above it. Below 80 km it could not last in the air of Mars. It was lost.",
        ],
        remember: "wherever you write a number, write its unit beside it.",
        aside: ["As a programmer, how do I stay safe?", "Everybody had taken it for granted that the unit was right, and nobody checked. So think of a unit as a type. In the programming language F# a unit really is part of the type: add metres to seconds, and it stops you before the program runs.", "In other languages put the unit into the name: arm_length_m, timeout_ms. And ask whether the number can be true at all: a small robot has no wheel of 65 metres."],
      },
      {
        name: "Reckoning with units",
        title: "Units are reckoned with too",
        lines: ["How fast does a robot drive? Its <b>speed</b> is the distance divided by the time, and the units are divided too. s stands for second. Drag the two yellow knobs:"],
        formula: "{far} m ÷ {time} s = {speed} m/s",
        sliders: { far: "Distance", time: "Time" },
        after: [
          "The sign / divides too. So m/s is metres divided by seconds: how many metres in each second. The green marks in the picture are one second apart.",
          "[times:Multiply] by mistake, and you get {product}. Nothing about that number looks wrong. But its unit is m\u00a0×\u00a0s, metres times seconds, and that is no unit of speed.",
        ],
        remember: "reckon with the units as you do with the numbers.",
      },
      {
        name: "The unit finds mistakes",
        title: "The unit shows what is right",
        lines: [
          "A robot drives at 0.5 m/s. How far does it get in 4 s? Multiply or divide, have you forgotten? Ask the unit.",
          "First think which unit the answer has to have: you want a distance, so m. Then see which calculation gives m.",
        ],
        ask: "Which calculation is right?",
        options: ["0.5 m/s × 4 s", "0.5 m/s ÷ 4 s", "4 s ÷ 0.5 m/s"],
        right: 0,
        replies: [
          "Right. In m/s it was divided by s, and here it is multiplied by s. The two undo each other, as in 6 ÷ 3 × 3 = 6. Only m is left, and the distance is 0.5 × 4 = 2 m.",
          "No. In m/s it was divided by s once already, and here once more. Metres divided by seconds twice are left. That is not plain m, so the answer cannot be a distance.",
          "No. Here seconds are divided by m/s, so the m is in what you divide by. That is not plain m, so the answer cannot be a distance.",
        ],
        remember: "first think which unit the answer has to have, then calculate.",
        aside: ["What have I learned in this lesson?", "To read the unit beside any number. To bring two numbers to the same unit and compare them. And to find a wrong calculation by the unit of its result."],
      },
    ],
    practice: [
      {
        name: "From kΩ to Ω",
        ask: "How many Ω are 2.2 kΩ?",
        how: "In a shop's list a resistor has 2.2 kΩ, and you want to know how many Ω that is. First think: is Ω a smaller stick than kΩ, or a larger one? Then move the point.",
        unit: "Ω",
        replies: {
          right: "Right. Ω is the smaller stick, so the number gets larger: 2.2 × 1000 = 2200.",
          back: "No, that went the other way. Ω is the smaller stick and fits in more often. So the number gets larger: multiply.",
          same: "No. If the number stays and only the unit changes, the thing itself becomes 1000 times smaller.",
          lost: "No, the 2 behind the point got lost. 2 kΩ are 2000 Ω, and 0.2 kΩ are 200 Ω more.",
          places: "No. The direction is right, but the point has to move exactly three places. One place is 10 times, and one step needs 1000 times.",
          wrong: "No. Multiply 2.2 by 1000: the point goes three places to the right, and empty places get a 0.",
          empty: "Write a number.",
        },
        aside: ["Stuck? The whole sum with other numbers", "How many g are 3.5 kg? g is the smaller stick, so the number gets larger, and the point goes to the right.", "One place makes 35, two make 350, three make 3500. So it is 3500 g."],
      },
      {
        name: "From mA to A",
        ask: "How many A are 20 mA?",
        how: "A tiny light, an LED, draws 20 mA. Your program wants that number in A. First think: is A a smaller stick than mA, or a larger one?",
        unit: "A",
        replies: {
          right: "Right. A is the larger stick, so the number gets smaller: 20 ÷ 1000 = 0.02.",
          back: "No, that went the other way. A is the larger stick and fits in less often. So the number gets smaller: divide.",
          same: "No. If the number stays and only the unit changes, the thing itself becomes 1000 times larger.",
          places: "No. The direction is right, but the point has to move exactly three places. The point of 20 is at its end, after the 0. From there go three places to the left, and put a 0 into empty places.",
          wrong: "No. Divide 20 by 1000: the point goes three places to the left, and empty places get a 0.",
          empty: "Write a number.",
        },
        aside: ["Stuck? The whole sum with other numbers", "How many A are 5 mA? A is the larger stick, so the number gets smaller, and the point goes to the left. The point of 5 is at its end, it is just not written.", "One place makes 0.5, two make 0.05, three make 0.005. So it is 0.005 A."],
      },
      {
        name: "From small to large",
        ask: "Put the four in order, the smallest first",
        how: "This is how much electricity four things take. Press the smallest first, then the next larger one: [a200:200 mA], [a005:0.05 A], [a15:1.5 A], [a900:900 µA].",
        right: "right",
        replies: {
          start: "",
          going: "Right so far. Now the smallest of those that are left.",
          number: "No. 0.05 is the smallest number, but its unit is A. In mA, 0.05 A are 50, and 900 µA are only 0.9.",
          early: "No, there is a smaller one left. Bring them all to mA, then compare.",
          right: "Right. In mA they are 0.9, 50, 200 and 1500. See the picture: step by step the digits move to the left, so they get larger.",
        },
      },
      {
        name: "The wrong unit",
        ask: "How far has the robot gone, as its program reckons?",
        how: [
          "The wheel is 65 mm from one side to the other. The program wants that in metres, but somebody just typed 65. So the program thinks that the wheel is 65 metres.",
          "The program finds the distance by counting the turns of the wheel. A large wheel goes farther in one turn: 10 times as large, 10 times as far. The robot has really gone 2 m. What does the program think?",
        ],
        unit: "m",
        replies: {
          right: "Right. 65 m is 1000 times 65 mm, so for the program 2 m become 2000 m, which is 2 km. When everything is wrong by the same factor, look at the unit first.",
          truth: "No, 2 m is what it has really gone. But the program thinks that the wheel is much larger, so it reckons something else. (If you meant 2 km, write it in metres.)",
          number: "No, do not multiply by 65. The question is how many times too large the program takes the wheel: how many times 65 mm is 65 m?",
          back: "No, that went the other way. With a wheel that seems larger, the program reckons more way for each turn, not less.",
          wrong: "No. From mm to m is one step, so 1000 times. If the wheel seems 1000 times as large, so does the way. What becomes of the 2 m?",
          empty: "Write a number.",
        },
      },
    ],
    build: [
      {
        name: "What you need",
        title: "How thick is a sheet of paper?",
        lines: [
          "The smallest space on a ruler is 1 mm. A sheet of paper is much thinner than that. Still you will measure it with just that ruler, and give the answer in mm and in µm.",
          "You need a ruler and a thick book, with more than 200 pages. Without a book, 100 sheets of paper will do.",
          "Before that you read the units on three things at home: a phone charger, some tablets in their strip and a water bottle.",
        ],
      },
      {
        name: "What it says on them",
        title: "Units on things at home",
        lines: ["Take the three things into your hand. Read the number and the unit on each, then write it in another unit. The picture has our three, your numbers may differ. Tick off what is done, and the picture shows our answer."],
        ticks: [
          "Charger: in the line that says “Output”, write the number before the A in mA. If it says mA, write it in A, and if there are several, take any one. V, W and the other signs come in the lesson on electricity.",
          "Tablets: write the number before the mg in g.",
          "Water bottle: if it says ml, write it in L, and if it says L, in ml. L stands for litre, ml for millilitre.",
        ],
        after: ["Check it yourself: did the number get larger with the smaller stick? Did the point move three places?"],
      },
      {
        name: "100 sheets",
        title: "Measure 100 sheets together",
        lines: ["Lay some down and see: [p1:1 sheet], [p10:10 sheets], [p100:100 sheets]. With 1 there is nothing to read on the ruler, with 100 there is. And a small mistake in measuring is divided by 100 too, so for one sheet it hardly counts."],
        ticks: [
          "Hold pages 1 to 200 of the book apart from the rest. Each sheet has two sides with a page on each, so these are 100 sheets. Of loose paper count 100.",
          "Press them together firmly, so that there is no air between them.",
          "Hold the ruler's 0 line at the first sheet, and see where the last one is. Its 1, 2, 3 are cm, the small spaces between are mm. If it ends between two lines, take a half, such as 10.5.",
        ],
        ask: "How many mm are 100 sheets?",
        unit: "mm",
        replies: {
          right: "Good. You need this number in the next step.",
          centi: "No, that looks like cm. 1 cm is 10 mm, so multiply it by 10.",
          low: "That seems little. Did you take pages 1 to 200? 100 pages are only 50 sheets.",
          high: "That seems a lot. Did you take 200 sheets? It takes 200 pages, which are 100 sheets. And press firmly.",
          empty: "Write a number.",
        },
      },
      {
        name: "One sheet",
        title: "Now one sheet",
        lines: [
          "100 sheets are {pile} mm. One sheet is one of 100 parts of that, so divide by 100.",
          "One place is 10 times, two places are 10 × 10 = 100 times. So the point goes two places to the left.",
        ],
        ask: "How many mm is one sheet?",
        unit: "mm",
        replies: {
          right: "Right. You have measured something thinner than the smallest space on the ruler.",
          back: "No, you multiplied. One sheet is thinner than 100 of them, so the number gets smaller.",
          places: "No. The direction is right, but the point has to move exactly two places. Put a 0 into empty places.",
          wrong: "No. Take the number of the 100 sheets, and move its point two places to the left.",
          empty: "Write a number.",
        },
      },
      {
        name: "In µm",
        title: "And in µm?",
        lines: ["One sheet is {sheet} mm. The zeros are hard to read, so take the unit one step below, µm. The stick is smaller now, so which way does the number go?"],
        ask: "How many µm is one sheet?",
        unit: "µm",
        replies: {
          right: "Right. Compare it with the table in the picture. Not all paper is equally thick, and that of a book may be thinner. So a little less is no mistake.",
          back: "No, that went the other way. µm is the smaller stick and fits in more often, so the number gets larger.",
          places: "No. The direction is right, but the point has to move exactly three places. From mm to µm is one step, so 1000 times.",
          wrong: "No. Multiply the number in mm by 1000: the point goes three places to the right.",
          empty: "Write a number.",
        },
        sources: [
          `The drivers' 800 mA and 1.2 A: <a href="${L9110}">L9110S</a> and Toshiba's <a href="${TOSHIBA}">TB6612FNG</a>, the makers' figures. 1.2 A is the limit, for operation Toshiba gives up to 1.0 A. More <a href="${DRIVERS}">drivers</a> are in the wiki.`,
          `The motor's 1 A: assumed. <a href="${ADAFRUIT}">Adafruit</a> measured a small motor: 0.16 A turning freely, 1.5 A when it is stopped. The phone's 2 A: what is printed on chargers, <a href="${CHARGER}">one of Belkin's</a> gives up to 2.4 A.`,
          `Mega, kilo, milli, micro: <a href="${PREFIXES}">BIPM</a>, who set the rules for units. 1024 and kibi: <a href="${KIBI}">NIST</a>.`,
          `Bank card, 0.76 mm: <a href="${CARD}">ISO/IEC 7810</a>. Paracetamol, 500 mg: <a href="${TABLET}">its leaflet</a>. A hair, 60 to 80 µm: <a href="${HAIR}">measured</a>. How many Ω resistors have: such as in <a href="${KIT}">SparkFun's kit</a>. The photo of 3 MB and the four numbers of Practice: made up as examples.`,
          `12 minutes on foot: computed, at 5 km in an hour. Cricket pitch, 20.12 m: <a href="${PITCH}">ICC</a>, and 50.3 ÷ 20.12 = 2.5. Arm of 0.3 m, pen of 50 mm: assumed.`,
          `Mars Climate Orbiter: <a href="${NASA}">NASA's inquiry</a>, pages 6, 13, 14, 16 and 17. The 57 km were computed afterwards. Other mistakes helped it to stay unnoticed. What was written were pound-seconds, push times time. 10 pounds: an example. The 1 newton of the apple: computed, 0.1 kg × 9.8. F#: <a href="${FSHARP}">Microsoft</a>.`,
          `Wheel, 65 mm: <a href="${WHEEL}">SparkFun</a>, and <a href="${FASTBOT}">FastBot</a> has it too. A program that wants metres: <a href="${LINO}">linorobot2</a>. Look at the unit when all is wrong by the same factor: <a href="${FAULTS}">the wiki's advice</a>.`,
          `Office paper, 104 to 108 µm: the makers' figures, such as <a href="${MULTICOPY}">Multicopy</a> and <a href="${EXPLORER}">Explorer</a>.`,
        ],
      },
    ],
  },
};
