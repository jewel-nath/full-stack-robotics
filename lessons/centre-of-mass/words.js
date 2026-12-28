// Every word of this lesson, in both languages. The two say the same: whoever changes one changes the other.
//
//   [let:let go]                 words that can be pressed: they do something in the picture
//   {high}                       a number that the picture gives back
//
// `right` names the reply that is right. `aside` is folded: a question that some will ask, and its answer.

const STABLE = "https://openstax.org/books/college-physics-2e/pages/9-3-stability";
const AVERAGE = "https://openstax.org/books/university-physics-volume-1/pages/9-6-center-of-mass";
const WIKI = "https://robotics-wiki.jewelnath.dev/wiki/concepts/tipping-and-braking.html";
const TORQUE = "../torque/";
const ANGLE = "../angle-sine-cosine/";

export const WORDS = {
  bn: {
    title: "Centre of mass",
    names: { motors: "motor", battery: "battery", front: "সামনে", back: "ফিরে আসে", over: "উল্টে যায়", ahead: "সামনে", behind: "পেছনে", tipsAt: "উল্টে যায় {n}°-তে", lifts: "পেছনের চাকা উঠে যায়", brakes: "brake করছে", way: { back: "ফেরায়", over: "ফেলে দেয়" } },
    kit: { card: ["শক্ত cardboard", "20 cm, আর কাঁচি"], string: ["সুতা আর একটা nut", "চাবি হলেও চলে"], pin: ["Pin", "ফুটোয় ঢোকাতে"], box: ["ভারী box বা বই", "pin আটকাতে"], ruler: ["Ruler, pencil", "দাগ টানতে"], coin: ["Coin আর tape", "শেষ screen-এ"] },
    learn: [
      {
        name: "কোনটা আগে পড়ে",
        title: "দুই robot, একটা পড়ে যায়",
        lines: [
          "দুটো robot-এর সব part এক, চাকা এক, weight-ও এক। তফাত শুধু battery কোথায়: একটায় সবচেয়ে নিচে, অন্যটায় সবচেয়ে ওপরে।",
          "দুটোই একটা তক্তার ওপর, চাকায় brake ধরা, তাই গড়ায় না। এবার তক্তার এক মাথা আস্তে আস্তে তোলা হবে।",
        ],
        ask: "কোনটা আগে উল্টে যাবে?",
        options: ["Battery নিচে", "Battery ওপরে", "একসাথে, weight তো এক"],
        right: 1,
        replies: [
          "না, যেটার battery ওপরে। দেখো: 24°-র একটু পরেই সে পড়ে যায়, অন্যটা 33°-তেও দাঁড়িয়ে। কেন, সেটাই এই lesson।",
          "ঠিক। 24°-র একটু পরেই সে পড়ে যায়, অন্যটা 33°-তেও দাঁড়িয়ে। কেন, আর কত degree-তে পড়বে, সেটা এই lesson-এ।",
          "না। Weight এক হলেও battery ওপরে থাকলে আগে পড়ে, 24°-র একটু পরেই। অন্যটা 33°-তেও দাঁড়িয়ে। কেন, সেটাই এই lesson।",
        ],
        remember: "robot কত ভারী, শুধু সেটা না। Weight কোথায় বসে আছে, সেটাও লাগে।",
      },
      {
        name: "গড় জায়গা",
        title: "সব মিলিয়ে weight-টা কোথায়?",
        lines: [
          `<a href="${TORQUE}?bn#learn-5">আঙুলের ওপর ruler</a> এক জায়গায় ধরলে সোজা থাকে, যেন পুরো weight ওখানে: ওটাই <b>centre of mass</b>।`,
          "এবার খুব হালকা একটা রডে 1 kg-র motor আর একটা battery, 20 cm দূরে দূরে। Battery ভারী করো:",
        ],
        sliders: { kg: "Battery" },
        formula: "(1 × 0 + {kg} × 20) ÷ {all} = {place} cm",
        after: [
          "জায়গা মাপা হয় motor থেকে, তাই motor-এর জায়গা 0। প্রতিটার kg × জায়গা, সব যোগ, তারপর মোট kg দিয়ে ভাগ: একটা গড়, যেখানে ভারীটার দাম বেশি। ওখানে দুই দিকের torque সমান, তাই সোজা থাকে।",
        ],
        remember: "centre of mass হলো সব জায়গার গড়, আর ভারীটার কথা বেশি শোনা হয়।",
        aside: ["Torque সত্যিই সমান?", "হিসাব করে দেখো। Battery 3 kg হলে আঙুল motor থেকে 15 cm দূরে, battery থেকে 5 cm। 1 × 15 = 15, আর 3 × 5 = 15।"],
      },
      {
        name: "কত উঁচুতে",
        title: "আর সেটা কত উঁচুতে?",
        lines: [
          "একই হিসাব ওপরের দিকেও চলে, মেঝে থেকে মাপা উচ্চতা দিয়ে। Robot-এর শরীর 1 kg, তার মাঝখান 8 cm উঁচুতে। Battery-ও 1 kg। ওটাকে ওঠাও-নামাও:",
        ],
        sliders: { up: "Battery কত উঁচুতে" },
        sum: [["শরীর", "1 kg × 8 cm = 8 kg·cm"], ["Battery", "1 kg × {up} cm = {up} kg·cm"], ["মিলে", "{sum} kg·cm ÷ 2 kg = {mid} cm"]],
        after: ["গোল চিহ্নটাই centre of mass। Battery পুরো mass-এর অর্ধেক, তাই battery 2 cm উঠলে চিহ্ন ওঠে 1 cm। ওই জায়গায় কোনো part না-ও থাকতে পারে।"],
        remember: "প্রতিটা part-এর mass × উচ্চতা, সব যোগ, তারপর মোট mass দিয়ে ভাগ।",
        aside: ["শত শত part হলে?", "তখন CAD program হিসাবটা করে দেয়, একই নিয়মে। কিন্তু প্রতিটা part-এর mass ঠিক দিতে হয়। Battery আর motor scale-এ মেপে বসাও, কারণ ওরাই সবচেয়ে ভারী।"],
      },
      {
        name: "সুতার নিয়ম",
        title: "ফিরে আসে, না উল্টে যায়?",
        lines: [
          "ধরো centre of mass থেকে একটা সুতা ঝুলছে, মাথায় একটা nut। সুতা সব সময় সোজা নিচে, কারণ weight-ও টানে সোজা নিচে।",
          "এবার হাত দিয়ে robot-টাকে সামনের চাকার ওপর কাত করো। তারপর [let:ছেড়ে দাও]। অন্য angle-এ আবার করো।",
        ],
        sliders: { tilt: "কত কাত" },
        after: [
          "Nut সামনের চাকার পেছনে থাকলে robot ফিরে আসে। চাকা পার হয়ে গেলে উল্টে যায়। এখানে battery মাঝামাঝি উঁচুতে, আর সেটা হয় 30° আর 35°-র মাঝে।",
          "সমান মেঝেতে সোজা দাঁড়ালে nut থাকে সামনের আর পেছনের চাকার মাঝখানে। তাই robot দাঁড়িয়ে থাকে।",
        ],
        remember: "সুতাটা চাকাগুলোর মাঝে শেষ হলে robot দাঁড়িয়ে থাকে।",
      },
      {
        name: "কেন ফেরে",
        title: "ওকে ফিরিয়ে আনে কে?",
        lines: [
          `ওর নিজের weight। সামনের চাকা এখন <a href="${TORQUE}?bn#learn-0">কব্জার মতো</a>, হলুদ ফোঁটা। 2 kg-র robot-কে তার 20 N weight ওই ফোঁটা ঘিরে ঘোরায়। কত জোরে, সেটা ঠিক করে তীরটা ফোঁটা থেকে মেঝে বরাবর কত দূরে:`,
        ],
        formula: "20 N × {aside} cm = {turn} N·cm, {way}",
        sliders: { tilt: "কত কাত" },
        after: [
          "যত কাত করো, ওটা তত কমে, তাই ফিরিয়ে আনার torque-ও কমে। 32°-তে সেটা 0: centre of mass ঠিক চাকার ওপরে, pencil যেন নিজের মাথায় দাঁড়িয়ে। একটু ছোঁয়াতেই পড়ে।",
          "আরও কাত করলে তীরটা ফোঁটার অন্য পাশে। আবার বাড়ে, কিন্তু এবার robot-কে ফেলে দেয়।",
        ],
        remember: "একই weight robot-কে ফেরায়, বা ফেলে। কোনটা, সেটা ঠিক হয় সে চাকার কোন পাশে।",
      },
      {
        name: "দুটো সংখ্যা",
        title: "কত degree-তে উল্টে যাবে?",
        lines: [
          "দুটো মাপই যথেষ্ট। Centre of mass থেকে সামনের চাকা <b>কত দূরে</b>, মেঝে বরাবর। আর সে <b>কত উঁচুতে</b>।",
          "বাঁয়ে, চাকা থেকে centre of mass পর্যন্ত একটা দাগ। খাড়া থেকে সে কয়েক degree হেলে আছে। ডানে robot-কে ঠিক তত degree কাত করা: দাগ খাড়া, robot কিনারায়।",
        ],
        sliders: { far: "কত দূরে", high: "কত উঁচুতে" },
        formula: "atan({far} ÷ {high}) = {angle}°",
        after: [`atan একটা ভাগফল থেকে angle বের করে, <a href="${ANGLE}?bn#learn-8">আগের lesson-এর</a> মতো। Calculator-এ button-টার নাম tan⁻¹। দূরে থাকলে angle বড়, উঁচুতে থাকলে ছোট।`],
        remember: "চাকা থেকে দূরে আর মেঝের কাছে: তাহলে robot বেশি কাত সইতে পারে।",
        aside: ["Code-এ লিখবো কীভাবে?", "atan2(দূরে, উঁচু), তারপর radian থেকে degree। Angle-টা এখানে মাপা হয় সোজা ওপর থেকে, মেঝে থেকে না, তাই “দূরে” আগে আসে।"],
      },
      {
        name: "ভারী হলে?",
        title: "দ্বিগুণ ভারী হলে কি বেশি শক্ত দাঁড়ায়?",
        lines: ["একই robot, একই মাপ, কিন্তু প্রতিটা part দ্বিগুণ ভারী: 2 kg-র জায়গায় 4 kg। দুটোর centre of mass একই জায়গায়। আবার তক্তার এক মাথা তোলা হবে।"],
        ask: "4 kg-রটা কখন পড়বে?",
        options: ["পরে, ভারী তো", "আগে", "ঠিক একই angle-এ"],
        right: 2,
        replies: [
          "না, ঠিক একই angle-এ, 32°-তে। দ্বিগুণ weight দ্বিগুণ জোরে ধরে রাখে, কিন্তু কিনারা পার হলে দ্বিগুণ জোরে ফেলেও দেয়। কিনারাটা কোথায়, সেটা শুধু দুই মাপ থেকে আসে।",
          "না, ঠিক একই angle-এ, 32°-তে। Centre of mass একই জায়গায়, তাই সুতা একই সময়ে চাকা পার হয়।",
          "ঠিক, দুটোই 32°-তে। আগের হিসাবে kg ছিলই না, ছিল শুধু দুটো মাপ। দ্বিগুণ weight দ্বিগুণ জোরে ধরে রাখে, আর কিনারা পার হলে দ্বিগুণ জোরে ফেলে।",
        ],
        remember: "ঢালে কে কখন পড়বে, সেটা mass কত তা থেকে না, mass কোথায় তা থেকে আসে।",
        aside: ["কিন্তু ভারী জিনিস তো ঠেলে ফেলা কঠিন?", "হ্যাঁ, ধাক্কার বেলায় ভারী হওয়া কাজে দেয়। ধাক্কাকে weight-এর torque-এর সাথে লড়তে হয়, আর সেটা দ্বিগুণ। কিন্তু ঢালে ধাক্কা দেয় কেউ না, সেখানে weight নিজেই নিজের সাথে লড়ে।"],
      },
      {
        name: "Battery বসাও",
        title: "এবার battery তুমি বসাও",
        lines: [
          "Battery এখন খারাপ জায়গায়, ওপরে আর সামনে। Centre of mass থাকে battery আর শরীরের ঠিক মাঝামাঝি। চাকা মাঝখান থেকে 10 cm দূরে। এমন জায়গা খোঁজো যেখানে দুটো angle-ই অন্তত 40°।",
        ],
        sliders: { along: "মাঝখান থেকে", up: "কত উঁচুতে" },
        sum: [["Centre", "{mean} cm সামনে, {mid} cm উঁচুতে"], ["সামনে", "atan({toFront} ÷ {mid}) = {ahead}°"], ["পেছনে", "atan({toBack} ÷ {mid}) = {back}°"]],
        after: ["Battery সামনে নিলে সামনের angle কমে, পেছনেরটা বাড়ে। নিচে নামালে দুটোই বাড়ে।"],
        remember: "ভারী জিনিস নিচে, আর চাকাগুলোর মাঝখানে।",
        aside: ["সব robot-এ battery নিচে থাকে?", "বেশির ভাগেই, কারণ battery সাধারণত সবচেয়ে ভারী part-গুলোর একটা, আর তাকে কোথাও “দেখতে” হয় না। Camera আর lidar-কে উঁচুতে থাকতে হয়, কিন্তু ওরা হালকা।"],
      },
      {
        name: "ওপর থেকে",
        title: "তিন চাকা, না চার চাকা?",
        lines: [
          "ওপর থেকে দেখো। সব চাকাকে ঘিরে একটা rubber band টানো। গোল চিহ্ন, মানে তার নিচের nut, band-এর ভেতরে থাকলে robot দাঁড়িয়ে থাকে।",
          "[four:চার চাকায়] সবচেয়ে কাছের কিনারা পাশে, 9 cm দূরে। [three:তিন চাকায়] সামনের কিনারা দুটো তেরছা হয়ে যায়, আর একটা কিনারা এখন অনেক কাছে।",
        ],
        sliders: { shift: "সামনে-পেছনে" },
        formula: "সবচেয়ে কাছের কিনারা: {near} cm",
        after: ["Robot সবচেয়ে সহজে পড়ে কাছের কিনারার ওপর দিয়ে, তাই angle-এর হিসাব ওটা দিয়ে। তিন চাকায় ভারী জিনিস রাখো দুই-চাকার কাছে।"],
        remember: "কিনারা হলো চাকা থেকে চাকায় টানা দাগ। হিসাব করো সবচেয়ে কাছেরটা দিয়ে।",
        aside: ["তাহলে তিন চাকা কেন বানায়?", "4.1 cm পেতে হলে চাকা আর centre of mass ওপর থেকে মাপমতো আঁকো। তারপর ওখান থেকে কিনারা পর্যন্ত মাপো, কিনারার সাথে 90°-তে।", "আর তিন চাকা বানায় কারণ তিন চাকা সব সময় মেঝে ছোঁয়, উঁচু-নিচু হলেও। চার চাকায় একটা শূন্যে উঠে যেতে পারে, যদি spring না থাকে।"],
      },
      {
        name: "হাত বাড়ালে",
        title: "হাত বাড়ালে সব বদলে যায়",
        lines: [
          "4 kg-র robot, centre of mass ঠিক মাঝখানে, চাকা সেখান থেকে 10 cm সামনে। এবার সে হাত বাড়িয়ে একটা box ধরে। Box-ও এখন তার অংশ, তাই গড়েও ঢোকে। (হাতটা হালকা ধরা হয়েছে।)",
        ],
        sliders: { load: "Box", reach: "মাঝখান থেকে" },
        formula: "(4 × 0 + {load} × {reach}) ÷ {whole} = {out} cm",
        after: ["Centre of mass মাঝখান থেকে এতটা সামনে। 10 cm পার হলে robot সমান মেঝেতেই উল্টে যায়। 2 kg-র box-এ সেটা হয় 30 cm-র পরেই: 2 × 30 ÷ 6 = 10। মাঝখানের পেছনে ভারী কিছু থাকলে সেটা বিয়োগ হয়, আর centre of mass-কে পেছনে টানে। তাই crane-এর পেছনে ভারী block, robot-এর পেছনে battery।"],
        remember: "robot যা ধরে, সেটাও হিসাবে ধরো, হাত পুরো বাড়ানো অবস্থায়।",
      },
      {
        name: "Brake",
        title: "Brake-ও robot-কে উল্টে দিতে পারে",
        lines: [
          "Bus brake করলে ঝোলানো হাতলগুলো সামনে দোলে। Robot brake করলে সুতাটাও তা-ই করে: মেঝে চাকাকে পেছনে ঠেলে, কিন্তু ওপরের mass আগের মতোই এগোতে চায়।",
          "মেঝের ঠেলা 20 N weight-এর তুলনায় যত বড়, সুতা তত বেশি দোলে। নিয়মটা আগেরটাই: nut সামনের চাকা পার হলে robot উল্টে যায়।",
        ],
        sliders: { brake: "Brake", up: "Battery কত উঁচুতে" },
        sum: [["সুতা দোলে", "atan({brake} ÷ 20) = {swing}°"], ["Robot সইতে পারে", "atan(10 ÷ {mid}) = {ahead}°"]],
        after: ["প্রথমটা দ্বিতীয়টার চেয়ে কম থাকলে সে দাঁড়িয়ে থাকে। তাই battery নিচে নামাও, বা আস্তে brake করো।"],
        remember: "brake করা যেন ঢাল বেয়ে নামা।",
        aside: ["ঠিক ওই angle-এই দোলে কেন?", "Nut-কেও থামতে হয়, আর তাকে পেছনে টানতে পারে শুধু সুতা। তার জন্য সুতাকে তেরছা হতে হয়। Brake যত জোরে, তত তেরছা। কত তাড়াতাড়ি থামতে কত N লাগে, সেটা “Motion আর F = m·a” lesson-এ।"],
      },
      {
        name: "কতটা হাতে রাখবে",
        title: "দ্বিগুণ degree হাতে রাখো",
        lines: [
          "Robot 10°-র একটা ঢাল বেয়ে নামে, আর আস্তে brake করে, 2.8 N দিয়ে, তাই সুতা আরও 8° দোলে। যোগ করলে প্রায় 18°। সে এর কত গুণ সইতে পারে?",
          "তোমার কাজ: battery এমন জায়গায় বসাও, যাতে অন্তত 2 গুণ হয়।",
        ],
        sliders: { along: "Battery, মাঝখান থেকে", up: "কত উঁচুতে" },
        formula: "{ahead}° ÷ 18° = {times} গুণ",
        after: [
          "2 গুণ কেন? এটা একটা মোটামুটি নিয়ম। হিসাবে নেই নরম চাকা, দুলতে থাকা হাত, মেঝের উঁচু-নিচু, কারও ধাক্কা, আর সবগুলোই robot-কে আগে ফেলে। হাত বাড়ালে centre of mass আবার হিসাব করো।",
        ],
        remember: "সবচেয়ে খারাপ অবস্থার হিসাব করো: হাত বাড়ানো, ঢালে, brake করছে। তারপর দ্বিগুণ degree হাতে রাখো।",
      },
    ],
    practice: [
      {
        name: "উঁচু robot",
        ask: "উঁচু robot, battery একদম ওপরে। থামতে গেলেই সামনে উল্টে যায়। কোনটা সবচেয়ে কাজে দেবে?",
        how: "ভাবো, centre of mass কোথায় আছে, আর কোথায় থাকা উচিত।",
        options: ["Battery একদম নিচে নামাও", "মাথায় একটা ভারী plate বসাও", "আরও শক্তিশালী motor লাগাও"],
        right: 0,
        replies: [
          "ঠিক। Centre of mass নেমে আসে। Brake করলে সুতা আগের মতোই দোলে, কিন্তু centre of mass 10 cm উঁচুতে, তাই robot এখন 24°-র জায়গায় 45° সইতে পারে।",
          "না। ভারী হওয়াটা কাজে দেয় না, আর মাথায় ওজন বসালে centre of mass আরও ওপরে ওঠে। আরও সহজে পড়বে।",
          "না। Motor থামাতে পারে আরও জোরে, আর তাতে সে আরও সহজে উল্টাবে। সমস্যা হলো centre of mass উঁচুতে।",
        ],
      },
      {
        name: "কত উঁচুতে",
        ask: "Robot-এর শরীর 3 kg, তার মাঝখান 6 cm উঁচুতে। Battery 1 kg, 30 cm উঁচুতে। Centre of mass কত cm উঁচুতে?",
        how: "প্রতিটার kg × cm, যোগ করো, তারপর মোট kg দিয়ে ভাগ।",
        unit: "cm",
        replies: {
          right: "ঠিক। 3 × 6 = 18, 1 × 30 = 30, মিলে 48। আর 48 ÷ 4 = 12 cm। Battery অনেক উঁচুতে, তবু শরীর তিন গুণ ভারী বলে বিন্দুটা নিচের দিকে।",
          plain: "না, 18 হলো 6 আর 30-এর সাধারণ গড়। কিন্তু শরীর তিন গুণ ভারী, তাই তার 6 cm তিনবার গোনা হয়।",
          whole: "না, 48 হলো যোগফল। এবার মোট 4 kg দিয়ে ভাগ করো।",
          wrong: "না। 3 × 6 আর 1 × 30 যোগ করো, তারপর 4 দিয়ে ভাগ।",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "কত ঢালে",
        ask: "এই robot-এর centre of mass 12 cm উঁচুতে, সামনের চাকা থেকে 9 cm পেছনে। সামনে কত degree কাত হলে সে উল্টে যাবে?",
        how: "Calculator-এ 9 ÷ 12, তারপর tan⁻¹। tan⁻¹ বেশির ভাগ calculator-এ Shift, তারপর tan। Calculator যেন degree-তে থাকে: তখন tan 45 দিলে 1 আসে।",
        unit: "°",
        replies: {
          right: "ঠিক। 9 ÷ 12 = 0.75, আর atan(0.75) প্রায় 37°। 10°-র ঢালের জন্য সেটা অনেক।",
          turned: "না, উল্টো ভাগ করেছো। কত দূরে আগে, তারপর কত উঁচুতে: 9 ÷ 12।",
          ratio: "না, 0.75 হলো ভাগফল। এবার তার tan⁻¹ নাও।",
          radians: "এটা radian-এ। Calculator-টা degree-তে নাও, DEG লেখা button-এ।",
          wrong: "না। 9 ÷ 12 = 0.75, তারপর tan⁻¹।",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "তিন চাকা",
        ask: "তিন চাকার robot, সামনে একটা চাকা। হাত যেকোনো দিকে বাড়াতে পারে। কোন দিকে box ধরলে সবচেয়ে সহজে উল্টাবে?",
        how: "চাকাগুলোকে ঘিরে band-টা ভাবো। কোন কিনারা সবচেয়ে কাছে?",
        options: ["সোজা সামনে", "তেরছা, সামনে-ডানে বা সামনে-বাঁয়ে", "সোজা পেছনে"],
        right: 1,
        replies: [
          "না। সোজা সামনে চাকাটা 10 cm দূরে। তেরছা কিনারাটা মাত্র 4.1 cm দূরে।",
          "ঠিক। ওদিকে কোনো চাকা নেই, আর তেরছা কিনারাটা মাত্র 4.1 cm দূরে। সোজা সামনে বা পেছনে 10 cm।",
          "না। পেছনের কিনারা 10 cm দূরে। তেরছা কিনারাটা মাত্র 4.1 cm দূরে।",
        ],
      },
    ],
    build: [
      {
        name: "যা লাগবে",
        title: "Centre of mass নিজে খুঁজে বের করো",
        lines: [
          "হিসাব ছাড়াও centre of mass পাওয়া যায়, যেকোনো আঁকাবাঁকা জিনিসের। ঝুলিয়ে দিলে তার নিজের weight তাকে ঘোরায়, যতক্ষণ না centre of mass pin-এর ঠিক নিচে আসে। তখন আর কিছু ঘোরায় না।",
          "Cardboard শক্ত হওয়া চাই, জুতার box-এর ঢাকনার মতো। পাতলা কাগজ বেঁকে যায়।",
        ],
        warning: "Pin আর কাঁচিতে হাত কাটতে পারে। Pin-এর মাথা যেন কারও দিকে না থাকে।",
      },
      {
        name: "দুবার ঝোলাও",
        title: "দুটো দাগ, একটা বিন্দু",
        lines: ["আগে cardboard কেটে একটা আঁকাবাঁকা robot বানাও। কিনারার কাছে দূরে দূরে দুটো ফুটো করো, একটু বড়, যাতে সহজে দোলে। সুতার এক মাথায় nut, অন্য মাথায় ছোট ফাঁস।"],
        ticks: [
          "Pin-টা প্রথম ফুটো দিয়ে ঢুকিয়ে টেবিলের কিনারায় রাখা box-এর পাশে গাঁথো, cardboard যেন শূন্যে ঝোলে। সুতার ফাঁসটা pin-এ ঝোলাও।",
          "দোলা থামলে সুতার নিচে, cardboard-এর কিনারায় একটা বিন্দু দাও। নামিয়ে ruler দিয়ে ফুটো থেকে সেই বিন্দু পর্যন্ত দাগ টানো।",
          "দ্বিতীয় ফুটো দিয়ে একইভাবে ঝোলাও, আবার দাগ টানো।",
          "দাগ দুটো যেখানে কাটে, সেখানে আঙুলের মাথায় cardboard-টা শুইয়ে রাখো। সোজা থাকে!",
        ],
        after: ["ঝুলন্ত অবস্থায় centre of mass থাকে সুতার দাগের কোথাও। দুই দাগেই আছে এমন বিন্দু একটাই।"],
      },
      {
        name: "আগে বলো",
        title: "মাথায় একটা coin লাগালে?",
        lines: ["এবার robot-এর মাথায় tape দিয়ে একটা coin লাগাবে। আগে উত্তর দাও, পরের screen-এ করে দেখবে।"],
        ask: "Centre of mass কোন দিকে যাবে?",
        options: ["Coin-এর দিকে", "Coin থেকে দূরে", "কোথাও না"],
        right: 0,
        replies: [
          "ঠিক! মাথার দিকে mass বাড়লো, তাই গড়টাও ওদিকে সরে। ঠিক যেমন battery ওপরে তুললে robot-এর centre of mass ওঠে।",
          "না, coin-এর দিকে। গড়ে এখন মাথার জায়গাটার দাম বেশি।",
          "না, coin-এর দিকে সরে। Coin ছোট, কিন্তু cardboard-ও হালকা।",
        ],
      },
      {
        name: "Coin",
        title: "এবার করে দেখো",
        lines: ["আগের বিন্দু থেকে নতুন বিন্দু কত দূরে, সেটা মাপবে।"],
        ticks: ["মাথায় tape দিয়ে coin লাগাও। আগের বিন্দুতে আঙুল রাখো: এবার আর সোজা থাকে না।", "আবার দুই ফুটোয় ঝুলিয়ে দুটো নতুন দাগ টানো।", "পুরনো বিন্দু থেকে নতুন বিন্দু পর্যন্ত মাপো।"],
        ask: "কত mm সরলো?",
        unit: "mm",
        replies: {
          right: "মেপে ফেলেছো! 15 g cardboard আর 5 g coin হলে বিন্দুটা coin-এর দিকে চার ভাগের এক ভাগ পথ যায়, কারণ coin মোট mass-এর চার ভাগের এক ভাগ। Robot-এ camera, arm বা battery লাগালেও ঠিক এটাই হয়।",
          none: "প্রায় কিছুই না? Coin-টা হয়তো আগের বিন্দুর খুব কাছে, বা cardboard অনেক ভারী। আরেকটা coin লাগাও, আরও দূরে।",
          much: "এত হওয়ার কথা না। দোলা থামার আগে কি দাগ দিয়েছিলে? Cardboard pin-এ ঘষা খেলেও ভুল হয়। আবার করো।",
          empty: "একটা সংখ্যা লেখো।",
        },
        sources: [
          `Weight-এর তীর যতক্ষণ চাকাগুলোর মাঝে পড়ে, জিনিসটা দাঁড়িয়ে থাকে: <a href="${STABLE}">OpenStax College Physics</a>। Mass দিয়ে গড়: <a href="${AVERAGE}">OpenStax University Physics</a>।`,
          `ঢাল, brake আর দ্বিগুণ হাতে রাখা: <a href="${WIKI}">wiki-র পাতা</a>, একটা calculator-সহ। আমাদের formula ওখানকার উদাহরণের সাথে মেলে, 17.7°।`,
          "এই lesson-এর robot-এর mass আর মাপগুলো ধরে নেওয়া, বাকি সব সংখ্যা সেখান থেকে হিসাব করা। কোনোটাই মাপা না।",
          "ছবির cardboard-এ বিন্দুটা coin-এর দিকে চার ভাগের এক ভাগ পথ সরে: 15 g cardboard আর 5 g coin ধরে হিসাব। তোমারটা আলাদা হবে।",
        ],
      },
    ],
  },
  en: {
    title: "Centre of mass",
    names: { motors: "motors", battery: "battery", front: "front", back: "comes back", over: "falls over", ahead: "forwards", behind: "backwards", tipsAt: "falls over at {n}°", lifts: "the rear wheels lift off", brakes: "it brakes", way: { back: "back", over: "over" } },
    kit: { card: ["Stiff cardboard", "20 cm, and scissors"], string: ["Thread and a nut", "a key will do too"], pin: ["Pin", "goes into the hole"], box: ["Heavy box or book", "holds the pin"], ruler: ["Ruler, pencil", "to draw the lines"], coin: ["Coin and tape", "for the last screen"] },
    learn: [
      {
        name: "Which falls first",
        title: "Two robots, one falls",
        lines: [
          "Two robots with the same parts, the same wheels and the same weight. Only the battery sits elsewhere: at the very bottom in one, at the very top in the other.",
          "Both stand on a board, with their brakes on, so they do not roll. Now one end of the board is slowly lifted.",
        ],
        ask: "Which one falls over first?",
        options: ["Battery low", "Battery high", "Both, same weight"],
        right: 1,
        replies: [
          "No, the one with its battery high. Look: it falls just after 24°, and the other still stands at 33°. Why, is what this lesson is about.",
          "Right. It falls just after 24°, and the other still stands at 33°. Why, and at how many degrees, is what this lesson is about.",
          "No. The weight is the same, and yet the one with its battery high falls first, just after 24°. The other still stands at 33°. Why, is what this lesson is about.",
        ],
        remember: "it is not only how heavy a robot is. Where its weight sits counts too.",
      },
      {
        name: "The average place",
        title: "Where is all of the weight together?",
        lines: [
          `<a href="${TORQUE}?en#learn-5">A ruler on a finger</a> stays level when held in one place, as if all its weight sat there: its <b>centre of mass</b>.`,
          "Now motors of 1 kg and a battery, 20 cm apart on a very light rod. Make the battery heavier:",
        ],
        sliders: { kg: "Battery" },
        formula: "(1 × 0 + {kg} × 20) ÷ {all} = {place} cm",
        after: [
          "Places are measured from the motors, so theirs is 0. Take kg × place of each, add up, and divide by all the kg: an average in which more mass counts for more. There the torques of both sides are equal, so it stays level.",
        ],
        remember: "the centre of mass is the average of all places, and the heavier one has more say.",
        aside: ["Are the torques really equal?", "Work it out. With a battery of 3 kg the finger is 15 cm from the motors and 5 cm from the battery. 1 × 15 = 15, and 3 × 5 = 15."],
      },
      {
        name: "How high",
        title: "And how high is it?",
        lines: [
          "The same sum works upwards, with heights above the floor. The robot's body has 1 kg, and its middle is 8 cm up. The battery has 1 kg too. Move it up and down:",
        ],
        sliders: { up: "Height of the battery" },
        sum: [["Body", "1 kg × 8 cm = 8 kg·cm"], ["Battery", "1 kg × {up} cm = {up} kg·cm"], ["Together", "{sum} kg·cm ÷ 2 kg = {mid} cm"]],
        after: ["The round sign is the centre of mass. The battery is half of all the mass, so when it goes up 2 cm, the sign goes up 1 cm. There need not be any part at that place."],
        remember: "mass × height of each part, add up, then divide by all the mass.",
        aside: ["And with hundreds of parts?", "Then a CAD program does the sum, by the same rule. But each part has to be given its right mass. Weigh the battery and the motors on a scale and enter that, because they are the heaviest."],
      },
      {
        name: "The string",
        title: "Does it come back, or fall?",
        lines: [
          "Think of a string that hangs from the centre of mass, with a nut at its end. It always hangs straight down, because the weight pulls straight down too.",
          "Now tilt the robot over its front wheels by hand. Then [let:let go]. Try it again at another angle.",
        ],
        sliders: { tilt: "Tilt" },
        after: [
          "While the nut is behind the front wheels, the robot comes back. Past them, it falls over. Here, with the battery half way up, that is between 30° and 35°.",
          "Upright on a level floor, the nut is between the front and the rear wheels. So it stands.",
        ],
        remember: "a robot stands as long as the string ends between its wheels.",
      },
      {
        name: "Why it comes back",
        title: "What brings it back?",
        lines: [
          `Its own weight. The front wheel is <a href="${TORQUE}?en#learn-0">like a hinge</a>, the yellow dot, and the 20 N (about 2 kg) turn it round that. The further the arrow is from the dot, along the floor, the harder:`,
        ],
        formula: "20 N × {aside} cm = {turn} N·cm, {way}",
        sliders: { tilt: "Tilt" },
        after: [
          "The more you tilt it, the shorter that is, so the less torque brings it back. At 32° it is 0: the centre of mass is right above the wheel, like a pencil on its tip. The slightest touch makes it fall.",
          "Tilt it further, and the arrow is on the other side of the dot. Now it grows again, but it throws the robot over.",
        ],
        remember: "the same weight brings the robot back or throws it over. It depends on which side of the wheel it is.",
      },
      {
        name: "Two numbers",
        title: "At how many degrees does it fall?",
        lines: [
          "Two measures are enough: <b>how far</b> the centre of mass is from the front wheel, and <b>how high</b>.",
          "On the left, a line from the wheel to the centre of mass. It leans away from straight up. On the right, the robot is tilted by as much: the line is upright, the robot on the edge.",
        ],
        sliders: { far: "How far", high: "How high" },
        formula: "atan({far} ÷ {high}) = {angle}°",
        after: [`atan makes a ratio into an angle, as in <a href="${ANGLE}?en#learn-8">an earlier lesson</a>. On a calculator it is called tan⁻¹. Farther makes it larger, higher smaller.`],
        remember: "far from the wheels and low down, a robot can be tilted more.",
        aside: ["How do I write that in code?", "atan2(far, high), then from radians to degrees. The angle is counted from straight up here, not from the floor, so “far” comes first."],
      },
      {
        name: "Heavier?",
        title: "Does twice the weight stand more firmly?",
        lines: ["The same robot, the same size, but each part is twice as heavy: 4 kg instead of 2. In both the centre of mass is in the same place. One end of the board is lifted again."],
        ask: "When does the one of 4 kg fall?",
        options: ["Later, it is heavy", "Earlier", "At the same angle"],
        right: 2,
        replies: [
          "No, at the very same angle, 32°. Twice the weight holds it back twice as hard, but past the edge it also throws it over twice as hard. Where the edge is, comes from the two measures alone.",
          "No, at the very same angle, 32°. The centre of mass is in the same place, so the string passes the wheel at the same moment.",
          "Right, both at 32°. There were no kg in the last sum, only two measures. Twice the weight holds back twice as hard, and past the edge it throws over twice as hard.",
        ],
        remember: "when something falls on a slope comes not from how much mass it has, but from where the mass is.",
        aside: ["But a heavy thing is harder to push over?", "Yes, against a push it helps to be heavy. The push has to fight the torque of the weight, and that is twice as large. But on a slope nobody pushes. There the weight fights only itself."],
      },
      {
        name: "Place the battery",
        title: "Now you place the battery",
        lines: [
          "The battery sits badly, high up and in front. The centre of mass is half way between it and the body. The wheels are 10 cm from the middle. Find a place where both angles are at least 40°.",
        ],
        sliders: { along: "From the middle", up: "How high" },
        sum: [["Centre", "{mean} cm to the front, {mid} cm up"], ["Forwards", "atan({toFront} ÷ {mid}) = {ahead}°"], ["Backwards", "atan({toBack} ÷ {mid}) = {back}°"]],
        after: ["Further to the front, the angle forwards gets smaller. Lower down, both get larger."],
        remember: "heavy things go low down, and midway between the wheels.",
        aside: ["Do all robots have the battery at the bottom?", "Most do, because it usually is one of the heaviest parts, and it does not have to “see” anything. A camera and a lidar have to be high up, but they are light."],
      },
      {
        name: "From above",
        title: "Three wheels or four?",
        lines: [
          "From above, stretch a rubber band round the wheels. While the round sign, and so the nut below it, is inside the band, the robot stands.",
          "[four:With four wheels] the nearest edge is at the side, 9 cm away. [three:With three wheels] the two front edges run slantwise, and one edge is much nearer now.",
        ],
        sliders: { shift: "Back and front" },
        formula: "nearest edge: {near} cm",
        after: ["It falls most easily over the nearest edge, so use that for the angle. With three wheels, put heavy things near the two."],
        remember: "an edge is a line from wheel to wheel. Reckon with the nearest one.",
        aside: ["Then why does anybody build three wheels?", "To find the 4.1 cm, draw the wheels and the centre of mass from above, true to scale. Measure from it to the edge, at 90° to the edge.", "And three are built because three wheels always touch the floor, even where it is uneven. With four, one of them may hang in the air if there is no spring."],
      },
      {
        name: "Reaching out",
        title: "Reaching out changes it all",
        lines: [
          "A robot of 4 kg, its centre of mass right in the middle, its front wheels 10 cm ahead of that. Now it reaches out and holds a box. The box is part of it now, so it counts in the average. (The arm is taken to be light.)",
        ],
        sliders: { load: "Box", reach: "From the middle" },
        formula: "(4 × 0 + {load} × {reach}) ÷ {whole} = {out} cm",
        after: ["That is how far ahead of the middle the centre of mass is. Past 10 cm the robot falls over on a level floor. A box of 2 kg does that from 30 cm on: 2 × 30 ÷ 6 = 10. A heavy part behind the middle counts with a minus and pulls it back. So robots have their battery at the back."],
        remember: "count what the robot holds too, with its arm stretched out.",
      },
      {
        name: "Braking",
        title: "Braking can throw it over too",
        lines: [
          "When a bus brakes, its hanging straps swing forwards. So does the string of a robot: the floor pushes the wheels back, but the mass above goes on.",
          "The larger that push is compared with the weight, 20 N, the further it swings. Once the nut is past the front wheels, the robot falls over.",
        ],
        sliders: { brake: "Brake", up: "Battery" },
        sum: [["String swings", "atan({brake} ÷ 20) = {swing}°"], ["Robot can bear", "atan(10 ÷ {mid}) = {ahead}°"]],
        after: ["It stands while the first is less than the second. So lower the battery, or brake gently."],
        remember: "braking acts like a slope that goes down.",
        aside: ["Why does it swing by just that angle?", "The nut has to slow down too, and only the string can pull it back. For that the string has to be slanted. The harder the braking, the more slanted it is. How many N it takes to stop in a given time comes in the lesson “Motion and F = m·a”."],
      },
      {
        name: "How much to spare",
        title: "Leave twice the degrees",
        lines: [
          "The robot goes down a slope of 10° and brakes gently, with 2.8 N, so its string swings by 8° more. Added up, about 18°. How many times as much can it bear?",
          "Your task: place the battery so that it is 2 times or more.",
        ],
        sliders: { along: "Battery from middle", up: "How high" },
        formula: "{ahead}° ÷ 18° = {times} times",
        after: [
          "Why 2 times? It is a rule of thumb. The sum leaves out soft tyres, an arm that swings, a bump, somebody's push, and all of them throw the robot over earlier. With its arm out, work out the centre of mass anew.",
        ],
        remember: "reckon for the worst: arm out, on a slope, braking. Then leave twice the degrees.",
      },
    ],
    practice: [
      {
        name: "A tall robot",
        ask: "A tall robot, its battery at the very top. Whenever it stops, it falls over forwards. What helps most?",
        how: "Think of where the centre of mass is, and where it should be.",
        options: ["Move the battery to the very bottom", "Fit a heavy plate on top", "Fit stronger motors"],
        right: 0,
        replies: [
          "Right. The centre of mass comes down. When it brakes the string swings as far as before, but with the centre of mass at 10 cm the robot can bear 45°, not 24°.",
          "No. Being heavy does not help, and a weight on top lifts the centre of mass even higher. It will fall more easily.",
          "No. The motors could stop it even harder, and then it falls over more easily. The trouble is that the centre of mass is high.",
        ],
      },
      {
        name: "How high",
        ask: "The body of a robot has 3 kg, and its middle is 6 cm up. The battery has 1 kg and is 30 cm up. How many cm up is the centre of mass?",
        how: "Take kg × cm of each, add up, then divide by all the kg.",
        unit: "cm",
        replies: {
          right: "Right. 3 × 6 = 18, 1 × 30 = 30, together 48. And 48 ÷ 4 = 12 cm. The battery is far up, but the body is three times as heavy, so the point is lower down.",
          plain: "No, 18 is the plain average of 6 and 30. But the body is three times as heavy, so its 6 cm count three times.",
          whole: "No, 48 is the sum. Now divide by all of the 4 kg.",
          wrong: "No. Add up 3 × 6 and 1 × 30, then divide by 4.",
          empty: "Write a number.",
        },
      },
      {
        name: "Which slope",
        ask: "This robot's centre of mass is 12 cm up, and 9 cm behind its front wheels. At how many degrees of tilt forwards does it fall over?",
        how: "On a calculator: 9 ÷ 12, then tan⁻¹. tan⁻¹ is mostly Shift and then tan. It has to be set to degrees: then tan 45 gives 1.",
        unit: "°",
        replies: {
          right: "Right. 9 ÷ 12 = 0.75, and atan(0.75) is about 37°. For a slope of 10° that is plenty.",
          turned: "No, you divided the other way round. How far comes first, then how high: 9 ÷ 12.",
          ratio: "No, 0.75 is the ratio. Now take tan⁻¹ of it.",
          radians: "That is in radians. Set the calculator to degrees, with the button that says DEG.",
          wrong: "No. 9 ÷ 12 = 0.75, then tan⁻¹.",
          empty: "Write a number.",
        },
      },
      {
        name: "Three wheels",
        ask: "A robot with three wheels, a single one in front. Its arm can reach out to any side. Where does a box throw it over most easily?",
        how: "Think of the band round the wheels. Which edge is nearest?",
        options: ["Straight ahead", "Slantwise, front right or front left", "Straight back"],
        right: 1,
        replies: [
          "No. Straight ahead the wheel is 10 cm away. The slanted edge is only 4.1 cm away.",
          "Right. There is no wheel there, and the slanted edge is only 4.1 cm away. Straight ahead or back it is 10 cm.",
          "No. The rear edge is 10 cm away. The slanted edge is only 4.1 cm away.",
        ],
      },
    ],
    build: [
      {
        name: "What you need",
        title: "Find a centre of mass yourself",
        lines: [
          "One can find the centre of mass without a sum too, of any crooked thing. Hang it up, and its own weight turns it, until its centre of mass is right below the pin and nothing turns it any more.",
          "The cardboard has to be stiff, like the lid of a shoe box. Thin paper bends.",
        ],
        warning: "Pins and scissors can hurt you. Let the point of the pin face nobody.",
      },
      {
        name: "Hang it twice",
        title: "Two lines, one point",
        lines: ["Cut a crooked robot out of the cardboard. Make two holes near its edge, far apart, wide enough to swing easily. Tie the nut to one end of the thread, and a loop at the other."],
        ticks: [
          "Put the pin through the first hole, and stick it sideways into the box at the edge of the table, so that the cardboard hangs free. Hang the loop of the thread on the pin.",
          "When nothing swings any more, make a dot under the thread, at the edge of the cardboard. Take it down, and draw a line from the hole to that dot.",
          "Hang it up by the second hole in the same way, and draw a line again.",
          "Lay the cardboard on a fingertip, right where the lines cross. It stays level!",
        ],
        after: ["While it hangs, the centre of mass is somewhere on the line of the thread. Only one point is on both lines."],
      },
      {
        name: "Say it first",
        title: "And with a coin on its head?",
        lines: ["Now you will tape a coin to the head of the robot. Answer first, and try it on the next screen."],
        ask: "Which way does the centre of mass go?",
        options: ["Towards the coin", "Away from the coin", "It stays"],
        right: 0,
        replies: [
          "Right! There is more mass at the head now, so the average moves that way. Just as the centre of mass of the robot goes up when you lift its battery.",
          "No, towards the coin. In the average the place of the head counts for more now.",
          "No, it goes towards the coin. The coin is small, but the cardboard is light too.",
        ],
      },
      {
        name: "The coin",
        title: "Now try it",
        lines: ["You will measure how far the new point is from the old one."],
        ticks: ["Tape the coin to the head. Put your finger under the old point: it does not stay level any more.", "Hang it up by both holes again, and draw two new lines.", "Measure from the old point to the new one."],
        ask: "How many mm did it move?",
        unit: "mm",
        replies: {
          right: "You have measured it! With 15 g of cardboard and a coin of 5 g it is a quarter of the way to the coin, for the coin is a quarter of the mass. The same happens when you fit a camera, an arm or a battery to a robot.",
          none: "Almost nothing? The coin may be very close to the old point, or the cardboard is heavy. Add another coin, further away.",
          much: "It should not be that much. Did you draw the line before it stopped swinging? It also goes wrong when the cardboard rubs on the pin. Try again.",
          empty: "Write a number.",
        },
        sources: [
          `A thing stands as long as the arrow of its weight falls between its wheels: <a href="${STABLE}">OpenStax College Physics</a>. The average by mass: <a href="${AVERAGE}">OpenStax University Physics</a>.`,
          `Slope, braking and twice as much to spare: <a href="${WIKI}">the wiki's page</a>, with a calculator. Our formula agrees with its example, 17.7°.`,
          "The masses and sizes of the robots in this lesson are assumed, and all other numbers are computed from them. None is measured.",
          "On the cardboard in the picture the point moves a quarter of the way towards the coin: computed for 15 g of cardboard and a coin of 5 g. Yours will differ.",
        ],
      },
    ],
  },
};
