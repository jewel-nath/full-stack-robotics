// Every word of this lesson, in both languages. The two say the same: whoever changes one changes the other.
//
//   [curtain:A curtain]          words that can be pressed: they do something in the picture
//   {width}                      a number that the picture gives back
//   class="later"                hidden until the question is answered, or until the sentence to keep is found
//
// `right` names the reply that is right. `aside` is folded: a question that some will ask, and its answer.

import { LASER_PROGRAM, SONAR_PROGRAM } from "./programs.js";

const ECHO = "../echo-distance/";
const MEAN = "../mean-and-spread/";
const PLACES = "../places-and-frames/";
const MOTION = "../motion/";
const LEVEL = "../logic-level/";

const SHEET = "https://cdn.sparkfun.com/datasheets/Sensors/Proximity/HCSR04.pdf";
const LASER = "https://www.st.com/resource/en/datasheet/vl53l0x.pdf";
const STATUS = "https://www.st.com/resource/en/user_manual/um2039-world-smallest-timeofflight-ranging-and-gesture-detection-sensor-application-programming-interface-stmicroelectronics.pdf";
const SHARP = "https://www.pololu.com/file/0J85/gp2y0a21yk0f.pdf";
const LIDAR = "https://www.slamtec.com/en/c1/spec";
const DRIVER = "https://github.com/Slamtec/sllidar_ros2";
const CODES = "https://www.ros.org/reps/rep-0117.html";
const LIBRARY = "https://github.com/pololu/vl53l0x-arduino";
const FORUM = "https://forum.pololu.com/t/why-8190-and-8191-are-displayed-when-outputting-distance-with-vl53l0x/24750";
const PULSE = "https://docs.arduino.cc/language-reference/en/functions/advanced-io/pulseIn/";
const BEAMS = "https://maxbotix.com/blogs/blog/reading-beam-patterns";
const SOFT = "https://maxbotix.com/blogs/blog/target-acoustics";
const SLANT = "https://www.ti.com/lit/pdf/slaa907";
const GLASS = "https://web.eecs.umich.edu/~kuipers/papers/Foster-icra-13.pdf";
const LUX = "https://www.open.edu/openlearn/nature-environment/energy-buildings/content-section-5.2.3";
const SHOP = { sonar: "https://www.adafruit.com/product/3942", three: "https://www.adafruit.com/product/4007", laser: "https://www.pololu.com/product/2490", sharp: "https://www.pololu.com/product/136", lidar: "https://www.dfrobot.com/product-2803.html" };
const IDE = "https://www.arduino.cc/en/software";
const INSTALL = "https://docs.espressif.com/projects/arduino-esp32/en/latest/installing.html";
const STRAPS = "https://documentation.espressif.com/esp32_datasheet_en.pdf";
const WIKI = "https://robotics-wiki.jewelnath.dev/components/sensors/distance-sensor.html";
const SAFE = "https://robotics-wiki.jewelnath.dev/guides/keep-a-small-driving-robot-safe.html";

const listing = (program) => `<code class="listing">${program.trimEnd().replaceAll("&", "&amp;").replaceAll("<", "&lt;")}</code>`;

export const WORDS = {
  bn: {
    title: "Distance sensor",
    names: {
      four: { sonar: "ultrasonic, HC-SR04", laser: "ছোট laser, VL53L0X", sharp: "infrared, Sharp", lidar: "lidar, RPLIDAR C1" }, around: "চারদিকে 500টা দাগ", nothing: "কিছু নেই", sonarSays: "ultrasonic sensor বলে", bySound: "sound দিয়ে", byLight: "light দিয়ে",
      white: "সাদা", grey: "গাঢ় ধূসর", inside: "ঘরের ভেতরে", outside: "বাইরে, মেঘলা দিনে", promised: "maker কথা দেয় অন্তত", glass: "কাচ", mirror: "আয়না",
      farCm: "আসলে কত দূরে, cm", volts: "sensor দেয়, V", programSays: "program ভাবে:", lens: "ওই দেয়ালের 40 cm, বড় করে:", legWide: "চেয়ারের পা, 3 cm মোটা, ওপর থেকে দেখা", hits: ["ফাঁকে পড়েছে", "1টা দাগ লেগেছে", "2টা বা বেশি দাগ লেগেছে"],
      trueWall: "কালো রেখা আসল দেয়াল, রঙিন দাগ program যেখানে বসায়", slower: "30 গুণ ধীর করে দেখানো", post: "খুঁটি, দুবার", lidarFree: "lidar বলে: সামনে খালি", floorThere: "নিচে তাকানো laser বলে: মেঝে আছে", floorGone: "নিচে তাকানো laser বলে: মেঝে নেই!", ends: { shoe: "জুতায় ধাক্কা", table: "table-এর কিনারায় ধাক্কা", step: "ধাপ থেকে পড়ে গেল", saved: "আগেই থেমেছে" },
      codeFix: ["if (reading <= 0 || reading > 1200) slowly();", "else if (reading < 300) stop(); else drive();"], fixes: "এভাবে ভালো:", codeHead: ["কে বলে", "সে দেয়", "প্রথম program"], codes: [["HC-SR04", "0", "চিরকাল দাঁড়িয়ে থাকে"], ["VL53L0X", "8190 mm", "চলতে থাকে"], ["VL53L0X, চুপ থাকলে", "65535", "চলতে থাকে"], ["lidar, ROS-এ", "inf", "চলতে থাকে"]], codeLine: "if (reading < 300) stop(); else drive();", bumps: "কাচের দরজায় ধাক্কা", drivesOn: "চলছে", stays: "দাঁড়িয়ে আছে, অথচ সামনে খালি",
      lastThree: "reading, cm: শেষ তিনটা ঘের দেওয়া", inOrder: "ছোট থেকে বড় সাজালে", smallest: "সবচেয়ে ছোট", largest: "সবচেয়ে বড়", middleSays: "মাঝেরটা:", slowly: "জানি না: আস্তে চলো", halts: "30-এর কম: থামো", goes: "চলো", seconds: "সময়, s", speed: "speed, m/s",
      dangers: ["কাচের দরজা", "কাত দেয়াল", "পর্দা, cushion", "কড়া রোদ", "5 cm দূরে", "চারদিক একসাথে"], short: { sonar: ["ultra-", "sonic"], laser: ["ছোট", "laser"], sharp: ["infra-", "red"], lidar: ["lidar", ""] }, price: "দাম", can: "পারে", canNot: "পারে না", covers: "6টার মধ্যে {n}টা ঢাকা",
      wider: "ফাঁকগুলো অনেক বড় করে আঁকা", leftSays: "বাঁ sensor বলে, cm", phases: ["বাঁটা একা", "দুটোই চলছে", "ডানটার মুখ ঢাকা"], left: "বাঁ", right: "ডান", threeCm: "শেষ তিনটা reading, cm",
      screen: "Serial Monitor-এ, যেমন:", serial: ["50.2", "50.1", "50.2"], targets: ["দেয়াল, সোজা", "দেয়াল, 45° ঘোরানো", "cushion", "জানালা, বন্ধ"], fourHead: ["HC-SR04", "VL53L0X"], expected: [["50 cm", "50 cm"], ["কিছু নেই", "50 cm"], ["কিছু নেই", "50 cm"], ["50 cm", "50 বা বাইরে"]],
      spotBack: "আলোর দাগ torch-এর পেছনের কাগজে", spotGone: "আলোর দাগ পাশে চলে গেছে", paperBright: "কাগজ সব দিক থেকে উজ্জ্বল দেখায়", above: "সাদা দাগ: উদাহরণ। রঙিনগুলো: তোমার মাপা",
    },
    kit: { brain: ["ESP32 board", "আর USB data cable"], sonar: ["HC-SR04", "ultrasonic sensor"], laser: ["VL53L0X", "board-এ, pin লাগানো"], board: ["Breadboard, 6টা wire", "4টা female-male"], kilos: ["3টা resistor", "1 kΩ, HC-SR04-এর জন্য"], targets: ["Cushion, জানালা", "আর একটা দেয়াল"], torch: ["ছোট torch", "phone-এর আলোও চলে"], mirror: ["পকেট আয়না, কাগজ", "pencil আর একটা বই"], tape: ["মাপার ফিতা", "3 m বা বেশি"] },
    learn: [
      {
        name: "এক ঘর, চার sensor",
        title: "কোন sensor দরজাটা দেখে?",
        lines: [
          `<a href="${ECHO}?bn">Echo থেকে distance</a> তুমি বের করতে পারো। এবার শিখবে কোন sensor নেবে, আর সে কখন ভুল বলে।`,
          "এই robot-এ চারটা। চেপে দেখো কে কোথায় তাকায়: [sonar:ultrasonic], [laser:ছোট laser], [sharp:infrared], আর [lidar:lidar]। Lidar ঘুরে ঘুরে মাপে, আর প্রতিটা মাপ ছবিতে একটা দাগ হয়। ছবিতে নামের পাশে লেখা দোকানের নাম।",
        ],
        sliders: { drive: "সামনে যায়", turn: "ঘোরে" },
        ask: "সোজা সামনে 3.6 m দূরে 80 cm চওড়া একটা খোলা দরজা। কে সেটা টের পায়?",
        options: ["Ultrasonic", "ছোট laser", "Infrared", "Lidar"],
        right: 3,
        replies: [
          "না। সে দরজার চৌকাঠ শোনে আর বলে 3.6 m, যেন দেয়াল বন্ধ। Lidar-এর দাগে ফাঁকটা দেখা যায়: ওপরে lidar চাপো। তারপর robot চালাও, ঘোরাও, আর তুলনা করো।",
          "না, এত দূরে সে দেখেই না: এখানে 1.2 m পর্যন্ত। Lidar-এর দাগে ফাঁকটা দেখা যায়: ওপরে lidar চাপো। তারপর robot চালাও, ঘোরাও, আর তুলনা করো।",
          "না, এত দূরে সে দেখেই না: 0.8 m পর্যন্ত। Lidar-এর দাগে ফাঁকটা দেখা যায়: ওপরে lidar চাপো। তারপর robot চালাও, ঘোরাও, আর তুলনা করো।",
          "ঠিক। ওপরে lidar চাপো: তার দাগে ফাঁকটা দেখা যায়। Ultrasonic চৌকাঠ শোনে আর বলে 3.6 m, যেন দেয়াল বন্ধ। বাকি দুটো এত দূরে দেখে না। এবার robot চালাও, ঘোরাও, আর তুলনা করো।",
        ],
        remember: "একই ঘর প্রতিটা sensor নিজের মতো দেখে।",
      },
      {
        name: "কত চওড়া দেখে",
        title: "সে কত চওড়া দেখে?",
        lines: [
          "Sensor সরু রেখা না, একটা cone দেখে। Maker-এর কাগজে [bySound:ultrasonic] 15° চওড়া, [byLight:ছোট laser] 25°: তার light-ও ছড়ায়। অনেকে ভাবে sound-ই বেশি চওড়া।",
          "দূরে সেটা কত চওড়া? পুরো গোল, 360°, radius-এর 6.28 গুণ লম্বা। তাই 360 ÷ 6.28 = 57° ঠিক distance-এর সমান চওড়া। আর 15° তার 57 ভাগের 15 ভাগ:",
        ],
        formula: "{away} m × {degrees} ÷ 57 = {width} m",
        sliders: { away: "দরজা" },
        after: ["Ultrasonic-এর cone যতক্ষণ দরজায় ধরে, সে শোনে 1.4 m পেছনের দেয়াল। দরজা দূরে সরাও, যতক্ষণ না সে চৌকাঠ শোনে।"],
        remember: "যত দূরে, তত চওড়া: distance × degree ÷ 57। দরজার চেয়ে চওড়া হলে দরজা আর দেখা যায় না।",
        aside: [
          "Cone-এর কিনারা কি এত স্পষ্ট?",
          "না, তাই ছবিতে সেটা আস্তে আস্তে মিলিয়ে যায়। ST, ছোট laser-এর maker, সেটা মেপেছে এমন card দিয়ে যা পুরো 25° ঢেকে রাখে। HC-SR04-এর কাগজে শুধু লেখা 15°, কী দিয়ে মাপা তা লেখা নেই।",
          "অন্য এক ultrasonic maker, MaxBotix, দেখায়: ছোট জিনিস ধরা পড়ে শুধু সরু জায়গায়, বড় জিনিস চওড়া জায়গায়। তাই বড় মসৃণ দেয়াল 15°-এর বাইরে থেকেও জোরে সাড়া দিতে পারে।",
        ],
      },
      {
        name: "Sound কখন ভুল করে",
        title: "Sound কখন পথ হারায়?",
        lines: ["একই দেয়াল, 1 m দূরে। ওপরে sound দিয়ে মাপা, নিচে light দিয়ে। দেয়ালটা ঘোরাও:"],
        sliders: { tilt: "দেয়াল ঘোরানো" },
        after: [
          "Sound-এর wave দেয়ালের দানার চেয়ে অনেক লম্বা, তাই তার কাছে দেয়াল আয়নার মতো। ঘোরালে echo sensor-এর পাশ দিয়ে চলে যায়। Light-এর wave দানার চেয়ে ছোট, তাই তার কাছে সেই দেয়ালই খসখসে: light সব দিকে ছড়ায়, আর একটু সব সময় ফেরে।",
          "[curtain:পর্দার] ভেতরে ছোট ছোট বাতাসের ফাঁক, sound সেখানে হারিয়ে যায়। Light-এর তাতে কিছু যায় আসে না। আবার [wall:দেয়াল]।",
        ],
        remember: "কাত আর নরম জিনিস sound দেখে না, light দেখে।",
        aside: ["কতটা কাত হলে বেশি?", "আয়না সোজা পেছনে ফেরায় শুধু সেই sound, যা তার গায়ে খাড়া পড়ে। দেয়াল 7.5° ঘুরলে সেই খাড়া পথটা cone-এর কিনারায়, তার বেশি হলে বাইরে। আসল sensor বড় মসৃণ দেয়ালে আরও কিছুটা পারে, আর দেয়ালের কিনারা থেকেও একটু echo ফেরে। তোমারটা কত পারে, Build-এ মাপবে।"],
      },
      {
        name: "Light কখন ভুল করে",
        title: "Light কখন পথ হারায়?",
        lines: ["এবার light দিয়ে মাপা। Robot-এর lidar একটা কাচের দরজার সামনে। দরজা 1 m দূরে, আর তার পেছনে 2.5 m দূরে দেয়াল।"],
        ask: "Lidar-এর দাগগুলো সামনে কোথায় পড়বে?",
        options: ["দরজায়, 1 m-এ", "পেছনের দেয়ালে, 2.5 m-এ", "কোথাও না"],
        right: 1,
        replies: [
          "না, পেছনের দেয়ালে। Light কাচের ভেতর দিয়ে চলে যায়। শুধু যেখানে সে একদম সোজা পড়ে, সেখানে গায়ে গায়ে তিনটা দাগ দরজায়। Robot দরজায় ধাক্কা খাবে। যারা light দিয়ে মাপে, সবার এই সমস্যা। Sound শক্ত, মসৃণ কাচ থেকে ঠিকই ফেরে।",
          "ঠিক। Light কাচের ভেতর দিয়ে চলে যায়। শুধু যেখানে সে একদম সোজা পড়ে, সেখানে গায়ে গায়ে তিনটা দাগ দরজায়। Robot দরজায় ধাক্কা খাবে। যারা light দিয়ে মাপে, সবার এই সমস্যা। Sound শক্ত, মসৃণ কাচ থেকে ঠিকই ফেরে।",
          "না, পেছনের দেয়ালে: light কাচের ভেতর দিয়ে গিয়ে সেখান থেকে ফেরে। শুধু যেখানে সে একদম সোজা পড়ে, সেখানে গায়ে গায়ে তিনটা দাগ দরজায়। Robot দরজায় ধাক্কা খাবে। যারা light দিয়ে মাপে, সবার এই সমস্যা। Sound শক্ত, মসৃণ কাচ থেকে ঠিকই ফেরে।",
        ],
        after: [
          "<span class='later'>[mirror:আয়না] আরও খারাপ: দাগ পড়ে তার পেছনে, এমন এক ঘরে যা নেই। আবার [glass:কাচ]।</span>",
        ],
        remember: "Light কাচ পার হয়ে যায়, আর আয়নায় ঠকে।",
      },
      {
        name: "গাঢ় রং আর রোদ",
        title: "গাঢ় রঙে আর রোদে light কত দূর যায়?",
        lines: ["দোকানের পাতায় ছোট laser দেখে “2 m পর্যন্ত”। কিন্তু সাদা জিনিস অনেক light ফেরায়, গাঢ় জিনিস কম। Maker ঘরের ভেতরে কথা দেয় সাদায় অন্তত 1.2 m, গাঢ় ধূসরে 0.7 m।"],
        ask: "এবার বাইরে, মেঘলা দিনে। সাদা জিনিসে কত থাকে?",
        options: ["1.2 m", "0.9 m", "0.6 m"],
        right: 2,
        replies: [
          "না, অর্ধেক: 0.6 m। দিনের আলোতেও একই রকম light আছে, আর তার ভিড়ে ফেরা light-টুকু হারিয়ে যায়। আর এটা মাত্র মেঘলা দিন।",
          "না, আরও কম: 0.6 m। দিনের আলোতেও একই রকম light আছে, আর তার ভিড়ে ফেরা light-টুকু হারিয়ে যায়। আর এটা মাত্র মেঘলা দিন।",
          "ঠিক, অর্ধেক। দিনের আলোতেও একই রকম light আছে, আর তার ভিড়ে ফেরা light-টুকু হারিয়ে যায়। আর এটা মাত্র মেঘলা দিন।",
        ],
        after: ["<span class='later'>Lux বলে কতটা আলো পড়ে: মেঘলা দিনে 5,000, কড়া রোদে 100,000। Lidar-এরও একই কথা: C1 সাদা দেখে 12 m, কালো 6 m, আর সহ্য করে 40,000 lux। Sound-এর রোদে কিছু যায় আসে না।</span>"],
        remember: "“এত m পর্যন্ত” মানে সাদা জিনিস, ঘরের ভেতরে। গাঢ় জিনিসে আর রোদে অনেক কম।",
      },
      {
        name: "বেশি কাছে",
        title: "বেশি কাছের জিনিস দূরে মনে হয়",
        lines: ["Sharp-এর infrared sensor মাপে light-এর triangle দিয়ে, আর উত্তর দেয় volt-এ: কাছে হলে বেশি, দূরে হলে কম। Program maker-এর curve দেখে volt থেকে cm বের করে। Curve-টা কথা দেয় 10 থেকে 80 cm।"],
        sliders: { hand: "হাত" },
        ask: "হাতটা এখন 2 cm দূরে। Program কত ভাবে?",
        options: ["2 cm", "10 cm", "23 cm"],
        right: 2,
        replies: [
          "না, 23 cm। প্রায় 6 cm-এর কাছে এলে volt আবার কমে। 2 cm-এ 1.2 V, ঠিক 23 cm-এর মতো। কোনটা সত্যি, program জানে না। হাতটা সরিয়ে দেখো।",
          "না, 23 cm। প্রায় 6 cm-এর কাছে এলে volt আবার কমে। 2 cm-এ 1.2 V, ঠিক 23 cm-এর মতো। কোনটা সত্যি, program জানে না। হাতটা সরিয়ে দেখো।",
          "ঠিক। প্রায় 6 cm-এর কাছে এলে volt আবার কমে। 2 cm-এ 1.2 V, ঠিক 23 cm-এর মতো। কোনটা সত্যি, program জানে না। হাতটা সরিয়ে দেখো।",
        ],
        after: ["<span class='later'>Maker-এর কথা 10 cm থেকে। তাই sensor-টা robot-এর গায়ে 10 cm ভেতরে বসাও: কিছু আর বেশি কাছে আসতে পারে না। বাকিদেরও সীমা আছে: HC-SR04 2 cm, ছোট laser প্রায় 3 cm, lidar C1 5 cm। তার চেয়ে কাছে তারা কী বলে, maker লেখে না। তাই robot-কে তার আগেই থামাও।</span>"],
        remember: "বেশি কাছের জিনিস দূরের মতো দেখাতে পারে। প্রতিটা sensor-এর সবচেয়ে কাছের সীমাটা জেনে নাও।",
      },
      {
        name: "দাগের মাঝে ফাঁক",
        title: "Second-এ 5,000 দাগ, তবু ফাঁক",
        lines: [
          "Lidar C1 second-এ 5,000 দাগ মাপে আর 10 পাক ঘোরে: এক পাকে 500 দাগ, 360 ÷ 500 = 0.72° পর পর। Cone-এর নিয়মটা এখানেও চলে:",
        ],
        sum: [["{reach} m = {reachCm} cm", "{reachCm} × 0.72 ÷ 57 = {gapCm} cm"]],
        sliders: { reach: "দেয়াল" },
        after: [
          "একটা চেয়ারের পা 3 cm মোটা। ছবিতে সেটা সরে সরে সব জায়গায় দাঁড়ায়। ফাঁক তার চেয়ে বড় হলে কোথাও কোথাও কোনো দাগই তাতে লাগে না।",
          `প্রতিটা দাগ একটা angle আর একটা distance। Cosine আর sine দিয়ে তা থেকে x আর y হয়, যেমন <a href="${PLACES}?bn#learn-3">Place আর frame</a>-এ।`,
        ],
        remember: "দূরে lidar-এর দাগে ফাঁক থাকে, আর সরু জিনিস তার ভেতর দিয়ে গলে যায়।",
      },
      {
        name: "বাঁকা scan",
        title: "Robot নিজেও চললে কী হয়?",
        lines: ["এক পাকের সব দাগ মিলে একটা <b>scan</b>। তাতে লাগে 0.1 s। ততক্ষণে robot চললে, আর program তা না জানলে, সে দাগগুলো এমনভাবে বসায়, যেন robot স্থির ছিল।"],
        sliders: { drives: "চলে", turns: "ঘোরে" },
        sum: [["এক scan-এ চলে", "{drives} m/s × 0.1 s = {moved} cm"], ["এক scan-এ ঘোরে", "{turns}°/s × 0.1 s = {swing}°"], ["4 m দূরের দেয়াল সরে", "400 cm × {swing} ÷ 57 = {off} cm"]],
        after: ["Scan শুরু আর শেষ হয় ডান দিকে। Robot ঘুরলে সেখানের কালো খুঁটিটা সে দুবার দেখে: শুরুতে, আর শেষে আবার। Program দুটো খুঁটি বসায়।"],
        remember: "Scan কোনো photo না। Robot চললে সেটা বাঁকে, আর ঘুরলে সবচেয়ে বেশি।",
        aside: ["এর উপায় কী?", "চাকা আর IMU (ঘোরা মাপে যে chip) বলে 0.1 s-এ robot কতটা চলেছে আর ঘুরেছে। Program প্রতিটা দাগকে ততটুকু ফিরিয়ে আনে। এর নাম deskew। আর সবচেয়ে সহজ উপায়: আস্তে ঘোরা।"],
      },
      {
        name: "ওপরে আর নিচে",
        title: "Lidar দেখে শুধু একটা তল",
        lines: [
          "Lidar ঘরের একটাই পাতলা ফালি দেখে, সে নিজে যত উঁচুতে, ঠিক তত উঁচুতে। Robot-কে চলতে দাও:",
          "[shoe:মেঝেতে একটা জুতা], [table:একটা table, আর robot-এর পিঠে উঁচু box], [step:নিচে নামার একটা ধাপ]।",
          "তিনবারই lidar বলে: সামনে খালি।",
          "ধাপের জন্য চাই [cliff:একটা ছোট laser, যে নিচে তাকায়], সামনের চাকার একটু আগে। মেঝে হঠাৎ দূরে চলে গেলে, বা কোনো উত্তর না এলে, robot থামে।",
          "জুতার জন্য আরেকটা ছোট laser লাগে নিচে, সামনের দিকে, আর table-এর জন্য একটা তার উচ্চতায়। বা একটা depth camera, যে ছবির প্রতিটা বিন্দুর distance মাপে। সেটা আসবে পরে।",
        ],
        remember: "যা তার তলে পড়ে, lidar তা-ই দেখে। তার ওপরের বা নিচের কিছু না।",
      },
      {
        name: "“জানি না”",
        title: "“জানি না” দেখতে সংখ্যার মতো",
        lines: [
          "সামনে কাচের দরজা, তার পেছনে খোলা উঠান। ছোট laser-এর light কাচ পার হয়ে যায়, কিছুই ফেরে না। তবু program তার কাছ থেকে একটা সংখ্যা পায়: 8190, mm-এ।",
          "Program-এ একটাই লাইন: 300-এর কম হলে থামো, না হলে চলো।",
        ],
        ask: "Robot কী করবে?",
        options: ["থামবে", "দরজায় ধাক্কা খাবে", "আস্তে চলবে"],
        right: 1,
        replies: [
          "না, ধাক্কা খাবে। 8190 তো 300-এর চেয়ে অনেক বেশি, তাই program ভাবে সামনে 8 m খালি। আসলে sensor বলেছে “জানি না”।",
          "ঠিক। 8190 তো 300-এর বেশি, তাই program ভাবে সামনে 8 m খালি। আসলে sensor বলেছে “জানি না”।",
          "না, ধাক্কা খাবে। আস্তে চলার কথা program-এ কোথাও লেখা নেই। 8190 তো 300-এর চেয়ে অনেক বেশি, তাই সে ভাবে সামনে 8 m খালি। আসলে sensor বলেছে “জানি না”।",
        ],
        after: ["<span class='later'>একেকজন একেকভাবে বলে: [zero:0], [big:8190], [late:65535], [none:inf] (infinity)। 0 পেলে robot খালি ঘরেও চিরকাল দাঁড়িয়ে থাকে, বাকিগুলোতে দরজায় যায়। ছবির ভালো program আগে দেখে সংখ্যাটা সম্ভব কি না: maker কথা দেয় 1200 mm পর্যন্ত।</span>"],
        remember: "“জানি না” কাছেও না, দূরেও না: আস্তে চলো, আর অন্যভাবে দেখো, যেমন sound দিয়ে।",
      },
      {
        name: "তিনটার মাঝেরটা",
        title: "একটা উল্টাপাল্টা reading কীভাবে বাদ যায়?",
        lines: [
          `<a href="${MEAN}?bn#learn-3">Median</a> তুমি চেনো: সাজালে যেটা মাঝে। Robot সব সময় শেষ তিনটা reading নেয়, আর মাঝেরটা 30 cm-এর কম হলে থামে।`,
          "[wild:একটা উল্টাপাল্টা 12]: বাদ যায়। [gap:একটা উত্তরহীন]: আমাদের program সেটাকে লেখে −1, তাই সেটা সবচেয়ে ছোট, আর সেটাও বাদ যায়। (মাঝে −1 এলে সে আস্তে চলে।)",
          "[both:দুটো একসাথে]: এবার 12 এসে পড়ে মাঝে। Robot থামে, অথচ রাস্তা খালি। তাতে ক্ষতি নেই: একটু থামা। উল্টো ভুলে সে ধাক্কা খেত।",
          "[true:একটা আসল দেয়াল], 25 cm দূরে: কাছের reading দুবার এলে তবে robot থামে।",
        ],
        remember: "তিনটার মাঝেরটা একটা ভুল reading ফেলে দেয়, কিন্তু খবর আসে এক reading দেরিতে।",
      },
      {
        name: "থামতে কতটা পথ",
        title: "কত দূর পর্যন্ত দেখতে হবে?",
        lines: ["HC-SR04 ডাকে 60 ms পর পর। দুটো কাছের reading পেতে 120 ms, আর ধরো program-এর লাগে 10 ms: মোট 0.13 s robot না জেনে চলে। তারপর brake: প্রতি second-এ speed কমে 1 m/s।"],
        sliders: { speed: "Speed" },
        sum: [["না জেনে চলে", "{speed} m/s × 0.13 s = {knows} cm"], ["Brake-এর সময়", "{speed} ÷ 1 = {time} s"], ["Brake-এর পথ", "{half} m/s × {time} s = {brakes} cm"], ["মোট", "{all} cm"]],
        after: [`Brake-এর সময় average speed অর্ধেক, যেমন <a href="${MOTION}?bn">Motion</a>-এ। পথ হলো দাগের নিচের জায়গাটা: গাঢ় অংশ না জেনে, হালকা অংশ brake-এ।`],
        remember: "থামার পথের চেয়ে দূরে দেখতে হবে। Speed দ্বিগুণ হলে brake-ও চলে দ্বিগুণ সময়: brake-এর পথ চার গুণ।",
      },
      {
        name: "কোন দুটো একসাথে",
        title: "কোন দুটো একসাথে নেবে?",
        lines: [
          "সবারই কিছু না কিছু চোখ এড়ায়। তাই এমন দুটো নাও, যারা আলাদা জিনিসে ভুল করে। ভরা গোল মানে পারে, খালি গোল মানে পারে না।",
          "[takesonar:ultrasonic] [takelaser:ছোট laser] [takesharp:infrared] [takelidar:lidar]",
          "এমন দুটো বেছে নাও, যাতে ছয়টা সারিই হলুদ হয়।",
          "<span class='later'>Sound পায় সেই কাচ, যা light দেখে না। Light পায় সেই কাত দেয়াল আর cushion, যা sound শোনে না। কাচের দরজাওয়ালা corridor-এ চারদিক না দেখলেও চলে: তখন ultrasonic আর ছোট laser, $23.90।</span>",
          "<span class='later'>যা ওপরে বা নিচে, তার জন্য একটা করে বাড়তি ছোট laser: সিঁড়ির জন্য একটা নিচে তাকায়, table-এর জন্য একটা বসে তার উচ্চতায়। এখন তুমি বলতে পারো কোন robot-এ কী বসবে, আর কখন সে ভুল বলবে।</span>",
        ],
        remember: "একটা sound, একটা light: একজনের ভুল অন্যজন ধরে।",
        aside: ["মানুষের লাগতে পারে, এমন robot হলে?", `তাহলে এগুলোর কোনোটাই যথেষ্ট না। এরা ধাক্কা কমায়, কিন্তু কোনো maker কথা দেয় না যে একটা পা কখনো চোখ এড়াবে না। তখন লাগে certified safety sensor। ছোট robot-কে নিরাপদ রাখার কথা: <a href="${SAFE}">Robotics Wiki</a>।`],
        sources: [
          `HC-SR04: 15°, 2 cm থেকে 4 m, 60 ms, <a href="${SHEET}">maker-এর কাগজ</a>। VL53L0X: 25°, আর ঘরে ও 5,000 lux-এ কত দূর, সবচেয়ে কম যা কথা দেওয়া, <a href="${LASER}">ST</a>, table 12। “গাঢ় ধূসর” মানে 17% light ফেরায়।`,
          `ছোট laser-এর 3 cm: <a href="${SHOP.laser}">Pololu</a>-র অভিজ্ঞতা, ST কিছু বলে না। Sharp: 10 থেকে 80 cm, আর তার curve: <a href="${SHARP}">Sharp</a>, figure 2-এর দাগ PDF থেকে পড়া। Sensor-ভেদে একটু আলাদা হয়। কড়া রোদ নিয়ে সেও সাবধান করে। RPLIDAR C1: <a href="${LIDAR}">Slamtec</a>।`,
          `Cone আর জিনিসের মাপ: <a href="${BEAMS}">MaxBotix</a>। নরম জিনিস, আর sound কাচ থেকে ভালো ফেরে: <a href="${SOFT}">MaxBotix</a>। কাত জিনিস: <a href="${SLANT}">Texas Instruments</a>। কাচ lidar প্রায় শুধু সোজা পড়লে দেখে: <a href="${GLASS}">Foster ও অন্যরা, 2013</a>। Lux: <a href="${LUX}">The Open University</a>।`,
          `“জানি না”: <a href="${PULSE}">pulseIn</a> দেয় 0। 65535 দেয় Pololu-র <a href="${LIBRARY}">library</a>, বেশি দেরি হলে। Lidar-এর driver 0-কে <a href="${DRIVER}">inf বানায়</a>, আর ROS-এর <a href="${CODES}">নিয়মে</a> inf মানে কিছু ফেরেনি। 8190 শুধু <a href="${FORUM}">Pololu-র forum</a>-এ পেয়েছি। ST নিজে শুধু ভুলের ধরনগুলোর <a href="${STATUS}">নাম</a> দেয়।`,
          `দাম 2026-12-29-এ, পাঠানোর খরচ ছাড়া: <a href="${SHOP.sonar}">Adafruit</a> $3.95, <a href="${SHOP.laser}">Pololu</a> $19.95, <a href="${SHOP.sharp}">Pololu</a> $12.95, <a href="${SHOP.lidar}">DFRobot</a> $69, সেদিন দোকানে ছিল না। আরও sensor: <a href="${WIKI}">Robotics Wiki</a>।`,
          "হিসাব করা: এই ঘরে প্রতিটা sensor কী বলে, সব ফাঁক, বাঁক আর পথ। ধরে নেওয়া: ঘর, দরজা আর চেয়ারের পা, কিনারা থেকে sound একটু ফেরে, কাচ light ফেরায় 1° পর্যন্ত, brake 1 m/s², program-এর 10 ms। কিছুই মাপা না।",
        ],
      },
    ],
    practice: [
      {
        name: "দুই দাগের ফাঁক",
        ask: "একটা lidar second-এ 3,600 দাগ মাপে আর 10 পাক ঘোরে। 6 m দূরের দেয়ালে পাশাপাশি দুই দাগের মাঝে কত cm?",
        how: "আগে এক পাকে কত দাগ, তারপর দুই দাগের মাঝে কত degree, শেষে distance × degree ÷ 57।",
        unit: "cm",
        replies: {
          right: "ঠিক। 3600 ÷ 10 = 360 দাগ, তাই 1° পর পর। 600 cm × 1 ÷ 57 = 10.5 cm। একটা মানুষের পা এর ভেতর দিয়ে গলে যেতে পারে।",
          metres: "সংখ্যাটা ঠিক, কিন্তু m-এ। cm-এ লেখো: 100 দিয়ে গুণ।",
          degrees: "না, এটা দুই দাগের মাঝের degree। 6 m দূরে সেটা কত cm? 600 × 1 ÷ 57।",
          wrong: "না। এক পাকে 3600 ÷ 10 দাগ। 360-কে তা দিয়ে ভাগ করো, তারপর 600 cm দিয়ে গুণ, 57 দিয়ে ভাগ।",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "পাশাপাশি দুজন",
        ask: "দুটোই চললে বাঁ sensor উল্টাপাল্টা বলে। কেন?",
        how: "একটা robot-এ পাশাপাশি দুটো HC-SR04, সামনে একই দেয়াল। বাঁটা একা চললে শান্ত। ডানটাও চললে বাঁটা লাফায়। ডানটার মুখে একটা বই ধরলে, সেটা চললেও, বাঁটা আবার শান্ত।",
        options: ["দুটোর জন্য current কম পড়ে", "বাঁটা শোনে ডানটার ডাক", "দেয়ালটা বেশি দূরে"],
        right: 1,
        replies: [
          "না। বই ধরলেও ডানটা চলে, আর আগের মতোই current নেয়। তবু বাঁটা শান্ত হয়ে যায়।",
          "ঠিক। ডানটার ডাক দেয়ালে লেগে বাঁটার কানেও আসে, আর বাঁটা সেটাকে নিজের echo ভাবে। বই সেই ডাক আটকায়। উপায়: পালা করে ডাকা। আগে একটা, 60 ms পরে অন্যটা। ততক্ষণে প্রথমটার echo মিলিয়ে গেছে।",
          "না। দেয়াল সব সময় একই জায়গায়, আর একা চললে বাঁটা সেটা ঠিকই মাপে।",
        ],
      },
      {
        name: "একটা উত্তরহীন",
        ask: "শেষ তিনটা reading: 95, উত্তর নেই, 93। Program এখন কী ধরবে?",
        how: "Program-টা এই lesson-এর মতো: “জানি না” লেখা হয় −1, আর নেওয়া হয় মাঝেরটা।",
        options: ["(95 + 0 + 93) ÷ 3 = 63 cm", "93 cm", "সামনে খালি"],
        right: 1,
        replies: [
          "না। উত্তর না পাওয়া 0 cm না। 0 ধরে average করলে এমন একটা distance আসে, যেখানে কিছুই নেই।",
          "ঠিক। সাজালে −1, 93, 95, আর মাঝে 93। তিনটার দুটো উত্তর দিয়েছে, আর দুটোর মধ্যে program কাছেরটা নেয়। দুটো উত্তরহীন হলে মাঝে আসত −1: তখন “জানি না”।",
          "না। একটা উত্তর না পাওয়া মানে খালি না। আর বাকি দুটো বলছে 1 m-এর কাছেই কিছু আছে।",
        ],
      },
      {
        name: "থামার পথ",
        ask: "Robot চলে 0.6 m/s-এ। জানতে লাগে 0.1 s, আর brake-এ প্রতি second-এ speed কমে 1.5 m/s। কত cm পরে সে থামে?",
        how: "আগে না জেনে চলা পথ। তারপর brake-এর সময়, আর সেই সময়ে অর্ধেক speed-এ চলা পথ।",
        unit: "cm",
        replies: {
          right: "ঠিক। 0.6 × 0.1 = 0.06 m। Brake-এ 0.6 ÷ 1.5 = 0.4 s, আর 0.3 × 0.4 = 0.12 m। মোট 0.18 m, মানে 18 cm।",
          metres: "সংখ্যাটা ঠিক, কিন্তু m-এ। cm-এ লেখো।",
          brakes: "না, এটা শুধু brake-এর পথ। তার আগে 0.1 s সে না জেনে চলেছে।",
          knows: "না, এটা শুধু না জেনে চলা পথ। তারপর brake-এর পথ আছে।",
          full: "না। Brake-এর সময় speed 0.6 থাকে না, 0.6 থেকে 0-তে নামে। Average তার অর্ধেক, 0.3।",
          wrong: "না। না জেনে: 0.6 × 0.1। Brake-এর সময়: 0.6 ÷ 1.5। Brake-এর পথ: 0.3 × সেই সময়। তারপর যোগ, আর cm-এ লেখো।",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
    ],
    build: [
      {
        name: "যা যা লাগবে",
        title: "যা যা লাগবে",
        lines: [
          "এবার সত্যিকারের জিনিসে দেখবে কে কখন ভুল বলে: আগে বলবে, তারপর মাপবে। একটা পথ বেছে নাও:",
          "[sound:HC-SR04], ultrasonic। সবচেয়ে সস্তা।",
          "[light:VL53L0X], ছোট laser। Resistor লাগে না। তার চারটা wire পরের screen-এর ভাঁজে।",
          "[nothing:কোনো part নেই]: torch, আয়না আর মাপার ফিতা। তাহলে সোজা যাও Build-এর 5 নম্বর screen-এ।",
          "Computer আর Arduino IDE লাগে শুধু প্রথম দুটোয়। দুটোই চলে USB-র 5 V-এ।",
          "ছবিতে একটা part-এ চাপো: আসল জিনিসটা দেখতে যেমন, তেমনই ঘুরিয়ে দেখো। তোমারটা একটু অন্যরকম হতে পারে।",
        ],
        aside: ["3.3 V-এ চলে, এমন ultrasonic sensor নেই?", `আছে, যেমন RCWL-1601। <a href="${SHOP.three}">Adafruit</a> লেখে: 3 V বা 5 V-এ চলে, আর তার signal-ও তত volt-এর, আর HC-SR04-এর program-ই চলে। তাকে 3.3 V দিলে resistor তিনটা লাগে না।`],
      },
      {
        name: "Wire লাগাও",
        title: "HC-SR04-এর wire লাগাও",
        warning: `HC-SR04 আর তার Echo-তে 5 V, ESP32-র pin-এর জন্য বেশি। Echo যাবে শুধু <a href="${LEVEL}?bn">divider</a> দিয়ে।`,
        ticks: [
          "USB cable খোলা।",
          "HC-SR04, চোখ তোমার উল্টো দিকে: GND J15, Echo J16, Trig J17, VCC J18।",
          "1 kΩ: H16, H11। আরেকটা 1 kΩ: G11, G6।",
          "1 kΩ খাঁজের ওপর: F6, C6। A6 থেকে নিচের − rail।",
          "নিচের − rail-এ wire: F15 থেকে, আর ESP32-র GND থেকে।",
          "ESP32-র pin 5V থেকে hole F18, pin 18 থেকে hole F17।",
          "ESP32-র pin 4 থেকে hole F11।",
          "সবটা ছবির সাথে মেলাও। তারপর USB cable।",
        ],
        after: ["Pin 4 পায় 3 kΩ-এর 2টা: 5 V × 2 ÷ 3 = 3.3 V। Trig 3.3 V-কেও 1 ধরে।"],
        aside: [
          "কোন hole জোড়া? কোন pin কী করে? আর VL53L0X হলে?",
          "একই সংখ্যার পাঁচটা hole, F থেকে J, ভেতরে জোড়া। A থেকে E-ও তাই। খাঁজের দুই পাশ জোড়া না। Rail পুরোটা জোড়া। 1 kΩ-এর রিং: বাদামি, কালো, লাল। কোন দিকে বসাও তাতে কিছু যায় আসে না।",
          "VCC হলো 5 V, GND 0 V। Trig-এ ESP32 বলে: এখন ডাকো। Echo ততক্ষণ উঁচু, যতক্ষণ শব্দ পথে। ESP32-তে pin 18-এর পাশে D18 বা IO18-ও লেখা থাকতে পারে, আর 5V-এর পাশে VIN।",
          "VL53L0X হলে USB cable খোলা রেখে চারটা wire: VIN থেকে 3V3, GND থেকে GND, SDA থেকে 21, SCL থেকে 22। Divider লাগে না।",
          `কেন 18 আর 4? <a href="${STRAPS}">Espressif</a> বলে, ESP32 চালু হওয়ার সময় কয়েকটা pin দেখে ঠিক করে কীভাবে শুরু করবে: 0, 2, 5, 12 আর 15। সেগুলো থেকে দূরে থাকাই ভালো।`,
        ],
      },
      {
        name: "Program",
        title: "প্রথমে এমন কিছু, যা তুমি জানো",
        ticks: [
          "নিচের ভাঁজ থেকে তোমার sensor-এর program Arduino IDE-তে বসাও, আর upload করো।",
          "Serial Monitor খোলো, 115200 baud-এ।",
          "একটা বড় সমান দেয়াল বা আলমারি, sensor থেকে ফিতায় মাপা 50 cm দূরে, ঠিক সোজা।",
          "দশটা reading দেখো।",
        ],
        after: [
          "50-এর কাছাকাছি আসা উচিত। সব কটা একই দিকে 1 বা 2 cm সরে থাকলে সেটা একটা offset: লিখে রাখো, আর পরে প্রতিটা reading থেকে বাদ দাও।",
          "শুধু “I do not know”? HC-SR04-এ আগে Trig আর Echo-র জায়গা মেলাও, তারপর 5V। “No sensor”? VL53L0X-এর চারটা wire দেখো।",
        ],
        aside: ["Program দুটো", `<a href="${IDE}">Arduino IDE</a> বসাও, তারপর তাতে ESP32 যোগ করো: <a href="${INSTALL}">Espressif-এর পাতা</a> ধাপে ধাপে দেখায়।`, "Tools-এর নিচে Board-এ তোমার ESP32 বাছো, আর Port-এ সেইটা, যা cable লাগালে নতুন আসে। তারপর Upload। HC-SR04-এর জন্য:", listing(SONAR_PROGRAM), "VL53L0X-এর জন্য। আগে Library Manager থেকে Pololu-র VL53L0X বসাও:", listing(LASER_PROGRAM), "দুটো program-ই চলেছে শুধু computer-এ, নকল sensor-এর সাথে। আসল board-এ কেউ এখনো চালায়নি।"],
      },
      {
        name: "চারটা জিনিস",
        title: "চারটা জিনিস: আগে বলো, পরে মাপো",
        warning: "জানালা বন্ধ থাকবে, আর তুমি ও sensor দুজনেই ঘরের ভেতরে। কেউ বাইরে ঝুঁকবে না।",
        ticks: [
          "তোমার sensor কী বলবে, আগে চারটাই কাগজে লেখো।",
          "দেয়াল বা বড় বই, সোজা, 50 cm দূরে।",
          "সেটাই, 45° ঘোরানো।",
          "দেয়ালের সামনে একটা মোটা cushion, 50 cm দূরে।",
          "বন্ধ জানালা, ভেতর থেকে, সোজা, 50 cm দূরে।",
        ],
        after: [
          "প্রতিটা টিক দিলে ছবি দেখায় Learn-এর নিয়মে কী আসার কথা। “কিছু নেই” মানে program-এর “I do not know”। তোমারটা না মিললে সেটাই সবচেয়ে কাজের খবর। লিখে রাখো।",
          "যেমন: 45°-তে HC-SR04 বইয়ের কিনারা বা পেছনের দেয়াল শুনতে পারে। Cushion একটু echo ফেরাতে পারে। আর সোজা পড়লে কাচও একটু light ফেরায়, তাই laser 50 বলবে, না বাইরের কিছু, তা আগে থেকে বলা যায় না।",
        ],
      },
      {
        name: "Torch আর আয়না",
        title: "Part ছাড়া: echo-কে চোখে দেখো",
        warning: "Torch বা phone-এর আলো নাও, laser pointer কখনো না। আয়নায় রোদ ফেলবে না। আলোর পথ ধরে বা আয়নার ভেতরে তাকাবে না: দেখবে শুধু কাগজটা।",
        lines: ["Sound-এর কাছে দেয়াল একটা আয়না। ঘর একটু অন্ধকার করলে সেটা light দিয়ে চোখে দেখা যায়।"],
        ticks: [
          "Torch শোয়াও, পেছনে দাঁড় করানো A4 কাগজের মাঝখানে।",
          "50 cm দূরে আয়না, বইয়ে হেলান দিয়ে। আলোর দাগ ফেরে কাগজে: এটাই echo।",
          "আয়নার নিচের কিনারা বরাবর pencil-এ একটা দাগ টানো। আগে লেখো: কত degree ঘোরালে আলোর দাগ কাগজ থেকে সরে যাবে?",
          "এক মাথা ধরে ঘোরাও, যতক্ষণ না আলো কাগজের বাইরে যায়। অন্য মাথা কত cm সরেছে, মাপো: cm × 57 ÷ আয়নার চওড়া = degree।",
          "তার জায়গায় সাদা কাগজ, 45°-তে। দুই পাশ থেকে দেখো।",
        ],
        after: [
          "<span class='later'>প্রায় 6° হলেই: 10 cm চওড়া আয়নার মাথা সরে মাত্র 1 cm। Light আসে 6° কাত হয়ে আর ফেরে 6° কাত হয়ে, তাই মোট 12°। 50 × 12 ÷ 57 = 10.5 cm, 21 cm কাগজের অর্ধেক।</span>",
          "<span class='later'>কিন্তু সাদা কাগজ 45°-তেও সব দিক থেকে উজ্জ্বল। তাই light দেয়াল দেখে।</span>",
        ],
      },
      {
        name: "তুমিই lidar",
        title: "এবার তুমিই lidar",
        lines: [
          "মেঝেতে একটা জায়গা ঠিক করো। সোজা সামনে 0°, আর গোনো ঘড়ির উল্টো দিকে। সব দিকে একই উচ্চতায় ফিতা ধরো, প্রথম যে জিনিসে ঠেকে সেই পর্যন্ত। একটা দিক চাপো, তারপর তার মাপ বসাও:",
          "[d0:0°] [d45:45°] [d90:90°] [d135:135°] [d180:180°] [d225:225°] [d270:270°] [d315:315°]",
        ],
        sliders: { tape: "ফিতা বলে" },
        after: ["x = distance × cos, y = distance × sin। cos 135° = −0.71:"],
        ask: "Slider-এর মাপে 135°-র x কত?",
        unit: "m",
        replies: {
          right: "ঠিক। Minus মানে দাগটা তোমার পেছনে। তোমার আটটা দাগ মিলে ঘরের একটা scan। 2 m দূরে তোমার দুই দাগের মাঝে 2 × 45 ÷ 57 = 1.6 m ফাঁক। Lidar C1 একই ঘরে বসায় 500 দাগ, 0.1 s-এ।",
          sign: "প্রায়! Minus-টা বাদ পড়েছে। 135° মানে 90°-র বেশি, তাই দাগটা পেছনে।",
          wrong: "না। 135° চেপে দেখো ফিতা কত বলে, আর সেটাকে −0.71 দিয়ে গুণ করো।",
          empty: "একটা সংখ্যা লেখো।",
        },
        remember: "Lidar কোনো জাদু না: অনেক distance, অনেক angle, আর cosine ও sine।",
        aside: ["45° পাব কোথায়? আর বাকি দিকের cos, sin?", "একটা চারকোনা সমান কাগজ কোনাকুনি ভাঁজ করলে 45°। কাগজের কোনা নিজে 90°।", "cos আর sin: 0°-তে 1 আর 0। 45°-তে 0.71 আর 0.71। 90°-তে 0 আর 1। 135°-তে −0.71 আর 0.71। 180°-তে −1 আর 0। 225°-তে −0.71 আর −0.71। 270°-তে 0 আর −1। 315°-তে 0.71 আর −0.71।"],
        sources: [
          "শুরুর আটটা মাপ একটা হিসাব করা ঘরের, 4.2 m × 3 m। Wire আর program পরীক্ষা হয়েছে শুধু computer-এ। চারটা জিনিসের উত্তর আমাদের সহজ ছবি থেকে, কেউ মাপেনি।",
          `HC-SR04 5 V-এ চলে, Trig 3 V-এও শোনে, Echo 5 V: <a href="${SHOP.sonar}">Adafruit</a>। 21 cm কাগজের চওড়া দিক A4-এর।`,
        ],
      },
    ],
  },
  en: {
    title: "Distance sensors",
    names: {
      four: { sonar: "ultrasonic, HC-SR04", laser: "small laser, VL53L0X", sharp: "infrared, Sharp", lidar: "lidar, RPLIDAR C1" }, around: "500 dots all round", nothing: "nothing", sonarSays: "the ultrasonic sensor says", bySound: "with sound", byLight: "with light",
      white: "white", grey: "dark grey", inside: "indoors", outside: "outside, on a cloudy day", promised: "the maker promises at least", glass: "glass", mirror: "mirror",
      farCm: "how far it truly is, cm", volts: "the sensor gives, V", programSays: "the program believes:", lens: "40 cm of that wall, enlarged:", legWide: "the leg of a chair, 3 cm thick, seen from above", hits: ["it stands in a gap", "1 dot hits it", "2 dots or more hit it"],
      trueWall: "black: the true wall. Coloured dots: where the program puts it", slower: "shown 30 times slower", post: "the post, twice", lidarFree: "the lidar says: free ahead", floorThere: "the laser that looks down says: floor", floorGone: "the laser that looks down says: no floor!", ends: { shoe: "it hits the shoe", table: "it hits the edge of the table", step: "it falls down the step", saved: "it has stopped in time" },
      codeFix: ["if (reading <= 0 || reading > 1200) slowly();", "else if (reading < 300) stop(); else drive();"], fixes: "Better:", codeHead: ["who says it", "gives", "first program"], codes: [["HC-SR04", "0", "stands for ever"], ["VL53L0X", "8190 mm", "drives on"], ["VL53L0X, silent", "65535", "drives on"], ["lidar, in ROS", "inf", "drives on"]], codeLine: "if (reading < 300) stop(); else drive();", bumps: "it hits the glass door", drivesOn: "it drives", stays: "it stands, though the way is free",
      lastThree: "readings in cm: the last three are framed", inOrder: "in order of size", smallest: "smallest", largest: "largest", middleSays: "the middle one:", slowly: "I do not know: go slowly", halts: "less than 30: stop", goes: "drive", seconds: "time, s", speed: "speed, m/s",
      dangers: ["glass door", "wall at a slant", "curtain, cushion", "bright sun", "5 cm away", "all round at once"], short: { sonar: ["ultra-", "sonic"], laser: ["small", "laser"], sharp: ["infra-", "red"], lidar: ["lidar", ""] }, price: "price", can: "can do it", canNot: "cannot", covers: "{n} of 6 covered",
      wider: "the gaps are drawn much too wide", leftSays: "the left sensor says, cm", phases: ["left one alone", "both run", "right one covered"], left: "left", right: "right", threeCm: "the last three readings, cm",
      screen: "In the Serial Monitor, for example:", serial: ["50.2", "50.1", "50.2"], targets: ["a wall, straight on", "a wall, turned by 45°", "a cushion", "a window, shut"], fourHead: ["HC-SR04", "VL53L0X"], expected: [["50 cm", "50 cm"], ["nothing", "50 cm"], ["nothing", "50 cm"], ["50 cm", "50 or outside"]],
      spotBack: "the spot is on the paper behind the torch", spotGone: "the spot has gone to the side", paperBright: "the paper looks bright from all sides", above: "white dots: an example. Coloured ones: yours",
    },
    kit: { brain: ["ESP32 board", "and a USB data cable"], sonar: ["HC-SR04", "ultrasonic sensor"], laser: ["VL53L0X", "on a board, with its pins"], board: ["Breadboard, 6 wires", "4 of them female-male"], kilos: ["3 resistors", "1 kΩ, for the HC-SR04"], targets: ["Cushion, window", "and a wall"], torch: ["A small torch", "a phone's light will do"], mirror: ["Pocket mirror, paper", "a pencil and a book"], tape: ["Tape measure", "3 m or more"] },
    learn: [
      {
        name: "One room, four sensors",
        title: "Which sensor finds the door?",
        lines: [
          `You can turn <a href="${ECHO}?en">an echo into a distance</a>. Now you learn which sensor to take, and when it lies.`,
          "This robot has four. Press to see where each one looks: [sonar:ultrasonic], [laser:small laser], [sharp:infrared], and [lidar:lidar]. The lidar turns, and each of its readings is a dot. Beside the names stands what shops call them.",
        ],
        sliders: { drive: "Drives ahead", turn: "Turns" },
        ask: "3.6 m ahead a door stands open, 80 cm wide. Which sensor notices it?",
        options: ["Ultrasonic", "Small laser", "Infrared", "Lidar"],
        right: 3,
        replies: [
          "No. It hears the frame of the door and says 3.6 m, as if the wall were closed. The dots of the lidar show the gap: press lidar. Then drive and turn, and compare.",
          "No, it does not see that far: here up to 1.2 m. The dots of the lidar show the gap: press lidar. Then drive and turn, and compare.",
          "No, it does not see that far: up to 0.8 m. The dots of the lidar show the gap: press lidar. Then drive and turn, and compare.",
          "Right. Press lidar: its dots show the gap. The ultrasonic one hears the frame and says 3.6 m, as if the wall were closed. The others do not see that far. Now drive and turn, and compare.",
        ],
        remember: "Each sensor sees the same room in its own way.",
      },
      {
        name: "How wide it looks",
        title: "How wide does it look?",
        lines: [
          "A sensor sees a cone, not a thin line. By the makers' sheets the [bySound:ultrasonic] one is 15° wide, the [byLight:small laser] 25°, for its light spreads too. Many people think that sound is wider.",
          "A whole circle, 360°, is 6.28 times its radius. So 360 ÷ 6.28 = 57° are just as wide as the distance, and 15° are 15 of these 57 parts:",
        ],
        formula: "{away} m × {degrees} ÷ 57 = {width} m",
        sliders: { away: "Door" },
        after: ["While the ultrasonic cone fits through, it hears the wall 1.4 m behind. Move the door away until it hears the frame."],
        remember: "The farther, the wider: distance × degrees ÷ 57. Wider than the door, and the door is lost.",
        aside: [
          "Is the edge of the cone that sharp?",
          "No, so in the picture it fades. ST, who makes the small laser, measured it with a card that covers the whole 25°. The sheet of the HC-SR04 only says 15°, and not what was measured.",
          "MaxBotix, another maker of ultrasonic sensors, shows this: small things are found only in a narrow place, large ones in a wider one. So a large smooth wall may answer loudly from outside the 15° too.",
        ],
      },
      {
        name: "When sound errs",
        title: "When does sound go astray?",
        lines: ["The same wall, 1 m away. Above it is measured with sound, below with light. Turn the wall:"],
        sliders: { tilt: "Wall turned by" },
        after: [
          "The waves of sound are much longer than the grains of the wall, so to sound it is like a mirror. When it is turned, the echo goes past the sensor. The waves of light are shorter than the grains. To light the same wall is rough: light flies off to all sides, and a little always comes back.",
          "[curtain:A curtain] is full of small pockets of air, and sound gets lost in them. Light does not mind. Back to [wall:the wall].",
        ],
        remember: "Sound misses what is at a slant and what is soft. Light sees both.",
        aside: ["How much slant is too much?", "A mirror sends straight back only what hits it squarely. With the wall turned by 7.5° that square way is at the edge of the cone, and with more it is outside. A real sensor can do somewhat more at a large smooth wall, and the edge of a wall sends a little back too. What yours can do, you measure in Build."],
      },
      {
        name: "When light errs",
        title: "When does light go astray?",
        lines: ["Now with light. The robot's lidar stands before a glass door. The door is 1 m away, and behind it, 2.5 m away, is a wall."],
        ask: "Where ahead will the dots of the lidar lie?",
        options: ["On the door, at 1 m", "On the wall behind, at 2.5 m", "Nowhere"],
        right: 1,
        replies: [
          "No, on the wall behind. Light goes through glass. Only where it falls on it quite straight do three dots, close together, lie on the door. The robot drives into the door. All that measure with light have this trouble. Sound does come back from glass, which is hard and smooth.",
          "Right. Light goes through glass. Only where it falls on it quite straight do three dots, close together, lie on the door. The robot drives into the door. All that measure with light have this trouble. Sound does come back from glass, which is hard and smooth.",
          "No, on the wall behind: light goes through the glass and comes back from there. Only where it falls on the glass quite straight do three dots, close together, lie on the door. The robot drives into it. All that measure with light have this trouble. Sound does come back from glass, which is hard and smooth.",
        ],
        after: [
          "<span class='later'>[mirror:A mirror] is worse: the dots lie behind it, in a room that does not exist. Back to [glass:glass].</span>",
        ],
        remember: "Light goes through glass, and is fooled by mirrors.",
      },
      {
        name: "Dark things and the sun",
        title: "How far does light get, on dark things and in the sun?",
        lines: ["On the shop's page the small laser sees “up to 2 m”. But a white thing sends back a lot of light, a dark one little. Indoors its maker promises at least 1.2 m on white, and 0.7 m on dark grey."],
        ask: "Now outside, on a cloudy day. How much is left on a white thing?",
        options: ["1.2 m", "0.9 m", "0.6 m"],
        right: 2,
        replies: [
          "No, half: 0.6 m. Daylight holds the same kind of light, and in that crowd the little that returns gets lost. And this is only a cloudy day.",
          "No, still less: 0.6 m. Daylight holds the same kind of light, and in that crowd the little that returns gets lost. And this is only a cloudy day.",
          "Right, half. Daylight holds the same kind of light, and in that crowd the little that returns gets lost. And this is only a cloudy day.",
        ],
        after: ["<span class='later'>Lux says how much light falls on a thing: 5,000 on a cloudy day, 100,000 in full sun. It is the same with a lidar: the C1 sees white up to 12 m, black up to 6 m, and bears 40,000 lux. Sound does not mind the sun.</span>"],
        remember: "“Up to so many m” means a white thing, indoors. On dark things and in the sun it is much less.",
      },
      {
        name: "Too near",
        title: "What is too near seems far away",
        lines: ["Sharp's infrared sensor measures with a triangle of light, and answers in volts: more when a thing is near, fewer when it is far. The program looks up the volts in the maker's curve and gets cm. The curve is promised from 10 to 80 cm."],
        sliders: { hand: "Hand" },
        ask: "The hand is 2 cm away now. What does the program believe?",
        options: ["2 cm", "10 cm", "23 cm"],
        right: 2,
        replies: [
          "No, 23 cm. Nearer than about 6 cm the volts fall again. At 2 cm there are 1.2 V, just as at 23 cm. Which one is true, the program cannot know. Move the hand and see.",
          "No, 23 cm. Nearer than about 6 cm the volts fall again. At 2 cm there are 1.2 V, just as at 23 cm. Which one is true, the program cannot know. Move the hand and see.",
          "Right. Nearer than about 6 cm the volts fall again. At 2 cm there are 1.2 V, just as at 23 cm. Which one is true, the program cannot know. Move the hand and see.",
        ],
        after: ["<span class='later'>The maker's promise begins at 10 cm. So set the sensor back 10 cm into the robot's body, and nothing can come too near. The others have a limit too: HC-SR04 2 cm, small laser about 3 cm, lidar C1 5 cm. What they say nearer than that, no maker writes. So stop the robot before.</span>"],
        remember: "What is too near may look far away. Find out the nearest distance of every sensor.",
      },
      {
        name: "Gaps between dots",
        title: "5,000 dots a second, and still gaps",
        lines: [
          "The lidar C1 measures 5,000 dots and turns 10 times in a second: 500 dots in a turn, one every 360 ÷ 500 = 0.72°. The rule of the cone holds here too:",
        ],
        sum: [["{reach} m = {reachCm} cm", "{reachCm} × 0.72 ÷ 57 = {gapCm} cm"]],
        sliders: { reach: "Wall" },
        after: [
          "The leg of a chair is 3 cm thick. The picture tries it in one place after the other. When the gap is wider than the leg, there are places where no dot hits it.",
          `Each dot is an angle and a distance. With cosine and sine they become x and y, as in <a href="${PLACES}?en#learn-3">Places and frames</a>.`,
        ],
        remember: "Far away the dots of a lidar have gaps, and thin things slip through.",
      },
      {
        name: "The bent scan",
        title: "What if the robot moves too?",
        lines: ["All the dots of one turn are a <b>scan</b>. It takes 0.1 s. If the robot moves meanwhile, and the program does not know, it puts the dots as if the robot had stood still."],
        sliders: { drives: "Drives", turns: "Turns" },
        sum: [["Driven in a scan", "{drives} m/s × 0.1 s = {moved} cm"], ["Turned in a scan", "{turns}°/s × 0.1 s = {swing}°"], ["A wall 4 m away slips by", "400 cm × {swing} ÷ 57 = {off} cm"]],
        after: ["The scan begins and ends on the right. When the robot turns, it sees the black post there twice: at the beginning, and again at the end. The program puts down two."],
        remember: "A scan is no photo. It bends when the robot drives, and most of all when it turns.",
        aside: ["What does one do about it?", "The wheels and an IMU, a chip that feels turning, tell how far the robot has driven and turned in the 0.1 s. The program moves each dot back by that much. This is called deskew. And the simplest cure: turn slowly."],
      },
      {
        name: "Above and below",
        title: "A lidar sees one plane only",
        lines: [
          "A lidar sees one thin slice of the room, just as high as it stands itself. Let the robot drive:",
          "[shoe:a shoe on the floor], [table:a table, with a tall box on the robot], [step:a step that goes down].",
          "All three times the lidar says: free ahead.",
          "Against the step helps [cliff:a small laser that looks down], a little ahead of the front wheel. When the floor is suddenly farther away, or no answer comes, the robot stops.",
          "The shoe takes a small laser low in front, the table one at the height of its top. Or a depth camera, which comes later: it measures how far each point of its picture is.",
        ],
        remember: "A lidar sees what crosses its plane, and nothing above or below it.",
      },
      {
        name: "“I do not know”",
        title: "“I do not know” looks like a number",
        lines: [
          "A glass door, and behind it an open yard. The light of the small laser goes through, and nothing comes back. Yet the program gets a number from it: 8190, in mm.",
          "The program has one line: less than 300, stop. Else, drive.",
        ],
        ask: "What will the robot do?",
        options: ["It stops", "It hits the door", "It goes slowly"],
        right: 1,
        replies: [
          "No, it hits the door. 8190 is far more than 300, so the program believes that 8 m are free. In truth the sensor has said “I do not know”.",
          "Right. 8190 is more than 300, so the program believes that 8 m are free. But the sensor has said “I do not know”.",
          "No, it hits the door. Nothing in the program says to go slowly. 8190 is far more than 300, so it believes that 8 m are free. In truth the sensor has said “I do not know”.",
        ],
        after: ["<span class='later'>Each says it in its own way: [zero:0], [big:8190], [late:65535], [none:inf] (infinity). With 0 the robot stands for ever, even in an empty room, with the others it hits the door. The better program in the picture first asks whether the number is possible: the maker promises up to 1200 mm.</span>"],
        remember: "“I do not know” is neither near nor far: go slowly, and look another way, such as with sound.",
      },
      {
        name: "The middle of three",
        title: "How does one wild reading go away?",
        lines: [
          `You know the <a href="${MEAN}?en#learn-3">median</a>: the middle one of a row in order. The robot takes the last three readings, and stops when the middle one is less than 30 cm.`,
          "[wild:One wild 12] disappears. [gap:One without an answer]: our program writes it as −1, so it is the smallest, and disappears too. (With −1 in the middle it goes slowly.)",
          "[both:Both together]: now the 12 is in the middle. The robot stops, though the way is free. That does no harm: a short stop. The opposite mistake is a crash.",
          "[true:A real wall], 25 cm away: only when a near reading has come twice does the robot stop.",
        ],
        remember: "The middle of three throws one wrong reading away, but the news comes one reading late.",
      },
      {
        name: "The way to a stop",
        title: "How far ahead must it see?",
        lines: ["The HC-SR04 calls every 60 ms: 120 ms for two near readings. Let the program take 10 ms. So the robot drives 0.13 s without knowing. Then it brakes, by 1 m/s in each second."],
        sliders: { speed: "Speed" },
        sum: [["Without knowing", "{speed} m/s × 0.13 s = {knows} cm"], ["Time to brake", "{speed} ÷ 1 = {time} s"], ["Way of braking", "{half} m/s × {time} s = {brakes} cm"], ["Together", "{all} cm"]],
        after: [`While it brakes its average speed is half (<a href="${MOTION}?en">Motion</a>). The area is the way: dark before it knows, pale while it brakes.`],
        remember: "See farther than the way to a stop. Twice as fast, it brakes twice as long: four times the braking way.",
      },
      {
        name: "Which two together",
        title: "Which two do you take together?",
        lines: [
          "Each of them misses something. So take two that are wrong about different things. A full circle means that it can, an empty one that it cannot.",
          "[takesonar:ultrasonic] [takelaser:small laser] [takesharp:infrared] [takelidar:lidar]",
          "Choose two, so that all six rows turn yellow.",
          "<span class='later'>Sound finds the glass that light misses. Light finds the slanted wall and the cushion that sound misses. In a corridor with glass doors one need not look all round: there ultrasonic and small laser will do, $23.90.</span>",
          "<span class='later'>For what lies above or below, one more small laser for each: one looks down for stairs, one sits at the height of a table. Now you can say which robot gets what, and when it will be wrong.</span>",
        ],
        remember: "One with sound, one with light: each notices what the other gets wrong.",
        aside: ["And a robot that could hurt somebody?", `Then none of these is enough. They make a crash less likely, but no maker promises that they never miss a leg. That takes a certified safety sensor. How to keep a small robot safe: <a href="${SAFE}">Robotics Wiki</a>.`],
        sources: [
          `HC-SR04: 15°, 2 cm to 4 m, 60 ms, <a href="${SHEET}">its maker's sheet</a>. VL53L0X: 25°, and how far it sees indoors and at 5,000 lux, the least that is promised, <a href="${LASER}">ST</a>, table 12. “Dark grey” sends back 17% of the light.`,
          `The 3 cm of the small laser: what <a href="${SHOP.laser}">Pololu</a> has found, ST says nothing. Sharp: 10 to 80 cm, and its curve: <a href="${SHARP}">Sharp</a>, the line of figure 2 read from the PDF. Each sensor differs a little. It warns of direct sunlight too. RPLIDAR C1: <a href="${LIDAR}">Slamtec</a>.`,
          `Cone and size of a thing: <a href="${BEAMS}">MaxBotix</a>. Soft things, and that glass reflects sound well: <a href="${SOFT}">MaxBotix</a>. Things at a slant: <a href="${SLANT}">Texas Instruments</a>. A lidar sees glass almost only when it falls on it straight: <a href="${GLASS}">Foster and others, 2013</a>. Lux: <a href="${LUX}">The Open University</a>.`,
          `“I do not know”: <a href="${PULSE}">pulseIn</a> gives 0. 65535 comes from Pololu's <a href="${LIBRARY}">library</a> when it has waited too long. The lidar's driver <a href="${DRIVER}">turns 0 into inf</a>, and by the <a href="${CODES}">rule</a> of ROS inf means that nothing came back. 8190 we found only in <a href="${FORUM}">Pololu's forum</a>. ST itself only <a href="${STATUS}">names</a> the kinds of error.`,
          `Prices on 2026-12-29, without shipping: <a href="${SHOP.sonar}">Adafruit</a> $3.95, <a href="${SHOP.laser}">Pololu</a> $19.95, <a href="${SHOP.sharp}">Pololu</a> $12.95, <a href="${SHOP.lidar}">DFRobot</a> $69, out of stock that day. More sensors: <a href="${WIKI}">Robotics Wiki</a>.`,
          "Computed: what each sensor says in this room, all gaps, bends and ways. Assumed: the room, the door and the leg of the chair, that edges send a little sound back, that glass sends light back up to 1° of slant, braking with 1 m/s², the program's 10 ms. Nothing is measured.",
        ],
      },
    ],
    practice: [
      {
        name: "The gap between two dots",
        ask: "A lidar measures 3,600 dots and turns 10 times in a second. How many cm lie between two neighbouring dots on a wall 6 m away?",
        how: "First how many dots one turn has, then how many degrees lie between two, and at the end distance × degrees ÷ 57.",
        unit: "cm",
        replies: {
          right: "Right. 3600 ÷ 10 = 360 dots, so one every 1°. 600 cm × 1 ÷ 57 = 10.5 cm. A person's leg could slip through that.",
          metres: "The number is right, but in m. Write it in cm: times 100.",
          degrees: "No, these are the degrees between two dots. How many cm is that 6 m away? 600 × 1 ÷ 57.",
          wrong: "No. One turn has 3600 ÷ 10 dots. Divide 360 by that, multiply by 600 cm, divide by 57.",
          empty: "Write a number.",
        },
      },
      {
        name: "Two side by side",
        ask: "The left sensor jumps when both run. Why?",
        how: "A robot has two HC-SR04 side by side, before the same wall. Alone, the left one is calm. When the right one runs too, the left one jumps. Hold a book before the right one, which still runs, and the left one is calm again.",
        options: ["There is not enough current for two", "The left one hears the calls of the right one", "The wall is too far away"],
        right: 1,
        replies: [
          "No. With the book before it the right one still runs, and takes as much current as before. Yet the left one gets calm.",
          "Right. The call of the right one comes back from the wall to the left one too, which takes it for its own echo. The book stops that call. The cure: let them call in turn. First one, and 60 ms later the other. By then the first echo has died away.",
          "No. The wall stays where it is, and alone the left one measures it well.",
        ],
      },
      {
        name: "One without an answer",
        ask: "The last three readings: 95, no answer, 93. What does the program take now?",
        how: "It is the program of this lesson: “I do not know” is written as −1, and the middle one is taken.",
        options: ["(95 + 0 + 93) ÷ 3 = 63 cm", "93 cm", "The way is free"],
        right: 1,
        replies: [
          "No. No answer is not 0 cm. A mean with a 0 in it gives a distance at which there is nothing at all.",
          "Right. In order they are −1, 93, 95, and 93 is in the middle. Two of three have answered, and of the two the program takes the nearer one. With two missing, −1 would be in the middle: “I do not know”.",
          "No. One missing answer does not mean free. And the other two say that something is less than 1 m away.",
        ],
      },
      {
        name: "The way to a stop",
        ask: "A robot drives at 0.6 m/s. It takes 0.1 s to know, and while it brakes it loses 1.5 m/s in each second. After how many cm does it stand?",
        how: "First the way without knowing. Then the time to brake, and the way in that time at half the speed.",
        unit: "cm",
        replies: {
          right: "Right. 0.6 × 0.1 = 0.06 m. Braking takes 0.6 ÷ 1.5 = 0.4 s, and 0.3 × 0.4 = 0.12 m. Together 0.18 m, that is 18 cm.",
          metres: "The number is right, but in m. Write it in cm.",
          brakes: "No, this is only the way of braking. Before that it has driven 0.1 s without knowing.",
          knows: "No, this is only the way without knowing. Then comes the way of braking.",
          full: "No. While it brakes the speed does not stay 0.6, it falls from 0.6 to 0. Its average is half of that, 0.3.",
          wrong: "No. Without knowing: 0.6 × 0.1. Time to brake: 0.6 ÷ 1.5. Way of braking: 0.3 × that time. Then add them, and write it in cm.",
          empty: "Write a number.",
        },
      },
    ],
    build: [
      {
        name: "What you need",
        title: "What you need",
        lines: [
          "Now you see with real things who is wrong, and when: first you foretell, then you measure. Choose a way:",
          "[sound:HC-SR04], ultrasonic. The cheapest.",
          "[light:VL53L0X], the small laser. It needs no resistors. Its four wires stand in the fold of the next screen.",
          "[nothing:No parts]: a torch, a mirror and a tape measure. Then go straight to screen 5 of Build.",
          "Only the first two need a computer and the Arduino IDE. Both run on the 5 V of USB.",
          "Press a part in the picture, and turn it round as it really looks. Yours may look a little different.",
        ],
        aside: ["Is there an ultrasonic sensor for 3.3 V?", `Yes, such as the RCWL-1601. <a href="${SHOP.three}">Adafruit</a> writes that it runs on 3 V or 5 V, that its signals have the same volts, and that programs for the HC-SR04 work with it. Give it 3.3 V, and the three resistors are not needed.`],
      },
      {
        name: "Wire it",
        title: "Wire the HC-SR04",
        warning: `The HC-SR04 and its Echo have 5 V, too much for a pin of the ESP32. Echo goes only through the <a href="${LEVEL}?en">divider</a>.`,
        ticks: [
          "The USB cable is out.",
          "HC-SR04, eyes away from you: GND J15, Echo J16, Trig J17, VCC J18.",
          "1 kΩ: H16, H11. Another 1 kΩ: G11, G6.",
          "1 kΩ over the groove: F6, C6. A6 to the lower − rail.",
          "To the lower − rail: F15, and GND of the ESP32.",
          "ESP32: pin 5V to hole F18, pin 18 to hole F17.",
          "ESP32: pin 4 to hole F11.",
          "Compare it with the picture. Then the USB cable.",
        ],
        after: ["Pin 4 gets 2 of the 3 kΩ: 5 V × 2 ÷ 3 = 3.3 V. Trig takes 3.3 V as a 1."],
        aside: [
          "Which holes are joined? What do the pins do? And the VL53L0X?",
          "The five holes with one number, from F to J, are joined inside. So are those from A to E. The two sides of the groove are not. A rail is joined all along. The rings of 1 kΩ: brown, black, red. Either way round will do.",
          "VCC is the 5 V, GND the 0 V. On Trig the ESP32 says: call now. Echo stays high as long as the sound is under way. On the ESP32 pin 18 may be printed as D18 or IO18, and 5V as VIN.",
          "For the VL53L0X, with the USB cable out, four wires: VIN to 3V3, GND to GND, SDA to 21, SCL to 22. It needs no divider.",
          `Why 18 and 4? When an ESP32 starts, <a href="${STRAPS}">Espressif</a> says, it looks at a few pins to decide how to begin: 0, 2, 5, 12 and 15. It is better to keep away from them.`,
        ],
      },
      {
        name: "The program",
        title: "First something that you know",
        ticks: [
          "Put the program for your sensor from the fold below into the Arduino IDE, and upload it.",
          "Open the Serial Monitor, at 115200 baud.",
          "A large flat wall or cupboard, 50 cm from the sensor by the tape, quite straight before it.",
          "Look at ten readings.",
        ],
        after: [
          "They should be near 50. If all of them are 1 or 2 cm off to the same side, that is an offset: write it down, and take it off every later reading.",
          "Only “I do not know”? With the HC-SR04 first compare the places of Trig and Echo, then 5V. “No sensor”? Look at the four wires of the VL53L0X.",
        ],
        aside: ["The two programs", `Install the <a href="${IDE}">Arduino IDE</a>, then add the ESP32 to it: <a href="${INSTALL}">Espressif's page</a> shows it step by step.`, "Under Tools choose your ESP32 as the Board, and as the Port the one that appears when the cable goes in. Then Upload. For the HC-SR04:", listing(SONAR_PROGRAM), "For the VL53L0X. First install Pololu's VL53L0X in the Library Manager:", listing(LASER_PROGRAM), "Both programs have only run on a computer, with a pretended sensor. Nobody has run them on a real board yet."],
      },
      {
        name: "Four targets",
        title: "Four targets: first foretell, then measure",
        warning: "The window stays shut, and both you and the sensor stay inside. Nobody leans out.",
        ticks: [
          "First write for all four what your sensor will say.",
          "A wall or a large book, straight on, 50 cm away.",
          "The same, turned by 45°.",
          "A thick cushion before the wall, 50 cm away.",
          "A shut window, from inside, straight on, 50 cm away.",
        ],
        after: [
          "Each tick shows what should come by the rules of Learn. “Nothing” is the program's “I do not know”. If yours differs, write it down: that is the most useful news.",
          "At 45° the HC-SR04 may hear the edge of the book or the wall behind. A cushion may send back a little. Straight on, glass sends some light back too, so the laser may say 50 or see what is outside.",
        ],
      },
      {
        name: "Torch and mirror",
        title: "Without parts: see an echo",
        warning: "Take a torch or a phone's light, never a laser pointer, and no sunlight on the mirror. Never look along the light or into the mirror, only at the paper.",
        lines: ["To sound a wall is a mirror. In a dim room one can see that."],
        ticks: [
          "Lay the torch on a table, behind it an A4 sheet that stands upright, the torch at its middle.",
          "The mirror 50 cm away, leaning on a book. The spot of light comes back to the paper: that is the echo.",
          "Pencil line along its foot. Write down: after how many degrees will the spot leave the paper?",
          "Hold one end and turn it until the spot is off the paper. Measure how many cm the other end has moved: cm × 57 ÷ width of the mirror = degrees.",
          "White paper in its place, at 45°. Look from both sides.",
        ],
        after: [
          "<span class='later'>About 6° are enough: the end of a mirror 10 cm wide moves by only 1 cm. Light comes in at 6° and leaves at 6° to the other side, 12° in all. 50 × 12 ÷ 57 = 10.5 cm, half of the 21 cm sheet.</span>",
          "<span class='later'>But white paper looks bright from all sides, even at 45°. So light sees a wall.</span>",
        ],
      },
      {
        name: "You are the lidar",
        title: "Now you are the lidar",
        lines: [
          "Choose a place on the floor. Ahead is 0°, and one counts against the clock. Hold the tape always at the same height, up to the first thing. Press a direction, then set the tape:",
          "[d0:0°] [d45:45°] [d90:90°] [d135:135°] [d180:180°] [d225:225°] [d270:270°] [d315:315°]",
        ],
        sliders: { tape: "The tape says" },
        after: ["x = distance × cos, y = distance × sin. cos 135° = −0.71:"],
        ask: "x at 135°, by your slider?",
        unit: "m",
        replies: {
          right: "Right. The minus means that the dot is behind you. Your eight dots together are a scan of the room. At 2 m there are 2 × 45 ÷ 57 = 1.6 m between two of yours. The lidar C1 puts 500 dots into the same room, in 0.1 s.",
          sign: "Nearly! The minus is missing. 135° is more than 90°, so the dot is behind you.",
          wrong: "No. Press 135°, see what the tape says, and multiply that by −0.71.",
          empty: "Write a number.",
        },
        remember: "A lidar is no magic: many distances, many angles, and cosine and sine.",
        aside: ["Where do I get 45°, and cos and sin of the others?", "Fold a square sheet from corner to corner: that is 45°. The corner of a sheet is 90°.", "cos and sin: at 0° 1 and 0. At 45° 0.71 and 0.71. At 90° 0 and 1. At 135° −0.71 and 0.71. At 180° −1 and 0. At 225° −0.71 and −0.71. At 270° 0 and −1. At 315° 0.71 and −0.71."],
        sources: [
          "The eight lengths at the start belong to a room that is only computed, 4.2 m × 3 m. Wires and programs were only tried on a computer. The answers of the four targets come from our simple picture, nobody has measured them.",
          `The HC-SR04 runs on 5 V, its Trig hears 3 V too, its Echo gives 5 V: <a href="${SHOP.sonar}">Adafruit</a>. 21 cm is the width of an A4 sheet.`,
        ],
      },
    ],
  },
};
