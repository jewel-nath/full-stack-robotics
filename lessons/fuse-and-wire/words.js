// Every word of this lesson, in both languages. The two say the same: whoever changes one changes the other.
//
//   [soft:first through a resistor]   a word that can be pressed: it changes the picture
//   {gone}                            a number that the picture gives back
//
// `right` names the reply that is right. `aside` is folded: a question that some will ask, and its answer.

const POWER = "../power-and-heat/";
const BATTERY = "../battery/";
const SCALE = "../diode-and-led/";
const GATE = "../mosfet/";
const SPIKE = "../flyback-diode/";
const FILLS = "../capacitor/";
const SUMS = "https://robotics-wiki.jewelnath.dev/wiki/concepts/wire-voltage-drop-and-fuse.html";
const FUSES = "https://robotics-wiki.jewelnath.dev/wiki/components/power/fuse.html";
const STOPS = "https://robotics-wiki.jewelnath.dev/wiki/guides/size-the-power-and-the-emergency-stop.html";
const ATOF = "https://atta.szlcsc.com/upload/public/pdf/source/20241111/91E04417F12BBD778DD48F2D605DED7D.pdf";
const GUIDE = "https://info.littelfuse.com/hubfs/Fuseology%20Design%20Guide.pdf";
const SLOW = "https://sy-dep-epc-lpc.web.cern.ch/components/datasheets/epc-lpc%20(converters)/0218080MXP_Fuse_(Littelfuse).pdf";
const PTC = "https://www.farnell.com/datasheets/2363989.pdf";
const NORM = "https://www.jmf.or.jp/jmf/wp-content/uploads/2024/04/IEC-60204-1_2016.pdf";
const HELU = "https://assets-cdn.helukabel.com/suppliers/Helukabel/documents/db/HELUKABEL_M11023478_EN_GB.pdf";
const GIVES = "https://tlc-direct.co.uk/Book/3.7.3.htm";
const SILICONE = "https://letronic.de/en/produkte/datenblatt/1751/silicone-ul-3604-2000c-awg-10-21";
const CLAW = "https://www.superdroidrobots.com/docs/roboclaw_user_manual.pdf";
const CAT = "https://img-en.fs.com//file/datasheet/1-cat5e-utp-pvc-cmp-bulk-cable.pdf";
const CCA = "https://www.dahuasecurity.com/la/products/All-Products/Accessories/Cabling/Cables/Network-Cable/PFM922I-5EUN-C-100";
const RESISTOR = "https://cdn.sparkfun.com/assets/a/9/3/0/e/yageo-cfr_datasheet.pdf";

export const WORDS = {
  bn: {
    title: "Fuse, তার আর protection",
    names: {
      fuse: "fuse", battery: "battery", edge: "ধারালো কিনারা", arm: "arm", wheel: "চাকার motor", steep: "যত উঁচু তত volt, ঢাল 8 গুণ খাড়া করে আঁকা", bears_a: "কত A সয়", heads: ["খোলা", "নল", "চার"], free: "খোলা বাতাসে একা", closed: "নলের ভেতর", bundle: "চার জোড়া একসাথে", at_most: "বড়জোর 70 °C",
      seconds: "সময়, s", degrees: "তার, °C", gives: "160 °C: খোসা আর টেকে না", this_cable: "1 m cable, 0.5 mm²", first_126: "শুরুতে 126 A", now_108: "108 A", slowed: "ধীরে দেখানো: {n} s", ended: "0.002 s-এই শেষ",
      through: "5 A fuse-এর ভেতর দিয়ে current", until: "কতক্ষণে গলে, s", whole: ["কাটে", "না"], its_number: "লেখা আছে: 5 A", times: { always: "কাটে না", hours: "{n} h", minutes: "{n} min", seconds: "{n} s" },
      flows: "যত current যায়", fuse_quarters: "fuse, কাটা দাগ: সংখ্যার ¾", wire_bears: "{n} mm² তার যত সয়", here_burns: ["এখানে তারই", "আগে পোড়ে"],
      cm: "battery থেকে cm", cuts: "fuse কেটে দিল", still_whole: "fuse দিয়ে কিছুই যায় না!",
      facts: { blade: ["Blade fuse", "32 V DC, 1000 A পর্যন্ত কাটে", "robot-এ সবচেয়ে চেনা"], glass: ["কাচের নল, slow", "250 V, কিন্তু AC", "10 গুণ current-এ: 0.02 থেকে 0.3 s"], ptc: ["PTC, নিজেই ফেরে", "এটা: বড়জোর 60 V, 40 A", "0.1 A সয়, 0.2 A-তে আটকায়"], breaker: ["Circuit breaker", "নিজে নিজে খোলে এমন switch", "DC-র volt লেখা আছে কি না দেখো"] },
      their_volts: "capacitor-এর volt", full_now: "0.5 s-এ ভরা", capacitors: ["motor-এর", "capacitor"], main_switch: "main switch", at_first: "শুরুতে {n} A", calm: "0 A, spark নেই", fills: "ভরছে", over_now: "ভরা, 0 A",
      main_fuse: "main fuse", guard: "guard", stop: "stop", brain: "Brain", motors: "Motor", far_away: "40 cm তার",
      tells: { fuse: ["পরের সবকিছুকে বাঁচায়,", "battery-র + থেকে কয়েক cm দূরে"], guard: ["উল্টো battery", "এর পরে আর যায় না"], switch: ["আগে resistor দিয়ে,", "তারপর switch"], branch: ["প্রতিটা চিকন তারের শুরুতে", "তার নিজের fuse"], stop: ["motor-এর supply কাটে,", "brain জেগে থাকে"], spikes: ["driver-এর diode-গুলো", "motor-এর spike ধরে"] },
      yesterday: "গতকাল", today: "আজ", and_now: "এবার?", ten_metres: "10 m-এর Ω, 24 AWG", copper: "copper", coated: "aluminium, ওপরে শুধু copper",
      five_metres: "5 m", far_end: "দূরের মাথা", core_one: "orange", core_two: "সাদা-orange", whole_one: "ভালো", blown: "কাটা", broken_strip: "পাতটা ছেঁড়া",
    },
    kit: { cell: ["একটা AA cell", "holder সহ"], cable: ["Cable, 5 m", "দুটো চিকন তার"], parts: ["22 Ω, তিনটা", "আর একটা 330 Ω"], can: ["1000 µF", "10 V বা বেশি"], fuse: ["গাড়ির fuse", "যেকোনো A-র"], meter: ["Multimeter", "volt মাপে"], board: ["Breadboard", "সব জোড়া লাগে এখানে"] },
    learn: [
      {
        name: "দুই তার ছুঁয়ে গেল",
        title: "দুই তার ছুঁয়ে গেল। Fuse কাকে বাঁচায়?",
        lines: [
          "তারের গায়ে থাকে plastic-এর খোসা। এই arm-এর cable একটা ধারালো কিনারার পাশ দিয়ে যায়, আর একদিন খোসাটা কেটে গেল। + এর তার ছুঁয়ে ফেলল − এর তারকে। এটাই <b>short circuit</b>: ফেরার এমন পথ, যার মাঝে কোনো motor নেই।",
          "Battery-র কাছে বসে আছে একটা <b>fuse</b>। একটু পরে তুমি fuse আর তার বাছতে পারবে, আর robot-এর সব fuse আর switch ঠিক ক্রমে সাজাতে পারবে।",
        ],
        ask: "Fuse এখানে কাকে বাঁচায়?",
        options: ["Motor-কে", "Brain-কে", "তারকে"],
        right: 2,
        replies: [
          "না, তারকে। Current ফিরে যায় যেখানে দুই তার ছুঁয়েছে, motor-এর আগেই। কিন্তু সে তারকে গরম করে, আর তা থেকে আগুন লাগতে পারে। Fuse তার আগেই কেটে দেয়।",
          "না, তারকে। Current ফিরে যায় যেখানে দুই তার ছুঁয়েছে, কোনো chip পর্যন্ত যায় না। আর fuse গলার আগেই chip মরে যায়। কিন্তু গরম তার থেকে আগুন লাগতে পারে। Fuse তার আগেই কেটে দেয়।",
          "ঠিক। Current ফিরে যায় যেখানে দুই তার ছুঁয়েছে, motor-এর আগেই। কিন্তু সে তারকে গরম করে, আর তা থেকে আগুন লাগতে পারে। Fuse তার আগেই কেটে দেয়।",
        ],
        remember: "fuse বাঁচায় তারকে। Motor-কে নয়, brain-কেও নয়।",
      },
      {
        name: "তার volt খায়",
        title: "তার নিজেও একটা ছোট resistor",
        lines: [
          "Arm টানে 3.5 A। Copper-ও একটু বাধা দেয়, তাই যাওয়ার পথে কিছু volt হারায়, আর ফেরার পথে ঠিক ততটাই।",
          "লম্বা হলে Ω বেশি, মোটা হলে কম। কতটা মোটা, সেটা বলা হয় <b>mm²</b>-এ: তার কাটলে copper-এর যে area দেখা যায়। 1 mm² মোটা 1 m copper-এ থাকে 0.0172 Ω। × 2, কারণ যাওয়া-আসা মিলে 1 m cable মানে 2 m copper:",
        ],
        sliders: { long: "Cable, এক দিকে", size: "Copper" },
        sum: [["0.0172 × 2 × {long} m ÷ {size} mm²", "= {ohm} Ω"], ["3.5 A × {ohm} Ω", "= {gone} V হারায়"]],

        remember: "হারানো volt = current × 0.0172 × 2 × দৈর্ঘ্য ÷ mm²।",
        aside: ["0.24 V কি অনেক?", `12.6 V-এর মাত্র 2%। অনেকে ধরে বড়জোর 3%, এটা একটা চলতি নিয়ম। কিন্তু ছোট computer-এর 5 V থেকে 0.24 V গেলে সেটা 5%, আর তা বেশি হয়ে যেতে পারে। যা হারায়, তা তারের ভেতরেই <a href="${POWER}?bn">heat</a> হয়: 0.24 V × 3.5 A = 0.84 W।`],
      },
      {
        name: "তার কত সয়",
        title: "একটা তার কত ampere সয়?",
        lines: [
          "Current তারকে গরম করতে থাকে, যতক্ষণ না সে যত heat পায় ততটাই ছেড়ে দেয়। সাধারণ খোসা PVC-র, আর সে সব সময়ের জন্য সয় 70 °C। Table বলে, 40 °C বাতাসে কত A-তে তার সেখানে পৌঁছায়।",
          "[free:খোলা বাতাসে একা] সে ভালো ঠান্ডা হয়। [closed:নলের ভেতর] বা robot-এর শরীরের ভেতর কম সয়। [bundle:এক নলে চার জোড়া] থাকলে একে অন্যকে গরম করে, প্রতিটা সয় মাত্র অর্ধেক। তখন আরো মোটা তার নাও, বা আলাদা করে রাখো।",
          "<b>AWG</b> হলো আমেরিকার মাপ: সংখ্যা যত ছোট, তার তত মোটা। সংখ্যা তিন কমলে, যেমন 20-র বদলে 17, copper দ্বিগুণ।",
        ],
        remember: "তার যত মোটা আর যত খোলা, তত বেশি A সয়। একসাথে বাঁধলে কম।",
        aside: ["খোসা silicone-এর হলে?", `Silicone 200 °C সয় আর নরম থাকে, তাই cable যেখানে বাঁকে সেখানে ভালো। কিন্তু মাথার plug আর পাশের তার তো বেশি সয় না। তাই আমরা PVC ধরেই হিসাব করি, <a href="${SUMS}">Robotics Wiki</a>-র মতো।`, "আর table-এর AWG শুধু সবচেয়ে কাছেরটা। 14 AWG-তে আছে 2.08 mm², 2.5-এর কম, তাই সে সয়ও একটু কম।"],
      },
      {
        name: "Short",
        title: "+ আর − ছুঁয়ে গেলে কত ampere?",
        lines: [`Pack-টা <a href="${BATTERY}?bn#learn-6">আগের lesson-এর</a> 3S2P, পুরো ভরা: 12.6 V, ভেতরে 0.03 Ω। Arm পর্যন্ত cable 1 m লম্বা, 0.5 mm² মোটা। এবার তার শেষ মাথায় দুই তার ছুঁয়ে গেল। এক মুহূর্তের জন্য তাদের খোসা 70 নয়, 160 °C পর্যন্ত সয়।`],
        ask: "কত ampere যাবে?",
        options: ["আগের মতোই 3.5 A", "35 A-র মতো", "100 A-র বেশি"],
        right: 2,
        replies: [
          "না, অনেক বেশি: arm এখন আর পথে নেই। আছে শুধু যাওয়া-আসার তারের 0.07 Ω আর pack-এর 0.03, মোট 0.1 Ω। 12.6 V ÷ 0.1 Ω = 126 A। আধা second-এ 160 °C, খোসা আর টেকে না, এক second-এ প্রায় 290 °C।",
          "না, আরো বেশি। পথে আছে শুধু যাওয়া-আসার তারের 0.07 Ω আর pack-এর 0.03, মোট 0.1 Ω। 12.6 V ÷ 0.1 Ω = 126 A। আধা second-এ 160 °C, খোসা আর টেকে না, এক second-এ প্রায় 290 °C।",
          "ঠিক। পথে আছে শুধু যাওয়া-আসার তারের 0.07 Ω আর pack-এর 0.03, মোট 0.1 Ω। 12.6 V ÷ 0.1 Ω = 126 A। আধা second-এ 160 °C, খোসা আর টেকে না, এক second-এ প্রায় 290 °C।",
        ],
        warning: "এটা হিসাব করা, শুধু বোঝার জন্য। কখনো করে দেখো না, কোনো battery দিয়েই না।",
        remember: "short-এ current-কে আটকায় শুধু তার আর battery-র Ω, আর সেটা খুব কম।",
        aside: ["BMS কি কেটে দেয় না?", "হয়তো দেয়, আর এর আগেই। কিন্তু সেও একটা board, আর board নষ্ট হতে পারে। তাই শুধু তার ওপর ভরসা করা যায় না।"],
      },
      {
        name: "একটা চিকন জায়গা",
        title: "ইচ্ছে করে রাখা একটা চিকন জায়গা",
        lines: [
          "Fuse-এর ভেতরে একটা ধাতুর পাত, পুরো current যায় তার ভেতর দিয়ে। এক জায়গায় সেটা তারের চেয়ে অনেক চিকন: সেখানে Ω বেশি, তাই heat বেশি, আর গরম হওয়ার ধাতু কম। তাই সবার আগে সেখানেই গলে। তখন মাঝে ফাঁক, আর কিছুই চলে না।",
          "সেই একই short, কিন্তু battery-র কাছে [fused:একটা 5 A fuse]। 0.002 s-এই সব শেষ, আর তার 1 °C-ও গরম হয়নি।",
          "[bare:Fuse ছাড়া] আরেকবার দেখো: আধা second-এ 160 °C।",
          "গলা fuse আর কাজে লাগে না। আগে দোষটা খোঁজো, তারপর একই সংখ্যার নতুন একটা বসাও।",
        ],
        remember: "পুরো পথে fuse-ই সবচেয়ে চিকন জায়গা। তার গরম হওয়ার আগেই সে গলে।",
        aside: ["0.002 s আর 290 °C কোথা থেকে এল?", `<a href="${POWER}?bn#learn-7">Current দ্বিগুণ হলে heat চার গুণ</a>। তাই maker বলে দেয়, current × current × second কত হলে পাতটা গলে: এখানে 26। Fuse নিজেও 0.018 Ω যোগ করে, তাই 126 নয়, যায় 108 A, আর 26 ÷ (108 × 108) = 0.002 s।`, "Fuse ছাড়া: current × current × Ω মানে 126 × 126 × 0.07, প্রায় 1100 W। এক watt মানে প্রতি second-এ এক joule, তাই এক second-এ 1100 J। এতটুকু copper 1 °C গরম হয় 3.45 J-এ: তাতে হয় 320 °C। কিন্তু গরম copper-এর Ω বেশি, current কমে যায়, আর বাড়ে প্রায় 265, 25 °C থেকে। এর মধ্যে যেটুকু বাইরে বেরোয়, সেটা ধরিনি।"],
      },
      {
        name: "সংখ্যাটা দেয়াল নয়",
        title: "6 A-তে কি 5 A-র fuse গলে?",
        lines: ["Fuse-এর গায়ে লেখা 5। তার ভেতর দিয়ে আরো বেশি পাঠাও:"],
        sliders: { hit: "Current" },
        formula: "লেখা সংখ্যার {times} গুণ: {opens}",
        after: [
          "তাহলে 6 A-তে গলে ঠিকই, তবে কয়েক minute পরে। লেখা সংখ্যার 10% ওপর পর্যন্ত সে 100 ঘণ্টা বা তারও বেশি টেকে। দ্বিগুণ হলে গলে প্রায় 0.4 s-এ, খুব দেরি হলেও 5 s-এর মধ্যে, দশ গুণে প্রায় 0.01 s-এ: পাতটাকে তো আগে গরম হতে হয়। সব blade fuse-এ গুণগুলো প্রায় একই।",
          `তাই motor চালু হতে এক ঝলক বেশি টানলেও চলে। কিন্তু fuse গলার অনেক আগেই chip মরে যায়।`,
        ],
        remember: "লেখা সংখ্যার যত ওপরে, তত তাড়াতাড়ি গলে। Fuse ধীর: সে তার বাঁচায়, chip নয়।",
        aside: ["রেখাটা কীভাবে পড়ব, আর সে কতটা নিখুঁত?", `দুই scale-এ <a href="${SCALE}?bn#learn-8">সমান distance মানে সমান গুণ</a>।`, "রেখাটা একটা সাধারণ fuse-এর। Maker কথা দেয় শুধু একটা সীমা: 1.35 গুণে 0.75 s থেকে 10 minute, দ্বিগুণে 0.15 থেকে 5 s, ছয় গুণে বড়জোর 0.1 s। শেষের ফোঁটা-ফোঁটা অংশ আমাদের হিসাব।"],
      },
      {
        name: "বেছে নাও",
        title: "আগে current, তারপর fuse, তারপর তার",
        lines: [
          "1. কয়েক second-এর বেশি সময় ধরে কত current যায়?<br>2. Fuse: robot-এর ভেতরে গরম আর ঢিলা জোড়া তার আয়ু কমায়, তাই maker বলে লেখা সংখ্যার ¾-এর বেশি নয়। পাওয়া যায় 1, 2, 3, 5, 7.5, 10, 15, 20, 25, 30, 40 A।<br>3. তার সয় অন্তত fuse-এর সংখ্যাটা, এখানে নলের ভেতর।",
        ],
        sliders: { takes: "সে টানে" },
        sum: [["{takes} A ÷ 0.75 = {need}, পরের বড়টা:", "{next} A"], ["{next} A সয়, সবচেয়ে চিকন:", "{thick} mm²"]],
        after: ["Fuse গলল, আর কেউ বসাল [huge:40 A-র একটা]। তারপর দুই তার আলতো ছুঁলে যায় হয়তো 30 A: 0.5 mm² তার 6 s-এ 160 °C, আর এই fuse আস্ত। ফিরে যাও [right:ঠিকটায়]।"],
        remember: "current ≤ fuse-এর ¾, fuse ≤ তার যত সয়। বড় fuse কোনো মেরামত নয়।",
      },
      {
        name: "কোথায় বসে",
        title: "Fuse কোথায় বসবে?",
        lines: [
          "Arm পর্যন্ত cable 1 m লম্বা। Battery থেকে 30 cm দূরে তার খোসা কেটে গেছে। Fuse-টা তার ধরে সরাও, যতক্ষণ না সে short-টা কাটে। দেখো [far:70 cm] আর [near:5 cm]:",
        ],
        sliders: { spot: "Battery থেকে fuse" },
        after: [
          "লাল অংশটা কোনো fuse বাঁচায় না: {spot} cm তার। Short সেখানে হলে current fuse পর্যন্ত আসার আগেই ফিরে যায়।",
          "কোথাও কি আরো চিকন তার আলাদা হয়ে গেছে? তার শুরুতেই লাগবে নিজের একটা ছোট fuse।",
        ],
        remember: "fuse বসে battery-র + এর একদম কাছে, কয়েক cm-এর মধ্যে। তার আগের অংশকে কেউ বাঁচায় না।",
        aside: ["+ এ কেন, − এ নয়?", "অনেক robot-এ ধাতুর frame − এর সাথে জোড়া। + এর কোনো তার frame ছুঁলে current ফিরে যায় frame দিয়ে, − এর তারের fuse-এ না এসেই। + এ বসালে সবটাই fuse-এর ভেতর দিয়ে যায়।"],
      },
      {
        name: "কোন ধরনের",
        title: "কোন ধরনের fuse?",
        lines: [
          "[blade:Blade fuse]: গাড়ি থেকে আসা, সস্তা, বদলানো সহজ।<br>[glass:কাচের নল]: fast আর slow, দুই রকম। Slow-টা চালু হওয়ার জোর টান বেশিক্ষণ সয়।<br>[ptc:PTC]: গরম হলে তার Ω এত বাড়ে যে প্রায় কিছুই যায় না। Power বন্ধ করে ঠান্ডা হতে দাও, আবার কাজ করে। ছোট current-এর জন্য।<br>[breaker:Circuit breaker]: একটা switch, যে নিজে নিজে off হয়। পরে হাতে আবার on করো।",
          "পাত গলে গেলে সব volt দাঁড়ায় ওই ফাঁকের ওপর। Volt বেশি হলে current বাতাসের ভেতর দিয়েই লাফায়: <b>arc</b>। তাই fuse-এর volt-এরও সীমা আছে, battery-র জন্য সেটা volt DC-তে। Blade fuse-এর সীমা 32 V: pack-এর volt তার বেশি হলে অন্য ধরনের fuse লাগে। আর সবচেয়ে বড় যে short সে থামাতে পারে, সেটা তার <b>breaking capacity</b>, এখানে 1000 A। আমাদেরটা ছিল 126।",
        ],
        remember: "battery-র জন্য তিনটা সংখ্যা পড়ো: A, V DC, আর breaking capacity।",
        aside: ["AC না DC?", `দেয়ালে থাকে AC: second-এ 100 বার সে এক মুহূর্তের জন্য 0, আর তখন arc নিভে যায়। Battery দেয় DC, সে কখনো 0 হয় না, তাই তার arc থামানো কঠিন। যে fuse-এ শুধু “250 V AC” লেখা, সে battery-র জন্য কোনো কথা দেয় না। 32 V-এর বেশি pack-এর জন্য অন্য fuse আছে, যেমন 58 V পর্যন্ত: <a href="${FUSES}">Robotics Wiki</a>।`],
      },
      {
        name: "সেই চটাস",
        title: "Switch দিলে চটাস করে কেন?",
        lines: [
          `Motor-এর electronics-এ বড় বড় capacitor থাকে, এখানে 1000 µF। <a href="${FILLS}?bn#learn-5">খালি capacitor শুরুতে একটা তারের মতো</a>। তাই switch দেওয়া মানে এক মুহূর্তের short।`,
          "[hard:Switch সোজা on করো]: আগের মতোই তার আর pack-এ 0.1 Ω, তাই 126 A, 0.001 s-এরও কম সময়। Spark-টা switch-এর ধাতু খেয়ে ফেলে, কখনো জোড়া লাগিয়েও দেয়। 5 A fuse আস্ত থাকে: এত অল্প সময়ে সে গলে না।",
          "[soft:আগে 100 Ω দিয়ে], main switch-এর পাশ দিয়ে, নিজের ছোট switch সহ: বড়জোর 0.126 A। 5 × 100 Ω × 0.001 F = 0.5 s পরে সব ভরা। তখন main switch on হয়, spark নেই, আর ছোটটা off। এর নাম <b>pre-charge</b>।",
        ],
        remember: "আগে resistor দিয়ে ভরো, 5 × R × C সময় ধরে। তারপর main switch on।",
        aside: ["তখন motor চললে কী হয়?", `তাহলে resistor দিয়ে সারাক্ষণ current যায়, তার ওপর volt পড়ে, আর capacitor কখনো পুরো ভরে না। তাই আগে main switch on, তারপর motor।`, "আর কোনো fuse-ই কি গলে না? আগের মতোই হিসাব হয় current × current × second। এখানে সেটা 0.8, আর আমাদের 5 A fuse গলে 26-এ। কিন্তু 1 A-র fuse গলে 0.4-এ, সে টিকত না।"],
      },
      {
        name: "পুরো robot",
        title: "সবকিছু, ঠিক ক্রমে",
        lines: [
          "Battery-র + থেকে শুরু করে একটার পর একটা চাপো:",
          `[fuse:Main fuse], সবার আগে।<br>উল্টো battery-র জন্য [guard:Guard]: <a href="${SCALE}?bn">একটা diode</a>, বা আরো ভালো <a href="${GATE}?bn#learn-10">একটা MOSFET</a>।<br>[switch:Main switch], সাথে তার pre-charge।<br>[branch:প্রতিটা শাখার নিজের fuse]।<br>[stop:Emergency stop]: সে কাটে motor-এর supply। Brain জেগে থাকতে পারে, তাহলে robot বলতে পারে কী হয়েছিল।<br>[spikes:Motor-এর কাছে]: <a href="${SPIKE}?bn">spike-এর জন্য diode</a>।`,
          "Arm-এর cable আবার কেটে গেল? এবার তার শাখার fuse গলে, তার ঠান্ডা থাকে, আর brain চলতে থাকে। − এ ফেরার তার ছবিতে নেই।",
        ],
        remember: "battery, fuse, guard, switch, শাখার fuse, stop, motor।",
        aside: ["Stop চাপলে কী হয়?", `Motor power পায় না, কিন্তু arm পড়ে যেতে পারে, চাকা গড়িয়ে যেতে পারে। আগেই ভেবে রাখো: <a href="${STOPS}">Robotics Wiki</a>।`, "আর চাকা গড়ালে motor নিজেই dynamo-র মতো current বানায়। Switch off বা fuse কাটা থাকলেও সেই current-এর battery-তে ফেরার পথ লাগে। তাই কোনো কোনো maker switch আর fuse-এর পাশ দিয়ে একটা diode চায়। Motor যে board চালায়, মানে driver, তার manual-এ সেটা লেখা থাকে।"],
      },
    ],
    practice: [
      {
        name: "হারানো volt",
        ask: "একটা চাকার motor টানে 8 A। তার cable এক দিকে 2 m, copper 1 mm²। তারে কত volt হারায়?",
        how: "1 mm² মোটা 1 m copper-এ 0.0172 Ω।",
        unit: "V",
        replies: {
          right: "ঠিক। 0.0172 × 2 × 2 ÷ 1 = 0.069 Ω, আর 8 A × 0.069 Ω = 0.55 V। 12.6 V থেকে থাকে 12.05 V।",
          one: "না, এটা শুধু এক দিকের। Current ফেরেও, তাই copper মোট 4 m।",
          ohms: "এটা Ω। এবার 8 A দিয়ে গুণ করো।",
          left: "এটা motor যা পায়। প্রশ্ন ছিল কতটা হারায়।",
          wrong: "না। আগে Ω: 0.0172 × 2 × 2 m ÷ 1 mm²। তারপর 8 A দিয়ে গুণ।",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "কোন fuse?",
        ask: "একটা motor টানে 6 A। তার 1 mm² তার আছে নলের ভেতর, সেখানে সে সয় 10.3 A। কোন fuse নেবে?",
        how: "পাওয়া যায় 1, 2, 3, 5, 7.5, 10, 15 আর 20 A।",
        unit: "A",
        replies: {
          right: "ঠিক। 6 ÷ 0.75 = 8, আর তার পরেরটা 10 A। তার সয় 10.3, তাই তারের কিছু হওয়ার আগে fuse গলে।",
          between: "এ পর্যন্ত ঠিক, 6 ÷ 0.75 = 8। কিন্তু 8 A-র fuse নেই। পরের বড়টা নাও।",
          large: "না, তার সয় মাত্র 10.3 A। এই fuse হলে আগে তারটাই পুড়বে।",
          tight: "প্রায়। 6 A হলো 7.5-এর 80%, আর maker বলে বড়জোর 75%। একদিন হয়তো এমনিই গলে যাবে। পরের বড়টাও এই তারে চলে।",
          small: "না, এটা কোনো দোষ ছাড়াই গলে যাবে। 6 A হতে হবে লেখা সংখ্যার বড়জোর ¾।",
          none: "এমন fuse নেই। 6 ÷ 0.75 = 8। তালিকা থেকে পরের বড়টা নাও।",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "দুবার গলল",
        ask: "একটা arm-এর 5 A fuse গতকাল গলেছে, নতুনটাও আজ গলল। ড্রয়ারে আছে একটা 15 A। কী করবে?",
        options: ["15 A-টা বসাব, ওটা টিকবে", "Battery খুলে দোষ খুঁজব, তারপর নতুন একটা 5 A", "একটু test করতে fuse-এর জায়গায় এক টুকরো তার দেব"],
        right: 1,
        replies: [
          "না। সে টিকবে ঠিকই, কিন্তু তার সয় মাত্র 5.3 A, তাই এখন তারটাই fuse। বড় fuse কোনো মেরামত নয়।",
          "ঠিক। দুবার গলা মানে কোথাও একটা দোষ আছে: খোসা কাটা, motor আটকে আছে, বা কেউ ভাবনার চেয়ে বেশি টানছে। Battery খুলে নিলে meter-এর beep দিয়ে short খুঁজে পাওয়া যায়।",
          "না, কখনো না। তখন short থামায় শুধু তার নিজে, পুড়ে গিয়ে।",
        ],
      },
      {
        name: "ভুলটা খোঁজো",
        ask: "কেউ তোমাকে একটা robot-এর এই plan দেখাল। ভুলটা কোথায়?",
        options: ["Main fuse battery থেকে বেশি দূরে", "Stop-কে brain-ও কাটতে হবে", "Switch-এর পাশের resistor power নষ্ট করে"],
        right: 0,
        replies: [
          "ঠিক। তার আগের 40 cm তার আর switch-টাকে কেউ বাঁচায় না। Main fuse বসবে battery-র + এর একদম কাছে, সবার আগে। উল্টো battery-র জন্য guard-ও এখানে নেই।",
          "না, এটা ভালোই করেছে: stop কাটে motor, আর brain বলতে পারে কী হয়েছিল। দেখো battery আর প্রথম fuse-এর মাঝে কী আছে।",
          "না, ওটা লাগবেই: switch on হওয়ার আগে ওটা দিয়েই capacitor ভরে। দেখো battery আর প্রথম fuse-এর মাঝে কী আছে।",
        ],
      },
    ],
    build: [
      {
        name: "কী কী লাগবে",
        title: "একটা cable কত volt খায়?",
        lines: [
          "10 m চিকন তারে কত volt হারাবে, তুমি আগে বলবে, তারপর মাপবে। এরপর একটা capacitor আর গাড়ির fuse। সব সংখ্যা হিসাব করা; কেউ এখনো হাতে করে দেখেনি।",
          "সবচেয়ে ভালো শক্ত তারের network cable, 24 AWG। তার চার জোড়ার একটা নাও, যেমন orange আর সাদা-orange। না পেলে যেকোনো 10 m চিকন তার, যার AWG তুমি জানো।",
        ],
        warning: "শুধু একটা AA cell, alkaline বা NiMH, lithium নয়। + থেকে − পর্যন্ত কখনো সোজা তার নয়। খোসা ছাড়াও wire stripper দিয়ে। ছুরি হলে তারটা table-এ রেখে আঙুলের উল্টো দিকে কাটো।",
        ticks: [
          "একটা নতুন AA cell, holder সহ। Breadboard, multimeter।",
          "5 m cable, ভেতরে দুটো চিকন তার।",
          "তিনটা 22 Ω (red, red, black), একটা 330 Ω (orange, orange, brown)।",
          "একটা গোল capacitor, 1000 µF, 10 V বা বেশি।",
          "গাড়ির একটা blade fuse, যেকোনো সংখ্যার।",
        ],
      },
      {
        name: "10 m তার",
        title: "পথে বসাও 10 m তার",
        lines: ["Current যায় 5 m, ফেরে 5 m, যেন একটা motor পর্যন্ত। Motor-এর জায়গায় আছে পাশাপাশি তিনটা 22 Ω: 22 ÷ 3 = 7.33 Ω। নতুন cell দেয় প্রায় 1.58 V, তার ভেতরে 0.2 Ω।"],
        sum: [["24 AWG: 1 m-এ 0.084 Ω, × 10", "= 0.84 Ω"], ["0.84 + 7.33 + 0.2", "= 8.4 Ω"], ["1.58 V ÷ 8.4 Ω", "= 0.19 A"]],
        warning: "Cell এখনো নয়।",
        ticks: [
          "দুই মাথাতেই দুই তারের 1 cm খোসা ছাড়াও।",
          "দূরের মাথা: orange আর সাদা-orange একসাথে পেঁচিয়ে দাও।",
          "কাছের মাথা: orange G3-তে, সাদা-orange + rail-এ।",
          "তিনটা 22 Ω, প্রতিটা + rail থেকে − rail-এ, আলাদা আলাদা।",
          "খালি holder: কালো তার − rail-এ, লাল তার J3-তে।",
        ],
        ask: "Cable-এ 0.19 A: হারাবে",
        unit: "V",
        replies: {
          right: "ঠিক, 0.19 A × 0.84 Ω = 0.16 V। এবার দেখো সত্যিই তাই কি না।",
          all: "না, এটা load যা পায়। Cable-এ মাত্র 0.84 Ω।",
          turned: "না, গুণ করো: volt = current × Ω।",
          wrong: "না। Current × cable-এর Ω: 0.19 A × 0.84 Ω।",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "আগে বলো, পরে মাপো",
        title: "কত volt হারাল?",
        lines: ["হারানো volt থাকে cable-এর কাছের দুই মাথার মাঝে। আর load, মানে motor-এর বদলে যা আছে, তার volt থেকে পাবে current।"],
        warning: "Resistor প্রায় 55 °C হয়: ছুঁয়ো না। Cell বড়জোর এক minute।",
        ticks: [
          "Meter: কালো COM-এ, লাল VΩmA-তে। Dial V, 2 থাকলে 2।",
          "Cell বসাও।",
          "Cable: লাল probe যেখানে orange তার G3-তে ঢুকেছে, কালোটা যেখানে সাদা-orange + rail-এ। লিখে রাখো।",
          "Load: probe একটা 22 Ω-এর দুই পায়ে। লিখে রাখো।",
          "Cell খুলে ফেলো।",
        ],
        ask: "Cable-এ কতটা হারাল?",
        options: ["প্রায় হিসাবের মতো", "বেশি", "কম"],
        right: 0,
        replies: [
          "ভালো: হিসাব বলেছিল 0.16 V, আর 0.13 থেকে 0.2 হলেই চলে। 5 m দূরের একটা motor-ও ঠিক এতটাই কম পেত।",
          "0.2 V-এর বেশি? তাহলে তোমার তারে Ω বেশি। সে কি 24 AWG-র চেয়ে চিকন, নাকি copper-ই নয়? পরের screen-এ জানা যাবে।",
          "0.13 V-এর কম? তার কি মোটা বা খাটো? 0 V দেখলে খোঁজো কোনো তার ঢিলা কি না, আর দূরের মাথায় দুটো সত্যিই জোড়া কি না।",
        ],
      },
      {
        name: "Copper তো?",
        title: "এটা কি সত্যিই copper?",
        lines: ["সস্তা cable প্রায়ই aluminium, ওপরে পাতলা copper, আর তার Ω 1.5 গুণ পর্যন্ত। Slider সরিয়ে তোমার লেখা সংখ্যাগুলো বসাও:"],
        sliders: { milli: "Cable-এ হারাল", held: "Load-এ" },
        sum: [["{held} V ÷ 7.33 Ω", "= {ownAmps} A"], ["{ownLost} V ÷ {ownAmps} A", "= ? Ω"]],
        ask: "তাহলে তোমার পুরো cable-এ আছে",
        unit: "Ω",
        replies: {
          right: "ঠিক, এবার scale-টা দেখো। 0.95 Ω পর্যন্ত হলে 24 AWG copper। 1.1 থেকে 1.45 হলে খুব সম্ভব aluminium, ওপরে শুধু copper। সে current কম সয়, আর copper-এর table তার জন্য ভুল।",
          metre: "এটা এক metre-এর। প্রশ্ন ছিল পুরো 10 m-এর।",
          milli: "এটা mΩ-এ। 1000 দিয়ে ভাগ করে Ω-এ লেখো।",
          turned: "না, উল্টো ভাগ করেছ। হারানো volt-কে current দিয়ে ভাগ করো।",
          wrong: "না। প্রথম লাইন দেয় current। হারানো volt-কে, V-এ, সেটা দিয়ে ভাগ করো।",
          empty: "একটা সংখ্যা লেখো।",
        },
        remember: "হারানো volt ÷ current দেয় তারের Ω, তার যেখানেই থাকুক।",
        aside: ["আমার তার অন্য রকম", "Copper হলে 10 m-এ: 22 AWG 0.53 Ω, 24 AWG 0.84, 26 AWG 1.34, 28 AWG 2.12। ছবির scale শুধু 24 AWG-র জন্য ঠিক।"],
      },
      {
        name: "Switch এখনো off",
        title: "খালি capacitor-এর আগে একটা switch",
        lines: ["Learn-এর সেই চটাস, এবার ছোট করে। J10 আর J5 হলো main switch-এর দুই পাশ। সে এখন off: দুটোকে এখনো কিছু জোড়েনি। মাঝে কত volt? আগে বলো।"],
        warning: "ফ্যাকাশে দাগের পাশের পা শুধু − rail-এ।",
        ticks: [
          "Board খালি করো। Capacitor: লম্বা পা J5-এ, ছোট পা − rail-এ।",
          "তাকে খালি করো: 330 Ω G5 থেকে − rail-এ, 3 পর্যন্ত গোনো, তুলে নাও।",
          "Holder: কালো তার − rail-এ, লাল J10-এ। Cell বসাও।",
          "লাল probe J10-এর তারে, কালো J5-এর পায়ে। পড়ো।",
        ],
        ask: "Off switch-এর ওপর কত?",
        options: ["প্রায় 1.5 V", "প্রায় 0 V"],
        right: 0,
        replies: [
          "ঠিক। Capacitor খালি, তাই cell-এর সব volt দাঁড়ায় ফাঁকের ওপর। এখন switch on করলে সবটা একসাথে current ঠেলবে: সেটাই ওই চটাস।",
          "তাহলে capacitor আগেই ভরা, বা volt আসছেই না। আরেকবার খালি করো, আর দেখো লাল তার J10-এ আছে কি না।",
        ],
      },
      {
        name: "Pre-charge",
        title: "আস্তে ভরো, তারপর switch",
        lines: ["এবার switch-এর পাশে বসবে 330 Ω। 5 × 330 Ω × 0.001 F = 1.65 s। 2 s পরে ফাঁকের ওপর কত volt থাকবে? আগে বলো।"],
        ticks: [
          "330 Ω G5 আর G10-এ। 2 পর্যন্ত গোনো। Probe আবার J10 আর J5-এ: পড়ো।",
          "Switch on করো: H5 থেকে H10-এ একটা তার। দুই পাশ আগেই সমান, তাই কিছুই ছোটে না।",
          "Cell খুলে ফেলো। Capacitor-এ 1.5 V থেকে যায়, তাতে ভয় নেই।",
        ],
        ask: "আর 2 s পরে?",
        options: ["প্রায় 0 V", "এখনো 1.5 V"],
        right: 0,
        replies: [
          "ঠিক! ওপরে 0 V থাকলে switch on হওয়ার সময় current-কে ঠেলার কিছু নেই। বড় robot-এও তাই: দুই পাশের volt সমান হলে তবে main switch on।",
          "তাহলে সে ভরছে না। 330 Ω কি G5 আর G10-এ, আর লম্বা পা কি J5-এ?",
        ],
      },
      {
        name: "Fuse কি ভালো?",
        title: "গাড়ির fuse-টা কি এখনো ভালো?",
        lines: ["স্বচ্ছ plastic-এর ভেতরে পাতটা দেখা যায়। কাটা fuse-এ সেটা ছেঁড়া, যেমন ছোট ছবিটায়। চোখে না বুঝলে meter বলে দেবে। আগে বলো: ভালো fuse হলে সে কী করবে?"],
        ticks: [
          "Fuse থাকবে table-এ, কোনো circuit-এ নয়। Dial Ω-তে, বা meter-এ থাকলে beep-এ।",
          "Probe দুটো ধরো মাথার ওপরের দুই ছোট খোলা ধাতুতে, বা তার দুই পাতে।",
        ],
        ask: "Meter কী করল?",
        options: ["Beep, বা প্রায় 0 Ω", "চুপ, বা একা একটা 1"],
        right: 0,
        replies: [
          "তাহলে সে ভালো: পাতটা তার দুই মাথাকে জুড়ে রেখেছে। Fuse-কে কখনো battery-র দুই মাথায় ধরে test কোরো না, সেটা short হবে।",
          "তাহলে সে কাটা, বা probe খোলা ধাতুতে লাগেনি। আগে দুই probe একসাথে ছোঁয়াও: তখন meter-এর beep করার কথা।",
        ],
        remember: "যে fuse গলেছে, সে তার কাজ করেছে। কেন গলল খোঁজো, তারপর একই সংখ্যারটা বসাও।",
        sources: [
          `Fuse: <a href="${ATOF}">Littelfuse ATOF</a>, তার রেখা, সময়, 26 A²s, 32 V আর 1000 A। বড়জোর 75%: <a href="${GUIDE}">Littelfuse-এর guide</a>, অন্য ছোট fuse-এর জন্য লেখা; Robotics Wiki ধরে 80%। Slow কাচের fuse: <a href="${SLOW}">Littelfuse 218</a>। PTC: <a href="${PTC}">Littelfuse RXEF010</a>।`,
          `তার কত সয়: <a href="${NORM}">IEC 60204-1, table 6</a>, <a href="${SUMS}">Robotics Wiki</a>-র মাধ্যমে; তার উদাহরণের সাথে আমাদের হিসাব মেলে। নলের ভেতর 0.5 mm²-এর 5.3 A সাবধানী আন্দাজ, কারণ ওখানে standard-এর কোনো সংখ্যা নেই; চার জোড়ায় অর্ধেক, এটাও wiki-র নিজের নিয়ম। কাছের AWG: <a href="${HELU}">Helukabel</a>।`,
          `Short-এ PVC-র 160 °C: <a href="${GIVES}">এখানকার table 3.7</a>। Silicone: <a href="${SILICONE}">Letronic</a>। Pre-charge, আর fuse ও switch-এর পাশের diode: <a href="${CLAW}">RoboClaw-এর manual</a>, page 41। Stop কী কাটে: <a href="${STOPS}">Robotics Wiki</a>।`,
          `100 m-এ 24 AWG-র বড়জোর 9.5 Ω <a href="${CAT}">copper</a> হলে, আর 14.5 <a href="${CCA}">ভেতরে aluminium</a> হলে। আমাদের 0.084 হিসাব করা।`,
          `হিসাব করা, কেউ মাপেনি: 126 A, 290 °C, 0.002 s, 6 s, 0.16 V, আর 55 °C, <a href="${RESISTOR}">resistor-এর maker-এর</a> সীমা থেকে। আন্দাজ: arm-এর 3.5 A, আলতো ছোঁয়ার 30 A, driver-এর 1000 µF, আর Ω ছাড়া plug।`,
        ],
      },
    ],
  },
  en: {
    title: "Fuse, wire and protection",
    names: {
      fuse: "fuse", battery: "battery", edge: "sharp edge", arm: "arm", wheel: "wheel motor", steep: "height is volts, the slopes drawn 8 times as steep", bears_a: "bears so many A", heads: ["free", "tube", "four"], free: "alone in free air", closed: "in a tube", bundle: "four pairs together", at_most: "70 °C at most",
      seconds: "time, s", degrees: "the wire, °C", gives: "160 °C: the coat gives way", this_cable: "1 m of cable, 0.5 mm²", first_126: "at first 126 A", now_108: "108 A", slowed: "slowed down: {n} s", ended: "over after 0.002 s",
      through: "current through a 5 A fuse", until: "until it melts, s", whole: ["stays", "whole"], its_number: "its number: 5 A", times: { always: "stays whole", hours: "{n} h", minutes: "{n} min", seconds: "{n} s" },
      flows: "what flows", fuse_quarters: "the fuse, dashed: ¾ of its number", wire_bears: "what a wire of {n} mm² bears", here_burns: ["here the wire", "burns first"],
      cm: "cm from the battery", cuts: "the fuse cuts it off", still_whole: "none of it goes through the fuse!",
      facts: { blade: ["Blade fuse", "32 V DC, breaks up to 1000 A", "the usual one in robots"], glass: ["Glass tube, slow", "250 V, but AC", "ten times its number: 0.02 to 0.3 s"], ptc: ["PTC, resets itself", "this one: 60 V, 40 A at most", "holds 0.1 A, trips at 0.2 A"], breaker: ["Circuit breaker", "a switch that opens by itself", "look for its volts DC"] },
      their_volts: "volts of the capacitors", full_now: "full after 0.5 s", capacitors: ["capacitors", "of the motors"], main_switch: "main switch", at_first: "at first {n} A", calm: "0 A, no spark", fills: "they fill", over_now: "full, 0 A",
      main_fuse: "main fuse", guard: "guard", stop: "stop", brain: "Brain", motors: "Motors", far_away: "40 cm of wire",
      tells: { fuse: ["saves all that comes after it", "a few cm from the battery's +"], guard: ["a battery the wrong way round", "goes no further"], switch: ["first through the resistor,", "then the switch"], branch: ["each thinner wire has", "a fuse where it begins"], stop: ["cuts the motors,", "the brain stays on"], spikes: ["diodes in the driver", "catch the motors' spikes"] },
      yesterday: "yesterday", today: "today", and_now: "and now?", ten_metres: "Ω of 10 m, 24 AWG", copper: "copper", coated: "aluminium, only coated",
      five_metres: "5 m", far_end: "far end", core_one: "orange", core_two: "white-orange", whole_one: "whole", blown: "blown", broken_strip: "its strip is broken",
    },
    kit: { cell: ["One AA cell", "with its holder"], cable: ["Cable, 5 m", "two thin wires"], parts: ["22 Ω, three", "and one 330 Ω"], can: ["1000 µF", "10 V or more"], fuse: ["Car fuse", "of any A"], meter: ["Multimeter", "reads volts"], board: ["Breadboard", "joins it all"] },
    learn: [
      {
        name: "Two wires touch",
        title: "Two wires touch. What does the fuse save?",
        lines: [
          "A wire wears a coat of plastic. This arm's cable runs past a sharp edge, and one day the coat is cut through. The wire from + touches the one to −: a <b>short circuit</b>, a way back without any motor in it.",
          "Near the battery sits a <b>fuse</b>. Soon you can choose it and its wire, and put all of a robot's fuses and switches in order.",
        ],
        ask: "What does the fuse save here?",
        options: ["The motor", "The brain", "The wire"],
        right: 2,
        replies: [
          "No, the wire. The current turns back where the wires touch, before the motor. But it heats the wire, and that can start a fire. The fuse cuts it off first.",
          "No, the wire. The current turns back where the wires touch, before any chip. And a chip dies sooner than a fuse melts. But a hot wire can start a fire. The fuse cuts it off first.",
          "Right. The current turns back where the wires touch, before the motor. But it heats the wire, and that can start a fire. The fuse cuts it off first.",
        ],
        remember: "a fuse saves the wire. Not the motor, not the brain.",
      },
      {
        name: "A wire takes volts",
        title: "A wire is a small resistor",
        lines: [
          "The arm takes 3.5 A. Copper resists a little too, so some volts are lost on the way there, and just as many on the way back.",
          "Longer means more Ω, thicker fewer. How thick is told in <b>mm²</b>: the area of copper that you see when you cut the wire. 1 m of 1 mm² has 0.0172 Ω. Times 2, because 1 m of cable is 2 m of copper, there and back:",
        ],
        sliders: { long: "Cable, one way", size: "Copper" },
        sum: [["0.0172 × 2 × {long} m ÷ {size} mm²", "= {ohm} Ω"], ["3.5 A × {ohm} Ω", "= {gone} V lost"]],

        remember: "volts lost = current × 0.0172 × 2 × length ÷ mm².",
        aside: ["Is 0.24 V a lot?", `Of 12.6 V it is 2%. Many plan with 3% at most, a rule of thumb. But 0.24 V of the 5 V for a small computer are 5%, and that may be too much. What is lost becomes <a href="${POWER}?en">heat</a> in the wire: 0.24 V × 3.5 A = 0.84 W.`],
      },
      {
        name: "What a wire bears",
        title: "How many amperes does a wire bear?",
        lines: [
          "A current warms the wire until it gives off as much heat as it gets. The usual coat, of PVC, bears 70 °C for good. The table says at how many A a wire gets there, in air of 40 °C.",
          "[free:Alone in free air] it cools well. [closed:In a tube], or closed in a robot's body, it bears less. [bundle:Four pairs in one tube] warm each other, and each bears only half as much. Then take thicker wire, or lay them apart.",
          "<b>AWG</b> is the American way to say how thick: the smaller the number, the thicker the wire. Three lower, 17 and not 20, is twice the copper.",
        ],
        remember: "the thicker and the freer, the more A. In a bundle a wire bears less.",
        aside: ["What if the coat is silicone?", `Silicone bears 200 °C and stays soft, so it is good where a cable bends. But the plug at its end and the wires beside it do not bear more. So we count as with PVC, like the <a href="${SUMS}">Robotics Wiki</a>.`, "And the AWG in the table is only the nearest one. 14 AWG has 2.08 mm², less than 2.5, so it bears a little less too."],
      },
      {
        name: "A short",
        title: "How many amperes, when + and − touch?",
        lines: [`The pack is 3S2P <a href="${BATTERY}?en#learn-6">from the last lesson</a>, full: 12.6 V, and 0.03 Ω inside. The cable to the arm is 1 m long, with 0.5 mm². Now its two wires touch at the far end. For a moment their coat bears 160 °C, not only 70.`],
        ask: "How many amperes flow?",
        options: ["3.5 A, as before", "About 35 A", "Over 100 A"],
        right: 2,
        replies: [
          "No, far more: the arm is not in the way any more. Only the wire with 0.07 Ω, there and back, and the pack with 0.03 are, so 0.1 Ω. 12.6 V ÷ 0.1 Ω = 126 A. After half a second the coat gives way, at 160 °C, after one second it is about 290.",
          "No, even more. Only the wire with 0.07 Ω, there and back, and the pack with 0.03 are in the way, so 0.1 Ω. 12.6 V ÷ 0.1 Ω = 126 A. After half a second the coat gives way, at 160 °C, after one second it is about 290.",
          "Right. Only the wire with 0.07 Ω, there and back, and the pack with 0.03 are in the way, so 0.1 Ω. 12.6 V ÷ 0.1 Ω = 126 A. After half a second the coat gives way, at 160 °C, after one second it is about 290.",
        ],
        warning: "This is computed, to understand it. Never try it, with any battery.",
        remember: "in a short only the few ohms of wire and battery hold the current back.",
        aside: ["Does the BMS not cut it off?", "It may, and sooner than that. But it is a board, and a board can break. So nobody counts on it alone."],
      },
      {
        name: "A thin place",
        title: "A thin place, on purpose",
        lines: [
          "Inside a fuse is a strip of metal, and the whole current goes through it. In one place it is much thinner than the wire: more Ω, so more heat, and less metal to warm. So there it melts first. Now there is a gap, and nothing flows.",
          "The same short, but [fused:with a fuse of 5 A] near the battery. After 0.002 s it is over, and the wire is not even 1 °C warmer.",
          "[bare:Without a fuse], once more: 160 °C after half a second.",
          "A melted fuse is used up. First find the fault, then put in a new one with the same number.",
        ],
        remember: "the fuse is the thinnest place on the way. It melts before the wire gets warm.",
        aside: ["Where do 0.002 s and 290 °C come from?", `<a href="${POWER}?en#learn-7">Twice the current makes four times the heat</a>. So a maker says at which current × current × seconds the strip melts: here at 26. The fuse adds 0.018 Ω of its own, so not 126 but 108 A flow, and 26 ÷ (108 × 108) = 0.002 s.`, "Without a fuse: current × current × Ω is 126 × 126 × 0.07, about 1100 W. A watt is a joule each second, so 1100 J in one. This much copper gets 1 °C warmer with 3.45 J: that makes 320 °C. But hot copper has more Ω, less current flows, and it is about 265 more, from 25 °C on. What leaks out meanwhile we leave out."],
      },
      {
        name: "Its number is no wall",
        title: "At 6 A, does a 5 A fuse melt?",
        lines: ["On the fuse stands 5. Send more through it:"],
        sliders: { hit: "Current" },
        formula: "{times} × its number: {opens}",
        after: [
          "So yes, at 6 A it does, but only after minutes. Up to 10% over its number it holds for 100 hours and more. At twice it melts in about 0.4 s, after 5 s at the latest, at ten times in about 0.01 s: the strip has to get hot first. So it is with all blade fuses.",
          `So a motor may take too much when it starts. But a chip dies long before the fuse melts.`,
        ],
        remember: "the more over its number, the sooner it melts. A fuse is slow: it saves wires, not chips.",
        aside: ["How does one read that line, and how exact is it?", `On both scales <a href="${SCALE}?en#learn-8">equal steps mean equally many times more</a>.`, "The line is that of a typical fuse. What the maker promises is only a range: at 1.35 times its number between 0.75 s and 10 minutes, at twice between 0.15 and 5 s, at six times 0.1 s at most. The dotted end we computed."],
      },
      {
        name: "Choose",
        title: "Current, then fuse, then wire",
        lines: [
          "1. How much flows for more than a few seconds?<br>2. The fuse: heat and poor contacts wear it, so only ¾ of its number, says the maker. There are 1, 2, 3, 5, 7.5, 10, 15, 20, 25, 30, 40 A.<br>3. The wire bears at least the fuse's number, here in a tube.",
        ],
        sliders: { takes: "It takes" },
        sum: [["{takes} A ÷ 0.75 = {need}, next larger:", "{next} A"], ["thinnest that bears {next} A:", "{thick} mm²"]],
        after: ["It blew, and somebody puts in [huge:40 A]. Then two wires touch lightly, perhaps 30 A flow: 0.5 mm² has 160 °C after 6 s, and this fuse stays whole. Back to [right:the right one]."],
        remember: "current ≤ ¾ of the fuse, fuse ≤ what the wire bears. A larger fuse is no repair.",
      },
      {
        name: "Where it sits",
        title: "Where does the fuse sit?",
        lines: [
          "The cable to the arm is 1 m long. 30 cm from the battery its coat is cut through. Push the fuse along the wire until it cuts the short off. Try [far:70 cm] and [near:5 cm]:",
        ],
        sliders: { spot: "Fuse, from the battery" },
        after: [
          "Red is the wire that no fuse saves: {spot} cm. If the short lies in there, its current turns back before it ever comes to the fuse.",
          "Does a thinner wire branch off somewhere? It needs a smaller fuse of its own, right where it begins.",
        ],
        remember: "the fuse sits right at the battery's +, a few cm away. What lies before it, nothing saves.",
        aside: ["Why at the + and not at the −?", "In many robots the metal frame is joined to −. If a wire from + touches the frame, the current goes home through the frame and never comes to a fuse in the − wire. At the + all of it goes through the fuse."],
      },
      {
        name: "Which kind",
        title: "Which kind of fuse?",
        lines: [
          "[blade:Blade fuse]: from cars, cheap, easy to change.<br>[glass:Glass tube]: fast, or slow, for a strong start.<br>[ptc:PTC]: when it gets hot, its Ω grow until hardly anything flows. Power off, let it cool, and it works again. For small currents.<br>[breaker:Circuit breaker]: a switch that opens by itself. You push it back in.",
          "When the strip has melted, all the volts stand across the gap. Too many, and the current jumps on through the air, as an <b>arc</b>. So a fuse has a limit in volts too, for a battery in volts DC. For a blade fuse it is 32 V: a pack with more needs another kind. Its <b>breaking capacity</b> is the largest short that it can end, here 1000 A. Ours had 126.",
        ],
        remember: "for a battery read three numbers: A, V DC, and the breaking capacity.",
        aside: ["AC or DC?", `The wall gives AC: 100 times a second it is 0 for a moment, and an arc goes out. A battery gives DC, which is never 0, so its arc is harder to end. A fuse that says only “250 V AC” promises nothing for a battery. For a pack above 32 V there are other fuses, for example up to 58 V: <a href="${FUSES}">Robotics Wiki</a>.`],
      },
      {
        name: "The snap",
        title: "Why does it snap when you switch it on?",
        lines: [
          `In the electronics of the motors sit large capacitors, here 1000 µF. <a href="${FILLS}?en#learn-5">An empty one is like a wire</a> at first. So for a moment switching on is a short.`,
          "[hard:Close the switch at once]: 0.1 Ω in wire and pack, as before, so 126 A, for less than 0.001 s. The spark eats into the switch, and can weld it shut. The 5 A fuse stays whole: that is too short to melt it.",
          "[soft:First through 100 Ω], past the main switch, with a small switch of its own: 0.126 A at most. After 5 × 100 Ω × 0.001 F = 0.5 s they are full. Then the main switch closes, nothing snaps, and the small one opens. This is <b>pre-charge</b>.",
        ],
        remember: "fill them through a resistor first, for 5 × R × C. Then close the main switch.",
        aside: ["What if the motors run meanwhile?", `Then a current flows through the resistor all the time, and volts fall in it, so the capacitors never get full. Motors stay off until the main switch is closed.`, "And does no fuse blow? As before one counts current × current × seconds. Here that is 0.8, and our 5 A fuse melts at 26. But one of 1 A melts at 0.4, and would go."],
      },
      {
        name: "The whole robot",
        title: "All of it, in the right order",
        lines: [
          "From the battery's + on, press one after the other:",
          `[fuse:Main fuse], first of all.<br>[guard:Guard] against a battery the wrong way round: <a href="${SCALE}?en">a diode</a>, or better <a href="${GATE}?en#learn-10">a MOSFET</a>.<br>[switch:Main switch] with its pre-charge.<br>[branch:A fuse for each branch].<br>[stop:Emergency stop]: it cuts the supply of the motors. The brain may stay on, to say what happened.<br>[spikes:At the motors]: <a href="${SPIKE}?en">diodes against spikes</a>.`,
          "The arm's cable is cut through again? Now its branch fuse melts, and the brain goes on. The wire back to − is not drawn.",
        ],
        remember: "battery, fuse, guard, switch, a fuse for each branch, stop, motors.",
        aside: ["What happens when somebody presses the stop?", `The motors have no power, but the arm may fall and the wheels may roll on. Think that through before: <a href="${STOPS}">Robotics Wiki</a>.`, "And while its wheel rolls on, a motor makes a current itself, like a dynamo. When the switch is open or a fuse has blown, that current needs a way to the battery. So some makers ask for a diode that leads round switch and fuse. It stands in the manual of the driver, the board that runs the motor."],
      },
    ],
    practice: [
      {
        name: "Volts lost",
        ask: "A wheel motor takes 8 A. Its cable is 2 m long, one way, with 1 mm² of copper. How many volts are lost in it?",
        how: "Copper has 0.0172 Ω for 1 m with 1 mm².",
        unit: "V",
        replies: {
          right: "Right. 0.0172 × 2 × 2 ÷ 1 = 0.069 Ω, and 8 A × 0.069 Ω = 0.55 V. Of 12.6 V, 12.05 V are left.",
          one: "No, that is one way only. The current comes back too, so 4 m of copper.",
          ohms: "Those are the ohms. Now multiply by the 8 A.",
          left: "That is what is left for the motor. The question was what is lost.",
          wrong: "No. First the ohms: 0.0172 × 2 × 2 m ÷ 1 mm². Then times 8 A.",
          empty: "Write a number.",
        },
      },
      {
        name: "Which fuse?",
        ask: "A motor takes 6 A. Its wire of 1 mm² lies closed in, and bears 10.3 A there. Which fuse do you take?",
        how: "There are 1, 2, 3, 5, 7.5, 10, 15 and 20 A.",
        unit: "A",
        replies: {
          right: "Right. 6 ÷ 0.75 = 8, and the next one is 10 A. The wire bears 10.3, so the fuse melts before the wire suffers.",
          between: "Good so far, 6 ÷ 0.75 = 8. But there is none of 8 A. Take the next larger one.",
          large: "No, the wire bears only 10.3 A. With this fuse the wire would burn first.",
          tight: "Nearly. 6 A are 80% of 7.5, and the maker advises 75% at most. It may blow some day for no reason. One larger still fits the wire.",
          small: "No, that one would melt when nothing is wrong. 6 A may be no more than ¾ of its number.",
          none: "There is none like that. 6 ÷ 0.75 = 8. Take the next larger one from the list.",
          empty: "Write a number.",
        },
      },
      {
        name: "It blew twice",
        ask: "The 5 A fuse of an arm blew yesterday, and the new one again today. In the drawer lies one of 15 A. What do you do?",
        options: ["Put in the 15 A one, it will hold", "Battery out, look for the fault, then a new one of 5 A", "Put a piece of wire in its place, just for a test"],
        right: 1,
        replies: [
          "No. It holds, but the wire bears only 5.3 A, so now the wire is the fuse. A larger fuse is no repair.",
          "Right. A fuse that blows twice says that something is wrong: a coat that is cut through, a motor that is stuck, or a load that takes more than you planned. With the battery out, the meter's beep finds a short.",
          "No, never. Then nothing ends the short but the wire itself, and it burns.",
        ],
      },
      {
        name: "Find the mistake",
        ask: "Somebody shows you this plan of a robot. What is wrong?",
        options: ["The main fuse sits too far from the battery", "The stop has to cut off the brain too", "The resistor beside the switch wastes power"],
        right: 0,
        replies: [
          "Right. The 40 cm of wire before it, and the switch, nothing saves. The main fuse goes right to the battery's +, before all else. A guard against a battery the wrong way round is missing too.",
          "No, that is well done: the stop cuts the motors, and the brain can still say what happened. Look at what lies between the battery and the first fuse.",
          "No, it is needed: through it the capacitors fill before the switch closes. Look at what lies between the battery and the first fuse.",
        ],
      },
    ],
    build: [
      {
        name: "What you need",
        title: "How many volts does a cable take?",
        lines: [
          "You foretell the volts that get lost in 10 m of thin wire, and measure them. Then a capacitor and a car fuse. Nobody has tried it yet.",
          "Best is network cable with stiff wires, 24 AWG. Take one of its four pairs, such as orange and white-orange. Or 10 m of thin wire with a known AWG.",
        ],
        warning: "Only one AA cell, alkaline or NiMH, no lithium. Never a wire straight from + to −. Take the coat off with a wire stripper, or lay it on the table and cut away from your fingers.",
        ticks: [
          "New AA cell in its holder, breadboard, multimeter.",
          "5 m of cable with two thin wires.",
          "Three times 22 Ω (red, red, black), one 330 Ω (orange, orange, brown).",
          "A round capacitor, 1000 µF, for 10 V or more.",
          "A blade fuse from a car, of any number.",
        ],
      },
      {
        name: "Ten metres",
        title: "Put 10 m of wire in the way",
        lines: ["The current goes 5 m there and 5 m back. In the motor's place, three 22 Ω side by side: 22 ÷ 3 = 7.33 Ω. A new cell gives about 1.58 V, with 0.2 Ω inside."],
        sum: [["24 AWG: 0.084 Ω for 1 m, × 10", "= 0.84 Ω"], ["0.84 + 7.33 + 0.2", "= 8.4 Ω"], ["1.58 V ÷ 8.4 Ω", "= 0.19 A"]],
        warning: "The cell stays out for now.",
        ticks: [
          "Take 1 cm of the coat off both wires, at both ends.",
          "Far end: twist orange and white-orange together.",
          "Near end: orange into G3, white-orange into the + rail.",
          "Three times 22 Ω, each from + rail to − rail, apart.",
          "The holder, empty: black into the − rail, red into J3.",
        ],
        ask: "0.19 A in the cable: lost",
        unit: "V",
        replies: {
          right: "Right, 0.19 A × 0.84 Ω = 0.16 V. Now see whether that is true.",
          all: "No, that is what the load gets. The cable has only 0.84 Ω.",
          turned: "No, multiply: volts = current × Ω.",
          wrong: "No. Current × the Ω of the cable: 0.19 A × 0.84 Ω.",
          empty: "Write a number.",
        },
      },
      {
        name: "Foretell, then measure",
        title: "How many volts are lost?",
        lines: ["The volts lost stand between the two near ends of the cable. The volts at the load, the three resistors, will give you the current."],
        warning: "The resistors get 55 °C hot: do not touch. Cell in for 1 minute at most.",
        ticks: [
          "Meter: black into COM, red into VΩmA. Dial to V, to 2 if it has one.",
          "Cell in.",
          "Cable: red probe where orange goes into G3, black where white-orange goes into the + rail. Write it down.",
          "Load: probes on both legs of a 22 Ω. Write it down.",
          "Cell out.",
        ],
        ask: "What was lost in the cable?",
        options: ["About as foretold", "Clearly more", "Clearly less"],
        right: 0,
        replies: [
          "Good: 0.16 V was foretold, and 0.13 to 0.2 is fine. A motor 5 m away would miss as much.",
          "Over 0.2 V? Then your wire has more Ω. Is it thinner than 24 AWG, or is it not of copper? The next screen finds out.",
          "Under 0.13 V? Is it thicker or shorter? With 0 V look for a wire that is loose, or for the two that must be joined at the far end.",
        ],
      },
      {
        name: "Is it copper?",
        title: "Is it really copper?",
        lines: ["Cheap cable is often aluminium with a thin coat of copper, and has up to 1.5 times the Ω. Move the sliders to what you wrote down:"],
        sliders: { milli: "Lost in the cable", held: "At the load" },
        sum: [["{held} V ÷ 7.33 Ω", "= {ownAmps} A"], ["{ownLost} V ÷ {ownAmps} A", "= ? Ω"]],
        ask: "So all of your cable has",
        unit: "Ω",
        replies: {
          right: "Right, now look at the scale. Up to about 0.95 Ω it is copper of 24 AWG. From 1.1 to 1.45 it is most likely aluminium with a coat. That bears less current, and a table for copper is wrong for it.",
          metre: "That is for one metre. The question was all 10 m.",
          milli: "That is in mΩ. Divide by 1000 and write Ω.",
          turned: "No, you divided the wrong way round. Divide the lost volts by the current.",
          wrong: "No. The first line gives the current. Divide the lost volts, in V, by it.",
          empty: "Write a number.",
        },
        remember: "volts lost ÷ current gives the ohms of a wire, wherever it lies.",
        aside: ["My wire is another one", "In ohms for 10 m, copper: 22 AWG 0.53, 24 AWG 0.84, 26 AWG 1.34, 28 AWG 2.12. The scale in the picture is only right for 24 AWG."],
      },
      {
        name: "The open switch",
        title: "A switch before an empty capacitor",
        lines: ["The snap from Learn, now in small. J10 and J5 are the two sides of the main switch. It is open: nothing joins them yet. How many volts stand between them? Say it first."],
        warning: "The leg at the pale stripe goes into the − rail only.",
        ticks: [
          "Clear the board. Capacitor: long leg into J5, short one into the − rail.",
          "Empty it: 330 Ω from G5 to the − rail, count to 3, out again.",
          "Holder: black into the − rail, red into J10. Cell in.",
          "Red probe on the wire at J10, black on the leg at J5. Read it.",
        ],
        ask: "What stands across the open switch?",
        options: ["About 1.5 V", "Nearly 0 V"],
        right: 0,
        replies: [
          "Right. The capacitor is empty, so all volts of the cell stand across the gap. Close it now, and all of them push a current at once: that is the snap.",
          "Then the capacitor is full already, or no volts arrive. Empty it once more, and look whether the red wire is in J10.",
        ],
      },
      {
        name: "Pre-charge",
        title: "Fill it softly, then close the switch",
        lines: ["Now 330 Ω go beside the switch. 5 × 330 Ω × 0.001 F = 1.65 s. How many volts will stand across the gap after 2 s? Say it first."],
        ticks: [
          "330 Ω into G5 and G10. Count to 2. Probes to J10 and J5 again: read.",
          "Close the switch: a wire from H5 to H10. Both sides are equal already, so nothing rushes.",
          "Cell out. The capacitor keeps its 1.5 V, which is harmless.",
        ],
        ask: "And after the 2 s?",
        options: ["Nearly 0 V", "Still 1.5 V"],
        right: 0,
        replies: [
          "Right! With 0 V across it nothing pushes a current when the switch closes. A large robot does the same: its main switch closes only when the volts on both sides are equal.",
          "Then it does not fill. Is the 330 Ω in G5 and G10, and the long leg in J5?",
        ],
      },
      {
        name: "Is the fuse whole?",
        title: "Is the car fuse still whole?",
        lines: ["In the clear plastic one sees the strip. In a blown one it is broken, as in the small picture. When one cannot see it, the meter knows. Say first: what will it do with a whole one?"],
        ticks: [
          "The fuse lies on the table, in no circuit. Dial to Ω, or to the beep if your meter has one.",
          "Probes to the two small bare spots at its top, or to its two blades.",
        ],
        ask: "What did the meter do?",
        options: ["Beeped, or almost 0 Ω", "Silent, or a lone 1"],
        right: 0,
        replies: [
          "Then it is whole: the strip joins its two blades. Never test a fuse by putting it across a battery, that would be a short.",
          "Then it is blown, or the probes do not touch bare metal. Hold the two probes together first: the meter has to beep then.",
        ],
        remember: "a fuse that blew has done its work. Find out why, then put in the same number.",
        sources: [
          `Fuses: <a href="${ATOF}">Littelfuse ATOF</a>, its line, its times, 26 A²s, 32 V and 1000 A. No more than 75%: <a href="${GUIDE}">Littelfuse's guide</a>, made for other small fuses; the Robotics Wiki counts with 80%. Slow glass fuse: <a href="${SLOW}">Littelfuse 218</a>. PTC: <a href="${PTC}">Littelfuse RXEF010</a>.`,
          `What a wire bears: <a href="${NORM}">IEC 60204-1, table 6</a>, in the <a href="${SUMS}">Robotics Wiki</a>, whose example our sums agree with. Its 5.3 A for 0.5 mm² closed in is a careful guess, for the standard has no figure there, and half in a bundle of four is its own rule. The nearest AWG: <a href="${HELU}">Helukabel</a>.`,
          `160 °C for PVC in a short: <a href="${GIVES}">table 3.7 here</a>. Silicone: <a href="${SILICONE}">Letronic</a>. Pre-charge, and a diode round fuse and switch: <a href="${CLAW}">manual of the RoboClaw</a>, page 41. What a stop cuts: <a href="${STOPS}">Robotics Wiki</a>.`,
          `24 AWG has at most 9.5 Ω for 100 m of <a href="${CAT}">copper</a>, and 14.5 with <a href="${CCA}">aluminium inside</a>. Our 0.084 is computed.`,
          `Computed, nobody has measured it: 126 A, 290 °C, 0.002 s, 6 s, 0.16 V, and the 55 °C, from the limits of <a href="${RESISTOR}">a resistor's maker</a>. Assumed: the arm's 3.5 A, the 30 A of a light touch, 1000 µF in the drivers, and plugs without Ω.`,
        ],
      },
    ],
  },
};
