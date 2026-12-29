// Every word of this lesson, in both languages. The two say the same: whoever changes one changes the other. The words of the phone stand in phone.js.
//
//   [push:How hard]              words that can be pressed: they do something in the picture
//   {angle}                      a number that the picture gives back
//   <span class="later">         waits until the question of the screen is answered
//
// `right` names the reply that is right. `aside` is folded: a question that some will ask, and its answer. `step` is the name of the picture of a screen of Build.

import { withPhone } from "./phone.js";
import { PROGRAM } from "./program.js";

const ANGLE = "../angle-sine-cosine/";
const ADDING = "../adding-up/";
const MEAN = "../mean-and-spread/";
const REST = "../comes-to-rest/";
const BUS = "../bus/";
const MOTION = "../motion/";
const ST = "https://www.st.com/resource/en/datasheet/lsm6dsox.pdf";
const MPU_SHEET = "https://cdn.sparkfun.com/datasheets/Components/General%20IC/PS-MPU-6000A.pdf";
const REGISTERS = "https://cdn.sparkfun.com/datasheets/Sensors/Accelerometers/RM-MPU-6000A.pdf";
const CEVA = "https://www.ceva-ip.com/wp-content/uploads/BNO080_085-Datasheet.pdf";
const BGS = "https://geomag.bgs.ac.uk/education/earthmag.html";
const WIKI_READY = "https://robotics-wiki.jewelnath.dev/wiki/components/sensors/ceva-bno085.html";
const INSTALL = "https://docs.espressif.com/projects/arduino-esp32/en/latest/installing.html";
const listing = `<code class="listing">${PROGRAM.trimEnd().replaceAll("&", "&amp;").replaceAll("<", "&lt;")}</code>`;

export const WORDS = withPhone({
  bn: {
    title: "IMU: angle, drift আর noise",
    names: {
      time: "সময়, s", seconds: "সময়, s (ছবিতে 10 গুণ দ্রুত)", minutes: "সময়, minute", angle: "হেলে আছে, °", believed: "program ভাবে ঘুরেছে, °", rate: "gyro বলে, °/s", added: "যোগ করে, °",
      pushed: "নিচ থেকে একটা ঠেলা", accelerometer: "accelerometer: কতটা ঠেলা", gyro: "gyro: কত দ্রুত ঘোরে", lie: "table-এ: table ওপরে ঠেলে", lift: "lift ওপরে গতি বাড়ায়: আরো জোরে ঠেলে", drop: "পড়ছে: কেউ ঠেলে না",
      along: "along", up: "up", believes: "সে ভাবে (কাটা দাগ):", thinks: "program ভাবে", towards: "ঠেলাটা আমাদের দিকে", wire: "তার", atTable: "On the table: {zero} degrees", atRest: "Gyro at rest: {rate} degrees per second", warmth: "offset-এর যেটুকু থাকে, যোগ করে, °", noise: "শুধু noise, যোগ করে, °", seen: "accelerometer", both: "দুটো মিলে", truth: "সত্যি", pushing: "ঠেলা শুরুর পরে, s",
      axis: "দিক", pushes: "ঠেলা", three: ["সামনে, x", "বাঁয়ে, y", "ওপরে, z"], north: "উত্তর", lines: ["accelerometer-এর angle", "gyro নিজে", "gyro, যোগ করে"], loop: "loop: প্রতি 0.005 s-এ একবার", wish: "ভরসা চাই প্রায়",
      chip: "chip বলে", ruler: "স্কেল বলে", flat: "সমান table-এ",
    },
    kit: { books: ["বই, 2টা বা বেশি", "একটা শক্ত মলাটের"], ruler: ["স্কেল", "cm-এর"], brain: ["ESP32 board", "একটা ছোট computer"], sensor: ["MPU-6050 board", "pin আগে থেকেই লাগানো"], wires: ["তার, 4টা", "দুই মাথায় socket"], cable: ["USB cable", "data-ও যায় এমন"], page: ["এই page", "হিসাব করা উদাহরণ"] },
    learn: [
      {
        name: "পড়ে যাচ্ছি কি?",
        title: "Robot কীভাবে টের পায় যে সে হেলে গেছে?",
        lines: [
          "এই robot দাঁড়ায় দুই চাকায়। পড়ে যাওয়ার আগেই তার program-কে জানতে হবে: কতটা হেলে আছি? বুকের ভেতরে একটা ছোট chip, 4 × 4 mm, দুটো জিনিস টের পায়:",
          "[push:কতটা ঠেলা] লাগছে, আর কোন দিক থেকে। এই অংশের নাম <b>accelerometer</b>।",
          "[turn:কত দ্রুত ঘুরছে]। এই অংশের নাম <b>gyro</b>। সে বলে °/s: এভাবেই চললে এক second-এ কত degree ঘুরত।",
          "দুটো একসাথে এক chip-এ থাকলে তাকে বলে <b>IMU</b>। তোমার phone-এও একটা আছে। কেউই সরাসরি বলে না “আমি 10° হেলে আছি”। দুটো মিলিয়ে সেটা বের করাই এই lesson।",
        ],
        remember: "IMU দুটো জিনিস টের পায়: কতটা ঠেলা, আর কত দ্রুত ঘোরা।",
        aside: ["IMU মানে কী?", "Inertial measurement unit। Inertial মানে: বাইরের কিছু না দেখে, শুধু নিজের নড়া থেকে। Gyro পুরো নামে gyroscope।"],
      },
      {
        name: "Spring-এ একটা ওজন",
        title: "Accelerometer আসলে কী টের পায়?",
        lines: ["একটা বাক্স ভাবো, তার ভেতরে একটা ওজন দুটো spring-এর মাঝখানে। কেউ বাক্সটাকে ঠেললে ওজনটা একটু পিছিয়ে পড়ে। কতটা পিছিয়ে, সেটাই reading। (আসল chip-এ ওজনটা silicon-এর একটা কণা, চোখে দেখা যায় না।) বাক্সটা এখন table-এ, একদম স্থির।"],
        ask: "সে কী বলছে?",
        options: ["কিছুই না, সে তো স্থির", "ওপর দিকে ঠেলা", "নিচ দিকে ঠেলা"],
        right: 1,
        replies: [
          "না। বাক্সটা স্থির, কিন্তু table তাকে ওপরে ঠেলছে, নইলে সে পড়ে যেত। তাই বাক্সটা ওপরে থাকে, আর ওজনটা পিছিয়ে নিচের spring-এ গিয়ে বসে: reading হলো ওপর দিকে একটা ঠেলা।",
          "ঠিক। Table তাকে ওপরে ঠেলছে, নইলে সে পড়ে যেত। তাই বাক্সটা ওপরে থাকে, ওজনটা পিছিয়ে নিচের spring-এ গিয়ে বসে, আর reading হয় ওপর দিকে একটা ঠেলা।",
          "না, উল্টো। পৃথিবী বাক্স আর ওজন দুটোকেই সমান টানে, তাতে spring কিছু টের পায় না। টের পায় শুধু table-এর ঠেলা, আর সেটা ওপর দিকে।",
        ],
        after: [
          `<span class="later">পৃথিবী বাক্স আর ওজন দুটোকেই সমান টানে, তাই spring সেটা টের পায় না। টের পায় table-এর ঠেলা। ছেড়ে দিলে সবটা <a href="${MOTION}?bn#learn-6">পড়ে</a>, প্রতি second-এ 9.8 m/s করে বেশি জোরে: 9.8 m/s²। যে ঠেলা ঠিক সেটা আটকায়, তাকেও এই সংখ্যাই দেওয়া হয়, আর নাম <b>1 g</b>। দেখো [lie:table-এ], [lift:lift গতি বাড়ালে], [drop:পড়ার সময়]: তখন কেউ ঠেলে না, 0।</span>`,
        ],
        remember: "Accelerometer টের পায় কে তাকে ঠেলছে। স্থির থাকলে 1 g ওপরে, পড়তে থাকলে 0।",
      },
      {
        name: "দুটো সংখ্যা থেকে angle",
        title: "দুটো সংখ্যা থেকে কতটা হেলে আছে",
        lines: [`Board হেলে, কিন্তু ঠেলাটা, বাদামি তীর, সোজা ওপরেই থাকে। Chip-এ প্রতি দিকের জন্য spring-এ একটা করে ওজন আছে, আর প্রতিটা টের পায় ঠেলার শুধু নিজের দিকের অংশ, তার <a href="${ANGLE}?bn#learn-2">ছায়া</a>, m/s²-এ: <b>along</b>, board বরাবর, আর <b>up</b>, board থেকে খাড়া। হেলাও:`],
        sliders: { lean: "হেলে আছে" },
        formula: "atan2({along}, {high}) = {angle}°",
        after: [`<a href="${ANGLE}?bn#learn-9">atan2</a> তোমার চেনা। ক্রমটা খেয়াল করো: আগে along, পরে up। সমান থাকলে along 0, তাই angle-ও 0।`],
        remember: "স্থির থাকলে: angle = atan2(along, up)।",
        aside: ["শুধু along দিয়ে হয় না?", "sin দিয়ে হয়, কিন্তু খারাপ হয়। 80° থেকে 90°-তে along বদলায় মাত্র 9.65 থেকে 9.8, তাই সামান্য কাঁপুনিতেই angle অনেকটা লাফায়। আর 100°-তে আবার 9.65: 80° না 100°, বোঝার উপায় নেই। up সেটা বলে দেয়।"],
      },
      {
        name: "যেকোনো ঠেলা",
        title: "Robot গতি বাড়ালে কী হয়?",
        lines: ["মেঝে সমান, robot একটুও হেলে নেই। সে গতি বাড়ায়, 2 m/s² করে: চাকা মেঝেকে পেছনে ঠেলে, তাই মেঝে তাকে সামনে ঠেলে। আর ওপরে তো সব সময়ই ঠেলে। Chip টের পায় দুটো মিলে একটা ঠেলা।"],
        ask: "তার accelerometer এটাকে কী ভাবে?",
        options: ["সমান, 0°", "হেলে আছে, নাক উঁচু", "হেলে আছে, নাক নিচু"],
        right: 1,
        replies: [
          "না। সামনের ঠেলাটাও সে টের পায়, আর আলাদা করতে পারে না। atan2(2, 9.8) = 11.5°: নাক উঁচু।",
          "ঠিক। atan2(2, 9.8) = 11.5°। ঢালে নাক উঁচু করে স্থির থাকলেও ঠিক এই দুটো সংখ্যাই আসত।",
          "না, উল্টো। ঢালে নাক উঁচু করে স্থির থাকলেও ঠেলার একটা অংশ সামনের দিকে পড়ে। atan2(2, 9.8) = 11.5°।",
        ],
        sliders: { speeds: "গতি বাড়ে" },
        after: [`<span class="later">Motor-ও ঠেলে। [shake:Motor কাঁপুক]: এদিক-ওদিক 0.1 g, আর ওপরে 1 g, মানে atan2(0.1, 1): দুই দিকে প্রায় 6° করে।</span>`],
        remember: "যে ঠেলা তাকে ধরে রাখে আর অন্য কোনো ঠেলা, accelerometer দুটোকে আলাদা করতে পারে না। স্থির থাকলে ঠিক, চলতে থাকলে নয়।",
      },
      {
        name: "Gyro",
        title: "Gyro: ঘোরার গতি যোগ করো",
        lines: [
          `Gyro ঠেলা নিয়ে ভাবে না, শুধু ঘোরা নিয়ে। তার সংখ্যাটার নাম <b>rate</b>, °/s-এ: board যখন ঘোরে শুধু তখনই সেটা 0 নয়। Angle আসে <a href="${ADDING}?bn#learn-3">যোগ করে</a>: প্রতিটা ছোট ধাপে rate × dt, যেমন dt = 0.01 s।`,
          "[calm:ধীরে] ঘোরালে রেখা নিচু আর চওড়া। [quick:দ্রুত] ঘোরালে উঁচু আর সরু। রেখার নিচের জায়গাটা দুবারই সমান: 20°।",
        ],
        formula: "angle = angle + rate × dt",
        after: ["নিচের রেখাটা মসৃণ আর সাথে সাথে আসে। কাঁপুনি আর ধাক্কায় তার প্রায় কিছু হয় না। কিন্তু সে জানে শুধু কতটা বদলেছে। শুরুতে কত ছিল, সেটা তাকে বলে দিতে হয়।"],
        remember: "Gyro দ্রুত আর মসৃণ: rate যোগ করলে জানা যায় কতটা ঘুরেছে।",
      },
      {
        name: "Drift",
        title: "Board-টা স্থির। Gyro বলে 1°/s।",
        lines: [
          `কোনো chip-ই নিখুঁত বানানো যায় না। একদম স্থির থাকলেও gyro একটু বেশি বা কম বলে, সব সময় একই দিকে: একটা <a href="${MEAN}?bn#learn-9">offset</a>। ধরো সেটা 1°/s, আর program সব যোগ করতে থাকে।`,
        ],
        ask: "এক minute পরে program কী ভাবে?",
        options: ["প্রায় 0°, মুছে যায়", "1° ঘুরেছে", "60° ঘুরেছে"],
        right: 2,
        replies: [
          "না। মুছে যেত যদি কখনো বেশি আর কখনো কম হতো। Offset সব সময় একই দিকে, তাই জমে: 1°/s × 60 s = 60°।",
          "না, 1° প্রতি second-এ। 60 second-এ জমে 60°, অথচ board নড়েইনি।",
          "ঠিক। 1°/s × 60 s = 60°, অথচ board নড়েইনি। এটাই drift।",
        ],
        after: [`<span class="later">বাজারের দুটো IMU, আর data sheet-এ তাদের offset: [lsm:LSM6DSOX], নতুন, সাধারণত ±1°/s। [mpu:MPU-6050], পুরোনো আর সস্তা, ±20°/s: এক minute-এ তিন পাকের বেশি।</span>`],
        remember: "একটা ছোট offset-ও জমে জমে বড় হয়। এটাই <b>drift</b> = offset × সময়।",
      },
      {
        name: "Offset সরাও",
        title: "Offset মেপে সরিয়ে দাও। তারপর কী থাকে?",
        lines: [
          "শুরুতে robot-কে দুই second স্থির রাখো। তখন gyro যা বলে, তার mean-ই offset: পরের প্রতিটা reading থেকে সেটা বাদ দাও। বেশিরভাগ drift চলে যায়।",
          "পুরোটা নয়: chip গরম হলে offset সরে যায়। LSM6DSOX-এর বেলায় প্রতি °C-তে 0.01°/s।",
        ],
        sliders: { warm: "গরম হয়েছে" },
        formula: "{degrees} °C × 0.01°/s × 60 s = {minute}° প্রতি minute-এ",
        after: [`নিচে শুধু gyro-র কাঁপুনি, তার <b>noise</b>, পাঁচবার চেষ্টা করে। <a href="${MEAN}?bn#learn-7">অনেক reading-এর mean</a>-এর মতো তার বেশিরভাগ মুছে যায়। কাটা দাগ দেখায় সে সাধারণত কতদূর যায়: এক minute-এ 0.02°, আর চার গুণ সময়ে মাত্র তার দ্বিগুণ।`],
        remember: "Offset সময়ের সাথে সমানে বাড়ে, noise অনেক ধীরে। তাই gyro-র আসল শত্রু offset।",
      },
      {
        name: "দুটো একসাথে",
        title: "দুজনকে মেলাও",
        lines: [
          "এই accelerometer-কে motor কাঁপায়, আর এই gyro-র offset 1°/s। তাই বেশিরভাগ নাও gyro থেকে, 1-এর একটু কম একটা ভাগ, তার নাম <b>share</b>, আর বাকিটুকু accelerometer থেকে। প্রতি ধাপে:",
          `<code>angle = share × (angle + rate × dt)</code> <code>+ (1 − share) × tilt</code>`,
          "tilt মানে accelerometer-এর angle। কালো রেখাটাকে সত্যির ওপর বসাও:",
        ],
        sliders: { share: "share" },
        formula: "সাধারণত {miss}° ভুল",
        remember: "প্রায় 0.98-এ কালো রেখা সত্যির সবচেয়ে কাছে। এটা একটা <b>complementary filter</b>: একে অন্যের ঘাটতি পূরণ করে।",
        aside: ["একটা ধাপ হাতে করে", "Angle ছিল 5°, gyro বলে 20°/s, dt 0.01 s, accelerometer বলে 8°। Gyro-র মতে এখন 5 + 20 × 0.01 = 5.2°। Share 0.98 হলে: 0.98 × 5.2 + 0.02 × 8 = 5.26°।"],
      },
      {
        name: "0.98 মানে কী",
        title: "আর 0.98 মানে কী?",
        lines: [
          `Filter accelerometer থেকে যতটা দূরে, প্রতি ধাপে তার 0.02 ভাগ এগোয়, আর <a href="${REST}?bn#learn-8">ধীরে সেখানে থামে</a>। তাই তার একটা τ আছে: 0.01 s ÷ 0.02 = 0.5 s। মোটামুটি ততক্ষণ সে gyro-কে মানে, তারপর accelerometer-কে।`,
          "এই robot সমান, কিন্তু 2 m/s² করে গতি বাড়িয়েই চলেছে। এক τ পরে filter মিথ্যা 11.5°-র পথে 63% চলে গেছে। এবার loop-টা ধীরে চালাও:",
        ],
        sliders: { ms: "dt" },
        formula: "τ = dt ÷ (1 − 0.98) = {tau} s",
        after: ["Code-এ সব সময় 0.98-ই লেখা, কিন্তু τ বদলায়। আর 1°/s offset এখন থেমে যায় প্রায় 1°/s × τ = {held}°-তে: সেখানে gyro যতটা যোগ করে, প্রতি ধাপ ততটাই ফিরিয়ে আনে।"],
        remember: "dt বদলালে 0.98-এর মানেও বদলায়: τ = dt ÷ (1 − share)।",
      },
      {
        name: "যেটুকু ভুল থাকে",
        title: "সব সময় ঠিক, এমন share কি আছে?",
        lines: ["আগের মতোই, কিন্তু প্রতি 5 second-এ robot আধা second ধরে গতিও বাড়ায়, 2 m/s² করে। সবচেয়ে ভালো share খোঁজো:"],
        sliders: { share: "share" },
        sum: [["সাধারণত", "{miss}° ভুল"], ["সবচেয়ে খারাপ মুহূর্তে", "{worst}° ভুল"]],
        after: [
          "Share ছোট হলে প্রতিটা ধাক্কা সোজা ঢুকে পড়ে, বড় হলে offset বেশি থেকে যায়। কোনটা সবচেয়ে ভালো, সেটা robot-এর ওপর, আর 0.98-তেও সবচেয়ে খারাপ মুহূর্তে 8° ভুল।",
          "তাই ভালো robot এটাও হিসাবে নেয় যে সে নিজে কতটা গতি বাড়াচ্ছে। আর <b>Kalman filter</b> প্রতি ধাপে নতুন করে হিসাব করে কাকে কতটা মানবে। সেটা আসবে এই course-এর step 10-এ।",
        ],
        remember: "Filter ভুল কমায়, মুছে দেয় না।",
      },
      {
        name: "Roll, pitch, yaw",
        title: "তিন রকম ঘোরা, একটা অন্ধ জায়গা",
        lines: [
          "Robot তিনভাবে ঘুরতে পারে: [roll:Roll], পাশে কাত। [pitch:Pitch], নাক ওপরে বা নিচে। [yaw:Yaw], মাথা বাঁয়ে বা ডানে, যেমন মোড় নিলে।",
          "Table-টা দেখো। Roll আর pitch-এ সংখ্যা বদলায়। Yaw-তে কিছুই বদলায় না, কারণ ঠেলাটা নিচ থেকে, আর robot ঘোরে তাকেই ঘিরে। তাই yaw-এর drift-কে কেউ ফিরিয়ে আনে না, তৈরি chip-এও না।",
          "[compass:Compass] chip তাকে ফিরিয়ে আনতে পারত: উত্তর কোন দিকে, সে টের পায় পৃথিবীর magnetic field থেকে, 22 থেকে 67 µT (microtesla)। কিন্তু current-ও field বানায়: 2 cm দূরের তারে 5 A, 50 µT। Motor-এর পাশে সে তাই ভুল দেখায়।",
        ],
        remember: "Accelerometer roll আর pitch-কে ফিরিয়ে আনে, yaw-কে নয়। Yaw-এর লাগে চাকার হিসাব, camera, বা motor থেকে দূরে compass।",
        aside: ["তৈরি chip কিনলে হয় না?", `BNO085 filter-টা ভেতরেই করে আর সরাসরি angle দেয়। তাতে তোমার code কমে, কিন্তু yaw-এর সমস্যা থাকে: compass ছাড়া সে minute-এ 0.5° সরে, আর compass সহ সাধারণত 5°-র মতো ভুল থাকে, field গোলমেলে হলে আরো বেশি। <a href="${WIKI_READY}">Wiki-তে তার পাতা</a>।`],
        sources: [
          `LSM6DSOX: ±1°/s, প্রতি °C-তে 0.01°/s, noise 0.0038°/s প্রতি √Hz: <a href="${ST}">ST-র data sheet</a>, table 2, সাধারণ মান।`,
          `MPU-6050: ±20°/s, noise 0.005°/s প্রতি √Hz, 4 mm × 4 mm, সমান রাখলে +1 g: <a href="${MPU_SHEET}">InvenSense, PS-MPU-6000A</a>।`,
          `BNO085, 0.5° আর 5°: <a href="${CEVA}">CEVA-র data sheet</a>, 6.7। তার table-টা simulation থেকে। পৃথিবীর field: <a href="${BGS}">British Geological Survey</a>।`,
          "ধরে নেওয়া: robot-এর দোলা, 2 m/s², 0.1 g-র কাঁপুনি, 5 A আর 2 cm, আর ছবিতে field-এর সমান্তরাল অংশ 38 µT। সব signal হিসাব করা, কোনো আসল chip থেকে নয়। বাকি সব angle-ও হিসাব করা।",
        ],
      },
    ],
    practice: [
      {
        name: "কোনটা gyro?",
        ask: "Robot এক second-এ 20° হেলে গেল, আর সেভাবেই থাকল। তিনটা রেখা একই IMU থেকে। কোনটা gyro নিজে যা বলে?",
        how: "এখনো কিছু যোগ করা হয়নি। ভাবো: হেলে থাকা, কিন্তু আর না ঘোরা।",
        options: ["A", "B", "C"],
        right: 1,
        replies: [
          "না। A কাঁপে আর 20°-তেই থাকে: এটা accelerometer-এর angle। Gyro শুধু ঘোরার সময় কিছু বলে।",
          "ঠিক। ঘোরার সময় একটা ঢিবি, তারপর প্রায় 0, যদিও robot এখনো হেলে আছে। A accelerometer-এর angle, কাঁপে কিন্তু থাকে। C gyro-র যোগফল: মসৃণ, কিন্তু ধীরে সরে যাচ্ছে।",
          "না। C মসৃণ, আর থামার পরেও ধীরে বাড়তে থাকে: এটা gyro-র যোগফল, drift সহ। Gyro নিজে বলে শুধু কত দ্রুত ঘুরছে।",
        ],
      },
      {
        name: "পাঁচ minute পরে",
        ask: "একটা robot-এর offset শুরুতেই সরানো হয়েছে। তবু গরম হয়ে তার gyro এখন 0.04°/s বেশি বলে। Robot স্থির। 5 minute পরে শুধু gyro দিয়ে সে কত ঘুরেছে ভাবে?",
        how: "Drift = offset × সময়। °/s-এর সাথে সময়ও second-এ।",
        unit: "°",
        replies: {
          right: "ঠিক। 5 minute = 300 s, আর 0.04°/s × 300 s = 12°। Yaw হলে এই 12° থেকেই যায়। Roll বা pitch হলে accelerometer angle-টাকে সত্যির কাছে ধরে রাখে।",
          minutes: "তুমি 5 দিয়ে গুণ করেছ। কিন্তু 0.04° প্রতি second-এ, minute-এ নয়। 5 minute-এ কত second?",
          rate: "এটা এক second-এর। প্রতি second-এ আরো ততটা জমে।",
          one: "এটা এক minute-এর। প্রশ্ন ছিল 5 minute।",
          wrong: "না। 5 minute = 300 s। প্রতি second-এ 0.04° জমে।",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "কোন share?",
        ask: "এই robot-এর loop চলে প্রতি 0.005 s-এ একবার। Gyro-র ওপর ভরসা চাও 0.5 s-এর মতো। কোন share নেবে?",
        how: "τ = dt ÷ (1 − share), ঘুরিয়ে লিখলে 1 − share = dt ÷ τ। তারপর ছবিতে দেখো, একটা ঠেলা লাগলে তোমার share কী করে।",
        options: ["0.98", "0.99", "0.995"],
        right: 1,
        replies: [
          "না। 0.005 ÷ 0.02 = 0.25 s। 0.98 ঠিক ছিল dt যখন 0.01 s। Loop দ্বিগুণ দ্রুত, তাই ভরসা আধা হয়ে গেছে।",
          "ঠিক। 0.005 ÷ 0.5 = 0.01, আর 1 − 0.01 = 0.99। অন্যের code থেকে 0.98 নিলে সব সময় দেখো তার dt কত ছিল।",
          "না। 0.005 ÷ 0.005 = 1 s, চাওয়ার দ্বিগুণ। ঠেলা কম লাগে, কিন্তু offset থেকে দ্বিগুণ ভুল থেকে যায়।",
        ],
      },
      {
        name: "উল্টো দিকে লাফ",
        ask: "একটা দুই চাকার robot-কে হাত দিয়ে 12° হেলানো হলো। Dotted রেখা সত্যি, কালোটা তার filter: আগে উল্টো দিকে লাফায়, তারপর ধীরে ঠিক জায়গায় আসে। কী ভুল?",
        how: "Filter-এ দ্রুত অংশ কার থেকে আসে, আর ধীর অংশ কার থেকে?",
        options: ["Share বেশি ছোট", "Gyro-র offset সরানো হয়নি", "Gyro উল্টো দিকে গোনে"],
        right: 2,
        replies: [
          "না। ছোট share-এ রেখা কাঁপত, কিন্তু উল্টো দিকে যেত না। কালো রেখার শুরুর লাফটা কার থেকে আসে?",
          "না। Offset-এ রেখা একটু সরে থাকত, স্থির থাকলেও। এখানে শুধু ঘোরার সময়েই উল্টো যায়।",
          "ঠিক। দ্রুত অংশ আসে gyro থেকে, আর সেটা উল্টো। Accelerometer পরে টেনে ঠিক করে। rate-এর সামনে একটা minus দিলেই সারে। Robot চালানোর আগে এটা হাতে দেখো: board হেলাও, accelerometer-এর angle আর gyro-র angle যেন একই দিকে যায়।",
        ],
      },
    ],
    build: [
      {
        step: "kit",
        name: "কী দিয়ে মাপবে",
        title: "একটা ঢাল মাপো, 3°-র মধ্যে",
        lines: [
          "দুটো বই দিয়ে একটা ঢাল বানাও, স্কেল দিয়ে তার angle হিসাব করো, তারপর দেখো একটা IMU কী বলে। কী দিয়ে মাপবে?",
          "[board:ESP32]: নিজের program, একটা MPU-6050, আর drift-ও দেখা যায়।",
          "[example:কোনোটা নেই]: এই page-এর একটা হিসাব করা chip-এর সংখ্যা নাও। সেগুলো কেউ মাপেনি।",
          "MPU-6050-এর board কেনার সময় দেখো pin-গুলো আগে থেকেই ঝালাই করা কি না। তাহলে ঝালাই লাগে না।",
        ],
      },
      {
        step: "ramp",
        name: "ঢাল",
        title: "ঢালটা বানাও, আর আগে বলো",
        lines: ["মোটা বইটা table-এ শোয়ানো, শক্ত মলাটেরটা তার গায়ে হেলান দেওয়া। যেখানে সে মোটা বইটা ছোঁয়, সেই জায়গাটা table থেকে কত উঁচু, আর table বরাবর নিচের কিনারা থেকে কত দূর? তোমার মাপ বসাও:"],
        sliders: { high: "উঁচু", far: "দূর" },
        formula: "atan2({high}, {far}) = {slope}°",
        after: ["এটাই তোমার আগাম কথা: chip-কেও এটাই বলতে হবে। লিখে রাখো। Table একটু হেলে থাকলেও সমস্যা নেই: chip আগে table-এর ওপর মাপে, আর সেটা বাদ যায়।"],
      },
      {
        step: "wire",
        name: "চারটা তার",
        title: "ESP32 দিয়ে: চারটা তার",
        lines: ["3V3 দেয় 3.3 V, GND মানে 0 V, আর SDA আর SCL হলো I2C-র দুই তার। বাকি চারটা pin খালি থাকে। তোমার board-এ ক্রম অন্য হতে পারে: নামগুলো পড়ো। ESP32 নেই? তাহলে “আগে শূন্য” screen-এ যাও।"],
        warning: "তার লাগানোর সময় USB cable খোলা থাকবে। VCC যাবে 3V3-তে, 5V বা VIN-এ নয়: board-এর নিজের pull-up SDA আর SCL-কে VCC-র volt-এ তোলে, আর ESP32-র pin 3.3 V-এর জন্য বানানো।",
        ticks: ["USB cable খুলে রাখো।", "GND থেকে GND।", "3V3 থেকে VCC।", "21 থেকে SDA।", "22 থেকে SCL।", "নামগুলো আরেকবার পড়ো, তারপর USB cable লাগাও।"],
        aside: ["SDA আর SCL-এর কি pull-up লাগে না?", `লাগে, কিন্তু MPU-6050-এর board-এ সাধারণত দুটো আগে থেকেই থাকে। সেগুলো কী করে, <a href="${BUS}?bn#learn-7">I2C-র screen-এ</a> আছে।`],
      },
      {
        step: "program",
        name: "Program",
        title: "ESP32-র program",
        lines: ["শুরুতে স্থির অবস্থায় সে লেখে tilt আর gyro তখন কত বলে। সেই tilt-ই তার শূন্য, সেটা সে বাদ দেয়। তারপর second-এ 100 বার যোগ করে আর মেলায়। ESP32 নেই? তাহলে এগিয়ে যাও।"],
        ticks: [
          `Arduino IDE বসাও, সে program-কে board-এ পাঠায়, আর <a href="${INSTALL}">তাতে ESP32 যোগ করো</a>।`,
          "নিচে “পুরো program” খোলো, copy করে সেখানে বসাও। SDA_PIN আর SCL_PIN কি তোমার board-এর সাথে মেলে?",
          "IDE-তে তোমার ESP32 আর তার port বেছে নাও। Sensor-টা সমান table-এ স্থির রেখে Upload চাপো।",
          "Serial Monitor খোলো, লেখা আসে সেখানে, আর 115200 বেছে নাও। “No answer” এলে দেখো SDA আর SCL অদলবদল হয়েছে কি না।",
          "Board-টা এমনভাবে হেলাও যেন Y তীর উঁচু হয়: tilt, gyro আর both, তিনটাই বাড়তে হবে।",
        ],
        after: ["tilt: শুধু accelerometer। gyro: যোগ করা। both: filter।"],
        aside: ["পুরো program", listing, `এই program একটা simulator-এ (Wokwi) চলেছে, নকল ESP32 আর নকল MPU-6050-এর সাথে। আসল board-এ এখনো কেউ চালায়নি।`],
      },
      {
        step: "zero",
        name: "শূন্য, তারপর ঢাল",
        title: "আগে শূন্য, তারপর ঢাল",
        lines: [
          "Accelerometer-এরও offset আছে, MPU-6050-এ 0.05 g পর্যন্ত। atan2(0.05, 1)-ই প্রায় 3°। তাই ঢালে যা বলে তা থেকে সমান table-এ যা বলে সেটা বাদ দাও। ছবিতে হিসাব করা chip-টা, 4 cm উঁচু আর 23 cm দূরের ঢালে।",
        ],
        ask: "ছবির chip-এর মতে ঢাল কত?",
        unit: "°",
        replies: {
          right: "ঠিক। 11.6 − 1.8 = 9.8°। স্কেল বলেছিল 9.9°, তাই মাত্র 0.1° তফাত।",
          whole: "এতে table-এর 1.8°-ও আছে। সমান জায়গাতেও chip যতটা বলেছিল, সেটা বাদ দাও।",
          added: "যোগ নয়, বাদ। Chip সমান জায়গাতেই 1.8° বেশি বলে।",
          wrong: "না। ঢালে যা বলে, তা থেকে table-এ যা বলে সেটা বাদ দাও।",
          empty: "একটা সংখ্যা লেখো।",
        },
        after: ["<span class=\"later\"><b>তোমার ESP32-তে</b> program শূন্যটা আগেই নিয়ে রেখেছে। Board-টা তোমার ঢালে রাখো, Y তীর ওপরের দিকে, আর tilt পড়ো। লক্ষ্য: স্কেলের সাথে তফাত 3° বা কম। বেশি হলে দেখো: board কি বইয়ের গায়ে সমান বসা, আর সোজা ওপরের দিকে? শুরুতে কি table-এ স্থির ছিল? মেপেছ কি ঠিক সেখানে, যেখানে বই দুটো ছোঁয়?</span>"],
        remember: "আগে শূন্য নাও, তারপর মাপো।",
        aside: ["এটাই কি calibration?", "এটা তার প্রথম অংশ, শূন্য। দ্বিতীয় অংশ মাপকাঠি: 1 g-কে সে ঠিক 1 g বলে কি না। দুটোই আসবে “Sensor calibration”-এর lesson-এ।"],
      },
      {
        step: "minute",
        name: "এক minute স্থির",
        title: "এক minute স্থির: gyro কোথায় যায়?",
        lines: [
          "Sensor table-এ, কেউ ছোঁয় না। হিসাব করা chip-টার gyro বলে 0.35°/s।",
        ],
        ask: "এক minute যোগ করলে ছবির chip কত ঘুরেছে ভাববে?",
        unit: "°",
        replies: {
          right: "ঠিক। 0.35°/s × 60 s = 21°, একটুও না নড়ে।",
          second: "এটা এক second-এর। Minute-এ 60টা।",
          none: "সত্যিই সে নড়েনি। কিন্তু gyro প্রতি second-এ 0.35° বেশি বলে, আর সেটা জমে।",
          wrong: "না। প্রতি second-এ 0.35°, 60 second ধরে।",
          empty: "একটা সংখ্যা লেখো।",
        },
        after: [
          `<span class="later">এবার [raw:যেমন আছে] বা [taken:offset ছাড়া]।</span>`,
          "<span class=\"later\"><b>তোমার ESP32 দিয়ে:</b> “Gyro at rest” হলো তার নিজের °/s। Minute-এর হিসাব আগে লিখে রাখো, তারপর 60 s-এ gyro পড়ো। না মিললে ভাবো: কেউ ছুঁয়েছে, নাকি chip গরম হয়েছে? Board reset করে দুটোই নতুন করে নাও। এবার program-এর ওপরের দিকে <code>TAKE_AWAY = true</code> করে upload করো, তাতে offset বাদ যায়: এবার অনেক কম সরে। শেষে board-টা table-এর ওপর দ্রুত একটু ঠেলো: tilt লাফায়, both অনেক কম।</span>",
        ],
        remember: "আগে বলা, তারপর মাপা: drift = স্থির অবস্থার °/s × সময়।",
        sources: [
          `Register আর মাপকাঠি: <a href="${REGISTERS}">MPU-6050-এর register map</a>। 0.05 g আর ±20°/s: <a href="${MPU_SHEET}">তার data sheet</a>, 6.1 আর 6.2, x আর y-এর জন্য।`,
          "ছবির chip হিসাব করা: 0.031 g আর 0.35°/s ভুল ধরে নেওয়া। Drift-এর রেখাও হিসাব করা।",
          "এই Build এখনো কেউ হাতে করেনি: phone দিয়েও নয়, আসল ESP32 দিয়েও নয়। 3° তাই একটা লক্ষ্য, পরীক্ষা করা ফল নয়।",
        ],
      },
    ],
  },
  en: {
    title: "IMU: angle, drift and noise",
    names: {
      time: "time, s", seconds: "time, s (shown 10 times as fast)", minutes: "time, minutes", angle: "leans by, °", believed: "the program believes it turned, °", rate: "the gyro says, °/s", added: "added up, °",
      pushed: "a push from below", accelerometer: "accelerometer: how hard it is pushed", gyro: "gyro: how fast it turns", lie: "on a table: the table pushes up", lift: "a lift speeds up: it pushes harder", drop: "it falls: nobody pushes",
      along: "along", up: "up", believes: "it believes (dashed):", thinks: "the program believes", towards: "the push comes towards us", wire: "wire", atTable: "On the table: {zero} degrees", atRest: "Gyro at rest: {rate} degrees per second", warmth: "what is left of the offset, added up, °", noise: "the noise alone, added up, °", seen: "accelerometer", both: "both joined", truth: "the truth", pushing: "time since the push began, s",
      axis: "direction", pushes: "push", three: ["ahead, x", "to the left, y", "up, z"], north: "north", lines: ["angle of the accelerometer", "the gyro itself", "the gyro, added up"], loop: "loop: once every 0.005 s", wish: "wanted trust: about",
      chip: "the chip says", ruler: "the ruler says", flat: "on the level table",
    },
    kit: { books: ["Books, 2 or more", "one with a hard cover"], ruler: ["A ruler", "with cm"], brain: ["ESP32 board", "a small computer"], sensor: ["MPU-6050 board", "pins soldered on"], wires: ["Wires, four", "a socket at both ends"], cable: ["USB cable", "one that carries data"], page: ["This page", "a computed example"] },
    learn: [
      {
        name: "Is it falling?",
        title: "How does a robot notice that it leans?",
        lines: [
          "This robot stands on two wheels. Before it falls, its program has to know: how far do I lean? A small chip in its chest, 4 × 4 mm, feels two things:",
          "[push:How hard it is pushed], and from which side. This part is called the <b>accelerometer</b>.",
          "[turn:How fast it turns]. This part is called the <b>gyro</b>. It says °/s: by how many degrees it would turn in one second, if it went on like that.",
          "Both together in one chip are an <b>IMU</b>. There is one in your phone too. Neither says “I lean by 10°”. This lesson makes that of the two.",
        ],
        remember: "An IMU feels two things: how hard it is pushed, and how fast it turns.",
        aside: ["What does IMU stand for?", "Inertial measurement unit. Inertial means: without looking at anything outside, only from its own movement. Gyro is short for gyroscope."],
      },
      {
        name: "A weight on springs",
        title: "What does an accelerometer really feel?",
        lines: ["Think of a box with a weight in it, between two springs. When somebody pushes the box, the weight stays behind a little. How far it lags is the reading. (In the real chip the weight is a speck of silicon, too small to see.) The box lies on a table now, quite still."],
        ask: "What does it say?",
        options: ["Nothing, it is still", "A push upwards", "A push downwards"],
        right: 1,
        replies: [
          "No. The box is still, but the table pushes it up, or it would fall. So the box is held up, and the weight lags behind onto the lower spring: the reading is a push upwards.",
          "Right. The table pushes it up, or it would fall. So the box is held up, the weight lags behind onto the lower spring, and the reading is a push upwards.",
          "No, the other way. The earth pulls box and weight alike, and the springs feel nothing of that. They only feel the push of the table, and that goes up.",
        ],
        after: [
          `<span class="later">The earth pulls box and weight alike, so the springs do not feel that. They feel the push of the table. Let go, and all of it <a href="${MOTION}?en#learn-6">falls</a>, faster by 9.8 m/s in each second: 9.8 m/s². The push that just prevents this gets the same number, and is called <b>1 g</b>. Now [lie:on the table], [lift:in a lift speeding up], [drop:falling]: nobody pushes, 0.</span>`,
        ],
        remember: "An accelerometer feels who pushes it. At rest that is 1 g upwards, in a fall 0.",
      },
      {
        name: "An angle from two numbers",
        title: "From two numbers to how far it leans",
        lines: [`The board leans, but the push, the brown arrow, still goes straight up. The chip has a weight on springs for each direction, and each feels only its own part of the push, its <a href="${ANGLE}?en#learn-2">shadow</a>, in m/s²: <b>along</b> the board, and <b>up</b> from it. Tilt it:`],
        sliders: { lean: "It leans" },
        formula: "atan2({along}, {high}) = {angle}°",
        after: [`You know <a href="${ANGLE}?en#learn-9">atan2</a>. Mind the order: along comes first, up second. On the level along is 0, and so is the angle.`],
        remember: "At rest: angle = atan2(along, up).",
        aside: ["Is along alone not enough?", "It would do with the sine, but badly. From 80° to 90° along only goes from 9.65 to 9.8, so a little trembling makes the angle jump a lot. And at 100° it is 9.65 again: 80° or 100°, nobody can tell. up can."],
      },
      {
        name: "Any push",
        title: "What happens when the robot speeds up?",
        lines: ["The floor is level, the robot does not lean. It speeds up by 2 m/s²: its wheels push the floor back, and so the floor pushes it ahead. And up, as always. The chip feels both as one push."],
        ask: "What does its accelerometer make of that?",
        options: ["level, 0°", "leans, nose up", "leans, nose down"],
        right: 1,
        replies: [
          "No. It feels the push ahead too, and cannot tell it apart. atan2(2, 9.8) = 11.5°: nose up.",
          "Right. atan2(2, 9.8) = 11.5°. At rest on a slope, nose up, it would feel the same two numbers.",
          "No, the other way. At rest on a slope, nose up, a part of the push goes ahead too. atan2(2, 9.8) = 11.5°.",
        ],
        sliders: { speeds: "It speeds up" },
        after: [`<span class="later">Motors push too. [shake:Let the motors shake]: 0.1 g to and fro, with 1 g up, is atan2(0.1, 1): about 6° to each side.</span>`],
        remember: "An accelerometer cannot tell the push that holds it up from any other. It is right at rest, not on the move.",
      },
      {
        name: "The gyro",
        title: "The gyro: add up how fast it turns",
        lines: [
          `The gyro does not care about pushes, only about turning. Its number, the <b>rate</b> in °/s, leaves 0 only while the board turns. The angle comes from <a href="${ADDING}?en#learn-3">adding up</a>: rate × dt, in each small step of time, such as 0.01 s.`,
          "Tilt it [calm:slowly], and the line is low and wide. Tilt it [quick:quickly], and it is high and narrow. What lies below it is the same both times: 20°.",
        ],
        formula: "angle = angle + rate × dt",
        after: ["The lower line is smooth and comes at once. Shaking and shoves hardly touch it. But it only knows how much has changed. Where it began, somebody has to tell it."],
        remember: "The gyro is quick and smooth: added up, its rate says how far it has turned.",
      },
      {
        name: "Drift",
        title: "The board is still. The gyro says 1°/s.",
        lines: [
          `No chip is made perfectly. Even quite still, a gyro says a little too much or too little, always the same way: an <a href="${MEAN}?en#learn-9">offset</a>. Say it is 1°/s, and the program goes on adding up.`,
        ],
        ask: "What does the program believe after a minute?",
        options: ["About 0°, it evens out", "It has turned by 1°", "It has turned by 60°"],
        right: 2,
        replies: [
          "No. It would even out if it were too much now and too little then. An offset always goes the same way, so it piles up: 1°/s × 60 s = 60°.",
          "No, it is 1° in each second. In 60 seconds that is 60°, and the board has not moved at all.",
          "Right. 1°/s × 60 s = 60°, and the board has not moved at all. This is drift.",
        ],
        after: [`<span class="later">Two IMUs that one can buy, and their offset by the data sheet: [lsm:LSM6DSOX], a newer one, ±1°/s is usual. [mpu:MPU-6050], old and cheap, ±20°/s: more than three whole turns in a minute.</span>`],
        remember: "Even a small offset piles up. That is <b>drift</b> = offset × time.",
      },
      {
        name: "Take the offset away",
        title: "Without the offset: what is left?",
        lines: [
          "Keep the robot still for two seconds at the start. The mean of what the gyro says is its offset: take it away from all later readings, and most of the drift is gone.",
          "Not all: when the chip gets warm, the offset moves. In an LSM6DSOX by 0.01°/s for each °C.",
        ],
        sliders: { warm: "Warmer by" },
        formula: "{degrees} °C × 0.01°/s × 60 s = {minute}° in a minute",
        after: [`Below, only the trembling of the gyro, its <b>noise</b>, in five tries. As in <a href="${MEAN}?en#learn-7">the mean of many readings</a>, most of it evens out. The dashed lines show how far it usually gets: 0.02° in a minute, and in four times the time only twice as far.`],
        remember: "An offset adds up evenly, noise far more slowly. So the gyro's true enemy is the offset.",
      },
      {
        name: "Both together",
        title: "Join the two",
        lines: [
          "Motors shake this accelerometer, and this gyro has an offset of 1°/s. Take a large <b>share</b> from the gyro, nearly 1, and the small rest from the accelerometer:",
          `<code>angle = share × (angle + rate × dt)</code> <code>+ (1 − share) × tilt</code>`,
          "tilt is the angle of the accelerometer. Lay the black line on the truth:",
        ],
        sliders: { share: "share" },
        formula: "usually {miss}° wrong",
        remember: "Near 0.98 the black line is closest to the truth. This is a <b>complementary filter</b>: each makes up for what the other lacks.",
        aside: ["One step by hand", "The angle was 5°, the gyro says 20°/s, dt is 0.01 s, the accelerometer says 8°. By the gyro it is 5 + 20 × 0.01 = 5.2° now. With a share of 0.98: 0.98 × 5.2 + 0.02 × 8 = 5.26°."],
      },
      {
        name: "What 0.98 means",
        title: "And what does 0.98 mean?",
        lines: [
          `In each step the filter goes 0.02 of the way to the accelerometer. So it <a href="${REST}?en#learn-8">comes to rest slowly</a> there, with a τ of 0.01 s ÷ 0.02 = 0.5 s. For about so long it follows the gyro, then the accelerometer.`,
          "Here a level robot speeds up. One τ later the filter has gone 63% of the way to the false 11.5°. Now slow the loop down:",
        ],
        sliders: { ms: "dt" },
        formula: "τ = dt ÷ (1 − 0.98) = {tau} s",
        after: ["The code still says 0.98, but τ changes. An offset of 1°/s stops at about 1°/s × τ = {held}°: there each step pulls back what the gyro adds."],
        remember: "When dt changes, 0.98 means something else: τ = dt ÷ (1 − share).",
      },
      {
        name: "What stays wrong",
        title: "Is there a share that is always right?",
        lines: ["As before, but every 5 seconds the robot also speeds up by 2 m/s² for half a second. Look for the best share:"],
        sliders: { share: "share" },
        sum: [["Usually", "{miss}° wrong"], ["At worst", "{worst}° wrong"]],
        after: [
          "A small share lets each shove through, a large one leaves more of the offset. What is best depends on the robot. Even 0.98 is 8° off at worst.",
          "So good robots also reckon with how fast they speed up. And a <b>Kalman filter</b> works out in each step whom to believe how much: that is in step 10 of the course.",
        ],
        remember: "The filter makes mistakes smaller, not zero.",
      },
      {
        name: "Roll, pitch, yaw",
        title: "Three ways to turn",
        lines: [
          "A robot can turn in three ways: [roll:Roll], over to one side. [pitch:Pitch], nose up or down. [yaw:Yaw], to the left or right, as in a bend.",
          "Watch the table: roll and pitch change its numbers. Yaw does not: the push comes from below, and the robot turns round it. So nothing pulls its drift back, in a ready-made chip either.",
          "A [compass:compass] chip could: it finds north by the earth's magnetic field, 22 to 67 microtesla (µT). But 5 A in a wire 2 cm away make a field of 50 µT. So beside a motor it points wrong.",
        ],
        remember: "The accelerometer pulls back roll and pitch. Yaw takes wheels, a camera or a compass far from motors.",
        aside: ["Can one not buy a chip that does it all?", `A BNO085 has the filter inside and gives you the angle. That saves you code, but the trouble with yaw stays: without its compass it drifts by 0.5° a minute, and with it it is usually about 5° wrong, more in a disturbed field. <a href="${WIKI_READY}">Its page in the wiki</a>.`],
        sources: [
          `LSM6DSOX: ±1°/s, 0.01°/s for each °C, noise 0.0038°/s for each √Hz: <a href="${ST}">data sheet of ST</a>, table 2, typical values.`,
          `MPU-6050: ±20°/s, noise 0.005°/s for each √Hz, 4 mm × 4 mm, +1 g when it lies flat: <a href="${MPU_SHEET}">InvenSense, PS-MPU-6000A</a>.`,
          `BNO085, 0.5° and 5°: <a href="${CEVA}">data sheet of CEVA</a>, 6.7. Its table comes from a simulation. The earth's field: <a href="${BGS}">British Geological Survey</a>.`,
          "Assumed: how the robot sways, the 2 m/s², the shaking of 0.1 g, the 5 A and 2 cm, and in the picture 38 µT for the level part of the field. All signals are computed, none is from a real chip. All other angles are computed too.",
        ],
      },
    ],
    practice: [
      {
        name: "Which is the gyro?",
        ask: "A robot tips by 20° within a second, and stays like that. The three lines are from the same IMU. Which one is what the gyro itself says?",
        how: "Nothing is added up yet. Think: it leans, but turns no more.",
        options: ["A", "B", "C"],
        right: 1,
        replies: [
          "No. A trembles and stays at 20°: that is the angle of the accelerometer. A gyro only says something while it turns.",
          "Right. A hump while it turns, then nearly 0, although the robot still leans. A is the angle of the accelerometer, it trembles but stays. C is the gyro added up: smooth, but slowly creeping away.",
          "No. C is smooth, and goes on rising slowly after the robot has stopped: that is the gyro added up, with its drift. The gyro itself only says how fast it turns.",
        ],
      },
      {
        name: "Five minutes later",
        ask: "The offset of a robot was taken away at the start. Yet its gyro has got warm and says 0.04°/s too much now. The robot stands still. By the gyro alone, how far does it believe to have turned after 5 minutes?",
        how: "Drift = offset × time. With °/s the time is in seconds too.",
        unit: "°",
        replies: {
          right: "Right. 5 minutes are 300 s, and 0.04°/s × 300 s = 12°. In yaw these 12° stay. In roll or pitch the accelerometer holds the angle near the truth.",
          minutes: "You have multiplied by 5. But it is 0.04° in each second, not in each minute. How many seconds are 5 minutes?",
          rate: "That is for one second. As much is added in every second.",
          one: "That is for one minute. The question was 5 minutes.",
          wrong: "No. 5 minutes are 300 s. In each second 0.04° is added.",
          empty: "Write a number.",
        },
      },
      {
        name: "Which share?",
        ask: "The loop of this robot runs once every 0.005 s. You want it to trust the gyro for about 0.5 s. Which share do you take?",
        how: "τ = dt ÷ (1 − share), turned round: 1 − share = dt ÷ τ. The picture then shows what your share makes of a push.",
        options: ["0.98", "0.99", "0.995"],
        right: 1,
        replies: [
          "No. 0.005 ÷ 0.02 = 0.25 s. 0.98 was right for a dt of 0.01 s. This loop is twice as fast, so the trust lasts half as long.",
          "Right. 0.005 ÷ 0.5 = 0.01, and 1 − 0.01 = 0.99. When you take 0.98 from somebody's code, always look what dt they had.",
          "No. 0.005 ÷ 0.005 = 1 s, twice what you want. Pushes disturb it less, but twice as much is left of an offset.",
        ],
      },
      {
        name: "A jump the wrong way",
        ask: "Somebody tips a robot on two wheels by 12° with their hand. The dotted line is the truth, the black one its filter: first it jumps the wrong way, then it slowly comes right. What is wrong?",
        how: "Where does the quick part of the filter come from, and where the slow part?",
        options: ["The share is too small", "The gyro's offset was not taken away", "The gyro counts the wrong way round"],
        right: 2,
        replies: [
          "No. With a small share the line would tremble, but it would not go the wrong way. Where does the jump at the start come from?",
          "No. With an offset the line would be a little off, at rest too. Here it goes wrong only while the robot turns.",
          "Right. The quick part comes from the gyro, and it has the wrong sign. Later the accelerometer pulls it right. One minus in front of rate cures it. Try this by hand before the robot drives: tilt the board, and the angle of the accelerometer and that of the gyro must go the same way.",
        ],
      },
    ],
    build: [
      {
        step: "kit",
        name: "What you measure with",
        title: "Measure a slope to within 3°",
        lines: [
          "Make a ramp of two books, work out its angle with a ruler, and see what an IMU says. What will you measure with?",
          "[board:ESP32]: your own program and an MPU-6050, and you can see drift too.",
          "[example:None of these]: take the numbers of a chip that this page computes. Nobody has measured them.",
          "When you buy an MPU-6050 board, look for one whose pins are soldered on already. Then you need no soldering.",
        ],
      },
      {
        step: "ramp",
        name: "The ramp",
        title: "Build the ramp, and say it beforehand",
        lines: ["A thick book lies on the table, one with a hard cover leans on it. Look where it touches the thick book: how high is that above the table, and how far along the table from the lower edge? Set your numbers:"],
        sliders: { high: "How high", far: "How far" },
        formula: "atan2({high}, {far}) = {slope}°",
        after: ["This is what you foretell for the chip. Write it down. If the table leans a little, that does no harm: the chip measures on the table first, and that is taken away."],
      },
      {
        step: "wire",
        name: "Four wires",
        title: "With an ESP32: four wires",
        lines: ["3V3 gives 3.3 V, GND is 0 V, and SDA and SCL are the two wires of I2C. The other four pins stay free. On your board they may stand in another order: read their names. No ESP32? Then go on to “First the zero”."],
        warning: "Keep the USB cable out while you put on the wires. VCC goes to 3V3, not to 5V or VIN: the board's own pull-ups lift SDA and SCL to the volts of VCC, and the pins of an ESP32 are made for 3.3 V.",
        ticks: ["Pull out the USB cable.", "GND to GND.", "3V3 to VCC.", "21 to SDA.", "22 to SCL.", "Read the names once more, then put in the USB cable."],
        aside: ["Do SDA and SCL need pull-ups?", `Yes, but a board with an MPU-6050 usually has two of its own. What they are for is on <a href="${BUS}?en#learn-7">the screen on I2C</a>.`],
      },
      {
        step: "program",
        name: "The program",
        title: "The program for the ESP32",
        lines: ["At rest at the start, it writes what tilt and gyro say. It takes that tilt away as its zero, then adds up and joins. No ESP32? Then go on."],
        ticks: [
          `Install the Arduino IDE, which puts programs on boards, and <a href="${INSTALL}">add the ESP32 to it</a>.`,
          "Open “The whole program” below, copy it and paste it in. Do SDA_PIN and SCL_PIN fit your board?",
          "Choose your ESP32 and its port. Lay the sensor on the level table, leave it still, and press Upload.",
          "Open the Serial Monitor, where it writes, at 115200. “No answer”? Are SDA and SCL swapped?",
          "Tilt the Y arrow up: tilt, gyro and both must all grow.",
        ],
        after: ["tilt is the accelerometer alone, gyro is added up, both is the filter."],
        aside: ["The whole program", listing, `This program has run in a simulator (Wokwi), with a make-believe ESP32 and MPU-6050. Nobody has run it on a real board yet.`],
      },
      {
        step: "zero",
        name: "Zero, then the ramp",
        title: "First the zero, then the ramp",
        lines: [
          "An accelerometer has an offset too, up to 0.05 g in an MPU-6050. atan2(0.05, 1) is nearly 3° already. So take what it says on the level table away from what it says on the ramp. In the picture is the computed chip, on a ramp 4 cm high and 23 cm along.",
        ],
        ask: "How steep is the ramp for the chip in the picture?",
        unit: "°",
        replies: {
          right: "Right. 11.6 − 1.8 = 9.8°. The ruler said 9.9°, so they are only 0.1° apart.",
          whole: "This still holds the 1.8° of the table. Take away what the chip said on the level.",
          added: "Not added, taken away. Even on the level the chip says 1.8° too much.",
          wrong: "No. Take what it says on the table away from what it says on the ramp.",
          empty: "Write a number.",
        },
        after: ["<span class=\"later\"><b>On your ESP32</b> the program has taken the zero already. Lay the board on your ramp, its Y arrow uphill, and read tilt. Aim for 3° or less from your ruler. If it is more: does the board lie flat on the book and straight uphill? Did it lie still on the table at the start? Did you measure where the two books touch?</span>"],
        remember: "First take the zero, then measure.",
        aside: ["Is this calibration?", "It is the first part of it, the zero. The second is the scale: whether it says exactly 1 g for 1 g. Both come in the lesson “Sensor calibration”."],
      },
      {
        step: "minute",
        name: "A minute at rest",
        title: "A minute at rest: where does the gyro go?",
        lines: [
          "The sensor lies on the table, and nobody touches it. The gyro of the computed chip says 0.35°/s.",
        ],
        ask: "Added up for a minute, how far does the chip in the picture believe to have turned?",
        unit: "°",
        replies: {
          right: "Right. 0.35°/s × 60 s = 21°, without moving at all.",
          second: "That is for one second. A minute has 60 of them.",
          none: "It has not moved, that is true. But the gyro says 0.35° too much in each second, and that piles up.",
          wrong: "No. 0.35° in each second, for 60 seconds.",
          empty: "Write a number.",
        },
        after: [
          `<span class="later">Now [raw:as it is] or [taken:without the offset].</span>`,
          "<span class=\"later\"><b>With your ESP32:</b> “Gyro at rest” is its own °/s. Foretell the minute, then read gyro at 60 s. If they differ: did somebody touch it, or has the chip got warmer? Reset the board and take both anew. Then write <code>TAKE_AWAY = true</code> near the top of the program, which takes the offset away, and upload: now it creeps far less. In the end push the board quickly along the table, by a hand's length: tilt jumps, both far less.</span>",
        ],
        remember: "First foretell, then measure: drift = °/s at rest × time.",
        sources: [
          `Registers and scales: <a href="${REGISTERS}">register map of the MPU-6050</a>. 0.05 g and ±20°/s: <a href="${MPU_SHEET}">its data sheet</a>, 6.1 and 6.2, for x and y.`,
          "The chip in the picture is computed: that it is wrong by 0.031 g and 0.35°/s is assumed. The line of its drift is computed too.",
          "Nobody has done this Build by hand yet, neither with a phone nor with a real ESP32. So the 3° are an aim, not a tested result.",
        ],
      },
    ],
  },
});
