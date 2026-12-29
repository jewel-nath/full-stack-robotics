// Every word of this lesson, in both languages. The two say the same: whoever changes one changes the other.
//
//   [pin:Join the lamp]          a word that can be pressed: it changes the picture
//   {volts}                      a number that the picture gives back
//
// `right` names the reply that is right, and where it is missing the lesson itself judges. `aside` is folded: a question that some will ask, and its answer.

const POWER = "../power-and-heat/";
const GROUND = "../ground/";
const DIODE = "../diode-and-led/";
const BRIDGE = "../h-bridge/";
const LOGIC = "https://www.infineon.com/dgdl/irlz44npbf.pdf?fileId=5546d462533600a40153567217c32725";
const PLAIN = "https://www.infineon.com/dgdl/irfz44npbf.pdf?fileId=5546d462533600a40153563b3a9f220d";
const SMALL = "https://www.aosmd.com/res/datasheets/AO3400A.pdf";
const GUIDE = "https://spencekonde.github.io/ProductInfo/MOSFETs/Guide";
const FORUM = "https://forum.arduino.cc/t/mosfet-pull-down-resistor-placement/202597";
const WIKI = "https://en.wikipedia.org/wiki/MOSFET";
const TI = "https://www.ti.com/document-viewer/lit/html/SLVAE57B/GUID-907BC170-674B-4BBA-9760-29CA0F2AAE0C";
const DRIVER = "https://www.ti.com/lit/ds/symlink/drv8833.pdf";
const SPIKE = "https://en.wikipedia.org/wiki/Flyback_diode";
const UNO = "https://docs.arduino.cc/resources/pinouts/A000073-full-pinout.pdf";
const BOARD = "https://www.busboard.com/documents/datasheets/BPS-DAT-(BB400)-Datasheet.pdf";
const BLOCK = "https://sy-dep-epc-lpc.web.cern.ch/components/datasheets/epc-lpc%20(converters)/SQ_Series-Power-Resistors_(TE-CONNECTIVITY).pdf";
const CELLS = "https://data.energizer.com/pdfs/alkaline_appman.pdf";
const BURNS = "https://store.astm.org/c1055-03r14.html";
const TEST = "https://forum.digikey.com/t/how-to-test-a-mosfet/1985";

export const WORDS = {
  bn: {
    title: "MOSFET",
    names: {
      brain: "Brain", lamp: "বাতি, 12 Ω", dead: "pin নষ্ট", drain: "drain", source: "source", gate: "gate", sign: "ওর চিহ্ন", narrow: ["সরু pipe", "= বাতি"], thin: "দ্বিতীয় pipe = gate", fromPlus: "+ থেকে", fromMinus: "− থেকে", own: "নিজের battery",
      robot: "Robot", safe: "কিছু চলে না", first: "diode দিয়ে", gateVolts: "Gate-এর volt, V", current: "Current, A", threshold: "এখানে শুরু", onPart: "ওর ওপর volt, V", ways: { off: "বন্ধ", half: "আধা খোলা", on: "পুরো খোলা" },
      promise: "কথা দেওয়া: বড়জোর {ohms} Ω", none: "সারি নেই, কথাও নেই", brains: "brain দেয় {volts} V", begins: "একেকটা শুরু এর মাঝে কোথাও", pin: "Pin", does: { below: "আলো কম, আর গরম", right: "জ্বলে, নেভে, জ্বলে", turned: "কখনো নেভে না", apart: "কিছু ঠিক নেই" }, atGate: "gate-এ", onIt: "MOSFET-এর ওপর",
    },
    kit: { board: ["Breadboard", "সব জোড়া লাগে এখানে"], battery: ["Battery, 6 V", "holder-এ চারটা AA"], meter: ["Multimeter", "শুধু volt মাপবে"], led: ["LED", "লাল, 5 mm"], fet: ["MOSFET", "IRLZ44N বা IRFZ44N"], wires: ["তার, 5টা", "যেকোনো রঙ"], load: ["22 Ω, 5 W", "গরম হয়"], leak: ["10 kΩ", "gate-এর জন্য"], ohms: ["330 Ω", "LED-র জন্য"] },
    learn: [
      {
        name: "দুর্বল pin",
        title: "20 mA দিয়ে 500 mA চালু করে কীভাবে?",
        lines: [
          "Robot-এর brain, মানে ওর ছোট computer, সামনের বাতিটা জ্বালাতে চায়। ওর প্রতিটা ধাতুর পা একটা <b>pin</b>। Pin দিতে পারে 5 V বা 0 V, কিন্তু বড়জোর 20 mA। বাতি নেয় 500 mA।",
          "[pin:বাতিটা সোজা pin-এ লাগাও]: 25 গুণ বেশি চাইল, pin শেষ।",
          "এবার [between:মাঝে একটা MOSFET বসাও]। Pin দেয় শুধু signal, বাতির current আসে সোজা battery থেকে। চালু আর বন্ধ করে দেখো: [signal:pin-এ 5 V]।",
          "<b>MOSFET</b> একটা switch, যেটা চলে volt-এ, আঙুলে না। এই lesson-এর পরে তুমি এটা লাগাতে পারবে, ঠিকটা বেছে নিতে পারবে, আর বলতে পারবে ও গরম হয় কেন।",
        ],
        remember: "signal দেয় pin, current দেয় battery।",
        aside: ["Brain নিজে চলে কী দিয়ে?", "ওই একই battery দিয়ে। ওর board-এর একটা ছোট জিনিস 6 V থেকে 5 V বা 3.3 V বানিয়ে দেয়। ছবিতে সেটা আঁকা নেই।"],
      },
      {
        name: "তিন পা",
        title: "তিনটা পা, আঙুল লাগে না",
        lines: [
          "ছবিতে ভেতরটা। <b>Drain</b>, D, থেকে <b>source</b>, S, পর্যন্ত পথটা মাঝখানে কাটা। ফাঁকের পাশে কাচের আড়ালে একটা ধাতুর পাত: <b>gate</b>, G।",
          "[charged:Gate-এ 5 V দাও]। পাতে charge জমে, সাদা দানাগুলো। কাচ পার হতে পারে না। কিন্তু কাচের ওপাশেও charge আছে, শুধু এত ছড়ানো যে current চলে না। পাতটা ওদের এক জায়গায় টেনে আনে, আর D থেকে S পর্যন্ত একটা পথ হয়ে যায়।",
          "[water:পানিতে দেখো]: এমন কল, যেটা হাতে না, দ্বিতীয় একটা pipe-এর চাপে খোলে।",
          "ডানে আসল জিনিস। লেখা তোমার দিকে, পা নিচে: G, D, S। অন্য MOSFET-এ অন্য রকম হতে পারে, তাই data sheet দেখে নাও।",
        ],
        remember: "D-তে বসে যাকে <b>d</b>rive করবে, S যায় সোজা (<b>s</b>traight) − এ, আর G বলে <b>g</b>o।",
        aside: ["উল্টোভাবে চলে এমন MOSFET আছে?", "আছে। এখানকারটা <b>n-channel</b>, এটাই বেশি চলে। <b>P-channel</b>-এ সব উল্টো: source থাকে + এ, আর gate-কে source-এর নিচে নামালে সে খোলে। + এর দিকে switch লাগলে সেটা কাজে লাগে। এই lesson-এ শুধু n-channel।"],
      },
      {
        name: "খোলা gate",
        title: "Gate-এর তার খুলে নিলে কী হয়?",
        lines: [
          "বাতি জ্বলছে। Gate-এ কোনো current ঢোকে না, কারণ কাচ কিছু পার হতে দেয় না। একটু পরে ওর তারটা খুলে নেওয়া হবে, gate ঝুলবে বাতাসে।",
          "উত্তর দেওয়ার পর আঙুল দিয়ে gate জোড়ো (6 V-এ তোমার কিছু হয় না): [minus:− এর সাথে], [plus:+ এর সাথে]। তারপর [leak:gate থেকে − এ 10 kΩ] দাও, আর আবার আঙুল দিয়ে দেখো।",
        ],
        ask: "বাতি কী করবে?",
        options: ["নিভে যাবে", "জ্বলতেই থাকবে", "আলো অর্ধেক হবে"],
        right: 1,
        replies: [
          "না, জ্বলতেই থাকে। Charge এখনো পাতে বসে আছে, কারণ তারের সাথে ওর বেরোনোর একমাত্র পথটাও গেছে। আঙুল দিয়ে current খুব কম যায়, কিন্তু যেটুকু charge সে আনে বা নেয়, তাতেই এটা বদলায়। আঙুল যত আনে, 10 kΩ তার চেয়ে অনেক দ্রুত সরায়: তখন বাতি নিশ্চিত বন্ধ।",
          "ঠিক। Charge এখনো পাতে বসে আছে, কারণ তারের সাথে ওর বেরোনোর একমাত্র পথটাও গেছে। আঙুল দিয়ে current খুব কম যায়, কিন্তু যেটুকু charge সে আনে বা নেয়, তাতেই এটা বদলায়। আঙুল যত আনে, 10 kΩ তার চেয়ে অনেক দ্রুত সরায়: তখন বাতি নিশ্চিত বন্ধ।",
          "না, পুরোই জ্বলে। Charge এখনো পাতে বসে আছে, কারণ তারের সাথে ওর বেরোনোর একমাত্র পথটাও গেছে। আঙুল দিয়ে current খুব কম যায়, কিন্তু যেটুকু charge সে আনে বা নেয়, তাতেই এটা বদলায়। আঙুল যত আনে, 10 kΩ তার চেয়ে অনেক দ্রুত সরায়: তখন বাতি নিশ্চিত বন্ধ।",
        ],
        remember: "যে gate কিছুর সাথে জোড়া নেই, সে শেষ হুকুমটাই ধরে রাখে, যতক্ষণ কেউ না ছোঁয়। তাই প্রতিটা gate থেকে − এ 10 kΩ।",
        aside: ["এতে pin-এর অসুবিধা হয় না? আর gate কখন খোলা থাকে?", "প্রায় না। Gate-এর পাশ কাটিয়ে, 10 kΩ দিয়ে − এ যায় 5 ÷ 10000 = 0.0005 A, আধা mA। Pin সেটা সহজেই দেয়।", "Brain চালু হওয়ার সময় একটুক্ষণ ওর pin-গুলো কিছুর সাথেই জোড়া থাকে না। 10 kΩ না থাকলে robot তখন নিজে নিজে চলতে শুরু করতে পারে।", "খোলা gate কতক্ষণ charge ধরে রাখবে, সে কথা কেউ দেয় না: কয়েক second, বা কয়েক minute। একটু একটু করে সবসময়ই চুঁইয়ে যায়।"],
      },
      {
        name: "Threshold",
        title: "Gate-এ কত volt লাগে?",
        lines: ["Gate-এর volt আস্তে আস্তে বাড়াও:"],
        sliders: { gate: "Gate-এর volt" },
        after: [
          "2 V পর্যন্ত কিছুই হয় না। 2.1 V-এ পথ প্রায় আধা খোলা, আর 2.2 V-এ বাতি পুরো পায়, 0.5 A।",
          "যেখানে শুরু, সেটা <b>threshold</b>, data sheet-এ <b>VGS(th)</b>। একেকটার একেক জায়গায়। এটা একটা IRLZ44N, আর maker শুধু বলে: 1 থেকে 2 V-এর মাঝে, ধূসর জায়গাটা। আমাদেরটার শুরু 2-এ।",
          "আর “শুরু” মানে 0.25 mA চলে। বাতি নেয় তার 2000 গুণ।",
        ],
        remember: "threshold-এ MOSFET খুলতে শুরু করে মাত্র। পুরো খুলতে আরো volt লাগে।",
      },
      {
        name: "আধা খোলা",
        title: "সবচেয়ে গরম হয় কখন?",
        lines: [
          `ওর heat হলো ওর ওপরের volt, গুণ ভেতরের current: হলুদ <a href="${POWER}?bn#learn-3">area</a>-টা। বন্ধ থাকলে পুরো 6 V ওর ওপর। খোলা থাকলে সেটা বাতির। Gate-এ volt কম হলে দুজনে ভাগ করে নেয়, আর current-ও কম যায়: আধা খোলা।`,
          "উত্তর দেওয়ার পর তিনটাই দেখো: [off:বন্ধ], [half:আধা খোলা], [on:পুরো খোলা]।",
        ],
        ask: "কখন সবচেয়ে গরম?",
        options: ["বন্ধ", "আধা খোলা", "পুরো খোলা"],
        right: 1,
        replies: [
          "না। বন্ধ থাকলে 6 V আছে, কিন্তু current নেই: 6 V × 0 A = 0 W। আধা খোলায় অর্ধেক volt গুণ অর্ধেক current, 3 V × 0.25 A = 0.75 W। Data sheet বলে প্রতি W-এ 62 °C, তাই সে ঘরের চেয়ে 47 °C বেশি গরম হয়।",
          "ঠিক। আধা খোলায় অর্ধেক volt গুণ অর্ধেক current, 3 V × 0.25 A = 0.75 W। Data sheet বলে প্রতি W-এ 62 °C, তাই সে ঘরের চেয়ে 47 °C বেশি গরম হয়। বন্ধ থাকলে current নেই, পুরো খোলায় volt প্রায় নেই: heat-ও নেই।",
          "না। পুরো খোলায় current আছে, কিন্তু volt প্রায় নেই: 0.0125 V × 0.5 A = 0.006 W। আধা খোলায় অর্ধেক volt গুণ অর্ধেক current, 3 V × 0.25 A = 0.75 W। Data sheet বলে প্রতি W-এ 62 °C, তাই সে ঘরের চেয়ে 47 °C বেশি গরম হয়।",
        ],
        remember: "বন্ধ মানে ঠান্ডা, পুরো খোলা মানে ঠান্ডা, আধা খোলা মানে গরম। তাই gate-কে যথেষ্ট volt দাও।",
        aside: ["Load আরো বড় হলে?", "আধা খোলা মানে battery-র অর্ধেক volt, গুণ load-এর অর্ধেক current। 6 V-এ 5 A-র load হলে 3 V × 2.5 A = 7.5 W। ঠান্ডা করার কিছু না থাকলে MOSFET পুড়ে যায়।"],
      },
      {
        name: "ছোট্ট resistor",
        title: "পুরো খোলা মানে খুব ছোট একটা resistor",
        lines: ["পুরো খোলা থাকলে D থেকে S-এর পথটা একটা ছোট resistor-এর মতো। ওর নাম <b>RDS(on)</b>। Gate-এ 5 V থাকলে এখানে সেটা বড়জোর 0.025 Ω। Current বাড়াও:"],
        sliders: { amps: "Current" },
        sum: [["{amps} A × 0.025 Ω = {volts} V", "ওর ওপর দাঁড়ায়"], ["{volts} V × {amps} A = {watts} W", "ওর heat"], ["{watts} W × 62 °C = {warmer} °C", "ঘরের চেয়ে বেশি গরম"]],
        after: [
          "প্রতি watt-এ 62 °C, বলে data sheet, খোলা বাতাসে রাখা MOSFET-এর জন্য। ভেতরে সে সয় 175 °C। 10 A-তে সে ঘরের চেয়ে 155 °C বেশি গরম হতো, সেটা বেশি। Data sheet-এর প্রথম পাতায় লেখা 47 A, তবে সেটা শুধু ওকে 25 °C-এ ঠান্ডা রাখলে।",
        ],
        remember: "এখানেও current দ্বিগুণ হলে heat চার গুণ।",
        aside: ["গরম হলেও কি 0.025 Ω থাকে?", "না। 100 °C-এ সেটা প্রায় দেড় গুণ, তাই heat এই হিসাবের চেয়ে একটু বেশি হয়। হাতে কিছুটা রেখে হিসাব করো।"],
      },
      {
        name: "কোনটা কিনবে",
        title: "কোনটা কিনবে?",
        lines: [
          "তিনটা data sheet: [logic:IRLZ44N], [plain:IRFZ44N], [small:AO3400A]। আর brain দেয় [v5:5 V] বা [v33:3.3 V]। <b>VGS</b> মানে gate আর source-এর মাঝের volt।",
          "<b>1:</b> Maker কত volt-এ RDS(on) মেপেছে? কোনো সারিতে তোমার brain-এর volt বা তার কম থাকলে, পুরো খুলবে বলে কথা দেওয়া: volt বেশি হলে পথ শুধু আরো চওড়া হয়। হলুদ সারিটা তোমার। <b>2:</b> তখন বড়জোর এত ohm। <b>3:</b> gate বড়জোর এত volt সয়।",
          "এমন সারি না থাকলে কেউ কথা দেয়নি। তোমার টেবিলে হয়তো চলবে, কিন্তু একই প্যাকেটের পরেরটা হয়তো আধা খোলা থাকবে।",
          "<b>VGS(th)</b> হলো threshold, যেখানে 250 µA চলে, মানে 0.25 mA। IRFZ44N 2 V থেকেই শুরু হতে পারে, তবু 5 V-এর brain-এর জন্য কেউ ওর কথা দেয় না। যার 5 V বা কমে সারি আছে, তাকে বলে <b>logic level</b>।",
        ],
        remember: "তোমার brain-এর volt বা তার কমে RDS(on)-এর একটা সারি খোঁজো। Threshold সেটা বলে না।",
        aside: ["AO3400A কি breadboard-এ বসে?", "এমনিতে না: মাত্র 3 mm, board-এ ঝালাই করার জন্য বানানো। লম্বা পা-ওয়ালাদের সবচেয়ে নিচের সারি বেশির ভাগ সময় 4 বা 4.5 V-এ। 3.3 V-এর brain হলে এমন ছোট MOSFET লাগানো তৈরি board খোঁজো।"],
      },
      {
        name: "কোথা থেকে volt?",
        title: "তার তো লাগানো। বাতি জ্বলে না কেন?",
        lines: [
          "এই brain-এর নিজের আলাদা battery। Pin দেয় 5 V, gate-এর তারও লাগানো, তবু বাতি অন্ধকার।",
          `Gate শুধু বোঝে সে source-এর চেয়ে কত volt ওপরে। Pin আছে নিজের battery-র − এর 5 V ওপরে। সেটা source-এর কত ওপরে? <a href="${GROUND}?bn#learn-4">কেউ বলতে পারে না</a>, কারণ দুই battery-কে কিছু জোড়েনি।`,
          "[ground:− থেকে − এ একটা তার]: এবার gate source-এর 5 V ওপরে, বাতি জ্বলে।",
        ],
        remember: "gate-এর volt গোনা হয় source থেকে। তাই brain-এর − আর battery-র − জুড়ে দাও।",
      },
      {
        name: "ওপরে না নিচে",
        title: "বাতি MOSFET-এর ওপরে, না নিচে?",
        lines: [
          "Pin দেয় 5 V। [above:বাতি ওপরে]: source আছে − এ, মানে 0 V-এ। তাই gate তার 5 V ওপরে, MOSFET পুরো খোলা।",
          "[below:বাতি নিচে]: current চলতেই বাতিতে volt পড়ে, আর তাতে source ওপরে উঠে যায়। সে যত ওঠে, gate থেকে source-এ volt তত কমে, পথও তত ছোট হয়। থামে গিয়ে সেখানে, যেখানে 2.1 V বাকি। Slider-এ দেখেছ, সেটা আধা খোলা। তাই source থাকে 5 − 2.1 = 2.9 V-এ।",
          "6 V-এর 2.9 পায় বাতি, তাই চলে 2.9 ÷ 12 = 0.24 A। MOSFET-এর ওপর বাকি 3.1 V: 3.1 V × 0.24 A, প্রায় 0.75 W। আবার গরম।",
        ],
        remember: "বাতি বসে + আর drain-এর মাঝে। Source যায় সোজা − এ।",
        aside: ["কিন্তু যদি + এর দিকেই switch লাগে?", `তাহলে gate-এর battery-র চেয়েও বেশি volt লাগে। <a href="${BRIDGE}?bn#learn-9">Motor driver</a>-এর দুটো switch ওপরে থাকে, ওদের জন্য বাড়তি volt chip নিজেই বানায়। নয়তো নেওয়া হয় p-channel MOSFET।`],
      },
      {
        name: "ভেতরে একটা diode",
        title: "উল্টো বসালে কখনো বন্ধ হয় না",
        lines: [
          "Pin দেয় 0 V, বাতি অন্ধকার, যেমন হওয়ার কথা। এবার [turned:MOSFET উল্টে দাও]: S ওপরে, D নিচে। বাতি জ্বলে, আর কোনো pin তাকে নেভাতে পারে না।",
          "কারণ এমন প্রতিটা MOSFET-এর ভেতরে একটা diode-ও থাকে। বানানোর সময় সেটা নিজে থেকেই তৈরি হয়, নাম <b>body diode</b>। সে S থেকে D-তে current যেতে দেয়।",
          "সোজা বসালে সে বন্ধ, কারণ current আসে D থেকে। উল্টো বসালে খোলা, আর নিজের জন্য রাখে প্রায় 0.7 V। তাই যায় (6 − 0.7) ÷ 12 = 0.44 A।",
        ],
        remember: "MOSFET আটকায় শুধু D থেকে S-এর দিকে। S থেকে D-তে ওর diode সবসময় current যেতে দেয়।",
      },
      {
        name: "আরো ভালো পাহারা",
        title: "যে পাহারা প্রায় কিছুই খায় না",
        lines: [
          `<a href="${DIODE}?bn#learn-9">পাহারার diode</a> খায় 0.6 V। 2 A-তে সেটা 1.2 W heat। MOSFET এটা আরো ভালো পারে, ইচ্ছা করে উল্টো বসালে: − এর তারে, S robot-এর দিকে, gate + এ।`,
          "[begins:প্রথম মুহূর্তে] current যায় ভেতরের diode দিয়ে, আর source থাকে 0.7 V-এ। তাই gate ওর 5.3 V ওপরে, আর পথ খোলে। খোলা পথে current দুই দিকেই যায়। বাকি থাকে শুধু 2 A × 0.025 Ω = 0.05 V: 0.1 W।",
          "[reversed:Battery উল্টে দাও]: gate এখন − এ, তাই পথ বন্ধ, আর diode উল্টো। কিছু চলে না। (Gate পায় পুরো battery-টা: সে সয় 16 V।)",
          "বাকি রইল motor। বন্ধ করলেই ওর coil বানায় একটা <b>spike</b>: এক পলকের জন্য battery-র চেয়ে অনেক বেশি volt, তাতে MOSFET মরতে পারে। বাঁচার উপায় পরের lesson-এ, “Flyback diode”।",
        ],
        remember: "− এর তারে উল্টো বসানো MOSFET পাহারা দেয় প্রায় বিনা খরচে।",
        sources: [
          `সারিগুলো, threshold আর সীমা, প্রতি W-এ 62 °C, 175 °C, 47 A, আর G, D, S এই ক্রম: maker-দের data sheet, <a href="${LOGIC}">IRLZ44N</a>, <a href="${PLAIN}">IRFZ44N</a> (দুটোই Infineon) আর <a href="${SMALL}">AO3400A</a> (Alpha & Omega)।`,
          "Gate-এর volt আর current-এর রেখা: IRLZ44N-এর graph থেকে পড়া, typical, 25 °C-এ। সেই graph শুরু 1 A আর 2.24 V থেকে। তার নিচের অংশ, মানে আমাদেরটা যে 2 V-এ শুরু হয়, রেখাটা টেনে নেওয়া, মাপা নয়। তোমারটা 1 V পর্যন্ত আগে শুরু হতে পারে।",
          `RDS(on)-এর সবচেয়ে নিচের সারি খোঁজা, আর gate থেকে − এ resistor: <a href="${GUIDE}">Spence Konde</a>। খোলা gate আর 10 kΩ: <a href="${FORUM}">Arduino forum</a>। Gate, কাচের স্তর আর ভেতরের diode: <a href="${WIKI}">Wikipedia</a>।`,
          `− এর তারে পাহারা: <a href="${TI}">Texas Instruments</a>। ওপরের switch-এর বাড়তি volt: <a href="${DRIVER}">DRV8833</a> chip। Spike: <a href="${SPIKE}">Wikipedia</a>। এক pin থেকে 20 mA: <a href="${UNO}">Arduino Uno-র একটা পাতা</a>।`,
          "ধরে নেওয়া: বাতির 0.5 A (ঠান্ডা থাকলে এক পলক বেশি নেয়), pin কত দ্রুত নষ্ট হয়, 2 A-র robot, আর বড় diode-এর 0.6 V। ভেতরের diode-এর 0.7 V হলো 1 A-এ AO3400A-র মাপ, IRLZ44N-এর জন্যও সেটাই ধরা।",
          "বাকি সব A, V, W আর °C: হিসাব করা।",
        ],
      },
    ],
    practice: [
      {
        name: "কোন circuit",
        ask: "কোন circuit-এ pin বাতিটা জ্বালাতে আর নেভাতে পারে?",
        how: "Cross দেওয়া গোলটা বাতি। MOSFET-এর চিহ্নে gate-এর তার ঢোকে source-এর দিক দিয়ে।",
        options: ["A", "B", "C", "D"],
        right: 1,
        replies: [
          "না। A-তে বাতি source-এর নিচে। বাতির volt source-কে ওপরে তোলে, তাই আলো হয় কম, আর MOSFET গরম হয়।",
          "ঠিক। বাতি + আর drain-এর মাঝে, source সোজা − এ, আর brain ও battery-র − একটাই।",
          "না। C-তে MOSFET উল্টো। Pin যা-ই বলুক, ভেতরের diode সবসময় current যেতে দেয়।",
          "না। D-তে brain-এর − আর battery-র − জোড়া নেই। তাই gate আর source-এর মাঝে কত volt, কেউ বলতে পারে না।",
        ],
      },
      {
        name: "তিন robot",
        ask: "তিনটা robot, program একই, MOSFET-ও একই নামের। তবু আলো তিন রকম কেন?",
        how: "তিনটা brain-ই IRFZ44N-এর gate-এ দেয় 3.3 V। ওর data sheet বলে: threshold 2 থেকে 4 V, আর RDS(on) শুধু 10 V-এ।",
        options: ["বাতি তিনটা এক না", "Brain তিনটার গতি এক না", "একেকটা MOSFET একেক volt-এ খুলতে শুরু করে"],
        right: 2,
        replies: [
          "না, তিনটাই এক: 12 Ω। Data sheet কোন কথাটা দেয়নি, সেটা দেখো।",
          "না। তিনটাই 3.3 V দেয় আর ধরে রাখে। গতিতে কিছু আসে যায় না।",
          "ঠিক। 1 নম্বর শুরু হয় 3.6 V-এ, তাই 3.3 V-এ কিছু হয় না। 2 নম্বর ঠিক আধা খোলা, গরমও হয়। 3 নম্বর শুরু হয় 2.5 V-এ, তাই খোলা, ভাগ্য ভালো বলে। 3.3 V-এর brain-এ এমন MOSFET নাও, যার 2.5 V-এ সারি আছে।",
        ],
      },
      {
        name: "কত heat",
        ask: "এই MOSFET-এ কত watt heat?",
        how: "সে পুরো খোলা, RDS(on) 0.025 Ω, আর ভেতর দিয়ে যায় 4 A।",
        unit: "W",
        replies: {
          right: "ঠিক। ওর ওপর দাঁড়ায় 4 × 0.025 = 0.1 V, আর 0.1 V × 4 A = 0.4 W। খোলা বাতাসে সে ঘরের চেয়ে 0.4 × 62 = 25 °C বেশি গরম হয়।",
          volts: "না, এটা ওর ওপরের volt। আরেকবার current দিয়ে গুণ করলে watt।",
          squares: "না, এটা শুধু 4 × 4। এবার 0.025 Ω দিয়ে গুণ করো।",
          battery: "না, এটা সব মিলিয়ে load-এর। MOSFET-এর ওপর 6 V না, শুধু 4 A × 0.025 Ω।",
          milli: "এটা mW-এ। 1000 দিয়ে ভাগ করো।",
          wrong: "না। আগে ওর ওপরের volt: 4 × 0.025। তারপর সেটা গুণ 4 A।",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "কখনো নেভে না",
        ask: "Pin দেয় 0 V, তবু বাতি জ্বলে। দোষ কোথায়?",
        how: "Meter-এর কালো probe battery-র − এ। Gate-এ দেখায় 0 V। আর MOSFET-এর ওপর 0.7 V।",
        options: ["Gate খোলা, charge ধরে রেখেছে", "ওর RDS(on) বেশি", "MOSFET উল্টো বসানো", "Brain-এর − জোড়া নেই"],
        right: 2,
        replies: [
          "না। তাহলে gate-এ এখনো volt থাকত। Meter ওখানে দেখায় 0 V।",
          "না। Ohm বেশি হলে আলো কমে। বাতি জ্বালিয়ে রাখে না।",
          "ঠিক। 0.7 V হলো diode-এর volt, ভেতরের ওই diode-টার। সে খোলে শুধু current S দিয়ে ঢুকলে। ছবিতে MOSFET ঘুরিয়ে সোজা করা হলো: বাতি নিভল, আর পুরো 6 V এখন MOSFET-এর ওপর।",
          "না। Battery-র − থেকে গুনে meter gate-এ দেখায় 0 V। তার মানে “বন্ধ” হুকুমটা ঠিকই পৌঁছায়।",
        ],
      },
    ],
    build: [
      {
        name: "কী কী লাগবে",
        title: "কী কী লাগবে",
        warning: "এতে motor লাগাবে না: ওর spike-এ MOSFET মরতে পারে। আর current চলার সময় 22 Ω ছোঁবে না, সে প্রায় 75 °C গরম হয়।",
        lines: [
          "নতুন হলো MOSFET। IRLZ44N বা IRFZ44N, যেটা পাও: গা আর পা একই রকম। একটা শুরু হয় 1 থেকে 2 V-এ, অন্যটা 2 থেকে 4 V-এ। Maker-দের graph বলে, 6 V-এ এখানকার 0.27 A-র জন্য দুটোর পথই যথেষ্ট খোলা। (IRFZ44N-এর জন্য এটা কথা দেওয়া নয়: ওখানে ওর সারি নেই।)",
          "আরো নতুন: সাদা একটা 22 Ω, 5 W-এর resistor (18 থেকে 33 Ω হলেও চলে), আর ছোট একটা 10 kΩ: বাদামি, কালো, কমলা (তার বদলে 1000 Ω-ও চলে)। 6 V-এ 22 Ω নেয় 0.27 A আর 1.6 W। চারটা AA সেটা সহজেই দেয়।",
          "MOSFET-এর পা 1 mm পর্যন্ত চওড়া, গর্ত 0.7-এর জন্য বানানো। সোজা করে আস্তে চাপ দাও। না ঢুকলে প্রতিটা পায়ে একটা crocodile clip-ওয়ালা তার লাগাও, আর ওর অন্য মাথায় একটা সাধারণ তার।",
          "হাতের static-এ gate মরতে পারে। আগে পানির কল বা বড় কোনো ধাতু ছুঁয়ে নাও।",
        ],
      },
      {
        name: "আঙুল ছাড়া switch",
        title: "একটা তার LED জ্বালায় আর নেভায়",
        lines: ["সব বসবে board-এর নিচের অর্ধেকে, rail-ও নিচের। আগে লেখো MOSFET-এর ওপরের volt, বন্ধ আর খোলা। (নিভে থাকলেও LED রাখে 1 থেকে 2 V।)"],
        warning: "Battery-র দুই তার যেন কখনো একে অন্যকে না ছোঁয়।",
        ticks: [
          "MOSFET, লেখা তোমার দিকে: G E6-এ, D E7-এ, S E8-এ।",
          "Source: A8 থেকে − rail-এ একটা তার।",
          "LED: খাটো পা D7-এ, লম্বা পা D12-এ। 330 Ω: B12, B17।",
          "তার: A17 থেকে + rail-এ, আর gate, C6, থেকে − rail-এ।",
          "Holder: + তার + rail-এ, − তার − rail-এ, battery শেষে।",
          "Meter V-তে: লাল D7-এর পায়ে, কালো − rail-এ: “বন্ধ”।",
          "Gate-এর তার − rail থেকে + rail-এ: LED জ্বলে। আবার মাপো: “খোলা”।",
        ],
        ask: "খোলা থাকলে ওর ওপর",
        unit: "V",
        replies: {
          right: "ভালো। খোলা থাকলে ওর ওপর প্রায় কিছুই না। বন্ধ থাকলে ছিল 4 থেকে 6 V, প্রায় পুরো battery (LED নিজের জন্য একটু রাখে)। ঠিক একটা switch-এর মতো।",
          part: "এটা মাঝামাঝি: পুরো খোলেনি। Gate-এর তার কি সত্যিই + rail-এ? G আর S অদলবদল হয়নি তো?",
          off: "তাহলে সে বন্ধ। LED কি জ্বলে? না জ্বললে: gate-এর তারের এক মাথা + rail-এ, অন্যটা C6-এ থাকার কথা।",
          wrong: "এটা battery-র চেয়েও বেশি। Dial কি V-তে?",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "খোলা gate",
        title: "তোমার আঙুল কি ওকে চালাতে পারে?",
        lines: ["LED জ্বলছে। Gate-এর তার বাতাসে ঝুললে সে কী করবে? তার ধরবে plastic-এ।"],
        warning: "বাড়তি দুই তারের মাথা যেন না ছোঁয়: সেটা short circuit।",
        ticks: [
          "বাড়তি দুই তার + rail আর − rail-এ, অন্য মাথা খোলা।",
          "Gate-এর তার + rail থেকে তুলে নাও। মাথাটা খোলা থাক।",
          "এক আঙুলে জোড়ো ওর মাথা আর − এর তার: LED নেভে।",
          "এবার + এর তার: LED জ্বলে। আঙুল সরাও।",
          "10 kΩ: এক পা B6-এ, অন্য পা − rail-এ: LED নেভে।",
          "আবার আঙুল আর + এর তার: এবার কিছুই হয় না।",
        ],
        ask: "Gate-এর তার খোলা ছিল, কেউ ছোঁয়নি। LED তখন কী করল?",
        options: ["জ্বলতেই থাকল", "সাথে সাথে নিভল", "কাঁপতে থাকল"],
        right: 0,
        replies: [
          "ঠিক, charge বেরোনোর পথ পায়নি। 10 kΩ না থাকলে একটা robot-ও এমন করতে পারে: brain বন্ধ, তবু সে চলছেই।",
          "তাহলে charge কোথাও পথ পেয়েছে: আঙুল দিয়ে, বা ভেজা board দিয়ে। হাত মুছে নাও, তার plastic-এ ধরো, আরেকবার দেখো।",
          "এটাও হয়: খোলা gate বাতাসে যা পায় ধরে, যেমন দেয়ালের তার থেকে। 10 kΩ দিলে থেমে যায়।",
        ],
      },
      {
        name: "আরো বড় current",
        title: "0.27 A, তবু ঠান্ডা",
        lines: ["এবার LED আর 330 Ω-এর জায়গায় 22 Ω। আগে লেখো: (6 V ÷ 22 Ω) × 0.025 Ω, মানে MOSFET-এর ওপর কত volt দাঁড়াবে?"],
        warning: "22 Ω গরম হয়। ওকে board থেকে এক আঙুল ওপরে রাখো, আর ছোঁবে না।",
        ticks: [
          "একটা battery খোলো। LED, 330 Ω আর বাড়তি তার তোলো।",
          "22 Ω বসাও D7 আর D17-এ।",
          "Gate-এর খোলা মাথা + rail-এ দাও। Battery ফেরাও।",
          "লাল 22 Ω-এর D7-এর পায়ে, কালো − rail-এ। লিখে রাখো।",
          "MOSFET-এর ধাতুর পিঠটা এক পলক ছোঁও: ঠান্ডা।",
          "একটা battery খুলে নাও।",
        ],
        ask: "MOSFET-এর ওপর",
        unit: "V",
        replies: {
          right: "ভালো। হিসাবে 0.007 V, meter 20-এ থাকলে দেখায় 0.01 বা 0.00। 0.007 V × 0.27 A = 0.002 W: তাই সে ঠান্ডা। তোমারটা 0.02 বা 0.05 দেখালে সেটা তার আর গর্ত থেকে, ওদেরও এক ohm-এর একশো ভাগের কয়েক ভাগ আছে।",
          part: "খোলা MOSFET-এর জন্য এটা বেশি। Gate-এর তার কি + rail-এ, আর G কি E6-এ?",
          off: "তাহলে সে বন্ধ, নয়তো পথ কোথাও কাটা। + rail-এ gate-এর তার আর A8-এর তারটা দেখো।",
          wrong: "এটা battery-র চেয়েও বেশি। Dial কি V-তে?",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "আধা খোলা",
        title: "আধা খোলা: গরমটা টের পাও",
        lines: [
          "এবার gate তার volt পাবে drain থেকে। MOSFET বেশি খুললে ওখানে volt কমে, তাই সে নিজেকে আধা খোলায় ধরে রাখে।",
          "সে থামে যেখানে শুরু তার একটু ওপরে: IRLZ44N-এ প্রায় 2 V, IRFZ44N-এ প্রায় 4 V। 2 V হলে (6 − 2) ÷ 22 = 0.18 A, আর 2 V × 0.18 A = 0.4 W, ঘরের চেয়ে 25 °C পর্যন্ত বেশি গরম। 4 V-এও প্রায় সমান।",
        ],
        warning: "গরমের দিনে ওর পিঠ 60 °C হতে পারে। ছোঁবে শুধু এক পলক। আঙুলে না সইলে সাথে সাথে একটা battery খুলে নাও। 22 Ω-ও গরম।",
        ticks: [
          "Gate-এর তার + rail থেকে C7-এ, মানে drain-এ। Battery ফেরাও।",
          "লাল D7-এর পায়ে, কালো − rail-এ। লিখে রাখো।",
          "এক minute পরে ধাতুর পিঠটা এক পলক ছোঁও: গরম।",
          "একটা battery খুলে নাও।",
        ],
        ask: "আধা খোলায় ওর ওপর",
        unit: "V",
        replies: {
          right: "ভালো। Current আগের চেয়েও কম, তবু সে গরম হলো। কারণ এখন ওর ওপর volt দাঁড়িয়ে। পরের screen-এ তোমার এই সংখ্যা দিয়ে হিসাব।",
          on: "তাহলে সে পুরো খোলা। Gate-এর তার কি এখনো + rail-এ? ওটা যাবে C7-এ।",
          off: "তাহলে সে বন্ধ। Gate-এর তারের এক মাথা C6-এ আর অন্যটা C7-এ আছে তো?",
          wrong: "আধা খোলার জন্য এটা বেশি কম বা বেশি বড়। Probe শক্ত করে চাপো, আর battery চারটা দেখো।",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "তোমার সংখ্যা কী বলে",
        title: "তোমার সংখ্যাটা কী বলে?",
        lines: ["এবার সব battery খুলে নাও। 22 Ω আরো কিছুক্ষণ গরম থাকে। Gate আর drain জোড়া ছিল, তাই gate-এও ছিল তোমার {own} V। (তোমারটা না লিখলে: 2.1 V।)"],
        sum: [["6 V − {own} V = {left} V", "22 Ω-এর ওপর"], ["{left} V ÷ 22 Ω = {amps} A", "current"], ["{own} V × {amps} A = {watts} W", "MOSFET-এর heat"]],
        after: ["মানে {own} V-এ যায় {amps} A। এবার একটা brain দেয় 3.3 V। ওখানে কোনো data sheet কথা দেয় না, কিন্তু এটাকে তুমি নিজে মেপেছ।"],
        ask: "3.3 V-এ তোমার এইটা কি 22 Ω পুরো চালু করবে?",
        options: ["হ্যাঁ", "না"],
        replies: [
          "ঠিক। 3.3 V তোমার সংখ্যার চেয়ে বেশ বেশি, আর slider-এ মাত্র 0.1 V বাড়াতেই পুরো current চলেছিল। তবে সেটা শুধু এইটার কথা। প্যাকেটের পরেরটা অন্য রকম হতে পারে, আর কেউ কথাও দেয়নি।",
          "না, করবে: 3.3 V তোমার সংখ্যার চেয়ে বেশ বেশি, আর slider-এ মাত্র 0.1 V বাড়াতেই পুরো current চলেছিল। তবে সাবধান হওয়াটা ঠিক: প্যাকেটের পরেরটার জন্য কেউ কথা দেয়নি।",
          "না। 3.3 V তোমার সংখ্যার চেয়ে কম, বা সামান্য বেশি, তাই সে বন্ধ বা আধা খোলা থাকবে। লাগবে এমন MOSFET, যার 2.5 V-এ সারি আছে।",
          "ঠিক। 3.3 V তোমার সংখ্যার চেয়ে কম, বা সামান্য বেশি: সে বন্ধ থাকত, নয়তো আধা খোলা আর গরম। লাগবে এমন MOSFET, যার 2.5 V-এ সারি আছে।",
        ],
        remember: "ছোট load-এই MOSFET গরম হলে আগে gate-এর volt মাপো।",
        sources: [
          `পায়ের মাপ, 0.4 থেকে 1 mm: <a href="${LOGIC}">IRLZ44N</a>-এর data sheet। গর্ত কিসের জন্য, 0.4 থেকে 0.7 mm: <a href="${BOARD}">BusBoard BB400</a>।`,
          `22 Ω-এর প্রায় 75 °C: <a href="${BLOCK}">TE-র একটা 5 W resistor</a>-এর graph থেকে পড়া, ওর তিন ভাগের এক ভাগ load-এ। তোমারটা আলাদা হতে পারে। 0.25 আর 1 A-এ AA battery: <a href="${CELLS}">Energizer</a>।`,
          `70 °C-এর বেশি গরম ধাতু ছোঁয়ামাত্র পোড়ায়: <a href="${BURNS}">গরম জিনিসের একটা standard</a>। Meter দিয়ে charge ধরে রাখা gate পাওয়া, আর আঙুলের static: <a href="${TEST}">Digi-Key</a>।`,
          "Build-এর সব মাপ 6 V দিয়ে হিসাব করা, maker-দের typical graph থেকে, আর 1 A (IRLZ44N) ও 9 A (IRFZ44N)-এর নিচের অংশ রেখাটা টেনে নেওয়া। বন্ধ থাকলে 4 থেকে 6 V: ধরে নেওয়া, কারণ একেক meter LED দিয়ে একেক রকম সামান্য current নেয়। কেউ এখনো এগুলো মেপে দেখেনি।",
        ],
      },
    ],
  },
  en: {
    title: "MOSFET",
    names: {
      brain: "Brain", lamp: "Lamp, 12 Ω", dead: "pin dead", drain: "drain", source: "source", gate: "gate", sign: "its sign", narrow: ["Narrow pipe", "= lamp"], thin: "second pipe = gate", fromPlus: "from +", fromMinus: "from −", own: "own battery",
      robot: "Robot", safe: "nothing flows", first: "through the diode", gateVolts: "Volts at the gate, V", current: "Current, A", threshold: "begins here", onPart: "Volts on it, V", ways: { off: "off", half: "half on", on: "fully on" },
      promise: "Promised: {ohms} Ω at most", none: "No row, no promise", brains: "at {volts} V from the brain", begins: "each part begins somewhere here", pin: "Pin", does: { below: "soft light, and hot", right: "on, off, on, off", turned: "never goes out", apart: "nothing sure" }, atGate: "at the gate", onIt: "on the MOSFET",
    },
    kit: { board: ["Breadboard", "where all is joined"], battery: ["Battery, 6 V", "four AA in a holder"], meter: ["Multimeter", "measures volts only"], led: ["LED", "red, 5 mm"], fet: ["MOSFET", "IRLZ44N or IRFZ44N"], wires: ["5 wires", "of any colour"], load: ["22 Ω, 5 W", "gets hot"], leak: ["10 kΩ", "at the gate"], ohms: ["330 Ω", "for the LED"] },
    learn: [
      {
        name: "A weak pin",
        title: "How does 20 mA switch on 500 mA?",
        lines: [
          "A robot's brain, its small computer, wants to switch on the headlamp. Each metal leg of it is a <b>pin</b>. A pin can give 5 V or 0 V, but 20 mA at most. The lamp takes 500 mA.",
          "[pin:Join the lamp straight to the pin]: that is 25 times too much, and the pin dies.",
          "Now [between:put a MOSFET between them]. The pin only gives the signal, and the lamp's current comes straight from the battery. Switch it: [signal:5 V at the pin].",
          "A <b>MOSFET</b> is a switch that is worked by volts, not by a finger. After this lesson you can join one up, choose the right one, and say why one gets hot.",
        ],
        remember: "the pin gives the signal, the battery gives the current.",
        aside: ["Where does the brain get its own power?", "From the same battery. A small part on its board makes 5 V, or 3.3 V, of the battery's 6. The pictures leave that out."],
      },
      {
        name: "Three legs",
        title: "Three legs, and no finger",
        lines: [
          "The picture looks inside. The way from the <b>drain</b>, D, to the <b>source</b>, S, is cut. Beside the gap lies a metal plate behind glass: the <b>gate</b>, G.",
          "[charged:Give the gate 5 V]. Charge gathers on the plate, the white dots. It cannot get through the glass. But behind the glass there is charge too, spread too thin to carry a current. The plate pulls it together, until it makes a path from D to S.",
          "[water:See it in water]: a tap that is opened by the pressure in a second pipe.",
          "On the right the real part. Writing towards you, legs down: G, D, S. In others the order may differ: look into the data sheet.",
        ],
        remember: "D is at the thing it <b>d</b>rives, S goes <b>s</b>traight to −, and G says <b>g</b>o.",
        aside: ["Is there one that works the other way round?", "Yes. The one here is an <b>n-channel</b> MOSFET, the usual kind. In a <b>p-channel</b> one all is turned round: its source sits at the +, and it opens when the gate is pulled down, below the source. It suits a switch on the + side. This lesson has only n-channel ones."],
      },
      {
        name: "An open gate",
        title: "Pull the wire off the gate: what now?",
        lines: [
          "The lamp is on. Into the gate no current flows, because the glass lets nothing through. In a moment its wire comes off and hangs in the air.",
          "When you have answered, join the gate with a finger (6 V do you no harm): [minus:to −], [plus:to +]. Then add [leak:10 kΩ from the gate to −], and try the finger again.",
        ],
        ask: "What does the lamp do?",
        options: ["Goes out", "Stays on", "Half as bright"],
        right: 1,
        replies: [
          "No, it stays on. The charge still sits on the plate, for with the wire its only way out is gone. A finger conducts very badly, but the little charge that it brings or takes is enough to change that. 10 kΩ lead charge away far faster than a finger brings it: then the lamp is off for sure.",
          "Right. The charge still sits on the plate, for with the wire its only way out is gone. A finger conducts very badly, but the little charge that it brings or takes is enough to change that. 10 kΩ lead charge away far faster than a finger brings it: then the lamp is off for sure.",
          "No, it stays fully on. The charge still sits on the plate, for with the wire its only way out is gone. A finger conducts very badly, but the little charge that it brings or takes is enough to change that. 10 kΩ lead charge away far faster than a finger brings it: then the lamp is off for sure.",
        ],
        remember: "a gate joined to nothing keeps its last order, until something touches it. So every gate gets 10 kΩ to −.",
        aside: ["Does that disturb the pin? And when is a gate ever open?", "Hardly. Past the gate, through the 10 kΩ to −, flow 5 ÷ 10000 = 0.0005 A, half a mA. The pin gives that easily.", "While a brain starts, its pins are joined to nothing for a moment. Without the 10 kΩ a robot might drive off then.", "How long such an open gate keeps its charge nobody promises: seconds, or minutes. A little always leaks away."],
      },
      {
        name: "Threshold",
        title: "How many volts does the gate need?",
        lines: ["Turn up the volts at the gate slowly:"],
        sliders: { gate: "Volts at the gate" },
        after: [
          "Up to 2 V nothing. At 2.1 V the way is about half open, and at 2.2 V the lamp has all it takes, 0.5 A.",
          "Where it begins is the <b>threshold</b>, <b>VGS(th)</b> in a data sheet. Each part has its own. For this one, an IRLZ44N, the maker only says: between 1 and 2 V, the grey band. Ours begins at 2.",
          "And “begins” means that 0.25 mA flow. The lamp takes 2000 times as much.",
        ],
        remember: "at the threshold a MOSFET only begins to open. To be on it needs more.",
      },
      {
        name: "Half on",
        title: "When does it get hottest?",
        lines: [
          `Its heat is the volts that stand on it, times the current through it: the yellow <a href="${POWER}?en#learn-3">area</a>. Off, all 6 V stand on it. On, the lamp has them. With too few volts at the gate the two share them, and less current flows: half on.`,
          "When you have answered, look at all three: [off:off], [half:half on], [on:fully on].",
        ],
        ask: "When is it hottest?",
        options: ["Off", "Half on", "Fully on"],
        right: 1,
        replies: [
          "No. Off there are 6 V, but no current: 6 V × 0 A = 0 W. Half on it is half the volts times half the current, 3 V × 0.25 A = 0.75 W. At 62 °C for each W, says the data sheet, it gets 47 °C warmer than the room.",
          "Right. Half on it is half the volts times half the current, 3 V × 0.25 A = 0.75 W. At 62 °C for each W, says the data sheet, it gets 47 °C warmer than the room. Off there is no current, and on hardly a volt: no heat.",
          "No. Fully on there is a current, but hardly a volt: 0.0125 V × 0.5 A = 0.006 W. Half on it is half the volts times half the current, 3 V × 0.25 A = 0.75 W. At 62 °C for each W, says the data sheet, it gets 47 °C warmer than the room.",
        ],
        remember: "off is cool, on is cool, half on is hot. So give the gate volts enough.",
        aside: ["And with a larger load?", "Half on means half the battery's volts, times half the load's current. With a load of 5 A on 6 V that is 3 V × 2.5 A = 7.5 W. Without cooling the part burns."],
      },
      {
        name: "A small resistor",
        title: "On, it is a very small resistor",
        lines: ["Fully on, D to S is like a small resistor, <b>RDS(on)</b>: here at most 0.025 Ω, with 5 V at the gate. Turn up the current:"],
        sliders: { amps: "Current" },
        sum: [["{amps} A × 0.025 Ω = {volts} V", "stand on it"], ["{volts} V × {amps} A = {watts} W", "are its heat"], ["{watts} W × 62 °C = {warmer} °C", "warmer than the room"]],
        after: [
          "62 °C for each watt, says the data sheet, for a part in the open air. Inside it bears 175 °C. With 10 A it would get 155 °C warmer than the room, too much. The sheet's first page says 47 A, but only for a part that is kept at 25 °C.",
        ],
        remember: "twice the current makes four times the heat, here too.",
        aside: ["Does it stay at 0.025 Ω when it gets hot?", "No. At 100 °C it is about one and a half times as much, so it makes a little more heat than this sum says. Leave some room."],
      },
      {
        name: "Which one to buy",
        title: "Which one do you buy?",
        lines: [
          "Three data sheets: [logic:IRLZ44N], [plain:IRFZ44N], [small:AO3400A]. And a brain with [v5:5 V] or [v33:3.3 V]. <b>VGS</b>: volts from gate to source.",
          "<b>1:</b> at how many volts has the maker measured RDS(on)? If a row has your brain's volts, or fewer, the part is promised to be on: more volts only open it wider. The yellow row is yours. <b>2:</b> so many ohms it then has, at most. <b>3:</b> so many volts its gate bears.",
          "No such row means no promise. It may work on your table, and be half on with the next one from the same bag.",
          "<b>VGS(th)</b> is the threshold, at 250 µA, which is 0.25 mA. The IRFZ44N's may begin at 2 V, yet nobody promises it for 5 V. With a row at 5 V or less a part is <b>logic level</b>.",
        ],
        remember: "look for a row of RDS(on) at your brain's volts or fewer. The threshold does not tell you.",
        aside: ["Can I put an AO3400A on a breadboard?", "Not as it is: it is 3 mm small and made to be soldered onto a board. Those with long legs mostly have their lowest row at 4 or 4.5 V. For a brain with 3.3 V look for a small board that has such a tiny MOSFET on it already."],
      },
      {
        name: "Volts from where?",
        title: "The wire is in. Why is the lamp dark?",
        lines: [
          "This brain has a battery of its own. Its pin gives 5 V, the wire to the gate is in, and still the lamp stays dark.",
          `A gate feels only how many volts it is above the source. The pin is 5 V above the − of its own battery. How high is that above the source? <a href="${GROUND}?en#learn-4">Nobody can say</a>, for nothing joins the two batteries.`,
          "[ground:A wire from − to −]: now the gate is 5 V above the source, and the lamp is on.",
        ],
        remember: "the gate's volts count from the source. So join the brain's − to the battery's −.",
      },
      {
        name: "Above or below",
        title: "Lamp above the MOSFET, or below?",
        lines: [
          "The pin gives 5 V. [above:Lamp above]: the source is at −, at 0 V. So the gate is 5 V above it, and the MOSFET is fully on.",
          "[below:Lamp below]: the current makes volts fall in the lamp, and that lifts the source. The higher it rises, the fewer volts are left from gate to source, and the less the way opens. It comes to rest where 2.1 V are left. That was half on, as you saw on the slider. So the source is at 5 − 2.1 = 2.9 V.",
          "The lamp gets 2.9 of the 6 V, so 2.9 ÷ 12 = 0.24 A flow. On the MOSFET stand the other 3.1 V: 3.1 V × 0.24 A, about 0.75 W. Hot again.",
        ],
        remember: "the lamp goes between + and drain. The source goes straight to −.",
        aside: ["And if I have to switch something on the + side?", `Then the gate needs more volts than the battery has. A <a href="${BRIDGE}?en#learn-9">motor driver</a> has two switches up there, and its chip makes the higher volts for them itself. Or one takes a p-channel MOSFET.`],
      },
      {
        name: "A diode inside",
        title: "Turned round, it is never off",
        lines: [
          "The pin gives 0 V, and the lamp is dark, as it should be. Now [turned:turn the MOSFET round]: S above, D below. The lamp shines, and no pin can put it out.",
          "For in every such MOSFET there is a diode too. It comes about by itself when the part is made, and is called the <b>body diode</b>. It lets current through from S to D.",
          "The right way round it is shut, for the current comes from D. Turned round it is open, and keeps about 0.7 V. So (6 − 0.7) ÷ 12 = 0.44 A flow.",
        ],
        remember: "a MOSFET only blocks from D to S. From S to D its diode always lets current through.",
      },
      {
        name: "The better guard",
        title: "A guard that takes almost nothing",
        lines: [
          `A <a href="${DIODE}?en#learn-9">diode as a guard</a> takes 0.6 V. At 2 A that is 1.2 W of heat. A MOSFET does it better, turned round on purpose: in the − wire, S towards the robot, its gate at +.`,
          "[begins:At the first moment] the current takes the diode inside, and the source is at 0.7 V. So the gate is 5.3 V above it, and the way opens, in both directions. Only 2 A × 0.025 Ω = 0.05 V are left: 0.1 W.",
          "[reversed:Turn the battery round]: the gate is at −, so the way is shut, and the diode is backwards. Nothing flows. (The gate gets the whole battery: it bears 16 V.)",
          "Still missing: a motor. Switched off, its coil makes a <b>spike</b>, for an instant far more volts than the battery. That can kill the MOSFET, so “Flyback diode” comes next.",
        ],
        remember: "a MOSFET as a guard costs almost no volts.",
        sources: [
          `The rows, thresholds and limits, 62 °C for each W, 175 °C, 47 A, and the order G, D, S: the makers' data sheets of the <a href="${LOGIC}">IRLZ44N</a>, the <a href="${PLAIN}">IRFZ44N</a> (both Infineon) and the <a href="${SMALL}">AO3400A</a> (Alpha & Omega).`,
          "The line of the current over the gate's volts: read from the graph of the IRLZ44N, typical, at 25 °C. That graph begins at 1 A and 2.24 V. What lies below, and so the 2 V at which ours begins, is its line drawn on, and not measured. Yours may begin up to 1 V earlier.",
          `Look for the lowest row of RDS(on), and a resistor from the gate to −: <a href="${GUIDE}">Spence Konde</a>. An open gate, and 10 kΩ: <a href="${FORUM}">Arduino forum</a>. The gate, the layer of glass and the diode inside: <a href="${WIKI}">Wikipedia</a>.`,
          `The guard in the − wire: <a href="${TI}">Texas Instruments</a>. The higher volts for the upper switches: the chip <a href="${DRIVER}">DRV8833</a>. The spike: <a href="${SPIKE}">Wikipedia</a>. 20 mA from a pin: <a href="${UNO}">a sheet of the Arduino Uno</a>.`,
          "Assumed: the lamp with its 0.5 A (while it is cold it takes more for an instant), how soon a pin dies, a robot with 2 A, and 0.6 V on a large diode. The 0.7 V of the diode inside is the AO3400A's at 1 A, taken for the IRLZ44N too.",
          "All other A, V, W and °C: computed.",
        ],
      },
    ],
    practice: [
      {
        name: "Which circuit",
        ask: "In which circuit can the pin switch the lamp on and off?",
        how: "The circle with a cross is the lamp. In the sign of the MOSFET the gate's wire comes in on the side of the source.",
        options: ["A", "B", "C", "D"],
        right: 1,
        replies: [
          "No. In A the lamp sits below the source. Its volts lift the source, so the lamp only glows, and the MOSFET gets hot.",
          "Right. The lamp is between + and drain, the source goes straight to −, and brain and battery share the −.",
          "No. In C the MOSFET is turned round. The diode inside lets the current through all the time, whatever the pin says.",
          "No. In D nothing joins the brain's − to the battery's −. So nobody can say how many volts there are between gate and source.",
        ],
      },
      {
        name: "Three robots",
        ask: "Three robots, one program, one kind of part: why three kinds of light?",
        how: "All three brains give 3.3 V to the gate of an IRFZ44N. Its data sheet says: threshold 2 to 4 V, and RDS(on) only at 10 V.",
        options: ["The lamps are not the same", "The brains are not equally fast", "Each MOSFET begins to open at other volts"],
        right: 2,
        replies: [
          "No, all three are the same: 12 Ω. Look at what the data sheet leaves open.",
          "No. All three give 3.3 V and leave it there. How fast they are does not matter.",
          "Right. Number 1 begins at 3.6 V, so 3.3 V do nothing. Number 2 is just half on, and gets hot. Number 3 begins at 2.5 V and is on, by luck. For a brain with 3.3 V take a part with a row at 2.5 V.",
        ],
      },
      {
        name: "How much heat",
        ask: "How many watts of heat are in this MOSFET?",
        how: "It is fully on, its RDS(on) is 0.025 Ω, and 4 A flow through it.",
        unit: "W",
        replies: {
          right: "Right. 4 × 0.025 = 0.1 V stand on it, and 0.1 V × 4 A = 0.4 W. In the open air it gets 0.4 × 62 = 25 °C warmer than the room.",
          volts: "No, those are the volts on it. Times the current once more, and it is watts.",
          squares: "No, that is only 4 × 4. Now times the 0.025 Ω.",
          battery: "No, that is what the load takes, all in all. In the MOSFET only 4 A × 0.025 Ω stand, not 6 V.",
          milli: "That is in mW. Divide by 1000.",
          wrong: "No. First the volts on it: 4 × 0.025. Then that times 4 A.",
          empty: "Write a number.",
        },
      },
      {
        name: "Never dark",
        ask: "The pin gives 0 V, and the lamp shines all the same. What is wrong?",
        how: "The meter's black probe is at the battery's −. At the gate it shows 0 V. On the MOSFET stand 0.7 V.",
        options: ["The gate is open and has kept its charge", "Its RDS(on) is too large", "It is in the wrong way round", "The brain's − is not joined"],
        right: 2,
        replies: [
          "No. Then there would still be volts at the gate. The meter shows 0 V there.",
          "No. Too many ohms make a lamp darker. They never keep it on.",
          "Right. 0.7 V are the volts of a diode, the one inside. It opens only when the current comes in at S. In the picture it is now the right way round: the lamp is out, and all 6 V stand on the MOSFET.",
          "No. The meter shows 0 V at the gate, counted from the battery's −. So the order “off” does arrive.",
        ],
      },
    ],
    build: [
      {
        name: "What you need",
        title: "What you need",
        warning: "No motor on it: its spike can kill the MOSFET. And keep off the 22 Ω while a current flows, it gets about 75 °C hot.",
        lines: [
          "New is the MOSFET. IRLZ44N or IRFZ44N, either will do: same case, same legs. One begins at 1 to 2 V, the other at 2 to 4 V. At 6 V the way is wide open in both for the 0.27 A here, by the makers' graphs. (For the IRFZ44N that is no promise: it has no row there.)",
          "New too: a white resistor of 22 Ω for 5 W (18 to 33 Ω will do), and a small one of 10 kΩ: brown, black, orange (or 1000 Ω instead). On 6 V the 22 Ω takes 0.27 A and 1.6 W. Four AA bear that easily.",
          "The MOSFET's legs are up to 1 mm wide, the holes are made for 0.7. Push it in straight and slowly. If it will not go, bite each leg with a crocodile clip lead, with a wire at its far end.",
          "Static from your hand can kill a gate. First touch a water tap or other large metal.",
        ],
      },
      {
        name: "A switch without a finger",
        title: "A wire switches the LED",
        lines: ["All goes into the board's lower half, the rails too. First write the volts on the MOSFET, off and on. (Even dark, an LED keeps 1 to 2 V.)"],
        warning: "Never let the two leads of the battery touch each other.",
        ticks: [
          "MOSFET, writing towards you: G in E6, D in E7, S in E8.",
          "The source: a wire from A8 to the − rail.",
          "LED: short leg in D7, long leg in D12. 330 Ω: B12, B17.",
          "Wires: A17 to the + rail, and the gate, C6, to the − rail.",
          "Holder: + to the + rail, − to the − rail, batteries last.",
          "Meter on V: red on the D7 leg, black in the − rail: “off”.",
          "The gate's wire from the − rail to the + rail: the LED shines. Measure again: “on”.",
        ],
        ask: "On, the MOSFET has",
        unit: "V",
        replies: {
          right: "Good. On, hardly a volt stands on it. Off it should have been 4 to 6 V, almost the whole battery (the LED keeps a little for itself). Just like a switch.",
          part: "Something in between: it is not fully on. Is the gate's wire really in the + rail? And are G and S not mixed up?",
          off: "So it is off. Does the LED shine? If not: the gate's wire belongs into the + rail, its other end into C6.",
          wrong: "That is more than the battery has. Is the dial on V?",
          empty: "Write a number.",
        },
      },
      {
        name: "The open gate",
        title: "Can your finger switch it?",
        lines: ["The LED is on. What will it do when the gate's wire hangs free? Hold wires by the plastic."],
        warning: "The spare wires' free ends must not touch: a short circuit.",
        ticks: [
          "Spare wires into the + rail and the − rail, other ends free.",
          "Pull the gate's wire out of the + rail. Its end stays free.",
          "One finger joins its end to the wire from −: LED off.",
          "The same with the wire from +: LED on. Let go.",
          "10 kΩ into B6 and into the − rail: LED off.",
          "Finger and + once more: nothing happens now.",
        ],
        ask: "The gate's wire was out, and nobody touched it. What did the LED do?",
        options: ["Stayed on", "Went out at once", "Flickered"],
        right: 0,
        replies: [
          "Right, the charge had no way out. Without the 10 kΩ a robot might do the same: go on driving, though its brain has long been off.",
          "Then its charge found a way out: over a finger, or over a damp board. Dry your hands, hold the wire by its plastic, and try once more.",
          "That happens too: an open gate catches whatever is in the air, from the wires in the wall for example. With 10 kΩ it stops.",
        ],
      },
      {
        name: "A larger current",
        title: "0.27 A, and still cold",
        lines: ["Now the 22 Ω instead of LED and 330 Ω. First work out (6 V ÷ 22 Ω) × 0.025 Ω: so many volts will stand on the MOSFET."],
        warning: "The 22 Ω gets hot. Let it stand a finger's width above the board, and do not touch it.",
        ticks: [
          "One battery out. Take off LED, 330 Ω and spare wires.",
          "The 22 Ω into D7 and D17.",
          "The gate's free end into the + rail. Battery back in.",
          "Red on the 22 Ω's leg in D7, black in the − rail. Write it.",
          "Touch the MOSFET's metal back for a moment: cold.",
          "One battery out.",
        ],
        ask: "The MOSFET has",
        unit: "V",
        replies: {
          right: "Good. By the sum it is 0.007 V, and a meter on 20 shows 0.01 or 0.00 for it. 0.007 V × 0.27 A = 0.002 W: so it stays cold. If yours shows 0.02 or 0.05, that is from the wires and the holes, which have a few hundredths of an ohm too.",
          part: "Too much for a MOSFET that is on. Is the gate's wire in the + rail, and is G in E6?",
          off: "So it is off, or the way is open somewhere. Look at the gate's wire in the + rail, and at the wire from A8.",
          wrong: "That is more than the battery has. Is the dial on V?",
          empty: "Write a number.",
        },
      },
      {
        name: "Half on",
        title: "Half on: feel the heat",
        lines: [
          "Now the gate gets its volts from the drain. Opening further would leave fewer volts there, so it holds itself half on.",
          "It settles just above where it begins: near 2 V in an IRLZ44N, near 4 V in an IRFZ44N. With 2 V: (6 − 2) ÷ 22 = 0.18 A, and 2 V × 0.18 A = 0.4 W, up to 25 °C warmer than the room. With 4 V it is nearly as much.",
        ],
        warning: "On a hot day its back may reach 60 °C: touch it for a moment only. Too hot? A battery out at once. The 22 Ω is hot too.",
        ticks: [
          "The gate's wire from the + rail to C7, the drain's strip. Battery in.",
          "Red on the leg in D7, black in the − rail. Write it.",
          "After a minute touch the metal back briefly: warm.",
          "One battery out.",
        ],
        ask: "Half on it has",
        unit: "V",
        replies: {
          right: "Good. The current is even smaller than before, and still it got warm. This time volts stand on it. The next screen reckons with your number.",
          on: "So it is fully on. Is the gate's wire still in the + rail? It belongs into C7.",
          off: "So it is off. Is the gate's wire in C6 at one end and in C7 at the other?",
          wrong: "Too little or too much for half on. Press the probes on firmly, and look at the four batteries.",
          empty: "Write a number.",
        },
      },
      {
        name: "What your number says",
        title: "What does your number say?",
        lines: ["All batteries out now. The 22 Ω stays hot for a while. Gate and drain were joined, so your {own} V were at the gate too. (Without a number of yours: 2.1 V.)"],
        sum: [["6 V − {own} V = {left} V", "on the 22 Ω"], ["{left} V ÷ 22 Ω = {amps} A", "the current"], ["{own} V × {amps} A = {watts} W", "heat in the MOSFET"]],
        after: ["So {own} V let {amps} A through. Now a brain gives 3.3 V. No data sheet promises anything there, but this one you have measured."],
        ask: "With 3.3 V, does this one switch your 22 Ω fully on?",
        options: ["Yes", "No"],
        replies: [
          "Right. 3.3 V are clearly more than your number, and on the slider 0.1 V more was enough for the full current. But that holds for this one. The next one from the bag may differ, and nobody has promised it.",
          "No, it does: 3.3 V are clearly more than your number, and on the slider 0.1 V more was enough for the full current. But it is right to be careful: for the next one from the bag nobody has promised it.",
          "No. With 3.3 V, less than your number or hardly more, it stays shut or half on. It takes a part with a row at 2.5 V.",
          "Right. 3.3 V are less than your number, or hardly more: it would stay shut, or be half on and hot. It takes a part with a row at 2.5 V.",
        ],
        remember: "when a MOSFET gets hot at a small load, measure the volts at its gate first.",
        sources: [
          `The width of the legs, 0.4 to 1 mm: the data sheet of the <a href="${LOGIC}">IRLZ44N</a>. What the holes are made for, 0.4 to 0.7 mm: <a href="${BOARD}">BusBoard BB400</a>.`,
          `About 75 °C on the 22 Ω: read from the graph of <a href="${BLOCK}">a 5 W resistor by TE</a> at a third of its load. Yours may differ. AA cells at 0.25 and 1 A: <a href="${CELLS}">Energizer</a>.`,
          `Metal above 70 °C burns at once: <a href="${BURNS}">a standard on hot surfaces</a>. A meter finds a gate that has kept its charge, and static from a finger: <a href="${TEST}">Digi-Key</a>.`,
          "All readings of Build are computed for 6 V, from the makers' typical graphs, and the part of them below 1 A (IRLZ44N) and 9 A (IRFZ44N) is drawn on. 4 to 6 V when it is off: assumed, for each meter lets another tiny current through the LED. Nobody has measured any of it yet.",
        ],
      },
    ],
  },
};
