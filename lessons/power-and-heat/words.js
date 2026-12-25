// Every word of this lesson, in both languages. The two say the same: whoever changes one changes the other.
//
//   [hold:Hold the arm out]      words that can be pressed: they do something in the picture
//   {watts}                      a number that the picture gives back
//
// `right` names the reply that is right. `aside` is folded: a question that some will ask, and its answer.

const WIKI = "https://jewel-nath.github.io/robotics-wiki/wiki";
const HEAT = `${WIKI}/concepts/motor-heat.html`;
const SERVO = `${WIKI}/components/motors/feetech-sts3215.html#traps`;
const MOTORS = `${WIKI}/components/motors/dc-gear-motor.html`;
const METER = `${WIKI}/lab-tools/measuring/multimeter.html#using-it`;
const ADAFRUIT = "https://www.adafruit.com/product/3777";
const SMALL = "https://cdn.sparkfun.com/assets/a/9/3/0/e/yageo-cfr_datasheet.pdf";
const LARGE = "https://www.yageogroup.com/component-documentation/download/specsheet/SQP500JB-0R47";

export const WORDS = {
  bn: {
    title: "Power আর তাপ",
    letGo: "70 °C পার হতেই servo নিজেকে বাঁচাতে হাত ছেড়ে দিল।",
    blocked: "চলা নেই, current-ও বেড়ে গেছে। পুরো 9 W এখন তাপ।",
    times: "এখন {watts} W, মানে ওই resistor-এর {n} গুণ।",
    fates: {
      cold: "প্রায় ঠান্ডা।", warm: "একটু উষ্ণ, অসুবিধা নেই।", hot: "গরম, তবে সে এটা সইতে পারে।",
      over: "সীমা পার: ছুঁলে হাত পুড়বে, বেশিদিন টিকবেও না।", burnt: "ধোঁয়া! কয়েক second-এই শেষ।",
    },
    heat: "তাপ", motion: "চলা", limit: "সীমা", minutes: "{n} minute", time: "minute",
    kit: { battery: "Battery, 6 V", board: "Breadboard", resistors: "330 Ω, 2টা", meter: "Multimeter", motor: "Gear motor" },
    learn: [
      {
        name: "নড়ছে না, তবু গরম",
        title: "নড়ছে না, তবু motor এত গরম কেন?",
        lines: [
          "ছোট একটা robot arm, হাতে 100 g-এর box। কাজটা সহজ: হাত সোজা রেখে চুপ করে থাকা।",
          "[hold:হাত বাড়িয়ে ধরে রাখো], আর thermometer দেখো। {letGo}",
          "হাত নড়েনি, কিছু তোলেওনি। তাহলে এত তাপ এলো কোথা থেকে?",
        ],
      },
      {
        name: "Power",
        title: "Power হলো প্রতি second-এর energy",
        lines: [
          "Charge battery থেকে energy নিয়ে আসে, আর পথে সেটা ছেড়ে দেয়: আলো, চলা বা তাপ হয়ে।",
          "Voltage বাড়লে প্রতিটা charge বেশি energy আনে। Current বাড়লে প্রতি second-এ বেশি charge আসে। দুটো গুণ করলে power, মাপা হয় watt বা W-তে।",
        ],
        formula: "{volts} V × {amps} A = {watts} W",
        after: ["লাগিয়ে দেখো: [lamp:বাতি], [motor:motor], [coil:heater]। ঘরটা উঁচুতে voltage, চওড়ায় current, আর ওর ক্ষেত্রফলই power।"],
      },
      {
        name: "চাকা আটকালে",
        title: "না নড়লে পুরোটাই তাপ",
        lines: [
          "Motor-এর ভেতরে আছে লম্বা চিকন তামার তার। ওই তারেরও resistance আছে, 4 Ω। Current গেলেই সেটা গরম হয়, motor ঘুরুক বা না ঘুরুক।",
          "চাকা ঘুরলে 1 W-এর প্রায় পুরোটা যায় চলায়। এবার [block:চাকা আটকে দাও]। {blocked}",
          "হাত সোজা ধরে রাখা motor-ও এমন। সে ঘোরে না, তাই যত power নেয়, সবটাই তাপ।",
        ],
        aside: ["আটকালে current বাড়ে কেন?", "ঘুরন্ত motor নিজেও একটা উল্টো voltage বানায়, সেটা battery-র ঠেলাকে প্রায় আটকে রাখে। থামলে সেটা আর থাকে না। তখন current আটকায় শুধু তারের 4 Ω। <a href=\"../dc-motor/index.html?bn#learn-2\">ছবিতে দেখো</a>।"],
      },
      {
        name: "দ্বিগুণ current",
        title: "Current দ্বিগুণ হলে তাপ চার গুণ",
        lines: [
          "একই তারে দ্বিগুণ current চালাতে দ্বিগুণ voltage লাগে। তাই ঘরটা চওড়াতেও বাড়ে, উঁচুতেও বাড়ে।",
          "Motor-এর তারে চালাও [half:0.5 A], [one:1 A], [most:1.5 A]। ঘরগুলো গুনে দেখো, প্রতিটা 1 W।",
        ],
        formula: "{amps} A × {amps} A × 4 Ω = {watts} W",
        after: ["সূত্রটা P = I² × R। Motor-এর জোর বাড়ে current-এর সমান তালে। তাই দ্বিগুণ ভার ধরতে লাগে দ্বিগুণ current, আর তাপ হয় চার গুণ।"],
      },
      {
        name: "Part-এর সীমা",
        title: "প্রতিটা part-এর একটা সীমা আছে",
        lines: [
          "ছোট একটা resistor সারাদিন 1/4 W তাপ ছাড়তে পারে। এর বেশি হলে তাপ ভেতরে জমে, আর একসময় সে পুড়ে যায়।",
          "6 V-এ বসিয়ে দেখো: [r1000:1000 Ω], [r330:330 Ω], [r100:100 Ω], [r15:15 Ω]। এখন {watts} W। {fate}",
          "15 Ω-এর জন্য নাও [large:5 W-এর resistor]। গা বড় হলে তাপও বেশি ছাড়ে। হিসাবে যত watt আসে, সীমা রাখো অন্তত তার দ্বিগুণ।",
        ],
      },
      {
        name: "কতক্ষণ পারবে",
        title: "সারাদিন, না কয়েক minute?",
        lines: [
          "Motor-এ তাপ ঢোকে, আবার গা দিয়ে বেরিয়েও যায়। যত গরম, তত জোরে বের হয়। দুটো সমান হলে temperature আর বাড়ে না।",
          "ভার দাও: [rated:rated], [box:তার 1.3 গুণ], [double:দ্বিগুণ]। Rated মানে, রেখাটা সীমার নিচেই থেমে যায়, তাই সারাদিন চলে।",
          "বেশি ভার ধরা যায় অল্পক্ষণ। এ জন্যই robot-কে মাঝে মাঝে [rest:হাত নামিয়ে] বিশ্রাম দিতে হয়।",
        ],
      },
    ],
    practice: [
      {
        name: "অর্ধেক ভার",
        ask: "Robot-এর হাতের ভার অর্ধেক করলে motor-এর তাপ কত হবে?",
        options: ["আগের মতোই", "অর্ধেক", "চার ভাগের এক ভাগ"],
        right: 2,
        replies: [
          "দেখো, কমে গেল। কম ভার ধরতে current-ও কম লাগে।",
          "ঘর গুনে দেখো: 4টা থেকে 1টা। চওড়ায় অর্ধেক, উঁচুতেও অর্ধেক।",
          "ঠিক। ভার অর্ধেক, তাই current অর্ধেক, আর তাপ অর্ধেকের অর্ধেক। ভার একটু কমালেই motor অনেক ঠান্ডা থাকে।",
        ],
      },
      {
        name: "কোনটা গরম",
        ask: "একই battery-তে কোন resistor বেশি গরম হবে?",
        options: ["10 Ω", "100 Ω", "দুটো সমান"],
        right: 0,
        replies: [
          "ঠিক। Voltage দুটোতেই 6 V, কিন্তু 10 Ω-এ current দশ গুণ। তাই তাপও দশ গুণ।",
          "উল্টোটা। বাধা বেশি হলে current কম, তাই 100 Ω-এ তাপও কম।",
          "Voltage সমান, কিন্তু current সমান না। ঘর দুটো মিলিয়ে দেখো।",
        ],
      },
      {
        name: "আটকানো চাকা",
        ask: "Motor-এর ভেতরে কত watt তাপ হচ্ছে?",
        how: "Robot-এর চাকা পাথরে আটকে গেছে, তবু motor পুরো চালু। Battery 12 V, motor নিচ্ছে 3 A।",
        unit: "W",
        replies: {
          right: "ঠিক, 12 × 3 = 36 W, সবটাই তাপ। Code-এ তাই লিখে রাখো: পুরো power দিয়েও চাকা না ঘুরলে motor বন্ধ।",
          divided: "ভাগ হয়ে গেছে। P = V × I, মানে গুণ।",
          squared: "Current-এর square লাগে I² × R-এ। এখানে voltage জানা, তাই শুধু V × I।",
          wrong: "মিললো না। P = V × I, মানে 12 × 3।",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "ঢিলা plug",
        ask: "ঢিলা plug-টায় কত watt তাপ হচ্ছে?",
        how: "Battery-র plug ঢিলা হয়ে গেছে, জোড়ার জায়গায় এখন 0.1 Ω বাধা। Robot চলার সময় ওটা দিয়ে যায় 10 A।",
        unit: "W",
        replies: {
          right: "ঠিক, 10 × 10 × 0.1 = 10 W, ছোট্ট একটা plug-এর ভেতরে। ঢিলা plug এভাবেই বাদামি হয়ে গলে যায়।",
          volts: "1 হলো volt: I × R, এতটুকু voltage ওখানে হারায়। Watt পেতে আরেকবার current দিয়ে গুণ করো।",
          robot: "120 W হলো পুরো robot যা নেয়। Plug-এ তাপ হয় শুধু ওর নিজের 0.1 Ω-এর জন্য: I² × R।",
          half: "10 × 10 হয়েছে। এবার 0.1 দিয়ে গুণ করো।",
          ohms: "Square হবে current-এর, resistance-এর না।",
          wrong: "মিললো না। P = I² × R, মানে 10 × 10 × 0.1।",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
    ],
    build: [
      {
        name: "যা লাগবে",
        title: "যা লাগবে",
        lines: [
          "দুটো 330 Ω resistor, দাগ কমলা, কমলা, বাদামি। একটা গরম হবে, অন্যটা ঠান্ডা থাকবে, ছুঁয়ে মেলানোর জন্য।",
          "একটা হলুদ gear motor, চারটা AA battery, একটা breadboard, আর 10 A মাপতে পারে এমন multimeter।",
          "আগে আঙুলে বুঝবে 0.1 W কেমন লাগে: 330 Ω-এ যায় 6 ÷ 330 = 0.018 A, আর 6 × 0.018 = 0.11 W। তারপর মাপবে, চাকা আটকে গেলে motor-এ তার কত গুণ তাপ হয়।",
        ],
        warning: "330 Ω-এর কম নেবে না। 15 Ω বসালে ছোঁয়ার আগেই ধোঁয়া।",
      },
      {
        name: "ছুঁয়ে দেখো",
        title: "0.1 W কেমন গরম?",
        lines: [
          "একটা resistor-এর এক পা + rail-এ, অন্য পা − rail-এ, সবশেষে battery।",
          "এক minute পর ওটা আঙুল দিয়ে আলতো ছোঁও। তারপর ছোঁও অন্যটা, যেটায় battery নেই।",
        ],
        ask: "প্রথমটা কেমন লাগে?",
        options: ["দুটো একই রকম", "একটু উষ্ণ", "এত গরম যে ধরা যায় না"],
        right: 1,
        replies: [
          "পা দুটো দুই rail-এ আছে তো? আরেক minute দাও, তারপর আবার ছোঁও।",
          "ঠিক। মাত্র 0.11 W, 1/4 W সীমার অর্ধেকেরও কম, তবু আঙুলে টের পাওয়া যায়।",
          "এখনই battery খোলো। দাগ মেলাও: কমলা, কমলা, বাদামি। বাদামির জায়গায় কালো হলে ওটা 33 Ω।",
        ],
      },
      {
        name: "খালি motor",
        title: "এবার motor-এর power মাপো",
        lines: [
          `<a href="${METER}">Meter</a>-এর dial দাও 10 A-তে, লাল তার 10A লেখা গর্তে। Battery-র লাল তারটা খুলে মাঝখানে meter বসাও।`,
          "Resistor তুলে নাও। Motor-এর এক তার + rail-এ, অন্যটা − rail-এ। চাকা খালি ঘুরতে দাও।",
        ],
        ask: "Meter কত দেখায়?",
        unit: "A",
        replies: {
          right: "ঠিক আছে। 6 V দিয়ে গুণ করলে power, ছবিতে লেখা আছে।",
          high: "বেশি দেখাচ্ছে। চাকা কোথাও ঘষা খাচ্ছে, নয়তো আটকে আছে।",
          milli: "এটা মনে হয় mA। 1000 দিয়ে ভাগ করলে A হয়।",
          none: "0 মানে পথটা কোথাও খোলা। Meter-এর গর্ত আর তারগুলো দেখো।",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "চাকা ধরে রাখো",
        title: "চাকা ধরে রাখো, তিন second",
        lines: [
          "খালি ঘুরলে motor নেয় {free} A, মানে {freeWatts} W। এবার [block:চাকাটা আঙুলে আটকাও], সংখ্যাটা পড়ো, আর ছেড়ে দাও। {times}",
        ],
        ask: "আটকে গেলে কত?",
        unit: "A",
        replies: {
          right: "চলা নেই, তাই পুরোটাই তাপ। Resistor-এর অতটুকু তাপই আঙুলে টের পেয়েছিলে, এখানে তার কত গুণ, ওপরে দেখো।",
          low: "কম দেখাচ্ছে। চাকা পুরো থেমেছিল তো? Battery পুরোনো হলেও কম হয়।",
          high: "এত বেশি হলে কোথাও short। এখনই battery খোলো।",
          milli: "এটা মনে হয় mA। 1000 দিয়ে ভাগ করলে A হয়।",
          empty: "একটা সংখ্যা লেখো।",
        },
        warning: "তিন second-এর বেশি আটকে রাখবে না, motor পুড়ে যেতে পারে। মাপা হলে meter-এর লাল তার V গর্তে ফিরিয়ে নাও।",
        sources: [
          `Motor-এর 0.16 A আর 1.5 A: <a href="${ADAFRUIT}">Adafruit</a>-এর মাপা, একটা হলুদ motor-এ, 6 V-এ। 4 Ω তা থেকে হিসাব করা: 6 ÷ 1.5।`,
          `Servo 70 °C-এ ছেড়ে দেয়: <a href="${SERVO}">Feetech-এর data sheet</a>। কত minute-এ অত গরম হয়, সেটা maker বলে না, তাই ছবির সময়টা ধরে নেওয়া। Rated ভারে 67 °C-ও ধরে নেওয়া।`,
          `কতক্ষণ সইবে, সেই সূত্র: <a href="${HEAT}">Robotics Wiki</a>। Box হাতে হাতটার ভার rated-এর 1.29 গুণ: <a href="../torque/index.html?bn#learn-3">Torque lesson</a>-এর হিসাব।`,
          `Resistor-এর সীমা আর মাপ: Yageo-র data sheet, <a href="${SMALL}">1/4 W</a> আর <a href="${LARGE}">5 W</a>। 330 Ω-টা 25 °C ঘরে বড়জোর 62 °C হয়: ওই সীমা থেকে হিসাব করা, সাধারণত আরও কম।`,
          "সীমা দ্বিগুণ রাখা: electronics-এ প্রচলিত একটা নিয়ম, আমাদের পরামর্শও তাই।",
          `12 V-এ 3 A: Yahboom-এর দেওয়া, তাদের <a href="${MOTORS}">520 motor</a>-এর জন্য। বাতির 0.5 A আর plug-এর 0.1 Ω: ধরে নেওয়া।`,
          "শেষ মাপে battery-র ভেতরেও একটু তাপ হয়, তাই motor আসলে 6 V-এর একটু কম পায়।",
        ],
      },
    ],
  },
  en: {
    title: "Power and heat",
    letGo: "Above 70 °C the servo let go, to save itself.",
    blocked: "Nothing moves, and the current has grown. Now all 9 W are heat.",
    times: "Now it is {watts} W, {n} times as much as in that resistor.",
    fates: {
      cold: "Almost cold.", warm: "A little warm, and that is fine.", hot: "Hot, but it can bear that.",
      over: "Over its limit: it burns your finger, and it will not last.", burnt: "Smoke! It is gone within seconds.",
    },
    heat: "heat", motion: "motion", limit: "limit", minutes: "{n} minutes", time: "minutes",
    kit: { battery: "Battery, 6 V", board: "Breadboard", resistors: "330 Ω, 2 of them", meter: "Multimeter", motor: "Gear motor" },
    learn: [
      {
        name: "Still, and yet hot",
        title: "It does not move, so why does the motor get so hot?",
        lines: [
          "A small robot arm with a box of 100 g in its hand. Its job is easy: hold the arm out and keep still.",
          "[hold:Hold the arm out], and watch the thermometer. {letGo}",
          "The arm did not move, and it lifted nothing. So where did all that heat come from?",
        ],
      },
      {
        name: "Power",
        title: "Power is energy each second",
        lines: [
          "Charge brings energy from the battery and gives it off on its way: as light, as motion or as heat.",
          "With more voltage, each charge brings more energy. With more current, more charge comes each second. Multiply the two and you have the power, measured in watts, W.",
        ],
        formula: "{volts} V × {amps} A = {watts} W",
        after: ["Connect [lamp:a lamp], [motor:a motor] or [coil:a heater]. The rectangle is as high as the voltage and as wide as the current. Its area is the power."],
      },
      {
        name: "Block the wheel",
        title: "When nothing moves, all of it is heat",
        lines: [
          "Inside the motor is a long, thin copper wire. It has resistance too, 4 Ω. Any current makes it warm, whether the motor turns or not.",
          "While the wheel turns, nearly all of the 1 W goes into motion. Now [block:block the wheel]. {blocked}",
          "A motor that holds an arm out is just like that. It does not turn, so all the power it takes becomes heat.",
        ],
        aside: ["Why does the current grow when it is blocked?", "A turning motor makes a voltage of its own, which holds off nearly all of the battery's push. When it stops, that is gone. Then only the 4 Ω of the wire hold the current back. <a href=\"../dc-motor/index.html?en#learn-2\">See it in a picture</a>."],
      },
      {
        name: "Twice the current",
        title: "Twice the current makes four times the heat",
        lines: [
          "To drive twice the current through the same wire takes twice the voltage. So the rectangle grows both ways, wider and higher.",
          "Send [half:0.5 A], [one:1 A] or [most:1.5 A] through the motor's wire, and count the squares. Each one is 1 W.",
        ],
        formula: "{amps} A × {amps} A × 4 Ω = {watts} W",
        after: ["The formula is P = I² × R. How hard a motor pulls grows in step with its current. So twice the load takes twice the current, and makes four times the heat."],
      },
      {
        name: "A part's limit",
        title: "Every part has its limit",
        lines: [
          "A small resistor can give off 1/4 W of heat all day. With more than that the heat piles up inside, and in the end it burns.",
          "Put it on 6 V: [r1000:1000 Ω], [r330:330 Ω], [r100:100 Ω], [r15:15 Ω]. Now it is {watts} W. {fate}",
          "For 15 Ω take [large:a resistor for 5 W]. A larger body gives off more heat. Choose a limit at least twice as high as the watts you work out.",
        ],
      },
      {
        name: "For how long",
        title: "All day, or a few minutes?",
        lines: [
          "Heat comes into the motor, and leaves through its skin again. The hotter it is, the faster it leaves. When both are equal, it gets no hotter.",
          "Choose a load: [rated:the rated one], [box:1.3 times that], [double:twice that]. Rated means that the line levels off below the limit, so the motor can hold that load all day.",
          "It can hold more, but not for long. That is why a robot has to [rest:put its arm down] and rest now and then.",
        ],
      },
    ],
    practice: [
      {
        name: "Half the load",
        ask: "The robot's arm carries half as much. What happens to the heat in its motor?",
        options: ["It stays the same", "It is half as much", "It is a quarter"],
        right: 2,
        replies: [
          "Look, it got less. A smaller load takes less current.",
          "Count the squares: from 4 to 1. Half as wide, and half as high too.",
          "Right. Half the load takes half the current, and makes half of half the heat. A little less load keeps a motor much cooler.",
        ],
      },
      {
        name: "Which one is hotter",
        ask: "Which resistor gets hotter on the same battery?",
        options: ["10 Ω", "100 Ω", "Both the same"],
        right: 0,
        replies: [
          "Right. Both have 6 V, but ten times the current flows through 10 Ω. So it makes ten times the heat.",
          "The other way round. More ohms let less current through, so 100 Ω makes less heat.",
          "The voltage is the same, but the current is not. Compare the two rectangles.",
        ],
      },
      {
        name: "The stuck wheel",
        ask: "How many watts of heat are in the motor?",
        how: "The robot's wheel is stuck on a stone, and its motor is still fully on. The battery has 12 V, and the motor takes 3 A.",
        unit: "W",
        replies: {
          right: "Right, 12 × 3 = 36 W, and all of it is heat. So write into your code: full power and the wheel does not turn? Motor off.",
          divided: "You divided. P = V × I, so multiply.",
          squared: "The square belongs to I² × R. Here you know the voltage, so it is just V × I.",
          wrong: "That is not it. P = V × I, so 12 × 3.",
          empty: "Write a number.",
        },
      },
      {
        name: "The loose plug",
        ask: "How many watts of heat are in the loose plug?",
        how: "The battery's plug has worked loose, and there are 0.1 Ω now where its halves meet. While the robot drives, 10 A flow through it.",
        unit: "W",
        replies: {
          right: "Right, 10 × 10 × 0.1 = 10 W, inside one small plug. This is how a loose plug turns brown and melts.",
          volts: "1 is in volts: I × R, that is what gets lost there. Multiply by the current once more to get watts.",
          robot: "120 W is what the whole robot takes. In the plug only its own 0.1 Ω make heat: I² × R.",
          half: "That is 10 × 10. Now multiply by 0.1.",
          ohms: "It is the current that is squared, not the resistance.",
          wrong: "That is not it. P = I² × R, so 10 × 10 × 0.1.",
          empty: "Write a number.",
        },
      },
    ],
    build: [
      {
        name: "What you need",
        title: "What you need",
        lines: [
          "Two resistors of 330 Ω, with orange, orange and brown rings. One will get warm, the other stays cold, so that your finger can compare.",
          "A yellow gear motor, four AA cells, a breadboard, and a multimeter that can measure 10 A.",
          "First your finger learns what 0.1 W feels like: through 330 Ω flow 6 ÷ 330 = 0.018 A, and 6 × 0.018 = 0.11 W. Then you measure how many times that a motor makes when its wheel is blocked.",
        ],
        warning: "Do not take less than 330 Ω. With 15 Ω there is smoke before you touch it.",
      },
      {
        name: "Touch it",
        title: "How warm is 0.1 W?",
        lines: [
          "One end of a resistor goes into the + rail, the other into the − rail. The battery comes last.",
          "After a minute, touch it lightly with a finger. Then touch the other one, which has no battery.",
        ],
        ask: "How does the first one feel?",
        options: ["Both feel the same", "A little warm", "Too hot to hold"],
        right: 1,
        replies: [
          "Are its two ends in the two rails? Give it another minute, and touch it again.",
          "Right. It is only 0.11 W, less than half of its 1/4 W, and still your finger can feel it.",
          "Take the battery out now. Compare the rings: orange, orange, brown. With black in place of brown it has 33 Ω.",
        ],
      },
      {
        name: "The motor turns freely",
        title: "Now measure the power of a motor",
        lines: [
          `Turn the <a href="${METER}">meter's</a> dial to 10 A and put the red lead into the socket marked 10A. Take off the battery's red wire and put the meter in the gap.`,
          "Take the resistor out. One wire of the motor goes into the + rail, the other into the − rail. Let the wheel turn freely.",
        ],
        ask: "What does the meter show?",
        unit: "A",
        replies: {
          right: "Good. Times 6 V it is the power, and the picture shows it.",
          high: "That is a lot. The wheel rubs somewhere, or it is blocked.",
          milli: "That looks like mA. Divide by 1000 to get A.",
          none: "0 means that the way is open somewhere. Look at the meter's sockets and at the wires.",
          empty: "Write a number.",
        },
      },
      {
        name: "Hold the wheel",
        title: "Hold the wheel for three seconds",
        lines: [
          "Turning freely, the motor takes {free} A, which is {freeWatts} W. Now [block:stop the wheel with your fingers], read the number, and let go. {times}",
        ],
        ask: "How much when it is blocked?",
        unit: "A",
        replies: {
          right: "Nothing moves, so all of it is heat. Your finger could feel even the little of the resistor. See above how many times that it is here.",
          low: "That is low. Did the wheel stop completely? Old cells give less too.",
          high: "With so much, something is shorted. Take the battery out now.",
          milli: "That looks like mA. Divide by 1000 to get A.",
          empty: "Write a number.",
        },
        warning: "Never hold it for longer than three seconds, or the motor may burn. When you are done, put the meter's red lead back into V.",
        sources: [
          `The motor's 0.16 A and 1.5 A: measured by <a href="${ADAFRUIT}">Adafruit</a> on one yellow motor, at 6 V. Its 4 Ω are computed from that: 6 ÷ 1.5.`,
          `The servo lets go at 70 °C: <a href="${SERVO}">Feetech's data sheets</a>. The maker does not say in how many minutes it gets that hot, so the time in the picture is assumed. So are the 67 °C with the rated load.`,
          `How long it can bear a load: the formula of the <a href="${HEAT}">Robotics Wiki</a>. With the box, the arm asks for 1.29 times the rated torque: worked out in the <a href="../torque/index.html?en#learn-3">lesson on torque</a>.`,
          `Limits and sizes of the resistors: data sheets of Yageo, for <a href="${SMALL}">1/4 W</a> and <a href="${LARGE}">5 W</a>. In a room of 25 °C the one with 330 Ω gets 62 °C at the very most: computed from that limit, and as a rule it is less.`,
          "Twice the limit: a common rule in electronics, and our advice too.",
          `3 A at 12 V: given by Yahboom for its <a href="${MOTORS}">520 motor</a>. The lamp's 0.5 A and the plug's 0.1 Ω: assumed.`,
          "In the last measurement the battery gets a little warm inside too, so the motor really has a little less than 6 V.",
        ],
      },
    ],
  },
};
