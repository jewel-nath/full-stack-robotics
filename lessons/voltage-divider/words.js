// Every word of this lesson, in both languages. The two say the same: whoever changes one changes the other.
//
//   [second:put in the second one]   words that can be pressed: they do something in the picture
//   {ratio}                          a number that the picture gives back
//
// `right` names the reply that is right. `aside` is folded: a question that some will ask, and its answer.

const WIKI = "https://robotics-wiki.jewelnath.dev/wiki";
const SONAR = `${WIKI}/components/sensors/distance-sensor.html`;
const CONVERTERS = `${WIKI}/components/power/voltage-converter.html`;
const PACK = `${WIKI}/components/power/battery.html`;
const SETTLES = { bn: "../kcl-and-kvl/?bn#learn-9", en: "../kcl-and-kvl/?en#learn-9" }; // where the middle wire comes to rest
const ECHO = "https://cdn.sparkfun.com/datasheets/Sensors/Proximity/HCSR04.pdf";
const LEVEL = "https://learn.adafruit.com/ultrasonic-sonar-distance-sensors/overview";
const CHIP = "https://documentation.espressif.com/esp32_datasheet_en.pdf";
const YES_NO = "https://docs.espressif.com/projects/arduino-esp32/en/latest/api/gpio.html";
const HOW_MANY = "https://docs.espressif.com/projects/arduino-esp32/en/latest/api/adc.html";
const EXACT = "https://docs.espressif.com/projects/esp-idf/en/v4.4/esp32/api-reference/peripherals/adc.html";
const PAIR = "https://thepihut.com/blogs/raspberry-pi-tutorials/hc-sr04-ultrasonic-range-sensor-on-the-raspberry-pi";
const BAG = "https://www.adafruit.com/product/3942";
const KIT = "https://www.sparkfun.com/products/10969";
const CHARGER = "https://www.samsung.com/sg/mobile-accessories/travel-adaptor-3-pin-afc-15w-micro-usb-white-ep-ta20uweuggb";
const RED = "https://www.vishay.com/docs/83055/tlur540.pdf";
const MOTOR = "https://www.adafruit.com/product/3777";
const STEADY = "https://www.pololu.com/product/2842";
const HOLDS = "https://en.wikipedia.org/wiki/Voltage_regulator";
const POT = "https://en.wikipedia.org/wiki/Potentiometer";
const KNOB = "https://www.rcscomponents.kiev.ua/datasheets/kls4-wh148-datasheet.pdf";
const STICK = "https://www.adafruit.com/product/3102";
const SERVO = "https://en.wikipedia.org/wiki/Servo_(radio_control)";
const CELL = "https://learn.adafruit.com/photocells/using-a-photocell";
const FREED = "https://en.wikipedia.org/wiki/Photoresistor";
const SHOPS = ["https://www.engineeringelectronics.com.bd/home/68-10k-ohm-potentiometer.html", "https://electronics.com.bd/components-price-in-Bangladesh/10k-ohm-variable-pot-resistor-good-quality", "https://labtexbd.com/product/10k-ohm-potentiometer"];
const CHECKED = "https://spinningnumbers.org/a/voltage-divider-design.html";
const BOARD = "https://www.busboard.com/documents/datasheets/BPS-DAT-(BB400)-Datasheet.pdf";

const LETTERS = Object.fromEntries(Object.entries({ whole: ["V", "in"], middle: ["V", "out"], upper: ["R", 1], lower: ["R", 2] }).map(([name, [one, small]]) => [name, `<span class="letters">${one}<sub>${small}</sub></span>`])); // the same in both languages
const FORMULA = `${LETTERS.middle} = ${LETTERS.whole} × ${LETTERS.lower} ÷ (${LETTERS.upper} + ${LETTERS.lower})`;

export const WORDS = {
  bn: {
    title: "Voltage divider",
    middle: "মাঝের তার",
    names: { sensor: "Sensor", brain: "Brain", charger: "Charger", own: "Brain-এর 3.3 V", battery: "Battery", board: "Wi-Fi board", converter: "Converter", most: "সীমা", least: "নিশ্চিত", cells: "দুটো battery, 3 V" },
    water: { tank: "Tank", pump: "Pump", narrow: ["সরু পাইপ\n= resistor", "Shower\n= resistor"], tube: ["কাচের নল\n= pin", "কাচের নল\n= মাঝের তার"], tap: "রান্নাঘরের কল\n= load" },
    kit: { battery: ["Battery, 6 V", "ঠেলা দেয়"], board: ["Breadboard", "সব জোড়া লাগে এখানে"], meter: ["Multimeter", "মাঝের তার পড়ে"], pair: ["330 Ω, 2টা", "ওপরেরটা, আর load"], large: ["1000 Ω, 1টা", "নিচেরটা"], wires: ["তার, 4টা", "পথ বানায়"], clips: ["Clip-এর তার, 2টা", "probe ধরে রাখে"], motor: ["Motor", "বড় load"], knob: ["Knob, 10 kΩ", "নতুন"] },
    learn: [
      {
        name: "5 V আর 3.6 V",
        title: "এই pin কি 5 V সইবে?",
        lines: [
          "এই robot-এর চোখ দুটো একটা sensor। এক চোখ শব্দ ছাড়ে, সামনের কিছুতে লেগে সেটা ফেরে অন্য চোখে। শব্দ যতক্ষণ পথে, sensor একটা তারে 5 V ধরে রাখে।",
          "তারটা যায় ওর brain-এ, ছোট একটা computer: microcontroller। সেখানে একটা ধাতুর পা, <b>pin</b>, টের পায় তারে volt আছে কি না। যত বেশিক্ষণ থাকে, সামনের জিনিস তত দূরে।",
          "কিন্তু এই brain চলে 3.3 V-এ, আর ওর pin সয় বড়জোর 3.6 V।",
        ],
        ask: "ফাঁকটায় কী বসালে pin বাঁচবে?",
        options: ["শুধু তার", "একটা resistor", "দুটো resistor"],
        right: 2,
        replies: [
          "না। Pin পেলো পুরো 5 V, সীমার চেয়ে 1.4 V বেশি। এতে ওটা নষ্ট হতে পারে।",
          "না। LED-কে একটাই বাঁচিয়েছিল, অথচ এই pin এখনো পুরো 5 V পাচ্ছে! কেন, সেটা পরের দুই screen-এ।",
          "ঠিক। একটা তারের পথে, আরেকটা সেখান থেকে 0 V-এর তারে। Pin পায় 3.33 V। দুটো কেন লাগে, পরের তিন screen-এ।",
        ],
        remember: "জোড়ার আগে দেখো কে কত volt দেয়, আর কে কত সয়।",
        aside: ["অনেকে তো এই sensor সোজা লাগায়, আর চলেও?", "চলে, হয়তো অনেক দিন। কিন্তু এই brain যারা বানায়, তারা বলে সীমার ওপরে গেলে সেটা চিরদিনের জন্য নষ্ট হতে পারে। কবে, সেটা বলে না। এক মাস পরে হঠাৎ মরা একটা pin খুঁজে পাওয়া কঠিন। দুটো resistor তার চেয়ে সহজ।"],
      },
      {
        name: "Pin কী নেয়",
        title: "Pin-এ কি current ঢোকে?",
        lines: [
          "এই ছবিতে উঁচু মানে বেশি volt। বাঁ পাশে sensor-এর 5 V, battery-র মতো আঁকা। সাদা ফোঁটারা charge। তারে একটা resistor বসানো, তবু pin-এ 5 V।",
          "কারণটা pin-এ। ফোঁটারা দাঁড়িয়ে আছে, মানে current ঢোকে না। Brain-এ দুটো তার গেছে ঠিকই, কিন্তু ভেতরে ওরা জোড়া না। Pin-এর পথ ভেতরে গিয়েই শেষ।",
          "[water:পানিতে দেখো]। Tank হলো sensor-এর 5 V, সরু পাইপ resistor, আর pin একটা কাচের নল। পানি তাতে একবার ওঠে, tank-এর সমান উঁচুতে, তারপর দাঁড়িয়ে থাকে। Pin-ও তেমন একটু charge নিয়ে ভরে যায়, তারপর শুধু দেখে সে কত উঁচুতে।",
        ],
        remember: "pin শুধু দেখে কত volt, current নেয় না।",
        aside: ["একদমই না?", "প্রায় কিছুই না: এই brain-এর একটা pin নেয় বড়জোর 0.00005 mA। LED-র 12 mA-এর তুলনায় দুই লাখ ভাগের এক ভাগেরও কম।"],
      },
      {
        name: "একটায় হয় না",
        title: "একটা resistor-এ হলো না কেন?",
        lines: [
          "LED-র পথে একটা resistor-ই volt কমিয়েছিল, কারণ সেখানে current চলছিল। Charge নামে হোঁচট খেয়ে, আর হোঁচট খায় শুধু চললে।",
          "এখানে কেউ চলে না, তাই হোঁচটও নেই, আর কেউ নামেও না। Resistor-এর দুই মাথাতেই 5 V। দুই মাথা সমান উঁচুতে, তাই ছবিতে সে শুয়ে আছে।",
          "বড় একটা বসিয়ে দেখো: [r1:1 kΩ], [r10:10 kΩ], [r100:100 kΩ]। যত বাঁক, তত বেশি ohm। কিন্তু volt বদলায় না।",
        ],
        remember: "current না চললে resistor-এ volt কমে না, সে যত বড়ই হোক।",
      },
      {
        name: "একটা পথ দাও",
        title: "Current-কে একটা পথ দাও",
        lines: [
          "Volt কমাতে হলে current চালাতে হবে। Pin পথ দেয় না, তাই পথটা তুমি দাও: [second:আরেকটা resistor বসাও], 2 kΩ-এর, তারটা থেকে 0 V পর্যন্ত।",
          "এবার charge নামে দুই ধাপে, series-এ যেমন: কিছুটা ওপরেরটায়, বাকিটা নিচেরটায়। তাই দুটোর মাঝের তার 5 V থেকে নেমে এলো 3.33 V-এ। কেন ঠিক অতটা, সেটা পরের screen-এ।",
          "Pin এই মাঝের তারেই জোড়া, দুটো মিলে একই node। তাই সে-ও পায় 3.33 V, আর বেঁচে থাকে।",
          "এই কৌশলের নাম <b>voltage divider</b>। Divide মানে ভাগ করা।",
        ],
        remember: "দুটো resistor লাগে, কারণ নিচেরটাই current-কে পথ দেয়।",
        aside: ["তাহলে তো সারাক্ষণ current চলে?", "চলে, যতক্ষণ তারে 5 V। তবে অল্প, মাত্র 1.67 mA: LED যা নেয় তার সাত ভাগের এক ভাগ। আরও কম চাইলে নাও বড় দুটো, পরের screen-এ দেখো।"],
      },
      {
        name: "কত উঁচু",
        title: "মাঝের তার কত উঁচুতে থাকে?",
        lines: [
          "এখানে resistor-এর ভেতরে প্রতিটা বাঁক 1 kΩ। সবগুলো দিয়ে একই current যায়, গোল দাগে দেখো কত। তাই সবগুলোয় সমান volt কমে: বাঁ পাশের ছোট দাগে দেখো, ধাপগুলো সমান উঁচু।",
          "ওপরে 1 kΩ, নিচে 2 kΩ: মোট তিন ধাপ, দুটো মাঝের তারের নিচে। তাই সে আছে 5 V-এর তিন ভাগের দুই ভাগ উঁচুতে।",
          "এবার খুঁজে বের করো: আর কোন দুটো resistor-এ মাঝের তার ঠিক এই 3.33 V-এর দাগেই থাকে?",
        ],
        sliders: { upper: "ওপরেরটা", lower: "নিচেরটা" },
        after: ["নিচেরটা ওপরেরটার {ratio} গুণ, আর মাঝের তারে {middle} V। বড় resistor-এ বদলায় শুধু current: ফোঁটা আস্তে চলে।"],
        remember: "মাঝের তার কত উঁচু, সেটা ঠিক করে একটা আরেকটার কয় গুণ, কে কত বড় সেটা না।",
      },
      {
        name: "সংখ্যায়",
        title: "একই কথা সংখ্যায়",
        lines: ["ছবি ছাড়াও মাঝের তারের voltage বের করা যায়। আগে দেখো, প্রতি 1 kΩ-এ কত volt কমে। তারপর গোনো, মাঝের তারের নিচে কয়টা kΩ:"],
        sum: [["{upper} kΩ + {lower} kΩ = {both} kΩ", "দুটো মিলে"], ["5 V ÷ {both} = {each} V", "প্রতি 1 kΩ-এ কমে"], ["5 V × {lower} ÷ {both} = {middle} V", "নিচের {lower} kΩ-এ এর {lower} গুণ: মাঝের তার"]],
        sliders: { upper: "ওপরেরটা", lower: "নিচেরটা" },
        after: ["অন্য দুটো নাও। আগে নিজে হিসাব করো, তারপর দেখো মেলে কি না। আর 5 V-এর জায়গায় 10 V হলে মাঝের তারেও দ্বিগুণ, কারণ ভাগটা একই।"],
        remember: "মাঝের voltage = পুরো voltage × নিচেরটা ÷ দুটো মিলে।",
        aside: ["Ohm's law দিয়ে, মানে V = I × R, করলেও কি একই আসে?", "আসে, শুধু একটু ঘুরে। দুটো দিয়েই যায় 5 V ÷ 3000 Ω = 0.001667 A। নিচেরটায় তাই কমে 0.001667 A × 2000 Ω = 3.33 V।"],
      },
      {
        name: "অক্ষরে",
        title: "একই কথা অক্ষরে",
        lines: ["বই আর internet-এ এই হিসাবটাই লেখা থাকে অক্ষরে। প্রতিটা অক্ষর শুধু একটা নাম, program-এর variable-এর মতো:"],
        formula: FORMULA,
        sum: [[LETTERS.whole, "পুরো voltage: যা ঢোকে, in"], [LETTERS.middle, "মাঝের তারের voltage: যা বের হয়, out"], [LETTERS.upper, "ওপরের resistor"], [LETTERS.lower, "নিচের resistor"]],
        after: ["নামের জায়গায় সংখ্যা বসাও, bracket-এর ভেতরটা আগে: 5 × 2 ÷ (1 + 2) = 5 × 2 ÷ 3 = 3.33 V। আগের screen-এর হিসাবটাই।", "ছবিতেও এখন নামগুলো বসানো। [numbers:সংখ্যা দেখাও]।"],
        remember: "গুণ হয় নিচের resistor দিয়ে, কারণ মাঝের তার বসে আছে ওটার মাথায়।",
      },
      {
        name: "কোন দুটো",
        title: "কোন দুটো resistor নেবে?",
        lines: [
          "চাই 3.3 V। তাহলে নিচেরটায় কমবে 3.3 V, আর ওপরেরটায় বাকিটা: 5 − 3.3 = 1.7 V। প্রায় 2 ভাগ আর 1 ভাগ, তাই [k12:নিচে 2 kΩ, ওপরে 1 kΩ]।",
          "ঠিক 3.3 না হলেও চলে। 3.6-এর নিচে থাকলে pin বাঁচে, আর 2.5-এর ওপরে থাকলে নিশ্চিত টের পায়: ওর data sheet-এ, মানে documentation-এ, তা-ই লেখা। তাই দুই দাগের মাঝে থাকলেই হলো।",
          "সাধারণ বাক্সে 2 kΩ প্রায়ই থাকে না। যা থাকে, তা দিয়ে দেখো, বড়টা নিচে: [k22:1 আর 2.2 kΩ], [k33:2.2 আর 3.3 kΩ]। পরেরটা দুই দাগ থেকেই দূরে। সেটাই ভালো, কারণ resistor নিজেই 5% কম-বেশি হয়।",
          "[turned:উল্টো বসালে] মাত্র 1.67 V: pin বাঁচে, কিন্তু টের পায় কি না, ঠিক নেই।",
        ],
        remember: "যত volt রাখতে চাও, সেটা নিচেরটার ভাগ। বাকিটা ওপরেরটার।",
        aside: ["1 আর 2 কেন, 10 আর 20 kΩ না কেন?", "দুই জোড়াতেই 3.33 V, আর বড়তে current কম যায়। কিন্তু খুব বড় হলে সামান্য কিছু ঝোলালেই মাঝের তার নেমে যায়, সেটা একটু পরে দেখবে। Pin-এর জন্য লোকে নিচেরটা নেয় 1 থেকে 10 kΩ-এর মতো।"],
      },
      {
        name: "Load",
        title: "মাঝের তার থেকে কি motor চলবে?",
        lines: [
          "এবার 5 V দেয় একটা phone charger। সে 2 A পর্যন্ত দিতে পারে, তাই current-এর অভাব হবে না।",
          "মাঝের তারে যা ঝোলাও, তার নাম <b>load</b>। ঝোলাও [pin:একটা pin]: 3.33 V-ই থাকে। তারপর [light:একটা আলো], মানে LED আর ওর 330 Ω: জ্বলে, তবে মিটমিট করে। তারটা নেমে গেছে 2.4 V-এ।",
          "এবার হলুদ motor-টা। দুটো battery-তে, মানে 3 V-এ, সে ভালোই ঘোরে, ছবিতে দেখো। আর মাঝের তারে তো 3.33 V!",
        ],
        ask: "ওটা মাঝের তারে ঝোলালে কী হবে?",
        options: ["আস্তে ঘুরবে", "জোরে ঘুরবে", "ঘুরবে না"],
        right: 2,
        replies: [
          "না, একটুও ঘোরে না। মাঝের তার নেমে গেছে প্রায় শূন্যে, 0.02 V-এ, আর নিচের resistor চেপ্টা হয়ে গেছে।",
          "না, একটুও ঘোরে না। মাঝের তার নেমে গেছে প্রায় শূন্যে, 0.02 V-এ, আর নিচের resistor চেপ্টা হয়ে গেছে।",
          "ঠিক। মাঝের তার নেমে গেছে প্রায় শূন্যে, 0.02 V-এ, আর নিচের resistor চেপ্টা হয়ে গেছে। কেন, সেটা পরের দুই screen-এ।",
        ],
        remember: "মাঝের তারে load ঝোলালে voltage নামে। যে যত current চায়, তত বেশি।",
      },
      {
        name: "কেন নামে",
        title: "মাঝের তার নেমে যায় কেন?",
        lines: [
          "বাসায়ও এমন হয়: কেউ রান্নাঘরের কল খুললে তোমার shower-এর জোর কমে। [water:পানিতে দেখো]।",
          "এবার তারে, সহজ একটা load দিয়ে: নিচেরটার পাশে [hang:আরেকটা 2 kΩ ঝোলাও]। ছবি এবার ধীরে চলে।",
          "মাঝের তার থেকে নামার পথ এখন দুটো। প্রথম মুহূর্তে ঢোকে 1.67 mA, কিন্তু বের হয় দুই পথেই 1.67 mA করে, মানে দ্বিগুণ।",
          "তাই তারে charge কমতে থাকে। কম হলে ওরা একে অন্যকে কম ঠেলে, আর ঠেলা কম মানে voltage কম: তারটা নামে। কোথায় থামে, সেটা পরের screen-এ।",
        ],
        remember: "load হলো নামার আরেকটা পথ। যত ঢোকে তার চেয়ে বেশি বের হলে মাঝের তার নামে।",
      },
      {
        name: "কোথায় থামে",
        title: "কোথায় গিয়ে থামে?",
        lines: [
          `মাঝের তার যত নামে, ওপরেরটায় তত বেশি volt কমে, তাই ঢোকে তত বেশি। আর নিচের দুটোর জন্য থাকে তত কম, তাই বের হয় তত কম। একসময় যত ঢোকে, ঠিক তত বের হয়। তারটা সেখানেই থামে, <a href="${SETTLES.bn}">“KCL আর KVL”-এ</a> যেমন।`,
          "[two:2 kΩ ঝোলালে] সেটা 2.5 V-এ: 2.5 mA ঢোকে, 1.25 + 1.25 mA বের হয়।",
          "[turns:Motor ঝোলালে] প্রায় শূন্যে। ঘোরার আগে motor শুধু একটা তার, মাত্র 4 Ω। ওপরেরটা দিয়ে আসতে পারে বড়জোর 5 ÷ 1000 = 0.005 A, মানে 5 mA। 4 Ω-এ তাতে কমে মাত্র 0.005 × 4 = 0.02 V। নিচের resistor তাই চেপ্টা: ওতে volt প্রায় নেই। আর motor-এর লাগে 150 mA।",
        ],
        remember: "load-এর সব current আসে ওপরের resistor দিয়ে। সে যতটা আসতে দেয়, তার বেশি কেউ পায় না।",
        aside: ["2.5 V কি আগে থেকেই বের করা যায়?", "যায়, “KCL আর KVL”-এর মতো: নিচের দুটোর বদলে একটা। শুধু এর জন্য ধরি 10 V। তখন যেত 10 ÷ 2000 + 10 ÷ 2000 = 0.01 A, তাই 10 ÷ 0.01 = 1000 Ω। ওপরের resistor-ও 1000 Ω। সমান দুটো মানে অর্ধেক, 2.5 V।"],
      },
      {
        name: "কী ঝোলানো যায়",
        title: "কী ঝোলানো যায়, কী যায় না?",
        lines: [
          "Load-এর ohm যত বেশি, সে তত কম current নেয়, তাই মাঝের তারও তত কম নামে। ঝোলাও [l2:2 kΩ], [l20:20 kΩ], [l200:200 kΩ]।",
          "20 kΩ হলো নিচেরটার দশ গুণ, তাই সে নেয় নিচেরটার দশ ভাগের এক ভাগ current। তারটা তাতে নামে মাত্র 3%, আর resistor নিজেই 5% কম-বেশি হয়। এটুকু চলে। তাই নিয়ম হলো দশ ভাগের এক ভাগ।",
          "কিছু না ঝোলালে নিচেরটায় চলে 5 V ÷ 3000 Ω = 0.00167 A, মানে 1.67 mA। এর দশ ভাগের এক ভাগ 0.17 mA। Pin নেয় মাত্র 0.00005 mA: ঝোলাও নিশ্চিন্তে। LED চায় 12 mA, motor 150 mA: এখানে ওরা চলবে না।",
          "কোন জিনিস কত current নেয়, সেটা ওর data sheet-এ থাকে। না থাকলে multimeter দিয়ে মাপো।",
        ],
        remember: "load নিতে পারে নিচেরটার current-এর বড়জোর দশ ভাগের এক ভাগ।",
      },
      {
        name: "Converter",
        title: "তাহলে motor চালাবে কে?",
        lines: [
          "Charger নিজে, বা একটা battery। ওরা যত current লাগে তত দেয়, পথে কোনো resistor নেই। এই motor চলে 3 থেকে 6 V-এ, তাই 5 V-এ [direct:সোজা লাগাও]।",
          `Volt না মিললে মাঝে বসে একটা <a href="${CONVERTERS}"><b>converter</b></a>, ছোট একটা board। ধরো, তোমার চাই 3.3 V: [fed:divider সরিয়ে converter বসাও]।`,
          "Converter নিজের voltage সারাক্ষণ মাপে, আর একটু নামলেই বেশি current ছাড়ে। তাই motor ঝোলালেও 3.3 V থাকে। ভেতরে কী আছে, সেটা “LDO আর buck converter” lesson-এ।",
        ],
        remember: "divider শুধু জানায় কত volt। কিছু চালাতে লাগে battery, charger বা converter।",
        aside: ["নিজের resistor দুটো খুব ছোট নিলেই তো হয়?", "তাতে মাঝের তার কম নামে, ঠিকই। কিন্তু [tiny:1 Ω আর 2 Ω] নিলে 5 ÷ 3 = 1.67 A সারাক্ষণ চলে, কিছু না ঝোলালেও। তাতে 8 W-এর বেশি heat, আর ছোট একটা resistor সয় 1/4 W। দুটোই পুড়ে যায়।"],
      },
      {
        name: "Knob",
        title: "ঘোরালে voltage বদলায়",
        lines: [
          "পুরোনো radio-র volume-এর knob ভাবো। ভেতরে লম্বা একটা resistor, গোল করে বাঁকানো, আর তার গায়ে সরে একটা ধাতুর কাঁটা। এর নাম <b>potentiometer</b>।",
          "কাঁটা যেখানে ছোঁয়, মাঝের তার শুরু হয় সেখানে। তার ওপরে যতটুকু, সেটা ওপরের resistor, বাকিটা নিচেরটা। ঘোরাও:",
        ],
        sliders: { angle: "Knob" },
        after: [
          "ওপরে এবার brain-এর নিজের 3.3 V, তাই pin সব সময় নিরাপদ।",
          "Program একটা pin-কে দুইভাবে পড়তে পারে: volt আছে না নেই, মানে true বা false, নয়তো কত volt, মানে একটা সংখ্যা। Sensor-এ লাগতো প্রথমটা, এখানে দ্বিতীয়টা। 300 degree-তে 3.3 V, তাই 1.1 V, মানে তিন ভাগের এক ভাগ, হলো 100 degree।",
        ],
        remember: "potentiometer angle-কে voltage বানায়।",
        aside: ["Robot-এ এমন knob কোথায় থাকে?", "Joystick-এ দুটো, আর servo-র ভেতরে একটা। Servo হলো সেই motor, যে বলে দেওয়া angle-এ গিয়ে থামে। এটা দিয়েই সে জানে, পৌঁছেছে কি না।"],
      },
      {
        name: "আলো",
        title: "আলো থেকে voltage",
        lines: [
          "এই resistor-টার ohm নিজে থেকেই বদলায়। আলো পড়লে কমে, কারণ আলো ওর ভেতরে আটকে থাকা charge ছাড়িয়ে দেয়, তাই চলার মতো charge বাড়ে। এটা একটা <b>light sensor</b>, দোকানে নাম LDR: light dependent resistor। সে ওপরে, আর নিচে সাধারণ 10 kΩ।",
          "[bright:উজ্জ্বল ঘরে] ওটা মাত্র 1.5 kΩ, ওপরে কমে অল্প, তাই মাঝের তারে 2.9 V। [dim:আধো আলোয়] 10 kΩ, ঠিক অর্ধেক। [dark:চাঁদের আলোয়] 70 kΩ, প্রায় সবটাই কমে ওপরে, মাঝের তারে 0.4 V।",
          "Program-এ একটা “if”, আর 1 V-এর নিচে নামলেই robot নিজের আলো জ্বালায়। এমন sensor দুই পাশে দুটো লাগালে program দুই সংখ্যা মেলায়, আর robot ঘোরে যেদিকে বেশি: আলোর দিকে।",
          "আর শুরুর কাজটা? 5 V-এর sensor, 3.6 V-এর pin: মাঝে কোন দুটো resistor, সেটা এখন তুমিই বলতে পারো।",
        ],
        remember: "একটার ohm বদলালে মাঝের voltage বদলায়। সেটা মেপেই robot টের পায়।",
        aside: ["নিচে 10 kΩ-ই কেন?", "কারণ সেটা মাঝামাঝি: light sensor-টা আলোয় 1.5 kΩ, অন্ধকারে 70 kΩ। তাই মাঝের তার দুই দিকেই অনেকটা সরে। নিচে 1 kΩ দিলে আধো আলোতেই নেমে যেত 3.3 × 1 ÷ 11 = 0.3 V-এ, তারপর আর নামার জায়গা থাকতো না।"],
      },
    ],
    practice: [
      {
        name: "কত volt",
        ask: "মাঝের তারে কত volt?",
        how: ["9 V-এর একটা battery। ওপরে 2 kΩ, নিচে 1 kΩ।"],
        unit: "V",
        replies: {
          right: "ঠিক। মোট তিন ধাপ, তার একটা নিচে: 9 × 1 ÷ 3 = 3 V।",
          upper: "না, 6 V কমে ওপরেরটায়। মাঝের তার কত উঁচু, সেটা বলে নিচেরটা, আর সে তিন ধাপের একটা।",
          half: "না, অর্ধেক হতো দুটো সমান হলে। এখানে নিচেরটা তিন ধাপের মাত্র একটা।",
          all: "না, 9 V থাকতো যদি কিছুই না চলতো। এখানে নিচেরটা current-কে পথ দেয়, তাই ওপরেরটায় volt কমে।",
          five: "না, এটা 5 V-এর হিসাব। এই battery 9 V-এর।",
          wrong: "না। দুটো মিলে কত kΩ, আর তার কতটা নিচে? 9 V-এর ঠিক ততটা ভাগ মাঝের তারে।",
          empty: "একটা সংখ্যা লেখো।",
        },
        aside: ["আটকে গেলে: অন্য সংখ্যা দিয়ে", "10 V, ওপরে 1 kΩ, নিচে 4 kΩ। মোট পাঁচ ধাপ, তার চারটা নিচে: 10 × 4 ÷ 5 = 8 V।"],
      },
      {
        name: "Battery-র খবর",
        ask: "কোন জোড়া pin-কে battery-র খবর দিতে পারে?",
        how: ["Robot জানতে চায়, ওর battery কতটা ভরা। পুরো ভরা থাকলে 12.6 V, আর খরচ হলে কমতে থাকে।", "এবার pin পড়ে একটা সংখ্যা: divider-এর মাঝের তারে কত volt। কিন্তু সে সয় বড়জোর 3.6 V।"],
        options: ["ওপরে 10 kΩ, নিচে 50 kΩ", "ওপরে 20 kΩ, নিচে 10 kΩ", "ওপরে 50 kΩ, নিচে 10 kΩ"],
        right: 2,
        replies: [
          "না, উল্টো হয়ে গেছে। বড়টা নিচে, ছয় ভাগের পাঁচ ভাগ: 12.6 × 50 ÷ 60 = 10.5 V। Pin-এর জন্য অনেক বেশি।",
          "না, একটু বেশি। নিচেরটা তিন ভাগের এক ভাগ: 12.6 × 10 ÷ 30 = 4.2 V।",
          "ঠিক। নিচেরটা ছয় ভাগের এক ভাগ: 12.6 × 10 ÷ 60 = 2.1 V। Program সেটাকে 6 দিয়ে গুণ করলেই জানে battery-তে কত।",
        ],
      },
      {
        name: "অন্ধকার",
        ask: "অন্ধকার হলে মাঝের voltage বাড়বে, না কমবে?",
        how: ["এবার light sensor-টা নিচে, আর 10 kΩ ওপরে। ঘরে আলো আছে, একটু পরে নিভে যাবে।"],
        options: ["বাড়বে", "কমবে", "একই থাকবে"],
        right: 0,
        replies: [
          "ঠিক। অন্ধকারে ওর ohm বাড়ে, তাই ওর ভাগে volt-ও বাড়ে। সে এবার নিচে, তাই মাঝের তার ওঠে: 0.4 থেকে 2.9 V।",
          "না, উঠলো: 0.4 থেকে 2.9 V। Light sensor ওপরে থাকলে কমতো, আগের ছবিতে যেমন। এবার সে নিচে। অন্ধকারে ওর ohm বাড়ে, ওর ভাগও বাড়ে, আর সেটাই মাঝের তারের নিচের ভাগ।",
          "না, উঠলো: 0.4 থেকে 2.9 V। দুটোর একটার ohm বদলালে ভাগ বদলায়, তাই মাঝের তারও সরে। অন্ধকারে নিচেরটার ভাগ বাড়ে।",
        ],
      },
      {
        name: "Wi-Fi board",
        ask: "Wi-Fi board-টা চালু হয় না। কী বদলাবে?",
        how: ["5 V-এর charger থেকে 1 kΩ আর 2 kΩ দিয়ে কেউ ছোট একটা Wi-Fi board চালাতে চায়। Board ছাড়া মাঝের তারে 3.33 V, ঠিক যেমন দরকার। Board লাগাতেই নেমে যায় 1.5 V-এ।", "কিছু পাঠানোর সময় board-টা চায় 240 mA।"],
        options: ["বড় দুটো resistor: 10 kΩ আর 20 kΩ", "খুব ছোট দুটো: 1 Ω আর 2 Ω", "Divider বাদ, 3.3 V-এর একটা converter"],
        right: 2,
        replies: [
          "না, আরও নেমে গেল। Board-এর সব current আসে ওপরেরটা দিয়ে, আর 10 kΩ দিয়ে আসতে পারে বড়জোর 5 ÷ 10000 = 0.0005 A, মানে 0.5 mA।",
          "না। Board চালু হলো, কিন্তু 1 আর 2 Ω দিয়ে 5 ÷ 3 = 1.67 A সারাক্ষণ চলছে, board বন্ধ থাকলেও। 8 W-এর বেশি heat-এ দুটোই পুড়ছে।",
          "ঠিক। 1 kΩ দিয়ে আসতে পারে বড়জোর 5 ÷ 1000 = 0.005 A, মানে 5 mA, আর board চায় 240। ছোট একটা converter 500 mA-ও দেয়, আর 3.3 V ধরে রাখে।",
        ],
      },
    ],
    build: [
      {
        name: "যা লাগবে",
        title: "যা লাগবে",
        lines: [
          "নতুন শুধু একটা knob: 10 kΩ-এর potentiometer, তিনটা পা এক সারিতে। গায়ে লেখা থাকে B10K বা B103: 10-এর পরে তিনটা শূন্য, একই কথা। B মানে অর্ধেক পথ ঘোরালে ohm-ও অর্ধেক। December 2026-এ দাম 25 থেকে 40 টাকা।",
          "বাকি সব আগের lesson-গুলো থেকে তোমার আছে। আগে বানাবে divider, তারপর তাতে load ঝোলাবে, শেষে knob ঘুরিয়ে voltage বানাবে। প্রতিবার আগে হিসাব, তারপর meter।",
          "Meter সারাক্ষণ মাঝের তারে লেগে থাকবে, clip দিয়ে, তাই তোমার দুই হাত খালি। Clip কখনো resistor-এর সরু পায়ে কামড়াবে না, পাশের পায়ে লেগে যেতে পারে। সে কামড়াবে একটা তারের খোলা মাথায়, আর সেই তারের অন্য মাথা যাবে board-এ।",
        ],
      },
      {
        name: "Divider বানাও",
        title: "Divider বানাও",
        lines: ["সব বসবে board-এর ওপরের অর্ধেকে, হলুদ দাগ দেখাবে কোথায়। Board-এ তো দুটো পাশাপাশি শুয়ে থাকে। তাই এখানে “ওপরেরটা” মানে + এর দিকেরটা, 330 Ω। “নিচেরটা” মানে − এর দিকেরটা, 1000 Ω।"],
        ticks: [
          "330 Ω-এর দুই পা G5 আর G10-এ, উল্টো হলেও চলে।",
          "1000 Ω-এর দুই পা F10 আর F20-এ।",
          "একটা তার + rail থেকে J5-এ।",
          "আরেকটা তার J20 থেকে − rail-এ।",
        ],
        after: ["G10 আর F10 এক পাতে, তাই দুই resistor ওখানে জোড়া। ওই পাতটাই তোমার মাঝের তার। Battery এখনো না: আগে meter।"],
      },
      {
        name: "Meter লাগাও",
        title: "Meter লাগাও, আর battery মাপো",
        lines: ["আগে দেখো battery আসলে কত দেয়: meter তাই দুই rail-এ।"],
        warning: "দুই clip, বা battery-র দুই তার, কখনো একটা আরেকটায় ছোঁয়াবে না। সেটা short circuit: battery খুব গরম হয়ে যায়।",
        ticks: [
          "Meter-এর কালো তার COM-এ, লালটা V-এর গর্তে, ছবিতে VΩmA। Dial V-তে, সংখ্যা থাকলে 20।",
          "একটা তারের এক মাথা − rail-এ। কালো clip-এর তার দিয়ে জোড়ো ওর খোলা মাথা আর কালো probe।",
          "আরেকটা তারের এক মাথা + rail-এ। লাল clip-এর তার দিয়ে জোড়ো ওর খোলা মাথা আর লাল probe।",
          "Battery-র holder-এর + তার + rail-এ, − তার − rail-এ, সবার শেষে battery।",
        ],
        ask: "Meter কত দেখায়?",
        unit: "V",
        replies: {
          right: "ঠিক আছে, এটাই তোমার battery। এর কতটা মাঝের তারে আসে, এবার সেটা।",
          low: "Rechargeable battery হলে ঠিক আছে, ওরা প্রতিটা 1.2 V দেয়। না হলে battery পুরোনো, বা একটা উল্টো বসানো।",
          none: "0 মানে কোথাও জোড়া লাগেনি। দুই clip ধাতু কামড়ে আছে তো? তারপর rail-এর তারগুলো দেখো।",
          high: "চারটা AA-তে এত হয় না। Dial V-তে আছে তো?",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "মাঝের তার",
        title: "মাঝের তার: আগে হিসাব, তারপর meter",
        lines: ["তোমার battery {mineVolts} V দেয়। ওপরে 330 Ω, নিচে 1000 Ω, তাই মাঝের তারে আসার কথা:"],
        sum: [["330 Ω + 1000 Ω = 1330 Ω", "দুটো মিলে"], ["{mineVolts} V × 1000 ÷ 1330 = {mineMiddle} V", "নিচেরটার ভাগ"]],
        ticks: ["লাল clip-এর তারটা + rail থেকে তুলে J10-এ দাও। দুই resistor-এর মাঝখান ওখানেই।"],
        ask: "Meter কত দেখায়?",
        unit: "V",
        replies: {
          right: "মিলে গেছে। কাগজে যা, তারেও তা-ই। (0.2 V এদিক-ওদিক হলেও চলে, resistor নিজেই 5% কম-বেশি।)",
          whole: "এটা পুরো battery-র voltage। লাল clip-এর তারটা কি এখনো + rail-এ? ওটা যাবে J10-এ।",
          turned: "এটা নিচে 330 Ω থাকলে আসে। Resistor দুটো জায়গা বদলে গেছে, দাগ মেলাও: কমলা, কমলা, বাদামি হলো 330।",
          none: "0 মানে কোথাও জোড়া লাগেনি। J10-এর তার আর দুই resistor-এর পা দেখো।",
          off: "না, আসার কথা ওপরের হিসাবের কাছাকাছি। পা আর তারগুলো ঠিক গর্তে আছে তো? একটা একটা করে মেলাও।",
          empty: "একটা সংখ্যা লেখো।",
        },
        aside: ["উল্টো করে বসালে কত আসতো?", "নিচে তখন 330 Ω, আর আসতো {mineVolts} V × 330 ÷ 1330 = {mineTurned} V। দেখতে চাইলে আগে একটা battery খুলে নাও, তারপর J5 আর J20-এর তার দুটো অদলবদল করো, শেষে battery বসাও। Battery থাকতে করলে + আর − এক পাতে পড়তে পারে, মানে short circuit। দেখা হলে একইভাবে আবার আগের মতো করে নাও।"],
      },
      {
        name: "Load ঝোলাও",
        title: "এবার load ঝোলাও",
        lines: ["Load মানে নিচেরটার পাশে আরেকটা পথ। প্রথমে অন্য 330 Ω। আগে হিসাব, “KCL আর KVL”-এ যেমন। শুধু এর জন্য ধরি, নিচের দুটোয় 10 V: 10 ÷ 330 + 10 ÷ 1000 = 0.0403 A। তাই:"],
        sum: [["10 V ÷ 0.0403 A = 248 Ω", "নিচের দুটোর বদলে একটা"], ["330 Ω + 248 Ω = 578 Ω", "ওপরেরটা সহ"], ["{mineVolts} V × 248 ÷ 578 = {mineLoaded} V", "নিচের ভাগ"]],
        ticks: [
          "330 Ω-এর দুই পা H10 আর H20-এ। Meter নামলো?",
          "ওটা তুলে নাও। Meter আবার আগের জায়গায়?",
          "এবার motor-এর দুই তার H10 আর H20-এ।",
        ],
        ask: "Motor-এর কী হলো?",
        options: ["ঘোরে না", "আস্তে ঘোরে", "Meter একটুও বদলায়নি"],
        right: 0,
        replies: [
          "ঠিক, আর meter নেমে গেছে প্রায় শূন্যে। 6 V-এ 330 Ω দিয়ে আসতে পারে বড়জোর 6 ÷ 330 = 0.018 A, মানে 18 mA। আর কিছু না টেনে শুধু ঘুরতেও motor-টার লাগে 150 mA। Motor কিন্তু ভালো: ওর দুই তার + আর − rail-এ দাও, ঘুরবে।",
          "না, এখানে ঘোরার কথা না। একটা তার হয়তো + rail-এ, বা 5 নম্বর পাতে। দুটো যাবে H10 আর H20-এ।",
          "না, তাহলে motor জোড়া লাগেনি। দুই তার H10 আর H20-এ শক্ত করে ঢোকাও।",
        ],
      },
      {
        name: "Knob ঘোরাও",
        title: "Knob ঘোরাও, voltage দেখো",
        warning: "Knob-এর মাঝের পা শুধু meter-এ। কোনো rail-এ দিলে এক মাথায় ঘোরাতেই + আর − জুড়ে যাবে: short circuit।",
        ticks: [
          "আগে একটা battery খুলে নাও, যেন তার সরাতে গিয়ে short circuit না হয়। তারপর motor আর দুই resistor-ও তোলো।",
          "Knob-এর তিন পা F10, F12, F14-এ, একটা করে গর্ত বাদ।",
          "লাল clip-এর তারটা J10 থেকে J12-এ: মাঝের পা।",
          "J5-এর তারটা J10-এ, আর J20-এরটা J14-এ।",
          "Battery বসাও। এক হাতে knob-এর গা ধরো, অন্য হাতে আস্তে ঘোরাও, এক মাথা থেকে অন্য মাথা।",
        ],
        after: ["আগে বলো, মাঝখানে কত আসবে। তারপর knob ঘুরিয়ে দেখো।"],
        ask: "Knob মাঝখানে:",
        unit: "V",
        replies: {
          right: "ঠিক, প্রায় অর্ধেক: ওপরে 5 kΩ, নিচেও 5 kΩ। Joystick আর servo এভাবেই জানে, কতটা ঘুরেছে।",
          end: "এটা এক মাথার মাপ, মাঝখানে আনো। ঘোরালেও না বদলালে তারগুলো মেলাও: J10, J12, J14।",
          far: "অর্ধেকের এত দূরে? গায়ে A লেখা থাকলে ohm সমান তালে বদলায় না। লাগবে B লেখা একটা।",
          empty: "একটা সংখ্যা লেখো।",
        },
        aside: ["আমার knob-এর পা আরও কাছাকাছি?", "ছোট চারকোনা knob-এ পা থাকে 2.5 mm দূরে দূরে, মানে পাশাপাশি গর্তে: F11, F12, F13। তাহলে তার দুটো দাও J11 আর J13-এ।"],
        sources: [
          `Sensor-টা HC-SR04: যতক্ষণ শব্দ পথে, ততক্ষণ তার উঁচু, <a href="${ECHO}">maker-এর কাগজ</a>। উঁচু মানে 5 V: <a href="${LEVEL}">Adafruit</a>। এমন sensor নিয়ে আরও: <a href="${SONAR}">Robotics Wiki</a>।`,
          `Brain-টা ESP32: চলে 3.3 V-এ, pin সয় 3.6 V, নিশ্চিত টের পায় 2.5 V থেকে (0.75 × 3.3), নেয় বড়জোর 0.00005 mA, Wi-Fi-তে পাঠাতে 240 mA: <a href="${CHIP}">Espressif-এর data sheet</a>, page 51 আর 52। সীমার ওপরে নষ্ট হতে পারে, সেটাও সেখানে। কত দিনে, লেখা নেই।`,
          `Program pin-কে পড়ে <a href="${YES_NO}">HIGH বা LOW</a> হিসেবে, বা <a href="${HOW_MANY}">কত mV</a> সেটা। ESP32 সবচেয়ে ঠিক মাপে 0.15 থেকে 2.45 V-এ, তার বাইরে একটু কাঁচা: <a href="${EXACT}">Espressif</a>।`,
          `এই sensor-এর জন্য 1 আর 2 kΩ: <a href="${PAIR}">The Pi Hut</a>। <a href="${BAG}">Adafruit</a> সাথে দেয় দুটো 10 kΩ। 500টার একটা বাক্সে 2.2 আর 3.3 kΩ আছে, 2 kΩ নেই: <a href="${KIT}">SparkFun</a>।`,
          "3.33, 3.44, 2.4, 2.5, 3.23 আর 0.02 V, আর সব mA: হিসাব করা। ফোঁটা দেখায় কোনটা বেশি আর কোনটা কম, আসল speed না।",
          `Load-এর হিসাব মেলানো: <a href="${CHECKED}">Spinning Numbers-এর উদাহরণের</a> সাথে।`,
          `Charger-এর 2 A: <a href="${CHARGER}">Samsung</a>। LED-র 2 V: <a href="${RED}">Vishay</a>। Motor চলে 3 থেকে 6 V-এ। 3 V-এ খালি ঘুরলে 150 mA, আর আটকালে 6 V-এ 1.5 A, মানে 4 Ω: <a href="${MOTOR}">Adafruit</a>-এর মাপা।`,
          `Converter-এর 3.3 V আর 500 mA: <a href="${STEADY}">Pololu</a>। কীভাবে voltage ধরে রাখে: <a href="${HOLDS}">Wikipedia</a>। Wi-Fi board লাগালে 1.5 V: ধরে নেওয়া, board ভেদে আলাদা।`,
          `Potentiometer একটা divider, আর radio-র volume-এও থাকে: <a href="${POT}">Wikipedia</a>। Joystick-এ দুটো: <a href="${STICK}">Adafruit</a>। Servo-র ভেতরে একটা: <a href="${SERVO}">Wikipedia</a>।`,
          `Knob-এর 300°, B মানে সমান তালে বদলায়, 103 মানে 10000 Ω, পা 5 mm দূরে: <a href="${KNOB}">KLS-এর drawing</a>। দাম: <a href="${SHOPS[0]}">তিনটা</a> <a href="${SHOPS[1]}">দোকান</a> <a href="${SHOPS[2]}">থেকে</a>, 26 December 2026।`,
          `Light sensor-এর 1.5, 10 আর 70 kΩ: <a href="${CELL}">Adafruit</a>, মোটামুটি মাপ। আলোয় charge ছাড়া পায়: <a href="${FREED}">Wikipedia</a>।`,
          `12.6 V: একটা 12 V-এর lithium battery পুরো ভরা থাকলে, <a href="${PACK}">Robotics Wiki</a>। কোন গর্ত কার সাথে জোড়া: <a href="${BOARD}">BusBoard BB400-এর drawing</a>।`,
        ],
      },
    ],
  },

  en: {
    title: "Voltage divider",
    middle: "Middle wire",
    names: { sensor: "Sensor", brain: "Brain", charger: "Charger", own: "The brain's 3.3 V", battery: "Battery", board: "Wi-Fi board", converter: "Converter", most: "limit", least: "sure", cells: "two batteries, 3 V" },
    water: { tank: "Tank", pump: "Pump", narrow: ["Narrow\npipe\n= resistor", "Shower\n= resistor"], tube: ["Glass tube\n= pin", "Glass tube\n= middle wire"], tap: "Kitchen tap\n= load" },
    kit: { battery: ["Battery, 6 V", "pushes"], board: ["Breadboard", "joins it all"], meter: ["Multimeter", "reads the middle"], pair: ["330 Ω, two", "the upper one, a load"], large: ["1000 Ω, one", "the lower one"], wires: ["Wires, four", "make the way"], clips: ["Clip leads, two", "hold the probes"], motor: ["Motor", "a large load"], knob: ["Knob, 10 kΩ", "new"] },
    learn: [
      {
        name: "5 V and 3.6 V",
        title: "Can this pin bear 5 V?",
        lines: [
          "The robot's eyes are a sensor: one sends a sound, the other hears it return. Meanwhile it holds a wire at 5 V.",
          "The wire leads to the brain, a small computer: a microcontroller. A metal leg there, a <b>pin</b>, feels whether there are volts: the longer, the further the thing in front.",
          "But this brain runs on 3.3 V, and its pin bears 3.6 V at most.",
        ],
        ask: "What do you put into the gap to save the pin?",
        options: ["Just a wire", "One resistor", "Two resistors"],
        right: 2,
        replies: [
          "No. The pin got all 5 V, 1.4 V more than its limit. That may break it.",
          "No. One was enough to save the LED, and yet this pin still gets all 5 V! Why: on the next two screens.",
          "Right. One in the wire, the other from there to 0 V. The pin gets 3.33 V. Why two: on the next three screens.",
        ],
        remember: "before you join two things: how many volts does one give, and how many does the other bear?",
        aside: ["But many people join this sensor straight, and it works?", "It does, perhaps for a long time. But the makers of this brain say that above its limit it may be damaged for good. They do not say when. A pin that suddenly dies after a month is hard to find. Two resistors are easier."],
      },
      {
        name: "What a pin takes",
        title: "Does current flow into a pin?",
        lines: [
          "High in this picture means many volts. On the left are the sensor's 5 V, drawn like a battery. The white beads are charge. A resistor is in the wire, and yet the pin has 5 V.",
          "The reason is the pin. The beads stand still: no current flows in. Two wires do lead to the brain, but inside they are not joined. The pin's way ends there.",
          "[water:See it in water]. The tank is the sensor's 5 V, the narrow pipe the resistor, and the pin a glass tube. Water rises in it once, as high as in the tank, and then stands. A pin too fills up with a little charge, and then only feels how high it is.",
        ],
        remember: "a pin only feels how many volts there are. It takes no current.",
        aside: ["None at all?", "Next to none: a pin of this brain takes 0.00005 mA at most. That is less than a two hundred thousandth of the LED's 12 mA."],
      },
      {
        name: "One is not enough",
        title: "Why was one resistor not enough?",
        lines: [
          "In the LED's way one resistor did lower the volts, because a current was flowing. Charge comes down by bumping, and it bumps only while it moves.",
          "Here nobody moves. So there are no bumps, and nobody comes down: 5 V at both ends of the resistor. Both ends are equally high, so in the picture it lies flat.",
          "Try a larger one: [r1:1 kΩ], [r10:10 kΩ], [r100:100 kΩ]. More bends are more ohms, but the volts stay.",
        ],
        remember: "without a current no volts fall in a resistor, however large it is.",
      },
      {
        name: "Give it a way",
        title: "Give the current a way",
        lines: [
          "To lower the volts, a current has to flow. The pin gives it no way, so you do: [second:put in another resistor] of 2 kΩ, from the wire down to 0 V.",
          "Now the charge comes down in two steps, as in series: some in the upper one, the rest in the lower one. So the middle wire between them has sunk from 5 V to 3.33 V. Why just that: on the next screen.",
          "The pin is joined to this middle wire, both are one node. So it gets 3.33 V too, and lives.",
          "This trick is called a <b>voltage divider</b>.",
        ],
        remember: "it takes two resistors, because only the lower one gives the current a way.",
        aside: ["So a current flows all the time?", "Yes, as long as the wire has 5 V. But it is small, only 1.67 mA: a seventh of what an LED takes. For less take two larger ones, see the next screen."],
      },
      {
        name: "How high",
        title: "How high is the middle wire?",
        lines: [
          "Here each bend in a resistor is 1 kΩ. The same current passes all of them, see the rings. So the same volts fall in each: all steps are equally tall, as the short lines on the left show.",
          "1 kΩ above, 2 kΩ below: three steps in all, two of them below the middle wire. So it is two thirds of 5 V high.",
          "Now find out: with which other two resistors does the middle wire stay right on this line of 3.33 V?",
        ],
        sliders: { upper: "The upper one", lower: "The lower one" },
        after: ["The lower one is {ratio} times the upper one, and the middle wire has {middle} V. Large ones change only the current: slower beads."],
        remember: "how high the middle wire is depends on how many times one is the other, not on how large they are.",
      },
      {
        name: "In numbers",
        title: "The same in numbers",
        lines: ["One can work out the volts of the middle wire without the picture too. First see how many volts fall in each kΩ. Then count the kΩ below the middle wire:"],
        sum: [["{upper} kΩ + {lower} kΩ = {both} kΩ", "both together"], ["5 V ÷ {both} = {each} V", "fall in each kΩ"], ["5 V × {lower} ÷ {both} = {middle} V", "{lower} times that in the {lower} kΩ below"]],
        sliders: { upper: "The upper one", lower: "The lower one" },
        after: ["Take two others: first work it out yourself, then look. And on 10 V the middle wire has twice as much too: the share is the same."],
        remember: "the middle voltage = the whole voltage × the lower one ÷ both together.",
        aside: ["Does Ohm's law, V = I × R, give the same?", "It does, only by a longer way. 5 V ÷ 3000 Ω = 0.001667 A flow through both. So in the lower one 0.001667 A × 2000 Ω = 3.33 V fall."],
      },
      {
        name: "In letters",
        title: "The same in letters",
        lines: ["Books and the internet write this calculation in letters. Each letter is only a name, like a variable in a program:"],
        formula: FORMULA,
        sum: [[LETTERS.whole, "the whole voltage: what goes in"], [LETTERS.middle, "the voltage of the middle wire: what comes out"], [LETTERS.upper, "the upper resistor"], [LETTERS.lower, "the lower resistor"]],
        after: ["Put numbers in the place of the names, the bracket first: 5 × 2 ÷ (1 + 2) = 5 × 2 ÷ 3 = 3.33 V. It is the calculation of the screen before.", "The picture has the names now too. [numbers:Show the numbers]."],
        remember: "the lower resistor is the one to multiply by, because the middle wire sits on top of it.",
      },
      {
        name: "Which two",
        title: "Which two resistors do you take?",
        lines: [
          "You want 3.3 V. So 3.3 V have to fall in the lower one, and the rest in the upper one: 5 − 3.3 = 1.7 V. That is about 2 to 1, so [k12:2 kΩ below, 1 kΩ above].",
          "It need not be exactly 3.3. Below 3.6 the pin is safe, above 2.5 it is sure to feel them: so says its data sheet, the documentation. Anything between these two lines will do.",
          "An ordinary box of resistors often has no 2 kΩ. Try what it has, the larger one below: [k22:1 and 2.2 kΩ], [k33:2.2 and 3.3 kΩ]. The second pair is far from both lines. That is better, for a resistor itself may be 5% off.",
          "[turned:The wrong way round], only 1.67 V. The pin is safe, but nobody knows whether it feels them.",
        ],
        remember: "the volts that you want to keep are the lower one's share. The rest is the upper one's.",
        aside: ["Why 1 and 2, not 10 and 20 kΩ?", "Both give 3.33 V, and through large ones less current flows. But with very large ones even a small thing on the middle wire makes it sink, as you will see soon. For a pin people take about 1 to 10 kΩ as the lower one."],
      },
      {
        name: "A load",
        title: "Can the middle wire run a motor?",
        lines: [
          "The 5 V come from a phone charger now. It can give up to 2 A, so there is no lack of current.",
          "What hangs on the middle wire is a <b>load</b>. Hang [pin:a pin] on it: still 3.33 V. Then [light:a light], an LED with its 330 Ω: it shines, but dimly. The wire has sunk to 2.4 V.",
          "Now the yellow motor. On two batteries, so on 3 V, it turns well, as you see. And the middle wire has 3.33 V!",
        ],
        ask: "What will it do on the middle wire?",
        options: ["Turn slowly", "Turn fast", "Not turn"],
        right: 2,
        replies: [
          "No, it does not turn at all. The middle wire has sunk to 0.02 V, and the lower resistor is squashed flat.",
          "No, it does not turn at all. The middle wire has sunk to 0.02 V, and the lower resistor is squashed flat.",
          "Right. The wire has sunk to 0.02 V, and the lower resistor is squashed flat. Why: on the next two screens.",
        ],
        remember: "a load makes the middle wire sink. The more current it wants, the further.",
      },
      {
        name: "Why it sinks",
        title: "Why does the middle wire sink?",
        lines: [
          "It happens at home too: somebody opens the kitchen tap, and your shower gets weak. [water:See it in water].",
          "Now in wires, with a simple load: [hang:hang another 2 kΩ] beside the lower one. The picture goes slowly now.",
          "There are two ways down from the middle wire now. In the first moment 1.67 mA come in, but 1.67 mA go out on each of the two, which is twice as much.",
          "So there is less and less charge on the wire. Then the charges push each other less, and less push means less voltage: the wire sinks. Where it stops: on the next screen.",
        ],
        remember: "a load is another way down. When more goes out than comes in, the middle wire sinks.",
      },
      {
        name: "Where it stops",
        title: "Where does it stop?",
        lines: [
          `The lower the wire is, the more volts fall in the upper resistor, so the more comes in. And the fewer are left for the two below, so the less goes out. At one height just as much comes in as goes out. There it stops, as in <a href="${SETTLES.en}">“KCL and KVL”</a>.`,
          "[two:With 2 kΩ] that is at 2.5 V: 2.5 mA come in, 1.25 + 1.25 mA go out.",
          "[turns:With the motor] it is almost at 0. Before it turns, a motor is only a wire, of 4 Ω. Through the upper resistor come at most 5 ÷ 1000 = 0.005 A, which is 5 mA. In 4 Ω that makes only 0.005 × 4 = 0.02 V, so the lower resistor is flat: hardly any volts are left in it. And the motor needs 150 mA.",
        ],
        remember: "all that a load takes comes through the upper resistor. Nobody gets more than that lets through.",
        aside: ["Could one work out the 2.5 V beforehand?", "Yes, as in “KCL and KVL”: one in the place of the lower two. Only for this, say 10 V. Then 10 ÷ 2000 + 10 ÷ 2000 = 0.01 A flow, so 10 ÷ 0.01 = 1000 Ω. The upper resistor has 1000 Ω too. Two equal ones mean half, 2.5 V."],
      },
      {
        name: "What may hang there",
        title: "What may hang on it, what not?",
        lines: [
          "The more ohms a load has, the less current it takes, and the less the wire sinks. Hang on [l2:2 kΩ], [l20:20 kΩ], [l200:200 kΩ].",
          "20 kΩ is ten times the lower one, so it takes a tenth of the lower one's current. The wire sinks by only 3% then, and a resistor itself may be 5% off. That is fine, so the rule is: a tenth.",
          "With nothing on it, 5 V ÷ 3000 Ω = 0.00167 A flow in the lower one, 1.67 mA. A tenth of that is 0.17 mA. A pin takes only 0.00005 mA: no worry. An LED wants 12 mA, a motor 150 mA: far too much here.",
          "How much current a thing takes is in its data sheet. If not, measure it with the multimeter.",
        ],
        remember: "a load may take a tenth of what flows in the lower resistor, at most.",
      },
      {
        name: "Converter",
        title: "Then who runs the motor?",
        lines: [
          "The charger itself, or a battery. They give as much current as is needed, with no resistor in the way. This motor runs on 3 to 6 V, so [direct:join it straight to the 5 V].",
          `Where the volts do not fit, a <a href="${CONVERTERS}"><b>converter</b></a> goes between, a small board. Say you want 3.3 V: [fed:take a converter, not the divider].`,
          "A converter keeps measuring its own voltage, and gives more current when that sinks a little. So it stays at 3.3 V with the motor on it. How it does that: in the lesson “LDO and buck converter”.",
        ],
        remember: "a divider only tells how many volts there are. To run something, take a battery, a charger or a converter.",
        aside: ["Then why not take two tiny resistors?", "The middle wire does sink less then. But with [tiny:1 Ω and 2 Ω] 5 ÷ 3 = 1.67 A flow all the time, even with nothing on it. That makes more than 8 W of heat, and a small resistor bears 1/4 W. Both burn."],
      },
      {
        name: "A knob",
        title: "Turn it, and the voltage changes",
        lines: [
          "Think of the volume knob of an old radio. Inside is one long resistor, bent into a ring, and a metal finger that slides along it. This is a <b>potentiometer</b>.",
          "Where the finger touches, the middle wire begins. Above it is the upper resistor, below it the lower one. Turn it:",
        ],
        sliders: { angle: "Knob" },
        after: [
          "The brain's own 3.3 V are above now, so the pin is safe.",
          "A program can read a pin in two ways: as true or false, for volts or none, or as a number, for how many. With the sensor it was the first, here it is the second. 300 degrees make 3.3 V, so 1.1 V, a third, mean 100 degrees.",
        ],
        remember: "a potentiometer turns an angle into volts.",
        aside: ["Where does a robot have such a knob?", "A joystick has two of them, and a servo has one inside. A servo is a motor that goes to the angle it is told. With this it knows whether it is there."],
      },
      {
        name: "Light",
        title: "A voltage out of light",
        lines: [
          "Light frees charge that was stuck in this resistor, so its ohms fall. It is a <b>light sensor</b>, in shops an LDR: light dependent resistor. It is the upper one, and below is a plain 10 kΩ.",
          "[bright:In a bright room] it has only 1.5 kΩ. Little falls above, so the middle wire has 2.9 V. [dim:In dim light] 10 kΩ, just half. [dark:In moonlight] 70 kΩ, so nearly all falls above, and the middle wire has 0.4 V.",
          "With one “if” the robot switches on its lights below 1 V. With two such sensors, left and right, it compares the two numbers, and turns to the larger one: to the light.",
          "And the first job, a sensor with 5 V and a pin for 3.6 V? Now you can say which two resistors it takes.",
        ],
        remember: "when the ohms of one change, so does the middle voltage. That is how a robot feels.",
        aside: ["Why just 10 kΩ below?", "Because that is in between: the light sensor has 1.5 kΩ in the light and 70 kΩ in the dark. So the middle wire moves far both ways. With 1 kΩ below it would sink to 3.3 × 1 ÷ 11 = 0.3 V in dim light already, and then there is no room left to sink."],
      },
    ],
    practice: [
      {
        name: "How many volts",
        ask: "How many volts has the middle wire?",
        how: ["A battery of 9 V. 2 kΩ above, 1 kΩ below."],
        unit: "V",
        replies: {
          right: "Right. Three steps in all, one of them below: 9 × 1 ÷ 3 = 3 V.",
          upper: "No, 6 V fall in the upper one. How high the middle wire is depends on the lower one, and that is one step of three.",
          half: "No, half would be right for two equal ones. Here the lower one is only one step of three.",
          all: "No, it would be 9 V if nothing flowed. Here the lower one gives the current a way, so volts fall in the upper one.",
          five: "No, that is for 5 V. This battery has 9 V.",
          wrong: "No. How many kΩ are both together, and how much of that is below? The middle wire has just that share of 9 V.",
          empty: "Write a number.",
        },
        aside: ["Stuck? The same with other numbers", "10 V, 1 kΩ above, 4 kΩ below. Five steps in all, four of them below: 10 × 4 ÷ 5 = 8 V."],
      },
      {
        name: "How full is it",
        ask: "Which pair may tell the pin about the battery?",
        how: ["The robot wants to know how full its battery is. When full it has 12.6 V, and less as it runs down.", "This time the pin reads a number: how many volts the middle wire of a divider has. But it bears 3.6 V at most."],
        options: ["10 kΩ above, 50 kΩ below", "20 kΩ above, 10 kΩ below", "50 kΩ above, 10 kΩ below"],
        right: 2,
        replies: [
          "No, that is the wrong way round. The large one is below, five sixths of all: 12.6 × 50 ÷ 60 = 10.5 V. Far too much for the pin.",
          "No, a little too much. The lower one is a third of all: 12.6 × 10 ÷ 30 = 4.2 V.",
          "Right. The lower one is a sixth of all: 12.6 × 10 ÷ 60 = 2.1 V. The program takes that times 6, and knows the battery's volts.",
        ],
      },
      {
        name: "It gets dark",
        ask: "It gets dark. Does the middle voltage rise or fall?",
        how: ["This time the light sensor is below, and the 10 kΩ above. The room is bright, and in a moment the light goes out."],
        options: ["It rises", "It falls", "It stays"],
        right: 0,
        replies: [
          "Right. In the dark it has more ohms, so its share of the volts grows. It is below this time, so the middle wire rises: from 0.4 to 2.9 V.",
          "No, it rose: from 0.4 to 2.9 V. It would fall if the light sensor were above, as in the picture before. This time it is below. In the dark it has more ohms, so its share grows, and that is the share below the middle wire.",
          "No, it rose: from 0.4 to 2.9 V. When the ohms of one change, so does the ratio, and the middle wire moves. In the dark the share of the lower one grows.",
        ],
      },
      {
        name: "Wi-Fi board",
        ask: "The Wi-Fi board does not start. What do you change?",
        how: ["Somebody wants to run a small Wi-Fi board from a 5 V charger, through 1 kΩ and 2 kΩ. Without the board the middle wire has 3.33 V, just what it needs. With the board it sinks to 1.5 V.", "When it sends something, the board wants 240 mA."],
        options: ["Two larger resistors: 10 kΩ and 20 kΩ", "Two tiny ones: 1 Ω and 2 Ω", "No divider, but a converter for 3.3 V"],
        right: 2,
        replies: [
          "No, now it sinks even further. All that the board takes comes through the upper one, and 10 kΩ let through 5 ÷ 10000 = 0.0005 A at most, which is 0.5 mA.",
          "No. The board starts, but 5 ÷ 3 = 1.67 A flow through 1 and 2 Ω all the time, even with the board off. That is more than 8 W of heat, and both burn.",
          "Right. 1 kΩ lets through 5 ÷ 1000 = 0.005 A at most, which is 5 mA, and the board wants 240. A small converter gives up to 500 mA, and keeps to 3.3 V.",
        ],
      },
    ],
    build: [
      {
        name: "What you need",
        title: "What you need",
        lines: [
          "Only a knob is new: a potentiometer of 10 kΩ, with three legs in a row. B10K or B103 is printed on it: 10 and three zeros, the same thing. B means: half the way round, half the ohms. It costs 25 to 40 taka in Bangladesh in December 2026.",
          "You have the rest from the lessons before. First you build a divider, then you hang loads on it, and in the end you turn the knob and make a voltage. Each time first the calculation, then the meter.",
          "Clips hold the meter on the middle wire all the time, so both your hands are free. A clip never bites a resistor's thin leg, for it might touch the next one. It bites the free end of a wire, and that wire's other end goes into the board.",
        ],
      },
      {
        name: "Build the divider",
        title: "Build the divider",
        lines: ["It all goes into the upper half of the board, and a yellow spot shows where. On a board the two lie side by side. So here “the upper one” is the one towards the +, 330 Ω, and “the lower one” is towards the −, 1000 Ω."],
        ticks: [
          "The 330 Ω: its legs into G5 and G10, either way round.",
          "The 1000 Ω: its legs into F10 and F20.",
          "A wire from the + rail to J5.",
          "Another wire from J20 to the − rail.",
        ],
        after: ["G10 and F10 are on one strip, so the two resistors are joined there. That strip is your middle wire. No battery yet: first the meter."],
      },
      {
        name: "Join the meter",
        title: "First measure the battery",
        lines: ["What does yours really give? The meter goes to the rails."],
        warning: "Never let the two clips, or the two leads of the battery, touch each other. That is a short circuit: the battery gets very hot.",
        ticks: [
          "Black lead into COM, red one into the hole for V, here VΩmA. Dial to V, to 20 if it has numbers.",
          "One end of a wire into the − rail. The black clip lead joins its free end and the black probe.",
          "One end of another wire into the + rail. The red clip lead joins its free end and the red probe.",
          "The battery holder's + lead into the + rail, its − lead into the − rail, and the batteries last.",
        ],
        ask: "What does it show?",
        unit: "V",
        replies: {
          right: "Good, this is your battery. Next: how much of it comes to the middle wire.",
          low: "With rechargeable batteries that is right, they give 1.2 V each. If not, the batteries are old, or one of them is the wrong way round.",
          none: "0 means that something is not joined. Do both clips bite on metal? Then look at the wires in the rails.",
          high: "Four AA batteries do not give that much. Is the dial on V?",
          empty: "Write a number.",
        },
      },
      {
        name: "The middle wire",
        title: "The middle wire: first on paper, then on the meter",
        lines: ["Your battery gives {mineVolts} V. 330 Ω above, 1000 Ω below, so the middle wire should have:"],
        sum: [["330 Ω + 1000 Ω = 1330 Ω", "both together"], ["{mineVolts} V × 1000 ÷ 1330 = {mineMiddle} V", "the lower one's share"]],
        ticks: ["Take the wire of the red clip out of the + rail and put it into J10. That is the middle, between the two resistors."],
        ask: "What does it show?",
        unit: "V",
        replies: {
          right: "It fits: the same on the wire as on paper. (Up to 0.2 V off is fine too, for a resistor itself may be 5% off.)",
          whole: "That is the whole voltage of the battery. Is the wire of the red clip still in the + rail? It goes into J10.",
          turned: "That comes when 330 Ω is below. The two resistors have changed places. Compare the bands: orange, orange, brown is 330.",
          none: "0 means that something is not joined. Look at the wire in J10 and at the legs of both resistors.",
          off: "No, it should be close to the number worked out above. Are the legs and wires in the right holes? Check them one by one.",
          empty: "Write a number.",
        },
        aside: ["What would it be the wrong way round?", "Then 330 Ω is below, and it is {mineVolts} V × 330 ÷ 1330 = {mineTurned} V. To see it, first take one battery out, then swap the two wires at J5 and J20, and put the battery back last. With the battery in, + and − may land on one strip: a short circuit. Then put it all back the same way."],
      },
      {
        name: "Hang a load",
        title: "Now hang a load on it",
        lines: ["A load is another way beside the lower one. Take the other 330 Ω, but first on paper, as in “KCL and KVL”. Only for this, say the lower two had 10 V: 10 ÷ 330 + 10 ÷ 1000 = 0.0403 A. So:"],
        sum: [["10 V ÷ 0.0403 A = 248 Ω", "one for the lower two"], ["330 Ω + 248 Ω = 578 Ω", "with the upper one"], ["{mineVolts} V × 248 ÷ 578 = {mineLoaded} V", "the lower share"]],
        ticks: [
          "The other 330 Ω into H10 and H20. Did the meter sink?",
          "Take it out again. Is the meter back?",
          "Now the motor: its two wires into H10 and H20.",
        ],
        ask: "What does the motor do?",
        options: ["Does not turn", "Turns slowly", "The meter stays"],
        right: 0,
        replies: [
          "Right, and the meter has sunk to almost 0. On 6 V, 330 Ω let through 6 ÷ 330 = 0.018 A at most, which is 18 mA. Even to turn freely the motor needs 150 mA. But the motor is fine: put its two wires into the + rail and the − rail, and it turns.",
          "No, it should not turn here. One of its wires may be in the + rail or on strip 5. They belong into H10 and H20.",
          "No, then the motor is not joined. Push its two wires firmly into H10 and H20.",
        ],
      },
      {
        name: "Turn the knob",
        title: "Turn the knob, and watch the volts",
        warning: "The knob's middle leg goes to the meter only. On a rail, turned to one end, it joins + and −: a short circuit.",
        ticks: [
          "Take out one battery first, against a short circuit. Then the motor and both resistors come out too.",
          "The knob's three legs: F10, F12, F14, every other hole.",
          "The red clip's wire from J10 to J12: the middle leg.",
          "The wire in J5 goes to J10, the one in J20 to J14.",
          "Put the battery back. Hold the knob with one hand, and turn it slowly with the other, from end to end.",
        ],
        after: ["Say first what halfway will give, then turn the knob there."],
        ask: "Knob halfway:",
        unit: "V",
        replies: {
          right: "Right, about half: 5 kΩ above, 5 kΩ below. So a joystick and a servo know how far they have turned.",
          end: "That is one end, turn it to the middle. If nothing changes, check the wires: J10, J12, J14.",
          far: "So far from half? With an A printed on it, the ohms do not change evenly. You need one with a B.",
          empty: "Write a number.",
        },
        aside: ["Are the legs of my knob closer together?", "A small square knob has them 2.5 mm apart, so in holes side by side: F11, F12, F13. Then the two wires go into J11 and J13."],
        sources: [
          `The sensor is an HC-SR04. Its wire is high as long as the sound is under way: <a href="${ECHO}">its maker's sheet</a>. High means 5 V: <a href="${LEVEL}">Adafruit</a>. More on such sensors: <a href="${SONAR}">Robotics Wiki</a>.`,
          `The brain is an ESP32. It runs on 3.3 V, its pin bears 3.6 V, is sure from 2.5 V on (0.75 × 3.3), and takes 0.00005 mA at most. To send by Wi-Fi it takes 240 mA: <a href="${CHIP}">data sheet by Espressif</a>, pages 51 and 52. That it may be damaged above its limit stands there too, but not how soon.`,
          `A program reads a pin as <a href="${YES_NO}">HIGH or LOW</a>, or as <a href="${HOW_MANY}">so many mV</a>. An ESP32 is most exact from 0.15 to 2.45 V, and a little rough beyond: <a href="${EXACT}">Espressif</a>.`,
          `1 and 2 kΩ for this sensor: <a href="${PAIR}">The Pi Hut</a>. <a href="${BAG}">Adafruit</a> adds two of 10 kΩ to it. A box of 500 has 2.2 and 3.3 kΩ, but no 2 kΩ: <a href="${KIT}">SparkFun</a>.`,
          "3.33, 3.44, 2.4, 2.5, 3.23 and 0.02 V, and all mA: calculated. The beads show what is more and what is less, not the true speed.",
          `The calculation with a load was checked with <a href="${CHECKED}">the examples of Spinning Numbers</a>.`,
          `The charger's 2 A: <a href="${CHARGER}">Samsung</a>. The LED's 2 V: <a href="${RED}">Vishay</a>. The motor runs on 3 to 6 V. It takes 150 mA when it turns freely on 3 V, and blocked on 6 V it takes 1.5 A, so 4 Ω: measured by <a href="${MOTOR}">Adafruit</a>.`,
          `The converter's 3.3 V and 500 mA: <a href="${STEADY}">Pololu</a>. How it keeps its voltage: <a href="${HOLDS}">Wikipedia</a>. The 1.5 V with the Wi-Fi board are assumed, and differ from board to board.`,
          `A potentiometer is a divider, and many a radio has one for its volume: <a href="${POT}">Wikipedia</a>. Two of them in a joystick: <a href="${STICK}">Adafruit</a>. One in a servo: <a href="${SERVO}">Wikipedia</a>.`,
          `The knob's 300°, B for evenly, 103 for 10000 Ω, legs 5 mm apart: <a href="${KNOB}">drawing by KLS</a>. Prices: <a href="${SHOPS[0]}">from</a> <a href="${SHOPS[1]}">three</a> <a href="${SHOPS[2]}">shops</a>, 26 December 2026.`,
          `The light sensor's 1.5, 10 and 70 kΩ: <a href="${CELL}">Adafruit</a>, rough figures. Light sets charge free in it: <a href="${FREED}">Wikipedia</a>.`,
          `12.6 V: a 12 V lithium battery when it is full, <a href="${PACK}">Robotics Wiki</a>. Which holes are joined: <a href="${BOARD}">the drawing of the BusBoard BB400</a>.`,
        ],
      },
    ],
  },
};
