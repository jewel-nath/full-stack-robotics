// The words of this lesson, in Bangla and in English. [name:words] can be pressed, {name} is a number that the picture gives back.

import { BUILD } from "./programs.js";

const ECHO = "../echo-distance/";
const LEVEL = "../logic-level/";
const RATE = "../rate-of-change/";
const BUS = "../bus/";
const MEMORY = "../memory-and-pointers/";
const MILLIS = "https://docs.arduino.cc/language-reference/en/functions/time/millis/";
const DELAY = "https://docs.arduino.cc/language-reference/en/functions/time/delay/";
const PULSE = "https://docs.arduino.cc/language-reference/en/functions/advanced-io/pulseIn/";
const STORE = "https://github.com/arduino/ArduinoCore-avr/blob/master/cores/arduino/HardwareSerial.h";
const FIFO = "https://github.com/espressif/esp-idf/blob/master/components/soc/esp32/include/soc/soc_caps.h";
const CORES = "https://docs.espressif.com/projects/esp-idf/en/stable/esp32/api-reference/system/freertos_idf.html";
const THREADS = "https://docs.python.org/3/library/threading.html";
const WOKWI = "https://wokwi.com/projects/new/esp32";
const FLASH = "https://docs.espressif.com/projects/arduino-esp32/en/latest/installing.html";
const KIT = "https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32/esp32-devkitc/user_guide.html";
const PINS = "https://docs.espressif.com/projects/esp-idf/en/stable/esp32/api-reference/peripherals/gpio.html";

/** A whole program, as it is copied. */
const listing = (source) => `<code class="listing">${source.trimEnd().replaceAll("&", "&amp;").replaceAll("<", "&lt;")}</code>`;
const DUE = listing(BUILD.board.clock.slice(BUILD.board.clock.indexOf("bool due"), BUILD.board.clock.indexOf("void setup")));

export const WORDS = {
  bn: {
    title: "একসাথে দুটো কাজ: loop আর সময়",
    names: {
      light: "আলো", program: "Program", looks: "তাকায়", button: "Button দেখে", finger: "আঙুল", horn: "Horn", round: "Round", rounds: "Round", saw: "শেষ দেখা: {n} m", crashes: "দেয়ালে ধাক্কা", halts: "দেয়ালের {n} m আগে থামে",
      due: "সময় হয়েছে!", notYet: "এখনো না: 500-এর {n}", over: "আবার 0", rest: "বাকি 49.7 দিন", beats: "কত নম্বর তাল", lateBy: "কত ms দেরি", slowed: "ms, 30 গুণ ধীরে দেখানো", echo: "echo", print: "print", waits: "অপেক্ষা",
      believes: "program যে speed বিশ্বাস করে, m/s", steady: "সত্যি: সবসময় 0.5 m/s", state: "State", stop: "Stop চাপা", goes: ["কাছে", "0.5 s", "0.3 s", "0.8 s"], oneCore: "এক core", twoCores: "core", steps: ["1. পড়ো", "2. 1 যোগ করো", "3. লেখো"], thread: "Thread {n}", holds: "হাতে: {n}", memory: "memory",
      firstRounds: "প্রথম কয়টা round", dueAt: "round-এর সময়, ms", dueWord: "1000", loose: ["ECHO-র তার", "খুলে গেছে"], forever: "অপেক্ষা, অপেক্ষা …", threeJobs: ["motion", "display", "echo"], prints: "print হয়, ms", pressed: "চেপে আছে",
    },
    kit: { board: ["ESP32 board", "বা Arduino Uno"], cable: ["USB cable", "data-ও যায় এমন"], bread: ["Breadboard", "সব জোড়া লাগে"], leds: ["3টা LED", "যেকোনো রঙ"], ohms: ["3 × 330 Ω", "LED প্রতি একটা"], key: ["Push button", "6 × 6 mm"], wires: ["9টা তার", "যেকোনো রঙ"], computer: ["Computer", "1 আর 3-এ এটাই যথেষ্ট"] },
    learn: [
      {
        name: "দেয়াল দেখবে কে?",
        title: "আলো জ্বলে-নেভে। দেয়াল দেখবে কে?",
        lines: [
          "একটা robot second-এ আধা metre যায়। ওর ছোট computer, <b>microcontroller</b>, একটা আলো জ্বালায়-নেভায়, আর দেয়াল 0.3 m-এর চেয়ে কাছে এলে robot থামায়। এই lesson-এ শিখবে দুটোই সামলাতে।",
          `সে করে এক লাইনের পরে আরেক লাইন, শেষ হলে আবার প্রথম থেকে। লাইন 2 <a href="${ECHO}?bn">distance sensor</a>-কে জিজ্ঞেস করে, আর 0.3-এর কম হলে থামায়। <code>delay(1000)</code> 1000 ms, মানে 1 second, অপেক্ষা করে। দেয়াল এখন 1.4 m দূরে।`,
        ],
        ask: "Robot কি সময়মতো থামবে?",
        options: ["হ্যাঁ, 0.3 m আগে", "হ্যাঁ, তবে একটু দেরিতে", "না, দেয়ালে ধাক্কা খাবে"],
        right: 2,
        replies: [
          "না, ধাক্কা খায়। দ্বিতীয়বার সে তাকায় 2 second পরে। ততক্ষণে 1 m গেছে, দেয়াল 0.4 m দূরে। Program ভাবে, এখনো দূরে আছে, আর আবার অপেক্ষা করে। 0.8 second পরে ধাক্কা।",
          "না, একেবারেই থামে না। দ্বিতীয়বার সে তাকায় 2 second পরে। তখন দেয়াল 0.4 m দূরে, এখনো 0.3-এর বেশি, তাই সে আবার অপেক্ষা করে। 0.8 second পরে ধাক্কা।",
          "ঠিক। দ্বিতীয়বার সে তাকায় 2 second পরে। তখন দেয়াল 0.4 m দূরে, এখনো 0.3-এর বেশি, তাই সে আবার অপেক্ষা করে। 0.8 second পরে ধাক্কা।",
        ],
        remember: "<code>delay</code> যতক্ষণ অপেক্ষা করে, program কিছু দেখেও না, আর কিছু করেও না।",
      },
      {
        name: "Round-এর পরে round",
        title: "চোখ বুজে কতদূর যায়?",
        lines: [
          "Microcontroller <code>loop()</code> করে ওপর থেকে নিচ, তারপর আবার, যতক্ষণ বিদ্যুৎ আছে। একবার পুরোটা মানে এক <b>round</b>। বেশিরভাগ লাইনে প্রায় কোনো সময়ই লাগে না। লম্বা শুধু <code>delay</code>: যেন কেউ চোখ বুজে দশ পর্যন্ত গুনছে।",
          "তাই প্রতি round-এ সে তাকায় একবার, আর মাঝখানে পড়ে দুটো delay-ই। ওগুলো ছোট করো:",
        ],
        sliders: { delay: "প্রতিটা delay" },
        formula: "চোখ বুজে {blind} m। {ends}",
        after: [
          "খুব ছোট delay-তে সে থামে, কিন্তু আলো তখন অনেক তাড়াতাড়ি জ্বলে-নেভে। দুটো কাজ একসাথে বাঁধা।",
          "600 ms-এ থামে, 500-তে না: কপাল, তাকানোটা কখন পড়ে তার ওপর।",
        ],
        remember: "<code>delay</code> থাকলে loop-এর সব কাজ একই তালে বাঁধা।",
      },
      {
        name: "ঘড়িতে এক পলক",
        title: "অপেক্ষা কোরো না, ঘড়ি দেখো",
        lines: [
          "ভাত চড়িয়ে যে সবজি কাটে, সে হাঁড়ির দিকে তাকিয়ে থাকে না। মাঝে মাঝে ঘড়ি দেখে: সময় হয়েছে? না হলে কাটতে থাকে।",
          "Chip-এরও ঘড়ি আছে: <code>millis()</code> বলে, চালু হওয়ার পরে কত ms গেছে। আলো শেষ কবে বদলেছে, সেটা থাকে <code>last</code>-এ। তাহলে কতক্ষণ আগে? <code>now - last</code>। চালাও [step:এক round]:",
        ],
        formula: "{now} − {last} = {gone} ms",
        after: [
          "উত্তর প্রায় সবসময় “এখনো না”, আর program সাথে সাথে এগিয়ে যায়। 500 হলে আলো বদলায়, জ্বলা থেকে নেভা বা উল্টো, আর <code>last</code> হয় এখনকার সময়। এক round এখানে 100 ms, যাতে দেখা যায়। আসলে অনেক কম।",
        ],
        remember: "সময় হওয়া পর্যন্ত বসে থেকো না। প্রতি round-এ জিজ্ঞেস করো, সময় হয়েছে কি না।",
        aside: ["<code>last</code> কোথায় থাকে?", `<code>loop()</code>-এর ওপরে, বাইরে। ভেতরে থাকলে প্রতি round-এ সে আবার 0 হতো। এভাবেই পরে আসবে <code>lastA</code> আর <code>lastB</code>। Type <code>uint32_t</code>: 32 bit, minus নেই, <a href="${MEMORY}?bn">“Variable, memory আর pointer”</a>-এর মতো।`],
      },
      {
        name: "দুই কাজ, দুই ঘড়ি",
        title: "এবার প্রতিটা কাজের নিজের সময়",
        lines: [
          "প্রতিটা আলোর নিজের একটা <code>last</code> আছে। <code>turnA()</code> A আলোটা বদলায়, আর <code>lastA</code>-ও লিখে রাখে। কোনো লাইন অপেক্ষা করে না। এখানে এক round-এ 7 ms ধরা, তাই second-এ প্রায় 140 বার সে দেয়ালও দেখে। দুটো তাল বেছে নাও:",
        ],
        sliders: { everyA: "আলো A", everyB: "আলো B" },
        after: [
          "তাকানোগুলো এত ঘন যে একটা ফিতার মতো দেখায়। আলো যা-ই করুক, robot থামে 0.3 m আগে।",
          "একই মুহূর্তে দুটো কাজ হচ্ছে না। হচ্ছে একটার পরে আরেকটা, কিন্তু এত তাড়াতাড়ি যে কাউকে অপেক্ষা করতে হয় না।",
        ],
        remember: "প্রতিটা কাজের নিজের সময় আছে, আর কেউ অন্যকে আটকায় না।",
        aside: ["এটা তো event loop-এর মতো?", "হ্যাঁ। Browser-ও ছোট ছোট কাজ করে একটার পরে একটা। একটা click-এর function-এ লম্বা একটা loop দিলে পুরো page আটকে যায়। একটা <code>delay</code> একইভাবে পুরো robot আটকায়।"],
      },
      {
        name: "ঘড়ি আবার 0",
        title: "49.7 দিন পরে ঘড়ি আবার 0",
        lines: [
          "<code>millis()</code> দেয় 32 bit-এর একটা সংখ্যা, <code>uint32_t</code>। সে গোনে 4,294,967,295 পর্যন্ত, মানে 49.7 দিন। তারপর আবার 0, যেমন ঘড়িতে বারোটার পরে একটা।",
          "আলো শেষ বদলেছে সেই 0-র 96 ms আগে। 500 ms গেছে কি না, সেটা দুভাবে জিজ্ঞেস করা যায়। A আগেই হিসাব করে রাখে, পরেরটা কবে: <code>next = last + 500</code>। B জিজ্ঞেস করে, কতক্ষণ হলো।",
        ],
        ask: "কোনটা ঠিক কাজ করে?",
        options: ["A: now >= next", "B: now - last >= 500", "দুটোই"],
        right: 1,
        replies: [
          "না, B। A-র last + 500 শেষ পেরিয়ে যায়, তাই next হলো 404। now তখনো 400 কোটির ওপরে, অনেক বড়, তাই A প্রতি round-এ আলো বদলায়, ঘড়ি 0 হওয়া পর্যন্ত। আর B? 500 ms পরে now-ও 404। 404 − 4,294,967,200 শূন্যের নিচে, তাই ঘড়ির এক পাক যোগ হয়, + 4,294,967,296: ঠিক 500।",
          "ঠিক। A-র last + 500 শেষ পেরিয়ে যায়, তাই next হলো 404। now তখনো 400 কোটির ওপরে, অনেক বড়, তাই A প্রতি round-এ আলো বদলায়, ঘড়ি 0 হওয়া পর্যন্ত। আর B? 500 ms পরে now-ও 404। 404 − 4,294,967,200 শূন্যের নিচে, তাই ঘড়ির এক পাক যোগ হয়, + 4,294,967,296: ঠিক 500।",
          "না, শুধু B। A-র last + 500 শেষ পেরিয়ে যায়, তাই next হলো 404। now তখনো 400 কোটির ওপরে, অনেক বড়, তাই A প্রতি round-এ আলো বদলায়, ঘড়ি 0 হওয়া পর্যন্ত। আর B? 500 ms পরে now-ও 404। 404 − 4,294,967,200 শূন্যের নিচে, তাই ঘড়ির এক পাক যোগ হয়, + 4,294,967,296: ঠিক 500।",
        ],
        remember: "জিজ্ঞেস করো কতক্ষণ হলো, কয়টা বাজে সেটা না।",
        aside: [
          "<code>uint32_t</code> শেষ পেরিয়ে গেলে কী করে?",
          "ঘড়ি যা করে। 11টা থেকে 2টা 3 ঘণ্টা: 2 − 11 = −9, আর পুরো এক পাক 12, তাই −9 + 12 = 3। <code>uint32_t</code> এটা নিজেই করে, ওর এক পাক 4,294,967,296। A-ও প্রতিবার নতুন করে হিসাব করে: <code>next = now + 500</code>।",
          "এটা চলে শুধু কারণ সংখ্যাগুলো unsigned, মানে minus ছাড়া, আর সবগুলো 32 bit। <code>int</code> উপচে পড়লে C++ কোনো কথা দেয় না।",
        ],
      },
      {
        name: "তাল সরে যায়",
        title: "একটা লাইনে তাল সরে যায়",
        lines: [
          "আলো বদলানোর কথা 500 ms পরে, কিন্তু loop জিজ্ঞেস করে round প্রতি একবার। 7 ms-এর round-এ 497-এ না, 504-এ হ্যাঁ: 4 ms দেরি।",
          "A তখন লেখে 504, তাই পরের তালে দেরি আরো 4 বাড়ে। B আগের <code>last</code>-এ 500 যোগ করে (<code>+=</code>): 500, যখন হওয়ার কথা ছিল। তাই দেরি জমে না।",
        ],
        sliders: { round: "এক round" },
        sum: [["A-র এক তাল", "{beat} ms"], ["1 ঘণ্টা: {more} ms × 7200 তাল", "{hour} s দেরি"]],
        after: ["এভাবে দেরি জমার নাম <b>drift</b>। B-র দেরি কখনো এক round-এর বেশি হয় না।"],
        remember: "<code>+=</code> তাল রাখে, <code>= now</code>-তে drift।",
        aside: ["তাহলে সবসময় +=?", "ওরও একটা ফাঁদ আছে। Program 3 second আটকে থাকলে B-র ছয়টা তাল বাকি পড়ে, আর পরের ছয়টা round-এ সে পরপর ছয়বার আলো বদলায়। ঘড়ির জন্য সেটাই ঠিক। কিন্তু যেখানে শুধু মাঝের বিরতিটা লাগে, যেমন sensor-এর দুই ডাকের মাঝে কমপক্ষে 60 ms, সেখানে নাও <code>last = now</code>।"],
      },
      {
        name: "Button-এর দেরি",
        title: "Stop button-এর কত দেরি?",
        lines: [
          "Program button দেখে round প্রতি একবার। তার ঠিক পরে চাপলে পুরো একটা round অপেক্ষা, মানে সব কাজ মিলে যতক্ষণ। আলো আর button-এর 1 ms। কাজ দাও বা সরাও:",
          "[echo:4 m দূরের দেয়ালের echo-র জন্য অপেক্ষা], 23 ms। [print:প্রতি round-এ computer-এ 48টা অক্ষর পাঠাও], 9600 baud-এ। বা [quick:115200 baud]-এ।",
        ],
        formula: "{jobs} = {all} ms, robot যায় {way} mm",
        after: [
          `অক্ষরগুলো ছোট একটা জায়গায় থেকে নিজে নিজে বেরোয়। Arduino Uno board-এ সেটা 64টা অক্ষরের: একটা লাইন সাথে সাথে ধরে যায়। কিন্তু প্রতি round-এ নতুন 48টা এলে সেটা ভরে যায়, আর print অপেক্ষা করে, যাতে পুরো round হয় 50 ms: 48 × <a href="${BUS}?bn#learn-3">10 bit</a> ÷ 9600 = 0.05 s।`,
        ],
        remember: "একটা কাজ সবচেয়ে বেশি অপেক্ষা করে পুরো এক round। তাই কোনো কাজ লম্বা হওয়া চলবে না।",
        aside: ["যোগফলে 1 আর 26 কোথা থেকে?", "1 ms আলো, ঘড়ি আর button-এর, হলুদ দাগটা। অন্য কাজের সময়ও অক্ষর বেরোতে থাকে, তাই print অপেক্ষা করে শুধু বাকিটা: 50 − 1 − 23 = 26 ms। 115200 baud-এ 48টা অক্ষর বেরিয়ে যায় 4.2 ms-এ, echo-র অপেক্ষার মধ্যেই, তাই জায়গাটা কখনো ভরে না। ESP32-তে জায়গা 128টা অক্ষরের। 9600 baud-এ সেটাও ভরে, শুধু একটু পরে।", "আর যে sensor সাড়াই দেয় না? অনেক program echo-র জন্য অপেক্ষা করে <code>pulseIn()</code> দিয়ে। কিছু বলা না থাকলে সে 1 second পর্যন্ত বসে থাকে। একটা তার খুলে গেলে robot প্রতি round-এ 1 second অন্ধ। তাই সীমা দাও: <code>pulseIn(ECHO, HIGH, 30000)</code>, মানে 30,000 µs, 30 ms।"],
      },
      {
        name: "অসমান round",
        title: "একটা round লম্বা হলে speed কত?",
        lines: [
          `Robot নিজের speed জানে চাকা থেকে: শেষবারের পরে কতটা পথ গেছে ÷ <a href="${RATE}?bn">কতক্ষণে</a>। এই program দেখে প্রতি 10 ms-এ, তাই সোজা 10 দিয়ে ভাগ করে।`,
          "Robot সমান speed-এ চলে: 10 ms-এ 5 mm, মানে 0.5 m/s। একবার কিছু একটা আটকে দেয়, আর সেই round-এ লাগে 60 ms।",
        ],
        ask: "তখন program কত speed বিশ্বাস করে?",
        options: ["0.5 m/s, আগের মতোই", "0.08 m/s", "3 m/s"],
        right: 2,
        replies: [
          "না, 3 m/s। 60 ms-এ সে গেছে 30 mm, আর 30 ÷ 10 = 3 mm প্রতি ms, মানে 3 m/s। সত্যির 6 গুণ। যে program speed ধরে রাখে, সে এখন অকারণে জোরে brake করবে।",
          "না, উল্টো: 3 m/s। 60 ms-এ সে গেছে 30 mm, কিন্তু ভাগ হলো 10 দিয়ে: 30 ÷ 10 = 3 mm প্রতি ms, মানে 3 m/s। সত্যির 6 গুণ।",
          "ঠিক। 60 ms-এ সে গেছে 30 mm, আর 30 ÷ 10 = 3 mm প্রতি ms, মানে 3 m/s। সত্যির 6 গুণ। যে program speed ধরে রাখে, সে এখন অকারণে জোরে brake করবে।",
        ],
        remember: "Round কখনো পুরো সমান হয় না, এর নাম jitter। তাই ভাগ দাও সত্যি যতটা সময় গেছে তা দিয়ে।",
        aside: ["ঠিক করবে কীভাবে?", "সময়টা মেপে নাও: [measured:<code>now - last</code> দিয়ে ভাগ]। আগের মতো: [assumed:10 দিয়ে ভাগ]।", "মাপা সময়কে program-এ প্রায়ই বলে <code>dt</code>। তবু round যত সমান, তত ভালো: 60 ms ধরে robot speed ঠিক করতেও পারে না। পরে PID আর “Sampling আর delay”-তে এটা আবার আসবে।"],
      },
      {
        name: "লম্বা কাজ, ছোট টুকরো",
        title: "লম্বা একটা কাজ, ছোট ছোট টুকরোয়",
        lines: [
          "দেয়ালের কাছে robot থেমে 0.5 s অপেক্ষা করে, 0.3 s পথ খোঁজে (scan), 0.8 s ধরে ঘোরে। [delays:তিনটা delay] দিয়ে এটা একটানা একটা কাজ। [states:টুকরো করে] program শুধু মনে রাখে এখন কী করছে, মানে ওর <b>state</b>, আর কখন থেকে।",
          "<code>go(TURN)</code> ঘোরা শুরু করায়, আর লেখে নতুন <code>state</code>, আর <code>since</code>-এ সময়। প্রতি round-এ প্রশ্ন একটাই: পরেরটার সময় হয়েছে? অপেক্ষা, খোঁজা বা ঘোরার মধ্যে চাপো [stop:Stop!], দুভাবেই:",
        ],
        formula: "Motor থামে {late} ms পরে",
        after: ["কয়েকটা state আর মাঝের তীর মিলে হয় <b>state machine</b>। Stop button-এর লাইন কোনো state-এর ভেতরে না, তাই সবটাতেই কাজ করে। Motor তারপর বন্ধই থাকে।"],
        remember: "লম্বা কাজকে state-এ ভাগ করো। প্রতি round শুধু জিজ্ঞেস করে, এগোনোর সময় হয়েছে কি না।",
        aside: ["<code>go()</code>-র ভেতরে কী আছে?", "<code>go(TURN)</code>-এ তিনটা লাইন: <code>turn();</code>, <code>state = TURN;</code> আর <code>since = millis();</code>। <code>turn()</code> শুধু motor ঘোরানো শুরু করায়, আর motor চলে, যতক্ষণ না পরের state অন্য কিছু বলে। <code>==</code> জিজ্ঞেস করে দুটো সমান কি না, <code>&amp;&amp;</code> মানে “আর”। State-গুলো শুধু নাম দেওয়া সংখ্যা: 0, 1, 2, 3।", "<code>motorsOff()</code> motor বন্ধ করে, আর state-কে করে <code>OFF</code>। সেই state-এর কোনো লাইন এখানে নেই, তাই robot থেমেই থাকে।"],
      },
      {
        name: "সত্যিই একসাথে?",
        title: "দুই thread: সত্যিই একসাথে?",
        lines: [
          "<b>Thread</b> হলো একটা program-এর ভেতরে কাজের একটা ধারা, আর দুটো thread-এর memory একই। এক <b>core</b>, মানে chip-এর যে অংশ লাইনগুলো করে, তাদের চালায় পালা করে। ESP32-র core দুটো: সত্যিই একসাথে।",
          "দুজনেই একই <code>count</code>-এ 1 যোগ করবে। Chip-এর কাছে সেটা তিন ধাপ: পড়ো, যোগ করো, লেখো। যেকোনো ক্রমে চালাও [a:A-র এক ধাপ], [b:B-র এক ধাপ], বা [again:আবার শুরু]। একটা যোগ হারাতে পারো?",
        ],
        formula: "A-র হাতে {a}, B-র হাতে {b}, count = {count}",
        after: ["আমরা C++-এ চালিয়েছি, দুজনে 100,000 করে, আটবার। 200,000-এর জায়গায় হয়েছে 117,260 থেকে 154,303। দ্রুততর program চাইলে (<code>-O2</code>) কিছুই হারায়নি। সেটা কপাল, কেউ কথা দেয়নি।"],
        remember: "A লেখার আগেই B পড়লে একটা যোগ হারায়। এক loop-এ এটা হয় না।",
        aside: ["আর Python-এ?", "সাধারণ Python এক সময়ে একটাই thread চালায়। তবু পড়া আর লেখার মাঝখানে পালা বদলাতে পারে। আমাদের computer-এ Python 3.12 আর 3.14-তে <code>count += 1</code> কিছু হারায়নি, <code>count = one_more(count)</code> কয়েকবার হারিয়েছে। কেউ কোনো কথা দেয় না।", "সমাধান হলো একবারে একজনকে ঢুকতে দেওয়া। সেটা আসবে “RTOS কীভাবে সময় ভাগ করে”-তে।"],
        sources: [
          `প্রায় 50 দিন পরে 0: <a href="${MILLIS}">Arduino, millis</a>। 49.7 হিসাব করা: 4,294,967,296 ms। Delay-র সময় কোনো sensor পড়া হয় না: <a href="${DELAY}">Arduino, delay</a>। 1 second পর্যন্ত অপেক্ষা: <a href="${PULSE}">Arduino, pulseIn</a>।`,
          `64টা অক্ষরের জায়গা: <a href="${STORE}">Arduino Uno-র code</a>। ESP32-তে 128: <a href="${FIFO}">Espressif</a>। Echo-র 23 ms আর print-এর 50 ms হিসাব করা।`,
          `ESP32-র দুটো core: <a href="${CORES}">Espressif</a>। এক সময়ে একটা thread: <a href="${THREADS}">Python</a>। যোগ হারানোর সংখ্যাগুলো আমরা একটাই computer-এ মেপেছি, g++ 13.3 আর Python দিয়ে।`,
          "ধরে নেওয়া: robot-এর 0.5 m/s, সাথে সাথে থামা, 7 ms-এর round, আলো আর button-এর 1 ms, আর চারটা state-এর সময়।",
        ],
      },
    ],
    practice: [
      {
        name: "ফাঁকটা কার?",
        ask: "Program বারবার button দেখে, কিন্তু মাঝে মাঝে 0.4 s ধরে একদম না। কোন লাইনের দোষ?",
        how: "ফাঁকটা কতক্ষণ পরপর আসে?",
        options: ["turnA(), 500 ms পরপর", "horn(), 2000 ms পরপর", "motorsOff()"],
        right: 1,
        replies: [
          "না। turnA আসে 500 ms পরপর, ফাঁক আসে 2 s পরপর। আর আলো বদলানোর বেশিরভাগ সময় কোনো ফাঁকই নেই।",
          "ঠিক। ফাঁক আর horn দুটোই 2 s পরপর। horn()-এর ভেতরে নিশ্চয়ই একটা delay(400) আছে। Button তখন চাপলে কেউ দেখে না, আর আলোও দেরিতে বদলায়।",
          "না। Button চাপা না হলে motorsOff() চলেই না। ফাঁক আসে 2 s পরপর। আর কে আসে 2 s পরপর?",
        ],
      },
      {
        name: "কত দেরি?",
        ask: "এই আলো 1000 ms পরপর বদলানোর কথা। Loop-এর এক round-এ লাগে 30 ms। 100 তাল পরে সে কত ms পিছিয়ে?",
        how: "সে বদলাতে পারে শুধু round-এর সময়ে: 30, 60, 90 … 1000 কি ওখানে আছে?",
        unit: "ms",
        replies: {
          right: "ঠিক। 1000-এর পরে প্রথম round 34 × 30 = 1020 ms-এ। প্রতি তালে 20 ms দেরি, 100 তালে 2000 ms, মানে 2 s। last += 1000 লিখলে দেরি জমতো না।",
          once: "এটা এক তালের দেরি। last = now-তে প্রতিটা তাল আগেরটার দেরি থেকেই শুরু হয়। তাহলে 100 তালে?",
          beat: "এটা তালের দৈর্ঘ্য। প্রশ্ন হলো, 1000-এর চেয়ে কত বেশি, আর সেটা 100 বার।",
          seconds: "সংখ্যাটা second-এ ঠিক। ms-এ লেখো।",
          round: "না, প্রতি তালে পুরো এক round দেরি হয় না। 1000-এর পরে প্রথম 30-এর গুণিতক কোনটা?",
          wrong: "না। 30, 60, 90 … এভাবে গেলে 1000-এর ঠিক পরে কোনটা? 1000 থেকে সেটা কত দূরে? সেটা 100 বার।",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "চিরকাল অপেক্ষা",
        ask: "একটা লাইন robot-কে চিরকাল আটকে রাখতে পারে। কোনটা?",
        how: "Program distance sensor-কে একটা ডাক দিতে বলে, তারপর echo-র জন্য বসে। <code>digitalRead(ECHO)</code> একটা pin পড়ে: <code>HIGH</code> বা <code>LOW</code>। ECHO-র তার খুলে গেছে, আর ধরো pin-টা LOW-তেই পড়ে আছে।",
        options: ["লাইন 2, delayMicroseconds", "লাইন 4, while", "লাইন 5, micros"],
        right: 1,
        replies: [
          "না, এটা অপেক্ষা করে ঠিক 10 µs, তারপর এগোয়। কোন লাইনের কোনো শেষ লেখা নেই?",
          "ঠিক। ECHO কখনো HIGH না হলে while কখনো শেষ হয় না, আর stop button-ও কেউ দেখে না। অপেক্ষার একটা সীমা দাও: 30 ms গেলে এগিয়ে যাও, আর ধরে নাও sensor কিছু বলেনি।",
          "না, এটা শুধু ঘড়ি পড়ে, আর সাথে সাথে এগোয়। কোন লাইনের কোনো শেষ লেখা নেই?",
        ],
      },
      {
        name: "সবচেয়ে বেশি দেরি",
        ask: "এই loop-এর তিন কাজে লাগে 6, 14 আর 25 ms। Stop button সবচেয়ে বেশি কত ms অপেক্ষা করে?",
        how: "Button দেখা হয় প্রতি round-এর শুরুতে। আঙুল চাপে ঠিক তার পরে।",
        unit: "ms",
        replies: {
          right: "ঠিক, 6 + 14 + 25 = 45 ms, পুরো এক round। Echo-র জন্য বসে না থেকে প্রতি round-এ শুধু জিজ্ঞেস করলে, এসেছে কি না, থাকে প্রায় 20।",
          mean: "এটা গড়, যদি যেকোনো সময় চাপা হয়। প্রশ্ন সবচেয়ে খারাপটা: ঠিক দেখার পরেই চাপা।",
          largest: "এটা শুধু সবচেয়ে লম্বা কাজটা। কিন্তু ঠিক দেখার পরে চাপলে তিনটাই পেরোতে হয়।",
          wrong: "না। দেখার ঠিক পরে চাপলে পরের দেখা পর্যন্ত তিনটা কাজই শেষ হতে হয়। যোগ করো।",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
    ],
    build: [
      {
        name: "যা লাগবে",
        title: "তিনটা আলো আর একটা button",
        lines: [
          "আগে <code>delay</code> দিয়ে একটা program: button কত দেরিতে সাড়া পাবে, আগে বলো, তারপর মাপো। তারপর সেটা ঠিক করো। তিনটা উপায় আছে, একটা নাও:",
          `1. শুধু browser, সবচেয়ে সহজ: <a href="${WOKWI}">Wokwi</a> একটা ESP32 board আঁকে আর তার program চালায়, account ছাড়াই। প্রথমবার হলে এটা নাও।<br>2. ছবির জিনিসগুলো, সত্যিকারের <b>ESP32 board</b> সহ। আগে <a href="${FLASH}">Arduino IDE সাজাও</a>, যেটা program-কে board-এ তোলে।<br>3. তোমার computer-এ <a href="https://www.python.org/downloads/">Python</a>: একটা window-তে তিনটা আলো, আর space bar হলো button।`,
          "LED-তে যায় (3.3 V − 2 V) ÷ 330 Ω = 0.0039 A, মানে 3.9 mA। Arduino Uno-র pin দেয় 5 V, তাই 9.1 mA। LED সয় 20 mA, তাই দুটোই চলে।",
        ],
        warning: "প্রতিটা LED-র নিজের 330 Ω লাগবেই। বিদ্যুৎ আসে শুধু USB cable থেকে, আর জোড়া লাগানোর সময় সেটা খোলা থাকে।",
      },
      {
        name: "জোড়া লাগানো",
        title: "এবার জোড়া লাগাও",
        lines: [
          `Wokwi: [parts:part-গুলো copy করো], diagram.json-এ আগের সব মুছে বসাও। Python: এগিয়ে যাও। Board: একই নম্বরের F থেকে J <a href="${LEVEL}?bn#build-2">ভেতরে জোড়া</a>, আর লম্বা − rail পুরোটাই একটা।`,
        ],
        ticks: [
          "USB cable খোলো।",
          "GND থেকে তার, ওপরের − rail-এ।",
          "তিনটা 330 Ω: H2 থেকে H6, H10 থেকে H14, H18 থেকে H22।",
          "তিনটা LED। লম্বা পা F6, F14, F22-তে। খাটো পা F8, F16, F24-তে।",
          "খাটো পা থেকে − rail-এ: তার J8, J16 আর J24 থেকে।",
          "Button, মাঝের খাঁজের ওপর: E26, E28, F26, F28। তার J28 থেকে − rail-এ।",
          "চারটা তার: 18 থেকে J2, 19 থেকে J10, 21 থেকে J18, 23 থেকে J26।",
          "প্রতিটা তার ছবির সাথে মেলাও। তারপর USB cable লাগাও।",
        ],
        aside: ["Arduino Uno? আর কেন ঠিক এই pin-গুলো?", "Arduino Uno: 18, 19, 21, 23-এর জায়গায় নাও 8, 9, 10, 7, আর program-এর প্রথম লাইনেও তাই লেখো।", `Button-এর resistor লাগে না: pin-এর ভেতরের <a href="${LEVEL}?bn#learn-8">pull-up</a> তাকে 1-এ রাখে। চাপলে 0।`, "চালু হওয়ার সময় ESP32 তাকায় 0, 2, 5, 12 আর 15 নম্বর pin-এ, তাই ওখানে কিছু ঝোলানো ভালো না। আর 34 থেকে 39-এর ভেতরে pull-up নেই, তাই button-এর জন্য চলে না।"],
      },
      {
        name: "Delay দিয়ে",
        title: "আগে delay দিয়ে",
        lines: [
          "<code>look()</code> button দেখে: চাপা থাকলে C জ্বলে, নইলে নেভে। এক দেখা থেকে পরের দেখা পর্যন্ত সবচেয়ে লম্বা অপেক্ষাটাও সে print করে, ms-এ। <code>turn(A)</code> আলো A বদলায়।",
          "আগে কাগজে লেখো: কত print হবে? তারপর copy করো: [board:board বা Wokwi-র জন্য], বা [python:Python-এর জন্য]।",
        ],
        ticks: [
          "Wokwi-তে: sketch.ino-তে আগের সব মুছে বসাও, আর সবুজ button চাপো। Python-এ: lights.py নামে রাখো, আর terminal-এ লেখো <code>python lights.py</code>।",
          "বা board-এ: Arduino IDE-র খালি জানালায় বসাও, board আর port বেছে Upload চাপো। Tools-এ Serial Monitor খোলো, 115200 baud।",
          "Button (বা space bar) একবার শুধু টোকা দাও, তারপর 3 s চেপে রাখো। C-কে দেখো।",
        ],
        ask: "সবচেয়ে বড় যে সংখ্যা print হলো:",
        unit: "ms",
        replies: {
          right: "ঠিক, প্রায় 1200: দুটো delay, তারপর আবার দেখা। মাঝখানের ছোট টোকা কেউ দেখেই না, আর C নেভেও দেরিতে।",
          once: "এক delay-তে 600। কিন্তু দুই দেখার মাঝে delay দুটো। সংখ্যাটা কি আরো বড় হয় না?",
          early: "এত ছোট শুধু একদম শুরুতে হতে পারে। কয়েক second অপেক্ষা করো, শেষ সংখ্যাটা নাও।",
          wrong: "দুই দেখার মাঝে delay দুটো, 600 + 600। তোমার সংখ্যা তার কাছাকাছি না হলে দেখো পুরো program-টা বসেছে কি না।",
          empty: "একটা সংখ্যা লেখো।",
        },
        aside: ["কিছু জ্বলে না? আর পুরো program", "একটা আলো না জ্বললে: LED-টা উল্টে বসাও। তারপর দেখো, তার আর resistor-এর পা একই নম্বরে কি না, আর LED-র লম্বা পা আর resistor-এর অন্য পা একই নম্বরে কি না। কোনোটাই না জ্বললে: GND-র তার, আর Upload শেষ হয়েছে কি না।", "Board বা Wokwi-র জন্য:", listing(BUILD.board.waits), "Python-এর জন্য। Linux-এ আগে python3-tk লাগতে পারে:", listing(BUILD.python.waits)],
      },
      {
        name: "Delay ছাড়া",
        title: "এবার ঠিক করো",
        lines: [
          `<code>due(lastA, 500)</code> জিজ্ঞেস করে A-র সময় হয়েছে কি না। হলে <code>lastA</code>-কে 500 এগিয়ে দেয়। সেটা সে পারে, কারণ <code>lastA</code> পায় <a href="${MEMORY}?bn#learn-6">reference</a> হিসেবে। Python-এ একই কথা লেখা দুটো <code>if</code> দিয়ে।`,
          "আগে নিজে চেষ্টা করো, Learn-এর 3 আর 4 নম্বর screen-এর মতো। কাগজে লেখো: এবার সবচেয়ে লম্বা অপেক্ষা কত? তারপর আমাদেরটা copy করো: [board:board বা Wokwi-র জন্য], বা [python:Python-এর জন্য]।",
        ],
        ticks: [
          "আগেরটার জায়গায় বসাও, আর চালাও।",
          "A আর B আলাদা তালে চলে: A 500 ms পরপর বদলায়, B 300।",
          "টোকা দাও। এবার C ছোট টোকাতেও জ্বলে।",
        ],
        ask: "সবচেয়ে বড় যে সংখ্যা print হলো:",
        unit: "ms",
        replies: {
          right: "ঠিক, 1 বা কয়েক ms। আগে ছিল 1200। দুটো আলো, একটা button, আর কেউ কাউকে আটকায় না।",
          old: "এটা আগের program-এর সংখ্যা। নতুনটা সত্যিই চলছে তো?",
          wrong: "এত লম্বা হওয়ার কথা না, এখানে কেউ অপেক্ষা করে না। Loop-এ কি এখনো কোনো delay আছে?",
          empty: "একটা সংখ্যা লেখো।",
        },
        aside: ["<code>due()</code> দেখতে কেমন? আর পুরো program", "প্রথম লাইন: এখনো সময় না হলে উত্তর না, <code>false</code>। হলে <code>last</code>-এ <code>every</code> যোগ হয়, আর উত্তর হ্যাঁ:", DUE, "পুরোটা, board বা Wokwi-র জন্য:", listing(BUILD.board.clock), "Python-এর জন্য:", listing(BUILD.python.clock)],
      },
      {
        name: "একটা ধীর কাজ",
        title: "আর একটা কাজ যদি ধীর হয়?",
        lines: [
          "একদিন এমন একটা কাজ আসবেই যেটা সময় নেয়, যেমন echo-র অপেক্ষা। এখানে সেটার জায়গায় loop-এর শেষে আছে <code>delay(30)</code>।",
          "আগে কাগজে লেখো: সবচেয়ে লম্বা অপেক্ষা কত? আর আলো দুটো কি তাল রাখবে? তারপর copy করো: [board:board বা Wokwi-র জন্য], বা [python:Python-এর জন্য]।",
        ],
        ticks: ["আগেরটার জায়গায় বসাও, আর চালাও।", "টোকা দাও, আর C-কে দেখো। আঙুল কি দেরিটা টের পায়?"],
        ask: "সবচেয়ে বড় যে সংখ্যা print হলো:",
        unit: "ms",
        replies: {
          right: "ঠিক, প্রায় 30: round যত লম্বা, অপেক্ষা তত লম্বা। আঙুল এটা টের পায় না, আর last += 500-এর জন্য আলোও তাল রাখে। এখন তোমার program একসাথে কয়েকটা কাজ সামলায়।",
          before: "এটা ধীর কাজটা ছাড়া। Loop-এর শেষে delay(30) আছে তো?",
          wrong: "না। দুই দেখার মাঝে এখন একটা delay(30), তাই প্রায় 30 হওয়ার কথা। পুরো program-টা কি বসেছে?",
          empty: "একটা সংখ্যা লেখো।",
        },
        aside: [
          "Drift নিজের চোখে দেখবে?",
          "Board-এর program-এ <code>due</code>-এর ভেতরে <code>last += every</code>-এর জায়গায় লেখো <code>last = millis()</code>। A-র 60টা বদল stopwatch-এ মাপো। আগে লাগতো 30 s। এখন এক তাল 17 round, 17 × 30 = 510 ms, তাই 60 তালে অন্তত 30.6 s।",
          "পুরো program, board বা Wokwi-র জন্য:", listing(BUILD.board.slow), "Python-এর জন্য:", listing(BUILD.python.slow),
        ],
        sources: [
          `Board-এর pin: <a href="${KIT}">Espressif, DevKitC V4</a>। Pull-up কোথায় নেই: <a href="${PINS}">Espressif, GPIO</a>। LED-র 2 V ধরে নেওয়া, 3.9 আর 9.1 mA হিসাব করা।`,
          "তিনটা program আমরা চালিয়েছি Wokwi-তে, g++-এ একটা নকল board দিয়ে, আর Python 3.14-এ Windows-এ। Wokwi print করেছে 1200, 1 আর 30। Python করেছে 1203, 6 আর 34 পর্যন্ত। সত্যিকারের board-এ এখনো কেউ চালায়নি।",
        ],
      },
    ],
  },

  en: {
    title: "Two jobs at once: loops and time",
    names: {
      light: "Light", program: "Program", looks: "Looks", button: "Button seen", finger: "Finger", horn: "Horn", round: "Rounds", rounds: "Rounds", saw: "last seen: {n} m", crashes: "It hits the wall", halts: "It stops at {n} m",
      due: "due!", notYet: "not yet: {n} of 500", over: "0 again", rest: "the other 49.7 days", beats: "beats", lateBy: "how late, ms", slowed: "ms, shown 30 times slower", echo: "echo", print: "print", waits: "waits",
      believes: "the speed that the program believes, m/s", steady: "in truth: always 0.5 m/s", state: "State", stop: "Stop pressed", goes: ["near", "0.5 s", "0.3 s", "0.8 s"], oneCore: "one core", twoCores: "core", steps: ["1. read", "2. add 1", "3. write"], thread: "Thread {n}", holds: "holds {n}", memory: "memory",
      firstRounds: "the first rounds", dueAt: "when the rounds are, ms", dueWord: "1000", loose: ["the wire of ECHO", "has come loose"], forever: "waits and waits …", threeJobs: ["motion", "display", "echo"], prints: "it prints, ms", pressed: "held down",
    },
    kit: { board: ["ESP32 board", "or an Arduino Uno"], cable: ["USB cable", "one that carries data"], bread: ["Breadboard", "where all is joined"], leds: ["3 LEDs", "of any colour"], ohms: ["3 × 330 Ω", "one for each LED"], key: ["Push button", "6 × 6 mm"], wires: ["9 wires", "of any colour"], computer: ["Computer", "enough for 1 and 3"] },
    learn: [
      {
        name: "Who watches the wall?",
        title: "Who watches the wall?",
        lines: [
          "A robot drives half a metre in a second. Its small computer, the <b>microcontroller</b>, blinks a light, and stops the robot when a wall is nearer than 0.3 m. This lesson teaches how to manage both.",
          `It does its program line by line, and after the last line it begins again. Line 2 asks the <a href="${ECHO}?en">distance sensor</a> once, and stops if it is below 0.3. <code>delay(1000)</code> waits for 1000 ms, that is 1 second. The wall is 1.4 m away now.`,
        ],
        ask: "Does the robot stop in time?",
        options: ["Yes, at 0.3 m", "Yes, but a little late", "No, it hits the wall"],
        right: 2,
        replies: [
          "No, it hits the wall. It looks for the second time after 2 seconds. By then it has gone 1 m, and the wall is 0.4 m away. Still far enough, says the program, and waits again. After 0.8 seconds more it hits.",
          "No, it does not stop at all. It looks for the second time after 2 seconds. Then the wall is 0.4 m away, still more than 0.3, so it waits again. After 0.8 seconds more it hits.",
          "Right. It looks for the second time after 2 seconds. Then the wall is 0.4 m away, still more than 0.3, so it waits again. After 0.8 seconds more it hits.",
        ],
        remember: "While <code>delay</code> waits, the program sees nothing and does nothing.",
      },
      {
        name: "Round after round",
        title: "How far does it drive blind?",
        lines: [
          "A microcontroller does <code>loop()</code> from top to bottom, and then again, without end. Once through is one <b>round</b>. Most lines take almost no time. Only <code>delay</code> is long, like counting to ten with eyes shut.",
          "So it looks once in each round, and both delays lie in between. Make them shorter:",
        ],
        sliders: { delay: "Each delay" },
        formula: "{blind} m blind. {ends}",
        after: [
          "With very short delays it stops, but the light blinks much too fast. Both are tied together.",
          "At 600 ms it stops, at 500 not: luck in when it looks.",
        ],
        remember: "With <code>delay</code>, all jobs share one rhythm.",
      },
      {
        name: "A glance at the clock",
        title: "Do not wait, look at the clock",
        lines: [
          "Whoever cuts vegetables while the rice cooks does not stare at the pot. They glance at the clock now and then: is it time? If not, they go on cutting.",
          "The chip has a clock too: <code>millis()</code> says how many ms have passed since it was switched on. When the light last turned stands in <code>last</code>. So how long ago was that? <code>now - last</code>. Go on [step:one round]:",
        ],
        formula: "{now} − {last} = {gone} ms",
        after: [
          "The answer is almost always “not yet”, and the program goes on at once. At 500 the light turns, on or off, and <code>last</code> becomes the time now. One round is 100 ms here, so that one can see it. In truth it is far less.",
        ],
        remember: "Do not sit until it is time. Ask in every round whether it is time.",
        aside: ["Where does <code>last</code> live?", `Above <code>loop()</code> and outside of it. Inside, it would be 0 again in every round. <code>lastA</code> and <code>lastB</code> will stand there too. The type is <code>uint32_t</code>: 32 bits and no minus, as in <a href="${MEMORY}?en">“Variables, memory and pointers”</a>.`],
      },
      {
        name: "Two jobs, two clocks",
        title: "Now each job has its own time",
        lines: [
          "Each light has a <code>last</code> of its own. <code>turnA()</code> turns light A, and writes down <code>lastA</code> too. No line waits. One round is taken as 7 ms here, so about 140 times a second it looks at the wall as well. Choose two rhythms:",
        ],
        sliders: { everyA: "Light A", everyB: "Light B" },
        after: [
          "The looks are so close that they seem to be one band. Whatever the lights do, the robot stops at 0.3 m.",
          "These are not two things at the same moment. It is one after the other, but so quickly that nobody has to wait.",
        ],
        remember: "Each job has a time of its own, and none holds up the others.",
        aside: ["Is this not like an event loop?", "Yes. A browser too does small jobs one after the other. A long loop in the function of a click freezes the whole page. One <code>delay</code> freezes the whole robot in the same way."],
      },
      {
        name: "The clock is at 0 again",
        title: "After 49.7 days the clock is at 0 again",
        lines: [
          "<code>millis()</code> gives a number of 32 bits, a <code>uint32_t</code>. It counts up to 4,294,967,295, that is 49.7 days. Then it is 0 again, as on a clock one comes after twelve.",
          "The light last turned 96 ms before that 0. Whether 500 ms have passed can be asked in two ways. A works out beforehand when the next time is: <code>next = last + 500</code>. B asks how long it has been.",
        ],
        ask: "Which one works?",
        options: ["A: now >= next", "B: now - last >= 500", "Both"],
        right: 1,
        replies: [
          "No, B. For A, last + 500 goes past the end, so next is 404. But now is still above 4 billion, far larger, so A turns the light in every round until the clock is at 0. And B? After 500 ms now is 404 too. 404 − 4,294,967,200 is below 0, so once round the clock is added, + 4,294,967,296: just 500.",
          "Right. For A, last + 500 goes past the end, so next is 404. But now is still above 4 billion, far larger, so A turns the light in every round until the clock is at 0. And B? After 500 ms now is 404 too. 404 − 4,294,967,200 is below 0, so once round the clock is added, + 4,294,967,296: just 500.",
          "No, only B. For A, last + 500 goes past the end, so next is 404. But now is still above 4 billion, far larger, so A turns the light in every round until the clock is at 0. And B? After 500 ms now is 404 too. 404 − 4,294,967,200 is below 0, so once round the clock is added, + 4,294,967,296: just 500.",
        ],
        remember: "Ask how long it has been, not what time it is.",
        aside: [
          "What does a <code>uint32_t</code> do past its end?",
          "What a clock does. From 11 to 2 it is 3 hours: 2 − 11 = −9, and once round is 12, so −9 + 12 = 3. A <code>uint32_t</code> does this by itself, and once round is 4,294,967,296 for it. A too reckons anew each time: <code>next = now + 500</code>.",
          "This works only because the numbers are unsigned, that is without a minus, and all have 32 bits. When an <code>int</code> overflows, C++ promises nothing.",
        ],
      },
      {
        name: "The beat slips",
        title: "With one line the beat slips",
        lines: [
          "The light should turn after 500 ms, but the loop asks once in a round. With 7 ms: not yet at 497, yes at 504, 4 ms late.",
          "A then writes down 504, so the next beat is late by 4 more. B adds 500 to the old <code>last</code> (<code>+=</code>): 500, when it should have been. So nothing adds up.",
        ],
        sliders: { round: "One round" },
        sum: [["One beat of A", "{beat} ms"], ["An hour: {more} ms × 7200 beats", "{hour} s late"]],
        after: ["Lateness that adds up is called <b>drift</b>. B is never more than one round late."],
        remember: "<code>last += 500</code> keeps the beat, <code>last = now</code> drifts.",
        aside: ["So always +=?", "It has a trap of its own. If the program is held up for 3 seconds, B is six beats behind, and in the next six rounds it turns the light six times in a row. For a clock that is right. But where only the pause counts, such as at least 60 ms between two calls of a sensor, take <code>last = now</code>."],
      },
      {
        name: "How late the button is",
        title: "How late is the stop button?",
        lines: [
          "The program looks at the button once in each round. Whoever presses just after that waits for a whole round, as long as all its jobs together. Lights and button take 1 ms. Put jobs in or take them out:",
          "[echo:Wait for the echo of a wall 4 m away], 23 ms. [print:Send 48 letters to the computer in every round], at 9600 baud. Or at [quick:115200 baud].",
        ],
        formula: "{jobs} = {all} ms, the robot goes {way} mm",
        after: [
          `The letters leave by themselves from a small store. On an Arduino Uno board it holds 64: one line fits in at once. But with 48 new ones in every round it fills up, and print waits until the whole round is 50 ms: 48 × <a href="${BUS}?en#learn-3">10 bits</a> ÷ 9600 = 0.05 s.`,
        ],
        remember: "At worst a job waits for one whole round. So no job may be long.",
        aside: ["Where do the 1 and the 26 in the sum come from?", "The 1 ms is for the lights, the clock and the button, the yellow stripe. Letters leave during the other jobs too, so print waits only for the rest: 50 − 1 − 23 = 26 ms. At 115200 baud 48 letters leave in 4.2 ms, while the program waits for the echo, so the store never fills. An ESP32 has room for 128 letters. At 9600 baud that fills too, only a little later.", "And a sensor that never answers? Many programs wait for the echo with <code>pulseIn()</code>. If nothing else is said, it sits there for up to 1 second. One loose wire, and the robot is blind for 1 second in every round. So set a limit: <code>pulseIn(ECHO, HIGH, 30000)</code>, that is 30,000 µs, 30 ms."],
      },
      {
        name: "An uneven round",
        title: "How fast is it, if one round is longer?",
        lines: [
          `A robot knows its speed from its wheels: how far it has gone since the last time ÷ <a href="${RATE}?en">how long that took</a>. This program looks every 10 ms, so it simply divides by 10.`,
          "The robot drives at an even speed: 5 mm in 10 ms, that is 0.5 m/s. Once something holds the program up, and that round takes 60 ms.",
        ],
        ask: "Which speed does the program believe then?",
        options: ["0.5 m/s, as before", "0.08 m/s", "3 m/s"],
        right: 2,
        replies: [
          "No, 3 m/s. In 60 ms it has gone 30 mm, and 30 ÷ 10 = 3 mm in a ms, that is 3 m/s. It is 6 times the truth. A program that holds the speed would now brake hard for nothing.",
          "No, the other way round: 3 m/s. In 60 ms it has gone 30 mm, but that was divided by 10: 30 ÷ 10 = 3 mm in a ms, that is 3 m/s. It is 6 times the truth.",
          "Right. In 60 ms it has gone 30 mm, and 30 ÷ 10 = 3 mm in a ms, that is 3 m/s. It is 6 times the truth. A program that holds the speed would now brake hard for nothing.",
        ],
        remember: "Rounds are never quite even, which is called jitter. So divide by the time that has truly passed.",
        aside: ["How is it mended?", "Measure the time: [measured:divide by <code>now - last</code>]. As before: [assumed:divide by 10].", "In programs the measured time is often called <code>dt</code>. Still, the more even the rounds, the better: for 60 ms the robot cannot correct its speed either. This comes back later, in PID and in “Sampling and delay”."],
      },
      {
        name: "A long job in small pieces",
        title: "A long job in small pieces",
        lines: [
          "At a wall the robot stops and waits for 0.5 s, scans for a way for 0.3 s, and turns for 0.8 s. With [delays:three delays] this is one long job. [states:In pieces], the program only remembers what it is doing now, its <b>state</b>, and since when.",
          "<code>go(TURN)</code> starts the turning, and writes down the new <code>state</code>, and the time in <code>since</code>. Each round has one question: is it time for the next one? While it waits, scans or turns, press [stop:Stop!], both ways:",
        ],
        formula: "The motors stop after {late} ms",
        after: ["Some states and the arrows between them are a <b>state machine</b>. The line of the stop button is part of no state, so it works in all of them. After it the motors stay off."],
        remember: "Divide a long job into states. Each round only asks whether it is time to go on.",
        aside: ["What is inside <code>go()</code>?", "<code>go(TURN)</code> has three lines: <code>turn();</code>, <code>state = TURN;</code> and <code>since = millis();</code>. <code>turn()</code> only starts the motors, and they run until the next state tells them something else. <code>==</code> asks whether two are equal, <code>&amp;&amp;</code> means “and”. The states are only numbers with names: 0, 1, 2, 3.", "<code>motorsOff()</code> turns the motors off and makes the state <code>OFF</code>. No line here asks for that state, so the robot stays where it is."],
      },
      {
        name: "Truly at once?",
        title: "Two threads: truly at once?",
        lines: [
          "A <b>thread</b> is one line of work inside a program, and two threads share one memory. One <b>core</b>, the part of a chip that does the lines, runs them in turns. An ESP32 has two cores: truly at once.",
          "Both add 1 to the same <code>count</code>. For the chip that is three steps: read, add, write. In any order: [a:one step of A], [b:one step of B], or [again:begin again]. Can you lose one?",
        ],
        formula: "A holds {a}, B holds {b}, count = {count}",
        after: ["We ran it in C++, 100,000 each, eight times: not 200,000, but 117,260 to 154,303. When the compiler made it faster (<code>-O2</code>), nothing was lost. That was luck, not a promise."],
        remember: "If B reads before A has written, one step is lost. In one loop this does not happen.",
        aside: ["And in Python?", "Usual Python runs only one thread at a time. Still, the turn may change between reading and writing. On our computer, with Python 3.12 and 3.14, <code>count += 1</code> lost nothing, and <code>count = one_more(count)</code> did a few times. Nobody promises anything.", "The cure is to let in only one at a time. That comes in “How an RTOS shares the time”."],
        sources: [
          `0 again after about 50 days: <a href="${MILLIS}">Arduino, millis</a>. 49.7 is computed: 4,294,967,296 ms. No sensor is read during a delay: <a href="${DELAY}">Arduino, delay</a>. Waits for up to 1 second: <a href="${PULSE}">Arduino, pulseIn</a>.`,
          `Room for 64 letters: <a href="${STORE}">the code of the Arduino Uno</a>. For 128 on an ESP32: <a href="${FIFO}">Espressif</a>. The 23 ms of the echo and the 50 ms of the print are computed.`,
          `The two cores of an ESP32: <a href="${CORES}">Espressif</a>. One thread at a time: <a href="${THREADS}">Python</a>. The numbers of the lost steps we measured on one computer, with g++ 13.3 and Python.`,
          "Assumed: the robot's 0.5 m/s, that it stops at once, the round of 7 ms, the 1 ms for lights and button, and the times of the four states.",
        ],
      },
    ],
    practice: [
      {
        name: "Whose gap is it?",
        ask: "The program looks at its button again and again, but now and then not at all for 0.4 s. Which line is to blame?",
        how: "How often does the gap come?",
        options: ["turnA(), every 500 ms", "horn(), every 2000 ms", "motorsOff()"],
        right: 1,
        replies: [
          "No. turnA comes every 500 ms, the gap every 2 s. And mostly there is no gap at all when the light turns.",
          "Right. The gap and the horn both come every 2 s. There must be a delay(400) inside horn(). Whoever presses the button then is not seen, and the light turns late too.",
          "No. As long as the button is not pressed, motorsOff() is never done. The gap comes every 2 s. What else comes every 2 s?",
        ],
      },
      {
        name: "How late?",
        ask: "This light should turn every 1000 ms. One round of the loop takes 30 ms. How many ms is it behind after 100 beats?",
        how: "It can turn only when there is a round: at 30, 60, 90 … Is 1000 among them?",
        unit: "ms",
        replies: {
          right: "Right. The first round after 1000 is at 34 × 30 = 1020 ms. Each beat is 20 ms late, and 100 beats 2000 ms, that is 2 s. With last += 1000 it would not add up.",
          once: "That is how late one beat is. With last = now each beat begins where the late one ended. So after 100 beats?",
          beat: "That is how long the beat is. The question is by how much it is more than 1000, and that 100 times.",
          seconds: "That is right in seconds. Write it in ms.",
          round: "No, a beat is not late by a whole round. Which multiple of 30 is the first one after 1000?",
          wrong: "No. Going 30, 60, 90 … which one comes just after 1000? How far is that from 1000? And that 100 times.",
          empty: "Write a number.",
        },
      },
      {
        name: "Waiting for ever",
        ask: "One line can hold the robot up for ever. Which one?",
        how: "The program tells the distance sensor to call, and then sits and waits for the echo. <code>digitalRead(ECHO)</code> reads a pin: <code>HIGH</code> or <code>LOW</code>. The wire of ECHO has come loose, and say that the pin just stays at LOW.",
        options: ["Line 2, delayMicroseconds", "Line 4, while", "Line 5, micros"],
        right: 1,
        replies: [
          "No, this one waits for just 10 µs and then goes on. Which line does not say when it ends?",
          "Right. If ECHO never becomes HIGH, the while never ends, and nobody looks at the stop button either. Set a limit: after 30 ms go on, and take it that the sensor said nothing.",
          "No, this one only reads the clock and goes on at once. Which line does not say when it ends?",
        ],
      },
      {
        name: "How late at worst",
        ask: "The three jobs of this loop take 6, 14 and 25 ms. How many ms does the stop button wait at worst?",
        how: "The program looks at the button at the start of each round. The finger presses just after that.",
        unit: "ms",
        replies: {
          right: "Right, 6 + 14 + 25 = 45 ms, one whole round. If the program does not sit and wait for the echo, but only asks in each round whether it is there, about 20 are left.",
          mean: "That is the mean, if it is pressed at any time. The question is the worst case: pressed just after the look.",
          largest: "That is only the longest job. But whoever presses just after the look has to wait for all three.",
          wrong: "No. Pressed just after the look, all three jobs have to end before the next look. Add them up.",
          empty: "Write a number.",
        },
      },
    ],
    build: [
      {
        name: "What you need",
        title: "Three lights and a button",
        lines: [
          "First a program with <code>delay</code>: foretell how late its button is heard, then measure it. After that you mend it. There are three ways, take one:",
          `1. Only a browser, the easiest: <a href="${WOKWI}">Wokwi</a> draws an ESP32 board and runs its program, without an account. Take this one the first time.<br>2. The things in the picture, with a real <b>ESP32 board</b>. First <a href="${FLASH}">set up the Arduino IDE</a>, which puts programs on a board.<br>3. <a href="https://www.python.org/downloads/">Python</a> on your computer: three lights in a window, and the space bar is the button.`,
          "An LED gets (3.3 V − 2 V) ÷ 330 Ω = 0.0039 A, that is 3.9 mA. The pin of an Arduino Uno gives 5 V, so 9.1 mA. An LED bears 20 mA, so both are fine.",
        ],
        warning: "Each LED needs its own 330 Ω. The power comes only from the USB cable, and that stays out while you join the parts.",
      },
      {
        name: "Joining",
        title: "Now join the parts",
        lines: [
          `Wokwi: [parts:copy the parts] into diagram.json, in the place of all that is there. Python: go on. A board: Holes F to J of a number are <a href="${LEVEL}?en#build-2">joined inside</a>, and so is the whole − rail.`,
        ],
        ticks: [
          "Take the USB cable out.",
          "A wire from GND to the upper − rail.",
          "Three 330 Ω: H2 to H6, H10 to H14, H18 to H22.",
          "Three LEDs: long legs in F6, F14, F22, short legs in F8, F16, F24.",
          "Wires from J8, J16, J24, the short legs, to the − rail.",
          "The button over the groove: E26, E28, F26, F28. Wire: J28 to the − rail.",
          "Four wires: 18 to J2, 19 to J10, 21 to J18, 23 to J26.",
          "Compare all with the picture. Then the USB cable goes in.",
        ],
        aside: ["An Arduino Uno? And why just these pins?", "Arduino Uno: take 8, 9, 10, 7 in the place of 18, 19, 21, 23, and write the same in the first line of the program.", `The button needs no resistor: the <a href="${LEVEL}?en#learn-8">pull-up</a> inside the pin holds it at 1. Pressed, it is 0.`, "When it starts, an ESP32 looks at its pins 0, 2, 5, 12 and 15, so it is better to hang nothing on them. And 34 to 39 have no pull-up inside, so they will not do for the button."],
      },
      {
        name: "With delay",
        title: "First with delay",
        lines: [
          "<code>look()</code> looks at the button: pressed, C shines, else it is dark. It also prints the longest wait so far between two looks, in ms. <code>turn(A)</code> turns light A.",
          "First write on paper: what will it print? Then copy it: [board:for a board or Wokwi], or [python:for Python].",
        ],
        ticks: [
          "Wokwi: put it into sketch.ino in the place of all that is there, press the green button. Or Python: save it as lights.py, type <code>python lights.py</code> in a terminal.",
          "Or a board: put it into an empty Arduino IDE, choose board and port, press Upload. Under Tools open the Serial Monitor, 115200 baud.",
          "Tap the button (or the space bar) once, then hold it for 3 s. Watch C.",
        ],
        ask: "The largest number that it printed:",
        unit: "ms",
        replies: {
          right: "Right, about 1200: two delays, and then it looks again. A short tap in between is not seen at all, and C goes dark late too.",
          once: "One delay is 600. But there are two between two looks. Does the number not get larger?",
          early: "So small a number can come only at the very start. Wait some seconds, and take the last one.",
          wrong: "Two delays lie between two looks, 600 + 600. If your number is not near that, see whether the whole program went in.",
          empty: "Write a number.",
        },
        aside: ["Nothing shines? And the whole program", "If one light stays dark, turn its LED round. Then see whether the wire and the resistor share a number, and the other end of the resistor and the long leg too. If all stay dark: the wire of GND, and whether the Upload came to its end.", "For a board or Wokwi:", listing(BUILD.board.waits), "For Python. On Linux you may need python3-tk first:", listing(BUILD.python.waits)],
      },
      {
        name: "Without delay",
        title: "Now mend it",
        lines: [
          `<code>due(lastA, 500)</code> asks whether it is time for A. If so, it moves <code>lastA</code> on by 500. It can do that because it gets <code>lastA</code> as a <a href="${MEMORY}?en#learn-6">reference</a>. In Python the same is written with two <code>if</code>s.`,
          "First try it yourself, as on screens 3 and 4 of Learn. Write on paper: how long is the longest wait now? Then copy ours: [board:for a board or Wokwi], or [python:for Python].",
        ],
        ticks: [
          "Put it in the place of the old one, and start it.",
          "A and B have rhythms of their own: A turns every 500 ms, B every 300.",
          "Tap the button. Now C shines even for a short tap.",
        ],
        ask: "The largest number that it printed:",
        unit: "ms",
        replies: {
          right: "Right, 1 or a few ms. It was 1200 before. Two lights and a button, and none holds up the others.",
          old: "That is the number of the old program. Is the new one truly running?",
          wrong: "It should not be so long, for nobody waits here. Is there still a delay in the loop?",
          empty: "Write a number.",
        },
        aside: ["What does <code>due()</code> look like? And the whole program", "Its first line: if it is not time yet, the answer is no, <code>false</code>. Else <code>every</code> is added to <code>last</code>, and the answer is yes:", DUE, "All of it, for a board or Wokwi:", listing(BUILD.board.clock), "For Python:", listing(BUILD.python.clock)],
      },
      {
        name: "A slow job",
        title: "And if one job is slow?",
        lines: [
          "One day there will be a job that takes its time, such as waiting for an echo. In its place stands <code>delay(30)</code> at the end of the loop.",
          "First write on paper: how long is the longest wait? And will the two lights keep their beat? Then copy it: [board:for a board or Wokwi], or [python:for Python].",
        ],
        ticks: ["Put it in the place of the old one, and start it.", "Tap the button and watch C. Does your finger notice that it is late?"],
        ask: "The largest number that it printed:",
        unit: "ms",
        replies: {
          right: "Right, about 30: the longer the round, the longer the wait. A finger does not notice it, and thanks to last += 500 the lights keep their beat too. Now your program manages several jobs at once.",
          before: "That is without the slow job. Is delay(30) there, at the end of the loop?",
          wrong: "No. There is one delay(30) between two looks now, so it should be about 30. Did the whole program go in?",
          empty: "Write a number.",
        },
        aside: [
          "Do you want to see drift yourself?",
          "In the board's program, inside <code>due</code>, write <code>last = millis()</code> in the place of <code>last += every</code>. Time 60 turns of A with a stop watch. Before, they took 30 s. Now one beat is 17 rounds, 17 × 30 = 510 ms, so 60 beats take at least 30.6 s.",
          "The whole program, for a board or Wokwi:", listing(BUILD.board.slow), "For Python:", listing(BUILD.python.slow),
        ],
        sources: [
          `The pins of the board: <a href="${KIT}">Espressif, DevKitC V4</a>. Where there is no pull-up: <a href="${PINS}">Espressif, GPIO</a>. The 2 V of an LED are assumed, 3.9 and 9.1 mA are computed.`,
          "We ran the three programs in Wokwi, in g++ with a stand-in for the board, and in Python 3.14 on Windows. Wokwi printed 1200, 1 and 30. Python printed up to 1203, 6 and 34. Nobody has run them on a real board yet.",
        ],
      },
    ],
  },
};
