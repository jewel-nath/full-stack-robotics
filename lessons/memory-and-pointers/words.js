// Every word of this lesson, in both languages. The two say the same: whoever changes one changes the other.
//
//   [step:Next line]   a word that can be pressed: it changes the picture
//   {line}             a number that the picture gives back
//
// `right` names the reply that is right. `aside` is folded: a question that some will ask, and its answer. In Build it holds the whole program.

import { BUILD } from "./programs.js";

const EXPLORER = "https://godbolt.org/";
const WOKWI = "https://docs.wokwi.com/guides/esp32";
const CRASHES = "https://docs.espressif.com/projects/esp-idf/en/stable/esp32/api-guides/fatal-errors.html";
const MEMORY = "https://docs.espressif.com/projects/esp-idf/en/stable/esp32/api-guides/memory-types.html";
const LOOP = "https://github.com/espressif/arduino-esp32/blob/master/cores/esp32/main.cpp";
const WIDTHS = "https://docs.espressif.com/projects/esp-idf/en/stable/esp32/migration-guides/release-5.x/5.0/gcc.html";
const UNO = "https://docs.arduino.cc/language-reference/en/variables/data-types/int/";
const OPEN = "https://en.cppreference.com/w/cpp/language/ub.html";
const CUT = "https://eel.is/c++draft/conv.integral";
const ORDER = "https://eel.is/c++draft/class.mem";
const GCC = "https://gcc.gnu.org/onlinedocs/gcc/Integers-implementation.html";
const COUNTS = "https://robotics-wiki.jewelnath.dev/wiki/components/motors/dc-gear-motor.html";
const GUARD = "https://gcc.gnu.org/onlinedocs/gcc/Instrumentation-Options.html";

/** A whole program as it stands in the fold, for whoever cannot copy it with the button. */
const listing = (name) => `<code class="listing">${BUILD[name].trimEnd().replaceAll("&", "&amp;").replaceAll("<", "&lt;")}</code>`;

export const WORDS = {
  bn: {
    title: "Variable, memory আর pointer",
    names: {
      yours: "তোমার ঘর", ofFunction: "function-এর ঘর", givenBack: "ফেরত দেওয়া", noneOwn: "নিজের ঘর নেই", typeHead: ["type", "ঘর", "যা ধরে"], fromTo: "{a} থেকে {b}", point: "দশমিকসহ, যেমন 7.4", turns: "চাকা কত পাক ঘুরল", inCount: "count-এ যা আছে",
      boardSays: "ESP32 যা লেখে", writes: "program যা লেখে", afterEach: "প্রতি ডাকের পরে left আর right", mayUse: "loop() আর তার ডাকা function-দের জন্য আছে", scanWants: "scan যা চায়", boxes: "{n} ঘর", panes: [["program-টা", "এখানে বসাও"], ["+ Add new...", "Executor", "From This"], ["program যা লেখে,", "এখানে আসে"]],
    },
    learn: [
      {
        name: "এক সারি ঘর",
        title: "Program তার সংখ্যাগুলো কোথায় রাখে?",
        lines: [
          "Robot-এর program-কে মনে রাখতে হয়: motor কত জোরে ঘুরবে, দেয়াল কত দূরে। রাখে সে memory-তে, নাম <b>RAM</b>: নম্বর দেওয়া ঘরের একটা লম্বা সারি। এক ঘরে ধরে এক <b>byte</b>, মানে 0 থেকে 255-এর একটা সংখ্যা।",
          "Program হলো কিছু লাইন, শেষে ; দিয়ে, আর করা হয় ওপর থেকে একটার পর একটা। <code>int left = 120;</code> কয়েকটা ঘর নেয়, নাম দেয় left, আর ভেতরে রাখে 120। এটা একটা <b>variable</b>। এখানে = মানে “ভেতরে রাখো”, “সমান” না।",
          "[step:পরের লাইন] চাপো। এইমাত্র হলো লাইন {line}। // এর পরের কথা শুধু মানুষের জন্য।",
          "এই lesson-এর পরে তুমি এমন ভুলও ধরতে পারবে, যা কোনো message দেয় না।",
        ],
        remember: "variable হলো memory-র কয়েকটা ঘরের নাম, আর = সেখানে একটা সংখ্যা রাখে।",
        aside: ["এটা কোন ভাষা, আর memory কি সত্যিই এমন?", "ভাষাটা C++। Robot-এর board-এর program বেশিরভাগ এতেই লেখা, Arduino-তেও।", "Memory এমনই, শুধু নম্বরগুলো আরও বড়। 1000 আমাদের ধরে নেওয়া। কোন variable কোথায় বসবে সেটা ঠিক করে compiler, যে program তোমার লাইনগুলোকে chip-এর ভাষায় বদলায়। ছবিতে তারা যে ক্রমে পাশাপাশি, সেটাও ধরে নেওয়া।"],
      },
      {
        name: "Type",
        title: "চারটা ঘর কেন, আর int মানে কী?",
        lines: [
          "এক ঘরে 255-এর বেশি ধরে না। তাই বড় সংখ্যা নেয় কয়েকটা ঘর। কয়টা, আর সেগুলো কীভাবে পড়তে হবে, সেটা বলে নামের আগের শব্দটা: <b>type</b>। বেছে নাও: [tiny:uint8_t], [two:int16_t], [int:int], [float:float]।",
          "<code>int</code> মানে পূর্ণ সংখ্যা, <code>float</code>-এ দশমিক চলে, আর শুরুর u মানে minus নেই।",
          "[inside:ঘরের ভেতরে দেখো]: 1500 সেখানে 220 আর 5। দ্বিতীয় ঘর গোনে 256 করে, কারণ প্রথমটায় হয় 0 থেকে 255: 220 + 5 × 256 = 1500। 7.4 পড়া হয় অন্যভাবে। কীভাবে, সেটা জানে type।",
          "ESP32, মানে অনেক robot-এর ছোট computer-টা, int-কে দেয় 4 ঘর, Arduino Uno মাত্র 2। <code>int16_t</code>-এর 16 হলো bit, মানে 0 বা 1, পরের lesson-এর বিষয়। এক ঘরে 8টা, তাই সবখানে 2 ঘর।",
        ],
        remember: "type বলে দেয় variable-এর কয়টা ঘর, আর সেগুলো কীভাবে পড়তে হয়।",
      },
      {
        name: "= কপি করে",
        title: "এক variable আরেকটায় রাখলে কি দুটো বাঁধা পড়ে?",
        lines: [
          "লাইন 2 বলে: left-এ যা আছে সেটা old-এ রাখো। Program এমন করে, যাতে পরে মিলিয়ে দেখা যায়: আগে কত জোরে চলছিলাম?",
          "[step:পরের লাইন]। এইমাত্র হলো লাইন {line}। লাইন 3-এ left হবে 130।",
        ],
        ask: "লাইন 3-এর পরে old-এ কী আছে?",
        options: ["120", "130"],
        right: 0,
        replies: [
          "ঠিক। লাইন 2 শুধু সংখ্যাটা কপি করেছে। তারপর থেকে দুজন দুজনের কোনো খবর রাখে না।",
          "না, 120। লাইন 2 শুধু সংখ্যাটা কপি করেছে, old-এর নিজের ঘরে। পরে left-এর কী হলো, old সেটা টের পায় না।",
        ],
        remember: "= সংখ্যাটা কপি করে। তারপর যার যার ঘর তার তার।",
        aside: ["Python বা JavaScript-এ তো অন্যরকম ছিল?", "সংখ্যা হলে তফাত চোখে পড়ে না। List হলে পড়ে: সেখানে <code>b = a</code>-র পরে দুই নাম একই list-এর। C++-এ কপি মানে কপিই। দুই নাম দিয়ে একই জিনিস বোঝাতে চাইলে সেটা লিখে বলতে হয়, সামনের screen-গুলোতে যেমন।"],
      },
      {
        name: "Address",
        title: "একটা variable-এর address কী?",
        lines: [
          "Variable-এর প্রথম ঘরের নম্বরই তার <b>address</b>, যেমন বাড়ির ঠিকানা। নামের আগে & দিলে সেটা পাওয়া যায়: এখানে <code>&amp;left</code> হলো 1000।",
          "Address-ও একটা সংখ্যা, তাই সেটাও variable-এ রাখা যায়। এমন variable-এর নাম <b>pointer</b>, কারণ সে আরেকটার দিকে দেখায়। তার type-এ থাকে একটা তারা: <code>int*</code> মানে “একটা int-এর address”।",
          "[step:পরের লাইন]। এইমাত্র হলো লাইন {line}। লাইন 3-এ p পায় নিজের ঘর, আর তাতে বসে 1000। তীরটা সেই কথাই দেখায়। লাইন 4-এ p দেখায় right-এর দিকে।",
          "ESP32-তে প্রতিটা address নেয় 4 ঘর। এটা কী কাজে লাগে, সেটা আসে function-এর সাথে।",
        ],
        remember: "pointer হলো এমন variable, যার ভেতরে আরেকটার address থাকে।",
      },
      {
        name: "সেখানে যাও",
        title: "Address থেকে সংখ্যাটায় যাবে কীভাবে?",
        lines: [
          "Pointer-এর আগে একটা তারা দাও: <code>*p</code> মানে “p যেখানে দেখায়, সেখানে যাও”।",
          "[step:পরের লাইন]। এইমাত্র হলো লাইন {line}। লাইন 3-এ <code>*p</code> আছে = এর ডানে: program সেখানে গিয়ে সংখ্যাটা আনে। লাইন 4-এ সেটা বাঁয়ে: program সেখানে গিয়ে 99 রাখে। লাইন 4-এ left নামটা কোথাও নেই, তবু left হয়ে গেল 99।",
          "সাবধান, তারার দুটো কাজ। <code>int* p</code>-তে সে type-এর অংশ। <code>*p = 99;</code>-এ সে বলে: সেখানে যাও।",
          "তারা ভুলে <code>p = 99;</code> লিখলে মানে হতো অন্য address। <b>Compiler</b>, যে তোমার লাইন থেকে chip-এর program বানায়, সেটা নেয় না: 99 একটা int, address না।",
        ],
        remember: "& জিজ্ঞেস করে কোথায় আছে, আর * সেখানে যায়।",
      },
      {
        name: "Function পায় কপি",
        title: "Function কি তোমার সংখ্যা বদলাতে পারে?",
        lines: [
          "<b>Function</b> হলো নাম দেওয়া কয়েকটা লাইন, <code>{</code> আর <code>}</code>-এর মাঝখানে। লাইন 1 থেকে 4 শুধু বলে readBoth কী করে, তাই program শুরু হয় লাইন 5-এ। লাইন 7 তাকে ডাকে, আর bracket-এ যা থাকে, সেটা দেয়। তখনই তার লাইনগুলো করা হয়। <code>void</code> মানে তার কোনো result নেই।",
          "<b>Encoder</b> গোনে চাকা কতটা ঘুরল। দুই চাকার encoder যা বলত, তার জায়গায় এখানে লেখা 640 আর 655।",
          "[step:পরের লাইন]। এইমাত্র হলো লাইন {line}।",
        ],
        ask: "লাইন 7-এর পরে তোমার left-এ কী আছে?",
        options: ["640", "0"],
        right: 1,
        replies: [
          "না, এখনো 0। Function-এর নিজের দুটো ঘর আছে, নামও left আর right, আর তাতে গেছে শুধু কপি। 640 বসে তার নিজের ঘরে। কাজ শেষে সে ঘরগুলো ফেরত দেয়।",
          "ঠিক। Function-এর নিজের দুটো ঘর আছে, নামও left আর right, আর তাতে গেছে শুধু কপি। 640 বসে তার নিজের ঘরে। কাজ শেষে সে ঘরগুলো ফেরত দেয়।",
        ],
        remember: "function পায় কপি। কপির যা হয়, তোমার ঘর সেটা টের পায় না।",
      },
      {
        name: "Address দিয়ে দাও",
        title: "তাহলে সে তোমার ঘরে পৌঁছাবে কীভাবে?",
        lines: [
          "তাকে address দাও: [pointers:pointer দিয়ে]। ডাকার সময় লেখো <code>&amp;left</code>, function নেয় একটা <code>int*</code>, আর <code>*left = 640;</code> যায় সেই address-এ, তোমার ঘরে।",
          "[step:পরের লাইন]। এইমাত্র হলো লাইন {line}।",
          "C++-এ ছোট একটা উপায়ও আছে: [names:reference দিয়ে]। Function-এর <code>int&amp; left</code> নতুন variable না, তোমারটারই আরেকটা নাম: একটা <b>reference</b>। ডাকো শুধু <code>left</code> দিয়ে। তাই & এরও দুটো কাজ: type-এর পরে আরেকটা নাম, নামের আগে address।",
          "IMU, যে টের পায় robot কতটা কাত, একসাথে দেয় তিনটা সংখ্যা: <code>readTilt(&amp;x, &amp;y, &amp;z);</code>",
        ],
        remember: "function-কে দিয়ে তোমার সংখ্যা বদলাতে হলে তাকে address দাও, বা একটা reference।",
        aside: ["কোনটা নেব?", "Pointer হলে ডাকার লাইনেই & দেখে বোঝা যায়: এটা বদলাতে পারে। Reference-এ তারা লাগে না, আর সে সবসময় কিছু একটার নাম। C-তে লেখা library-তে শুধু pointer পাবে। নিজের C++-এ যেটা পড়তে সহজ লাগে, সেটাই নাও।"],
      },
      {
        name: "Array",
        title: "অনেকগুলো মাপ পাশাপাশি রাখবে কীভাবে?",
        lines: [
          "একটা sensor চারটা distance মাপল। রাখো একটা <b>array</b>-তে: একই type-এর কয়েকটা, পাশাপাশি, এক নামে। লাইন 1-এর <code>dist[4]</code> বলে: চারটা element। তারপর চৌকো bracket-এর সংখ্যাটা হলো <b>index</b>, সে বলে কোনটা।",
          "এক element-এ [narrow:int16_t], মানে 2 ঘর, না [wide:int], মানে 4 ঘর?",
        ],
        sliders: { i: "Index" },
        sum: [["1000 + {i} × {size} = {address}", "শুরু + index × এক element-এর ঘর"]],
        after: ["সেখানে আছে {value}, আর one পায় তার কপি। Index বলে শুরু থেকে কত দূরে। তাই প্রথমটার index 0, আর চারটার শেষটার 3।"],
        remember: "element-এর address = শুরু + index × এক element-এর ঘর।",
        aside: ["Array আর pointer কি আত্মীয়?", "হ্যাঁ। শুধু <code>dist</code> লিখলে পাও প্রথম element-এর address। <code>dist[2]</code> আর <code>*(dist + 2)</code> একই কথা: এই + ঘর গোনে না, গোনে পুরো element।"],
      },
      {
        name: "Loop",
        title: "একই কাজ চারবার, চার লাইন ছাড়া?",
        lines: [
          "একটা <b>loop</b> <code>{</code> আর <code>}</code>-এর মাঝখানের লাইন বারবার করে। এখানে সেটা চারটা মাপ রাখে, উদাহরণ হিসেবে 200 থেকে।",
          "<code>for</code>-এর bracket-এ তিনটা কথা। <code>int i = 0</code>: শুরুতে i হলো 0। <code>i &lt; 4</code>: যতক্ষণ i 4-এর ছোট, আরেকবার করো। <code>i++</code>: প্রতিবারের শেষে i-তে 1 যোগ করো।",
          "ছবিতে দেখো, বা নিজে চাপো: [step:পরের লাইন]। এইমাত্র হলো লাইন {line}। একটা ? মানে সেখানে এখনো কেউ কিছু রাখেনি।",
          "শেষে i হয় 4। 4 আর 4-এর ছোট না, তাই loop থামে। Index 4 সে ছোঁয় না।",
        ],
        remember: "চারটা element-এর জন্য i চলে 0 থেকে, যতক্ষণ <code>i&nbsp;&lt;&nbsp;4</code>।",
      },
      {
        name: "এক ঘর বেশি",
        title: "Index যদি এক বেশি হয়?",
        lines: [
          "<code>struct</code> কয়েকটা variable মিলিয়ে একটা জিনিস বানায়। তারা থাকে এই ক্রমেই, পাশাপাশি: চারটা reading, তারপর motor-এর speed, 50। <code>robot.speed</code> মানে robot-এর speed।",
          "লাইন 6-এ একটা ছোট ভুল: <code>&lt;=</code> মানে “ছোট বা সমান”। তাই এই loop i = 4-এর জন্যও ঘোরে। [step:পরের লাইন], এইমাত্র হলো লাইন {line}।",
        ],
        ask: "Array-র index 0 থেকে 3। 4 হলে লাইন 7 কী করে?",
        options: ["Error দেয়", "কিছু করে না", "speed বদলায়"],
        right: 2,
        replies: [
          "না, C++ index মিলিয়ে দেখে না। Index 4-এর জায়গা 1008, আর সেখানে থাকে speed: 50 থেকে 204, কোনো message ছাড়া। Motor হঠাৎ চার গুণ জোরে ঘোরে।",
          "না, সে লেখেই, শুধু ভুল জায়গায়। Index 4-এর জায়গা 1008, আর সেখানে থাকে speed: 50 থেকে 204, কোনো message ছাড়া। Motor হঠাৎ চার গুণ জোরে ঘোরে।",
          "ঠিক। Index 4-এর জায়গা 1008, আর সেখানে থাকে speed: 50 থেকে 204, কোনো message ছাড়া। Motor হঠাৎ চার গুণ জোরে ঘোরে।",
        ],
        remember: "C++ index মিলিয়ে দেখে না। এক বেশি হলে নষ্ট হয় পাশের কিছু।",
      },
      {
        name: "সবসময় 204?",
        title: "সবসময় কি 204-ই আসে?",
        lines: [
          "না। সেই program-এ একটা লাইন যোগ হলো: লাইন 9 speed-টা লিখে দেখায়। Compiler তোমার লাইন থেকে program বানাতে পারে কয়েকভাবে।",
          "[plain:যেমন আছে তেমন]: সে প্রতিটা লাইন ঠিক তেমনই করে। 50-এর ওপর বসে 204, তারপর লাইন 9 ঘরে তাকায় আর লেখে 204।",
          "[fast:যেন তাড়াতাড়ি চলে], এর নাম -O2: এবার সে কাজ বাঁচায়। সে ধরে নেয়, কোনো index ভুল না। তাহলে speed কেউ বদলায়নি, তাই সে ঘরে না তাকিয়েই লেখে 50।",
          "C++-এ দুটোই চলে। ভুল index-এ কী হবে, সে সেটা বলে দেয় না। এর নাম <b>undefined behaviour</b>।",
        ],
        remember: "undefined behaviour মানে একই ভুল এক জায়গায় দেখা যায়, আরেক জায়গায় লুকিয়ে থাকে।",
      },
      {
        name: "ঘর ভরে গেলে",
        title: "সংখ্যাটা ঘরে না ধরলে?",
        lines: ["এই encoder এক পাকে গোনে 1,320, আর ESP32 সেটা জমায় একটা <code>int16_t</code>-তে। তাতে ধরে 32,767 পর্যন্ত। চাকা ঘোরাও:"],
        sliders: { turns: "পাক" },
        sum: [["{turns} × 1,320 = {truly}", "ঘরে আছে {count}"]],
        after: [
          "দুই ঘরে হয় 256 × 256 = 65,536টা সংখ্যা। 24.8 পাকে আসে শেষটা, আর তারপর ঘড়ির মতো আবার প্রথমটা: −32,768। তাই 25 পাকে 33,000 − 65,536 = −32,536।",
          "সাধারণ <code>int</code>-এর বেলায় C++ এই কথা দেয় না। সেটা ভরে গেলে আবার undefined behaviour, যা খুশি আসতে পারে। আর Uno-তে int মাত্র 2 ঘর।",
        ],
        remember: "গোনার জন্য নাও <code>int32_t</code>, 4 ঘর: চলে 16 লাখ পাক।",
        aside: ["int16_t নিশ্চিত ঘুরে আসে, int না। কেন?", "ESP32-তে <code>count + 1</code> হিসাব হয় 4 ঘরের int-এ, তাই সেটা ঠিকই 32,768। 2 ঘরে রাখার সময় ওপরের bit কাটা পড়ে। GCC, মানে ESP32 আর Arduino-র compiler, সবসময় এভাবেই কাটে, আর C++20 থেকে ভাষার নিয়মও এটাই। Uno-তে হিসাবটাই হয় 2 ঘরে, আর সেখানেই উপচে পড়ে।"],
      },
      {
        name: "সেখানে কেউ না থাকলে",
        title: "Pointer যেখানে দেখায়, সেখানে কেউ না থাকলে?",
        lines: [
          "Function কাজের জন্য যে ঘর পায়, সেগুলো থাকে <b>stack</b>-এ। শেষ হলে সে ফেরত দেয়। [step:পরের লাইন], এইমাত্র হলো লাইন {line}।",
          "[gone:যে আর নেই]: measure-এর result (<code>return</code>) হলো তার নিজের value-র address। তারপর সে শেষ হয়। তারপর ডাকা হয় other, সে পায় সেই একই ঘর, আর রাখে 7। p সেখানে গিয়ে পায় 7, 42 না।",
          "[nowhere:কোথাও না]: <code>nullptr</code> হলো address 0, সেখানে তোমার কিছু থাকে না। ESP32 এটা ধরে ফেলে, message লেখে, আবার শুরু হয়। <b>LoadProhibited</b> মানে নিষেধ করা address থেকে আনতে গিয়েছিল। কোনটা, সেটা EXCVADDR-এর পরে: 0x00000000 মানে 0।",
        ],
        remember: "pointer ততক্ষণই ভালো, যতক্ষণ তার address-এ কেউ থাকে।",
        aside: ["ESP32-তে memory কতটা?", "মোট 520 KB, আর 1 KB হলো 1024 ঘর। তোমার data-র জন্য 320 KB: তার 160 KB পর্যন্ত সব function-এর বাইরের variable-এর, বাকিটা চেয়ে নিতে হয়। <code>loop()</code> আর তার ডাকা function-দের stack মাত্র 8,192 ঘর, কেউ না বদলালে। Program চলতে চলতে যা চেয়ে নেয়, তার নাম <b>heap</b>, আর নিজে ফেরত না দিলে তার দখলেই থাকে। Camera-র ছোট একটা ছবি, 320 × 240 বিন্দু, প্রতি বিন্দুতে 2 ঘর, নেয় 153,600 ঘর: data-র জায়গার প্রায় অর্ধেক।"],
        sources: [
          `ESP32: message আর EXCVADDR: <a href="${CRASHES}">Espressif, Fatal Errors</a>। Memory: <a href="${MEMORY}">Memory Types</a>। loop()-এর stack: <a href="${LOOP}">arduino-esp32</a>। int 32 bit: <a href="${WIDTHS}">Espressif</a>। Uno-তে int 16 bit: <a href="${UNO}">Arduino</a>।`,
          `কোথায় C++ কথা দেয় না: <a href="${OPEN}">cppreference</a>। কাটা পড়া: <a href="${CUT}">C++ standard-এর খসড়া</a> আর <a href="${GCC}">GCC</a>। struct-এর ক্রম: <a href="${ORDER}">C++ standard-এর খসড়া</a>।`,
          `এক পাকে 1,320: <a href="${COUNTS}">Robotics Wiki</a>। 24.8 পাক আর 16 লাখ পাক হিসাব করা।`,
          "ছবির ঘরগুলো একটা ছোট interpreter-এর, সেটা g++ 13.3-এর সাথে মেলানো। 204 আর -O2-র 50 দুটোই সেই g++-এ দেখা। 1000 থেকে নম্বর, variable-দের ক্রম আর মাপগুলো ধরে নেওয়া।",
        ],
      },
    ],
    practice: [
      {
        name: "ঘরটা খুঁজে বের করো",
        ask: "Index 6-এর element কোন address-এ?",
        how: "দশটা সংখ্যার একটা array, type <code>int32_t</code>, শুরু 2000 নম্বর ঘরে। ছবিতে প্রথম তিনটা। ? মানে সেখানে এখনো কেউ কিছু রাখেনি।",
        unit: "(ঘরের নম্বর)",
        replies: {
          right: "ঠিক। 2000 + 6 × 4 = 2024। 32 bit মানে 4 ঘর।",
          plain: "ওটা মাত্র 6 ঘর দূরে। কিন্তু এক element-এ কয়েকটা ঘর: 32 bit, আর এক ঘরে 8।",
          short: "প্রায়! ওটা হতো int16_t হলে, 2 ঘর করে। 32 bit মানে 4 ঘর।",
          fromOne: "ওটা index 5। প্রথমটার index 0, তাই index 6 হলো সাত নম্বরটা।",
          wrong: "না। আগে এক element-এ কয় ঘর: 32 bit-কে 8 দিয়ে ভাগ। সেটা গুণ index, তার সাথে শুরুটা যোগ।",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "Pointer-এর পেছনে চলো",
        ask: "শেষে a-তে কী আছে?",
        how: "প্রথম তিনটা লাইন হয়ে গেছে, আর p দেখায় a-র দিকে। বাকি তিনটা কাগজে করো: a আর b-র দুটো ঘর আঁকো, আর একটা তীর।",
        unit: "(সংখ্যা)",
        replies: {
          right: "ঠিক। লাইন 4 b-র 8 রাখে p যেখানে দেখায়, মানে a-তে। লাইন 5 তীরটা b-র দিকে ঘোরায়, তাই 3 যায় b-তে।",
          last: "না, 3 যায় b-তে: তার আগেই লাইন 5 তীরটা b-র দিকে ঘুরিয়েছে।",
          first: "না, 5 ছিল শুধু লাইন 4 পর্যন্ত। সেখানে তারাটা যায় a-র ঘরে, আর b-র সংখ্যাটা রাখে।",
          address: "ওটা একটা address। Address থাকে p-তে। a-তে থাকে সাধারণ একটা সংখ্যা।",
          wrong: "না। লাইন ধরে ধরে যাও: তীরটা এখন কার দিকে? তারা থাকলে তার ঘর বদলায়, তারা না থাকলে তীরটাই ঘোরে।",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "Board আবার শুরু হয়",
        ask: "কোন লাইনে থেমে গেল?",
        how: ["একটা ESP32 মাঝে মাঝে এই message লেখে আর আবার শুরু হয়। found বলে sensor কিছু পেয়েছে কি না: true (1) হ্যাঁ, false (0) না। এবার সে কিছু পায়নি।", "<code>if</code> তার ভেতরের লাইন করে শুধু যদি bracket-এর কথাটা true হয়।"],
        options: ["লাইন 3", "লাইন 5", "লাইন 7"],
        right: 2,
        replies: [
          "না। nullptr রাখায় দোষ নেই। তার মানে শুধু: এখনো কোথাও দেখায় না। দোষ হয় সেখানে গেলে।",
          "না, লাইন 5 করাই হয়নি, কারণ found হলো false। করা হলে বরং nearest একটা ভালো address পেত।",
          "ঠিক। nearest-এ তখনো 0, আর তারা সেখানে যায়। আগে জিজ্ঞেস করো: if (nearest != nullptr)। != মানে “সমান না”।",
        ],
      },
      {
        name: "বড় array",
        ask: "ESP32-তে scan কয়টা ঘর চায়?",
        how: ["কেউ 3000টা distance জমাতে চায়, তাই <code>loop()</code>-এর ভেতরে লিখল লাইন 2। <code>loop()</code> হলো সেই function, যাকে ESP32 বারবার ডাকে। সে আর তার ডাকা function-রা মিলে stack-এ পায় 8,192 ঘর।"],
        unit: "ঘর",
        replies: {
          right: "ঠিক। 3000 × 4 = 12,000, কিন্তু আছে মাত্র 8,192: program ভেঙে পড়ে। Array-টা সব function-এর বাইরে লেখো। সেখানে সেটা stack-এ না, data-র অংশে থাকে, আর এমন variable সেখানে পায় 163,840 ঘর পর্যন্ত। int16_t নিলে লাগবে অর্ধেক।",
          count: "ওটা কয়টা সংখ্যা। ESP32-তে প্রতিটা int-এর কয় ঘর?",
          uno: "ওটা Uno-তে, int সেখানে 2 ঘর। ESP32-তে int 4 ঘর।",
          bits: "ওটা bit-এর হিসাব। এক ঘরে 8 bit, তাই 8 দিয়ে ভাগ করো।",
          wrong: "না। কয়টা সংখ্যা, গুণ ESP32-তে এক int-এর কয় ঘর।",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
    ],
    build: [
      {
        name: "যা লাগবে",
        title: "এবার নিজে চালাও",
        lines: [
          `লাগবে computer, browser, কাগজ আর pencil। <a href="${EXPLORER}">Compiler Explorer</a> তোমার লাইন থেকে program বানায় আর চালায়, free, account ছাড়া। নিজের compiler-ও চলবে।`,
          "[copy:Program-টা copy করো]। মানে নিচে, ভাঁজের ভেতরে।",
        ],
        warning: "যা বসাও, সেটা ওই page-এর server-এ যায়। Password বা গোপন কিছু কখনো বসিও না।",
        ticks: [
          "Page-টা খোলো। কোনো notice এলে বন্ধ করো।",
          "বাঁ দিকের লেখা মুছে program-টা বসাও।",
          "ডান দিকে <b>+ Add new...</b> চাপো, তারপর <b>Executor From This</b>।",
          "3 নম্বর অংশে, Program stdout-এর নিচে, আসে 120।",
        ],
        remember: "আগে কাগজে লেখো কী আসবে, তারপর বসাও। Program নিজেই চলে।",
        aside: ["পুরো program, আর তার লাইনগুলোর মানে", listing("first"), "<code>#include &lt;iostream&gt;</code> আনে লেখার জন্য যা লাগে। <code>main</code>-এ প্রতিটা C++ program শুরু হয়। <code>std::cout &lt;&lt; left</code> লেখে left-এ যা আছে, আর <code>\"\\n\"</code> নতুন লাইনে যায়।"],
      },
      {
        name: "Address দেখো",
        title: "Address-গুলো কি হিসাবে মেলে?",
        lines: ["[copy:Program-টা copy করো], কিন্তু এখনো বসিও না। Address-এর আগে <code>(long)</code> মানে: এটাকে সাধারণ সংখ্যা হিসেবে লেখো। এখানেও int-এর 4 ঘর।"],
        ticks: [
          "কাগজে লেখো: <code>ticks[3]</code>-এর address <code>ticks[0]</code>-এর চেয়ে কত বড় হবে?",
          "এবার বসাও। তিনটা লম্বা সংখ্যা আসে, কারণ এই computer-এর address 8 ঘরের। প্রতিবার অন্য হতে পারে। শেষেরটা থেকে প্রথমটা বাদ দাও।",
          "Array-র <code>int</code> বদলে <code>int16_t</code> করো, আর একদম ওপরে যোগ করো <code>#include &lt;cstdint&gt;</code>। আগে লেখো: এবার কত?",
        ],
        ask: "int হলে index 0 থেকে 3 কত দূর?",
        unit: "ঘর",
        replies: {
          right: "ঠিক। Index 0 থেকে 3 পর্যন্ত 3 × 4 = 12 ঘর। আর int16_t-এর ঘর তার অর্ধেক।",
          count: "ওটা কয়টা element। প্রতিটায় 4 ঘর।",
          four: "তিন নম্বর লাইনে আছে index 3, 4 না।",
          one: "ওটা পাশের element পর্যন্ত, মানে দ্বিতীয় সংখ্যাটা। তিন নম্বরটা index 3-এর।",
          wrong: "না। Index 0 থেকে 3 পর্যন্ত কয়টা element, আর প্রতিটায় কয় ঘর?",
          empty: "একটা সংখ্যা লেখো।",
        },
        aside: ["পুরো program, হাতে copy করার জন্য", listing("boxes")],
      },
      {
        name: "অদলবদল",
        title: "কোন function সত্যিই অদলবদল করে?",
        lines: [
          "তিনটা function-ই left (120) আর right (80) অদলবদল করতে চায়। kept একটাকে ধরে রাখে, নইলে সেটা হারিয়ে যেত। Program তিনটাকে পরপর ডাকে, মাঝে কিছু আগের মতো করে দেয় না, আর প্রতিবার দুটোই লেখে।",
          "[copy:Program-টা copy করো], কিন্তু এখনো বসিও না।",
        ],
        ticks: ["কাগজে তিন লাইন লেখো: swapCopies-এর পরে, swapThere-এর পরে, swapNames-এর পরে।", "Program-টা বসাও, আর মিলিয়ে দেখো।"],
        ask: "কী আসে?",
        options: ["120 80, তারপর 80 120, তারপর 80 120", "80 120, তারপর 120 80, তারপর 80 120", "120 80, তারপর 80 120, তারপর 120 80"],
        right: 2,
        replies: [
          "প্রায়! তৃতীয়টাও reference দিয়ে সত্যিই অদলবদল করে। দুবার অদলবদল হলে আবার আগের মতো: 120 80।",
          "না। প্রথমটা পায় কপি, আর অদলবদল করে শুধু সেগুলো। তাই প্রথম লাইনে এখনো 120 80।",
          "ঠিক। প্রথমটা অদলবদল করে শুধু তার কপি। দ্বিতীয়টা address ধরে তোমারগুলো। তৃতীয়টা reference দিয়ে আবার, তাই সব আগের মতো।",
        ],
        aside: ["পুরো program, হাতে copy করার জন্য", listing("swap")],
      },
      {
        name: "ভুলটা ধরাও",
        title: "Computer-কে দিয়ে ভুলটা ধরাও",
        lines: [
          `সেই robot, যার index এক বেশি। এবার সে speed লেখে, আর ঠিক হতো 50। Compiler program-এ একজন পাহারাদার বসাতে পারে, নাম <a href="${GUARD}">sanitizer</a>: সে প্রতিটা index মিলিয়ে দেখে।`,
          "[copy:Program-টা copy করো]। ছবিতে তার শেষ অংশ।",
        ],
        ticks: [
          "বসাও। আমরা পেয়েছি 204। তোমার অন্য কিছু আসতে পারে।",
          "3 নম্বর অংশের Compiler options-এ লেখো <code>-O2</code>, বড় হাতের O। এবার speed অন্য হতে পারে।",
          "সেটা মুছে পাহারাদারকে ডাকো, ভুল address আর undefined behaviour-এর জন্য: <code>-fsanitize=address,undefined</code>। একটা message আসে, তাতে example.cpp-এর পরে লাইনের নম্বর।",
          "সেরে দাও: <code>&lt;=</code> বদলে <code>&lt;</code>। Message নেই, আর speed 50।",
        ],
        ask: "Message কোন লাইনের কথা বলে?",
        unit: "(লাইন)",
        replies: {
          right: "ঠিক, লাইন 12: সেখানে পাঁচ নম্বর সংখ্যাটা লেখা হয়। কারণটা তার ওপরে, লাইন 11-তে: loop একবার বেশি ঘোরে। short int মানে int16_t।",
          cause: "ভুলের কারণ সেখানেই, আর সারতেও হবে সেখানে। কিন্তু message বলে সেই লাইনের কথা, যেখানে লেখাটা ভুল জায়গায় যায়: তার পরেরটা।",
          prints: "না, ওই লাইন শুধু speed লেখে। ভুলটা হয় তার আগেই।",
          wrong: "না। example.cpp-এর পরে দুটো সংখ্যা: প্রথমটা লাইন, পরেরটা লাইনের ভেতরের জায়গা।",
          empty: "একটা সংখ্যা লেখো।",
        },
        aside: ["পুরো program, হাতে copy করার জন্য", listing("past")],
      },
      {
        name: "ESP32 থাকলে",
        title: "ESP32 থাকলে: ইচ্ছে করে থামিয়ে দাও",
        lines: [
          `এটা না করলেও চলে, আর board-এর ক্ষতি হয় না। Board না থাকলে নাও <a href="${WOKWI}">Wokwi</a>, browser-এর ভেতরে একটা ESP32।`,
          "[copy:Program-টা copy করো]। <code>setup()</code> চলে একবার, শুরুতে। <code>Serial.println</code> লেখে Serial Monitor-এ, মানে যে জানালায় board-এর লেখা আসে।",
        ],
        ticks: [
          "Arduino IDE-তে, বা Wokwi-র নতুন ESP32 project-এ বসাও, আর চালাও। Serial Monitor-এর গতি 115200।",
          "আসে “before”, তারপর Guru Meditation Error। Board আবার শুরু হয়, আর “after” কখনো আসে না।",
          "সেরে দাও: লাইন 4-এর ওপরে লেখো <code>int way = 300;</code>, আর লাইন 4-এ <code>nullptr</code>-এর জায়গায় <code>&amp;way</code>। এবার আসে 300 আর “after”।",
        ],
        remember: "LoadProhibited আর address 0 দেখলে খোঁজো: কোন pointer এখনো কোথাও দেখায় না?",
        aside: ["পুরো program, আর volatile কেন?", listing("nowhere"), "<code>volatile</code> না থাকলে compiler আগেই বুঝে ফেলতে পারত যে p হলো 0, আর তখন অন্য কিছু ঘটত।"],
        sources: [
          "প্রথম চারটা program আমরা চালিয়েছি, 2026-12-29-এ, Compiler Explorer-এর gcc 13.3 দিয়ে। চারপাশের ছবিতে সেই ফলই।",
          `এই শেষেরটা কোনো ESP32 বা Wokwi-তে এখনো কেউ চালায়নি। Message-টা <a href="${CRASHES}">Espressif যেমন লেখে</a> তেমন।`,
        ],
      },
    ],
  },
  en: {
    title: "Variables, memory and pointers",
    names: {
      yours: "your boxes", ofFunction: "the function's boxes", givenBack: "given back", noneOwn: "no boxes of its own", typeHead: ["type", "boxes", "holds"], fromTo: "{a} to {b}", point: "with a point, such as 7.4", turns: "turns of the wheel", inCount: "what is in count",
      boardSays: "What the ESP32 writes", writes: "What the program writes", afterEach: "left and right after each call", mayUse: "there is for loop() and the functions that it calls", scanWants: "scan wants", boxes: "{n} boxes", panes: [["paste the", "program here"], ["+ Add new...", "Executor", "From This"], ["what the program", "writes comes here"]],
    },
    learn: [
      {
        name: "A row of boxes",
        title: "Where does a program keep things?",
        lines: [
          "A robot's program has to remember: how hard a motor should turn, how far away the wall is. That is in its memory, the <b>RAM</b>: a long row of numbered boxes. Each holds one <b>byte</b>, a number from 0 to 255.",
          "A program is lines, each with a ; at its end, done one by one from the top. <code>int left = 120;</code> takes some boxes, names them left, and puts 120 in. That is a <b>variable</b>. Here = means “put into”, not “is equal”.",
          "Press [step:Next line]. Just done: line {line}. What stands behind // is only for people.",
          "After this lesson you will find faults that give no message at all.",
        ],
        remember: "a variable is a name for some boxes of the memory, and = puts a number into them.",
        aside: ["Which language is it, and is the memory truly like this?", "The language is C++. Most programs for the boards of robots are written in it, on an Arduino too.", "The memory is like this, only the numbers are larger. The 1000 is assumed. Where a variable lies is decided by the compiler, the program that turns your lines into the language of the chip. That they lie side by side in this order is assumed for the picture too."],
      },
      {
        name: "The type",
        title: "Why four boxes, and what is int?",
        lines: [
          "One box holds no more than 255. Larger numbers take several. How many, and how to read them, says the word before the name, the <b>type</b>. Choose: [tiny:uint8_t], [two:int16_t], [int:int], [float:float].",
          "An <code>int</code> is a whole number, a <code>float</code> can have a point, and a u at the beginning means: no minus.",
          "[inside:Look into the boxes]: there 1500 is 220 and 5. The second box counts in 256s: 220 + 5 × 256 = 1500. 7.4 is read in another way. The type knows how.",
          "On an ESP32, the small computer in many robots, an int has 4 boxes, on an Arduino Uno only 2. The 16 in <code>int16_t</code> counts bits, 0s and 1s, which come in the next lesson. A box has 8, so it is 2 boxes everywhere.",
        ],
        remember: "the type says how many boxes a variable has, and how they are read.",
      },
      {
        name: "= copies",
        title: "Put one variable into another: are they tied now?",
        lines: [
          "Line 2 says: put what is in left into old. A program does so to compare later: how fast was I before?",
          "[step:Next line]. Just done: line {line}. In line 3 left becomes 130.",
        ],
        ask: "What is in old after line 3?",
        options: ["120", "130"],
        right: 0,
        replies: [
          "Right. Line 2 only copied the number. Since then the two know nothing of each other.",
          "No, 120. Line 2 only copied the number, into old's own boxes. What happens to left later, old does not notice.",
        ],
        remember: "= copies the number. After that, each has boxes of its own.",
        aside: ["Wasn't that different in Python or JavaScript?", "With numbers you see no difference. With a list you do: there, after <code>b = a</code>, both names mean the same list. In C++ a copy is a copy. If two names are to mean one thing you have to write so, as on the screens that come."],
      },
      {
        name: "An address",
        title: "What is the address of a variable?",
        lines: [
          "The number of a variable's first box is its <b>address</b>, as that of a house. You get it with a & before the name: here <code>&amp;left</code> is 1000.",
          "An address is a number too, so it can be kept in a variable. Such a variable is called a <b>pointer</b>, because it points to another one. Its type has a star: <code>int*</code> means “the address of an int”.",
          "[step:Next line]. Just done: line {line}. In line 3 p gets boxes of its own, and 1000 goes in. The arrow says the same. In line 4 p points to right.",
          "On an ESP32 every address takes 4 boxes. What it is good for comes with functions.",
        ],
        remember: "a pointer is a variable that holds the address of another one.",
      },
      {
        name: "Go there",
        title: "How do you get from the address to the number?",
        lines: [
          "Put a star before the pointer: <code>*p</code> means “go to where p points”.",
          "[step:Next line]. Just done: line {line}. In line 3 <code>*p</code> stands to the right of =: the program goes there and fetches the number. In line 4 it stands to the left: the program goes there and puts 99 in. Line 4 does not name left, and yet left is 99 now.",
          "Careful, the star has two jobs. In <code>int* p</code> it is a part of the type. In <code>*p = 99;</code> it says: go there.",
          "Without the star, <code>p = 99;</code> would be another address. The <b>compiler</b>, which makes a program for the chip out of your lines, refuses that: 99 is an int, no address.",
        ],
        remember: "& asks where something is, and * goes there.",
      },
      {
        name: "A function gets copies",
        title: "Can a function change your numbers?",
        lines: [
          "A <b>function</b> is a few lines with a name, between <code>{</code> and <code>}</code>. Lines 1 to 4 only say what readBoth does, so the program begins in line 5. Line 7 calls it and gives it what stands in the brackets. Only then are its lines done. <code>void</code> means that it has no result.",
          "An <b>encoder</b> counts how far a wheel has turned. 640 and 655 stand here for what two encoders would say.",
          "[step:Next line]. Just done: line {line}.",
        ],
        ask: "What is in your left after line 7?",
        options: ["640", "0"],
        right: 1,
        replies: [
          "No, still 0. The function has two variables of its own, also named left and right, and only copies went into them. The 640 lands in its own boxes. When it is done it gives them back.",
          "Right. The function has two variables of its own, also named left and right, and only copies went into them. The 640 lands in its own boxes. When it is done it gives them back.",
        ],
        remember: "a function gets copies. What happens to a copy, your boxes do not notice.",
      },
      {
        name: "Give it the address",
        title: "How does it reach your boxes, then?",
        lines: [
          "Give it the address: [pointers:with pointers]. You call it with <code>&amp;left</code>, the function takes an <code>int*</code>, and <code>*left = 640;</code> goes to that address, into your boxes.",
          "[step:Next line]. Just done: line {line}.",
          "C++ has a shorter way too: [names:with references]. The function's <code>int&amp; left</code> is no new variable but one more name for yours: a <b>reference</b>. You call it with just <code>left</code>. So the & has two jobs too: one more name after a type, the address before a name.",
          "An IMU, which feels how far a robot tilts, gives three numbers at once: <code>readTilt(&amp;x, &amp;y, &amp;z);</code>",
        ],
        remember: "for a function to change your number, give it the address, or a reference.",
        aside: ["Which one should I take?", "With a pointer the & in the call shows: this may be changed. A reference needs no star, and it is always the name of something. In libraries written in C you find only pointers. In your own C++ take what you find easier to read."],
      },
      {
        name: "An array",
        title: "How do you keep many readings?",
        lines: [
          "A sensor has measured four distances. Keep them in one <b>array</b>: several of one type, side by side, under one name. Here <code>dist[4]</code> says: four elements. After that the number in the square brackets is the <b>index</b>, it says which one.",
          "One element is an [narrow:int16_t], 2 boxes, or an [wide:int], 4 boxes.",
        ],
        sliders: { i: "Index" },
        sum: [["1000 + {i} × {size} = {address}", "start + index × boxes of one element"]],
        after: ["There stands {value}, and one gets a copy. The index says how far it is from the start. So the first one has the index 0, and the last of four has 3."],
        remember: "address of an element = start + index × boxes of one element.",
        aside: ["Are arrays and pointers related?", "Yes. <code>dist</code> alone gives you the address of the first element. <code>dist[2]</code> and <code>*(dist + 2)</code> say the same: this + does not count boxes, it counts whole elements."],
      },
      {
        name: "A loop",
        title: "Four times the same, without four lines?",
        lines: [
          "A <b>loop</b> does the lines between <code>{</code> and <code>}</code> again and again. Here it puts four readings in, from 200 on as an example.",
          "In the brackets of <code>for</code> stand three things. <code>int i = 0</code>: at first i is 0. <code>i &lt; 4</code>: as long as i is less than 4, do it once more. <code>i++</code>: after each round add 1 to i.",
          "Watch the picture, or press yourself: [step:Next line]. Just done: line {line}. A ? means that nobody has put anything there yet.",
          "In the end i is 4. That is not less than 4, so the loop stops. It never touches index 4.",
        ],
        remember: "for four elements, i goes from 0 on, as long as <code>i&nbsp;&lt;&nbsp;4</code>.",
      },
      {
        name: "One too far",
        title: "What if the index is one too large?",
        lines: [
          "<code>struct</code> makes one thing out of several variables. They lie side by side in just this order: four readings, then the speed of the motor, 50. <code>robot.speed</code> is the speed in robot.",
          "Line 6 has a small fault: <code>&lt;=</code> means “less or equal”. So this loop goes round for i = 4 too. [step:Next line], just done: line {line}.",
        ],
        ask: "The array has the indexes 0 to 3. What does line 7 do with 4?",
        options: ["It gives an error", "Nothing", "It changes speed"],
        right: 2,
        replies: [
          "No, C++ does not check an index. The place of index 4 is 1008, and speed lies there: from 50 to 204, without any message. The motor suddenly runs four times as fast.",
          "No, it does write, only to the wrong place. The place of index 4 is 1008, and speed lies there: from 50 to 204, without any message. The motor suddenly runs four times as fast.",
          "Right. The place of index 4 is 1008, and speed lies there: from 50 to 204, without any message. The motor suddenly runs four times as fast.",
        ],
        remember: "C++ does not check an index. One too far, and something beside it breaks.",
      },
      {
        name: "Always 204?",
        title: "Is it always 204?",
        lines: [
          "No. The program has got one more line: line 9 writes the speed out. The compiler can make a program out of your lines in several ways.",
          "[plain:Just as it stands]: it does each line as you wrote it. The 204 goes over the 50, then line 9 looks into the box and writes 204.",
          "[fast:To run fast], which is called -O2: now it saves work. It counts on it that no index is wrong. Then nobody has changed speed, so it writes 50 without looking into the box.",
          "In C++ both are allowed. It does not say what happens with a wrong index. That is called <b>undefined behaviour</b>.",
        ],
        remember: "undefined behaviour means that the same fault shows in one place and hides in another.",
      },
      {
        name: "When the boxes are full",
        title: "What if a number does not fit?",
        lines: ["An encoder counts 1,320 a turn, and an ESP32 adds them up in an <code>int16_t</code>. That holds up to 32,767. Turn the wheel:"],
        sliders: { turns: "Turns" },
        sum: [["{turns} × 1,320 = {truly}", "in the boxes: {count}"]],
        after: [
          "Two boxes have 256 × 256 = 65,536 numbers. At 24.8 turns comes the last, and then, as on a clock, the first: −32,768. After 25 turns it is 33,000 − 65,536 = −32,536.",
          "For a plain <code>int</code> C++ does not promise that: when it is full, it is undefined behaviour, and anything may come. An int of an Uno has 2 boxes.",
        ],
        remember: "count in an <code>int32_t</code>, 4 boxes: that lasts 1.6 million turns.",
        aside: ["Why does an int16_t surely go round, and an int not?", "On an ESP32 <code>count + 1</code> is worked out in an int of 4 boxes, so it is rightly 32,768. When it is put into 2 boxes, the upper bits are cut off. GCC, the compiler of ESP32 and Arduino, always cuts like this, and since C++20 it is a rule of the language too. On an Uno the sum itself is done in 2 boxes, and that is where it runs over."],
      },
      {
        name: "If nobody lives there",
        title: "What if nobody lives where a pointer points?",
        lines: [
          "The boxes that a function gets for its work lie on the <b>stack</b>, and at its end it gives them back. [step:Next line], just done: line {line}.",
          "[gone:Somebody who is gone]: the result of measure (<code>return</code>) is the address of its own value. It ends, and other gets the same boxes and puts a 7 in. p finds 7 there, not 42.",
          "[nowhere:Nowhere]: <code>nullptr</code> is the address 0, where nothing of yours lies. An ESP32 notices, writes a message and starts again. <b>LoadProhibited</b>: it tried to fetch from a forbidden address, here 0x00000000, which is 0.",
        ],
        remember: "a pointer is only good as long as somebody lives at its address.",
        aside: ["How much memory does an ESP32 have?", "520 KB in all, and 1 KB is 1024 boxes. 320 KB are for your data: at most 160 KB of it for variables outside all functions, the rest to be asked for. The stack of <code>loop()</code> and the functions that it calls has only 8,192 boxes, if nobody has changed that. What a program asks for while it runs is called the <b>heap</b>, and stays taken until it gives it back itself. One small camera picture, 320 × 240 dots with 2 boxes each, takes 153,600 boxes: nearly half of the room for data."],
        sources: [
          `ESP32: message and EXCVADDR: <a href="${CRASHES}">Espressif, Fatal Errors</a>. Memory: <a href="${MEMORY}">Memory Types</a>. The stack of loop(): <a href="${LOOP}">arduino-esp32</a>. An int has 32 bits: <a href="${WIDTHS}">Espressif</a>. On an Uno it has 16: <a href="${UNO}">Arduino</a>.`,
          `Where C++ promises nothing: <a href="${OPEN}">cppreference</a>. Cutting off: <a href="${CUT}">draft of the C++ standard</a> and <a href="${GCC}">GCC</a>. The order in a struct: <a href="${ORDER}">draft of the C++ standard</a>.`,
          `1,320 for a turn: <a href="${COUNTS}">Robotics Wiki</a>. 24.8 turns and 1.6 million turns are computed.`,
          "The boxes in the pictures come from a small interpreter that was compared with g++ 13.3. Both the 204 and the 50 with -O2 were seen with that g++. The numbers from 1000 on, the order of the variables and the readings are assumed.",
        ],
      },
    ],
    practice: [
      {
        name: "Find the box",
        ask: "At which address is the element with index 6?",
        how: "An array of ten numbers of the type <code>int32_t</code> begins at box 2000. The picture shows the first three. A ? means that nobody has put anything there yet.",
        unit: "(number of the box)",
        replies: {
          right: "Right. 2000 + 6 × 4 = 2024. 32 bits are 4 boxes.",
          plain: "That is only 6 boxes further. But one element has several boxes: 32 bits, and a box holds 8.",
          short: "Nearly! That would be so for an int16_t, with 2 boxes each. 32 bits are 4 boxes.",
          fromOne: "That is index 5. The first one has the index 0, so index 6 is the seventh.",
          wrong: "No. First how many boxes one element has: 32 bits divided by 8. That times the index, and add the start.",
          empty: "Write a number.",
        },
      },
      {
        name: "Follow the pointer",
        ask: "What is in a at the end?",
        how: "The first three lines are done, and p points to a. Do the other three on paper: draw the boxes of a and b, and an arrow.",
        unit: "(number)",
        replies: {
          right: "Right. Line 4 puts the 8 of b to where p points, into a. Line 5 turns the arrow to b, so the 3 goes into b.",
          last: "No, the 3 goes into b: line 5 had turned the arrow to b before.",
          first: "No, the 5 was there only until line 4. There the star goes to the boxes of a, and puts the number of b in.",
          address: "That is an address. Addresses are in p. In a there is an ordinary number.",
          wrong: "No. Go line by line: to whom does the arrow point now? With a star the boxes there change, without a star the arrow itself turns.",
          empty: "Write a number.",
        },
      },
      {
        name: "The board starts again",
        ask: "Which line brought it down?",
        how: ["Now and then an ESP32 writes this message and starts again. found says whether a sensor has found something: true (1) is yes, false (0) is no. This time it has found nothing.", "<code>if</code> does the line inside it only when what stands in the brackets is true."],
        options: ["Line 3", "Line 5", "Line 7"],
        right: 2,
        replies: [
          "No. There is nothing wrong with a nullptr. It only means: points nowhere yet. What is wrong is to go there.",
          "No, line 5 was not done at all, because found is false. It would have given nearest a good address.",
          "Right. nearest still holds 0, and the star goes there. Ask first: if (nearest != nullptr). != means “is not equal”.",
        ],
      },
      {
        name: "A large array",
        ask: "How many boxes does scan want on an ESP32?",
        how: ["Somebody wants to gather 3000 distances and writes line 2 inside <code>loop()</code>. <code>loop()</code> is the function that an ESP32 calls again and again. It and the functions that it calls have 8,192 boxes on the stack together."],
        unit: "boxes",
        replies: {
          right: "Right. 3000 × 4 = 12,000, and there are only 8,192: the program crashes. Write the array outside all functions. There it does not lie on the stack but in the part for data, where such variables have up to 163,840 boxes. As int16_t it would need half as many.",
          count: "That is how many numbers there are. How many boxes has each int on an ESP32?",
          uno: "That is so on an Uno, where an int has 2 boxes. On an ESP32 an int has 4.",
          bits: "That is counted in bits. A box holds 8 bits, so divide by 8.",
          wrong: "No. How many numbers, times the boxes of one int on an ESP32.",
          empty: "Write a number.",
        },
      },
    ],
    build: [
      {
        name: "What you need",
        title: "Now run it yourself",
        lines: [
          `You need a computer with a browser, paper and a pencil. <a href="${EXPLORER}">Compiler Explorer</a> makes a program of your lines and runs it, free and without an account. Your own compiler will do too.`,
          "[copy:Copy the program]. See below what it says.",
        ],
        warning: "What you paste goes to that page's server. Never paste a password or anything secret.",
        ticks: [
          "Open the page. Close the notice, if one comes up.",
          "Delete what is on the left and paste the program.",
          "On the right press <b>+ Add new...</b>, then <b>Executor From This</b>.",
          "In part 3, below Program stdout, stands 120.",
        ],
        remember: "first write on paper what will come, then paste. The program runs by itself.",
        aside: ["The whole program, and what its lines mean", listing("first"), "<code>#include &lt;iostream&gt;</code> brings what is needed for writing. In <code>main</code> every C++ program begins. <code>std::cout &lt;&lt; left</code> writes what is in left, and <code>\"\\n\"</code> goes to a new line."],
      },
      {
        name: "See the addresses",
        title: "Do the addresses fit the sum?",
        lines: ["[copy:Copy the program], but do not paste it yet. <code>(long)</code> before an address means: write it as an ordinary number. Here too an int has 4 boxes."],
        ticks: [
          "Write on paper: by how much is the address of <code>ticks[3]</code> larger than that of <code>ticks[0]</code>?",
          "Now paste it. Three long numbers come, for this computer's addresses have 8 boxes. They may be others each time. Take the first one away from the last.",
          "Change the array's <code>int</code> to <code>int16_t</code>, and add <code>#include &lt;cstdint&gt;</code> at the very top. Write down first: how much is it now?",
        ],
        ask: "With int, how far is it from index 0 to 3?",
        unit: "boxes",
        replies: {
          right: "Right. From index 0 to index 3 it is 3 × 4 = 12 boxes. And an int16_t has half as many boxes.",
          count: "That is how many elements. Each has 4 boxes.",
          four: "In the third line stands index 3, not 4.",
          one: "That is as far as the next element, the second number. The third one belongs to index 3.",
          wrong: "No. How many elements is it from index 0 to index 3, and how many boxes has each?",
          empty: "Write a number.",
        },
        aside: ["The whole program, to copy by hand", listing("boxes")],
      },
      {
        name: "Swap",
        title: "Which function truly swaps?",
        lines: [
          "All three functions want to swap left (120) and right (80). kept holds one of them meanwhile, or it would be lost. The program calls the three in turn, without setting anything back, and writes both each time.",
          "[copy:Copy the program], but do not paste it yet.",
        ],
        ticks: ["Write three lines on paper: after swapCopies, after swapThere, after swapNames.", "Paste the program and compare."],
        ask: "What comes?",
        options: ["120 80, then 80 120, then 80 120", "80 120, then 120 80, then 80 120", "120 80, then 80 120, then 120 80"],
        right: 2,
        replies: [
          "Nearly! The third one truly swaps too, by reference. Swapped twice, they are as before: 120 80.",
          "No. The first one gets copies, and swaps only those. So the first line is still 120 80.",
          "Right. The first one swaps only its copies. The second one follows the addresses and swaps yours. The third one swaps them again, by reference, so all is as before.",
        ],
        aside: ["The whole program, to copy by hand", listing("swap")],
      },
      {
        name: "Have the fault found",
        title: "Let the computer find the fault",
        lines: [
          `The robot whose index is one too large now writes its speed. 50 would be right. A compiler can add a guard that checks every index, a <a href="${GUARD}">sanitizer</a>.`,
          "[copy:Copy the program]. The picture shows its last part.",
        ],
        ticks: [
          "Paste it. We got 204. You may get another.",
          "In part 3, Compiler options, write <code>-O2</code>, a capital O. The speed may change.",
          "Delete that and call the guard, for wrong addresses and undefined behaviour: <code>-fsanitize=address,undefined</code>. A message names a line, after example.cpp.",
          "Mend it: <code>&lt;=</code> becomes <code>&lt;</code>. No message, and speed 50.",
        ],
        ask: "Which line does the message name?",
        unit: "(line)",
        replies: {
          right: "Right, line 12: there the fifth number is written. The cause is above it, in line 11: the loop goes one round too many. short int is int16_t.",
          cause: "The cause of the fault is there, and there it has to be mended. But the message names the line in which the writing goes to the wrong place: the next one.",
          prints: "No, that line only writes the speed. The fault happens before it.",
          wrong: "No. After example.cpp there are two numbers: the first is the line, the second the place in that line.",
          empty: "Write a number.",
        },
        aside: ["The whole program, to copy by hand", listing("past")],
      },
      {
        name: "If you have an ESP32",
        title: "If you have an ESP32: bring it down on purpose",
        lines: [
          `You can leave this out. It does the board no harm. Or take <a href="${WOKWI}">Wokwi</a>, an ESP32 in the browser.`,
          "[copy:Copy the program]. <code>setup()</code> runs once. <code>Serial.println</code> writes to the Serial Monitor, a window.",
        ],
        ticks: [
          "Start it in the Arduino IDE or a new ESP32 project of Wokwi. Set the Serial Monitor to 115200.",
          "First comes “before”, then the error. “after” never comes.",
          "Mend it: write <code>int way = 300;</code> above line 4, and in line 4 <code>&amp;way</code> instead of <code>nullptr</code>. Now 300 and “after” come.",
        ],
        remember: "when you see LoadProhibited and the address 0, look for a pointer that points nowhere yet.",
        aside: ["The whole program, and why volatile?", listing("nowhere"), "Without <code>volatile</code> the compiler could work out beforehand that p is 0, and then something else would happen."],
        sources: [
          "We ran the first four programs on 2026-12-29, with gcc 13.3 on Compiler Explorer. The pictures show what came out.",
          `Nobody has run this last one yet, on an ESP32 or on Wokwi. The message is written as <a href="${CRASHES}">Espressif writes it</a>.`,
        ],
      },
    ],
  },
};
