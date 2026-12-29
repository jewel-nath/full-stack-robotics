// Every word of this lesson, in both languages. The two say the same: whoever changes one changes the other.
//
//   [flat:Both lines stay low]   a word that can be pressed: it changes the picture
//   {rise}                       a number that the picture gives back
//
// `right` names the reply that is right. `aside` is folded: a question that some will ask, and its answer.

const LEVEL = "../logic-level/";
const FILTER = "../filter/";
const SCOPE = "../oscilloscope/";
const GROUND = "../ground/";
const PARALLEL = "../series-and-parallel/";
const I2C = "https://www.pololu.com/file/0J435/UM10204.pdf";
const PULLS = "https://www.ti.com/lit/an/slva689/slva689.pdf";
const MOTION = "https://cdn.sparkfun.com/datasheets/Components/General%20IC/PS-MPU-6000A.pdf";
const BRAIN = "https://documentation.espressif.com/esp32-s3_datasheet_en.pdf";
const UNO = "https://ww1.microchip.com/downloads/en/DeviceDoc/ATmega48A-PA-88A-PA-168A-PA-328-P-DS-DS40002061B.pdf";
const SERIAL = "https://learn.sparkfun.com/tutorials/serial-communication/all";
const TWO_WIRES = "https://learn.sparkfun.com/tutorials/i2c/all";
const SELECT = "https://learn.sparkfun.com/tutorials/serial-peripheral-interface-spi/all";
const FAST = "https://robotics-wiki.jewelnath.dev/wiki/concepts/how-fast-a-bus-is.html";

export const WORDS = {
  bn: {
    title: "UART, I2C, SPI",
    names: {
      brain: "Brain", laptop: "Laptop", radio: "Radio", sensor: "Sensor", wire: "তারের volt", start: "start", stop: "stop", micro: "সময়, µs", oneBit: "এক bit: {v} µs", oneByte: "পুরো byte: {v} µs", quick: "একই C, 12 গুণ তাড়াতাড়ি", sent: "পাঠানো হচ্ছে A, {v} baud-এ",
      readerSees: "যে পড়ে, সে যা লেখে:", letter: "অক্ষর {v}", noLetter: "কোনো অক্ষর না", stopThere: "stop bit ঠিক জায়গায়", stopGone: "stop-এর জায়গায় 0: কিছু একটা ভুল", hears: ["বলে A, শোনে B", "বলে B, শোনে A"], hearsNot: "শোনে ?", bothSpeak: "দুজনেই একই তারে বলে", understood: "দুজনেই শোনে, দুজনেই বলে", noGround: "0 কোনটা, কেউ জানে না", bytes: "{v} byte",
      ninth: "9", begins: "start: SCL উঁচু, SDA নামে", ends: "stop: SCL উঁচু, SDA ওঠে", reads: "SCL উঁচু: সবাই পড়ে", changes: "SCL নিচু: SDA বদলাতে পারে", write: "write", here: "ACK: আছি!", nobody: "কেউ সাড়া দেয়নি", clockVolts: "SCL-এর volt, V", oneFrom: "এর ওপরে 1", zeroTo: "এর নিচে 0", allowed: "চলে {v} µs পর্যন্ত", takes: "নিচের দাগ থেকে ওপরের দাগ: {v} µs", tooSlow: "বেশি ধীর", inTime: "সময়ের মধ্যে ওঠে",
      parts: ["Motion", "SD card", "Display"], rows: [["তার, ground ছাড়া", "2", "2", "3, আর part প্রতি 1"], ["কয়টা part", "শুধু 2", "অনেক: address", "অনেক: select"], ["Clock", "নেই", "SCL", "SCK"], ["কোন bit আগে", "সবচেয়ে ছোট", "সবচেয়ে বড়", "সবচেয়ে বড়"], ["কত দূর", "কয়েক m", "2 থেকে 3 m", "1 m-এর কম"]], race: "100 byte, 300 গুণ ধীরে দেখানো",
      analyzer: "logic analyzer-এ", nothing: "start নেই", noAck: "ACK নেই", selects: "CS, part প্রতি একটা", finds: { well: "সব ঠিক", rubbish: "1 ÷ 0.000104 s = 9600 baud", flat: "কেউ 1 বানায় না", missed: "এই address-এ কেউ নেই", swapped: "তার দুটো উল্টো" },
      sides: ["বাঁ: brain", "ডান: sensor", "তোমার আঙুল"], shines: "জ্বলে: 1", dark: "নেভানো: 0", sentSlowly: "C, প্রতি bit দুই টোকা", readerWrites: "যে প্রতি টোকায় দেখে, সে লেখে:",
    },
    kit: { board: ["Breadboard", "আগের circuit-টা"], battery: ["Battery, 6 V", "holder-এ চারটা AA"], keys: ["2টা button", "6 × 6 mm"], led: ["LED", "1 হলে জ্বলে"], ohms: ["330 Ω", "LED-র জন্য"], wires: ["8টা তার", "যেকোনো রঙ"], fet: ["MOSFET", "এটা শোনে"], paper: ["কাগজ, pencil", "প্রতি টোকায় এক ঘর"], pull: ["10 kΩ", "1 বানায়"] },
    learn: [
      {
        name: "এক তারে একটা অক্ষর",
        title: "একটা অক্ষর তার দিয়ে যায় কীভাবে?",
        lines: [
          "Robot-এর brain-এর অনেক কথা: sensor তাকে বলে robot কতটা কাত, আর সে laptop-এ লেখে কী হচ্ছে। সব যায় সরু তার দিয়ে। অথচ একটা তার জানে শুধু উঁচু আর নিচু, 1 আর 0। এমন একটা 1 বা 0 হলো এক <b>bit</b>।",
          "আট bit মিলে এক <b>byte</b>। প্রথম জায়গার দাম 1, তারপর প্রতিটার দাম আগেরটার দ্বিগুণ: 1, 2, 4, এভাবে 128 পর্যন্ত। যেখানে 1 আছে সেই দামগুলো যোগ করো, পাবে 0 থেকে 255-এর একটা সংখ্যা।",
          "অক্ষরেরও সংখ্যা আছে, সবার জন্য একই তালিকা, নাম <b>ASCII</b>: A হলো 65, B 66, এভাবে পরপর। একটা পাঠাও: [a:A], [b:B], [r:R]। দুই মাথার ধূসর ঘর দুটো পরের screen-এর।",
          "এই lesson-এর পরে তুমি এমন রেখা চোখে পড়বে, দুটো part ঠিকমতো জুড়বে, আর চুপ করে থাকা sensor-এর দোষ খুঁজে পাবে।",
        ],
        remember: "একটা byte তার দিয়ে যায় এক bit-এর পরে আরেক bit, আর প্রতিটা জায়গার দাম আগেরটার দ্বিগুণ।",
      },
      {
        name: "কোথায় শুরু?",
        title: "অক্ষরটা কোথায় শুরু?",
        lines: [
          "কেউ কিছু না বললে তারটা 1-এ বিশ্রাম নেয়। তাহলে যে শোনে, সে শুরুটা টের পায় কীভাবে? সবার আগে যায় একটা 0: <b>start bit</b>। তারপর আট bit, সবচেয়ে ছোটটা আগে, শেষে একটা 1: <b>stop bit</b>।",
          "[ones:255 পাঠাও], মানে আটটাই 1। Start bit না থাকলে এখানে কিছুই দেখা যেত না।",
          "[zeros:0 পাঠাও], মানে আটটাই 0। Stop bit তারটাকে আবার ওপরে তোলে। নইলে পরের start bit নামার জায়গা পেত না।",
          "[c:C পাঠাও], আর নিজে যোগ করো: 1 + 2 + 64 = 67।",
          "এভাবে কথা বলার নাম <b>UART</b>। Program-এ প্রায়ই লেখা থাকে serial।",
        ],
        remember: "1-এ বিশ্রাম, start 0, আট bit সবচেয়ে ছোটটা থেকে, stop 1: এক byte-এ দশ bit।",
      },
      {
        name: "এক bit কত লম্বা?",
        title: "এক bit কত লম্বা?",
        lines: [
          "Start-এর পরে C দুই bit ধরে উঁচু। দুই, একটা নয়, সেটা বোঝা যায় শুধু এক bit-এর সময় জানলে। আর কোনো তার সেটা বলে দেয় না।",
          "তাই দুই program-এ আগে থেকে একই সংখ্যা লেখা থাকে, যেমন <code>Serial.begin(9600)</code>। এক second-এ এত bit: এর নাম <b>baud</b>।",
          "বেছে নাও: [slow96:9600], [slow192:19200], [quick115:115200]। 1 µs = 0.000001 s।",
        ],
        sum: [["1 s ÷ {baud} = {bit} µs", "এক bit"], ["10 × {bit} µs = {whole} µs", "এক byte, start আর stop সহ"]],
        after: ["যে পড়ে, তার ঘড়ি শুরু হয় start bit-এর নামার সময়। তারপর সে তাকায় প্রতিটা bit-এর ঠিক মাঝখানে: হলুদ দাগগুলো। কিনারা থেকে ওটাই সবচেয়ে দূরে।"],
        remember: "এক bit কত লম্বা, কোনো তার সেটা বলে না। তাই দুই মাথায় একই baud লাগে, আর প্রতি byte-এ দশ bit।",
      },
      {
        name: "ভুল baud",
        title: "যে পড়ে, তার baud যদি অন্য হয়?",
        lines: ["Brain A পাঠায় 9600 baud-এ, কিন্তু যে পড়ে তার program-এ 19200। সে দশবার তাকায়, হলুদ দাগে: start, আট bit, stop। উত্তর দিয়ে তার baud ঘোরাও:"],
        sliders: { reader: "তার baud" },
        ask: "সে কী লিখবে?",
        options: ["A, শুধু তাড়াতাড়ি", "অন্য একটা সংখ্যা", "কিছুই না"],
        right: 1,
        replies: [
          "না, bit আসে আগের গতিতেই। সে প্রতিটা bit দুবার দেখে: start-টা আরেকবার, তারপর 1 1, তারপর শুধু 0। 2 + 4 = 6, A না।",
          "ঠিক। সে প্রতিটা bit দুবার দেখে: start-টা আরেকবার, তারপর 1 1, তারপর শুধু 0। 2 + 4 = 6, A না।",
          "না, তার নামলেই সে গোনা শুরু করে। প্রতিটা bit সে দুবার দেখে: start-টা আরেকবার, তারপর 1 1, তারপর শুধু 0। 2 + 4 = 6, A না।",
        ],
        remember: "Screen-এ আবোলতাবোল মানে প্রায়ই ভুল baud। দুটো baud-এর তফাত 5% বা তার কম হলে অক্ষরটা তবু পৌঁছায়।",
        aside: ["কতটা নিখুঁত হতে হয়?", `প্রতি bit-এ সে একটু করে সরে যায়, আর সরাটা জমতে থাকে। 9.5 bit পরে, stop bit-এর মাঝখানে, আধা bit-এর বেশি সরা চলবে না: 0.5 ÷ 9.5 = 0.053, মানে প্রায় 5%। পরের start bit-এ ঘড়ি আবার শূন্য থেকে শুরু। আর একটু ভুল দুই দিকেই থাকে, আর সেটা যোগ হয়। তাই একটা chip-এর maker বলে, প্রতি দিকে 2%-এর মধ্যে থাকো।`],
      },
      {
        name: "কোন pin কোনটায়?",
        title: "কোন pin যাবে কোন pin-এ?",
        lines: [
          `UART-এ লাগে তিনটা তার। একটা জোড়ে দুই <b>ground</b>। [off:খুলে দেখো]: এবার কেউ জানে না 0 কোনটা, কারণ <a href="${GROUND}?bn">volt মাপা হয় সবসময় কিছু একটা থেকে</a>। আর 5 V আর 3.3 V মেলানোর আগে দেখো <a href="${LEVEL}?bn#learn-2">level মেলে কি না</a>।`,
          "বাকি দুটো তার যায় দুই দিকের দুটো pin-এ: <b>TX</b> দিয়ে part বলে, <b>RX</b> দিয়ে শোনে। Brain-কে একটা radio-র সাথে জোড়ো, দুজনেই যেন বলতে আর শুনতে পারে।",
        ],
        ask: "কোনটা ঠিক?",
        options: ["TX থেকে TX, RX থেকে RX", "TX থেকে RX, দুই দিকেই"],
        right: 1,
        replies: [
          "না। এভাবে দুই মুখ এক তারে, আর দুই কান এক তারে। একজন 0 বললে TX-এর তারে short circuit, যেমন “Logic level”-এর দুই output-এ। আর RX দুটো কিছুই শোনে না।",
          "ঠিক, আড়াআড়ি: একজনের মুখ যায় অন্যজনের কানে। আলাদা দুটো তার, তাই দুজনে একসাথেও বলতে পারে।",
        ],
        remember: "TX যায় RX-এ, ground যায় ground-এ, আর UART জোড়ে শুধু দুজনকে।",
        aside: ["তৃতীয় একটা part নয় কেন?", "ওর TX একই তারে আরেকজনকে ধাক্কা দিত, আবার সেই short circuit। তাই দশটা sensor-এ লাগে দশটা UART, আর ESP32-S3-তে আছে তিনটা। পরের screen-এ অন্য একটা উপায়।"],
      },
      {
        name: "Clock-এর একটা তার",
        title: "যদি একটা তার শুধু তাল দেয়?",
        lines: [
          "<b>I2C</b>-তে (বলে “আই স্কয়ার্ড সি”) ground ছাড়া দুটো তার: <b>SDA</b> নেয় bit, <b>SCL</b> হলো <b>clock</b>। তাল দেয় brain। তাই আগে থেকে baud ঠিক করতে হয় না।",
          "নিয়ম একটাই: SCL নিচু থাকতে SDA বদলায়, আর SCL উঁচু হলে সবাই পড়ে। Clock নিজে ঘোরাও, যত ধীরে খুশি:",
        ],
        sliders: { clock: "আধা ধাপ" },
        after: [
          "এই নিয়ম ভাঙে শুধু দুটো জিনিস, আর তাই সবার চোখে পড়ে: SCL উঁচু থাকতে SDA নামলে সেটা [begin:start], উঠলে সেটা [end:stop]। Logic analyzer-এর trigger-ও ধরে এই start-কে।",
          "সাবধান: এখানে সবচেয়ে <b>বড়</b> bit আগে যায়, 128, UART-এর ঠিক উল্টো। তাই A এখানে অন্য রকম। 9 নম্বর ঘরটা পরের screen-এ।",
        ],
        remember: "SCL নিচু: SDA বদলায়। SCL উঁচু: সবাই পড়ে। শুধু start আর stop এই নিয়ম ভাঙে।",
      },
      {
        name: "কাকে ডাকছে?",
        title: "সবাই শোনে। কে বুঝবে তাকেই ডাকছে?",
        lines: [
          "I2C-তে সব sensor একই দুই তারে ঝোলে। প্রতিটার একটা নম্বর আছে, maker-এর দেওয়া, তার <b>address</b>। Brain আগে সেটাই পাঠায়: সাতটা bit, বড়টা আগে। অষ্টম bit বলে সে কী চায়: 0 মানে write, 1 মানে read।",
          "Address প্রায়ই লেখা হয় hex-এ, মানে 16 ধরে গোনা, সামনে 0x: 0x68 = 6 × 16 + 8 = 104। ডাকো: [first:0x68], [second:0x69], বা [nobody:0x42], যা এখানে কারো নেই।",
          `9 নম্বর bit-এ brain SDA ছেড়ে দেয়। যাকে ডাকা হয়েছে, সে তারটা 0-তে টানে: “আছি!” এর নাম <b>ACK</b>, acknowledge। কেউ না টানলে একটা pull-up সেটাকে 1-এ রাখে, কারণ সবাই এখানে <a href="${LEVEL}?bn#learn-11">open drain</a>। তারপর আসে data, প্রতিটা byte-এর নিজের 9 নম্বর bit সহ।`,
        ],
        remember: "I2C শুরু হয় address দিয়ে, আর 9 নম্বর bit বলে কেউ সাড়া দিল কি না: 0 মানে হ্যাঁ।",
        aside: ["একই address দুজনের হলে?", "দুজনেই সাড়া দেয়, আর পড়ার সময় দুজনে একসাথে কথা বলে। একজন 0 বললেই তারটা 0, তাই যা আসে সেটা কারোরই কথা না। এক তারে প্রতিটা address একজনেরই।"],
      },
      {
        name: "1 বানায় কে?",
        title: "I2C-তে 1 বানায় কে?",
        lines: [
          `কেউ ঠেলে না, তাই প্রতি তারে 1 বানায় একটা <a href="${LEVEL}?bn#learn-8">pull-up</a>। কিন্তু তার আর pin-কে আগে charge-এ ভরতে হয়, যেন ছোট একটা capacitor, এখানে 100 pF। তাতে লাগে <a href="${FILTER}?bn">“Filter”</a>-এর সেই τ = R × C।`,
          "Clock: [k100:100 kbit/s] বা [k400:400 kbit/s] (1 kbit মানে 1000 bit):",
        ],
        sliders: { kilo: "Pull-up" },
        sum: [["{kilo} kΩ × 100 pF = {tau} ns", "τ, 1000 ns = 1 µs"], ["0.85 × {tau} ns = {micro} µs", "0-র দাগ থেকে 1-এর দাগে"]],
        after: ["3.3 V-এর 30%, মানে 0-র দাগ, থেকে 70%, মানে 1-এর দাগে যেতে সবসময় লাগে 0.85 τ। I2C-র নিয়মে সময় 100 kbit/s-এ 1 µs, 400-তে 0.3 µs।"],
        remember: "শুরু করো 4.7 kΩ দিয়ে। 400 kbit/s-এ কম নাও, যেমন 2.2 kΩ, তবে 1 kΩ-এর কম না।",
        aside: ["কমপক্ষে 1 kΩ কেন?", "একটা part কথা দেয়, 3 mA টানবে, আর তখন তারে থাকবে বড়জোর 0.4 V। (3.3 V − 0.4 V) ÷ 0.003 A = 967 Ω।", "অনেক chip-এর ভেতরেও pull-up থাকে। ESP32-S3-এরটা প্রায় 45 kΩ। 0.85 × 45 × 100 = 3825 ns, মানে 3.8 µs: 100 kbit/s-এও বেশি ধীর।", `অনেক sensor board-এও pull-up থাকে। কয়েকটা board মানে কয়েকটা resistor <a href="${PARALLEL}?bn">parallel-এ</a>, আর মিলে তারা একটার চেয়ে কম Ω। 1 kΩ-এর নিচে নামলে কয়েকটা খুলতে হয়।`],
      },
      {
        name: "SPI",
        title: "আরো দ্রুত চাইলে?",
        lines: [
          "<b>SPI</b>-তে address নেই। Brain থেকে প্রতিটা part-এ যায় আলাদা একটা তার, <b>CS</b>, chip select। যার CS 0, ছবিতে নীল, শুধু সে-ই শোনে আর উত্তর দেয়। বাকিরা ফেরার তারটা ছেড়ে দেয়। বাছো: [motion:Motion sensor], [card:SD card], [display:display]।",
          "বাকি তিন তার সবার: <b>SCK</b> হলো clock, <b>MOSI</b> যায় brain থেকে part-এ, <b>MISO</b> ফেরে। SCK যতবার ওঠে, এক bit যায় আর এক bit আসে: এখানে brain বলে A, আর শোনে R। এখানেও বড় bit আগে।",
          "এখানে output-রা 1-কেও ঠেলে, pull-up-এর জন্য বসে থাকে না। তাই clock চলে I2C-এর দশ গুণেরও বেশি তাড়াতাড়ি।",
          "দাম: বেশি তার, আর কেউ ACK দেয় না। Part-টা মরা হলেও brain কিছু একটা পড়ে, বেশির ভাগ সময় শুধু 0 বা শুধু 1।",
        ],
        remember: "SPI-তে clock, দুই দিকে দুই তার, আর প্রতি part-এ একটা select। তিনটার মধ্যে সবচেয়ে দ্রুত।",
        aside: ["আমার board-এ তো অন্য নাম লেখা?", "নামগুলো board থেকে board-এ বদলায়। MOSI-কে লেখে COPI, বা sensor-এ SDI, কারণ ওর কাছে সেটা ভেতরে ঢোকে। MISO-কে CIPO, বা sensor-এ SDO। CS-কে SS বা NCS। SCK-কে SCLK। এখানে TX-RX-এর মতো আড়াআড়ি নেই: MOSI যায় MOSI-তে।"],
      },
      {
        name: "কোনটা কখন?",
        title: "কোনটা কখন নেবে?",
        lines: [
          "ছবিতে তিনটা পাশাপাশি, আর নিচে 100 byte-এর দৌড়। I2C-তে address আর ACK-ও সময় নেয়। SPI-তে আগে একটা byte যায়, সেটা বলে brain কী পড়তে চায়।",
          "<b>UART:</b> শুধু দুজন, আর তার একটু লম্বা, যেমন laptop বা radio।",
          "<b>I2C:</b> অনেক ধীর sensor, আর pin কম।",
          "<b>SPI:</b> অনেক data, তাড়াতাড়ি, আর কাছে, যেমন SD card।",
          "“কত দূর” hobby-র অভিজ্ঞতা থেকে, কোনো নিয়মের বই থেকে না, আর clock ধীর হলে একটু বাড়ে। দূরে বা motor-এর পাশে লাগে <b>RS-485</b> বা <b>CAN</b>, আরো দুটো উপায়, যারা এর জন্যই বানানো। CAN পরের lesson।",
        ],
        remember: "দুজন: UART। অনেকে, দুই তারে: I2C। তাড়াতাড়ি আর কাছে: SPI।",
        aside: ["Servo-র bus-ও কি UART?", `অনেক servo-তে হ্যাঁ: start, আট bit, stop, শুধু সবাই একটা তার পালা করে ব্যবহার করে। এক second-এ দশ লাখ bit, দশ দিয়ে ভাগ, মানে এক লাখ byte, সব motor মিলে। কত দ্রুত একটা arm চলে, তার হিসাব <a href="${FAST}">Robotics Wiki</a>-তে।`],
      },
      {
        name: "Analyzer কী বলে?",
        title: "Sensor চুপ। কেন?",
        lines: [
          `<a href="${SCOPE}?bn#learn-8">Logic analyzer</a> লাগাও, trigger দাও SDA-র নামায়, UART হলে TX-এর, আর analyzer-এর program-এ বাছো UART, I2C না SPI:`,
          "[well:সব ঠিক]: start, ঠিক address, আর 9 নম্বর bit নিচু।",
          "[rubbish:Screen-এ আবোলতাবোল], UART-এ: baud মেলে না। সবচেয়ে সরু ওঠা বা নামা এক bit। 1 second ভাগ সেটা, এই হলো আসল baud।",
          "[flat:দুই তার নিচেই থাকে]: কেউ 1 বানায় না। Pull-up নেই, বা pull-up নিজে volt পায় না।",
          "[missed:9 নম্বর bit উঁচু]: কেউ সাড়া দেয়নি। Address ভুল, বা part-এ volt যায় না।",
          "[swapped:SDA সমান তালে চলে]: SDA আর SCL উল্টো লাগানো।",
        ],
        remember: "আগে দেখো তার নড়ে কি না, তারপর start, তারপর address, তারপর 9 নম্বর bit।",
        sources: [
          `I2C: 100 আর 400 kbit/s, start আর stop, ACK, কোন volt-এ 1 আর 0, 1 আর 0.3 µs, 3 mA আর 0.4 V, 0.847 × R × C: <a href="${I2C}">NXP UM10204, Rev. 7</a>। তা থেকে হিসাব করা সবচেয়ে ছোট pull-up, (3.3 − 0.4) ÷ 0.003 = 967 Ω, যেমন <a href="${PULLS}">Texas Instruments</a> করে।`,
          `0x68 আর 0x69, 400 kHz, আর ওর ভাই MPU-6000-এর SPI, 1 আর পড়ার সময় 20 MHz, আর CS উঁচু হলে part তারটা ছেড়ে দেয়: <a href="${MOTION}">InvenSense</a>। ESP32-S3, 45 kΩ: <a href="${BRAIN}">Espressif</a>।`,
          `UART, ছোট bit আগে, আর 2%: <a href="${UNO}">Microchip ATmega328P</a>, table 20-2। Baud আর আড়াআড়ি তার: <a href="${SERIAL}">SparkFun</a>। 4.7 kΩ দিয়ে শুরু, 2 থেকে 3 m: <a href="${TWO_WIRES}">SparkFun</a>। SPI কয়েক ফুট: <a href="${SELECT}">SparkFun</a>।`,
          "ধরে নেওয়া: তার আর pin মিলে 100 pF, UART-এর “কয়েক m”, আর একটা part কত তাড়াতাড়ি তার নিচে টানে। Bit-গুলো ছবিতে অনেক ধীর। বাকি সময় সব হিসাব করা, কেউ মাপেনি।",
        ],
      },
    ],
    practice: [
      {
        name: "চোখে পড়ো",
        ask: "কোন সংখ্যা পাঠানো হলো?",
        how: "এটা UART। আগে start bit বাদ দাও, তারপর আট bit পড়ো। দামগুলো মনে আছে? আর সেটা কোন অক্ষর? A হলো 65, B 66, এভাবে পরপর।",
        unit: "(সংখ্যা)",
        replies: {
          right: "ঠিক। 1 + 2 + 16 + 64 = 83। A 65, তাই 83 তার 18 ঘর পরে: S।",
          turned: "এটা উল্টো দিক থেকে পড়া। UART-এ সবচেয়ে ছোটটা আগে: বাঁয়ের প্রথম data bit-এর দাম 1।",
          shifted: "তুমি start bit-কেও গুনেছো। ওটা শুধু বলে “শুরু”। গোনা শুরু তার পরের bit থেকে।",
          swapped: "ঠিক উল্টো: তুমি যোগ করেছো নিচুগুলো। উঁচু হলো 1, আর যোগ হয় শুধু সেগুলো।",
          wrong: "না। Start-এর পরের আট ঘরে লেখো 1 বা 0, নিচে লেখো 1, 2, 4, 8, 16, 32, 64, 128। যেখানে 1, সেগুলো যোগ করো।",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "কত ms?",
        ask: "48 byte পাঠাতে কত ms লাগে?",
        how: "একটা sensor প্রতিবার 48 byte পাঠায়, UART-এ, 57,600 baud-এ। 1 s = 1000 ms।",
        unit: "ms",
        replies: {
          right: "ঠিক। 48 × 10 = 480 bit, আর 480 ÷ 57600 = 0.00833 s = 8.33 ms। তাই এক second-এ বড়জোর 120 বার।",
          eight: "প্রায়! তুমি প্রতি byte-এ 8 bit ধরেছো। Start আর stop-ও সময় নেয়: 10।",
          seconds: "সংখ্যাটা ঠিক, কিন্তু second-এ। ms-এ লেখো: × 1000।",
          bytes: "না, baud গোনে bit, byte না। প্রতি byte-এ 10 bit।",
          micro: "ওটা µs-এ। ms-এ লেখো: 1000 দিয়ে ভাগ।",
          wrong: "না। আগে কত bit: 48 × 10। তারপর ভাগ baud দিয়ে, সেটা second। শেষে × 1000।",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "একই address",
        ask: "কী করবে?",
        how: "দুটো একই রকম motion sensor, একই দুই তারে। দুটোরই address 0x68, আর যা পড়া যায় সব এলোমেলো। Data sheet বলে: address-এর শেষ bit-টা আসে AD0 pin থেকে।",
        options: ["একটার AD0 যাক 3.3 V-এ", "কম Ω-এর pull-up", "Clock ধীর করো"],
        right: 0,
        replies: [
          "ঠিক। ওর শেষ bit এখন 1, তাই address 0x69। এবার প্রতিটাকে আলাদা করে ডাকা যায়। এমন pin না থাকলে নাও দ্বিতীয় একটা I2C, ESP32-S3-তে দুটো আছে।",
          "না। Pull-up শুধু বানায় পরিষ্কার 1। দুজনেই তবু একই নামে সাড়া দেয়, আর একসাথে কথা বলে।",
          "না। ধীর হলেও দুজনে সেই একই নামে সাড়া দেয়, শুধু ধীরে। নামটাই আলাদা হওয়া চাই।",
        ],
      },
      {
        name: "কেউ সাড়া দেয় না",
        ask: "দোষটা কোথায়?",
        how: "একটা sensor চুপ। Data sheet বলে, AD0 0 V-এ থাকলে তার address 0x68, মানে 64 + 32 + 8 = 104। AD0 সত্যিই 0 V-এ, আর sensor তার 3.3 V-ও পায়। Analyzer দেখায় এটা। আগে address পড়ো: SCL উঁচু থাকতে SDA কী? সাত bit, 64 থেকে।",
        options: ["Pull-up নেই", "Program ভুল address ডাকে", "Baud ভুল"],
        right: 1,
        replies: [
          "না। দুই তারই পরিষ্কার 1-এ ওঠে, তাই pull-up আছে। Address-টা পড়ো: কত হয়?",
          "ঠিক। 1 1 0 1 0 0 1 মানে 64 + 32 + 8 + 1 = 105 = 0x69। Sensor-এর নাম 0x68, তাই সে চুপ, আর 9 নম্বর bit উঁচু থাকে। Program-এ 0x68 লেখো।",
          "না, I2C-তে baud ঠিক করতে হয় না: SCL তাল দেয়। Address-টা পড়ো: কত হয়?",
        ],
      },
    ],
    build: [
      {
        name: "যা যা লাগবে",
        title: "হাতে UART: যা যা লাগবে",
        warning: "Battery-র দুই তার যেন কখনো একে অন্যকে না ছোঁয়, আর MOSFET ধরার আগে একবার পানির কল বা বড় কোনো ধাতু ছুঁয়ে নাও: শরীরের charge ওকে মেরে ফেলতে পারে।",
        lines: [
          `Computer লাগবে না। তুমি নিজেই পাঠাবে একটা অক্ষর, আঙুল দিয়ে। Circuit-টা তোমার চেনা: <a href="${LEVEL}?bn#build-4">“Logic level”-এর দুই button, এক তার</a>, একটুও না বদলে। খুলে ফেলে থাকলে পরের screen-এ সব আবার আছে।`,
          "10 kΩ তারটাকে 1-এ রাখে, তাই LED জ্বলে: বিশ্রাম। Button চাপা মানে 0, LED নেভে।",
          "Baud হবে তোমার কানে: প্রতি টোকায় এক bit, মানে 1 baud। টোকা দেয় এই page, বা phone-এর metronome, এক minute-এ 60।",
          "সবচেয়ে ভালো দুজনে: একজন পাঠায়, একজন LED দেখে লেখে। একা হলে phone দিয়ে LED-এর video তোলো, পরে সেটা পড়ো।",
        ],
      },
      {
        name: "আবার জোড়ো",
        title: "Circuit: এক তার, দুই button",
        lines: ["আগেরটা থাকলে শেষ লাইনে যাও। ওই এক তার হলো C4 থেকে C11, সাথে যা জোড়া। তাতে 1 থাকলে MOSFET LED জ্বালায়।"],
        ticks: [
          "MOSFET, লেখা তোমার দিকে: G E11, D E12, S E13।",
          "LED: খাটো পা D12, লম্বা পা D17। 330 Ω: B17, B22।",
          "নিচের rail: A13 থেকে − rail-এ, A22 থেকে + rail-এ। C4 থেকে C11।",
          "10 kΩ: এক পা B11-এ, অন্য পা + rail-এ।",
          "বাঁ button: E2, E4, F2, F4। তার A2 থেকে − rail-এ।",
          "ডান button: E7, E9, F7, F9। তার A7 থেকে − rail-এ, আর D9 থেকে D11।",
          "Holder: + থেকে + rail-এ, − থেকে − rail-এ, battery শেষে।",
          "LED জ্বলে, আর যে button-ই চাপো, সে নেভে।",
        ],
        remember: "LED জ্বললে 1, নিভলে 0, আর কেউ না চাপলে 1।",
        aside: ["LED জ্বলে না?", "এই ক্রমে দেখো: ওর লম্বা পা কি D17-তে? 10 kΩ কি সত্যিই + rail-এ, − এ না? MOSFET-এর লেখা কি তোমার দিকে? চারটা battery কি ঠিক দিকে?"],
      },
      {
        name: "একটা অক্ষর পাঠাও",
        title: "আগে লেখো, তারপর পাঠাও",
        lines: [
          "অক্ষর বাছো: [sendH:H, 72], [sendM:M, 77] বা [sendW:W, 87]। কাগজে দশটা ঘর আঁকো, যেমন ছবিতে। প্রতি ঘরে লেখো LED জ্বলবে, না নেভানো থাকবে। যেমন 72 = 64 + 8।",
          "[knock:টোকা দাও], শব্দ হবে। বেশি ধীর লাগলে [quick:এক second-এ দুই টোকা], দুজনের জন্যই। যে টোকার সুর চড়া, সেটা start bit।",
        ],
        ticks: [
          "দশটা ঘর লেখা হয়েছে। (টিক দিলে ছবি উত্তর দেখায়।)",
          "টোকার সাথে বাঁ button চাপো: প্রতি 0-তে চেপে রাখো, প্রতি 1-এ ছেড়ে দাও। বদলাও ঠিক টোকায়।",
          "অন্যজন দুই টোকার মাঝখানে LED দেখে 1 বা 0 লেখে।",
          "Start আর stop বাদ দাও, দামগুলো যোগ করো।",
        ],
        ask: "কী পৌঁছাল?",
        options: ["আমার অক্ষর", "অন্য কিছু"],
        right: 0,
        replies: [
          "দারুণ, তুমি এইমাত্র একটা UART হলে। Brain ঠিক এটাই করে, শুধু এক second-এ 9600 bit।",
          "দেখো কোন ঘরটা আলাদা। এক ঘর সরে গেছে? তাহলে start bit-টাও গোনা হয়েছে, বা একজনের তাল ছুটেছে। সব উল্টো? জ্বলা মানে 1। আবার পাঠাও।",
        ],
      },
      {
        name: "একটা অক্ষর ধরো",
        title: "কী আসছে?",
        lines: [
          "এবার ছবির LED পাঠায়, আর তুমি পড়ো। এটা {nth} নম্বর অক্ষর, মোট পাঁচটা। [another:আরেকটা দাও]।",
          "LED প্রথমে জ্বলে থাকে: বিশ্রাম। যেই প্রথম নেভে, সেটা start bit। তারপর প্রতি তালের মাঝখানে একবার দেখো, আর কাগজে লেখো। একবারে না পারলে সে আবার পাঠায়।",
          "[knock:টোকাও শোনাও], শব্দ হবে, বা [quick:এক second-এ দুই bit]।",
        ],
        ask: "কোন সংখ্যা?",
        unit: "(সংখ্যা)",
        replies: {
          right: "ঠিক! ছবিতে দেখো কোন অক্ষর। ওটা তুমি শুধু আলো দেখে পড়লে।",
          turned: "উল্টো দিক থেকে পড়েছো। Start-এর পরের প্রথম bit-এর দাম 1, শেষেরটার 128।",
          shifted: "Start bit-ও গোনা হয়ে গেছে। দাম শুরু তার পরের bit থেকে।",
          swapped: "ঠিক উল্টো: LED জ্বললে 1, আর যোগ হয় শুধু সেগুলো।",
          wrong: "না। আবার দেখো, প্রতি bit-এ একবার লেখো। তারপর start বাদ, আর যেখানে 1 সেখানে দাম যোগ করো: 1, 2, 4, 8, 16, 32, 64, 128।",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "দুজনের দুই তাল",
        title: "এবার ইচ্ছে করে ভুল baud",
        lines: ["তুমি পাঠাও C, 67, কিন্তু প্রতি bit দুই টোকা ধরে। অন্যজন সেটা জানে না, সে প্রতি টোকায় এক bit লেখে। কোন সংখ্যা সে পাবে? আগে কাগজে বের করো:"],
        ticks: [
          "ছবির মতো C আঁকো: দশটা চওড়া ঘর। প্রতিটা দুই টোকা লম্বা, তাই মাঝখান দিয়ে দুই ভাগ করো।",
          "সে প্রতি ভাগে একবার তাকায়। দশবার তাকালেই তার শেষ, তাই লাগে শুধু প্রথম পাঁচ ঘর।",
          "প্রতিবার তাকানোর নিচে 1 বা 0। প্রথমটা তার start, পরের আটটা তার সংখ্যা।",
        ],
        ask: "সে পাবে",
        unit: "(সংখ্যা)",
        replies: {
          right: "ঠিক, 2 + 4 + 8 + 16 = 30, আর 30 কোনো অক্ষর না। এবার button দিয়ে করে দেখো: প্রতি দ্বিতীয় টোকায় আঙুল বদলাও, আর অন্যজন প্রতি টোকায় লিখুক।",
          same: "67 হতো যদি দুজনের তাল এক হতো। সে তাকায় দ্বিগুণ বার, তাই প্রতিটা bit দুবার দেখে।",
          start: "প্রায়! চওড়া start bit-টাও সে দুবার দেখে: প্রথমবার ওটা তার start, দ্বিতীয়বার তার প্রথম data bit, একটা 0।",
          wrong: "না। বাঁ থেকে পড়ো: 0, আবার 0, তারপর 1 1 1 1। প্রথম 0-টা তার start। বাকিগুলোর দাম 1, 2, 4, 8, এভাবে।",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "কেউ আছো?",
        title: "I2C-এর মতো: কেউ আছো?",
        lines: [
          "বাঁ button এবার brain, ডানটা sensor। Brain ডাকে 0x68: 1 1 0 1 0 0 0, তারপর 0, মানে write। 9 নম্বর তালে সে ছেড়ে দেয়। SCL-এর জায়গায় আছে টোকা। Start আর stop-এ দুটো তারই লাগে, তাই ওরা বাদ।",
          "[knock:টোকা দাও], শব্দ হবে, বা [quick:এক second-এ দুই টোকা]। Sensor [there:সাড়া দেয়], মানে 9 নম্বর তালে ডান button চাপে।",
        ],
        ticks: [
          "আগে নয়টা তাল লেখো, সাড়া দিলে আর না দিলে।",
          "দুবার পাঠাও: একবার ডান button ছাড়া, একবার 9 নম্বর তালে অন্যজন সেটা চাপে।",
          "শেষ। একটা battery খুলে নাও।",
        ],
        ask: "9 নম্বর তালে LED জ্বলে আছে। মানে কী?",
        options: ["Sensor আছে", "কেউ সাড়া দেয়নি"],
        right: 1,
        replies: [
          "না, উল্টো। Brain ছেড়ে দিয়েছে, তাই কেউ না টানলে 10 kΩ তারটাকে 1-এ তোলে, আর LED জ্বলে। সাড়া মানে টানা: LED নেভে।",
          "ঠিক। Brain ছেড়ে দিয়েছে, আর কেউ টানেনি, তাই 10 kΩ তারটাকে 1-এ তুলেছে। সাড়া দিলে LED নিভত।",
        ],
        remember: "9 নম্বর bit নিচু মানে কেউ আছে। উঁচু মানে কেউ নেই।",
        sources: [
          `Circuit আর তার মাপ: <a href="${LEVEL}?bn#build-6">“Logic level আর pull-up”</a>। 0x68: <a href="${MOTION}">InvenSense</a>।`,
          "LED কখন কী করবে, সেটা হিসাব করা। হাতে এখনো কেউ করে দেখেনি।",
        ],
      },
    ],
  },
  en: {
    title: "UART, I2C, SPI",
    names: {
      brain: "Brain", laptop: "Laptop", radio: "Radio", sensor: "Sensor", wire: "volts of the wire", start: "start", stop: "stop", micro: "time, µs", oneBit: "one bit: {v} µs", oneByte: "the whole byte: {v} µs", quick: "the same C, 12 times as fast", sent: "A is sent, at {v} baud",
      readerSees: "what the reader writes down:", letter: "the letter {v}", noLetter: "no letter", stopThere: "the stop bit is in its place", stopGone: "a 0 where the stop bit should be: an error", hears: ["says A, hears B", "says B, hears A"], hearsNot: "hears ?", bothSpeak: "both speak into one wire", understood: "both speak, and both hear", noGround: "nobody knows what 0 is", bytes: "{v} bytes",
      ninth: "9th", begins: "start: SCL is high, SDA falls", ends: "stop: SCL is high, SDA rises", reads: "SCL is high: the others read", changes: "SCL is low: SDA may change", write: "write", here: "ACK: I am here!", nobody: "nobody answers", clockVolts: "volts of SCL, V", oneFrom: "above it a 1", zeroTo: "below it a 0", allowed: "allowed: up to {v} µs", takes: "from the lower line to the upper one: {v} µs", tooSlow: "too slow", inTime: "in time",
      parts: ["Motion", "SD card", "Display"], rows: [["signal wires", "2", "2", "3, and 1 a part"], ["parts", "only 2", "many: address", "many: select"], ["clock", "none", "SCL", "SCK"], ["first bit", "the lowest", "the highest", "the highest"], ["how far", "a few m", "2 to 3 m", "less than 1 m"]], race: "100 bytes, shown 300 times as slow",
      analyzer: "on the logic analyzer", nothing: "no start", noAck: "no ACK", selects: "CS, one for each part", finds: { well: "all is well", rubbish: "1 ÷ 0.000104 s = 9600 baud", flat: "nobody makes the 1", missed: "nobody has this address", swapped: "the two wires are swapped" },
      sides: ["left: brain", "right: sensor", "your finger"], shines: "shines: 1", dark: "dark: 0", sentSlowly: "C, two knocks for each bit", readerWrites: "who looks at every knock writes:",
    },
    kit: { board: ["Breadboard", "the circuit you know"], battery: ["Battery, 6 V", "four AA in a holder"], keys: ["2 buttons", "6 × 6 mm"], led: ["LED", "shines at 1"], ohms: ["330 Ω", "for the LED"], wires: ["8 wires", "of any colour"], fet: ["MOSFET", "it listens"], paper: ["Paper, pencil", "a box for each knock"], pull: ["10 kΩ", "makes the 1"] },
    learn: [
      {
        name: "A letter on one wire",
        title: "How does a letter get through a wire?",
        lines: [
          "A sensor tells the robot's brain how far it tilts, and the brain writes to your laptop, all over thin wires. Yet a wire knows only high and low, 1 and 0. One such 1 or 0 is a <b>bit</b>.",
          "Eight bits make a <b>byte</b>. The first place counts 1, and each one twice the one before: 1, 2, 4, up to 128. Add up the places where a 1 stands: that is a number from 0 to 255.",
          "Letters have numbers too, one list for all, <b>ASCII</b>: A is 65, B is 66, and so on in their order. Send one: [a:A], [b:B], [r:R]. The two grey boxes come on the next screen.",
          "After this lesson you can read such a line by eye, join two parts the right way, and find out why a sensor is silent.",
        ],
        remember: "a byte crosses a wire one bit after the other, and each place counts twice the one before.",
      },
      {
        name: "Where does it begin?",
        title: "Where does the letter begin?",
        lines: [
          "While nobody speaks, the wire rests at 1. So how does the listener notice the beginning? First of all comes a 0, the <b>start bit</b>. Then the eight bits, the lowest first, and at the end a 1, the <b>stop bit</b>.",
          "[ones:Send 255], that is eight times a 1. Without the start bit there would be nothing to see.",
          "[zeros:Send 0], that is eight times a 0. The stop bit lifts the wire up again. Otherwise the next start bit could not fall.",
          "[c:Send C], and add up yourself: 1 + 2 + 64 = 67.",
          "This way of speaking is called <b>UART</b>. In programs it is often called serial.",
        ],
        remember: "rest at 1, start 0, eight bits from the lowest, stop 1: ten bits for one byte.",
      },
      {
        name: "How long is a bit?",
        title: "How long is one bit?",
        lines: [
          "After the start the C is high for two bits. That it is two and not one, you only know if you know how long a bit lasts. No wire tells you that.",
          "So both programs hold the same number, such as <code>Serial.begin(9600)</code>. That many bits a second is the <b>baud</b>.",
          "Choose: [slow96:9600], [slow192:19200], [quick115:115200]. 1 µs = 0.000001 s.",
        ],
        sum: [["1 s ÷ {baud} = {bit} µs", "one bit"], ["10 × {bit} µs = {whole} µs", "one byte, with start and stop"]],
        after: ["The reader's clock starts when the start bit falls. Then it looks in the middle of each bit, as far from the edges as it can be: the yellow dots."],
        remember: "no wire tells how long a bit is. So both ends need the same baud, and each byte takes ten bits.",
      },
      {
        name: "The wrong baud",
        title: "What if the reader has another baud?",
        lines: ["The brain sends A at 9600 baud, but the reader's program says 19200. It looks ten times, at the yellow dots: start, eight bits, stop. When you have answered, turn its baud:"],
        sliders: { reader: "Reader's baud" },
        ask: "What will it write down?",
        options: ["A, only twice as fast", "Another number", "Nothing"],
        right: 1,
        replies: [
          "No, the bits come no faster than before. It sees each bit twice: the start once more, then 1 1, then only 0. 2 + 4 = 6, and not A.",
          "Right. It sees each bit twice: the start once more, then 1 1, then only 0. 2 + 4 = 6, and not A.",
          "No, as soon as the wire falls it begins to count. It sees each bit twice: the start once more, then 1 1, then only 0. 2 + 4 = 6, and not A.",
        ],
        remember: "rubbish on the screen often means a wrong baud. If the two differ by 5% or less, the letter still arrives.",
        aside: ["How exact does it have to be?", "With each bit it slips a little, and the slips add up. After 9.5 bits, in the middle of the stop bit, it may have slipped by half a bit at most: 0.5 ÷ 9.5 = 0.053, about 5%. At the next start bit its clock begins at zero again. And both ends are a little off, which adds up. So the maker of one chip says: each within 2%."],
      },
      {
        name: "Which pin to which?",
        title: "Which pin goes to which?",
        lines: [
          `UART needs three wires. One joins the <b>grounds</b>. [off:Take it away]: now nobody knows what 0 is, because <a href="${GROUND}?en">volts are always measured from something</a>. Before you join 5 V to 3.3 V, see <a href="${LEVEL}?en#learn-2">whether the levels fit</a>.`,
          "The other two run between two pins on each side: with <b>TX</b> a part speaks, with <b>RX</b> it listens. Join the brain to a radio, so that both can speak and listen.",
        ],
        ask: "Which is right?",
        options: ["TX to TX, RX to RX", "TX to RX, both ways"],
        right: 1,
        replies: [
          "No. That puts two mouths on one wire and two ears on the other. When one says 0, the TX wire is a short circuit, like the two outputs in “Logic level”. And the two RX hear nothing.",
          "Right, crossed: the mouth of one goes to the ear of the other. These are two separate wires, so both may even speak at once.",
        ],
        remember: "TX goes to RX, ground to ground, and a UART joins only two parts.",
        aside: ["Why no third part?", "Its TX would push against another on the same wire, and that is the short circuit again. So ten sensors need ten UARTs, and an ESP32-S3 has three. The next screen has another way."],
      },
      {
        name: "A wire for the clock",
        title: "A wire only for the beat?",
        lines: [
          "<b>I2C</b> (“I squared C”) has two wires beside ground: <b>SDA</b> carries the bits, and on <b>SCL</b>, the <b>clock</b>, the brain gives the beat. So no baud is needed.",
          "The rule: SDA changes while SCL is low. When SCL is high, the others read. Turn the clock, as slowly as you like:",
        ],
        sliders: { clock: "Half steps" },
        after: [
          "Two things break the rule: while SCL is high SDA falls, the [begin:start], or rises, the [end:stop]. Analyzers trigger on it.",
          "Careful: here the <b>highest</b> bit goes first, 128, and not the lowest as with UART. So our A looks different here. The 9th box comes next.",
        ],
        remember: "SCL low: SDA changes. SCL high: the others read. Only start and stop break that.",
      },
      {
        name: "Who is meant?",
        title: "All of them hear it. Who is meant?",
        lines: [
          "With I2C all sensors hang on the same two wires. Each has a number from its maker, its <b>address</b>, and the brain sends that first: seven bits, the highest first. The eighth says what it wants: 0 is write, 1 is read.",
          "Mostly it is written in hex, which counts in sixteens, with 0x before it: 0x68 = 6 × 16 + 8 = 104. Call one: [first:0x68], [second:0x69], or [nobody:0x42], which nobody has here.",
          `At the 9th bit the brain lets go of SDA. Whoever is called pulls it to 0: “I am here!” That is the <b>ACK</b>, acknowledge. If nobody pulls, a pull-up keeps it at 1, for all of them are <a href="${LEVEL}?en#learn-11">open drain</a> here. Then the data follow, each byte with a 9th bit of its own.`,
        ],
        remember: "I2C begins with an address, and the 9th bit says whether anybody answered: 0 means yes.",
        aside: ["And if two have the same address?", "Both answer, and when they are read, both speak at once. If one says 0 the wire is 0, so what arrives was said by neither. On one pair of wires, each address belongs to one part only."],
      },
      {
        name: "Who makes the 1?",
        title: "Who makes the 1 on I2C?",
        lines: [
          `Nobody pushes, so a <a href="${LEVEL}?en#learn-8">pull-up</a> on each wire makes the 1. First it has to fill wire and pins with charge, like a capacitor of 100 pF. That takes the τ = R × C of <a href="${FILTER}?en">“Filter”</a>.`,
          "Clock: [k100:100 kbit/s] or [k400:400 kbit/s] (1 kbit is 1000 bits):",
        ],
        sliders: { kilo: "Pull-up" },
        sum: [["{kilo} kΩ × 100 pF = {tau} ns", "τ, 1000 ns = 1 µs"], ["0.85 × {tau} ns = {micro} µs", "from 0 line to 1 line"]],
        after: ["From 30% of 3.3 V, the 0 line, to 70%, the 1 line, it always takes 0.85 τ. The I2C standard allows 1 µs at 100 kbit/s, 0.3 µs at 400."],
        remember: "begin with 4.7 kΩ. At 400 kbit/s take less, such as 2.2 kΩ, but at least 1 kΩ.",
        aside: ["Why at least 1 kΩ?", "A part promises to pull 3 mA, and then to leave at most 0.4 V. (3.3 V − 0.4 V) ÷ 0.003 A = 967 Ω.", "Many chips have pull-ups inside. That of an ESP32-S3 has about 45 kΩ. 0.85 × 45 × 100 = 3825 ns, that is 3.8 µs: too slow even at 100 kbit/s.", `Many sensor boards bring pull-ups too. Several boards are several resistors <a href="${PARALLEL}?en">in parallel</a>, and together they have fewer Ω than one. If that is below 1 kΩ, some have to come off.`],
      },
      {
        name: "SPI",
        title: "And if it has to be faster?",
        lines: [
          "<b>SPI</b> has no address. From the brain a wire of its own goes to each part, <b>CS</b>, chip select. Only the one whose CS is 0, blue in the picture, listens and answers. The others let go of the wire back. Choose: [motion:motion sensor], [card:SD card], [display:display].",
          "The other three wires are for all: <b>SCK</b> is the clock, <b>MOSI</b> goes from the brain to the part, <b>MISO</b> comes back. Each time SCK rises, one bit goes out and one comes in, the highest first: here the brain says A and hears R.",
          "Here the outputs push the 1 too and wait for no pull-up. So the clock can run more than ten times as fast as on I2C.",
          "The price: more wires, and no ACK. From a dead part the brain still reads something, mostly all 0 or all 1.",
        ],
        remember: "SPI has a clock, a wire for each direction, and a select for each part. It is the fastest of the three.",
        aside: ["But my board has other names on it?", "The names change from board to board. MOSI is also called COPI, or SDI on a sensor, because there it goes in. MISO is CIPO, or SDO on a sensor. CS is SS or NCS. SCK is also called SCLK. Nothing is crossed here as with TX and RX: MOSI goes to MOSI."],
      },
      {
        name: "Which one when?",
        title: "Which one do you take, and when?",
        lines: [
          "The picture has the three side by side, and below them a race of 100 bytes. On I2C the address and the ACKs take time too. On SPI one byte goes first and says what to read.",
          "<b>UART:</b> only two parts, and the wire is a little longer, such as a laptop or a radio.",
          "<b>I2C:</b> many slow sensors, and few pins to spare.",
          "<b>SPI:</b> a lot of data, fast and close by, such as an SD card.",
          "“How far” is the experience of hobbyists and no rule from a standard, and with a slower clock it gets a little further. Far away or beside a motor you need <b>RS-485</b> or <b>CAN</b>, two others made for that. CAN comes next.",
        ],
        remember: "two parts: UART. Many on two wires: I2C. Fast and close by: SPI.",
        aside: ["Is the bus of servos UART too?", `For many servos, yes: start, eight bits, stop, only that all of them take turns on one wire. A million bits a second divided by ten is 100,000 bytes, for all motors together. How fast an arm gets that way is worked out in the <a href="${FAST}">Robotics Wiki</a>.`],
      },
      {
        name: "What does the analyzer say?",
        title: "A sensor is silent. Why?",
        lines: [
          `Join a <a href="${SCOPE}?en#learn-8">logic analyzer</a>, let it trigger when SDA falls, or TX with UART, and choose UART, I2C or SPI in its program:`,
          "[well:All is well]: start, the right address, and the 9th bit is low.",
          "[rubbish:Rubbish on the screen], with UART: the baud does not fit. The narrowest bump or dip is one bit, and 1 second divided by it is the true baud.",
          "[flat:Both wires stay low]: nobody makes the 1. No pull-ups, or no volts for them.",
          "[missed:The 9th bit is high]: nobody answered. A wrong address, or a part without volts.",
          "[swapped:SDA ticks evenly]: SDA and SCL are swapped.",
        ],
        remember: "first see whether the wires move, then the start, then the address, then the 9th bit.",
        sources: [
          `I2C: 100 and 400 kbit/s, start and stop, ACK, from which volts it is a 1 or a 0, 1 and 0.3 µs, 3 mA and 0.4 V, 0.847 × R × C: <a href="${I2C}">NXP UM10204, Rev. 7</a>. The smallest pull-up is computed from it, (3.3 − 0.4) ÷ 0.003 = 967 Ω, as <a href="${PULLS}">Texas Instruments</a> does it.`,
          `0x68 and 0x69, 400 kHz, and the SPI of its sister MPU-6000 with 1 MHz, and 20 for readings, and that a part whose CS is high lets go of the wire: <a href="${MOTION}">InvenSense</a>. ESP32-S3, 45 kΩ: <a href="${BRAIN}">Espressif</a>.`,
          `UART, the lowest bit first, and the 2%: <a href="${UNO}">Microchip ATmega328P</a>, table 20-2. Baud and crossed wires: <a href="${SERIAL}">SparkFun</a>. 4.7 kΩ to begin with, and 2 to 3 m: <a href="${TWO_WIRES}">SparkFun</a>. A few feet for SPI: <a href="${SELECT}">SparkFun</a>.`,
          "Assumed: 100 pF for the wire and its pins, the “few m” of UART, and how fast a part pulls the wire down. The bits in the pictures are far slower than in truth. All other times are computed, nobody has measured them.",
        ],
      },
    ],
    practice: [
      {
        name: "Read it by eye",
        ask: "Which number was sent?",
        how: "This is UART. First leave out the start bit, then read eight bits. Do you remember what the places count? And which letter is it? A is 65, B is 66, and so on.",
        unit: "(number)",
        replies: {
          right: "Right. 1 + 2 + 16 + 64 = 83. A is 65, so 83 is 18 letters further: S.",
          turned: "That was read from the other end. UART sends the lowest first: the first data bit on the left counts 1.",
          shifted: "You have counted the start bit too. It only says “begin”. Counting starts with the bit after it.",
          swapped: "Just the other way round: you have added up the low ones. High is 1, and only those are added up.",
          wrong: "No. Write 1 or 0 into the eight boxes after the start, and below them 1, 2, 4, 8, 16, 32, 64, 128. Add up those where a 1 stands.",
          empty: "Write a number.",
        },
      },
      {
        name: "How many ms?",
        ask: "How many ms do 48 bytes take?",
        how: "A sensor sends 48 bytes each time, by UART, at 57,600 baud. 1 s = 1000 ms.",
        unit: "ms",
        replies: {
          right: "Right. 48 × 10 = 480 bits, and 480 ÷ 57600 = 0.00833 s = 8.33 ms. So it can do that 120 times a second at most.",
          eight: "Nearly! You took 8 bits for a byte. Start and stop take time too: 10.",
          seconds: "The number is right, but in seconds. Write it in ms: × 1000.",
          bytes: "No, baud counts bits, not bytes. A byte has 10 of them.",
          micro: "That is in µs. Write it in ms: divide by 1000.",
          wrong: "No. First how many bits: 48 × 10. Then divide by the baud, that gives seconds. At the end × 1000.",
          empty: "Write a number.",
        },
      },
      {
        name: "The same address",
        ask: "What do you do?",
        how: "Two motion sensors of the same kind, on the same two wires. Both have the address 0x68, and everything one reads is muddled. The data sheet says: the last bit of the address comes from the pin AD0.",
        options: ["AD0 of one of them to 3.3 V", "Pull-ups with fewer Ω", "A slower clock"],
        right: 0,
        replies: [
          "Right. Its last bit is a 1 now, so its address is 0x69. Now each can be called by itself. Where a part has no such pin, take a second I2C: an ESP32-S3 has two.",
          "No. A pull-up only makes a clean 1. Both would still answer to the same name, and speak at once.",
          "No. However slow it is, both answer to the same name, only slower. It is the names that have to differ.",
        ],
      },
      {
        name: "Nobody answers",
        ask: "What is wrong?",
        how: "A sensor is silent. Its data sheet says: with AD0 at 0 V its address is 0x68, that is 64 + 32 + 8 = 104. AD0 truly is at 0 V, and the sensor gets its 3.3 V. The analyzer shows this. First read the address: what is SDA while SCL is high? Seven bits, from 64 on.",
        options: ["The pull-ups are missing", "The program calls a wrong address", "The baud is wrong"],
        right: 1,
        replies: [
          "No. Both wires get up to a clean 1, so the pull-ups are there. Read the address: which number is it?",
          "Right. 1 1 0 1 0 0 1 is 64 + 32 + 8 + 1 = 105 = 0x69. The sensor's name is 0x68, so it keeps silent, and the 9th bit stays high. Write 0x68 into the program.",
          "No, with I2C no baud has to be agreed on: SCL gives the beat. Read the address: which number is it?",
        ],
      },
    ],
    build: [
      {
        name: "What you need",
        title: "UART by hand: what you need",
        warning: "Never let the two leads of the battery touch each other. And before you take the MOSFET, touch a water tap or some other large metal: charge from your body can kill it.",
        lines: [
          `No computer is needed. You send a letter yourself, with your finger. You know the circuit: <a href="${LEVEL}?en#build-4">two buttons on one wire, from “Logic level”</a>, and nothing changes in it. If you have taken it apart, all of it stands on the next screen once more.`,
          "The 10 kΩ hold the wire at 1, so the LED shines: that is the rest. A pressed button is a 0, and the LED goes out.",
          "The baud is in your ear: one bit for each knock, that is 1 baud. This page knocks for you, or the metronome of a phone, 60 a minute.",
          "Best is two people: one sends, the other watches the LED and writes. If you are alone, film the LED with your phone and read the film afterwards.",
        ],
      },
      {
        name: "Join it again",
        title: "The circuit: one wire, two buttons",
        lines: ["Still there? Do only the last line. The one wire is C4 to C11 and what joins it: at 1 the MOSFET lights the LED."],
        ticks: [
          "MOSFET, writing towards you: G E11, D E12, S E13.",
          "LED: short leg D12, long leg D17. 330 Ω: B17, B22.",
          "Lower rails: A13 to the − rail, A22 to the + rail. C4 to C11.",
          "10 kΩ: one leg in B11, the other in the + rail.",
          "Left button: E2, E4, F2, F4. Wire: A2 to the − rail.",
          "Right one: E7, E9, F7, F9. Wires: A7 to the − rail, D9 to D11.",
          "Holder: + to the + rail, − to the − rail, batteries last.",
          "The LED shines, and each button puts it out.",
        ],
        remember: "shining is 1, dark is 0, and at rest it is 1.",
        aside: ["The LED stays dark?", "Look in this order: is its long leg in D17? Is the 10 kΩ really in the + rail, and not in −? Does the writing on the MOSFET look towards you? Are all four batteries in the right way round?"],
      },
      {
        name: "Send a letter",
        title: "First write it, then send it",
        lines: [
          "Choose a letter: [sendH:H, 72], [sendM:M, 77] or [sendW:W, 87]. Draw ten boxes on paper, as in the picture, and write into each: will the LED shine or be dark? For example 72 = 64 + 8.",
          "[knock:Knock for me], with sound, or both take [quick:two knocks a second]. The higher tone is the start bit.",
        ],
        ticks: [
          "The ten boxes are written. (Tick this, and the picture shows the answer.)",
          "Work the left button: hold it for each 0, let go for each 1. Change exactly on the knock.",
          "The other one looks at the LED between two knocks and writes 1 or 0.",
          "Leave out start and stop, and add up the places.",
        ],
        ask: "What arrived?",
        options: ["My letter", "Something else"],
        right: 0,
        replies: [
          "Great, you have just been a UART. A brain does the very same, only with 9600 bits a second.",
          "See which box differs. All moved by one box? Then the start bit was counted too, or somebody lost the beat. All turned round? Shining is 1. Send it again.",
        ],
      },
      {
        name: "Catch a letter",
        title: "What is coming?",
        lines: [
          "Now the LED in the picture sends, and you read. This is letter {nth} of five. [another:Give me another one].",
          "First the LED shines: the rest. The first time it goes dark is the start bit. Then look once in the middle of each beat, and write it down. If you miss it, it is sent again.",
          "[knock:Let me hear the knocks], with sound, or take [quick:two bits a second].",
        ],
        ask: "Which number?",
        unit: "(number)",
        replies: {
          right: "Right! The picture shows which letter it is. You have read it from nothing but a light.",
          turned: "You have read it from the other end. The first bit after the start counts 1, the last one 128.",
          shifted: "The start bit was counted too. The places begin with the bit after it.",
          swapped: "Just the other way round: a shining LED is a 1, and only those are added up.",
          wrong: "No. Watch it again, and write once for each bit. Then leave out the start, and add up the places where a 1 stands: 1, 2, 4, 8, 16, 32, 64, 128.",
          empty: "Write a number.",
        },
      },
      {
        name: "Two different beats",
        title: "Now a wrong baud on purpose",
        lines: ["You send C, 67, but with two knocks for each bit. The other one does not know that and writes one bit at every knock. Which number will they get? First find it out on paper:"],
        ticks: [
          "Draw C as in the picture: ten wide boxes. Each lasts two knocks, so cut each into two halves.",
          "They look once in each half. After ten looks they are done, so only the first five boxes count.",
          "Below each look a 1 or a 0. The first one is their start, the next eight are their number.",
        ],
        ask: "They get",
        unit: "(number)",
        replies: {
          right: "Right, 2 + 4 + 8 + 16 = 30, and 30 is no letter. Now do it with the button: change your finger at every second knock, and let the other one write at every knock.",
          same: "It would be 67 if both had the same beat. They look twice as often, so they see each bit twice.",
          start: "Nearly! The wide start bit is seen twice too: the first time it is their start, the second time their first data bit, a 0.",
          wrong: "No. Read the looks from the left: 0, once more 0, then 1 1 1 1. The first 0 is their start. The others count 1, 2, 4, 8 and so on.",
          empty: "Write a number.",
        },
      },
      {
        name: "Is anybody there?",
        title: "As on I2C: is anybody there?",
        lines: [
          "The left button is the brain, the right one a sensor. The brain calls 0x68, 1 1 0 1 0 0 0, then 0 for write, and lets go at the 9th beat. The knock is SCL. Start and stop need two wires, so they are left out.",
          "[knock:Knock for me], with sound, or [quick:two knocks a second]. The sensor [there:answers]: right button at the 9th beat.",
        ],
        ticks: [
          "First write the nine beats, with and without an answer.",
          "Send it once without an answer, once with it.",
          "Done. Take one battery out.",
        ],
        ask: "At the 9th beat the LED shines. What does that mean?",
        options: ["The sensor is there", "Nobody answered"],
        right: 1,
        replies: [
          "No, the other way round. The brain has let go, so the 10 kΩ lift the wire to 1. An answer is a pull: the LED goes out.",
          "Right. The brain has let go and nobody pulled, so the 10 kΩ have lifted the wire to 1. An answer would have put the LED out.",
        ],
        remember: "9th bit low: somebody is there. High: nobody is.",
        sources: [
          `The circuit and its parts: <a href="${LEVEL}?en#build-6">“Logic level and pull-up”</a>. 0x68: <a href="${MOTION}">InvenSense</a>.`,
          "What the LED does is computed. Nobody has done it by hand yet.",
        ],
      },
    ],
  },
};
