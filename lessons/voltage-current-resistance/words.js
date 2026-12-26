// Every word of this lesson, in both languages. The two say the same: whoever changes one changes the other.
//
//   [burn:Press the switch]      words that can be pressed: they do something in the picture
//   {flash}                      something that the picture gives back
//   <b class="warm">orange</b>   in the colour that the thing has in the picture
//
// `right` names the reply that is right. `aside` is folded: a question that some will ask, and its answer.

const WIKI = "https://jewel-nath.github.io/robotics-wiki/wiki";
const METER = `${WIKI}/lab-tools/measuring/multimeter.html#using-it`;
const SHOPPING = `${WIKI}/lab-tools/measuring/`;
const LEKIWI = `${WIKI}/robots/lekiwi.html`;
const WIRE = `${WIKI}/concepts/wire-voltage-drop-and-fuse.html`;
const ENERGIZER = "https://data.energizer.com/pdfs/alkaline_appman.pdf";
const CHARGER = "https://www.samsung.com/sg/mobile-accessories/travel-adaptor-3-pin-afc-15w-micro-usb-white-ep-ta20uweuggb";
const MAINS = "https://www.worldstandards.eu/electricity/plug-voltage-by-country/bangladesh/";
const VISHAY = "https://www.vishay.com/docs/83055/tlur540.pdf";
const MOTOR = "https://www.adafruit.com/product/3777";
const PATENT = "https://patents.google.com/patent/US2838639A/en";
const RESISTORS = "https://www.vishay.com/docs/28771/basics.pdf";
const KIT = "https://www.sparkfun.com/resistor-kit-1-4w-500-total.html";
const LETTER = "https://en.wikipedia.org/wiki/Electric_current";
const OHM = "https://en.wikipedia.org/wiki/Georg_Ohm";
const TOWERPRO = "https://towerpro.com.tw/product/sg90-7/";
const BOARD = "https://www.busboard.com/documents/datasheets/BPS-DAT-(BB400)-Datasheet.pdf";
const RAILS = "https://core-electronics.com.au/guides/how-to-use-breadboards/";
const VELLEMAN = "https://cdn.velleman.eu/downloads/1/dvm830gbnlfresd.pdf";
const KILO = "https://learn.adafruit.com/multimeters/resistance";
const INNER = "https://data.energizer.com/pdfs/batteryir.pdf";
const POLES = "https://learn.adafruit.com/all-about-leds/what-is-an-led";

const whole = (letter, d) => `<span class="whole">${letter}<svg class="sign" viewBox="0 0 26 16" aria-hidden="true"><path d="${d}"/></svg></span>`; // a letter with the sign after it, never on two lines
const DC = whole("V", "M2 4H24M2 12H7M10.5 12H15.5M19 12H24"); // as on the dial of a meter: a straight line with dashes under it
const AC = whole("V", "M2 8C5 0 9 0 13 8S21 16 24 8"); // and a wave

export const WORDS = {
  bn: {
    title: "Voltage, current, resistance",
    flash: "এক ঝলক, তারপর শেষ।",
    each: "প্রতি second-এ {n}টা",
    counting: "গুনছি",
    left: "{n} বাকি",
    names: { battery: "Battery", switch: "Switch", led: "LED", resistor: "Resistor", later: "পরে চিনবো", instead: "এখন LED-র বদলে", gets: "শক্তি পায়", gives: "শক্তি ছাড়ে", before: "আগে", after: "পরে" },
    sizes: {
      volts: { head: "চেনা কিছু voltage", rows: [["একটা AA battery", "1.5 V"], ["Phone charger", "5 V"], ["বড় robot-এর battery", "12 V"], ["দেয়ালের socket", "230 V"]], danger: "230 V ছুঁলে মানুষ মারা যেতে পারে" },
      amps: { head: "চেনা কিছু current", rows: [["LED-র সীমা", "20 mA"], ["ছোট একটা motor", "160 mA"], ["Phone charge হওয়া", "2 A"]] },
      ohms: { head: "চেনা কিছু resistance", rows: [["ছোট একটা তার", "0.02 Ω"], ["LED আর battery", "13 Ω"], ["একটা resistor", "1000 Ω"], ["আরেকটা resistor", "10 লাখ Ω"]] },
    },
    tried: ["Battery", "Resistor", "Current"],
    water: { tank: "Tank", pump: "Pump + tank = battery", narrow: ["সরু পাইপ", "= resistor"], tap: "কল = switch", count: ["{n}টা ফোঁটা", "প্রতি second-এ"] },
    far: { wire: "লম্বা তার,", lost: "তারেই কমে", servo: "Servo" },
    pieces: { coat: "খোলস, দাগ চিনবো পরে", cap: "ধাতুর মাথা", film: "Carbon", groove: "খাঁজ" },
    kit: { battery: ["Battery, 6 V", "ঠেলা দেয়"], board: ["Breadboard", "সব জোড়া লাগে এখানে"], resistor: ["Resistor", "current আটকায়"], meter: ["Multimeter", "মাপে"], wires: ["তার, 2টা", "পথ বানায়"], led: ["LED", "আলো দেয়"] },
    meter: { screen: "Screen", dial: "Dial", holes: "গর্ত", probes: "Probe", numbers: "Dial-এ সংখ্যা থাকলে" },
    legs: ["লম্বা পা", "খাটো পা"],
    learn: [
      {
        name: "LED পুড়ে গেল",
        title: "LED-টা পুড়ে গেল কেন?",
        lines: [
          "একটা robot রাতে চলবে, তাই আলো চাই: একটা <b>LED</b>। Charger বা TV-র গায়ে যে ছোট্ট আলো জ্বলে থাকে, সেটাই LED।",
          "ছবিতে বাঁয়ে চারটা battery, ডানে নতুন LED, মাঝে তার আর একটা switch। [burn:Switch চাপো]। {flash}",
          "Switch চাপতেই LED-টা পুড়ে যায়, অথচ battery ভালো, LED-ও নতুন। কারণ, ওর ভেতর দিয়ে বেশি বিদ্যুৎ চলে যায়। Robot-এর প্রতিটা জিনিসই একটা সীমা পর্যন্ত বিদ্যুৎ সইতে পারে।",
          "কতটা যাবে, সেটা বুঝতে তিনটা জিনিস চিনতে হবে: বিদ্যুতের ঠেলা, স্রোত আর বাধা। Electronics-এ এদের নাম <b>voltage</b>, <b>current</b> আর <b>resistance</b>।",
          "একটা একটা করে চিনবো, সাদা ফোঁটাগুলোও। তারের রং বলে ঠেলা কোথায় কত: কমলা মানে বেশি, নীল কম, বেগুনি মাঝামাঝি। তারপর LED-টা তুমি নিজেই বাঁচাবে, আর আসল battery দিয়ে মেপে দেখবে।",
        ],
        remember: "LED কখনো সোজা battery-তে লাগাবে না।",
      },
      {
        name: "Charge আর circuit",
        title: "তারের ভেতরে কী চলে?",
        lines: [
          "তারের ভেতরের ধাতুতে ছোট ছোট কণা ঠাসা, নাম <b>charge</b>। ছবির সাদা ফোঁটা ওরাই। আসলে ওরা অসংখ্য, আর চোখে দেখা যায় না।",
          "Battery এদের বানায় না, তারটা আগে থেকেই ভরা, পাইপে যেমন পানি। Battery শুধু ঠেলে, ওরা ঠেলে পরেরজনকে। [water:পানিতে দেখো]।",
          "Charge ফুরায় না, ফিরে এসে battery-র কাছে আবার ঠেলা খায়। তাই একটা গোল পথ চাই, যাওয়ার আর ফেরার: নাম <b>circuit</b>।",
        ],
        ask: "<b>Switch</b> তারের একটা ফাঁক। খুলে দিলে কোন ফোঁটাগুলো থামবে?",
        options: ["Switch-এর আগের", "Switch-এর পরের", "সবগুলো"],
        right: 2,
        replies: [
          "না, সবগুলোই। Battery-র ঠেলায় charge ধাতু ছেড়ে বাতাসে যেতে পারে না। ফাঁকে আটকে সে আগের সবাইকে থামায়। পরের জনদের পেছনে ঠেলার কেউ নেই, তাই নীল। খোলা switch যেন বন্ধ কল। তবে কাটা পাইপে পানি পড়ে যায়, কাটা তারে charge পড়ে না।",
          "না, সবগুলোই। Battery-র ঠেলায় charge ধাতু ছেড়ে বাতাসে যেতে পারে না। ফাঁকে আটকে সে আগের সবাইকে থামায়। পরের জনদের পেছনে ঠেলার কেউ নেই, তাই নীল। খোলা switch যেন বন্ধ কল। তবে কাটা পাইপে পানি পড়ে যায়, কাটা তারে charge পড়ে না।",
          "ঠিক। Battery-র ঠেলায় charge ধাতু ছেড়ে বাতাসে যেতে পারে না। ফাঁকে আটকে সে আগের সবাইকে থামায়। পরের জনদের পেছনে ঠেলার কেউ নেই, তাই নীল। খোলা switch যেন বন্ধ কল। তবে কাটা পাইপে পানি পড়ে যায়, কাটা তারে charge পড়ে না।",
        ],
        remember: "এক জায়গায় খোলা মানে পুরো পথেই কিছু চলে না।",
      },
      {
        name: "Voltage",
        title: "Voltage: কত জোরে ঠেলা",
        lines: [
          "Charge নিজে থেকে চলে না, battery তাকে ঠেলে। কত জোরে ঠেলে, সেটাই <b>voltage</b>।",
          "ছাদের পানির tank ভাবো। Pump পানিকে ওপরে তোলে। যত উঁচুতে তোলে, নামার সময় পানির ঠেলা তত জোরে। [water:পানিতে দেখো]।",
          "Battery-ও তেমনি charge-কে উঁচুতে তোলে, আর charge নেমে আসতে চায়। তাই ছবিতে battery-রা একটার ওপর আরেকটা।",
          "বসাও [one:একটা], [two:দুটো], [four:চারটা], আর দেখো ফোঁটাগুলো কত জোরে ছোটে।",
        ],
        remember: "যত উঁচু থেকে নামে, ঠেলা তত জোরে, মানে voltage তত বেশি।",
      },
      {
        name: "শক্তি",
        title: "উঁচু মানে আসলে কী?",
        lines: [
          "আসল তার তো শুয়েই থাকে, আর battery শুইয়ে রাখলেও একই জোরে ঠেলে। তাহলে উঁচু মানে কী? <b>শক্তি</b> বেশি থাকা।",
          "শক্তি মানে কিছু করার ক্ষমতা। উঁচু tank-এর পানি জোরে ঠেলে, আর নামতে নামতে একটা চাকা ঘোরাতে পারে। নিচের পানি পারে না। [water:পানিতে দেখো]।",
          "Battery প্রতিটা charge-কে তেমনি শক্তি দেয়। পথে charge সেটা ছাড়ে, আলো, তাপ বা নড়াচড়া হয়ে, আর battery-তে ফিরে আবার পায়।",
          "কে কত উঁচুতে, ছবিতে সেটা বলে রং: কমলা উঁচু, নীল নিচু।",
        ],
        remember: "voltage হলো battery প্রতিটা charge-কে কতটা শক্তি দেয়। যত বেশি, ঠেলা তত জোরে।",
        aside: ["Battery এই শক্তি পায় কোথায়?", "ওর ভেতরের রাসায়নিক বিক্রিয়া থেকে। Charge ফুরায় না, সে শুধু ঘোরে। বিক্রিয়ার মালমশলা ফুরালে battery শেষ। Rechargeable battery-তে charger বিক্রিয়াটা উল্টো চালায়।"],
      },
      {
        name: "Volt",
        title: "কত volt?",
        lines: [
          "Voltage মাপা হয় <b>volt</b>-এ, লেখা হয় V। একটা পেন্সিল battery (AA), remote-এ যেমন থাকে, তোলে 1.5 V। বসাও [one:একটা], [two:দুটো], [four:চারটা]: প্রতিটা আগেরটার মাথা থেকে আরও 1.5 V তোলে।",
          "+ হলো battery-র উঁচু মাথা, − নিচু মাথা। Charge বের হয় + দিয়ে, ফেরে − এ। কত উঁচু, সেটা বলতে গেলে কোথা থেকে মাপছি, তাও বলতে হয়। এখানে মাপা হয় নিচু মাথা থেকে, তাই ওটা 0 V।",
          "তারের রং বলে সেখানে কত: <b class=\"warm\">কমলা 6 V</b>, <b class=\"cool\">নীল 0 V</b>, মাঝের রং মাঝামাঝি।",
          "এবার [open:switch খোলো]। ফোঁটা থামে, কিন্তু battery-র দুই মাথার তফাত সেই {volts} V-ই থাকে, বন্ধ কলের পেছনে যেমন পানির ঠেলা।",
        ],
        remember: "voltage সব সময় দুই জায়গার মাঝে: charge-এর শক্তি এক জায়গায় অন্যটার চেয়ে কত বেশি। কিছু না চললেও সেটা থাকে।",
      },
      {
        name: "Current",
        title: "Current: এক second-এ কতটা",
        lines: [
          "তারের একটা জায়গায় চোখ রাখো, ছবিতে যেখানে গোল দাগ। এক second-এ ওখান দিয়ে যতটা charge যায়, সেটাই <b>current</b>। পানির বেলায়: এক second-এ কত লিটার। [water:পানিতে দেখো]।",
          "মাপা হয় <b>ampere</b>-এ, লেখা হয় A। ছোট current লেখা হয় mA-তে, পুরো নাম milliampere। <a href=\"../units/index.html?bn#learn-2\">Milli</a> মানে হাজার ভাগের এক ভাগ: 1000 mm-এ যেমন 1 m, 1000 mA-তে তেমন 1 A।",
          "গোল দাগে গুনে দেখো: প্রতি second-এ 2টা ফোঁটা। এই ছবির মাপে 1টা মানে 10 mA, তাই এটা 20 mA। 1 A হলে যেত 100টা।",
          "এবার ঠেলা বদলাও: [one:একটা battery], [two:দুটো], [four:চারটা]। ঠেলা বেশি হলে প্রতিটা ফোঁটা জোরে ছোটে। তাই এক second-এ বেশি ফোঁটা দাগটা পার হয়, মানে current বেশি।",
        ],
        remember: "voltage ঠেলে, current চলে। ঠেলা বাড়লে current-ও বাড়ে।",
        aside: ["Charge কি electron?", "তারের ভেতরে যে charge চলে, সেটা electron। আসলে সে যায় − থেকে + এর দিকে। Electron চেনার অনেক আগে মানুষ ধরে নিয়েছিল + থেকে −, সেটাই রয়ে গেছে। হিসাব দুইভাবেই এক, তাই সব ছবিতে + থেকে − আঁকা হয়।", "Electron খুব ছোট: এখানে একটা ফোঁটা মানে প্রায় 620 কোটি কোটি electron।"],
      },
      {
        name: "Resistance",
        title: "Resistance: যা আটকে রাখে",
        lines: [
          "বেশি current-এ LED পুড়েছিল। Current আটকে রাখার জন্যই একটা জিনিস আছে, নাম <b>resistor</b>।",
          "ভেতরে থাকে carbon, পেন্সিলের শিষে যেমন। চলতে গিয়ে charge তাতে বারবার হোঁচট খায়। পথ লম্বা হলে হোঁচট বেশি, সরু হলে একসাথে কম charge যেতে পারে। [water:পানিতে দেখো]।",
          "পুরো পথ charge-এ ঠাসা, তাই এখানে কম গেলে সবখানেই কম যায়।",
          "কতটা আটকায়, সেটাই <b>resistance</b>। মাপা হয় <b>ohm</b>-এ, লেখা হয় Ω। বসাও [r100:100 Ω], [r300:300 Ω], [r1000:1000 Ω], আর দেখো পথটা কত লম্বা হয়।",
          "সব কিছুরই একটু থাকে: LED আর চারটা battery-র মিলে 13 Ω, এগুলো যারা বানায় তাদের দেওয়া মাপ থেকে। তারের তামায় হোঁচট খুব কম, তাই প্রায় নেই।",
          "[inside:Resistor-টা খুলে দেখো]: carbon-এর গায়ে প্যাঁচ দিয়ে খাঁজ কাটা, তাই পথটা লম্বা আর সরু।",
        ],
        remember: "resistance যত বেশি, current তত কম।",
      },
      {
        name: "Voltage কমে",
        title: "Resistor পার হতে voltage কমে",
        lines: [
          "Battery charge-কে {volts} V উঁচুতে তোলে। Resistor-এ প্রতিটা হোঁচটে সে একটু শক্তি ছাড়ে, মানে একটু নামে, সিঁড়ির ধাপের মতো। ছবিতে দেখো: resistor-এর ওপরে {volts} V, নিচে 0 V। তারে হোঁচট প্রায় নেই, তাই রং একই থাকে।",
          "গোল পথ শেষ হয় battery-র নিচু মাথায়, তাই যতটা ওঠে, ততটাই নামে। [two:দুটো battery] দিয়ে দেখো, তারপর [four:চারটা]।",
          "হোঁচটে তাপও হয়, হাত ঘষলে যেমন, তাই resistor একটু গরম হয়। LED-র ভেতরেও তাই: current যত বেশি, তাপ তত বেশি, আর সেই তাপেই সে পুড়েছিল।",
          "এবার [open:switch খোলো], এখানে সেটা নিচের তারে। কিছু চলে না, তাই হোঁচট নেই, কেউ নামেও না: switch পর্যন্ত সবাই {volts} V উঁচুতেই দাঁড়িয়ে থাকে, বন্ধ কলের পেছনের পানির মতো।",
        ],
        remember: "resistor-এ voltage কমে, তবে শুধু current চললে।",
      },
      {
        name: "নেড়ে দেখো",
        title: "একটা নাড়াও, current দেখো",
        lines: ["এবার নিজে খুঁজে বের করো, তিনটার সম্পর্ক কী। একবারে একটা জিনিস বদলাও। প্রতিটা চেষ্টা ছবির ছকে লেখা হয়ে যাবে।"],
        sliders: { volts: "Battery", ohms: "Resistor" },
        after: [
          "Battery [v3:3 V] থেকে [v6:6 V] করো: ঠেলা দ্বিগুণ। Current কত গুণ হলো, ছকে দেখো।",
          "Battery 6 V-ই থাক। Resistor [r300:300 Ω] থেকে [r600:600 Ω] করো: বাধা দ্বিগুণ। Current এবার কত?",
        ],
        remember: "ঠেলা দ্বিগুণ হলে current দ্বিগুণ। বাধা দ্বিগুণ হলে current অর্ধেক।",
        aside: ["Programmer-এর ভাষায়: resistor কি rate limiter?", "অনেকটা। LED হলো এমন service, যা বেশি request-এ মরে যায়। Current হলো প্রতি second-এ কত request আসে, আর resistor সামনে বসে সেটা কমিয়ে রাখে। তবে rate limiter-এর সীমা ঠিক করা থাকে, বাড়তি request সে ফেরত দেয়। Resistor কাউকে ফেরায় না, তার সীমাও ঠিক করা না: voltage দ্বিগুণ হলে current-ও দ্বিগুণ হয়ে যায়।"],
      },
      {
        name: "Ohm's law",
        title: "Ohm's law: তিনটার এক নিয়ম",
        lines: [
          "ছকে যা দেখলে, তা এক লাইনে: <b>current = voltage ÷ resistance</b>। ভাগ কেন? বাধা দ্বিগুণ হলে current অর্ধেক, তিনগুণ হলে তিন ভাগের এক ভাগ। ভাগ করলে ঠিক তা-ই হয়।",
          "ছোট করে লেখা হয় I = V ÷ R, যেখানে I হলো current, R হলো resistance। V হলো resistor-এ যত volt কমে: এখানে পুরো 6, কারণ পথে আর তেমন কিছু নেই।",
          "ছবিতে হিসাবটা ধাপে ধাপে, ভাগটা calculator-এ। সংখ্যার পরে বসলে V মানে volt। ফল আসে A-তে, 1000 দিয়ে গুণ করলে mA।",
        ],
        remember: "I = V ÷ R, আর current আসে A-তে।",
        aside: ["Ohm কে? আর current-এর অক্ষর I কেন?", "Georg Ohm একজন জার্মান বিজ্ঞানী, নিয়মটা তিনি ছাপেন 1827 সালে। অক্ষরটা এসেছে French <i>intensité</i> থেকে, মানে জোর। Ampere নামটাও একজন French বিজ্ঞানীর, André-Marie Ampère।"],
      },
      {
        name: "নিয়মটা ঘোরাও",
        title: "নিয়মটা ঘুরিয়ে নাও",
        lines: [
          "15 ÷ 3 = 5 জানা থাকলে 5 × 3 = 15 আর 15 ÷ 5 = 3-ও জানা। তিনটা সংখ্যা, তিনভাবে লেখা। V, I আর R-ও তাই।",
          "যেটা বের করতে চাও, তার লাইনটা চাপো। ছবি হিসাবটা করে দেখাবে:",
        ],
        sum: [["[findI:I = V ÷ R]", "15 ÷ 3 = 5", "কত current যাবে"], ["[findV:V = I × R]", "5 × 3 = 15", "কত volt কমবে"], ["[findR:R = V ÷ I]", "15 ÷ 5 = 3", "কোন resistor লাগবে"]],
        after: ["6 V, 300 Ω আর 0.02 A প্রতিটায় একই। Current সব সময় A-তে বসে, mA-তে না।"],
        remember: "যেকোনো দুটো জানা থাকলে তৃতীয়টা বের করা যায়।",
        aside: ["এভাবে ঘোরানো যায় কেন?", "একটা পাল্লা দিয়ে ধাপে ধাপে দেখানো আছে <a href=\"../turning-a-formula/index.html?bn\">“সূত্র ঘোরানো” lesson-এ</a>।"],
      },
      {
        name: "LED-র ভাগ",
        title: "LED কত volt নেয়?",
        lines: [
          "এবার LED-তে ফিরি, পথে একটা resistor রেখে। LED-র ভেতরে charge নামে এক লাফে, আর সেই লাফ থেকেই আলো হয়। হোঁচটও আছে, তবে খুব অল্প।",
          "লাফটা প্রায় 2 V-এর, current কম হোক বা বেশি। Current না চললে লাফও নেই। বসাও [two:দুটো battery], তারপর [four:চারটা]: আলো বদলায়, কিন্তু LED-র ভাগ 2 V-ই থাকে।",
          "যতটা ওঠে, ততটাই নামে। তাই battery যত volt-ই তুলুক, LED নেয় 2 V, আর বাকিটা নামে resistor-এ: 6 V হলে 4 V।",
          "কেন 2, আর অন্য রঙে কত, সেটা “Diode আর LED” lesson-এ।",
        ],
        remember: "LED নেয় 2 V, বাকিটা নামে resistor-এ।",
      },
      {
        name: "কেন পুড়েছিল",
        title: "এবার বোঝা যায়, কেন পুড়েছিল",
        lines: [
          "প্রথম ছবিতে resistor ছিল না। LED নিলো তার 2 V, কিন্তু বাকি 4 V নামবে কোথায়?",
          "আছে শুধু LED আর battery-র ভেতরের সেই অল্প হোঁচট, মিলে মাত্র 13 Ω, resistance-এর ছকে যেমন ছিল। পুরো 4 V ওখানেই নামে। তাই Ohm's law-এ V এবার 4, R 13:",
        ],
        sum: [["6 V − 2 V = 4 V", "LED-র লাফের পরে বাকি"], ["4 V ÷ 13 Ω = 0.31 A", "310 mA, LED-র সীমার 15 গুণ"]],
        after: ["[burn:Switch চাপো], এবার ঘটনাটা ধীরে দেখাচ্ছি। LED-র যে ছোট্ট টুকরোটা আলো দেয়, এত current-এর তাপে সেটা পুড়ে যায়। পথও সেখানে কাটে, তাই শেষে 0 mA।"],
        remember: "LED নিজে current প্রায় আটকায় না, সেটা তোমার কাজ।",
      },
      {
        name: "LED বাঁচানো",
        title: "এবার LED-টা বাঁচবে",
        lines: ["নতুন একটা LED নাও, আর বাকি 4 V নামার জন্য একটা resistor। কত Ω? Current রাখতে হবে 20 mA-এর নিচে, মানে 0.02 A-এর নিচে। জানা V আর I, চাই R, তাই R = V ÷ I:"],
        sum: [["4 V ÷ 0.02 A = 200 Ω", "এতে যায় 20 mA, একদম সীমায়"], ["4 V ÷ 330 Ω = 0.012 A", "এতে যায় 12 mA, সীমার নিচে"]],
        after: [
          "200 Ω-এর বেশি হলেই চলে, তবে যত বেশি, আলো তত কম। Resistor বানানো হয় বাঁধা কিছু মাপে, যেমন 220 আর 330। আমরা নিই 330, সীমা থেকে দূরে থাকতে। ওর পাশে ভেতরের 13 Ω এত কম যে বাদ দেওয়া যায়।",
          "[save:330 Ω resistor বসাও]: LED জ্বলতেই থাকে। Resistor-এ নামে 4 V, LED-তে 2 V, মিলে battery-র 6 V।",
          "এখন তুমি আগেই হিসাব করে বলতে পারো, কোনটা পুড়বে আর কোনটা বাঁচবে।",
        ],
        remember: "LED-র পথে resistor বসাও, সে-ই current ঠিক করে।",
      },
    ],
    practice: [
      {
        name: "কোথায় বেশি",
        ask: "Current কোথায় বেশি?",
        how: "Resistor current-কে আটকায়। তাহলে এক second-এ কোথায় বেশি charge যায়: resistor-এর আগে, না পরে?",
        options: ["Resistor-এর আগে", "Resistor-এর পরে", "দুই জায়গায় সমান"],
        right: 2,
        replies: [
          "না, দুই জায়গাতেই 20 mA। গোল পথটা charge-এ ঠাসা, তাই এক জায়গায় কম গেলে সবখানেই কম যায়। Resistor পুরো পথের current কমায়।",
          "না, দুই জায়গাতেই 20 mA। পরে বেশি হলে বাড়তি charge আসতো কোথা থেকে? মাঝপথে কেউ charge বানায় না।",
          "ঠিক। যত ঢোকে, তত বের হয়। কমে শুধু voltage: তারের রং বদলেছে, ফোঁটার গতি বদলায়নি। তাই resistor LED-র আগে বসুক বা পরে, LED একই current পায়।",
        ],
      },
      {
        name: "কত ohm",
        ask: "Battery 6 V, চাই 40 mA current। Resistor কত Ω?",
        how: "জানা আছে voltage আর current, বের করতে হবে resistance। তাই R = V ÷ I লাগবে। সূত্রে current বসে A-তে, mA-তে না।",
        unit: "Ω",
        replies: {
          right: "ঠিক। 40 mA মানে 0.04 A, আর 6 ÷ 0.04 = 150 Ω।",
          milli: "না। 40 mA-কে আগে A বানাও: 40 ÷ 1000 = 0.04 A। তারপর 6 ÷ 0.04।",
          times: "না, গুণ হয়ে গেছে। R = V ÷ I, মানে voltage-কে current দিয়ে ভাগ।",
          upside: "না, উল্টো ভাগ হয়েছে। Voltage-কে ভাগ করো current দিয়ে, current-কে voltage দিয়ে না।",
          wild: "না। বাধা এত কম যে current বিপজ্জনক, তাই ছবির সংখ্যাটা লাল। আগে 40 mA-কে A বানাও, তারপর 6-কে সেটা দিয়ে ভাগ করো।",
          low: "না, বাধা কম হয়ে গেছে। ছবিতে current 40 mA-এর বেশি। 40 mA-কে A বানিয়ে 6-কে সেটা দিয়ে ভাগ করো।",
          high: "না, বাধা বেশি হয়ে গেছে। ছবিতে current 40 mA-এর কম। 40 mA-কে A বানিয়ে 6-কে সেটা দিয়ে ভাগ করো।",
          none: "না। 0 Ω মানে কোনো বাধাই নেই, + আর − সোজা জোড়া। এর নাম short circuit: তার আর battery গরম হয়ে পুড়তে পারে।",
          empty: "একটা সংখ্যা লেখো।",
        },
        aside: ["আটকে গেলে: অন্য সংখ্যা দিয়ে পুরো হিসাবটা", "ধরো battery 5 V, আর current চাই 10 mA।", "1. mA থেকে A: 10 ÷ 1000 = 0.01 A।", "2. সূত্রে বসাও: R = 5 ÷ 0.01।", "3. দশমিক সরাতে দুটোকেই 100 দিয়ে গুণ করো: 500 ÷ 1 = 500 Ω।"],
      },
      {
        name: "কাটা তার",
        ask: "Robot-এর আলো জ্বলছে না। তারটা কোথায় কাটা?",
        how: [
          "তারের plastic আস্ত, কাটা শুধু ভেতরের ধাতুটা, তাই চোখে দেখা যায় না। খুঁজবে <b>multimeter</b> দিয়ে, ছোট নাম meter। ওর দুই তারের মাথায় দুটো কাঠি, নাম <b>probe</b>। লাল probe-এর জায়গাটা কালোটার চেয়ে কত volt উঁচু, screen-এ সেটাই আসে।",
          "কালোটা battery-র − এ ধরা: ওখানে 0 V, উচ্চতা মাপা শুরু ওখান থেকেই। লালটা ছোঁয়াও [p1:1], [p2:2], [p3:3] আর [p4:4]-এ: এসব জায়গায় তার জোড়া লাগে, তাই ধাতু খোলা। ধূসর তার মানে এখনো মাপা হয়নি।",
        ],
        options: ["1 আর 2-এর মাঝে", "2 আর 3-এর মাঝে", "3 আর 4-এর মাঝে"],
        right: 1,
        replies: [
          "না। 1 আর 2 দুটোতেই 6 V, মানে ওখানে তার ঠিক আছে। মাঝে resistor আছে, তবু কিছু কমেনি: current না চললে হোঁচট নেই, কমাও নেই। খোঁজো কোথায় 6 V হঠাৎ 0 V হয়ে যায়।",
          "ঠিক। 2-এ 6 V, 3-এ 0 V, তাই তার কাটা এদের মাঝে। Current চলছিল না, তাই resistor-এ কিছু কমেনি, আর LED-তেও 2 V-এর লাফ হয়নি। তারটা বদলাতেই আলো জ্বললো।",
          "না। 3 আর 4 দুটোতেই 0 V, মানে 3 থেকে battery-র − পর্যন্ত তার ঠিক আছে। মাঝে LED আছে, তবু তফাত নেই: current না চললে ওর 2 V-এর লাফও নেই। খোঁজো কোথায় 6 V হঠাৎ 0 V হয়ে যায়।",
        ],
      },
      {
        name: "লম্বা তার",
        ask: "লম্বা তারে কত V কমে যায়?",
        how: [
          "Robot arm-এর শেষ <b>servo</b>-টা দুর্বল। Servo হলো এমন motor, যে বলে দেওয়া কোণে গিয়ে থামে। পুরো জোর পেতে এর 6 V চাই।",
          `ওর তার লম্বা আর চিকন, তাই তারের resistance এবার ধরতে হবে: আসা-যাওয়া মিলিয়ে 0.5 Ω। Motor তো শুধু resistor না: কত current নেবে, সে নিজেই ঠিক করে, কিছু তোলার সময় 2 A। কেন, সেটা <a href="../dc-motor/index.html?bn">“DC motor” lesson-এ</a>।`,
          "এই current তার দিয়েও যায়, আর সেখানে হোঁচটে হোঁচটে কিছু volt কমে। হিসাব করো শুধু তারটার: জানা I আর R, চাই V, তাই V = I × R।",
        ],
        unit: "V",
        replies: {
          right: "ঠিক। 2 × 0.5 = 1 V তারেই কমে, servo পায় 6-এর বদলে 5 V। তাই সে দুর্বল। তার মোটা বা খাটো হলে resistance কম, কমেও কম।",
          divided: "না, এবার ভাগ না, গুণ: V = I × R।",
          left: "না। 5 V হলো servo যা পায়। প্রশ্ন হলো, 6 V-এর বাকিটা কত, যেটা তারেই কমে যায়।",
          wrong: "না। V = I × R, এখানে 2 × 0.5। 0.5 দিয়ে গুণ মানে অর্ধেক করা।",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
    ],
    build: [
      {
        name: "যা লাগবে",
        title: "যা লাগবে",
        lines: [
          `ছবিতে ছয়টা জিনিস, নামের নিচে কাজ। সবই electronics-এর দোকানে মেলে, <a href="${SHOPPING}">Robotics Wiki বলে কোনটা নেবে</a>। LED নাও লাল বা হলুদ, 5 mm মাপের। তার হবে jumper wire, যার দুই মাথায় শক্ত pin থাকে।`,
          "চারটা battery বসবে একটা খাপে, নাম holder। ভেতরে একটার + পরেরটার − এর সাথে জোড়া, তাই মিলে 6 V। হাতে লাগলে ভয় নেই, শরীরের বাধা 6 V-এর জন্য অনেক বেশি। তবু battery বসাবে সবার শেষে: holder-এর দুই তার ছুঁয়ে গেলে আটকানোর কিছু থাকে না, আর ওগুলো খুব গরম হয়।",
          "Holder-এর লাল তারটা +, কালোটা −। বাকি তার যেকোনো রঙের হলেই চলবে, ছবিতে তারের রং মানে voltage।",
          "Resistor এবার 1000 Ω: হিসাব সহজ, আর 200-এর অনেক ওপরে বলে LED নিরাপদ। ওর গায়ে চারটা দাগ: বাদামি 1, কালো 0, লাল মানে পেছনে আরও দুটো শূন্য, আর সোনালি মানে আসলটা 5% কম বা বেশি হতে পারে।",
        ],
        aside: ["অন্য resistor-এর দাগ পড়বো কীভাবে?", "সোনালি দাগ ডানে রেখে বাঁ থেকে পড়ো। প্রথম দুটো দাগ দুটো সংখ্যা, তৃতীয়টা বলে পেছনে কয়টা শূন্য। কালো 0, বাদামি 1, লাল 2, কমলা 3, হলুদ 4, সবুজ 5, নীল 6, বেগুনি 7, ধূসর 8, সাদা 9।"],
      },
      {
        name: "Meter",
        title: "Meter-এর সাথে পরিচয়",
        lines: [
          "Meter তিনটাই মাপে: resistance, voltage আর current। কী মাপবে, সেটা ওকে দুই জায়গায় বলতে হয়: লাল তারের <b>গর্তে</b>, আর <b>dial</b>-এ।",
          "লাল তার যায় সেই গর্তে, যার পাশে লেখা যা মাপছো: Ω, V বা mA। Dial-ও সেই চিহ্নে। কালো তার সব সময় COM-এ: common, সব মাপে একই। চাপো [askOhms:Ω], [askVolts:V], [askAmps:mA], ছবি দেখাবে।",
          "এই meter-এ তিনটার একটাই গর্ত, VΩmA। তোমারটা অন্যরকম হতে পারে: [apart:mA-র গর্ত আলাদা], আর dial-এ সংখ্যা নেই, কারণ সীমা সে নিজেই বেছে নেয়। নিয়ম একই।",
          "Dial-এ সংখ্যা থাকলে প্রতিটা একটা সীমা। নাও যা আসার কথা, তার ঠিক ওপরেরটা। আমাদের তিনটা মাপে: 1000 Ω-এ 2k, 6 V-এ 20, আর 6 V ÷ 1000 Ω, মানে 6 mA-এ 20m। k মানে হাজার, m মানে milli। 10A বড় current-এর জন্য। অন্য যেকোনো meter: পরের lesson <a href=\"../multimeter/index.html?bn\">“Multimeter”</a>-এ।",
        ],
        remember: "সব meter-এ, সব মাপে তিন ধাপ: গর্ত, dial, তারপর দুই probe দিয়ে ছোঁয়া।",
      },
      {
        name: "Resistance মাপো",
        title: "প্রথম মাপ: resistor",
        lines: ["তোমার resistor কি সত্যিই 1000 Ω? মেপে দেখো, কোথাও লাগানোর আগে: meter Ω মাপে নিজের একটু current দিয়ে, battery-র current মিশলে ভুল আসে। করা হলে টিক দাও, হলুদ দাগ পরেরটা দেখাবে।"],
        ticks: [
          "কালো তার COM-এ, লাল তার যে গর্তে Ω লেখা: ছবিতে VΩmA।",
          "Dial Ω-তে। সংখ্যা থাকলে 2k, মানে 2 হাজার: 1000-এর ঠিক ওপরে।",
          "দুই probe চেপে ধরো resistor-এর দুই পায়ে। আঙুল লাগলেও চলে।",
        ],
        after: ["2k-তে অনেক meter হাজারে দেখায়: 0.998 মানে 0.998 হাজার, লেখো 998। Probe না লাগলে আসে বাঁয়ে একা একটা 1, বা OL।"],
        ask: "Meter কত দেখায়?",
        unit: "Ω",
        replies: {
          right: "ঠিক আছে। 950 থেকে 1050, সবই 5%-এর ভেতরে।",
          kilo: "ঠিক আছে, এই meter হাজারে গোনে: 1.000 মানে 1000 Ω। তবে শুধু একটা 1 দেখালে probe আবার চেপে ধরো।",
          off: "না, 1000 থেকে দূরে। দাগের রংগুলো আরেকবার মেলাও, আর probe শক্ত করে ধরো।",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "Breadboard",
        title: "কোন গর্ত কার সাথে জোড়া?",
        lines: [
          "গর্তের নিচে ধাতুর পাত লুকানো। এক পাতের সব গর্ত জোড়া, যেন একটাই তার। [strips:পাতগুলো দেখো], বা ছবিতে যেকোনো গর্ত চাপো।",
          "গর্তের নাম board-এই ছাপা: পাশের অক্ষর আর ওপরের সংখ্যা। একই সংখ্যার পাঁচটা গর্ত এক পাতে: [upper:F10 থেকে J10]। মাঝের খাঁজের ওপাশে আলাদা পাত: [lower:A10 থেকে E10]।",
          "দুই ধারে লম্বা পাত, নাম <b>rail</b>: [plus:+ চিহ্নের পুরো সারি], [minus:− চিহ্নের পুরো সারি]। চারটা rail-ই আলাদা। বড় board-এ কখনো rail মাঝখানে কাটা থাকে, রঙিন দাগটাও সেখানে ভাঙা।",
        ],
        ask: "Resistor-এর দুই পা H10 আর G10-এ ঢোকালে current কোন পথে যাবে?",
        options: ["Resistor দিয়ে", "গর্তের তলার পাত দিয়ে"],
        right: 1,
        replies: [
          "না। H10 আর G10 একই পাতে, তাই এখানে পথ দুটো: resistor, আর তলার পাত। পাত প্রায় কিছুই আটকায় না, তাই প্রায় সব charge ওই সহজ পথে যায়। দুই পা বসাতে হয় দুই আলাদা পাতে।",
          "ঠিক। H10 আর G10 একই পাতে, তাই এখানে পথ দুটো: resistor, আর তলার পাত। পাত প্রায় কিছুই আটকায় না, তাই প্রায় সব charge ওই সহজ পথে যায়। দুই পা বসাতে হয় দুই আলাদা পাতে।",
        ],
        aside: ["আমার board-এ কোন গর্ত জোড়া, meter কি বলতে পারে?", "পারে। Battery ছাড়া দুই গর্তে দুটো তার ঢোকাও। Dial Ω-তে, সংখ্যা থাকলে সবচেয়ে ছোটটায়। দুই probe ধরো তার দুটোর খোলা মাথায়। প্রায় 0 মানে গর্ত দুটো জোড়া। বাঁয়ে একা একটা 1, বা OL মানে আলাদা।"],
      },
      {
        name: "Circuit বানাও",
        title: "Circuit-টা বানাও",
        lines: ["সব লাগবে board-এর ওপরের অর্ধেকে। Battery বসবে সবার শেষে।"],
        warning: "Battery-র + আর − তার কখনো একটা আরেকটায় ছোঁয়াবে না। মাঝে আটকানোর কিছু নেই, তাই তার আর battery খুব গরম হয়। এর নাম <b>short circuit</b>। কিছু গরম হলে তখনই একটা battery খুলে নাও।",
        ticks: [
          "Resistor-এর দুই পা H10 আর H20-এ ঢোকাও, যেকোনো দিকে।",
          "একটা তার ওপরের + rail-এর যেকোনো গর্ত থেকে J10-এ। J10 আর H10 এক পাতে, তাই তারটা resistor-এর পা পেয়ে যায়।",
          "আরেকটা তার J20 থেকে ওপরের − rail-এ।",
          "Holder-এর + তার ওই + rail-এ, − তার ওই − rail-এ।",
          "এবার battery চারটা বসাও, holder-এ আঁকা + আর − দেখে।",
        ],
        after: ["গোল পথ তৈরি, LED আসবে শেষে। নিচে একই circuit, engineer-রা যেভাবে আঁকে: battery-র লম্বা দাগ +, খাটোটা −।"],
        aside: ["Holder-এর তার গর্তে ঢুকছে না?", "মাথার চিকন তারগুলো পাকিয়ে একটা শক্ত মাথা বানাও। তবু না ঢুকলে জোর করবে না, একটা বাড়তি jumper wire নাও: ওর এক মাথার pin-এ holder-এর তারটা শক্ত করে পেঁচিয়ে দাও, আর অন্য মাথা ঢোকাও গর্তে।"],
      },
      {
        name: "Voltage মাপো",
        title: "Voltage মাপো",
        lines: ["Voltage মাপা মানে দুই জায়গার উচ্চতার তফাত দেখা। তাই probe দুটো ধরতে হয় resistor-এর দুই পাশে। V-তে meter-এর নিজের বাধা বিশাল, প্রায় কিছু যায় না, তাই circuit বদলায় না। Battery খুলবে না।"],
        ticks: [
          "লাল তার V-এর গর্তে, ছবিতে VΩmA। কালোটা COM-এ।",
          `Dial V-তে, সংখ্যা থাকলে 20। দুই রকম V থাকলে ${DC} বা DCV: DC মানে একমুখী, battery-র মতো। AC এলে SELECT বোতাম চাপো।`,
          "লাল probe ধরো resistor-এর H10-এর পায়ে, কালোটা H20-এর পায়ে। সংখ্যার আগে − এলে উল্টো ধরেছো, ক্ষতি নেই।",
        ],
        after: ["আসার কথা 6 V-এর কাছাকাছি। 0 দেখালে কোথাও জোড়া লাগেনি। ছোট ছবিতে গোল V-টা হলো meter, resistor-এর পাশে জোড়া।"],
        ask: "Meter কত দেখায়?",
        unit: "V",
        replies: {
          right: "ঠিক আছে। নতুন AA battery 1.5 V-এর একটু বেশিও দেখায়।",
          turned: "মাপ ঠিক আছে। সামনে − মানে probe দুটো উল্টো ধরা, ক্ষতি নেই।",
          low: "Rechargeable battery হলে ঠিক আছে: ওরা প্রতিটা 1.2 V দেয়। না হলে battery পুরোনো, বা একটা উল্টো বসানো।",
          none: "0 মানে কোথাও জোড়া লাগেনি। Rail-এর তার দুটো দেখো।",
          high: "চারটা AA-তে এত হয় না। Dial V-তে আছে তো?",
          empty: "একটা সংখ্যা লেখো।",
        },
        aside: ["দুই রকম V কেন?", `Battery-র current এক দিকেই চলে, নাম DC: ${DC} বা DCV। দেয়ালের socket-এ দিক বারবার বদলায়, নাম AC: ${AC} বা ACV। Socket মাপতে যাবে না, 230 V মানুষ মারতে পারে।`],
      },
      {
        name: "ফাঁক বানাও",
        title: "Current মাপার আগে",
        lines: ["Current গুনতে হলে সবটুকু charge-কে যেতে হবে meter-এর ভেতর দিয়ে। তাই পথটা এক জায়গায় খোলো, meter বসবে সেই ফাঁকে।"],
        warning: "mA-তে meter নিজে প্রায় কিছু আটকায় না। তাই voltage মাপার মতো resistor বা battery-র দুই মাথায় ধরলে current লাফিয়ে বাড়ে, আর <b>fuse</b> গলে যায়: meter বাঁচানোর চিকন একটা তার।",
        ticks: [
          "Probe দুটো সরাও। লাল তার যে গর্তে mA লেখা: ছবিতে সেই VΩmA-ই, 10A না।",
          "Dial mA-তে, এবারও DC-তে। সংখ্যা থাকলে DCA-র 20m: A মানে ampere, m মানে milli, তাই 20 mA পর্যন্ত।",
          "+ rail থেকে আসা তারের pin-টা J10 থেকে তুলে J8-এ ঢোকাও, তবে পুরোটা না: যতটুকুতে নিজে দাঁড়িয়ে থাকে। একটু ধাতু যেন বাইরে থাকে। 8-এর পাতে আর কিছু নেই, তাই পথ এখানে কাটা। Battery লাগানোই থাক, শুধু pin-টা যেন পথে − rail না ছোঁয়।",
        ],
        after: ["কিছু চলছে না। পরের ধাপে meter জোড়া দেবে 8 আর 10।"],
      },
      {
        name: "Current মাপো",
        title: "Current মাপো",
        lines: ["তোমার মাপে হিসাব: {mineVolts} V ÷ {mineOhms} Ω = {mineAmps} A, মানে {mineMilli} mA। সত্যি কি না, এবার গুনে দেখো।"],
        ticks: [
          "লাল probe ধরো J8-এর pin-এর খোলা ধাতুতে।",
          "কালো probe ধরো resistor-এর H10-এর পায়ে। H20-এ না: তাহলে resistor বাদ পড়ে, আর fuse গলে যায়।",
        ],
        after: ["পথ জোড়া লাগলো, এবার meter-এর ভেতর দিয়ে। 0 দেখালে গর্ত আর dial মেলাও, আবার ধরো। তবু 0 হলে fuse বদলাতে হয়।"],
        ask: "Meter কত দেখায়?",
        unit: "mA",
        replies: {
          right: "মিলে গেছে। কাগজের হিসাব আর আসল circuit এক কথা বলছে।",
          amps: "এটা মনে হয় A। 1000 দিয়ে গুণ করলে mA হয়।",
          low: "হিসাবের চেয়ে কম। Probe দুটো শক্ত করে ধরে আবার দেখো।",
          high: "হিসাবের চেয়ে বেশি। Resistor-টা 1000 Ω-ই তো?",
          none: "Probe দুটো শক্ত করে ধরেও 0 হলে fuse গলে গেছে। কীভাবে বদলায়, নিচে লেখা আছে।",
          empty: "একটা সংখ্যা লেখো।",
        },
        remember: "Ω battery ছাড়া, V দুই পাশে, mA পথ কেটে মাঝখানে।",
        aside: ["Fuse বদলাবো কীভাবে?", "Probe সরিয়ে meter-এর পেছনের স্ক্রু খোলো। ছোট কাচের নলটা fuse, ভেতরে চিকন তার। একই লেখার নতুন একটা বসাও, যেমন 0.2A 250V: 0.2 A-এ গলে, 250 V পর্যন্ত চলে।"],
      },
      {
        name: "LED জ্বালাও",
        title: "এবার LED-টা জ্বালাও",
        lines: ["যে ফাঁকে meter ছিল, সেখানে বসবে একটা LED। পথে resistor আছে, তাই battery লাগানো থাকলেও সে বাঁচবে।"],
        ticks: [
          "Probe সরাও, dial OFF-এ দাও। mA-র গর্ত আলাদা হলে লাল তার V-এর গর্তে ফেরাও, না হলে পরের বার fuse যাবে।",
          "J8-এর pin-টা এবার পুরো ঢোকাও।",
          "LED-র লম্বা পা, মানে + পা, G8-এ, তারের পাতে। খাটো পা G10-এ, resistor-এর পাতে। না জ্বললে ঘুরিয়ে বসাও। উল্টো বসালে ক্ষতি নেই, current শুধু যায় না: কেন, সেটা “Diode আর LED” lesson-এ।",
        ],
        after: ["LED নেয় 2 V, তাই resistor পায় 6 − 2 = 4 V। Current হয় 4 ÷ 1000 = 0.004 A, মানে 4 mA। কম current-এ LED-র ক্ষতি নেই, আলোটা শুধু একটু নরম। নেভাতে একটা battery খুলে নাও।"],
        remember: "আগে হিসাব, তারপর circuit, তারপর মেপে মেলানো।",
        sources: [
          `1.5 V: AA battery-র গায়ে লেখা থাকে, rechargeable-এর গায়ে 1.2 V। নতুন হলে, কিছু না লাগালে, 1.6 V-ও হয় (<a href="${ENERGIZER}">Energizer</a>)।`,
          `Charger-এর 5 V আর 2 A: <a href="${CHARGER}">Samsung-এর একটা charger</a>। Robot-এর 12 V: <a href="${LEKIWI}">LeKiwi</a>। দেয়ালের 230 V: <a href="${MAINS}">Bangladesh-এ</a>।`,
          `LED-র সীমা 20 mA, ওর 2 V, আর উল্টো দিকে 6 V পর্যন্ত ক্ষতি না হওয়া: <a href="${VISHAY}">Vishay-এর TLUR5400</a>। 330 Ω-এ 12 mA আর 1000 Ω-এ 4 mA তাই হিসাব করা। Resistor ছাড়া 13 Ω আর 310 mA-ও হিসাব করা: LED-র ভেতরে 12 Ω, একই data sheet-এর graph থেকে, আর নতুন battery প্রতিটায় 0.15 থেকে 0.3 Ω (<a href="${INNER}">Energizer</a>)। লম্বা পা +: <a href="${POLES}">Adafruit</a>।`,
          `Motor-এর 160 mA: <a href="${MOTOR}">Adafruit</a>-এর মাপা, একটা হলুদ motor-এ, 6 V-এ, খালি ঘুরলে।`,
          "একটা ফোঁটা মানে 0.01 ampere-second charge, আর LED কতক্ষণে পোড়ে: ছবির জন্য ধরে নেওয়া। 620 কোটি কোটি electron: সেখান থেকে হিসাব করা।",
          `ছোট তারের 0.02 Ω: হিসাব করা, 12 cm লম্বা 26 AWG তার, <a href="${WIRE}">wiki-র সূত্রে</a>। Resistor-এর 10, 220, 330 আর 10 লাখ Ω: <a href="${KIT}">SparkFun-এর kit-এ</a> আছে।`,
          `Resistor-এর ভেতরটা: <a href="${PATENT}">Sprague-এর একটা patent</a>, প্রলেপ আর দাগ: <a href="${RESISTORS}">Vishay</a>। কত Ω-এ কয় প্যাঁচ: হিসাব করা, একই film ধরে।`,
          `Current-এর I, আর Ampère: <a href="${LETTER}">Wikipedia</a>। Ohm আর 1827: <a href="${OHM}">Wikipedia</a>।`,
          `Servo-র 2 A: SG90-এর জন্য <a href="${TOWERPRO}">TowerPro</a> বলে 0.5 থেকে 2 A। তারের 0.5 Ω: হিসাব করা, 1.2 m লম্বা 28 AWG তার, একই সূত্রে।`,
          `কোন গর্ত কার সাথে জোড়া: <a href="${BOARD}">BusBoard BB400-এর নকশা</a>। কোনো কোনো rail মাঝখানে কাটা: <a href="${RAILS}">Core Electronics</a>।`,
          `Meter-এর গর্ত, ঘর আর fuse, আর 60 V-এর ওপরে সাবধান হওয়া: <a href="${VELLEMAN}">Velleman DVM830-এর manual</a>। 2k ঘরে হাজারে দেখানো: <a href="${KILO}">Adafruit</a>। Meter নিয়ে আরও: <a href="${METER}">wiki</a>।`,
        ],
      },
    ],
  },
  en: {
    title: "Voltage, current, resistance",
    flash: "A flash, and gone.",
    each: "{n} each second",
    counting: "counting",
    left: "{n} left",
    names: { battery: "Battery", switch: "Switch", led: "LED", resistor: "Resistor", later: "comes later", instead: "instead of the LED", gets: "gets energy", gives: "gives energy off", before: "Before", after: "After" },
    sizes: {
      volts: { head: "Voltages you know", rows: [["One AA battery", "1.5 V"], ["Phone charger", "5 V"], ["A larger robot", "12 V"], ["Wall socket", "230 V"]], danger: "Touching 230 V can kill" },
      amps: { head: "Currents you know", rows: [["The LED's limit", "20 mA"], ["A small motor", "160 mA"], ["Phone that charges", "2 A"]] },
      ohms: { head: "Resistances to compare", rows: [["A short wire", "0.02 Ω"], ["LED and battery", "13 Ω"], ["A resistor", "1000 Ω"], ["Another one", "1 million Ω"]] },
    },
    tried: ["Battery", "Resistor", "Current"],
    water: { tank: "Tank", pump: "Pump + tank = battery", narrow: ["Narrow pipe", "= resistor"], tap: "Tap = switch", count: ["{n} beads", "each second"] },
    far: { wire: "Long wire,", lost: "lost in it", servo: "Servo" },
    pieces: { coat: "Shell, its rings come later", cap: "Metal end", film: "Carbon", groove: "Groove" },
    kit: { battery: ["Battery, 6 V", "pushes"], board: ["Breadboard", "joins everything"], resistor: ["Resistor", "holds the current back"], meter: ["Multimeter", "measures"], wires: ["2 wires", "make the way"], led: ["LED", "gives light"] },
    meter: { screen: "Screen", dial: "Dial", holes: "Holes", probes: "Probes", numbers: "If the dial has numbers" },
    legs: ["long leg", "short leg"],
    learn: [
      {
        name: "The LED burnt out",
        title: "Why did the LED burn out?",
        lines: [
          "A robot will drive at night, so it needs a light: an <b>LED</b>. The tiny light that glows on a charger or a TV is an LED too.",
          "Four batteries on the left, a new LED on the right, wires and a switch between. [burn:Press the switch]. {flash}",
          "Once pressed, the LED burns out, though it is new and the batteries are fine: too much electricity goes through it. Everything in a robot bears only so much of it.",
          "To see how much goes through, get to know electricity's push, its flow, and what holds it back. In electronics they are called <b>voltage</b>, <b>current</b> and <b>resistance</b>.",
          "We take them one by one, the white beads too. A wire's colour is the push there: orange much, blue little, violet between. Then you save the LED, and measure it for real.",
        ],
        remember: "never join an LED straight to a battery.",
      },
      {
        name: "Charge and circuit",
        title: "What moves inside a wire?",
        lines: [
          "The metal in a wire is packed with tiny particles, <b>charge</b>: the white beads. Real ones are countless, too small to see.",
          "The battery does not make them. They fill the wire already, like water in a pipe. The battery only pushes, and each of them pushes the next. [water:See it in water].",
          "Charge is not used up, it comes back to the battery and is pushed again. So it needs a way out and back: a <b>circuit</b>.",
        ],
        ask: "A <b>switch</b> is a gap. While open, which beads stop?",
        options: ["Those before it", "Those after it", "All of them"],
        right: 2,
        replies: [
          "No, all of them. The battery's push cannot get charge out of the metal into the air. Stuck at the gap, it stops all before it. After the gap nobody pushes, so there it is blue. An open switch is a closed tap. But a cut pipe spills water, a cut wire no charge.",
          "No, all of them. The battery's push cannot get charge out of the metal into the air. Stuck at the gap, it stops all before it. After the gap nobody pushes, so there it is blue. An open switch is a closed tap. But a cut pipe spills water, a cut wire no charge.",
          "Right. The battery's push cannot get charge out of the metal into the air. Stuck at the gap, it stops all before it. After the gap nobody pushes, so there it is blue. An open switch is a closed tap. But a cut pipe spills water, a cut wire no charge.",
        ],
        remember: "open in one place, nothing moves anywhere.",
      },
      {
        name: "Voltage",
        title: "Voltage: how hard it is pushed",
        lines: [
          "Charge does not move by itself, the battery pushes it. How hard it pushes is the <b>voltage</b>.",
          "Think of a water tank on a roof. A pump lifts the water. The higher it lifts, the harder the water pushes on its way down. [water:See it in water].",
          "A battery lifts the charge in the same way, and the charge wants to come down again. That is why the batteries stand on top of each other in the picture.",
          "Put in [one:one], [two:two], [four:four], and see how fast the beads run.",
        ],
        remember: "the higher it comes down from, the harder the push, and the larger the voltage.",
      },
      {
        name: "Energy",
        title: "What does high mean here?",
        lines: [
          "Real wires lie flat, and a battery pushes just as hard lying down. So what does high mean? To have more <b>energy</b>.",
          "Energy is the ability to do something. Water from a high tank pushes hard, and can turn a wheel on its way down. Water at the bottom cannot. [water:See it in water].",
          "A battery gives energy to each bit of charge in the same way. On its way the charge gives it off, as light, heat or motion, and back at the battery it gets new energy.",
          "The colour tells how high the charge is: orange is high, blue is low.",
        ],
        remember: "voltage is how much energy the battery gives to each bit of charge. The more, the harder the push.",
        aside: ["Where does a battery get this energy?", "From a chemical reaction inside it. The charge is never used up, it only goes round. When what reacts in there is used up, the battery is empty. In a rechargeable one a charger runs the reaction backwards."],
      },
      {
        name: "Volt",
        title: "How many volts?",
        lines: [
          "Voltage is measured in <b>volts</b>, written V. One AA battery, as in a remote control, lifts by 1.5 V. Put in [one:one], [two:two], [four:four]: each lifts 1.5 V further, from the top of the one before.",
          "+ is the battery's high end, − the low one. Charge leaves at the + and comes back at the −. To say how high something is, one has to say from where. Here it is from the low end, so that is 0 V.",
          "The colour of a wire says how much it is there: <b class=\"warm\">orange 6 V</b>, <b class=\"cool\">blue 0 V</b>, others between.",
          "Now [open:open the switch]. The beads stop, but between the battery's two ends there are still {volts} V, as water pushes behind a closed tap.",
        ],
        remember: "a voltage is always between two places: how much more energy the charge has at one than at the other. It is there even when nothing moves.",
      },
      {
        name: "Current",
        title: "Current: how much in a second",
        lines: [
          "Keep your eye on one place of the wire, where the ring is. How much charge passes there in a second is the <b>current</b>. With water it is: how many litres in a second. [water:See it in water].",
          "It is measured in <b>amperes</b>, written A. Small currents are written in mA, in full milliampere. <a href=\"../units/index.html?en#learn-2\">Milli</a> is a thousandth: as 1000 mm are 1 m, 1000 mA are 1 A.",
          "Count at the ring: 2 beads each second. One bead stands for 10 mA here, so this is 20 mA. At 1 A it would be 100 beads.",
          "Now change the push: [one:one battery], [two:two], [four:four]. With a harder push each bead runs faster. So more beads pass the ring in a second, and that is more current.",
        ],
        remember: "voltage pushes, current flows. More push, more current.",
        aside: ["Is charge the same as electrons?", "The charge that moves in a wire is electrons. They really go from − to +. Long before anybody knew of them, people had settled on + to −, and so it stayed. The sums are the same either way, so every picture shows + to −.", "Electrons are very small: one bead here stands for about 62 million billion of them."],
      },
      {
        name: "Resistance",
        title: "Resistance: what holds it back",
        lines: [
          "Too much current burnt the LED. There is a thing just for holding current back, the <b>resistor</b>.",
          "Inside is carbon, as in a pencil, and the charge keeps bumping into it. The longer the way, the more bumps. The narrower, the less can pass at a time. [water:See it in water].",
          "The whole circuit is packed with charge, so when less gets through in one place, less moves everywhere.",
          "How much it holds back is its <b>resistance</b>. It is measured in <b>ohms</b>, written Ω. Put in [r100:100 Ω], [r300:300 Ω], [r1000:1000 Ω]: the way gets longer.",
          "Everything has a little: an LED and four batteries 13 Ω, by their makers' figures. Copper wire has next to none.",
          "[inside:Open it]: the groove makes the way long and narrow.",
        ],
        remember: "the more resistance, the less current.",
      },
      {
        name: "The voltage falls",
        title: "In a resistor the voltage falls",
        lines: [
          "The battery lifts the charge to {volts} V. At each bump in the resistor it gives off a little energy, so it comes down a step. See the picture: {volts} V above the resistor, 0 V below it. In the wires there are hardly any bumps, so their colour stays.",
          "The circuit ends at the battery's low end, so it comes down as far as it went up. Try [two:two batteries], then [four:four].",
          "The bumps make heat too, as rubbing your hands does, so a resistor gets a little warm. It is the same inside an LED: the more current, the more heat, and that heat burnt it.",
          "Now [open:open the switch], here it is in the lower wire. Nothing moves, so there are no bumps, and nothing comes down: as far as the switch all of it stays {volts} V high, like water behind a closed tap.",
        ],
        remember: "in a resistor the voltage falls, but only while a current flows.",
      },
      {
        name: "Try it",
        title: "Move one, watch the current",
        lines: ["Now find out yourself how the three belong together. Change one thing at a time. The table in the picture writes down whatever you try."],
        sliders: { volts: "Battery", ohms: "Resistor" },
        after: [
          "Take the battery from [v3:3 V] to [v6:6 V]: twice the push. How many times the current is it? Look at the table.",
          "Leave the battery at 6 V. Take the resistor from [r300:300 Ω] to [r600:600 Ω]: twice the resistance. And the current now?",
        ],
        remember: "twice the push, twice the current. Twice the resistance, half the current.",
        aside: ["For programmers: is a resistor a rate limiter?", "Much like one. The LED is a service that dies of too many requests. The current is how many requests come in a second, and the resistor in front keeps them down. But a rate limiter has a fixed limit and turns away what is too much. A resistor turns nobody away, and its limit is not fixed: with twice the voltage, twice the current comes through."],
      },
      {
        name: "Ohm's law",
        title: "Ohm's law: one rule for the three",
        lines: [
          "The table in one line: <b>current = voltage ÷ resistance</b>. Why divide? With twice the resistance half the current is left, with three times a third. That is just what dividing does.",
          "In short: I = V ÷ R. I is the current, R the resistance. V is how many volts fall in the resistor: here all 6, because hardly anything else is in the way.",
          "The picture does the sum step by step, a calculator divides. After a number, V means volt. The result is in A, and times 1000 in mA.",
        ],
        remember: "I = V ÷ R, and the current comes in A.",
        aside: ["Who was Ohm? And why is the current an I?", "Georg Ohm was a German scientist, who published the law in 1827. The I comes from the French <i>intensité</i>, strength. The ampere has its name from a French scientist too, André-Marie Ampère."],
      },
      {
        name: "Turn the rule",
        title: "Turn the rule round",
        lines: [
          "If 15 ÷ 3 = 5, then 5 × 3 = 15 and 15 ÷ 5 = 3. Three numbers, written in three ways. It is the same with I, V and R.",
          "Press the line of the one you look for, and the picture does the sum:",
        ],
        sum: [["[findI:I = V ÷ R]", "15 ÷ 3 = 5", "how much current flows"], ["[findV:V = I × R]", "5 × 3 = 15", "how many volts fall"], ["[findR:R = V ÷ I]", "15 ÷ 5 = 3", "which resistor it takes"]],
        after: ["It is the same 6 V, 300 Ω and 0.02 A each time. The current always goes in as A, not as mA."],
        remember: "know any two, and you can work out the third.",
        aside: ["Why may one turn it round?", "The lesson <a href=\"../turning-a-formula/index.html?en\">“Turning a formula round”</a> shows it step by step, with a balance."],
      },
      {
        name: "The LED's share",
        title: "How many volts does an LED take?",
        lines: [
          "Back to the LED, this time with a resistor in the way. In an LED the charge comes down in one jump, and that jump makes the light. There are bumps too, but very few.",
          "The jump is about 2 V, whether the current is small or large. No current, no jump. Put in [two:two batteries], then [four:four]: the light changes, but the LED's share stays 2 V.",
          "What goes up comes down. So however many volts the battery lifts, the LED takes 2 V, and the rest falls in the resistor: 4 V of 6 V.",
          "Why 2, and in other colours: in the lesson “Diode and LED”.",
        ],
        remember: "an LED takes 2 V, the rest falls in the resistor.",
      },
      {
        name: "Why it burnt",
        title: "Now one can see why it burnt",
        lines: [
          "The first picture had no resistor. The LED took its 2 V, but where could the other 4 V fall?",
          "There are only those few bumps inside the LED and the battery, 13 Ω together, as in the table of resistances. All 4 V fall there. So in Ohm's law V is 4 now, and R is 13:",
        ],
        sum: [["6 V − 2 V = 4 V", "left after the LED's jump"], ["4 V ÷ 13 Ω = 0.31 A", "310 mA, 15 times the LED's limit"]],
        after: ["[burn:Press the switch], this time it goes slowly. The tiny piece that makes the light burns in the heat of so much current. That cuts the way, so in the end it is 0 mA."],
        remember: "an LED barely limits current. That is your job.",
      },
      {
        name: "Save the LED",
        title: "This time the LED lives",
        lines: ["Take a new LED, and a resistor for the other 4 V to fall in. How many Ω? The current has to stay below 20 mA, or 0.02 A. You know V and I, so R = V ÷ I:"],
        sum: [["4 V ÷ 0.02 A = 200 Ω", "lets 20 mA through, just the limit"], ["4 V ÷ 330 Ω = 0.012 A", "lets 12 mA through, below it"]],
        after: [
          "More than 200 Ω will do, but the more, the less light. Resistors come in fixed sizes, such as 220 and 330. We take 330, to stay away from the limit. Beside it the 13 Ω inside are so few that one can leave them out.",
          "[save:Put in 330 Ω]: the LED keeps shining. The charge falls 4 V in the resistor and 2 V in the LED, together 6 V.",
          "Now you can work out beforehand what will burn and what will not.",
        ],
        remember: "a resistor in the LED's way decides the current.",
      },
    ],
    practice: [
      {
        name: "Where is more",
        ask: "Where is the current larger?",
        how: "The resistor holds the current back. So where does more charge pass in a second: before the resistor, or after it?",
        options: ["Before the resistor", "After the resistor", "The same at both"],
        right: 2,
        replies: [
          "No, it is 20 mA at both. The round way is packed with charge, so when less gets through in one place, less moves everywhere. A resistor makes the current smaller on the whole way.",
          "No, it is 20 mA at both. If there were more after it, where would the extra charge come from? Nobody makes charge on the way.",
          "Right. What goes in comes out. Only the voltage gets less: the colour of the wire has changed, the speed of the beads has not. So a resistor may sit before the LED or after it, the LED gets the same current.",
        ],
      },
      {
        name: "How many ohms",
        ask: "The battery has 6 V. You want 40 mA. How many Ω?",
        how: "You know the voltage and the current, and look for the resistance. So it takes R = V ÷ I. In the formula the current stands in A, not in mA.",
        unit: "Ω",
        replies: {
          right: "Right. 40 mA is 0.04 A, and 6 ÷ 0.04 = 150 Ω.",
          milli: "No. First turn 40 mA into A: 40 ÷ 1000 = 0.04 A. Then 6 ÷ 0.04.",
          times: "No, you multiplied. R = V ÷ I, so divide the voltage by the current.",
          upside: "No, that is upside down. Divide the voltage by the current, not the current by the voltage.",
          wild: "No. So little holds it back that the current is dangerous, and the number in the picture is red. First turn 40 mA into A, then divide 6 by that.",
          low: "No, that is too little to hold it back. In the picture more than 40 mA flow. Turn 40 mA into A, and divide 6 by that.",
          high: "No, that holds back too much. In the picture less than 40 mA flow. Turn 40 mA into A, and divide 6 by that.",
          none: "No. 0 Ω holds nothing back, + and − are joined straight. That is a short circuit: wire and battery get hot and may burn.",
          empty: "Write a number.",
        },
        aside: ["Stuck? The whole sum with other numbers", "Say the battery has 5 V, and you want 10 mA.", "1. From mA to A: 10 ÷ 1000 = 0.01 A.", "2. Into the formula: R = 5 ÷ 0.01.", "3. To get rid of the decimal point, multiply both by 100: 500 ÷ 1 = 500 Ω."],
      },
      {
        name: "The broken wire",
        ask: "The robot's light stays dark. Where is the wire broken?",
        how: [
          "The plastic of the wire is whole, only the metal inside is broken, so one cannot see it. Look for it with a <b>multimeter</b>, meter for short. Its two cables, the <b>leads</b>, end in two pens, the <b>probes</b>. The screen says how many volts higher the red probe's place is than the black one's.",
          "The black one is held to the battery's −: there it is 0 V, and heights are measured from there. Touch [p1:1], [p2:2], [p3:3] and [p4:4] with the red one: wires are joined there, so the metal is bare. Grey wire is not measured yet.",
        ],
        options: ["Between 1 and 2", "Between 2 and 3", "Between 3 and 4"],
        right: 1,
        replies: [
          "No. There are 6 V at 1 and at 2, so the wire is whole there. The resistor is between them, and still nothing fell: without a current there are no bumps, so nothing comes down. Look for the place where 6 V suddenly become 0 V.",
          "Right. 6 V at 2 and 0 V at 3, so the wire is broken between them. No current flowed, so nothing fell in the resistor, and there was no jump of 2 V in the LED. With a new wire the light shines.",
          "No. There is 0 V at 3 and at 4, so the wire is whole from 3 to the battery's −. The LED is between them, and still there is no difference: without a current there is no jump of 2 V either. Look for the place where 6 V suddenly become 0 V.",
        ],
      },
      {
        name: "The long wire",
        ask: "How many volts are lost in the long wire?",
        how: [
          "The last <b>servo</b> of a robot's arm is weak. A servo is a motor that goes to the angle it is told and stops there. For its full strength it needs 6 V.",
          `Its wire is long and thin, so this time the resistance of the wire counts: 0.5 Ω there and back. A motor is more than a resistor: it decides itself how much current it takes, 2 A while it lifts something. Why: in <a href="../dc-motor/index.html?en">the lesson “DC motor”</a>.`,
          "This current goes through the wire too, and bump by bump some volts are lost there. Do the sum for the wire alone: you know I and R and look for V, so V = I × R.",
        ],
        unit: "V",
        replies: {
          right: "Right. 2 × 0.5 = 1 V is lost in the wire, and the servo gets 5 V instead of 6. That is why it is weak. A thicker or shorter wire has less resistance, so it loses less.",
          divided: "No, this time do not divide, multiply: V = I × R.",
          left: "No. 5 V is what the servo gets. The question is the rest of the 6 V, which is lost in the wire.",
          wrong: "No. V = I × R, here 2 × 0.5. Times 0.5 means half of it.",
          empty: "Write a number.",
        },
      },
    ],
    build: [
      {
        name: "What you need",
        title: "What you need",
        lines: [
          `Six things, each with what it is for. Any electronics shop has them, and <a href="${SHOPPING}">the Robotics Wiki helps to choose</a>. Take a red or yellow LED of 5 mm, and jumper wires, which have a stiff pin at both ends.`,
          "The four batteries go into a case, the holder. Inside, the + of one is joined to the − of the next, so together they give 6 V. You may touch it: a body's resistance is far too large for 6 V. Still, put them in last of all: if its two leads touch, nothing holds the current back, and they get very hot.",
          "The holder's red lead is +, its black one −. Other wires may have any colour: in the picture the colour is the voltage.",
          "The resistor has 1000 Ω this time: the sums are easy, and it is far above 200, so the LED is safe. Its four rings: brown 1, black 0, red two more zeros, gold up to 5% less or more.",
        ],
        aside: ["How do I read the rings of other resistors?", "Keep the gold ring on the right and read from the left. The first two rings are two digits, and the third says how many zeros follow. Black 0, brown 1, red 2, orange 3, yellow 4, green 5, blue 6, violet 7, grey 8, white 9."],
      },
      {
        name: "Meter",
        title: "Meet the meter",
        lines: [
          "A meter measures all three: resistance, voltage and current. You tell it which one in two places: by the <b>hole</b> of its red lead, and by its <b>dial</b>.",
          "The red lead goes into the hole that names what you measure: Ω, V or mA. The dial goes to the same sign. The black lead is always in COM: common, the same for all. Press [askOhms:Ω], [askVolts:V], [askAmps:mA], the picture shows it.",
          "This meter has one hole for all three, VΩmA. Yours may be different: [apart:mA has its own hole], and the dial no numbers, it finds the limit by itself. The rule is the same.",
          "Numbers on a dial are limits. Take the next above what you expect: 2k for 1000 Ω, 20 for 6 V, 20m for 6 V ÷ 1000 Ω, or 6 mA. k is thousand, m milli. 10A is for large currents. Any other meter: the next lesson, <a href=\"../multimeter/index.html?en\">“Multimeter”</a>.",
        ],
        remember: "any meter, any measurement, three steps: hole, dial, then touch with both probes.",
      },
      {
        name: "Measure the resistance",
        title: "First measurement: the resistor",
        lines: ["Does your resistor really have 1000 Ω? Measure it before you join it to anything: for Ω the meter sends its own small current, and a battery's would spoil it. Tick what is done, yellow marks the next."],
        ticks: [
          "Black lead into COM, red lead into the hole that says Ω: here VΩmA.",
          "Dial to Ω. With numbers, 2k (2000): just above 1000.",
          "Press the two probes to the two legs of the resistor. Fingers on them do no harm.",
        ],
        after: ["On 2k many meters show thousands: 0.998 is 0.998 thousand, so write 998. Without contact there is a lone 1 on the left, or OL."],
        ask: "What does it show?",
        unit: "Ω",
        replies: {
          right: "Good. Anything from 950 to 1050 is within its 5%.",
          kilo: "Good, this meter counts in thousands: 1.000 is 1000 Ω. But if it is a 1 all alone, press the probes on again.",
          off: "No, that is far from 1000. Compare the colours of the rings again, and press the probes on firmly.",
          empty: "Write a number.",
        },
      },
      {
        name: "Breadboard",
        title: "Which holes are joined?",
        lines: [
          "Under the holes there are hidden strips of metal. All holes over one strip are joined, as if by one wire. [strips:See the strips], or press any hole in the picture.",
          "A hole's name is printed on the board: the letter beside it and the number above. Five with the same number are on one strip: [upper:F10 to J10]. Beyond the groove in the middle is another: [lower:A10 to E10].",
          "The long strips at the edges are called <b>rails</b>: [plus:the whole row at +], [minus:the whole row at −]. All four rails are separate. On a large board a rail may be cut in the middle, and so is its coloured line.",
        ],
        ask: "Put both legs of a resistor into H10 and G10. Which way does the current take?",
        options: ["Through the resistor", "Through the strip"],
        right: 1,
        replies: [
          "No. H10 and G10 are on the same strip, so there are two ways here: the resistor, and the strip under the holes. The strip holds back almost nothing, so nearly all of the charge takes that easy way. The two legs have to be on two different strips.",
          "Right. H10 and G10 are on the same strip, so there are two ways here: the resistor, and the strip under the holes. The strip holds back almost nothing, so nearly all of the charge takes that easy way. The two legs have to be on two different strips.",
        ],
        aside: ["Can the meter tell which holes of my board are joined?", "Yes. With no battery, push two wires into the two holes. Dial to Ω, the smallest number if it has any, and hold the probes to the wires' free ends. Nearly 0 means that the holes are joined. A lone 1 on the left, or OL, means that they are not."],
      },
      {
        name: "Build the circuit",
        title: "Build the circuit",
        lines: ["All goes into the upper half of the board, the batteries last."],
        warning: "Never let the battery's + and − leads touch. Nothing holds the current back then, and wire and battery get very hot: a <b>short circuit</b>. If anything gets hot, take a battery out at once.",
        ticks: [
          "Push the resistor's legs into H10 and H20, either way.",
          "One wire from any hole of the upper + rail to J10. That strip holds the resistor's leg in H10 too.",
          "The other wire from J20 to the upper − rail.",
          "Holder's + lead into that + rail, − lead into that − rail.",
          "Now the batteries, as the holder's + and − show.",
        ],
        after: ["The round way is ready, the LED comes last. Below it is as engineers draw it: a battery's long line is +, its short one −."],
        aside: ["The holder's lead does not go into the hole?", "Twist its thin wires into one stiff end. If it still does not go in, do not force it. Take one more jumper wire: wind the holder's lead tightly round the pin at one end of it, and push the other end into the hole."],
      },
      {
        name: "Measure the voltage",
        title: "Measure the voltage",
        lines: ["A voltage is how much higher one place is than another, so the probes touch both sides of the resistor. On V the meter's own resistance is huge, so hardly anything goes through it, and nothing changes. The battery stays."],
        ticks: [
          "Red lead in the V hole, here VΩmA, black in COM.",
          `Dial to V. With numbers, 20. Of two kinds of V, ${DC} or DCV: DC goes one way, as from a battery. Says AC? Press the SELECT button.`,
          "Probes to the resistor's legs: red at H10, black at H20. A minus sign means the wrong way round, no harm.",
        ],
        after: ["It should be near 6 V. With 0, something is not joined. In the small picture the meter is the round V."],
        ask: "What does it show?",
        unit: "V",
        replies: {
          right: "Good. New AA batteries show a little more than 1.5 V each.",
          turned: "The reading is good. A − in front means that the probes are the other way round, which does no harm.",
          low: "Right for rechargeable batteries: they give 1.2 V each. If yours are not, they are old, or one is the wrong way round.",
          none: "0 means that something is not joined. Look at the two wires to the rails.",
          high: "Four AA batteries do not give that much. Is the dial on V?",
          empty: "Write a number.",
        },
        aside: ["Why two kinds of V?", `The current of a battery goes one way only and is called DC: ${DC} or DCV. In the socket in the wall it keeps turning round and is called AC: ${AC} or ACV. Do not measure the socket: 230 V can kill.`],
      },
      {
        name: "Make the gap",
        title: "Before you measure the current",
        lines: ["To count a current, all charge must go through the meter. So open the way somewhere: the meter sits in that gap."],
        warning: "On mA the meter holds back almost nothing. Touch both ends of a resistor or battery, as for volts, and the current shoots up and the <b>fuse</b> melts: a thin wire that saves the meter.",
        ticks: [
          "Take the probes away. Red lead in the hole that says mA: here VΩmA again, not 10A.",
          "Dial to mA, DC again. If it has numbers, 20m of DCA: A is ampere, m is milli, so up to 20 mA.",
          "Move the pin of the wire from the + rail out of J10 and into J8, but not all the way: just so far that it stands by itself, and some metal stays bare. Nothing else is on strip 8, so the way is cut there. The battery stays, so keep the pin off the − rail on its way.",
        ],
        after: ["Nothing moves now. Next, the meter joins 8 and 10."],
      },
      {
        name: "Measure the current",
        title: "Measure the current",
        lines: ["Your readings give {mineVolts} V ÷ {mineOhms} Ω = {mineAmps} A, so {mineMilli} mA. Now measure whether that is true."],
        ticks: [
          "Hold the red probe to the bare metal of the pin at J8.",
          "Hold the black one to the resistor's leg at H10. Not at H20: that leaves the resistor out, and the fuse melts.",
        ],
        after: ["The way is closed again, through the meter. Shows 0? Check hole and dial, hold them on again. Still 0: a new fuse."],
        ask: "What does it show?",
        unit: "mA",
        replies: {
          right: "It fits. The sum on paper and the real circuit say the same.",
          amps: "That looks like A. Multiply by 1000 to get mA.",
          low: "Less than the sum. Press the probes on firmly and look again.",
          high: "More than the sum. Is the resistor really one of 1000 Ω?",
          none: "If it stays 0 with both probes pressed on firmly, the fuse has melted. How to change it stands below.",
          empty: "Write a number.",
        },
        remember: "Ω without battery, V at both ends, mA in a gap.",
        aside: ["How do I change the fuse?", "Take the probes away and open the screws at the back of the meter. The small glass tube is the fuse, with a thin wire inside. Put in a new one with the same print on it, such as 0.2A 250V: it melts at 0.2 A, and is good for up to 250 V."],
      },
      {
        name: "Light the LED",
        title: "Now light the LED",
        lines: ["Into the meter's gap goes an LED. The resistor stands in the way, so it lives, even with the battery joined."],
        ticks: [
          "Probes away, dial to OFF. If mA has its own hole, the red lead goes back to V, or the fuse melts when you next measure volts.",
          "Push the pin at J8 all the way in now.",
          "The LED's long leg, its +, into G8, on the wire's strip. Its short leg into G10, on the resistor's. If dark, turn it: the wrong way round no current gets through, but it does no harm. Why: in the lesson “Diode and LED”.",
        ],
        after: ["The LED takes 2 V, the resistor gets 6 − 2 = 4 V. The current is 4 ÷ 1000 = 0.004 A, or 4 mA. That does no harm, the light is just softer. To put it out, take out a battery."],
        remember: "first the sum, then the circuit, then measure.",
        sources: [
          `1.5 V: printed on an AA battery, and 1.2 V on a rechargeable one. A new one with nothing joined to it can show 1.6 V (<a href="${ENERGIZER}">Energizer</a>).`,
          `The charger's 5 V and 2 A: <a href="${CHARGER}">a charger by Samsung</a>. The robot's 12 V: <a href="${LEKIWI}">LeKiwi</a>. The 230 V in the wall: <a href="${MAINS}">in Bangladesh</a>.`,
          `The LED's limit of 20 mA, its 2 V, and the 6 V it bears the wrong way round: <a href="${VISHAY}">TLUR5400 by Vishay</a>. So the 12 mA with 330 Ω and the 4 mA with 1000 Ω are computed. So are the 13 Ω and 310 mA without a resistor: 12 Ω inside the LED, from the curve in the same data sheet, and 0.15 to 0.3 Ω in each new battery (<a href="${INNER}">Energizer</a>). Its long leg is +: <a href="${POLES}">Adafruit</a>.`,
          `The motor's 160 mA: measured by <a href="${MOTOR}">Adafruit</a> on a yellow gear motor that turned freely at 6 V.`,
          "One bead is 0.01 ampere-seconds of charge, and how long the LED takes to burn out: assumed for the picture. The 62 million billion electrons: computed from that.",
          `The short wire's 0.02 Ω: computed for 12 cm of 26 AWG, with <a href="${WIRE}">the wiki's formula</a>. The resistors of 10, 220, 330 and 1 million Ω: all are in <a href="${KIT}">SparkFun's kit</a>.`,
          `The inside of the resistor: <a href="${PATENT}">a patent of Sprague</a>, its coat and rings: <a href="${RESISTORS}">Vishay</a>. How many turns for how many Ω: computed, for one and the same film.`,
          `The I of the current, and Ampère: <a href="${LETTER}">Wikipedia</a>. Ohm, and 1827: <a href="${OHM}">Wikipedia</a>.`,
          `The servo's 2 A: <a href="${TOWERPRO}">TowerPro</a> gives 0.5 to 2 A for its SG90. The wire's 0.5 Ω: computed for 1.2 m of 28 AWG, with the same formula.`,
          `Which holes are joined: <a href="${BOARD}">the drawing of the BusBoard BB400</a>. That some rails are cut in the middle: <a href="${RAILS}">Core Electronics</a>.`,
          `The meter's holes, ranges and fuse, and to take care above 60 V: <a href="${VELLEMAN}">manual of the Velleman DVM830</a>. Counting in thousands on 2k: <a href="${KILO}">Adafruit</a>. More on meters: <a href="${METER}">the wiki</a>.`,
        ],
      },
    ],
  },
};
