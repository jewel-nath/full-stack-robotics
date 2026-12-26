// Every word of this lesson, in both languages. The two say the same: whoever changes one changes the other.
//
//   [fuse:the fuse]   words that can be pressed: they do something in the picture
//   {count}           something that the picture gives back
//
// `right` names the reply that is right. In Practice 3 the lesson itself judges, because the fault is another one each time. `aside` is folded: a
// question that some will ask, and its answer.

const WIKI = "https://jewel-nath.github.io/robotics-wiki/wiki";
const FAULTS = `${WIKI}/guides/find-a-fault.html`;
const SHOPPING = `${WIKI}/lab-tools/measuring/multimeter.html`;
const MANUAL = "https://surplustronics.co.nz/product/TT1005/info-319.pdf?1377833039";
const PROJECTA = "https://bwinz.co.nz/document/Instruction%20Manual-DT830B.pdf";
const VELLEMAN = "https://cdn.velleman.eu/downloads/1/dvm831gbnlfresd.pdf";
const TESTED = "https://lygte-info.dk/review/DMMDT-830D%20UK.html";
const OPENED = "https://lygte-info.dk/review/DMMDT-830B%20UK.html";
const HACKADAY = "https://hackaday.com/2018/10/23/3-multimeter-teardown";
const FUSES = "https://dtsheet.com/doc/1473253/fuse-217-datasheet";
const MOTOR = "https://www.adafruit.com/product/3777";
const ENERGIZER = "https://data.energizer.com/pdfs/alkaline_appman.pdf";
const TIRED = "https://www.ti.com/lit/pdf/slva194";
const KILO = "https://learn.adafruit.com/multimeters/resistance";
const MAINS = "https://www.worldstandards.eu/electricity/plug-voltage-by-country/bangladesh/";
const SHOPS = ["https://www.citytechbd.com/dt830d-digital-multimeter-ac-dc-voltage", "https://electronics.com.bd/power-tools/dt830d-lcd-display-digital-multimeter-dc-ac-voltage-currenta-resistance-ohm-test"];

const whole = (letter, d) => `<span class="whole">${letter}<svg class="sign" viewBox="0 0 26 16" aria-hidden="true"><path d="${d}"/></svg></span>`; // a letter with the sign after it, never on two lines
const DC = whole("V", "M2 4H24M2 12H7M10.5 12H15.5M19 12H24"); // as on the dial of a meter: a straight line with dashes under it
const AC = whole("V", "M2 8C5 0 9 0 13 8S21 16 24 8"); // and a wave

export const WORDS = {
  bn: {
    title: "Multimeter",
    names: { battery: "Battery", switch: "Switch", fuse: "Fuse", plug: "Plug", motor: "Motor", wire: "ফেরার তার", gap: "ফাঁক", led: "LED", new: "নতুন" },
    inside: { title: "Meter-এর ভেতরে", red: "লাল তার", black: "কালো তার", million: ["10 লাখ Ω:", "প্রায় কিছু", "যায় না"], own: ["নিজের", "battery"], fuse: ["Fuse,", "1.2 Ω"], milli: "1 Ω", bare: ["মোটা ধাতু,", "প্রায় 0 Ω"] },
    steps: ["গর্ত", "Dial", "ছোঁয়া"],
    touch: { V: "দুই মাথায়", beep: "দুই মাথায়", A: "ফাঁকের দুই পাশে" },
    cheat: { head: ["কী মাপবে", "গর্ত", "Dial", "কীভাবে"], rows: [["Volt", "VΩmA", "V", "robot চালু, দুই মাথায়"], ["Ohm", "VΩmA", "Ω", "battery খুলে"], ["জোড়া কি না", "VΩmA", "beep", "battery খুলে"], ["LED-র current", "VΩmA", "mA", "পথ কেটে মাঝে"], ["Motor-এর current", "10A", "10A", "পথ কেটে মাঝে"]] },
    kit: { back: "Meter-এর পেছন, ঢাকনা খুলে", fuse: "Fuse", cells: ["AA battery", "নতুন আর পুরোনো"], wire: ["তার", "আস্ত কি না দেখবে"], resistor: ["Resistor", "দাগ আর মাপ মেলাবে"] },
    fresh: "নতুন", old: "পুরোনো", should: "দাগ হওয়ার কথা",
    learn: [
      {
        name: "মরা robot",
        title: "Robot মরে আছে। কোথায় খুঁজবে?",
        lines: [
          "গতকালও robot-টা চলেছে। আজ [go:switch চাপো], কিছুই হয় না।",
          "ছবির ওপরে ওর ভেতরটা: ছয়টা জিনিস, একটাই গোল পথে। [battery:Battery] ঠেলে, [switch:switch] পথ খোলে আর জোড়ে, [motor:motor] চাকা ঘোরায়, আর [wire:ফেরার তার] দিয়ে charge battery-তে ফেরে।",
          "দুটো নতুন। [fuse:Fuse] একটা চিকন তার: current ওর সীমা ছাড়ালে সবার আগে সে-ই গলে যায়, তাই বাকিরা বাঁচে। [plug:Plug] এমন জোড়া, যেটা হাতে টেনে খোলা যায়।",
          "পথ একটাই, তাই একটা নষ্ট হলে কোথাও কিছু চলে না। আর নষ্টটা চোখে দেখে চেনা যায় না। তারগুলো ধূসর, কারণ ওখানে কত volt, এখনো মাপিনি।",
          "Meter সেটা দেখায়। এই lesson-এর শেষে probe দিয়ে তিন জায়গা ছুঁয়েই দোষটা খুঁজে বের করবে।",
        ],
        remember: "পথ একটাই হলে একটা জিনিস নষ্ট মানে সব বন্ধ।",
      },
      {
        name: "তিন ধাপ",
        title: "গর্ত, dial, ছোঁয়া: কোনটা কী করে?",
        lines: [
          "যেকোনো মাপে তিন ধাপ, সব সময় এই ক্রমে। প্রতিটা আলাদা একটা জিনিস ঠিক করে। ছবিতে গর্ত আর dial চাপলেও ওরা নড়ে।",
          "[holes:গর্ত] ঠিক করে, current কোন পথে meter-এ ঢুকবে। লাল তারের পথ দুটো: VΩmA-তে volt, ohm আর ছোট current, 0.25 A পর্যন্ত। [large:10A]-তে বড় current, 10 A পর্যন্ত। কালো তার সব সময় COM-এ, current বেরোয় ওখান দিয়ে।",
          "[dial:Dial] ঠিক করে প্রশ্নটা। V মানে কত volt, Ω মানে কত ohm, mA আর 10A মানে কত current। শব্দের চিহ্নটা জিজ্ঞেস করে: এই দুই জায়গা কি জোড়া? OFF মানে বন্ধ।",
          "[probes:দুই probe] ঠিক করে, কোন দুই জায়গার মাঝে মাপবে। এক জায়গা ছুঁয়ে কিছুই মাপা যায় না।",
          "Screen-এ আসে শুধু সংখ্যা। সেটা volt, ohm না ampere, তা বলে dial।",
        ],
        remember: "গর্ত ঠিক করে পথ, dial করে প্রশ্ন, probe দেখায় জায়গা।",
      },
      {
        name: "Volt",
        title: "Volt: এই জায়গাটা ওটার চেয়ে কত উঁচু?",
        lines: [
          "এই robot-টা ভালো, আর চলছে। Dial V-তে। Meter বলে, লাল probe-এর জায়গা কালোটার চেয়ে কত volt উঁচু। গোল জায়গাগুলোয় ধাতু খোলা, probe ছোঁয় ওখানে।",
          "ধরো [battery:battery]-র দুই মাথায়: 6 V। যেখানে মেপেছো, সেখানে তারে রং আসে: কমলা উঁচু, নীল নিচু।",
          "[motor:Motor]-এর দুই মাথায়ও 6 V: চাকা ঘোরাতে গিয়ে charge পুরোটা ওখানেই নামে। [fuse:Fuse]-এর দুই মাথায় 0 V: ওটা শুধু একটা তার, ওখানে প্রায় কিছু নামে না।",
          "[swap:Probe দুটো অদলবদল করো]: সংখ্যার আগে − আসে। মানে লালটা এবার নিচু জায়গায়।",
          "কিছু কাটতে হয় না, robot চলতেই থাকে। V-তে meter-এর ভেতরে 10 লাখ Ω, তাই ওর ভেতর দিয়ে প্রায় কিছুই যায় না।",
        ],
        remember: "volt মাপতে শুধু ছোঁও। − মানে লালটা নিচু জায়গায়।",
      },
      {
        name: "ফাঁক",
        title: "ফাঁকের দুই মাথায় কত volt?",
        lines: [
          "সেই robot, dial V-তেই, আর এবার সব তারের রং দেখা যাচ্ছে। ধরো [switch:চালু switch]-এর দুই মাথায়: 0 V। ওরা জোড়া, তাই সমান উঁচু।",
          "এবার [off:switch খোলো]: পুরো 6 V। Robot থেমে গেছে, কিন্তু battery এখনো ঠেলছে।",
          "এক মাথা battery-র + এর সাথে জোড়া, তাই ওর সমান উঁচু। অন্য মাথা fuse, plug আর motor হয়ে − এর সাথে জোড়া। Motor-এ এখন কিছু চলে না, তাই charge নামেও না: ওই পুরো পথ − এর সমান নিচু।",
          "যেকোনো ফাঁকে তা-ই হয়: কাটা তার, গলা fuse, খোলা plug। তাই volt মেপে ফাঁক খুঁজে বের করা যায়।",
        ],
        remember: "তারে আর চালু switch-এ 0 V, ফাঁকে পুরো 6 V।",
      },
      {
        name: "Ohm",
        title: "Ohm: এবার meter নিজেই ঠেলে",
        lines: [
          "বাধা মাপতে meter নিজেই ঠেলে, ভেতরের battery দিয়ে, আর দেখে কত current গেল। যত কম যায়, বাধা তত বেশি।",
          "তাই robot-এর battery আগে খুলে পাশে রাখো। শুধু switch খুললে হয় না: ফাঁকে তখনো 6 V, একটু আগে দেখেছো।",
          "এবার ধরো [fuse:fuse]-এর দুই মাথায়: 000, মানে প্রায় 0 Ω। [switch:খোলা switch]-এ কোনো পথই নেই, তাই বাঁয়ে একা একটা 1।",
          "ভুলটাও করে দেখো: [on:battery লাগিয়ে চালু robot-এ মাপো]। এবার robot-এর battery-ও current পাঠায়, আর meter সেটাকে নিজের ভাবে। 6 V-এ meter-এর ক্ষতি হয় না, কিন্তু যা দেখায়, তার মানে নেই। ছবিতে তাই ???।",
        ],
        remember: "Ω মাপো battery খুলে।",
        aside: ["মাপার আগে জিনিসটা খুলে আলাদা করতে হয় কেন?", "দুই probe-এর মাঝে আরেকটা পথ থাকলে meter-এর current সেদিক দিয়েও যায়। বেশি যায়, তাই বাধা কম দেখায়। এই robot-এ পথ একটাই, তাই battery খুললেই হয়। অন্য circuit-এ জিনিসটার একটা পা খুলে নাও।"],
      },
      {
        name: "Beep",
        title: "Beep: জোড়া কি না, কানে শোনো",
        lines: [
          "Dial শব্দের চিহ্নে। Meter এখানেও নিজেই ঠেলে, তাই battery খোলাই থাকে। Screen দেখতে হয় না: বাধা 50 Ω-এর মতো বা কম হলে meter বাজে। মানে, জায়গা দুটো জোড়া।",
          "ধরো [fuse:fuse] আর [plug:plug]-এর দুই মাথায়: বাজে, দুটোই ভালো। [switch:খোলা switch] চুপ, ওখানে ফাঁক। [join:Switch চাপো], এবার সে-ও বাজে।",
          "[motor:Motor]-ও বাজে: ওর ভেতরে শুধু প্যাঁচানো তামার তার, বাধা 50 Ω-এর অনেক কম।",
          "1000 Ω-এর resistor কিন্তু চুপ থাকতো, ভালো হলেও। তাই চুপ মানেই নষ্ট না।",
        ],
        remember: "বাজলে জোড়া। চুপ মানে ফাঁক, বা বড় বাধা।",
      },
      {
        name: "Ampere",
        title: "Ampere: current যায় meter-এর ভেতর দিয়ে",
        lines: [
          "Current মানে এক second-এ কতটা charge গেল। গুনতে হলে সবটুকুকে meter-এর ভেতর দিয়ে যেতে হয়। বাসার পানির meter-ও তাই পাইপের মাঝখানে বসে, পাশে না।",
          "গর্ত আর dial এবার দুটোই 10A। চালু হওয়ার মুহূর্তে motor 1.5 A পর্যন্ত টানে, আর VΩmA-র পথ সইতে পারে মাত্র 0.25 A। কত আসবে জানা না থাকলেও আগে 10A।",
          "ছোঁবে একটা ফাঁকের দুই মাথায়। এখানে সেটা তৈরিই আছে: [gap:খোলা switch-এ ধরো]। অন্য কোথাও plug টেনে খুললেই ফাঁক।",
          "Meter এখন switch-এর জায়গায়: current ঢোকে লাল তারে, বেরোয় কালোটায়, আর robot চলে। Screen-এর সংখ্যা চট করে নেমে 0.16 A-এ থামে, মানে 160 mA। শুরুর মুহূর্তটা VΩmA সইতো না।",
        ],
        remember: "volt মাপো দুই পাশে, ampere পথ কেটে মাঝখানে।",
        aside: ["চালু হওয়ার মুহূর্তে motor বেশি টানে কেন?", `ঘুরন্ত motor নিজেই একটা ছোট battery-র মতো, সে উল্টো দিকে ঠেলে। তাই ঘুরলে current অল্প, আর আটকে গেলে পুরোটা। চালু হওয়ার মুহূর্তে সে তখনো ঘুরছে না। পুরোটা <a href="../dc-motor/index.html?bn">“DC motor” lesson-এ</a>।`],
      },
      {
        name: "Fuse গলে যায়",
        title: "Ampere-এ meter যেন একটা খালি তার",
        lines: [
          "Meter current গুনবে, কিন্তু আটকাবে না। তাই ampere-এ ওর ভেতরে বাধা প্রায় নেই: mA-তে মাত্র 1 Ω আর ওর নিজের fuse-এর 1.2 Ω, 10A-তে শুধু মোটা একটা ধাতু।",
          "চেনা ভুলটা এখানেই করো, এখানে fuse-এর দাম লাগে না। Dial mA-তে, আর volt মাপার মতো [blow:ধরো battery-র দুই মাথায়]। Meter-এ 2.2 Ω, তার আর battery-তে 0.8, সব এক পথে: মোট 3 Ω।",
        ],
        sum: [["6 V ÷ 3 Ω = 2 A", "fuse-এর সীমা 0.25 A"]],
        after: [
          "সীমার 8 গুণ। Fuse গলে যায় এক second-এর একশ ভাগের এক ভাগে, ছবিতে ধীরে। Meter-এর বাকিটা বাঁচে, কিন্তু mA-তে এরপর যা-ই মাপো শুধু 0, যতক্ষণ না [renew:নতুন fuse বসাও]।",
          "10A গর্তে fuse নেই। ওখানে এই ভুল মানে short circuit, বড় battery হলে আগুনও ধরতে পারে। তাই লাল তার ওখানে রেখে দেবে না।",
        ],
        remember: "ampere মাপা শেষ? লাল তার VΩmA-তে, dial OFF-এ।",
      },
      {
        name: "সীমা",
        title: "Dial-এর সংখ্যা একটা সীমা",
        lines: [
          "অনেক meter-এ V আর Ω-এর কয়েকটা করে ঘর। সংখ্যাটা বলে, ওই ঘরে সবচেয়ে বেশি কত দেখানো যায়।",
          "6 V-এর battery মাপো [v200:200], [v20:20] আর [v2:2]-এ। 200-তে আসে 6.0, 20-তে 6.00: সীমা কাছে হলে দশমিকের পরে একটা সংখ্যা বেশি পাও। 2-এ আসে সেই একা 1: মানে আঁটছে না, তবে কিছু নষ্ট হয় না। কোনো কোনো meter তখন লেখে OL।",
          "রান্নাঘরের scale-ও এমন: এক চামচ চিনি মাপে, কিন্তু মানুষ উঠলে পারে না। মানুষ মাপার scale-এ আবার এক চামচ চিনি ধরাই পড়ে না।",
          "এবার 1000 Ω-এর resistor, [r200:200], [r2000:2000] আর [r20k:20k]-তে। 200-তে আঁটে না, তাই আবার একা 1। আর পথ না থাকলে বাধা কোনো ঘরেই আঁটে না, তাই সব ঘরেই একা 1। k মানে হাজার: ওই ঘরে screen হাজারে গোনে, তাই 1.00 মানে 1.00 হাজার, সেই 1000 Ω-ই।",
        ],
        remember: "যা আসার কথা, তার ঠিক ওপরের ঘর নাও। জানা না থাকলে সবচেয়ে বড়টা থেকে নামো।",
      },
      {
        name: "অন্য meter",
        title: "তোমার meter দেখতে অন্যরকম?",
        lines: [
          "ধাপ সেই তিনটাই, শুধু চিহ্নগুলো খুঁজে নিতে হয়। একটা কাজ বাছো: [askV:volt], [askBeep:beep] বা [askA:motor-এর current]। তারপর meter বদলে দেখো।",
          "[shop:Dial-এ অনেক সংখ্যা], সস্তা meter-এ যেমন: সীমা তুমি বাছো। V-এর ঘরে 2000m মানে 2 V, কারণ m মানে হাজার ভাগের এক ভাগ। A-এর ঘরে 200m মানে 200 mA।",
          "[auto:Dial-এ সংখ্যা নেই]: সীমা সে নিজেই বাছে, নাম <b>auto range</b>। এক ঘরে দুটো চিহ্ন থাকলে SELECT বা FUNC লেখা বোতাম চাপো, যতক্ষণ না screen-এ তোমারটা আসে। ছবিরটায় mA-র গর্তও আলাদা।",
          `V-এর চিহ্ন দুটো। ${DC} battery-র জন্য, robot-এ এটাই লাগে। ${AC} দেয়ালের socket-এর জন্য, ওটা মাপতে যাবে না।`,
        ],
        remember: "লাল তার যায় যে গর্তে লেখা যা মাপছো, beep হলে Ω-এর গর্তে। Dial-ও সেই চিহ্নে।",
      },
      {
        name: "মাঝখানে আগে",
        title: "আগে মাঝখানে দেখো",
        lines: [
          "এবার মরা robot-টা। Switch চালু, dial V-তে। কালো probe থাকে battery-র − এ, সবচেয়ে নিচু জায়গায়। লালটা যেখানে 6 V পায়, ঠেলা সে পর্যন্ত এসেছে। ছয়টা জিনিস: কোথায় আগে?",
          "মাঝখানে, [p3:fuse-এর ঠিক পরে]: 6 V। তাহলে battery, switch আর fuse ভালো। এক ছোঁয়ায় তিনটা বাদ, ছবিতে ফিকে।",
          "বাকি plug, motor আর ফেরার তার। এবার [p4:plug-এর ঠিক পরে]: 0 V। Current নেই, তাই motor-এর এপাশও − এর সমান নিচু। Plug-এর আগে 6 V, পরে 0 V: ফাঁক ওখানেই। [fix:Plug চেপে বসাও]।",
          "প্রতি ছোঁয়ায় প্রায় অর্ধেক বাদ যায়, তাই ছয়টা জিনিসে তিন ছোঁয়াই যথেষ্ট। এবার practice-এ নিজে খোঁজো।",
        ],
        remember: "6 V: দোষ আরও পরে। 0 V: দোষ আরও আগে।",
        aside: ["Programmer-এর চোখে: এটা কি binary search?", "হ্যাঁ, git bisect-ও তাই। এক জায়গা পর্যন্ত সব ভালো, তার পর থেকে খারাপ, আর তুমি মাঝখান দেখে দেখে সেই সীমানা খোঁজো। 100টা জিনিসেও লাগে 7 ছোঁয়া। শর্ত একটাই: জিনিসগুলো এক পথে, একটার পর একটা।"],
      },
    ],
    practice: [
      {
        name: "−5.9 V",
        ask: "নতুন battery লাগিয়ে মেপে পেলে −5.9 V। এখন?",
        how: "Robot-এ নতুন একটা battery box লাগালে, switch এখনো খোলা। চালানোর আগে মাপলে: লাল probe সেখানে, যেখানে + থাকার কথা, কালোটা যেখানে − থাকার কথা।",
        options: ["Battery প্রায় শেষ, আরেকটা লাগাই", "+ আর − উল্টো লেগেছে, ঘুরিয়ে লাগাই", "Meter নষ্ট, switch চাপি"],
        right: 1,
        replies: [
          "না। 5.9 V প্রায় পুরো 6, battery ভালো। দেখার জিনিস সামনের −। একইভাবে আরেকটা লাগালেও robot উল্টো দিকেই চলবে, ছবিতে যেমন।",
          "ঠিক। − মানে লাল probe নিচু জায়গায়, অথচ ওখানে + থাকার কথা। Motor তাতে শুধু উল্টো ঘোরে। কিন্তু যে robot-এ computer আছে, উল্টো battery-তে সেই computer পুড়ে যেতে পারে। তাই নতুন battery চালানোর আগে একবার মাপো।",
          "না। Meter ঠিকই বলছে: লাল probe-এর জায়গাটা কালোটার চেয়ে 5.9 V নিচু। Switch চাপলে robot উল্টো দিকে চলে, ছবিতে যেমন।",
        ],
      },
      {
        name: "তিনটা কাজ",
        ask: "তিনটা কাজের জন্য meter সাজাও",
        how: ["আগের screen না দেখে করো। একটা কাজ বাছো: [jobV:battery-তে কত volt?], [jobBeep:fuse-টা কি আস্ত?], [jobA:motor কত current নেয়?]", "তারপর ছবিতে লাল তারের গর্ত আর dial চাপো।"],
        right: ["vGood", "beepGood", "aGood", "done"],
        replies: {
          start: "প্রথমে গর্ত দেখো, তারপর dial। এই কাজের জন্য দুটো কি ঠিক আছে?",
          vHole: "না। লাল তার 10A গর্তে, ওই পথে প্রায় কোনো বাধা নেই। Battery ছুঁলেই short circuit, আর ওখানে fuse-ও নেই।",
          vDial: "গর্ত ঠিক। Dial এখনো অন্য প্রশ্ন করছে: কত volt, সেটা কোন চিহ্ন?",
          vGood: "ঠিক। গর্ত VΩmA, dial V, তারপর battery-র দুই মাথায় ছোঁও। এবার পরের কাজ।",
          beepHole: "না। 10A গর্ত থেকে beep-এর কাছে যাওয়ার পথ নেই, তাই আস্ত fuse-এও meter চুপ থাকবে।",
          beepDial: "গর্ত ঠিক। Fuse আস্ত মানে ওর দুই মাথা জোড়া। জোড়া কি না, কোন চিহ্ন সেটা জিজ্ঞেস করে?",
          beepOhms: "এতেও চলে: প্রায় 0 Ω মানে আস্ত। তবে আরেকটা চিহ্ন আছে, যেটায় screen দেখতেই হয় না।",
          beepGood: "ঠিক। গর্ত VΩmA, dial beep, battery খোলা, তারপর fuse-এর দুই মাথায় ছোঁও। এবার পরের কাজ।",
          aHole: "না। চালু হওয়ার মুহূর্তে motor 1.5 A পর্যন্ত টানে। VΩmA-র পথে meter-এর fuse, সে সয় 0.25 A। Motor-এর জন্য অন্য গর্তটা।",
          aDial: "গর্ত ঠিক। Dial-ও সেই একই লেখায় দাও।",
          aGood: "ঠিক। গর্ত 10A, dial 10A, তারপর খোলা switch-এর দুই মাথায় ছোঁও। এবার পরের কাজ।",
          done: "ঠিক, তিনটাই হলো। প্রতিবার একই ক্রম: গর্ত, dial, ছোঁয়া।",
        },
      },
      {
        name: "লুকানো দোষ",
        title: "এই robot-এর দোষ কোনটায়?",
        lines: ["Switch চালু, dial V-তে, কালো probe battery-র − এ। লালটা ছোঁয়াও [t1:1], [t2:2], [t3:3], [t4:4] বা [t5:5]-এ, যত কম বার পারো। এ পর্যন্ত ছুঁয়েছো {count} জায়গা।", "[again:আরেকটা robot নাও], ওর দোষ অন্য জায়গায়।"],
        ask: "নষ্ট কোনটা?",
        options: ["Battery", "Switch", "Fuse", "Plug", "Motor", "ফেরার তার"],
        replies: {
          battery: "ঠিক। Battery-র + মাথাতেই 0 V, তাই ঠেলাটাই নেই।",
          switch: "ঠিক। Switch-এর আগে 6 V, পরে 0 V: চাপলেও ভেতরে জোড়া লাগে না।",
          fuse: "ঠিক। Fuse-এর আগে 6 V, পরে 0 V: ভেতরের তার গলে গেছে। নতুনটা বসানোর আগে খোঁজো, কেন গললো।",
          plug: "ঠিক। Plug-এর আগে 6 V, পরে 0 V: ওটা ঠিকমতো বসেনি।",
          motor: "ঠিক। Motor-এর আগে 6 V, পরে 0 V। পুরো 6 V পেয়েও সে ঘোরে না, তাই দোষ ওর নিজের ভেতরে।",
          wire: "ঠিক। Motor-এর পরেও 6 V, অথচ battery-র − এ 0 V: ফেরার তারটা কাটা।",
          early: "না। ওটার আগেও 6 V, পরেও 6 V। ঠেলা ওকে পার হয়ে গেছে, তাই ও ভালো। দোষ আরও পরে।",
          late: "না। ওটার আগেই 0 V। ঠেলা ওখানে পৌঁছায়ইনি, দোষ আরও আগে।",
          many: " লাগলো {n} ছোঁয়া। মাঝখান থেকে শুরু করলে তিনের বেশি কখনো লাগে না।",
          few: " লাগলো {n} ছোঁয়া।",
          none: " তবে না মেপেই বলেছো, আরেকটা robot-এ মেপে দেখো।",
        },
      },
      {
        name: "Meter-এর fuse",
        ask: "Meter-এর নিজের fuse কি গলে গেছে?",
        how: ["গত lesson-এর circuit: battery, 330 Ω resistor আর একটা LED। Current মাপতে meter বসেছে ফাঁকে, dial mA-তে। LED নেভা, screen-এ 0.0।", "দোষ circuit-এর, না meter-এর? কোন পরীক্ষায় নিশ্চিত হবে?"],
        options: ["V-তে battery মাপি। 6 এলে fuse ভালো", "Meter সরিয়ে ফাঁকে একটা তার লাগাই", "mA-তে রেখে battery-র দুই মাথায় ধরি"],
        right: 1,
        replies: [
          "না। দেখো, 6.00-ই আসে, অথচ LED জ্বলেনি। Volt মাপতে ওই fuse লাগে না, তাই এতে fuse-এর কথা কিছুই জানা যায় না।",
          "ঠিক। তার দিতেই LED জ্বলে, তাই circuit ভালো। আর mA-তে ভালো একটা meter তো তারের মতোই, ওর ভেতর দিয়েও LED জ্বলতো। জ্বলেনি, মানে meter-এর ভেতরে পথ কাটা: ওর fuse গলে গেছে।",
          "না, এটাই সেই ভুল। Fuse ভালো থাকলে এই পরীক্ষাতেই গলে যেত। এখন আসে শুধু 0.0, নতুন কিছু জানা গেল না।",
        ],
      },
    ],
    build: [
      {
        name: "যা লাগবে",
        title: "যা লাগবে",
        warning: "দেয়ালের socket কখনো মাপবে না। ওখানে 230 V, ছুঁলে মানুষ মারা যেতে পারে। এই meter যারা বানায়, তারাও নিষেধ করে। আর লাল তার ভুলে 10A গর্তে থাকলে ওখানে সোজা short circuit।",
        lines: [
          `সস্তা একটা meter-ই যথেষ্ট, যেমন DT-830D: December 2026-এ দোকানে 230 থেকে 290 টাকা। কেনার আগে dial-এ শব্দের চিহ্নটা খুঁজে নাও। বেশি দামেরটা কখন লাগে, <a href="${SHOPPING}">Robotics Wiki-তে</a>।`,
          "Meter-এর 9 V battery অনেক সময় আলাদা কিনতে হয়। বসাতে আগে তার দুটো খুলে নাও, তাহলে আর ভয় নেই, তারপর পেছনের দুটো স্ক্রু। তখন fuse-টা খোঁজো: ছোট কাচের নল, ভেতরে চিকন তার, গায়ে লেখা কত ampere-এর। কোনোদিন গলে গেলে একই লেখার আরেকটা বসাবে। কোনো কোনো সস্তা meter-এ ওটা থাকেই না। তাহলে ওটা দিয়ে current মাপবে না।",
          "আর লাগবে একটা নতুন আর একটা পুরোনো AA battery, আর গত lesson-এর একটা jumper wire আর একটা resistor। যেকোনো তার আর resistor হলেও চলে।",
        ],
      },
      {
        name: "Meter-এর পরীক্ষা",
        title: "আগে meter-টাকেই পরীক্ষা করো",
        lines: ["মাপার আগে জানা চাই, meter আর ওর তার দুটো ভালো আছে। এটা রোজকার অভ্যাস, দশ second লাগে।"],
        ticks: [
          "কালো তার COM-এ, লাল তার VΩmA-তে।",
          "Dial শব্দের চিহ্নে।",
          "দুই probe-এর মাথা একটা আরেকটায় ছোঁয়াও। বাজলে সব ভালো। না বাজলে গর্ত দুটো আর meter-এর battery দেখো।",
          "এবার তোমার তারের দুই মাথায় দুই probe। বাজলে তারটা আস্ত। কেউ ধরে রাখলে তারটা এদিক ওদিক বাঁকাও: শব্দ কেটে গেলে ভেতরে ভাঙা।",
          "Dial 200 Ω-তে, আর probe দুটো আবার একসাথে।",
        ],
        ask: "কত দেখায়?",
        unit: "Ω",
        replies: {
          right: "ঠিক আছে। এটা meter-এর নিজের তার দুটোর বাধা, সাধারণত 0.2 থেকে 0.5 Ω।",
          lone: "বাঁয়ে একা 1 মানে probe দুটো ছোঁয়নি। আবার চেপে ধরো।",
          much: "এত হওয়ার কথা না, 1 Ω-এর কম আসে। Probe-এর মাথা মুছে আবার চেপে ধরো।",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "কোন battery শেষ",
        title: "কোন battery শেষ?",
        lines: ["একটা AA battery-তে থাকার কথা 1.5 V। দেখতে দুটো একই। আগে নতুনটা মাপো, তারপর পুরোনোটা।"],
        ticks: ["লাল তার VΩmA-তেই থাকবে।", "Dial V-তে, 20-এর ঘরে। 2000m আরও কাছে, কিন্তু ওখানে screen হাজার ভাগে গোনে: 1580 মানে 1.58 V।", "লাল probe battery-র + মাথায়, কালোটা − মাথায়।"],
        after: ["নতুনটায় আসে 1.5 থেকে 1.6 V। এবার পুরোনোটা:"],
        ask: "কত দেখায়?",
        unit: "V",
        replies: {
          fresh: "প্রায় নতুন। নতুন AA দেখায় 1.5 থেকে 1.6 V।",
          used: "কিছুটা খরচ হয়েছে, এখনো চলে।",
          low: "Rechargeable হলে ঠিক আছে, ওরা 1.2 V-এর মতোই দেখায়, গায়ে লেখা থাকে। সাধারণ battery হলে প্রায় শেষ।",
          empty_cell: "এটা শেষ। নতুনগুলোর সাথে একে বসাবে না, তাতে battery থেকে রস বেরোতে পারে।",
          turned: "মাপ ঠিক আছে। সামনে − মানে probe দুটো উল্টো ধরা।",
          high: "একটা AA-তে এত হয় না। Dial V-তে, 20-এর ঘরে আছে তো?",
          none: "0 মানে probe ধাতু ছোঁয়নি। দুই মাথার মাঝখানে চেপে ধরো।",
          empty: "একটা সংখ্যা লেখো।",
        },
        aside: ["পুরোনো battery-তে 1.2 V দেখায়, তবু robot চলে না কেন?", "Battery ফুরাতে থাকলে ওর নিজের ভেতরের বাধা বাড়ে। শুধু meter ধরলে প্রায় কিছুই যায় না, তাই কিছু কমে না। Motor টানলে volt-এর অনেকটা ভেতরেই নেমে যায়। তাই আসল পরীক্ষা কাজের সময়: robot চালু রেখে battery-র দুই মাথায় মাপো। চারটা AA মিলে তখন 6 V-এর জায়গায় 4.4 V দেখালে আর পাঁচ ভাগের এক ভাগের মতো বাকি, battery-র কোম্পানির মাপে।"],
      },
      {
        name: "Resistor মেলাও",
        title: "Meter আর দাগ কি একমত?",
        lines: ["এবার যেকোনো একটা resistor, মান না দেখে। কত আসবে জানো না, তাই সবচেয়ে বড় ঘর থেকে নামো। ছবিরটা শুধু একটা উদাহরণ।"],
        ticks: ["লাল তার VΩmA-তেই।", "Dial Ω-এর সবচেয়ে বড় ঘরে: ছবিতে 200k, তোমারটায় হয়তো 2000k।", "দুই probe resistor-এর দুই পায়ে, resistor কোথাও লাগানো না।", "এক ঘর করে নামো, যতক্ষণ না বাঁয়ে একা 1 আসে। ছবিতে 200k-তে 0.5, 20k-তে 0.47, 2000-এ 470, আর 200-তে একা 1। ঠিক ঘর একা 1-এর আগেরটা।"],
        after: ["ঘরে k থাকলে সংখ্যাটাকে 1000 দিয়ে গুণ করে লেখো: 0.47 হলে 470।"],
        ask: "কত ohm?",
        unit: "Ω",
        replies: {
          right: "ছবিতে এবার তোমার resistor, যেমন দাগ ওর থাকার কথা। মেলে? মাপ 5% কম বা বেশি আসতেই পারে, সোনালি দাগ মানে সেটাই।",
          small: "10 Ω-এর কম। Dial-এ k ছিল কি? থাকলে 1000 দিয়ে গুণ করো।",
          empty: "একটা সংখ্যা লেখো।",
        },
        aside: ["দাগ পড়ে কীভাবে?", "সোনালি দাগ ডানে রেখে বাঁ থেকে পড়ো। প্রথম দুটো দাগ দুটো সংখ্যা, তৃতীয়টা বলে পেছনে কয়টা শূন্য। কালো 0, বাদামি 1, লাল 2, কমলা 3, হলুদ 4, সবুজ 5, নীল 6, বেগুনি 7, ধূসর 8, সাদা 9।"],
      },
      {
        name: "রেখে দাও",
        title: "মাপা শেষ",
        lines: ["ছবির ছকটা পুরো lesson-এর সার। দুটো কাজ বাকি:"],
        ticks: ["লাল তার VΩmA-তে। 10A-তে রয়ে গেলে পরের বার volt মাপতে গিয়ে short circuit হবে।", "Dial OFF-এ। এই meter নিজে থেকে বন্ধ হয় না, ওর battery ফুরিয়ে যায়।"],
        after: [`এবার বাসার কোনো মরা খেলনা বা torch খুঁজে বের করো, battery-তে চলে এমন। Probe ছোঁয়াও ধাতু যেখানে খোলা: battery-র ঘরের পাত, switch-এর পা। আসল robot-এ দোষ কোথায় কোথায় থাকে, তার বড় একটা তালিকা <a href="${FAULTS}">Robotics Wiki-তে</a>।`],
        remember: "গর্ত, dial, ছোঁয়া। শেষে আবার VΩmA আর OFF।",
        sources: [
          `Meter-এর গর্ত, ঘর, একা 1, 50 Ω-এর beep, 0.25 A-এর fuse, V-তে 10 লাখ Ω, আর দেয়ালের socket-এ নিষেধ: <a href="${MANUAL}">DT830-এর manual</a>। Beep-এর সীমা meter ভেদে 20 থেকে 100 Ω।`,
          `mA-তে 1 Ω, 10A-তে 0.01 Ω, প্রতিটা তারে 0.1 Ω: <a href="${OPENED}">একজন খুলে মেপেছেন</a>। Ω-তে meter পাঠায় 2 mA-এর মতো, beep-এ 1.4 mA: <a href="${TESTED}">তাঁরই মাপা</a>। Ampere-এর ঘর না চললে fuse গলেছে: <a href="${PROJECTA}">আরেকটা DT830-এর manual</a>। Ω-এর ঘর অল্প সময় 220 V-ও সয়, তাই 6 V-এ ক্ষতি নেই: একই রকম একটা meter, <a href="${VELLEMAN}">DVM831-এর manual</a>।`,
          `Fuse-এর 1.2 Ω: <a href="${FUSES}">Littelfuse</a>। 3 Ω তাই হিসাব করা: meter 1, fuse 1.2, দুই তার 0.2, আর নতুন চারটা battery-র ভেতরে 0.6। 2 A আর এক second-এর একশ ভাগের এক ভাগও হিসাব করা। কোনো কোনো meter-এ fuse না থাকা: একই পরীক্ষা, আর <a href="${HACKADAY}">Hackaday</a>।`,
          `Motor-এর 0.16 A আর 1.5 A: <a href="${MOTOR}">Adafruit</a>-এর মাপা, একটা হলুদ motor-এ, 6 V-এ।`,
          `k-এর ঘরে হাজারে গোনা, আর জিনিসটা আলাদা করে মাপা: <a href="${KILO}">Adafruit</a>।`,
          `নতুন battery-র 1.6 V, আর 1.1 V-এ পাঁচ ভাগের এক ভাগ বাকি, 10 Ω লাগিয়ে মাপলে: <a href="${ENERGIZER}">Energizer</a>। প্রায় খালি battery-ও খুলে রাখলে 1.2 V-এর কাছে ফেরে: <a href="${TIRED}">Texas Instruments-এর মাপা</a>।`,
          `দাম: <a href="${SHOPS[0]}">দুটো</a> <a href="${SHOPS[1]}">দোকান</a>, 26 December 2026। দেয়ালে 230 V: <a href="${MAINS}">Bangladesh-এ</a>।`,
          "কোন জিনিসটা নষ্ট, আর চাকা কত তাড়াতাড়ি গতি পায়: ধরে নেওয়া। সাদা ফোঁটা দেখায় current কোন দিকে আর কম না বেশি, আসল গতি না।",
        ],
      },
    ],
  },
  en: {
    title: "Multimeter",
    names: { battery: "Battery", switch: "Switch", fuse: "Fuse", plug: "Plug", motor: "Motor", wire: "Wire back", gap: "Gap", led: "LED", new: "New" },
    inside: { title: "Inside the meter", red: "Red lead", black: "Black lead", million: ["1 million Ω:", "hardly any", "current"], own: ["A battery", "of its own"], fuse: ["Fuse,", "1.2 Ω"], milli: "1 Ω", bare: ["Thick bar,", "almost 0 Ω"] },
    steps: ["Hole", "Dial", "Touch"],
    touch: { V: "Both ends", beep: "Both ends", A: "Across a gap" },
    cheat: { head: ["To measure", "Hole", "Dial", "How"], rows: [["Volts", "VΩmA", "V", "robot on, both ends"], ["Ohms", "VΩmA", "Ω", "battery out"], ["Is it joined?", "VΩmA", "beep", "battery out"], ["An LED's current", "VΩmA", "mA", "in a gap"], ["A motor's current", "10A", "10A", "in a gap"]] },
    kit: { back: "The meter's back, lid off", fuse: "Fuse", cells: ["AA batteries", "new and old"], wire: ["Wire", "is it whole?"], resistor: ["Resistor", "do its rings agree?"] },
    fresh: "New", old: "Old", should: "Its rings should say",
    learn: [
      {
        name: "The dead robot",
        title: "The robot is dead. Where do you look?",
        lines: [
          "It drove yesterday. Now [go:press the switch]: nothing.",
          "On top is its inside: six things in one loop. The [battery:battery] pushes, the [switch:switch] opens or closes the path, the [motor:motor] drives, and by the [wire:wire back] the charge returns.",
          "Two are new. A [fuse:fuse] is a thin wire. When the current passes its limit it melts first, and so saves the rest. A [plug:plug] is a joint that a hand can pull apart.",
          "There is only one path, so one broken thing stops everything, and you cannot see which. The wires are grey: nobody has measured yet how many volts are there.",
          "A meter shows it. Three touches of its probe will find it.",
        ],
        remember: "one path, so one broken thing stops everything.",
      },
      {
        name: "Three steps",
        title: "What do hole, dial and touch do?",
        lines: [
          "Every measurement has three steps, always in this order. You can press the holes and the dial in the picture too.",
          "The [holes:hole] decides where the current enters. The red lead goes into VΩmA for volts, ohms and small currents up to 0.25 A, into [large:10A] for large ones up to 10 A. The black lead is always in COM, where it leaves.",
          "The [dial:dial] asks the question. V: how many volts? Ω: how many ohms? mA and 10A: how much current? The sign of a sound: are these two places joined?",
          "The [probes:two probes] show which two places you compare. One place alone cannot be measured.",
          "The screen shows only a number, the dial tells its unit.",
        ],
        remember: "the hole sets the path, the dial asks the question, the probes show the place.",
      },
      {
        name: "Volts",
        title: "Volts: how much higher is it here?",
        lines: [
          "This robot runs well, the dial is on V. The meter says how many volts higher the red probe's place is than the black one's. Probes touch the round spots of bare metal.",
          "Hold them to the ends of the [battery:battery]: 6 V. Where you measure, the wire gets its colour: orange is high, blue low.",
          "Across the [motor:motor] it is 6 V too: the charge comes down all 6 V in there, and that turns the wheel. Across the [fuse:fuse] it is 0 V: it is only a wire, hardly anything comes down in it.",
          "[swap:Swap the probes]: a − appears in front of the number. Now the red one is on the low place.",
          "You cut nothing, and the robot runs on. On V the meter has 1 million Ω inside, so almost nothing goes through it.",
        ],
        remember: "for volts just touch. A − means that the red probe is on the low place.",
      },
      {
        name: "The gap",
        title: "How many volts across a gap?",
        lines: [
          "The same robot, the dial still on V, and now every wire shows its colour. Hold the probes to [switch:the switch while it is on]: 0 V. Its ends are joined, so they are equally high.",
          "Now [off:open the switch]: the whole 6 V. The robot stands still, but the battery goes on pushing.",
          "One end is joined to the battery's +, so it is just as high. The other is joined to − through fuse, plug and motor. Nothing moves in the motor now, so the charge does not come down there: that whole path is as low as −.",
          "Every gap is like that: a cut wire, a melted fuse, a loose plug. So by measuring volts you can find a gap.",
        ],
        remember: "0 V across a wire or a closed switch, the whole 6 V across a gap.",
      },
      {
        name: "Ohms",
        title: "Ohms: now the meter pushes",
        lines: [
          "To measure resistance the meter pushes by itself, with the battery inside it, and sees how much current flows. The less flows, the larger the resistance.",
          "So first take the robot's battery out. Opening the switch is not enough: as you have just seen, there are still 6 V across the gap.",
          "Now hold the probes to the [fuse:fuse]: 000, so almost 0 Ω. At the [switch:open switch] there is no path at all, and a lone 1 stands at the left.",
          "Make the mistake too: [on:battery in, switch on, measure]. Now the robot's battery sends current as well, and the meter takes it for its own. 6 V do not harm the meter, but what it shows means nothing. In the picture that is ???.",
        ],
        remember: "measure ohms with the battery out.",
        aside: ["Why take a part out before measuring it?", "If there is another path between the two probes, the meter's current flows there too. More flows, so the meter shows too little resistance. This robot has only one path, so taking the battery out is enough. In another circuit, pull one leg of the part out."],
      },
      {
        name: "The beep",
        title: "The beep: hear whether it is joined",
        lines: [
          "Turn the dial to the sign of a sound. Here too the meter pushes by itself, so the battery stays out. You need not look at the screen: at about 50 Ω or less it beeps. That means the two places are joined.",
          "Hold the probes to the [fuse:fuse] and the [plug:plug]: it beeps, both are fine. The [switch:open switch] is silent, there is a gap. [join:Press the switch], and it beeps too.",
          "The [motor:motor] beeps as well: inside it is only wound copper wire, with far less than 50 Ω.",
          "But a 1000 Ω resistor would stay silent, even a good one. So silence does not always mean broken.",
        ],
        remember: "a beep means joined. Silence means a gap, or a large resistance.",
      },
      {
        name: "Amperes",
        title: "Amperes: through the meter itself",
        lines: [
          "Current is how much charge passes in a second. To count it, all of it has to go through the meter, as the water meter of a house sits in the pipe, not beside it.",
          "Hole and dial are both at 10A now. As it starts, the motor takes up to 1.5 A, and the path through VΩmA can take only 0.25 A. Not sure what to expect? Start with 10A too.",
          "Touch the two ends of a gap. Here there is one already: [gap:the open switch]. Elsewhere, pull a plug apart to get one.",
          "Now the meter is in the place of the switch: the current comes in by the red lead, leaves by the black one, and the robot runs. The number falls quickly to 0.16 A, or 160 mA. But the start is too much for VΩmA.",
        ],
        remember: "measure volts across a part, amperes in a gap.",
        aside: ["Why does a motor take more as it starts?", `A turning motor is like a small battery itself, and it pushes the other way. So while it turns it takes little current, and only blocked does it take the full current. In the moment when it starts, it does not turn yet. All of this is in <a href="../dc-motor/index.html?en">the lesson “DC motor”</a>.`],
      },
      {
        name: "The fuse melts",
        title: "Amperes: the meter is a bare wire",
        lines: [
          "The meter should count the current, not hold it back. So for amperes it has almost no resistance: on mA only 1 Ω and its own fuse of 1.2 Ω, at 10A just a thick bar.",
          "Make the common mistake here, where a fuse is free: dial on mA, but [blow:touch the battery] as for volts. The meter has 2.2 Ω, leads and battery 0.8, all on one path: 3 Ω.",
        ],
        sum: [["6 V ÷ 3 Ω = 2 A", "the fuse's limit is 0.25 A"]],
        after: [
          "That is 8 times the limit. The fuse melts in a hundredth of a second, shown slowly here. The rest of the meter is saved, but on mA it shows only 0 until you [renew:put in a new fuse].",
          "10A has no fuse. There this mistake is a short circuit, and a large battery can burn. So never leave the red lead there.",
        ],
        remember: "amperes done? Red lead to VΩmA, dial to OFF.",
      },
      {
        name: "Limits",
        title: "The number on the dial is a limit",
        lines: [
          "On many meters V and Ω have several places each. The number says how much can be shown there at most.",
          "Measure a 6 V battery on [v200:200], [v20:20] and [v2:2]. On 200 it shows 6.0, on 20 it shows 6.00: a closer limit gives one more digit after the point. On 2 there is that lone 1: 6 does not fit, but nothing breaks. Some meters write OL.",
          "A kitchen scale weighs a spoon of sugar, but not a person. A scale for people does not even feel the sugar.",
          "Now a resistor of 1000 Ω, on [r200:200], [r2000:2000] and [r20k:20k]. It does not fit on 200: a lone 1. Without any path it fits nowhere: a lone 1 everywhere. k means thousand: there the screen counts in thousands, so 1.00 is the same 1000 Ω.",
        ],
        remember: "take the next limit above what you expect. If you do not know it, start at the largest and go down.",
      },
      {
        name: "Any other meter",
        title: "Does your meter look different?",
        lines: [
          "The three steps stay the same, you only have to find the signs. Choose a job: [askV:volts], [askBeep:the beep] or [askA:a motor's current]. Then change the meter.",
          "[shop:Many numbers on the dial], as on cheap meters: you choose the limit. At V, 2000m means 2 V, because m means a thousandth. At A, 200m means 200 mA.",
          "[auto:No numbers on the dial]: the meter chooses the limit itself, called <b>auto range</b>. If two signs share a place, press the button SELECT or FUNC until the screen shows yours. The one in the picture has a separate hole for mA.",
          `V has two signs. ${DC} is for batteries, and for robots. ${AC} is for the socket in the wall: do not measure that.`,
        ],
        remember: "the red lead goes into the hole that names what you measure (beep: Ω), the dial to the same sign.",
      },
      {
        name: "The middle first",
        title: "Look in the middle first",
        lines: [
          "Now the dead robot, its switch on, the dial on V. The black probe stays on the battery's −, the lowest place. Where the red one finds 6 V, the push has come that far. Six things: where do you touch first?",
          "In the middle, [p3:right after the fuse]: 6 V. So battery, switch and fuse are fine. One touch rules out three.",
          "Plug, motor and wire back are left. Now [p4:right after the plug]: 0 V. No current flows, so this side of the motor is as low as −. 6 V before the plug, 0 V after it: the gap is there. [fix:Press the plug together].",
          "Each touch rules out about half, so three touches are enough for six things. Now find a fault yourself, in Practice.",
        ],
        remember: "6 V: the fault is further on. 0 V: it is further back.",
        aside: ["Seen by a programmer: is this a binary search?", "Yes, and so is git bisect. Up to some place all is good, after it all is bad, and you find that border by looking in the middle again and again. Even 100 things take 7 touches. The one condition: they stand on one path, one after the other."],
      },
    ],
    practice: [
      {
        name: "−5.9 V",
        ask: "You put in a new battery and measure −5.9 V. What now?",
        how: "The robot got a new battery box, and its switch is still open. Before you start it, you measure: the red probe is where + should be, the black one where − should be.",
        options: ["The battery is nearly empty, I take another", "+ and − are the wrong way round, I turn it", "The meter is broken, I press the switch"],
        right: 1,
        replies: [
          "No. 5.9 V is nearly all of 6, so the battery is fine. What matters is the − in front. Another battery put in the same way would drive the robot backwards too, as in the picture.",
          "Right. A − means that the red probe is on the low place, and + should be there. A motor only turns the other way then. But if the robot has a computer, a battery the wrong way round can burn it. So measure once before you start with a new battery.",
          "No. The meter is right: the red probe's place is 5.9 V lower than the black one's. Press the switch, and the robot drives backwards, as in the picture.",
        ],
      },
      {
        name: "Three jobs",
        ask: "Set the meter for three jobs",
        how: ["Do it without looking back. Choose a job: [jobV:how many volts has the battery?], [jobBeep:is the fuse whole?], [jobA:how much current does the motor take?]", "Then press the hole for the red lead and the dial in the picture."],
        right: ["vGood", "beepGood", "aGood", "done"],
        replies: {
          start: "First look at the hole, then at the dial. Are both right for this job?",
          vHole: "No. The red lead is in 10A, and that path has almost no resistance. Touch the battery, and it is a short circuit, with no fuse to end it.",
          vDial: "The hole is right. The dial still asks something else: which sign asks for volts?",
          vGood: "Right. Hole VΩmA, dial V, then touch the battery's two ends. Now the next job.",
          beepHole: "No. From the 10A hole there is no path to the beep, so the meter would stay silent even on a whole fuse.",
          beepDial: "The hole is right. A whole fuse means that its two ends are joined. Which sign asks whether something is joined?",
          beepOhms: "That works too: almost 0 Ω means whole. But with another sign you do not even have to look at the screen.",
          beepGood: "Right. Hole VΩmA, dial beep, battery out, then touch the fuse's two ends. Now the next job.",
          aHole: "No. As it starts, the motor takes up to 1.5 A. The path through VΩmA goes through the meter's fuse, which can take only 0.25 A. A motor needs the other hole.",
          aDial: "The hole is right. Turn the dial to the same sign.",
          aGood: "Right. Hole 10A, dial 10A, then touch the two ends of the open switch. Now the next job.",
          done: "Right, all three. The same order each time: hole, dial, touch.",
        },
      },
      {
        name: "The hidden fault",
        title: "What is wrong with this robot?",
        lines: ["The switch is on, the dial on V, the black probe on the battery's −. Touch [t1:1], [t2:2], [t3:3], [t4:4] or [t5:5] with the red one, as few times as you can. Places touched so far: {count}.", "[again:Take another robot], its fault is somewhere else."],
        ask: "What is broken?",
        options: ["Battery", "Switch", "Fuse", "Plug", "Motor", "Wire back"],
        replies: {
          battery: "Right. There is 0 V even at the battery's +, so there is no push at all.",
          switch: "Right. 6 V before the switch, 0 V after it: it is pressed, but it does not join.",
          fuse: "Right. 6 V before the fuse, 0 V after it: the wire in it has melted. Find out why before you put in a new one.",
          plug: "Right. 6 V before the plug, 0 V after it: it is not pushed in properly.",
          motor: "Right. 6 V before the motor, 0 V after it. It gets all 6 V and does not turn, so the fault is inside it.",
          wire: "Right. Still 6 V after the motor, but 0 V at the battery's −: the wire back is broken.",
          early: "No. There are 6 V before it and 6 V after it. The push has passed it, so it is fine. The fault is further on.",
          late: "No. There is 0 V even before it. The push never got there, so the fault is further back.",
          many: " It took {n} touches. If you begin in the middle, you never need more than three.",
          few: " It took {n} touches.",
          none: " But you said so without measuring. Try it with another robot.",
        },
      },
      {
        name: "The meter's fuse",
        ask: "Has the meter's own fuse melted?",
        how: ["The circuit of the last lesson: battery, a resistor of 330 Ω and an LED. To measure the current the meter sits in the gap, with its dial on mA. The LED is dark, the screen shows 0.0.", "Is it the circuit, or the meter? Which test tells you for sure?"],
        options: ["Measure the battery on V. If it is 6, the fuse is fine", "Take the meter away and put a wire in the gap", "Stay on mA and hold it to the battery's two ends"],
        right: 1,
        replies: [
          "No. It does show 6.00, but the LED was dark all the same. Volts do not need that fuse, so this test says nothing about it.",
          "Right. With a wire the LED shines, so the circuit is fine. And on mA a good meter is like a wire, so the LED would shine through it too. It did not, so the path inside the meter is cut: its fuse has melted.",
          "No, this is exactly that mistake. A good fuse would melt in this very test. Now you see only 0.0, and know nothing new.",
        ],
      },
    ],
    build: [
      {
        name: "What you need",
        title: "What you need",
        warning: "Never measure the socket in the wall. It has 230 V, and touching that can kill. The makers of this meter forbid it too. And with the red lead forgotten in the 10A hole you would make a short circuit there.",
        lines: [
          `A cheap meter is enough, such as a DT-830D: 230 to 290 taka in Bangladesh in December 2026. Before you buy, look for the sign of a sound on its dial. When a better one is worth it: <a href="${SHOPPING}">Robotics Wiki</a>.`,
          "Its 9 V battery is often sold separately. Pull both leads out first, then open the two screws at the back. Look for the fuse there: a small glass tube with a thin wire, its amperes printed on it. If it melts one day, put in the same kind. Some cheap meters have none: never measure current with those.",
          "You also need a new and an old AA battery, a wire and a resistor, such as those of the last lesson.",
        ],
      },
      {
        name: "Test the meter",
        title: "First, test the meter itself",
        lines: ["Before you measure, you want to know that the meter and its two leads are fine. It takes ten seconds and is worth doing each time."],
        ticks: [
          "Black lead into COM, red lead into VΩmA.",
          "Turn the dial to the sign of a sound.",
          "Touch the tips of the two probes together. If it beeps, all is fine. If not, check the two holes and the meter's battery.",
          "Now hold a probe to each end of your wire. If it beeps, the wire is whole. Let somebody hold the probes and bend the wire to and fro: if the sound breaks off, it is broken inside.",
          "Turn the dial to 200 Ω and touch the probes together again.",
        ],
        ask: "What does it show?",
        unit: "Ω",
        replies: {
          right: "Good. This is the resistance of the meter's own two leads, usually 0.2 to 0.5 Ω.",
          lone: "A lone 1 at the left means that the probes do not touch. Press them together again.",
          much: "That is too much, it should be less than 1 Ω. Wipe the tips of the probes and press them together again.",
          empty: "Write a number.",
        },
      },
      {
        name: "Which battery is empty",
        title: "Which battery is empty?",
        lines: ["An AA battery should have 1.5 V. The two look the same. Measure the new one first, then the old one."],
        ticks: ["The red lead stays in VΩmA.", "Turn the dial to V, at 20. 2000m is closer, but there the screen counts in thousandths: 1580 means 1.58 V.", "Hold the red probe to the battery's + end, the black one to its − end."],
        after: ["The new one shows 1.5 to 1.6 V. Now the old one:"],
        ask: "What does it show?",
        unit: "V",
        replies: {
          fresh: "Almost new. A new AA battery shows 1.5 to 1.6 V.",
          used: "Some of it is used, but it still works.",
          low: "Is it rechargeable? It says so on the battery, and then about 1.2 V is normal. An ordinary one is nearly empty.",
          empty_cell: "This one is empty. Do not put it in together with new ones, batteries can leak then.",
          turned: "The number is right. A − in front means that the probes are the other way round.",
          high: "One AA battery does not give that much. Is the dial on V, at 20?",
          none: "0 means that a probe does not touch metal. Press them on the middle of both ends.",
          empty: "Write a number.",
        },
        aside: ["An old battery shows 1.2 V, so why does the robot not run?", "As a battery runs down, the resistance inside it grows. With only a meter on it almost nothing flows, so nothing is lost. When a motor takes current, many of its volts are lost inside it. So the real test is while it works: leave the robot on and measure at the battery's two ends. If four AA together show 4.4 V then instead of 6, only about a fifth is left, as their maker measured."],
      },
      {
        name: "Compare a resistor",
        title: "Do the meter and the rings agree?",
        lines: ["Now any resistor, without reading its value. You do not know what will come, so start at the largest number and go down. The picture shows an example."],
        ticks: ["The red lead stays in VΩmA.", "Turn the dial to the largest number at Ω: 200k in the picture, perhaps 2000k on yours.", "Hold a probe to each leg of the resistor, which is joined to nothing else.", "Go down one place at a time, until a lone 1 comes at the left. In the picture 0.5 on 200k, 0.47 on 20k, 470 on 2000, a lone 1 on 200. The place before it is right."],
        after: ["If there is a k at that place, multiply the number by 1000 first: 0.47 becomes 470."],
        ask: "How many ohms?",
        unit: "Ω",
        replies: {
          right: "Now the picture shows your resistor, with the rings that it should have. Does yours have them? 5% more or less is normal, that is what the gold ring means.",
          small: "Less than 10 Ω. Was there a k on the dial? Then multiply by 1000.",
          empty: "Write a number.",
        },
        aside: ["How are the rings read?", "Hold the gold ring to the right and read from the left. The first two rings are two digits, the third says how many zeros follow. Black 0, brown 1, red 2, orange 3, yellow 4, green 5, blue 6, violet 7, grey 8, white 9."],
      },
      {
        name: "Put it away",
        title: "Done measuring",
        lines: ["The table in the picture is this lesson in short. Two things are left to do:"],
        ticks: ["Red lead into VΩmA. If it stays in 10A, you make a short circuit the next time you measure volts.", "Turn the dial to OFF. This meter does not switch itself off, and its battery runs down."],
        after: [`Now find a dead toy or torch at home that runs on batteries. Touch it where metal is bare: the strips in the battery box, the legs of the switch. <a href="${FAULTS}">The Robotics Wiki</a> lists where faults hide in a real robot.`],
        remember: "hole, dial, touch. And at the end back to VΩmA and OFF.",
        sources: [
          `The meter's holes and ranges, the lone 1, the beep at 50 Ω, the fuse of 0.25 A, 1 million Ω on V, and not to use it on the wall: <a href="${MANUAL}">manual of the DT830</a>. From meter to meter the beep ends somewhere between 20 and 100 Ω.`,
          `1 Ω on mA, 0.01 Ω at 10A, 0.1 Ω in each lead: <a href="${OPENED}">somebody opened and measured one</a>. On Ω the meter sends about 2 mA, on the beep 1.4 mA: <a href="${TESTED}">measured by the same person</a>. When the amperes do not work, the fuse has melted: <a href="${PROJECTA}">manual of another DT830</a>. On Ω a meter bears even 220 V for a short time, so 6 V do no harm: <a href="${VELLEMAN}">manual of the DVM831</a>, a meter of the same kind.`,
          `The fuse's 1.2 Ω: <a href="${FUSES}">Littelfuse</a>. So the 3 Ω are computed: meter 1, fuse 1.2, both leads 0.2, and 0.6 inside four new batteries. The 2 A and the hundredth of a second are computed too. That some meters have no fuse: the same test, and <a href="${HACKADAY}">Hackaday</a>.`,
          `The motor's 0.16 A and 1.5 A: measured by <a href="${MOTOR}">Adafruit</a> on one yellow motor, at 6 V.`,
          `Counting in thousands at a k, and measuring a part by itself: <a href="${KILO}">Adafruit</a>.`,
          `A new battery's 1.6 V, and a fifth left at 1.1 V, measured with 10 Ω joined to it: <a href="${ENERGIZER}">Energizer</a>. A nearly empty one comes back to about 1.2 V when nothing is joined to it: <a href="${TIRED}">measured by Texas Instruments</a>.`,
          `Prices: <a href="${SHOPS[0]}">two</a> <a href="${SHOPS[1]}">shops</a>, 26 December 2026. 230 V in the wall: <a href="${MAINS}">in Bangladesh</a>.`,
          "Which part is broken, and how fast the wheel gets up to speed: assumed. The white beads show which way the current goes and whether it is more or less, not its true speed.",
        ],
      },
    ],
  },
};
