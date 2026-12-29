// Every word of this lesson, in both languages. The two say the same: whoever changes one changes the other.
//
//   [thunder:thunder]            words that can be pressed: they do something in the picture
//   {speed}                      a number that the picture gives back
//
// `right` names the reply that is right. `aside` is folded: a question that some will ask, and its answer.

const FORMULA = "../turning-a-formula/";
const ANGLE = "../angle-sine-cosine/";
const WAVES = "../waves-and-frequency/";

const SOUND = "https://sengpielaudio.com/TemperatureSound.htm";
const METRE = "https://www.bipm.org/en/si-base-units/metre";
const STORM = "https://www.weather.gov/safety/lightning-science-thunder";
const SHEET = "https://cdn.sparkfun.com/datasheets/Sensors/Proximity/HCSR04.pdf";
const BRISTOL = "https://www.bio.bris.ac.uk/research/bats/britishbats/batpages/sopranopipi.htm";
const KUHLI = "https://digitalcommons.usf.edu/kip_articles/8643";
const PHASE = "https://www.ti.com/lit/wp/sloa190b/sloa190b.pdf";
const LASER = "https://www.st.com/resource/en/datasheet/vl53l0x.pdf";
const TURNS = "https://www.slamtec.com/en/c1/spec";
const TRIANGLE = "https://www.slamtec.com/en/lidar/a1";
const EYES = "https://pmc.ncbi.nlm.nih.gov/articles/PMC3520592/";
const THUMB = "https://pwg.gsfc.nasa.gov/stargaze/Sparalax.htm";
const TRAY = "https://en.wikipedia.org/wiki/Seiche";
const SENSORS = "https://robotics-wiki.jewelnath.dev/components/sensors/distance-sensor.html";

export const WORDS = {
  bn: {
    title: "Sound আর light দিয়ে distance",
    names: {
      slowed: "অনেক ধীর করে আঁকা, light-কে আরও বেশি ধীর", gone: "গেছে {n} m", metre: "1 m", there: "যাওয়া", back: "ফেরা", hundred: "100 গুণ ধীর করে দেখানো", threehundred: "300 গুণ ধীর করে দেখানো", oneway: "শুধু একদিকের পথ",
      truth: "আসলে", reads: "sensor বলে", evening: "সন্ধ্যায় sensor বলে", morning: "সকালে sensor বলে", nothing: "কিছু নেই", faster: "343-এর চেয়ে {n}% বেশি", slower: "343-এর চেয়ে {n}% কম", even: "ঠিক 343", now: "এখন", measured: "মাপে", leaves: ["যে light", "যাচ্ছে"], isBack: ["যে light", "ফিরেছে"], oneBeat: "1 তাল", beats: "সময়, তাল গুনে", degreesBehind: "{n}° পিছিয়ে", lens: "lens", call: "ডাক", echo: "echo", calls: "ডাক", echoes: "echo",
      centimetre: "1 cm যেতে আর 1 cm ফিরতে:", bySound: "sound", byLight: "light", steps: { "": "second", m: "milli", µ: "micro", n: "nano", p: "pico" },
      bright: "light কতটা উজ্জ্বল", readsHere: "sensor বলে {n} m", film: "চোখের ভেতরের পাত, অনেক বড় করে", shift: "shift", laser: "laser", side: "5 cm-এর বাহুটা অনেক বড় করে আঁকা", outside: "বাইরে: পাশে {n} cm, ওপরে 5 cm", inEye: "চোখে: পাশে 10 mm, ওপরে {n} mm", wide: "5 cm-এর বাহু আর ঘরগুলো অনেক বড় করে আঁকা", turning: "আসলে এক second-এ 10 পাক",
      deep: "পানি আর ঢেউ আসলের চেয়ে উঁচু করে আঁকা", round: "round {n}", yours: "তোমার দিক", leftEye: "বাঁ চোখ", rightEye: "ডান চোখ", thumb: "আঙুল", door: "দরজা", jump: "লাফ", arm: "হাত", tenTimes: "লাফের 10 গুণ", above: "ওপর থেকে দেখা, পাশের দিকে অনেক বড় করে আঁকা", depth: "{n} cm গভীর: {v} cm/s",
    },
    kit: { tray: ["চারকোনা tray বা box", "তলা সমান, 4 cm বা বেশি উঁচু"], water: ["পানি", "2 cm গভীর হওয়ার মতো"], rule: ["Ruler আর মাপার ফিতা", "cm দেখায় এমন"], clock: ["Stopwatch", "phone হলেও চলে"], towel: ["তোয়ালে", "tray-এর নিচে"], thumb: ["বুড়ো আঙুল", "আর ঘরে একটা দরজা"] },
    learn: [
      {
        name: "তিনজনের এক প্রশ্ন",
        title: "না ছুঁয়ে কীভাবে জানবে কত দূরে?",
        lines: [
          "অন্ধকারে বাদুড় পোকা খুঁজে পায়। Robot দেয়াল টের পায় <b>ultrasonic sensor</b> দিয়ে, যার শব্দ এত চিকন যে আমরা শুনি না। আর <b>lidar</b>, অনেক robot-এর ঘুরতে থাকা চোখ, একই কাজ করে light দিয়ে।",
          "তিনজনই কিছু একটা ছেড়ে দেয়, আর অপেক্ষা করে কখন সেটা জিনিসটায় লেগে ফিরবে। যা ফেরে, তার নাম <b>echo</b>।",
          "ছবিতে দেখো: ফেরা পর্যন্ত প্রতিটা wave মোট 2 m পথ গেছে।",
        ],
        ask: "জিনিসটা তাহলে কত দূরে?",
        options: ["1 m", "2 m", "4 m"],
        right: 0,
        replies: [
          "ঠিক। Wave গেছে আর ফিরেছে, তাই 2 m-এর ভেতরে একই পথ দুবার আছে। Program-এ প্রায় সবাই একবার এটা ভোলে, আর robot তখন ভাবে সব দেয়াল দ্বিগুণ দূরে।",
          "না, 1 m। 2 m পুরো পথ: 1 m যাওয়া, 1 m ফেরা। প্রায় সবাই একবার এই ভুল করে, আর robot তখন ভাবে সব দেয়াল দ্বিগুণ দূরে।",
          "না, 1 m। দ্বিগুণ না, অর্ধেক: 2 m-এর ভেতরেই 1 m যাওয়া আর 1 m ফেরা, দুটোই আছে।",
        ],
        remember: "Echo একই পথ দুবার যায়। Distance তার অর্ধেক।",
      },
      {
        name: "যাওয়া আর ফেরা",
        title: "সময় থেকে distance",
        lines: [
          "Sensor পথ দেখে না, সে শুধু সময় মাপে। তাতেই চলে, কারণ শব্দের speed জানা: 20 °C বাতাসে প্রতি second-এ 343 m। পথ = speed × সময়, আর distance তার অর্ধেক।",
        ],
        sliders: { wall: "দেয়াল" },
        formula: "343 × {time} s ÷ 2 = {wall} m",
        after: [
          "[echo:Echo] পথটা ভাঁজ করে: যতটা যাওয়া, ততটাই ফেরা। তাই ÷ 2।",
          "[thunder:বাজ পড়া] আলাদা। তার আলো আসে প্রায় সাথে সাথে, আর শব্দ আসে পরে: 1000 m ÷ 343, মানে প্রতি km-এ প্রায় 3 s। মেঘ থেকে তোমার কাছে পথ একবারই, তাই এখানে ÷ 2 নেই।",
        ],
        remember: "Echo-র জন্য: distance = speed × সময় ÷ 2।",
        aside: ["উল্টো করে, 4 m-এর জন্য কত সময়?", `<a href="${FORMULA}?bn">Formula-টা উল্টে নাও</a>: সময় = 2 × distance ÷ speed = 8 ÷ 343 = 0.023 s, মানে 23 ms।`],
      },
      {
        name: "গরম বাতাস",
        title: "গরম বাতাসে শব্দ আরও দ্রুত",
        lines: [
          "343 m/s হলো 20 °C-এ। শব্দ হলো একটা ধাক্কা, যা বাতাসের এক কণা থেকে পাশের কণায় যায়। গরমে কণাগুলো দ্রুত ছোটে, তাই ধাক্কাও দ্রুত যায়: প্রতি degree-তে প্রায় 0.6 m/s বেশি।",
          "সহজ একটা program এটা জানে না, সব সময় 343 ধরে। দেয়াল 2 m দূরে, আর আজ 40 °C।",
        ],
        sliders: { warm: "বাতাস" },
        formula: "{speed} m/s, {percent}",
        ask: "Sensor কী বলবে?",
        options: ["2 m-এর কম", "ঠিক 2 m", "2 m-এর বেশি"],
        right: 0,
        replies: [
          "ঠিক, 1.93 m। শব্দ 3.5% দ্রুত, তাই echo আগে ফেরে, আর program ভাবে পথ প্রায় 3.5% কম। ঠান্ডায় উল্টো: echo দেরিতে, দেয়াল দূরে মনে হয়। Slider সরিয়ে দেখো।",
          "না, 1.93 m। শব্দ এখন 3.5% দ্রুত, তাই echo আগে ফেরে। Program সেটা জানে না, সে ভাবে পথ প্রায় 3.5% কম। ঠান্ডায় উল্টো: echo দেরিতে, দেয়াল দূরে মনে হয়। Slider সরিয়ে দেখো।",
          "না, উল্টো: 1.93 m। শব্দ 3.5% দ্রুত, তাই echo আগে ফেরে, আর program ভাবে পথ প্রায় 3.5% কম। ঠান্ডায় উল্টো: echo দেরিতে, দেয়াল দূরে মনে হয়। Slider সরিয়ে দেখো।",
        ],
        remember: "বাতাস গরম: echo আগে ফেরে, দেয়াল কাছে মনে হয়।",
        aside: ["হিসাবটা কীভাবে করে?", "40 °C-এ speed 343 + (40 − 20) × 0.6 = 355 m/s, তাই 4 m যাওয়া-আসায় লাগে 4 ÷ 355 = 0.01127 s। Program হিসাব করে 343 × 0.01127 ÷ 2 = 1.93 m।", "ঠিক করতে পাশে একটা thermometer বসাও, আর program-এ লেখো speed = 331 + 0.6 × °C। 331 হলো 0 °C-এর speed।"],
      },
      {
        name: "Light-এর সময়",
        title: "আর light দিয়ে মাপলে?",
        lines: [
          "Lidar একই হিসাব করে, শুধু শব্দের জায়গায় light। এর চেয়ে দ্রুত কিছু নেই: প্রতি second-এ 30 কোটি metre।",
          "1 cm-এর তফাত ধরতে হলে sensor-কে 2 cm পথের সময় টের পেতে হয়: 1 cm যাওয়া, 1 cm ফেরা। শব্দের জন্য সেটা 0.02 m ÷ 343, মানে 58 µs।",
        ],
        ask: "Light-এর জন্য সেটা মোটামুটি কত গুণ কম?",
        options: ["1,000 গুণ", "10,000 গুণ", "900,000 গুণ"],
        right: 2,
        replies: [
          "না, অনেক বেশি: প্রায় 900,000 গুণ। 0.02 ÷ 30 কোটি = 0.000000000067 s, মানে 67 ps। তার জন্য সিঁড়িতে micro-র নিচে আরও দুটো ধাপ লাগে: nano (n), আর pico (p)। প্রতি ধাপে আবার 1000 গুণ ছোট।",
          "না, আরও বেশি: প্রায় 900,000 গুণ। 0.02 ÷ 30 কোটি = 0.000000000067 s, মানে 67 ps। তার জন্য সিঁড়িতে micro-র নিচে আরও দুটো ধাপ লাগে: nano (n), আর pico (p)। প্রতি ধাপে আবার 1000 গুণ ছোট।",
          "ঠিক। 0.02 ÷ 30 কোটি = 0.000000000067 s, মানে 67 ps। তার জন্য সিঁড়িতে micro-র নিচে আরও দুটো ধাপ লাগে: nano (n), আর pico (p)। প্রতি ধাপে আবার 1000 গুণ ছোট।",
        ],
        remember: "1 cm ধরতে: শব্দে 58 µs, light-এ 67 ps।",
        aside: ["Computer কি এত দ্রুত গুনতে পারে?", "না। 4 GHz-এর একটা processor-এর এক তাল 0.25 ns, মানে 250 ps। ওই এক তালেই light 7.5 cm চলে যায়। তাই শুধু তাল গুনে 1 cm ধরা যায় না। এই জন্য light-এর sensor-রা অন্য কৌশলও বের করেছে, একটু পরেই দেখবে।"],
      },
      {
        name: "বেশি কাছে",
        title: "বেশি কাছের জিনিস শোনা যায় না",
        lines: [
          "একটা ডাক শেষ হতে সময় লাগে। খোঁজার সময় বাদুড়ের এক ডাক প্রায় 5.7 ms, মানে 0.0057 s। ততক্ষণে শব্দ প্রায় 2 m যায়, মানে 1 m যায় আর 1 m ফেরে। তাই কাছের জিনিসের echo ফেরে ডাক শেষ হওয়ার আগেই। Echo খুব ক্ষীণ, তাই নিজের জোরালো ডাকে সেটা চাপা পড়ে (echo-র ধূসর অংশ)।",
          "পোকাটা 0.6 m দূরে। ডাক ছোট করো, যতক্ষণ না পুরো echo পরিষ্কার শোনা যায়:",
        ],
        sliders: { call: "এক ডাক" },
        formula: "343 × {called} s ÷ 2 = {blind} m",
        after: ["এর চেয়ে কাছের সব জিনিস <b>blind zone</b>-এ। বাদুড় সত্যিই তাই করে: পোকা যত কাছে, ডাক তত ছোট, শেষে 0.3 ms-ও হয়।"],
        remember: "ডাক যত ছোট, তত কাছের জিনিস শোনা যায়।",
        aside: ["আর robot-এর sensor?", "সবচেয়ে চেনা sensor HC-SR04 এক ডাকে ছাড়ে 40 kHz-এর 8টা wave: 8 ÷ 40,000 s, মানে 0.2 ms। 343 × 0.0002 s ÷ 2 = 0.034 m, তাই 3.4 cm-এর কাছে সে অন্ধ হওয়ার কথা, কিন্তু তার maker-এর কাগজে লেখা 2 cm থেকে। হয়তো কারণ তার দুই চোখ: একটা ডাকে, অন্যটা শোনে। এটা আমাদের আন্দাজ, কাগজে কারণ লেখা নেই।"],
      },
      {
        name: "বেশি তাড়াতাড়ি",
        title: "তাড়াহুড়া করলে পুরোনো উত্তর আসে",
        lines: [
          "দেয়াল 6 m দূরে, তার echo ফিরতে 35 ms লাগে। Program একটু পর পর নতুন করে ডাকে, আর মাপে শেষ ডাক থেকে পরের echo পর্যন্ত (রঙিন মোটা দাগ)। মাঝের সময় বদলাও:",
        ],
        sliders: { gap: "দুই ডাকের মাঝে" },
        sum: [["শেষ ডাক থেকে echo", "{since} ms"], ["343 × {seconds} s ÷ 2", "{ghost} m"]],
        after: [
          "আগে ডাকলে প্রথম ডাকের echo আসে দ্বিতীয় ডাকের পরে। Program সেটাকে নতুনটার echo ভাবে, আর এমন একটা দেয়াল দেখে যা নেই।",
          "তাই সবচেয়ে দূরের echo-র জন্য অপেক্ষা করো। চেনা sensor HC-SR04-এর maker বলে: 60 ms-এর বেশি।",
        ],
        remember: "আগে সবচেয়ে দূরের echo ফিরুক, তারপর আবার ডাকো।",
        aside: ["60 ms কেন, sensor তো 4 m-ই দেখে?", "4 m-এর echo ফেরে 8 ÷ 343 = 0.023 s, মানে 23 ms-এ। সেটাই সবচেয়ে কম। কিন্তু আরও দূরের দেয়ালও ক্ষীণ echo দেয়, আর সেটা পরের ডাকের সাথে মিশে যেত।", "60 ms পর পর ডাকলে second-এ 1 ÷ 0.060, মানে প্রায় 16 বার। পাশাপাশি দুটো sensor থাকলে একটা অন্যটার echo শুনে ফেলে। তাই তাদের পালা করে ডাকতে দাও।"],
      },
      {
        name: "রেখা না, cone",
        title: "কিছু শোনা গেল না, তবু দেয়াল আছে",
        lines: [
          "শব্দ রেখার মতো যায় না, torch-এর আলোর মতো ছড়ায়। এই আকারের নাম <b>cone</b>, এখানে 15° চওড়া। Sensor বলে cone-এর ভেতরে সবচেয়ে কাছের জিনিস কত দূরে, কিন্তু কোন দিকে তা বলে না।",
          "মসৃণ দেয়াল শব্দের জন্য আয়নার মতো। দেয়ালটা কাত করো, আর দেখো echo কোথায় যায়:",
        ],
        sliders: { tilt: "কাত" },
        formula: "Sensor বলে: {heard}",
        after: ["একটু বেশি কাত হলেই echo পাশ দিয়ে চলে যায়। [curtain:নরম পর্দা] শব্দটা গিলে ফেলে, তাই সেখান থেকেও কিছু ফেরে না। [smooth:মসৃণ দেয়াল]-এ ফিরে দেখো।"],
        remember: "“কিছু শুনিনি” মানে “কিছু নেই” না।",
        aside: ["দেয়াল শব্দের আয়না, light-এর না কেন?", "40 kHz-এ এক wave-এর সময় 1 ÷ 40,000 s। ততক্ষণে শব্দ যায় 343 ÷ 40,000 m, মানে 8.6 mm। একটা wave ততটাই লম্বা। দেয়ালের দানাগুলো তার চেয়ে অনেক ছোট, তাই শব্দের কাছে দেয়াল মসৃণ। Light-এর wave 0.001 mm-এরও ছোট। তার কাছে একই দেয়াল এবড়োখেবড়ো, তাই light চারদিকে ছড়ায়, আর একটু সব সময় ফেরে। কাত দেয়াল তাই lidar ভালো দেখে। কিন্তু কাচ সে প্রায়ই দেখে না: light ভেতর দিয়ে চলে যায়।"],
      },
      {
        name: "Light: তাল দিয়ে",
        title: "Light-এর তাল কতটা দেরিতে ফেরে",
        lines: [
          "একটা ঝলকে 67 ps ধরার সুযোগ একবারই। তাই অনেক sensor-এর light তালে তালে উজ্জ্বল আর মৃদু হয়, এখানে second-এ এক কোটি বার। প্রতি তালে একই ছোট দেরি আবার আসে, আর chip হাজার হাজার তাল যোগ করে।",
          "যে light ফিরেছে, সে দেরিতে আসে, তাই তার রেখা পিছিয়ে। ওপরের চূড়া থেকে নিচের পরের চূড়া পর্যন্ত একটা ruler ধরো, যার পুরো দৈর্ঘ্য এক তাল:",
        ],
        sliders: { near: "দেয়াল" },
        formula: "{late} তাল পিছিয়ে",
        after: ["এক তালে light যায় 30 কোটি m ÷ 1 কোটি = 30 m, মানে 15 m দূরে গিয়ে ফেরা। তাই distance = 15 m × কত তাল পিছিয়ে।"],
        remember: "দেয়াল যত দূরে, ফেরা light তালে তত পিছিয়ে।",
        aside: ["Chip এই সংখ্যাটা পায় কীভাবে?", "সে উজ্জ্বলতা তুলনা করে, ঠিক যখন যাওয়া light সবচেয়ে উজ্জ্বল। ফেরা light-ও তখন সমান উজ্জ্বল হলে সে পিছিয়ে নেই, অন্ধকার হলে আধা তাল পিছিয়ে।", "একবার দেখলে হয় না: 0.25 আর 0.75 তাল পিছিয়ে থাকলে ওই মুহূর্তে দুটোই সমান উজ্জ্বল। তাই chip এক তালের চারটা মুহূর্তে দেখে। চারটার সাথেই মেলে শুধু একটা সংখ্যা।"],
      },
      {
        name: "তাল থেকে angle",
        title: "এক তাল মানে এক পাক",
        lines: [
          `<a href="${WAVES}?bn#learn-1">Wave-এর lesson-এ</a> দেখেছ: একটা কাঁটা এক পাক ঘুরলে একটা wave। এখানে মোটা কাঁটা আঁকে যে light যাচ্ছে, আর কাটা রেখার কাঁটা যে light ফিরেছে।`,
          "দুটোই তীরের দিকে ঘোরে। কাটা কাঁটা যে angle-এ পিছিয়ে (রঙিন তীর), সেটাই <b>phase</b>-এর তফাত। এক পাক, 360°, মানে এক তাল, মানে 15 m। দেয়াল সরাও, 16 m পর্যন্ত:",
        ],
        sliders: { thing: "দেয়াল" },
        formula: "{shift} ÷ 360 × 15 m = {reads} m",
        after: ["16 m-এ কাঁটা এক পাক ঘুরে এসেছে, আর দেখায় ঠিক 1 m-এর মতো। Sensor তখন ভুল বলে।"],
        remember: "Phase সময়কে angle বানায়, কিন্তু এক পাকের পরে সব আবার শুরু থেকে।",
        aside: ["তাহলে 16 m আর 1 m আলাদা করবে কীভাবে?", "ভালো sensor দুটো আলাদা তাল ব্যবহার করে। প্রথম তালে 1 m দেখালে দেয়াল হতে পারে 1, 16 বা 31 m দূরে। ধরো দ্বিতীয় তালে এক পাক 12 m, আর সে দেখায় 4 m। তাহলে দেয়াল 4, 16 বা 28 m দূরে। দুটোতেই আছে শুধু 16।"],
      },
      {
        name: "Light: angle দিয়ে",
        title: "ঘড়ির বদলে একটা triangle",
        lines: [
          "Laser দেয়ালে একটা দাগ ফেলে। 5 cm পাশে একটা চোখ: একটা lens, আর তার 10 mm পেছনে একটা পাত। পাতে পাশাপাশি অনেক ছোট ঘর, যারা light টের পায়। দাগের light সোজা lens পার হয়ে একটা ঘর জ্বালায়।",
          "0 হলো ঠিক lens-এর সমান উচ্চতা। জ্বলা ঘরটা 0 থেকে কত দূরে, সেটা <b>shift</b>। দেয়াল সরাও:",
        ],
        sliders: { room: "দেয়াল" },
        formula: "shift = {spot} mm",
        after: ["দেয়াল যত দূরে, রেখাটা তত শোয়ানো, আর shift তত ছোট। 0.5 থেকে 1 m-এ অনেক ঘর পার হয়, কিন্তু 3.5 আর 4 m-এ একই ঘর জ্বলে। এত দূরে সে তফাত ধরতে পারে না।"],
        remember: "কাছে shift বড় আর ভালো মাপা যায়, দূরে প্রায় নেই।",
      },
      {
        name: "Shift থেকে distance",
        title: "এক রেখা, সবখানে সমান খাড়া",
        lines: [
          "কাটা রেখাটা সোজা। তাই বাইরে সে যতটা খাড়া, চোখের ভেতরেও ঠিক ততটাই।",
          "চোখে সে পাশে যায় 10 mm, আর ওপরে {spot} mm: ওপরে 1 হলে পাশে {ratio}। বাইরেও তাই। সেখানে সে ওপরে ওঠে 5 cm, কাজেই পাশে {ratio} × 5 cm, আর সেটাই দেয়ালের distance।",
        ],
        sliders: { room: "দেয়াল" },
        sum: [["<span class='pair-in'>চোখে: 10 mm ÷ {spot} mm</span>", "{ratio}"], ["<span class='pair-out'>বাইরে: {ratio} × 5 cm</span>", "{centi} cm"]],
        after: ["Triangle-এর একটা বাহু আর একটা angle থেকে বাকিটা বের করার এই উপায়ের নাম <b>triangulation</b>।"],
        remember: "Triangulation: জানা একটা বাহু আর কতটা খাড়া, ঘড়ি ছাড়াই distance।",
        aside: ["কারা এভাবে মাপে?", `Lidar-এর মধ্যে <a href="${TRIANGLE}">RPLIDAR A1</a>। আর তুমি নিজে: তোমার দুই চোখও এমন একটা triangle। Build-এ তোমার বুড়ো আঙুল সেটা দেখাবে।`],
      },
      {
        name: "অনেক distance",
        title: "একটা distance একটা দাগ, অনেকগুলো মিলে map",
        lines: [
          `একবার মাপলে পাও একটাই সংখ্যা। Lidar চোখটা ঘোরায়, আর প্রতিটা distance-এর পাশে লেখে কোন দিকে তাকিয়ে ছিল। <a href="${ANGLE}?bn">Sine আর cosine</a> দিয়ে সেটা map-এ একটা দাগ হয়।`,
          "ছোট একটা lidar, RPLIDAR C1, second-এ 5,000 বার মাপে আর 10 পাক ঘোরে। তাই এক পাকে 500টা দাগ, আর পাশাপাশি দুটোর মাঝে 360 ÷ 500 = 0.72°।",
          "Box-এর পেছনে কোনো দাগ নেই। [left:বাঁ দিক] থেকে দেখো, তারপর [right:ডান দিক] থেকে।",
          "এখন তুমি echo-র সময় থেকে distance বের করতে পারো, আর জানো sensor কখন ভুল বলে: বেশি কাছে, বেশি তাড়াতাড়ি, কাত দেয়ালে, গরমে।",
        ],
        remember: "Distance আর দিক, দুটো মিলে map।",
        sources: [
          `শব্দের speed: 331 + 0.6 × °C, <a href="${SOUND}">Sengpiel</a>। Light 299,792,458 m/s: <a href="${METRE}">BIPM</a>। বাজের শব্দ এক mile যায় প্রায় 5 s-এ: <a href="${STORM}">US National Weather Service</a>, আমাদের হিসাবে প্রতি km-এ 3 s।`,
          `8টা wave, 40 kHz, 2 cm থেকে 4 m, 15° আর 60 ms: <a href="${SHEET}">HC-SR04-এর কাগজ</a>। এমন sensor নিয়ে আরও: <a href="${SENSORS}">Robotics Wiki</a>। ছবিতে cone-এর ধার একদম স্পষ্ট ধরা হয়েছে, আসলে তা না।`,
          `বাদুড়: 5.7 ms-এর ডাক soprano pipistrelle-এর, <a href="${BRISTOL}">Bristol University</a>। 0.3 ms তার এক আত্মীয়ের, <a href="${KUHLI}">Pipistrellus kuhlii</a>।`,
          `Phase, এক তালে চারবার দেখা, বারবার শুরু হওয়া আর দুই তাল: <a href="${PHASE}">Texas Instruments</a>। এক কোটি বার আমাদের উদাহরণ। Light-এর wave: <a href="${LASER}">VL53L0X</a>-এ 940 nm, মানে 0.00094 mm। Laser-এর পাশের চোখের 5 cm, 10 mm আর এক ঘর 0.04 mm ধরে নেওয়া, 12 m-ও একটা উদাহরণ। 5,000 আর 10 পাক: <a href="${TURNS}">Slamtec</a>।`,
        ],
      },
    ],
    practice: [
      {
        name: "10 ms পরে",
        ask: "20 °C-এ একটা দেয়ালের echo ফিরল 10 ms পরে। দেয়াল কত metre দূরে?",
        how: "শব্দ second-এ 343 m যায়। 10 ms মানে 0.010 s।",
        unit: "m",
        replies: {
          right: "ঠিক। 343 × 0.010 = 3.43 m পুরো পথ, আর তার অর্ধেক 1.7 m।",
          both: "না, এটা পুরো পথ, যাওয়া আর ফেরা মিলে। দেয়াল তার অর্ধেক দূরে।",
          ms: "না, এখানে 10 ms-কে 10 s ধরা হয়েছে। আগে second-এ আনো: 0.010 s।",
          cm: "না, এটা cm-এ। Metre-এ লেখো।",
          wrong: "না। 343 × 0.010 দিয়ে পুরো পথ বের করো, তারপর অর্ধেক নাও।",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "কতক্ষণ অপেক্ষা",
        ask: "একটা robot শব্দ দিয়ে 5 m পর্যন্ত দেখতে চায়। আবার ডাকার আগে কমপক্ষে কত ms অপেক্ষা করবে?",
        how: "Formula উল্টাও: 5 m গিয়ে আবার 5 m ফিরতে কত সময়?",
        unit: "ms",
        replies: {
          right: "ঠিক। যাওয়া-আসা 10 m, আর 10 ÷ 343 = 0.029 s, মানে 29 ms। তাই second-এ বড়জোর 34 বার।",
          once: "না, এতে শব্দ দেয়াল পর্যন্ত মাত্র পৌঁছায়। তাকে ফিরতেও হবে।",
          seconds: "এটা second-এ। Millisecond-এ লেখো: 1000 দিয়ে গুণ।",
          long: "এতটা লাগে না। 5 m যাওয়া আর 5 m ফেরা মিলে 10 m, তাকে 343 দিয়ে ভাগ করো।",
          wrong: "না। যাওয়া-আসা মিলে 10 m। তাকে 343 দিয়ে ভাগ করো, তারপর ms-এ লেখো।",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "রাতে দেয়াল সরে গেল?",
        ask: "একটা robot সারারাত এক জায়গায় দাঁড়িয়ে। সন্ধ্যায় 20 °C-এ তার sensor বলেছিল 2.00 m, সকালে বলে 2.07 m। Program সব সময় 343 m/s ধরে। কী হয়েছে?",
        how: "Program মাপে শুধু সময়। সময়টা বেড়েছে, না কমেছে?",
        options: ["দেয়াল 7 cm সরে গেছে", "রাতে ঠান্ডা পড়েছে", "রাতে গরম বেড়েছে"],
        right: 1,
        replies: [
          "না, দেয়াল সরে না। Echo ফিরতে বেশি সময় লেগেছে, কারণ বাতাস এখন ঠান্ডা, প্রায় 0 °C, আর শব্দ ধীর।",
          "ঠিক। Echo দেরিতে ফেরে, আর program বেশি সময়কে বেশি পথ ভাবে। 0 °C-এ শব্দ 331 m/s, তাই যাওয়া-আসার 4 m-এ লাগে 4 ÷ 331 = 0.01208 s, আর 343 × 0.01208 ÷ 2 = 2.07 m।",
          "না, উল্টো। গরমে শব্দ দ্রুত, echo আগে ফেরে, আর sensor 2 m-এর কম বলতো। এখানে ঠান্ডা পড়েছে, প্রায় 0 °C।",
        ],
      },
      {
        name: "“কিছু নেই”",
        ask: "Robot চলছে, আর তার ultrasonic sensor হঠাৎ বলে “কিছু নেই”। Program এটা দিয়ে কী করবে?",
        how: "ছবিটা দেখো। Sensor মিথ্যা বলছে না, তবু দেয়াল আছে।",
        options: ["রাস্তা খালি ধরে চলতে থাকবে", "“জানি না” ধরবে: আস্তে যাবে, আর অন্যভাবে দেখবে", "দশ গুণ ঘন ঘন ডাকবে"],
        right: 1,
        replies: [
          "না। কাত দেয়াল, নরম পর্দা বা খুব কাছের জিনিসেও sensor “কিছু নেই” বলতে পারে। খালি ধরলে robot সোজা দেয়ালে যাবে।",
          "ঠিক। “কিছু শুনিনি” মানে “জানি না”। একটু ঘুরে আবার দেখা, বা light-এর একটা sensor পাশে রাখা, দুটোই কাজের।",
          "না। Echo পাশ দিয়ে চলে যাচ্ছে, যতবারই ডাকো ততবারই যাবে। আর বেশি ঘন ঘন ডাকলে পুরোনো echo-ও ঢুকে পড়ে।",
        ],
      },
    ],
    build: [
      {
        name: "যা লাগবে",
        title: "এমন echo, যা চোখে দেখা যায়",
        lines: [
          "Stopwatch দিয়ে মাপার জন্য শব্দ অনেক দ্রুত। Tray-এর পানিতে একটা ঢেউ ধীর: দেয়ালে যায়, ফেরে, আবার যায়।",
          "এক দিক তুমি ruler দিয়ে মাপবে, আর তা থেকে ঢেউয়ের speed পাবে। তারপর অন্য দিকটা মাপবে শুধু সময় দিয়ে, ঠিক যেমন sensor করে।",
          "শেষে তোমার বুড়ো আঙুল আর দুই চোখ দিয়ে একটা triangle, যেমন laser-এর।",
        ],
      },
      {
        name: "আগে speed",
        title: "জানা পথে ঢেউয়ের speed মাপো",
        warning: "Laptop আর বিদ্যুতের জিনিস পানি থেকে দূরে, phone শুকনা হাতে।",
        ticks: [
          "তোয়ালের ওপর tray রাখো, তাতে 2 cm গভীর পানি।",
          "লম্বা দিকটা ভেতরে মাপো, আর slider-এ বসাও।",
          "তোমার দিকটা 1 cm তোলো। পানি শান্ত হলে চট করে নামাও। একটা নিচু ঢেউ ওপাশে যায় আর ফেরে। ছোট ছোট কাঁপন গুনবে না।",
          "ঢেউ তোমার দিকে লাগলে ঘড়ি চালাও, আর বলো 0। যতবার তোমার দিকে ফেরে, এক বাড়াও। 5-এ থামাও।",
          "তিনবার করো। তিনটা সময়ের মাঝারিটা “5 round” slider-এ বসাও।",
        ],
        sliders: { long: "লম্বা দিক", five: "5 round" },
        after: ["এক round মানে যাওয়া আর ফেরা, তাই 5 round-এ লম্বা দিকটা 10 বার: 10 × {long} ÷ {five} = {runs} cm/s। 2 cm পানিতে যেকোনো tray-তে প্রায় 44। ঘড়ি চাপার 0.2 s ভুল লম্বা সময়ে কম গায়ে লাগে।"],
      },
      {
        name: "এবার অজানা দিক",
        title: "Ruler ছাড়া মাপো",
        lines: [
          "পানি একই থাকবে। এবার একটা লম্বা ধার ধরে তোলো আর নামাও, যেন ঢেউ চওড়া দিকে চলে। আবার 5 round-এর সময় নাও:",
        ],
        sliders: { other: "5 round" },
        after: ["ঢেউয়ের speed একটু আগে পেয়েছ {runs} cm/s। চওড়া দিক = speed × সময় ÷ 10। আগে কাগজে লেখো, ruler পরে।"],
        ask: "তোমার হিসাবে চওড়া দিক কত?",
        unit: "cm",
        replies: {
          right: "হিসাব ঠিক। এবার ruler দিয়ে মাপো। 2 cm-এর মধ্যে মিললে দারুণ! Ultrasonic sensor ঠিক এটাই করে।",
          both: "এটা দ্বিগুণ। এক round-এ ঢেউ যায় আর ফেরে, তাই 5 round-এ চওড়া দিকটা 10 বার।",
          rounds: "10 দিয়ে ভাগ হয়নি। 5 round-এ ঢেউ চওড়া দিকটা 10 বার পার হয়।",
          wrong: "হিসাবটা আবার দেখো: ওপরের speed, গুণ তোমার সময়, ভাগ 10।",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "চোখের triangle",
        title: "তোমার আঙুলও distance মাপে",
        lines: ["তোমার হাত দুই চোখের ফাঁকের প্রায় 10 গুণ লম্বা। দুই চোখ থেকে দুটো সোজা রেখা আঙুলের ভেতর দিয়ে দরজায় যায়। সোজা বলে তারা আঙুলের দুই পাশেই সমান হারে ফাঁক হয়: 10 এগোলে 1। দরজায় সেই ফাঁকটাই আঙুলের লাফ, তাই আঙুল থেকে দরজা 10 লাফ দূরে।"],
        ticks: [
          "দরজা থেকে কয়েক metre দূরে দাঁড়াও, হাত সোজা, বুড়ো আঙুল ওপরে। বাঁ চোখ বন্ধ করে দরজার বাঁ কিনারা আঙুলে ঢাকো।",
          "আঙুল নাড়াবে না। এবার ডান চোখ বন্ধ, বাঁ চোখ খোলা। আঙুলটা ডানে লাফ দেয়।",
          "লাফটা দরজার কতটা? দরজার চওড়া মেপে লাফটা cm-এ বের করো।",
          "আগে বলো: আঙুল থেকে দরজা = লাফ × 10। লেখো।",
          "এবার ফিতা দিয়ে মাপো।",
        ],
        after: ["উদাহরণ: দরজা 80 cm, লাফ তার অর্ধেক, 40 cm। তাহলে প্রায় 400 cm, মানে 4 m।"],
      },
      {
        name: "কেন একটু ভুল",
        title: "কোথায় ভুল হলো, আর কেন",
        lines: [
          "পানি: ঘড়িতে 0.2 s ভুল হলে, 6 s-এর মাপে সেটা 3%, মানে 28 cm-এর দিকে প্রায় 1 cm।",
          "ছবিতে একই tray, 2 cm আর 1 cm পানি। কম পানিতে ঢেউ ধীর। মাঝখানে পানি বদলালে তাই ভুল হতো, যেমন শব্দে হয় বাতাস ঠান্ডা হলে।",
          "আঙুল: 10 হলো অনেক মানুষের গড়। তোমার নিজের সংখ্যা = চোখ থেকে আঙুল ÷ দুই চোখের ফাঁক।",
        ],
        remember: "আগে জানা কিছু মেপে নাও, তারপর অজানাটা মাপো। এর নাম calibration।",
        aside: ["আর আসল শব্দ দিয়ে?", "বড় একটা দেয়াল থেকে 50 m দূরে দাঁড়াও, মাঝে ফাঁকা মাঠ, রাস্তা না। এমন তালে হাততালি দাও, যেন প্রতিটা তালি আগেরটার echo-র সাথে মেলে। তখন এক তাল 0.29 s, আর 20 তাল 5.8 s। ওই সময়ে শব্দ যায় 20 × 2 × 50 m = 2000 m। তাই 2000 ÷ তোমার সময় = শব্দের speed।"],
        sources: [
          `ঢেউয়ের speed এই page হিসাব করে, √(9.81 × গভীরতা), friction ছাড়া: <a href="${TRAY}">Merian-এর formula</a>। Tray-এর 40 আর 28 cm ধরে নেওয়া, 0.2 s-ও।`,
          `দুই চোখের ফাঁক গড়ে 6.2 cm: <a href="${EYES}">1,500 মানুষের মাপ</a>। হাত তার প্রায় 10 গুণ: <a href="${THUMB}">NASA</a>।`,
        ],
      },
    ],
  },
  en: {
    title: "Distance from sound and light",
    names: {
      slowed: "slowed down a lot, and light even more", gone: "it has gone {n} m", metre: "1 m", there: "there", back: "back", hundred: "shown 100 times slower", threehundred: "shown 300 times slower", oneway: "only one way",
      truth: "in truth", reads: "the sensor says", evening: "in the evening the sensor says", morning: "in the morning the sensor says", nothing: "nothing", faster: "{n}% more than 343", slower: "{n}% less than 343", even: "just the 343", now: "now", measured: "measures", leaves: ["light that", "leaves"], isBack: ["light that", "is back"], oneBeat: "1 beat", beats: "time, in beats", degreesBehind: "{n}° behind", lens: "lens", call: "call", echo: "echo", calls: "calls", echoes: "echoes",
      centimetre: "1 cm there and 1 cm back:", bySound: "sound", byLight: "light", steps: { "": "second", m: "milli", µ: "micro", n: "nano", p: "pico" },
      bright: "how bright the light is", readsHere: "the sensor says {n} m", film: "the strip in the eye, much enlarged", shift: "shift", laser: "laser", side: "the 5 cm are drawn much too large", outside: "outside: {n} cm along, 5 cm up", inEye: "in the eye: 10 mm along, {n} mm up", wide: "the 5 cm and the cells are drawn much too large", turning: "in truth it turns 10 times a second",
      deep: "water and wave are drawn higher than they are", round: "round {n}", yours: "your end", leftEye: "left eye", rightEye: "right eye", thumb: "thumb", door: "door", jump: "jump", arm: "arm", tenTimes: "10 × the jump", above: "seen from above, drawn much too wide", depth: "{n} cm deep: {v} cm/s",
    },
    kit: { tray: ["A rectangular tray or box", "flat floor, 4 cm high or more"], water: ["Water", "enough to stand 2 cm deep"], rule: ["A ruler and a tape measure", "that show cm"], clock: ["A stop watch", "a phone will do"], towel: ["A towel", "to go under the tray"], thumb: ["Your thumb", "and a door in the room"] },
    learn: [
      {
        name: "Three with one question",
        title: "How far is it, without touching it?",
        lines: [
          "In the dark a bat finds a moth. A robot notices a wall with an <b>ultrasonic sensor</b>, whose sound is too high for our ears. And a <b>lidar</b>, the turning eye of many robots, does the same with light.",
          "All three send something out, and wait until it has hit the thing and is back. What comes back is called an <b>echo</b>.",
          "See the picture: until it was back, each wave has gone 2 m in all.",
        ],
        ask: "So how far away is the thing?",
        options: ["1 m", "2 m", "4 m"],
        right: 0,
        replies: [
          "Right. The wave went there and came back, so the 2 m hold the same way twice. Almost everybody forgets this once in a program, and then the robot believes that every wall is twice as far away.",
          "No, 1 m. The 2 m are the whole way: 1 m there and 1 m back. Almost everybody makes this mistake once, and then the robot believes that every wall is twice as far away.",
          "No, 1 m. Not twice, but half: the 2 m already hold both, 1 m there and 1 m back.",
        ],
        remember: "An echo goes the same way twice. The distance is half of it.",
      },
      {
        name: "There and back",
        title: "From a time to a distance",
        lines: [
          "A sensor only measures the time. That is enough, for the speed of sound is known: 343 m in each second, in air of 20 °C. The way is speed × time, and the distance is half of it.",
        ],
        sliders: { wall: "Wall" },
        formula: "343 × {time} s ÷ 2 = {wall} m",
        after: [
          "[echo:An echo] folds its way: as far there as back. That is why there is ÷ 2.",
          "[thunder:Thunder] is different. Its light is here almost at once. Its sound comes later: 1000 m ÷ 343 is about 3 s for each km. From the cloud to you it goes only once, so here there is no ÷ 2.",
        ],
        remember: "For an echo: distance = speed × time ÷ 2.",
        aside: ["And the other way round: how long do 4 m take?", `<a href="${FORMULA}?en">Turn the formula round</a>: time = 2 × distance ÷ speed = 8 ÷ 343 = 0.023 s, that is 23 ms.`],
      },
      {
        name: "Warm air",
        title: "Sound is faster in warm air",
        lines: [
          "343 m/s holds at 20 °C. Sound is a push that goes from one tiny part of the air to the next. In warm air these are faster, and so is the push: about 0.6 m/s more for each degree.",
          "A simple program always reckons with 343. The wall is 2 m away, and today it is 40 °C.",
        ],
        sliders: { warm: "Air" },
        formula: "{speed} m/s, {percent}",
        ask: "What will the sensor say?",
        options: ["Less than 2 m", "Exactly 2 m", "More than 2 m"],
        right: 0,
        replies: [
          "Right, 1.93 m. The sound is 3.5% faster, so the echo is back sooner, and the program believes that the way is about 3.5% shorter. In the cold the echo is late, and the wall seems farther. Move the slider and see.",
          "No, 1.93 m. The sound is 3.5% faster now, so the echo is back sooner. The program does not know that, and believes that the way is about 3.5% shorter. In the cold the echo is late, and the wall seems farther. Move the slider and see.",
          "No, the other way round: 1.93 m. The sound is 3.5% faster, so the echo is back sooner, and the program believes that the way is about 3.5% shorter. In the cold the echo is late, and the wall seems farther. Move the slider and see.",
        ],
        remember: "Warmer air: the echo is back sooner, and the wall seems nearer.",
        aside: ["How does one work it out?", "At 40 °C the speed is 343 + (40 − 20) × 0.6 = 355 m/s, so the 4 m there and back take 4 ÷ 355 = 0.01127 s. The program reckons 343 × 0.01127 ÷ 2 = 1.93 m.", "To mend that, put a thermometer beside it, and write in your program: speed = 331 + 0.6 × °C. The 331 is the speed at 0 °C."],
      },
      {
        name: "The time of light",
        title: "And if one measures with light?",
        lines: [
          "A lidar does the same sum with light. Nothing is faster: 300 million metres in a second.",
          "To notice 1 cm more or less, a sensor has to notice the time of 2 cm: 1 cm there, 1 cm back. With sound that is 0.02 m ÷ 343, so 58 µs.",
        ],
        ask: "About how many times less is it with light?",
        options: ["1,000 times", "10,000 times", "900,000 times"],
        right: 2,
        replies: [
          "No, far more: about 900,000 times. 0.02 ÷ 300 million = 0.000000000067 s, that is 67 ps. That needs two more steps below micro, each 1000 times smaller: nano (n) and pico (p).",
          "No, more: about 900,000 times. 0.02 ÷ 300 million = 0.000000000067 s, that is 67 ps. That needs two more steps below micro, each 1000 times smaller: nano (n) and pico (p).",
          "Right. 0.02 ÷ 300 million = 0.000000000067 s, that is 67 ps. That needs two more steps below micro, each 1000 times smaller: nano (n) and pico (p).",
        ],
        remember: "To notice 1 cm: 58 µs with sound, 67 ps with light.",
        aside: ["Can a computer count that fast?", "No. One beat of a processor with 4 GHz takes 0.25 ns, that is 250 ps. In this one beat light goes 7.5 cm. So one cannot notice 1 cm by counting beats alone. That is why sensors with light have found other ways too, as you will see soon."],
      },
      {
        name: "Too near",
        title: "What is too near is not heard",
        lines: [
          "A call takes time. While it searches, a bat's call lasts about 5.7 ms, that is 0.0057 s. Meanwhile sound goes almost 2 m, so 1 m there and 1 m back. The echo of a nearer thing comes too early, and the loud call drowns it (its grey part).",
          "The moth is 0.6 m away. Shorten the call until the whole echo is heard clearly:",
        ],
        sliders: { call: "One call" },
        formula: "343 × {called} s ÷ 2 = {blind} m",
        after: ["All that is nearer lies in the <b>blind zone</b>. Bats really do this: near the moth their calls get shorter, down to 0.3 ms."],
        remember: "The shorter the call, the nearer the things that can be heard.",
        aside: ["And the sensor of a robot?", "The best-known one, the HC-SR04, sends 8 waves of 40 kHz in one call: 8 ÷ 40,000 s, that is 0.2 ms. 343 × 0.0002 s ÷ 2 = 0.034 m, so it should be blind nearer than 3.4 cm, but its maker's sheet says that it measures from 2 cm. Perhaps that is because it has two eyes: one calls, the other listens. This is our guess, the sheet gives no reason."],
      },
      {
        name: "Too soon",
        title: "Too soon: an old answer",
        lines: [
          "The wall is 6 m away, its echo takes 35 ms. The program calls again and again, and measures from its last call to the next echo (thick line):",
        ],
        sliders: { gap: "Between two calls" },
        sum: [["last call to next echo", "{since} ms"], ["343 × {seconds} s ÷ 2", "{ghost} m"]],
        after: [
          "If the second call comes too soon, the program takes the old echo for the new one, and sees a wall that is not there.",
          "So wait for the farthest echo that may come. The maker of the well-known sensor HC-SR04 says: more than 60 ms.",
        ],
        remember: "First let the farthest echo come back, then call again.",
        aside: ["Why 60 ms, if the sensor sees only 4 m?", "An echo from 4 m takes 8 ÷ 343 = 0.023 s, that is 23 ms. This is the least. But walls still farther away echo faintly too, and that would mix with the next call.", "With 60 ms each, one can call 1 ÷ 0.060, so about 16 times a second. And of two sensors side by side, one hears the echo of the other. So let them call in turn."],
      },
      {
        name: "A cone, not a line",
        title: "It hears nothing, yet there is a wall",
        lines: [
          "Sound spreads like the light of a torch, in a <b>cone</b>, here 15° wide. The sensor says how far the nearest thing in the cone is, but not in which direction.",
          "To sound, a smooth wall is like a mirror. Tilt the wall, and see where the echo goes:",
        ],
        sliders: { tilt: "Tilt" },
        formula: "the sensor says: {heard}",
        after: ["Tilted too far, the echo passes by at the side. [curtain:A soft curtain] swallows the sound, so nothing comes back either. Go back to [smooth:the smooth wall]."],
        remember: "“I heard nothing” does not mean “there is nothing”.",
        aside: ["Why is a wall a mirror for sound, and not for light?", "At 40 kHz one wave takes 1 ÷ 40,000 s. Meanwhile sound goes 343 ÷ 40,000 m, that is 8.6 mm, and so long is one wave. The grains of the wall are much smaller, so to sound the wall is smooth. The waves of light are shorter than 0.001 mm. To them the same wall is rough, so light is thrown in all directions, and a little always comes back. That is why a lidar sees a tilted wall better. But often it does not see glass: light goes through it."],
      },
      {
        name: "Light: by its beat",
        title: "How late is the beat of the light?",
        lines: [
          "One flash gives one chance to catch 67 ps. So many sensors make their light brighter and dimmer, here 10 million times a second. Up and down is one beat. Each beat has the same small delay, and a chip can add up thousands.",
          "The light that is back comes late, so its curve is behind. Lay a ruler, one beat long, from a top of the upper curve to the next top of the lower:",
        ],
        sliders: { near: "Wall" },
        formula: "{late} of a beat behind",
        after: ["In one beat light goes 300 million ÷ 10 million = 30 m, 15 m there and 15 m back. So distance = 15 m × part of a beat."],
        remember: "The farther the wall, the later the beat.",
        aside: ["How does a chip find this number?", "It compares brightness, just when the light that leaves is brightest. If the light that is back is as bright then, it is not behind. If it is dark, it is half a beat behind.", "One look is not enough: 0.25 and 0.75 of a beat behind are equally bright at that moment. So the chip looks at four moments of each beat. Only one number fits all four."],
      },
      {
        name: "From beat to angle",
        title: "One beat is one turn",
        lines: [
          `In <a href="${WAVES}?en#learn-1">the lesson on waves</a> one turn of a hand drew one wave. The thick hand draws the light that leaves, the dashed one the light that is back.`,
          "Both turn as the black arrow shows. How far the dashed one is behind (coloured arrow) is the difference in <b>phase</b>. One turn, 360°, is one beat, so 15 m. Move the wall to 16 m:",
        ],
        sliders: { thing: "Wall" },
        formula: "{shift} ÷ 360 × 15 m = {reads} m",
        after: ["At 16 m the hand has gone round once, and shows the same as at 1 m. Then the sensor is wrong."],
        remember: "Phase turns time into an angle. After a full turn it begins again.",
        aside: ["So how does one tell 16 m from 1 m?", "Good sensors use two different beats. If the first shows 1 m, the wall may be at 1, 16 or 31 m. Say that one turn of the second is 12 m, and it shows 4 m. Then the wall may be at 4, 16 or 28 m. Only 16 is in both."],
      },
      {
        name: "Light: by an angle",
        title: "A triangle in place of a clock",
        lines: [
          "A laser makes a dot on the wall. 5 cm beside it is an eye: a lens, and 10 mm behind it a strip of many tiny light cells side by side. Light from the dot goes straight through the lens and lights one cell.",
          "0 is just level with the lens. How far the lit cell is from 0 is the <b>shift</b>. Move the wall:",
        ],
        sliders: { room: "Wall" },
        formula: "shift = {spot} mm",
        after: ["The farther the wall, the flatter the line, and the smaller the shift. From 0.5 to 1 m it passes many cells, but at 3.5 and at 4 m the same cell is lit. So far away it cannot tell them apart."],
        remember: "Near by the shift is large and easy to measure, far away it is almost gone.",
      },
      {
        name: "From shift to distance",
        title: "One line, equally steep everywhere",
        lines: [
          "The dashed line is straight. So in the eye it is just as steep as outside.",
          "In the eye it goes 10 mm along and {spot} mm up: {ratio} along for each 1 up. Outside it is the same. There it goes 5 cm up, so {ratio} × 5 cm along, and that is the distance of the wall.",
        ],
        sliders: { room: "Wall" },
        sum: [["<span class='pair-in'>in the eye: 10 mm ÷ {spot} mm</span>", "{ratio}"], ["<span class='pair-out'>outside: {ratio} × 5 cm</span>", "{centi} cm"]],
        after: ["To find the rest of a triangle from one side and an angle is called <b>triangulation</b>."],
        remember: "Triangulation: a side that one knows, and how steep the line is, give the distance without a clock.",
        aside: ["Who measures like this?", `Among the lidars the <a href="${TRIANGLE}">RPLIDAR A1</a>. And you yourself: your two eyes make such a triangle too. In Build your thumb will show it.`],
      },
      {
        name: "Many distances",
        title: "One distance is a dot, many make a map",
        lines: [
          `Measure once, and you get a single number. A lidar turns its eye, and beside each distance it writes in which direction it looked. With <a href="${ANGLE}?en">sine and cosine</a> that becomes a dot on a map.`,
          "A small lidar, the RPLIDAR C1, measures 5,000 times a second and turns 10 times. So one turn has 500 dots, and between two neighbours lie 360 ÷ 500 = 0.72°.",
          "Behind the box there is no dot. Look from [left:the left], and then from [right:the right].",
          "Now you can find a distance from the time of an echo, and you know when a sensor is wrong: too near, too soon, at a tilted wall, in warm air.",
        ],
        remember: "Distance and direction together make a map.",
        sources: [
          `The speed of sound: 331 + 0.6 × °C, <a href="${SOUND}">Sengpiel</a>. Light 299,792,458 m/s: <a href="${METRE}">BIPM</a>. Thunder goes a mile in about 5 s: <a href="${STORM}">US National Weather Service</a>, by our sum 3 s for each km.`,
          `8 waves, 40 kHz, 2 cm to 4 m, 15° and 60 ms: <a href="${SHEET}">the sheet of the HC-SR04</a>. More on such sensors: <a href="${SENSORS}">Robotics Wiki</a>. In the picture the cone has a sharp edge, which it does not really have.`,
          `Bats: the call of 5.7 ms is that of a soprano pipistrelle, <a href="${BRISTOL}">Bristol University</a>. The 0.3 ms are those of a relative, <a href="${KUHLI}">Pipistrellus kuhlii</a>.`,
          `Phase, four looks in a beat, how it begins again, and two beats: <a href="${PHASE}">Texas Instruments</a>. The 10 million are our example. Waves of light: 940 nm in the <a href="${LASER}">VL53L0X</a>, that is 0.00094 mm. The 5 cm, the 10 mm and the cells of 0.04 mm in the eye beside the laser are assumed, and the 12 m are an example too. 5,000 and 10 turns: <a href="${TURNS}">Slamtec</a>.`,
        ],
      },
    ],
    practice: [
      {
        name: "After 10 ms",
        ask: "At 20 °C the echo of a wall is back after 10 ms. How many metres away is the wall?",
        how: "Sound goes 343 m in a second. 10 ms are 0.010 s.",
        unit: "m",
        replies: {
          right: "Right. 343 × 0.010 = 3.43 m is the whole way, and half of it is 1.7 m.",
          both: "No, this is the whole way, there and back. The wall is half as far away.",
          ms: "No, this takes the 10 ms for 10 s. Turn them into seconds first: 0.010 s.",
          cm: "No, these are cm. Write it in metres.",
          wrong: "No. Find the whole way with 343 × 0.010, and then take half of it.",
          empty: "Write a number.",
        },
      },
      {
        name: "How long to wait",
        ask: "A robot wants to see up to 5 m with sound. How many ms does it have to wait, at least, before it calls again?",
        how: "Turn the formula round: how long do 5 m there and 5 m back take?",
        unit: "ms",
        replies: {
          right: "Right. There and back are 10 m, and 10 ÷ 343 = 0.029 s, that is 29 ms. So at most 34 times a second.",
          once: "No, in this time the sound only gets to the wall. It has to come back too.",
          seconds: "These are seconds. Write it in milliseconds: times 1000.",
          long: "It does not take that long. 5 m there and 5 m back are 10 m. Divide them by 343.",
          wrong: "No. There and back are 10 m. Divide them by 343, and write it in ms.",
          empty: "Write a number.",
        },
      },
      {
        name: "Did the wall move?",
        ask: "A robot stood in one place all night. In the evening, at 20 °C, its sensor said 2.00 m, and in the morning it says 2.07 m. Its program always reckons with 343 m/s. What has happened?",
        how: "The program measures only a time. Did that get longer or shorter?",
        options: ["The wall moved by 7 cm", "It got colder in the night", "It got warmer in the night"],
        right: 1,
        replies: [
          "No, walls do not move. The echo took longer to come back, because the air is cold now, about 0 °C, and the sound is slower.",
          "Right. The echo is back later, and the program takes more time for more way. At 0 °C sound goes 331 m/s, so 4 m there and back take 4 ÷ 331 = 0.01208 s, and 343 × 0.01208 ÷ 2 = 2.07 m.",
          "No, the other way round. In warm air sound is faster, the echo is back sooner, and the sensor would say less than 2 m. Here it got colder, to about 0 °C.",
        ],
      },
      {
        name: "“Nothing”",
        ask: "A robot is driving, and its ultrasonic sensor suddenly says “nothing”. What should the program do with that?",
        how: "Look at the picture. The sensor does not lie, and yet there is a wall.",
        options: ["Take the way for free, and drive on", "Take it for “I don't know”: go slowly, and look in another way", "Call ten times as often"],
        right: 1,
        replies: [
          "No. At a tilted wall, a soft curtain or something very near, a sensor may say “nothing” too. If the program takes that for free, the robot drives straight into the wall.",
          "Right. “I heard nothing” means “I don't know”. To turn a little and look again helps, and so does a second sensor that uses light.",
          "No. The echo passes by at the side, and it will do so each time you call. And if you call too often, old echoes come in as well.",
        ],
      },
    ],
    build: [
      {
        name: "What you need",
        title: "An echo that you can watch",
        lines: [
          "Sound is much too fast for a stop watch. A wave of water in a tray is slow: it runs to the wall, comes back, and runs again.",
          "One side you measure with a ruler, and from it you get the speed of the wave. Then you measure the other side with nothing but the time, just as a sensor does.",
          "At the end your thumb and your two eyes make a triangle, like that of the laser.",
        ],
      },
      {
        name: "First the speed",
        title: "First a way that you know",
        warning: "Keep the laptop and everything electric away from the water, and the phone in a dry hand.",
        ticks: [
          "Put the tray on the towel, with water 2 cm deep.",
          "Measure the long side, inside, and set the slider to it.",
          "Lift your end by 1 cm, let the water calm down, and set it down fast. One low wave runs to and fro. Ignore ripples.",
          "When the wave touches your end, start the watch and count 0. Stop when it is back for the 5th time.",
          "Do it three times. Set “5 rounds” to the middle time.",
        ],
        sliders: { long: "Long side", five: "5 rounds" },
        after: ["A round is there and back, so 5 rounds are 10 long sides: 10 × {long} ÷ {five} = {runs} cm/s. 2 cm of water give about 44 in any tray. Pressing 0.2 s late matters less in a long time, so 5 rounds."],
      },
      {
        name: "Now the unknown side",
        title: "Measure without a ruler",
        lines: [
          "The water stays the same. This time lift one of the long edges and set it down, so that the wave runs across the tray. Take the time of 5 rounds again:",
        ],
        sliders: { other: "5 rounds" },
        after: ["You have just found the speed of the wave: {runs} cm/s. The short side = speed × time ÷ 10. Write it down first. The ruler comes after."],
        ask: "How long is the short side, by your sum?",
        unit: "cm",
        replies: {
          right: "Your sum is right. Now measure it with the ruler. Within 2 cm is great! This is just what an ultrasonic sensor does.",
          both: "This is twice as much. In one round the wave goes there and back, so in 5 rounds it runs along the short side 10 times.",
          rounds: "This is not divided by 10 yet. In 5 rounds the wave runs along the short side 10 times.",
          wrong: "Look at your sum again: the speed above, times your time, divided by 10.",
          empty: "Write a number.",
        },
      },
      {
        name: "The triangle of your eyes",
        title: "Your thumb measures distance too",
        lines: ["Your arm is about 10 times as long as your eyes are apart. From both eyes a straight line runs through the thumb to the door. On both sides of the thumb they part equally fast: 1 across for 10 along. On the door that gap is the jump of the thumb, so from thumb to door it is 10 jumps."],
        ticks: [
          "Stand a few metres from a door, arm straight, thumb up. Close the left eye. Cover the door's left edge.",
          "Keep your thumb still. Close the right eye and open the left: the thumb jumps to the right.",
          "How much of the door did it jump? Measure the door, and find the jump in cm.",
          "Write down first: thumb to door = jump × 10.",
          "Now measure with the tape.",
        ],
        after: ["For example: a door of 80 cm, a jump of half of it, 40 cm. So it is 4 m away."],
      },
      {
        name: "Why it is a little off",
        title: "What was off, and why",
        lines: [
          "Water: 0.2 s wrong on the watch is 3% of a time of 6 s, so about 1 cm on a side of 28 cm.",
          "The picture shows the same tray with 2 cm and with 1 cm of water. In less water the wave is slower. If you had changed the water in between, your sum would be wrong, as with sound when the air gets colder.",
          "Thumb: the 10 is an average of many people. Your own number = from your eye to your thumb ÷ how far your eyes are apart.",
        ],
        remember: "First measure something that you know, then what you do not know. This is called calibration.",
        aside: ["And with real sound?", "Stand 50 m from a large wall, with an open field in between and no road. Clap so that each clap falls together with the echo of the one before. Then one beat is 0.29 s, and 20 beats are 5.8 s. In this time sound goes 20 × 2 × 50 m = 2000 m, so 2000 ÷ your time = the speed of sound."],
        sources: [
          `This page computes the speed of the wave, √(9.81 × depth), without friction: <a href="${TRAY}">Merian's formula</a>. The 40 and 28 cm of the tray are assumed, and so are the 0.2 s.`,
          `Eyes are 6.2 cm apart on average: <a href="${EYES}">1,500 people measured</a>. An arm is about 10 times that: <a href="${THUMB}">NASA</a>.`,
        ],
      },
    ],
  },
};
