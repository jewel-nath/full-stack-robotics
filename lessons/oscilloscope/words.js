// Every word of this lesson, in both languages. The two say the same: whoever changes one changes the other.
//
//   [ms1:1 ms]          words that can be pressed: they do something in the picture
//   {wide}              a number that the picture gives back
//
// `right` names the reply that is right. `aside` is folded: a question that some will ask, and its answer.

const CAPACITOR = "../capacitor/";
const GRAPH = "../reading-a-graph/";
const TOOLS = "https://robotics-wiki.jewelnath.dev/wiki/lab-tools/measuring/oscilloscope-logic-analyser.html";
const KEYSIGHT = "https://people.ece.ubc.ca/eng-services/files/manuals/Man_DSO_KEY-EDUX1052G.pdf";
const TEKTRONIX = "https://physics.wisc.edu/courses/home/fall2022/321/lab_equipment/MSO2014_scope_manuals/advanced_scope_info/Making_floating_measurements_on_a_scope.pdf";
const PROBES = "https://engineering.case.edu/sites/default/files/Tektronix%20Probe%20-%20Fundamentals.pdf";
const LECROY = "https://blog.teledynelecroy.com/2014/09/back-to-basics-using-display-graticule.html";
const ARDENT = "https://cdn.automationdirect.com/static/manuals/ardent/ardit30.pdf";
const SPARKFUN = "https://www.sparkfun.com/usb-logic-analyzer-24mhz-8-channel.html";
const BOUNCING = "https://my.eng.utah.edu/%7Ecs5780/debouncing.pdf";
const PULSEVIEW = "https://sigrok.org/wiki/PulseView";
const MANUAL = "https://sigrok.org/doc/pulseview/0.4.2/manual.html";

export const WORDS = {
  bn: {
    title: "Oscilloscope",
    names: {
      brain: "brain", ground: "ground", plus: "battery +", cap: "capacitor", sensor: "sensor", battery: "battery", restarts: "restart হলো: {n} বার",
      robot: "robot", laptop: "laptop, charger-এ", scope: "oscilloscope", earth: "earth, দেয়ালের socket-এ", short: "short!",
      volts: "তারের voltage, V", sees: "logic analyzer যা দেখে", high: "high", low: "low", tools: ["Multimeter", "Oscilloscope", "Logic analyzer"], asks: "প্রশ্ন", answers: "উত্তর",
      milli: "সময়, ms", wireA: "তার A, V", wireB: "তার B, V", between: "A − B, V",
      microphone: "microphone", computed: ["হিসাব করা গলা", "হিসাব করা সুর", "হিসাব করা টোকা", "হিসাব করা টোকা"], button: "button", bounce: "একবার চাপ, 8 ms (বানানো ছবি)", analyzer: "analyzer",
      ear: { off: "হিসাব করা শব্দ", asking: "browser তোমার অনুমতি চাইছে", on: "তোমার microphone", refused: "হিসাব করা শব্দ, কারণ microphone-এর অনুমতি নেই", missing: "হিসাব করা শব্দ, কারণ এখানে কোনো microphone পাওয়া যায়নি" },
    },
    kit: { phone: ["Phone বা computer", "microphone আছে এমন"], spoon: ["একটা চামচ", "টোকা দিতে"], table: ["কাঠের টেবিল", "বা শক্ত কোনো বাক্স"] },
    learn: [
      {
        name: "Meter যা ধরতে পারে না",
        title: "3.30 V, তবু restart হয় কেন?",
        lines: [
          `Robot-এর brain, মানে program চালানো chip-টার লাগে 3.3 V। 3.0 V-এর নিচে নামলে সে <a href="${CAPACITOR}?bn#learn-7">restart হয়</a>।`,
          "এই brain মাঝে মাঝে নিজে নিজেই restart হয়। তার তারে ধরা meter সব সময় বলে 3.30 V। এই lesson-এর শেষে তুমি এমন মুহূর্ত ধরতে পারবে।",
        ],
        ask: "কী হচ্ছে বলে মনে হয়?",
        options: ["Volt এক মুহূর্ত নামে", "Meter-টা নষ্ট", "Chip-টা নষ্ট"],
        right: 0,
        replies: [
          "ঠিক। প্রায় এক ms, মানে এক second-এর হাজার ভাগের এক ভাগ ধরে voltage নেমে যায় 2.6 V-এ। Meter এক second-এ প্রায় 3টা সংখ্যা দেখায়, প্রতিটা ওই পুরো সময়ের গড়। এত ছোট গর্তে গড় বদলায় মাত্র 0.003 V।",
          "না, meter ঠিক আছে। কিন্তু সে এক second-এ দেখায় প্রায় 3টা সংখ্যা, প্রতিটা ওই পুরো সময়ের গড়। ছবিতে দেখো: এক second-এর হাজার ভাগের এক ভাগ, এক ms ধরে voltage নামে 2.6 V-এ। গড়ে সেটা হারিয়ে যায়।",
          "না, chip ঠিক আছে। ছবিতে দেখো: এক second-এর হাজার ভাগের এক ভাগ, এক ms ধরে voltage নামে 2.6 V-এ। Meter এক second-এ দেখায় প্রায় 3টা সংখ্যা, প্রতিটা ওই পুরো সময়ের গড়, তাই সে টের পায় না।",
        ],
        remember: "Meter দেখায় গড়। মাঝখানে কী হলো, সেটা আঁকে oscilloscope।",
      },
      {
        name: "নিজে নিজে আঁকা graph",
        title: "Oscilloscope মানে নিজে নিজে আঁকা graph",
        lines: [
          `<b>Oscilloscope</b>, ছোট করে scope, meter-এর মতোই volt মাপে। কিন্তু এক second-এ হাজার হাজার বার, আর মাপগুলো দিয়ে একটা রেখা আঁকে। ডানে চলে সময়, ওপরে volt। পড়তে হয় যেকোনো <a href="${GRAPH}?bn">graph</a>-এর মতো।`,
          "তার যে কলমটা তারে ছোঁয়, সেটা <b>probe</b>। তাতে একটা মাথা আর একটা ছোট clip। Meter-এর লাল আর কালো probe-এর মতো: মাথা ছোঁয় যা মাপবে, আর clip কামড়ে থাকে ground, মানে 0 V।",
          "মাথাটা ধরো [plus:battery-র +]-এ, [ground:ground]-এ, বা এমন একটা [cap:capacitor]-এ, যেটা বারবার ভরে আর খালি হয়।",
          "রেখার রং তারের রঙের মতোই voltage: কমলা উঁচু, নীল নিচু। Knob-গুলো আসবে একটা একটা করে।",
        ],
        remember: "Scope আঁকে মাথা আর clip-এর মাঝের volt, সময়ের সাথে সাথে।",
      },
      {
        name: "এক ঘরে কত volt",
        title: "এক ঘর উঁচু মানে কত volt?",
        lines: [
          "Screen-এ ওপর-নিচে 8 ঘর, পাশাপাশি 10 ঘর। VOLTS knob ঠিক করে, এক ঘর উঁচু মানে কত volt। 0 V হলো ধূসর দাগটা।",
          "একটা sensor থেকে ছোট ছোট ঢেউ আসছে, প্রতিটা 3 V উঁচু। এমন এক একটা ওঠা-নামাকে বলে <b>pulse</b>। এক ঘর করো [five:5 V], [two:2 V], [one:1 V], [half:0.5 V] বা [fifth:0.2 V]। ছবিতে knob-এর পাশের তীর চাপলেও হয়: ডান তীরে সংখ্যা বাড়ে।",
        ],
        sum: [["{tall} ঘর × {each} V", "= 3 V"]],
        after: ["এক ঘরে বেশি volt দিলে রেখাটা চ্যাপ্টা। কম দিলে মাথা কাটা পড়ে। Signal, মানে তারের voltage-এর ওঠা-নামা, একই থাকে, বদলায় শুধু ছবি।"],
        remember: "Volt = কত ঘর × এক ঘরে কত volt। Signal যেন আধা screen বা তার বেশি জুড়ে থাকে, কিন্তু কাটা না পড়ে।",
        aside: ["Probe-এর গায়ে 1× আর 10× লেখা কেন?", "অনেক probe-এ একটা switch থাকে। 10×-এ scope-এ পৌঁছায় voltage-এর দশ ভাগের এক ভাগ। তাই scope-এর menu-তেও 10× দিতে হয়, না হলে সে 10 গুণ কম দেখায়। লাভ: probe-এর resistance 10 লাখ Ω-এর জায়গায় 1 কোটি Ω, তাই সে circuit থেকে আরও কম current টানে। যত কম টানে, মাপা voltage তত কম বদলায়। সাধারণত 10× নাও।"],
      },
      {
        name: "এক ঘরে কত সময়",
        title: "এক ঘর চওড়া মানে কত সময়?",
        lines: [
          "TIME knob ঠিক করে, এক ঘর চওড়া মানে কত সময়। করো [brief:0.2 ms], [ms1:1 ms], [ms2:2 ms] বা [ms20:20 ms]। 1 ms = 0.001 second।",
          "এক pulse-এর শুরু থেকে পরেরটার শুরু পর্যন্ত এক পালা। সেই সময়টা <b>period</b>। ঘর গোনো:",
        ],
        sum: [["{wide} ঘর × {square}", "= 4 ms = 0.004 s"], ["1 ÷ 0.004 s", "= এক second-এ {often} বার"]],
        after: [`এক second-এ কত বার আসে, সেটা <b>frequency</b>, মাপে <b>hertz</b>, Hz। এটা তাহলে {often} Hz।`, "এক ঘরে কত সময় নেবে? এতটা, যেন pulse বা গর্তটা, মানে যা দেখতে চাও, 2 থেকে 5 ঘর চওড়া হয়। Knob-এর ধাপগুলো 1, 2, 5, 10, 20 ms, এভাবে।"],
        remember: "কত ঘর × এক ঘরের সময় = period। 1 ÷ period = frequency, আর 1 ÷ frequency = period।",
      },
      {
        name: "Trigger",
        title: "ছবিটা লাফায় কেন?",
        lines: [
          "AUTO মানে scope এক second-এ কয়েকবার নতুন ছবি আঁকে। এখন প্রতিটা শুরু হচ্ছে signal-এর অন্য কোনো জায়গা থেকে, তাই কিছুই স্থির নেই।",
          "তাই তাকে একটা নিয়ম দিই: voltage একটা নির্দিষ্ট উচ্চতা পার হলে তবেই আঁকো। এটাই <b>trigger</b>, আর উচ্চতাটা তার <b>level</b>: কাটা কাটা দাগটা।",
          "Pulse যায় 0 থেকে 3 V পর্যন্ত। Level এখন 5 V-এ।",
        ],
        ask: "Level কোথায় রাখলে ছবি স্থির হবে?",
        options: ["5 V, ওপরে", "1.5 V, ভেতরে", "−0.5 V, নিচে"],
        right: 1,
        replies: [
          "না। Signal অত ওপরে কখনো যায় না, তাই কিছুই ছবি শুরু করায় না। AUTO তখন বেশি অপেক্ষা না করে যেখান থেকে খুশি আঁকে, তাই লাফায়।",
          "ঠিক। প্রতিটা pulse ওঠার পথে 1.5 V পার হয়, আর scope ঠিক সেই জায়গাটা প্রতিবার রাখে ওপরের কালো তিনকোনার নিচে। তাই সব ছবি মিলে যায়।",
          "না। Signal অত নিচে কখনো নামে না, তাই কিছুই ছবি শুরু করায় না। AUTO তখন বেশি অপেক্ষা না করে যেখান থেকে খুশি আঁকে, তাই লাফায়।",
        ],
        remember: "Level signal-এর ভেতরে থাকলে ছবি স্থির, বাইরে থাকলে লাফায়।",
        aside: ["Code-এ কেমন?", "<code>if (before &lt; level && now >= level) draw();</code> আগের মাপটা level-এর নিচে, এখনেরটা ওপরে: তখনই শুরু।"],
      },
      {
        name: "ওঠার পথে, না নামার পথে",
        title: "ওঠার পথে শুরু, না নামার পথে?",
        lines: [
          "Signal level পার হয় দুইভাবে: একবার ওঠার পথে, একবার নামার পথে। এই জায়গাগুলোকে বলে <b>edge</b>। কোনটায় ছবি শুরু হবে, তা ঠিক করে EDGE button।",
          "এখানে একটা capacitor বারবার ভরে আর খালি হয়। [up:Rising], মানে ওঠার পথে: দেখবে সে ভরছে। [down:Falling], মানে নামার পথে: দেখবে সে খালি হচ্ছে।",
          "ওপরের কালো তিনকোনাটা trigger-এর মুহূর্ত, বাঁ থেকে 3 ঘর দূরে। তার বাঁয়ে যা আছে, তা ঘটেছে এর আগে। Level সরিয়ে দেখো: তিনকোনার নিচে signal সব সময় ঠিক level-এর সমান উঁচু।",
        ],
        sliders: { level: "Level" },
        remember: "Level বলে কত উঁচুতে, edge বলে কোন পথে: ঠিক সেখানেই trigger হয়।",
      },
      {
        name: "একবারই ধরা",
        title: "যা একবারই আসে, তাকে ধরো",
        lines: [
          "আবার সেই brain। গর্তটা এখানে কয়েক second পরপর আসে, আসল robot-এ হয়তো ঘণ্টায় একবার। [auto:AUTO]-তে সেটা এক ঝলক দেখা যায়, তারপর পরের ছবি তাকে ঢেকে দেয়।",
          "ভাবো, গর্তটা কী করে যা আর কেউ করে না: 3 V-এর নিচে নামে। তাই level 3 V, edge falling। এক ঘর 0.5 V, তাতে 3.3 V প্রায় 7 ঘর উঁচু। নামে 1 ms ধরে, তাই এক ঘর 0.5 ms: নামাটা 2 ঘর চওড়া।",
          "এবার চাপো [single:SINGLE]। Scope এখন যতক্ষণ লাগে অপেক্ষা করে, একটাই ছবি আঁকে, আর সেটা রেখে দেয়।",
          "কালো তিনকোনার বাঁয়ে আগের মুহূর্তটা: সেখানে সব ঠিক, 3.3 V। গর্ত কতক্ষণের, জানো না? আন্দাজে একবার ধরো, তারপর TIME ঘুরিয়ে আবার।",
        ],
        remember: "Level আর edge ঠিক করো, SINGLE চাপো, অপেক্ষা করো। ছবিটা থেকে যায়।",
        aside: ["আগে কী হয়েছে, scope জানল কীভাবে?", "সে সব সময় মাপতেই থাকে, আর রাখে একটা ring buffer-এ: নতুনটা ঢোকে, সবচেয়ে পুরনোটা মোছে। Trigger হলে সে বাকিটুকু মেপে থামে।"],
      },
      {
        name: "Clip কোথায় বসে",
        title: "Clip আরেকটা probe নয়",
        lines: [
          "আগে জেনে নাও কী করবে: <b>clip বসে শুধু circuit-এর ground-এ, যেখানে battery-র − জোড়া। আগে clip, পরে মাথা।</b> দেয়ালের socket-এ কখনো scope ধরবে না, 230 V মারতে পারে।",
          "যে scope-এর plug দেয়ালে, তার clip ভেতরে <b>earth</b>-এ জোড়া: socket-এর তৃতীয় তার, যেটা বাড়ির নিচে মাটিতে পোঁতা। Charger-এ লাগানো laptop-ও প্রায়ই তাই, আর USB cable তার ground-কে জোড়ে robot-এর ground-এ।",
        ],
        ask: "তাহলে clip battery-র + কামড়ালে কী হবে?",
        options: ["রেখা উল্টে যাবে", "Short হবে", "কিছুই না"],
        right: 1,
        replies: [
          "না, তার চেয়ে খারাপ: short। + থেকে current যায় clip, scope, earth, laptop আর USB cable হয়ে সোজা −-এ, প্রায় বিনা বাধায়। Clip-এর তার গরম হয়ে গলতে পারে, laptop নষ্ট হতে পারে।",
          "ঠিক। + থেকে current যায় clip, scope, earth, laptop আর USB cable হয়ে সোজা −-এ, প্রায় বিনা বাধায়। Clip-এর তার গরম হয়ে গলতে পারে, laptop নষ্ট হতে পারে।",
          "না, short হয়। + থেকে current যায় clip, scope, earth, laptop আর USB cable হয়ে সোজা −-এ, প্রায় বিনা বাধায়। Clip-এর তার গরম হয়ে গলতে পারে, laptop নষ্ট হতে পারে।",
        ],
        remember: "Clip শুধু circuit-এর ground-এ। Battery-তে চলা scope একটু বেশি সয়, তবু নিয়ম একই: তার সব probe-এর clip ভেতরে জোড়া, দুই জায়গায় বসলে সেটাও short।",
        aside: ["যে দুই জায়গার মাঝে মাপবে, কোনোটাই ground না হলে?", "দুটো probe নাও: দুই মাথা দুই জায়গায়, দুই clip-ই ground-এ। Scope একটা থেকে অন্যটা বিয়োগ করে দেখায়, তার menu-তে সেটার নাম প্রায়ই MATH: [both:ছবিতে দেখো]।"],
      },
      {
        name: "Logic analyzer",
        title: "Logic analyzer দেখে শুধু high আর low",
        lines: [
          "Chip-রা একে অন্যকে সংখ্যা পাঠায় তারকে বারবার high (উঁচু) আর low (নিচু) করে: high মানে 1, low মানে 0। <b>Logic analyzer</b> শুধু সেটাই লেখে: একটা সীমার ওপরে high, নিচে low।",
          "সীমা 2 V হলে 2.6 V-এর গর্তটা নিচের ছবিতে নেই, ওটা তো সীমার ওপরেই। আর যে pulse মাত্র 1.5 V ওঠে, সেটাও হারিয়ে গেছে। সীমা নামাও, যতক্ষণ না সে ফিরে আসে।",
        ],
        sliders: { border: "এর ওপরে high" },
        after: ["বদলে সে একসাথে [eight:আটটা তার] দেখে, D0 থেকে D7, আর একটা তার যায় ground-এ। Computer-এর একটা program তা আঁকে, সংখ্যাও পড়ে: UART, I2C, SPI-এর lesson-এ।"],
        remember: "Scope: অল্প তার, আসল volt। Logic analyzer: অনেক তার, শুধু high আর low।",
        aside: ["কত ঘন ঘন দেখতে হয়?", "প্রতিটা bit-এ অন্তত চারবার। সস্তা একটা analyzer এক second-এ দেখে 2 কোটি 40 লাখ বার, তাই এক second-এ 60 লাখ bit পর্যন্ত পারে।"],
      },
      {
        name: "কখন কোনটা",
        title: "কখন কোনটা নেবে?",
        lines: [
          "একটা সমস্যা চাপো। হলুদ ঘেরটা বলে কোন যন্ত্রটা নেবে।",
          "[flat:Robot দিন দিন দুর্বল]: battery আস্তে আস্তে শেষ হচ্ছে। 6 V-এর জায়গায় 4.4 V, meter এক ছোঁয়ায় বলে দেয়।",
          "[restart:Brain মাঝে মাঝে restart হয়]: গর্তটা meter-এর জন্য খুব ছোট, আর analyzer-এর কাছে 2.6 V-ও high। শুধু scope সেটা আঁকে।",
          "[silent:Sensor উত্তর দেয় না]: brain এক তারে মাপ চায়, sensor-এর অন্য তারে তা পাঠানোর কথা। Analyzer দেখায়: প্রশ্ন গেছে, কিন্তু উত্তরের তারে কিছু নড়ে না।",
          "এখন তুমি জানো, প্রথম screen-এর গর্তটা কীভাবে ধরতে হয়।",
        ],
        remember: "কত volt? Meter। কেমন আকার? Scope। কে কী বলল? Logic analyzer।",
        sources: [
          "2.6 V-এর গর্ত: হিসাব করা, 0.7 A × 1 ms ÷ 1000 µF = 0.7 V। Pulse, bit, 4.4 V, আর কত পরপর গর্ত আসে: ধরে নেওয়া।",
          `Meter এক second-এ 2.8 বার নতুন সংখ্যা দেখায়: <a href="${ARDENT}">একটা meter-এর manual</a>।`,
          `10 আর 8 ঘর: <a href="${LECROY}">Teledyne LeCroy</a>। Trigger-এর আগের অংশ, Single, আর clip যে power cord-এর ground-এ জোড়া: <a href="${KEYSIGHT}">Keysight-এর manual</a>।`,
          `Clip-এর তার গরম হয়ে গলতে পারে: <a href="${TEKTRONIX}">Tektronix</a>। 1× আর 10× probe: <a href="${PROBES}">Tektronix</a>।`,
          `2.0 V থেকে high, আর 2 কোটি 40 লাখ বার: <a href="${SPARKFUN}">SparkFun</a>। কোনটা কিনবে: <a href="${TOOLS}">Robotics Wiki</a>।`,
        ],
      },
    ],
    practice: [
      {
        name: "কত Hz?",
        ask: "একটা signal প্রতি 5 ঘর পরপর আবার আসে। এক ঘর 0.5 ms। এক second-এ কত বার আসে?",
        how: "আগে বের করো এক পালায় কত সময়, তারপর 1-কে সেটা দিয়ে ভাগ। 1 ms = 0.001 s।",
        unit: "Hz",
        replies: {
          right: "ঠিক। 5 × 0.5 ms = 2.5 ms = 0.0025 s। 1 ÷ 0.0025 = 400, মানে 400 Hz।",
          period: "এটা এক পালার সময়, period। এবার 1-কে সেটা দিয়ে ভাগ করো, second-এ লিখে।",
          milli: "প্রায়! তুমি 1-কে ms দিয়ে ভাগ করেছো। আগে second-এ লেখো: 2.5 ms = 0.0025 s।",
          one: "এটা হতো যদি এক পালা এক ঘর হতো। এক পালা 5 ঘর।",
          squares: "না, এক ঘর 1 ms নয়, 0.5 ms।",
          wrong: "না। এক পালা 5 × 0.5 ms। সেটা second-এ লিখে 1-কে তা দিয়ে ভাগ করো।",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "নিজে ধরো",
        title: "এবার গর্তটা নিজে ধরো",
        lines: [
          "কয়েক second পরপর একটা motor চালু হয়, শুরুতে অনেক current টানে, আর battery-র 6 V প্রায় 5 ms-এর জন্য নেমে যায় 3.5 V পর্যন্ত। Screen-এ এখন তার কিছুই বোঝা যায় না।",
          "ছবির তীর আর button দিয়ে ঠিক করো VOLTS, TIME, LEVEL আর EDGE, আগের মতো ভেবে। ডান তীরে সংখ্যা বাড়ে। তারপর SINGLE চাপো, আর অপেক্ষা করো। কোথাও আটকালে এখানে লেখা থাকবে, কোন knob এখনো ঠিক নেই।",
        ],
        right: ["caught", "late"],
        replies: {
          start: "",
          cut: "VOLTS: এত কম volt-এর ঘরে 6 V screen-এ আঁটে না, রেখাটা ওপরে কাটা পড়ে।",
          flat: "VOLTS: এত বড় ঘরে গর্তটা আধা ঘর উঁচুও হয় না। এক ঘরে কম volt নাও।",
          narrow: "TIME: এত ছোট ঘরে 5 ms-এর গর্ত screen-এ আঁটে না। এক ঘরে বেশি সময় নাও।",
          thin: "TIME: এত বড় ঘরে 5 ms-এর গর্ত একটা সরু দাগ। এক ঘরে কম সময় নাও।",
          above: "LEVEL: battery ওই উচ্চতা পর্যন্ত যায়ই না, তাই কিছু ছবি শুরু করায় না। Level নামাও, 6 V-এর নিচে।",
          below: "LEVEL: গর্তটা অত নিচে নামে না। Level ওঠাও, 3.5 V-এর ওপরে।",
          auto: "VOLTS, TIME আর LEVEL ঠিক আছে। কিন্তু AUTO-তে পরের ছবি গর্তটাকে ঢেকে দেয়। SINGLE চাপো।",
          waiting: "Scope অপেক্ষা করছে। একটু পরেই motor আবার চালু হবে।",
          late: "ধরেছো! তবে EDGE rising, তাই ছবি শুরু হয়েছে গর্ত থেকে ওঠার পথে, আর গর্তটা কালো তিনকোনার বাঁয়ে। Falling দিয়ে আবার SINGLE চাপলে শুরুটা পড়বে ঠিক তিনকোনার নিচে।",
          caught: "ধরেছো! বাঁয়ে 6 V, তিনকোনার নিচে গর্ত শুরু, আর প্রায় 5 ms পরে battery আবার উঠছে। আসল scope-এও ঠিক এভাবেই ধরে।",
        },
      },
      {
        name: "Motor-এর দুই তার",
        title: "Motor-এর দুই তারের মাঝে",
        lines: ["Motor-এর দুই তার পালা করে 6 V হয়, কোনোটাই ground নয়। তুমি দেখতে চাও, দুই তারের মাঝে কত volt।", "Scope-এর plug দেয়ালে, আর robot USB cable দিয়ে laptop-এর সাথে জোড়া। Scope-এর input দুটো, প্রতিটার নিজের probe আছে, মাথা আর clip সহ। আর সে একটা থেকে অন্যটা বিয়োগ করতে পারে।"],
        ask: "কী করবে?",
        options: ["মাথা তার A-তে, clip তার B-তে", "দুই তারে দুই মাথা, দুই clip-ই robot-এর ground-এ, তারপর বিয়োগ", "মাথা তার A-তে, clip খোলা ঝুলে থাক"],
        right: 1,
        replies: [
          "না! তার B যেই 6 V হবে, clip, scope, earth আর laptop হয়ে short হবে। Clip কখনো এমন তারে নয়, যেটা ground নয়।",
          "ঠিক। Scope প্রতি মুহূর্তে A থেকে B বিয়োগ করে: 6 V, তারপর −6 V। − মানে এবার B উঁচু, তাই current motor-এ উল্টো দিকে যায়।",
          "না। Clip ছাড়া scope জানে না 0 V কোথায়, তাই যা দেখায় তার ওপর ভরসা করা যায় না।",
        ],
      },
      {
        name: "ভুল সংখ্যা",
        title: "একটা ভুল সংখ্যা",
        lines: ["একটা chip চারটা তারে আরেকটা chip-কে সংখ্যা পাঠায়। মাঝে মাঝে ভুল সংখ্যা পৌঁছায়। যে তার থেকে chip দুটো 3.3 V পায়, সেটা scope দিয়ে দেখেছো: একদম ঠিক।"],
        ask: "এবার কোন যন্ত্র?",
        options: ["Multimeter", "Oscilloscope", "Logic analyzer"],
        right: 2,
        replies: [
          "না। Meter দেখায় শুধু গড়, এখানে 1.86 V। তা থেকে বোঝা যায় না কী বলা হলো।",
          "Scope একটা-দুটো তারের আকার ভালো দেখায়। কিন্তু চার তারে কখন কী বলা হলো, তা একসাথে দেখতে আর পড়তে logic analyzer ভালো।",
          "ঠিক। সে চার তারই একসাথে লেখে, অনেকক্ষণ ধরে, আর তার program high আর low থেকে সংখ্যা বানায়। তখন দেখা যায়, ভুল সংখ্যাটাই পাঠানো হয়েছিল কি না।",
        ],
      },
    ],
    build: [
      {
        name: "যা লাগবে",
        title: "শব্দের জন্য একটা oscilloscope",
        lines: [
          "বাড়িতে oscilloscope প্রায় কারও নেই। কিন্তু phone বা computer-এ microphone আছে, আর শব্দও একটা signal: বাতাসের কাঁপুনি। এই page সেটা আঁকে একই screen-এ, একই knob দিয়ে।",
          "এটা যা পারে না: volt সে জানে না, শুধু জোরে না আস্তে। আর যা স্থির বা খুব ধীরে বদলায়, যেমন battery, তা একদমই দেখে না।",
          "Microphone চালু হয় শুধু তুমি চাপলে। শব্দ এই page-এই থাকে, কিছু জমা হয় না, কোথাও যায় না। Screen বদলালে সেটা বন্ধ হয়ে যায়। Microphone ছাড়াও সব করা যায়, তখন ছবি আসে হিসাব করা শব্দ থেকে: page নিজেই অঙ্ক করে বানায়।",
        ],
        warning: "Circuit-এর কোনো তার কখনো phone বা computer-এর microphone বা headphone-এর গর্তে ঢোকাবে না। যন্ত্রটা নষ্ট হতে পারে।",
      },
      {
        name: "নিজের গলা দেখো",
        title: "নিজের গলা দেখো",
        lines: [
          "[listen:Microphone চালু করো: শব্দ এই page-এই থাকে, কিছু জমা হয় না, কোথাও যায় না]",
          "[stop:Microphone বন্ধ]। এখন ছবিতে: {ear}।",
        ],
        ticks: [
          "কাছে গিয়ে টানা বলো “আআআ”। রেখাটা ছোট হলে LOUDNESS-এর বাঁ তীর চাপো যতক্ষণ না বড় হয়।",
          "TIME-এর ডান তীর চাপো, যতক্ষণ না কয়েকটা পালা দেখা যায়।",
          "এবার শিস দাও, তারপর বলো “সসস”।",
        ],
        after: ["“আ” আর শিসে একই আকার বারবার আসে, তাই trigger ছবিটাকে ধরে রাখে। “সসস”-এ কোনো আকার ফিরে আসে না, তাই ছবি এলোমেলো।", "মাঝের দাগটা নীরবতা, বাতাস কাঁপে তার দুই দিকে। LOUDNESS-এর কোনো unit নেই: microphone বলে না, এক ঘরে কত জোর।"],
      },
      {
        name: "500 Hz",
        title: "একটা সুর: আগে হিসাব, তারপর গোনো",
        lines: [
          "এই lesson একটা সুর বাজাতে পারে, এক second-এ 500টা ঢেউ। এক ঢেউ মানে এক পালা। এক ঘর 1 ms, আর পাশাপাশি 10 ঘর। Screen-এ কয়টা ঢেউ থাকবে?",
          "সংখ্যাটা লেখো, তারপরই ছবি আসবে। তখন [tone:সুরটা বাজাও], আস্তে, আর [listen:microphone চালু করো]: শব্দ এই page-এই থাকে, কিছু জমা হয় না। [stop:বন্ধ] করলে হিসাব করা সুর।",
          "এখন ছবিতে: {ear}।",
        ],
        ask: "10 ঘরে কয়টা ঢেউ?",
        unit: "টা",
        replies: {
          right: "ঠিক। 1 ÷ 500 = 0.002 s = 2 ms, মানে এক ঢেউ 2 ঘর। 10 ঘরে 5টা। এবার ছবিতে গুনে দেখো।",
          ten: "না, এক ঘরে একটা হতো যদি 1000 Hz হতো। এক ঢেউয়ের সময় 1 ÷ 500 s।",
          period: "2 হলো এক ঢেউ কত ms, বা কত ঘর। 10 ঘরে তাহলে কয়টা?",
          over: "না। এক ঢেউ 1 ÷ 500 = 0.002 s = 2 ms। 10 ms-এ কয়টা?",
          wrong: "না। আগে এক ঢেউয়ের সময়: 1 ÷ 500 s। তারপর দেখো 10 ms-এ কয়টা।",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "টোকা কেমন দেখতে",
        title: "টেবিলে একটা টোকা কেমন দেখতে?",
        lines: ["টোকা এক মুহূর্তে শেষ, চোখ তাকে ধরতে পারে না। তাই scope SINGLE-এ দাঁড়িয়ে আছে, level একটু উঁচুতে। আগে ভাবো, তারপর ছবি আসবে।"],
        ask: "রেখাটা কেমন হবে?",
        options: ["সমান ঢেউ, চলতেই থাকে", "হঠাৎ উঁচু, তারপর কমতে কমতে শেষ", "একটাই সরু দাগ"],
        right: 1,
        replies: [
          "না। টেবিলকে একবারই ঠেলা হয়, তারপর সে নিজে নিজে কাঁপে, আর কাঁপুনি কমতে থাকে। ছবিতে একটা হিসাব করা টোকা।",
          "ঠিক। টেবিলকে একবার ঠেলা হয়, তারপর সে কাঁপতে কাঁপতে থামে। ছবিতে একটা হিসাব করা টোকা। পরের screen-এ তোমারটা।",
          "না, টেবিল সাথে সাথে থামে না। সে কাঁপতে থাকে, আর কাঁপুনি কমতে থাকে। ছবিতে একটা হিসাব করা টোকা।",
        ],
      },
      {
        name: "একটা টোকা ধরো",
        title: "নিজের টোকা ধরো",
        lines: ["[listen:Microphone চালু করো: শব্দ এই page-এই থাকে, কিছু জমা হয় না, কোথাও যায় না]", "[stop:Microphone বন্ধ]। এখন ছবিতে: {ear}।"],
        ticks: [
          "চুপ করে থাকো, AUTO চাপো। রেখাটা কতটা কাঁপে দেখো।",
          "LEVEL রাখো সেই কাঁপুনির একটু ওপরে।",
          "SINGLE চাপো, আর চামচ দিয়ে টেবিলে একবার টোকা দাও।",
          "আবার SINGLE, এবার level মাঝের দাগে: টোকার আগেই ছবি ধরা পড়ে, চারপাশের শব্দেই।",
        ],
        ask: "ধরো তুমি টোকা দিলে, কিন্তু scope অপেক্ষা করেই যাচ্ছে। কেন?",
        options: ["Level বেশি উঁচু", "Level বেশি নিচু", "TIME ভুল"],
        right: 0,
        replies: [
          "ঠিক। টোকাটা level পর্যন্ত ওঠেনি, তাই কিছু ছবি শুরু করায়নি। Level নামাও, বা কাছে টোকা দাও।",
          "না, level নিচু হলে উল্টোটা হয়: চারপাশের শব্দেই ছবি ধরা পড়ে। এখানে টোকাটা level পর্যন্ত ওঠেনি, তাই level নামাও।",
          "না, TIME শুধু ঠিক করে ছবিটা কত চওড়া। কখন শুরু হবে, তা বলে level: টোকাটা ওই পর্যন্ত ওঠেনি।",
        ],
      },
      {
        name: "আরও যেতে চাইলে",
        title: "ইচ্ছা হলে, পরে: আসল তারে",
        lines: [
          `<b>বিনা খরচে:</b> <a href="${PULSEVIEW}">PulseView</a> logic analyzer-এর একটা free program। যন্ত্র ছাড়া চলে একটা demo: signal বানানো, trigger আসল (<a href="${MANUAL}">manual</a>)।`,
          `<b>প্রায় $27-এ:</b> ছোট একটা USB logic analyzer (<a href="${SPARKFUN}">SparkFun</a>, 25 December 2026-এর দাম)। তা দিয়ে দেখা যায়, button একবার চাপলেও কয়েকবার জোড়ে আর ছাড়ে: <b>bounce</b>।`,
        ],
        warning: "Analyzer 5.25 V-এর বেশি সয় না: দুটো AA, 3 V। চারটা AA বা motor-এর তার কখনো নয়।",
        ticks: [
          `Breadboard-এ, <a href="${CAPACITOR}?bn#build-1">capacitor-এর মতো</a>: + থেকে button-এর এক পায়ে, অন্য পা থেকে D0-তে, মানে প্রথম তারে।`,
          "10 kΩ: D0 থেকে −-এ। কেউ না চাপলে তাই 0 V।",
          "Analyzer-এর GND, মানে ground, −-এ। সবার শেষে battery।",
          "PulseView-তে D0-র trigger দাও rising, Run চাপো, তারপর button।",
        ],
        aside: ["Bounce কতক্ষণ চলে?", `<a href="${BOUNCING}">18টা switch মেপে</a> একজন পেয়েছেন: গড়ে 1.6 ms, সবচেয়ে বেশি 6.2 ms। দুটো অনেক বেশি লাফায়, একটা 157 ms, ওগুলো এই হিসাবে নেই। ছবির রেখাটা বানানো।`],
      },
    ],
  },
  en: {
    title: "Oscilloscope",
    names: {
      brain: "brain", ground: "ground", plus: "battery +", cap: "capacitor", sensor: "sensor", battery: "battery", restarts: "restarts: {n}",
      robot: "robot", laptop: "laptop on its charger", scope: "oscilloscope", earth: "earth, in the wall socket", short: "short!",
      volts: "voltage of the wire, V", sees: "what the logic analyzer sees", high: "high", low: "low", tools: ["Multimeter", "Oscilloscope", "Logic analyzer"], asks: "asks", answers: "answers",
      milli: "time, ms", wireA: "wire A, V", wireB: "wire B, V", between: "A − B, V",
      microphone: "microphone", computed: ["a computed voice", "a computed tone", "a computed knock", "a computed knock"], button: "button", bounce: "one press, 8 ms (an invented picture)", analyzer: "analyzer",
      ear: { off: "a computed sound", asking: "your browser is asking you for permission", on: "your microphone", refused: "a computed sound, because the microphone was not allowed", missing: "a computed sound, because no microphone was found here" },
    },
    kit: { phone: ["Phone or computer", "with a microphone"], spoon: ["A spoon", "to knock with"], table: ["A wooden table", "or a firm box"] },
    learn: [
      {
        name: "Too fast for a meter",
        title: "3.30 V, and yet it restarts?",
        lines: [
          `A robot's brain, the chip that runs its program, needs 3.3 V. Below 3.0 V it <a href="${CAPACITOR}?en#learn-7">restarts</a>.`,
          "This one restarts by itself now and then. A meter held to its wire says 3.30 V all the time. After this lesson you can catch such a moment.",
        ],
        ask: "What do you think is going on?",
        options: ["The volts drop briefly", "The meter is broken", "The chip is broken"],
        right: 0,
        replies: [
          "Right. For about one ms, a thousandth of a second, the voltage drops to 2.6 V. The meter shows about 3 numbers a second, each the mean over all of that time. So short a dip changes the mean by only 0.003 V.",
          "No, the meter is fine. But it shows about 3 numbers a second, each the mean over all of that time. See the picture: for one ms, a thousandth of a second, the voltage drops to 2.6 V. In the mean that is lost.",
          "No, the chip is fine. See the picture: for one ms, a thousandth of a second, the voltage drops to 2.6 V. The meter shows about 3 numbers a second, each the mean over all of that time, so it does not notice.",
        ],
        remember: "A meter shows the mean. What happens in between, an oscilloscope draws.",
      },
      {
        name: "A graph that draws itself",
        title: "A graph that draws itself",
        lines: [
          `An <b>oscilloscope</b>, or scope for short, measures volts like a meter, but many thousand times a second, and draws a line of them. Time runs to the right, volts go up. You read it like any <a href="${GRAPH}?en">graph</a>.`,
          "The pen that touches the wire is the <b>probe</b>. It has a tip and a small clip, like the red and the black probe of a meter: the tip touches what you measure, the clip bites the ground, 0 V.",
          "Put the tip on the [plus:+ of the battery], on the [ground:ground], or on a [cap:capacitor] that fills and empties again and again.",
          "The colour is the voltage, as on the wires: orange high, blue low. The knobs come one by one.",
        ],
        remember: "A scope draws the volts between its tip and its clip, as time goes by.",
      },
      {
        name: "Volts for each square",
        title: "How many volts is a square high?",
        lines: [
          "The screen has 8 squares upwards and 10 across. The VOLTS knob sets how many volts one square is high. The grey line is 0 V.",
          "A sensor sends short bumps, each 3 V high. One such up and down is called a <b>pulse</b>. Set a square to [five:5 V], [two:2 V], [one:1 V], [half:0.5 V] or [fifth:0.2 V]. The arrows beside the knob do the same: the right one makes the number larger.",
        ],
        sum: [["{tall} squares × {each} V", "= 3 V"]],
        after: ["Too many volts for a square, and the line is flat. Too few, and its top is cut off. The signal, that is how the voltage of the wire goes up and down, stays the same. Only the picture changes."],
        remember: "Volts = squares × volts for each square. Let the signal fill half of the screen or more, but not be cut off.",
        aside: ["Why does a probe say 1× and 10×?", "Many probes have a switch. On 10× only a tenth of the voltage reaches the scope. So set 10× in the menu of the scope too, or it shows 10 times too little. What you gain: the probe has 10 million Ω instead of 1 million Ω, so it takes even less current from the wire and hardly changes what it measures. As a rule take 10×."],
      },
      {
        name: "Time for each square",
        title: "How much time is a square wide?",
        lines: [
          "The TIME knob sets how much time one square is wide. Take [brief:0.2 ms], [ms1:1 ms], [ms2:2 ms] or [ms20:20 ms]. 1 ms = 0.001 second.",
          "From the start of one pulse to the start of the next is one round. That time is the <b>period</b>. Count the squares:",
        ],
        sum: [["{wide} squares × {square}", "= 4 ms = 0.004 s"], ["1 ÷ 0.004 s", "= {often} times a second"]],
        after: ["How many times a second it comes is the <b>frequency</b>, measured in <b>hertz</b>, Hz. So this one has {often} Hz.", "How much time do you give a square? Let what you want to see, a pulse or a dip, be 2 to 5 squares wide. The steps of the knob are 1, 2, 5, 10, 20 ms and so on."],
        remember: "Squares × time for each square = period. 1 ÷ period = frequency, and 1 ÷ frequency = period.",
      },
      {
        name: "The trigger",
        title: "Why does the picture jump?",
        lines: [
          "AUTO means that the scope draws a new picture several times a second. Right now each begins at some other place of the signal, so nothing stands still.",
          "So we give it a rule: draw only when the voltage passes a certain height. That is the <b>trigger</b>, and the height is its <b>level</b>: the dashed line.",
          "The pulses go from 0 to 3 V. The level is at 5 V now.",
        ],
        ask: "Where must the level be, so that the picture stands still?",
        options: ["5 V, above it", "1.5 V, inside it", "−0.5 V, below it"],
        right: 1,
        replies: [
          "No. The signal never gets up that high, so nothing starts a picture. With AUTO the scope then does not wait long, it begins anywhere, and the picture jumps.",
          "Right. Each pulse passes 1.5 V on its way up, and each time the scope puts just that place under the black triangle at the top. So all pictures lie on top of each other.",
          "No. The signal never goes down that far, so nothing starts a picture. With AUTO the scope then does not wait long, it begins anywhere, and the picture jumps.",
        ],
        remember: "With the level inside the signal the picture stands, outside of it it jumps.",
        aside: ["In code?", "<code>if (before &lt; level && now >= level) draw();</code> The reading before was below the level, and this one is above: begin now."],
      },
      {
        name: "Up or down",
        title: "On the way up, or down?",
        lines: [
          "A signal passes the level in two ways: once on its way up, once on its way down. These places are called <b>edges</b>. The EDGE button chooses which of them begins the picture.",
          "Here a capacitor fills and empties again and again. [up:Rising], on the way up: you see it fill. [down:Falling], on the way down: you see it empty.",
          "The black triangle at the top is the moment of the trigger, 3 squares from the left. What stands to the left of it happened before. Move the level: under the triangle the signal is always just as high as the level.",
        ],
        sliders: { level: "Level" },
        remember: "The level says how high, the edge says which way: just there the trigger fires.",
      },
      {
        name: "Catch it once",
        title: "Catch what comes only once",
        lines: [
          "Here is the brain again. Its dip comes every few seconds here, and on a real robot perhaps once an hour. With [auto:AUTO] you see it for a blink, until the next picture.",
          "What does the dip do that nothing else does? It goes below 3 V. So the level is 3 V, and the edge falling. With 0.5 V for a square, 3.3 V are nearly 7 squares high. It falls for 1 ms: with 0.5 ms for a square that is 2 squares wide.",
          "Now press [single:SINGLE]. The scope waits as long as it takes, draws a single picture, and keeps it.",
          "To the left of the black triangle is the moment before: all is well there, 3.3 V. Not sure how long a dip lasts? Guess, catch it, turn TIME, catch it again.",
        ],
        remember: "Set level and edge, press SINGLE, and wait. The picture stays.",
        aside: ["How does the scope know what was before?", "It measures all the time and keeps it in a ring buffer: the newest goes in, the oldest is wiped. When the trigger comes, it measures the rest and stops."],
      },
      {
        name: "Where the clip goes",
        title: "The clip is not a second probe",
        lines: [
          "First, what to do: <b>the clip goes only on the circuit's ground, where the − of the battery is joined. The clip first, then the tip.</b> Never hold a scope to the wall socket: its 230 V can kill.",
          "A scope with a plug joins its clip to the <b>earth</b> inside: the third wire of the socket, which ends in the soil under the house. A laptop on its charger often does the same, and a USB cable joins its ground to the robot's.",
        ],
        ask: "So what happens when the clip bites the battery's +?",
        options: ["The line turns over", "A short", "Nothing"],
        right: 1,
        replies: [
          "No, worse than that: a short. From + the current runs through clip, scope, earth, laptop and USB cable straight to −, with hardly any resistance. The clip's lead can get hot and melt, and the laptop can break.",
          "Right. From + the current runs through clip, scope, earth, laptop and USB cable straight to −, with hardly any resistance. The clip's lead can get hot and melt, and the laptop can break.",
          "No, there is a short. From + the current runs through clip, scope, earth, laptop and USB cable straight to −, with hardly any resistance. The clip's lead can get hot and melt, and the laptop can break.",
        ],
        remember: "The clip only on ground. A scope on a battery forgives more, but the clips of all its probes are joined inside: on two different places they make a short.",
        aside: ["And to measure between two places that are both not ground?", "Take two probes: a tip on each place, and both clips on ground. The scope takes one away from the other, its menu often calls that MATH: [both:see it in the picture]."],
      },
      {
        name: "Logic analyzer",
        title: "It sees only high and low",
        lines: [
          "Chips send each other numbers by making a wire high and low: high is 1, low is 0. A <b>logic analyzer</b> writes down just that: above a limit high, below it low.",
          "With the limit at 2 V, the dip to 2.6 V is missing in the lower picture, because it is still above the limit. The pulse of only 1.5 V is lost too: lower the limit until it comes back.",
        ],
        sliders: { border: "High from" },
        after: ["It watches [eight:eight wires] at once, D0 to D7, with one more lead to ground. A program on a computer draws them and reads the numbers: lesson on UART, I2C and SPI."],
        remember: "Scope: few wires, real volts. Logic analyzer: many wires, only high and low.",
        aside: ["How often does it have to look?", "At least four times for each bit. A cheap analyzer looks 24 million times a second, so it can follow up to 6 million bits a second."],
      },
      {
        name: "Which one when",
        title: "Which one do you take, and when?",
        lines: [
          "Press a fault. The yellow frame shows which tool to take.",
          "[flat:The robot gets weaker every day]: its battery slowly runs down. A meter says so at one touch: 4.4 V instead of 6 V.",
          "[restart:The brain restarts now and then]: the dip is too short for the meter, and for the analyzer 2.6 V is still high. Only the scope draws it.",
          "[silent:A sensor does not answer]: the brain asks for a reading on one wire, and the sensor should send it on another. The analyzer shows it: the question went out, but on the wire of the answer nothing moves.",
          "Now you know how to catch the dip of the first screen.",
        ],
        remember: "How many volts? Meter. What shape? Scope. Who said what? Logic analyzer.",
        sources: [
          "The dip to 2.6 V: computed, 0.7 A × 1 ms ÷ 1000 µF = 0.7 V. The pulses, the bits, the 4.4 V and how often the dip comes: assumed.",
          `A meter shows a new number 2.8 times a second: <a href="${ARDENT}">the manual of one meter</a>.`,
          `10 and 8 squares: <a href="${LECROY}">Teledyne LeCroy</a>. What was before the trigger, Single, and that the clip is joined to the ground of the power cord: <a href="${KEYSIGHT}">a manual of Keysight</a>.`,
          `The lead of the clip can get hot and melt: <a href="${TEKTRONIX}">Tektronix</a>. Probes with 1× and 10×: <a href="${PROBES}">Tektronix</a>.`,
          `High from 2.0 V, and 24 million times: <a href="${SPARKFUN}">SparkFun</a>. Which one to buy: <a href="${TOOLS}">Robotics Wiki</a>.`,
        ],
      },
    ],
    practice: [
      {
        name: "How many Hz?",
        ask: "A signal comes again every 5 squares. One square is 0.5 ms. How many times a second does it come?",
        how: "First find how long one round takes, then divide 1 by it. 1 ms = 0.001 s.",
        unit: "Hz",
        replies: {
          right: "Right. 5 × 0.5 ms = 2.5 ms = 0.0025 s. 1 ÷ 0.0025 = 400, so 400 Hz.",
          period: "That is the time of one round, the period. Now divide 1 by it, written in seconds.",
          milli: "Nearly! You divided 1 by the ms. Write it in seconds first: 2.5 ms = 0.0025 s.",
          one: "That would be so if a round were one square. It is 5 squares.",
          squares: "No, a square is not 1 ms but 0.5 ms.",
          wrong: "No. One round is 5 × 0.5 ms. Write that in seconds, and divide 1 by it.",
          empty: "Write a number.",
        },
      },
      {
        name: "Catch it yourself",
        title: "Now catch the dip yourself",
        lines: [
          "Every few seconds a motor starts and takes a lot of current at first, and for about 5 ms the 6 V of the battery drop to 3.5 V. On the screen you can see nothing of it yet.",
          "With the arrows and buttons in the picture, set VOLTS, TIME, LEVEL and EDGE, by the same reasoning as for the brain. A right arrow makes a number larger. Then press SINGLE and wait. Whenever you are stuck, it says here which knob is not right yet.",
        ],
        right: ["caught", "late"],
        replies: {
          start: "",
          cut: "VOLTS: with so few volts for a square 6 V do not fit on the screen, and the line is cut off at the top.",
          flat: "VOLTS: with squares this large the dip is not even one square high. Take fewer volts for a square.",
          narrow: "TIME: with squares this short a dip of 5 ms does not fit on the screen. Take more time for a square.",
          thin: "TIME: with squares this long a dip of 5 ms is a thin stroke. Take less time for a square.",
          above: "LEVEL: the battery never gets above that height, so nothing starts a picture. Lower the level, below 6 V.",
          below: "LEVEL: the dip does not go down that far. Raise the level, above 3.5 V.",
          auto: "VOLTS, TIME and LEVEL are right. But with AUTO the next picture covers the dip. Press SINGLE.",
          waiting: "The scope is waiting. In a moment the motor starts again.",
          late: "Caught! But EDGE is rising, so the picture began on the way up out of the dip, and the dip lies to the left of the black triangle. With falling, and SINGLE once more, its beginning stands just below the triangle.",
          caught: "Caught! On the left 6 V, below the triangle the dip begins, and about 5 ms later the battery comes back. With a real scope it is done just like this.",
        },
      },
      {
        name: "Two wires of a motor",
        title: "Between the two wires of a motor",
        lines: ["The two wires of a motor take turns at 6 V, and neither is ground. You want to see the volts between the two.", "The scope is plugged into the wall, and a USB cable joins the robot to a laptop. The scope has two inputs, each with a probe of its own, tip and clip. And it can take one signal away from the other."],
        ask: "What do you do?",
        options: ["The tip on wire A, the clip on wire B", "A tip on each wire, both clips on the robot's ground, then subtract", "The tip on wire A, and the clip hangs loose"],
        right: 1,
        replies: [
          "No! As soon as wire B is at 6 V, there is a short through clip, scope, earth and laptop. Never put the clip on a wire that is not ground.",
          "Right. At each moment the scope takes B away from A: 6 V, then −6 V. The − means that now B is the higher one, so the current runs through the motor the other way.",
          "No. Without its clip the scope does not know where 0 V is, so you cannot trust what it shows.",
        ],
      },
      {
        name: "A wrong number",
        title: "A wrong number",
        lines: ["One chip sends numbers to another over four wires. Now and then a wrong number arrives. You have looked with a scope at the wire that gives both chips their 3.3 V, and it is fine."],
        ask: "Which tool now?",
        options: ["Multimeter", "Oscilloscope", "Logic analyzer"],
        right: 2,
        replies: [
          "No. The meter shows only the mean, 1.86 V here. It does not tell you what was said.",
          "A scope shows the shape of one or two wires well. But to see and read what was said on four wires, and when, a logic analyzer is better.",
          "Right. It writes down all four wires at once, for a long time, and its program turns high and low into numbers. So you see whether the wrong number was what the chip sent.",
        ],
      },
    ],
    build: [
      {
        name: "What you need",
        title: "An oscilloscope for sound",
        lines: [
          "Hardly anybody has an oscilloscope at home. But a phone or a computer has a microphone, and sound is a signal too: the air trembles. This page draws it on the same screen, with the same knobs.",
          "What it cannot do: it knows no volts, only louder and softer. And what stands still or changes very slowly, such as a battery, it does not see at all.",
          "The microphone is switched on only when you press for it. The sound stays on this page, nothing is kept and nothing is sent. When you leave the screen it is switched off. You can do everything without a microphone too. Then the page works out a sound by itself: a computed sound.",
        ],
        warning: "Never put a wire of a circuit into the microphone or headphone socket of a phone or a computer. It can break the device.",
      },
      {
        name: "See your voice",
        title: "See your own voice",
        lines: [
          "[listen:Switch on the microphone: the sound stays on this page, nothing is kept or sent]",
          "[stop:Microphone off]. In the picture now: {ear}.",
        ],
        ticks: [
          "Go near and sing a long “aaa”. If the line is small, press the left arrow of LOUDNESS until it is large.",
          "Press the right arrow of TIME until a few rounds fit on the screen.",
          "Now whistle, and then say “sss”.",
        ],
        after: ["With “aaa” and a whistle the same shape comes again and again, so the trigger holds the picture. In “sss” no shape comes back, so the picture is a mess.", "The line in the middle is silence, and the air trembles to both sides of it. LOUDNESS has no unit: a microphone does not say how loud a square is."],
      },
      {
        name: "500 Hz",
        title: "A tone: first work it out, then count",
        lines: [
          "This lesson can play a tone, 500 waves a second. One wave is one round. A square is 1 ms, and there are 10 squares across. How many waves will stand on the screen?",
          "Write your number, only then the picture comes. Then [tone:play the tone], softly, and [listen:switch on the microphone]: the sound stays on this page, nothing is kept or sent. With [stop:off] you see a computed tone.",
          "In the picture now: {ear}.",
        ],
        ask: "How many waves on 10 squares?",
        unit: "waves",
        replies: {
          right: "Right. 1 ÷ 500 = 0.002 s = 2 ms, so one wave is 2 squares. On 10 squares there are 5. Now count them in the picture.",
          ten: "No, one on each square would be 1000 Hz. One wave takes 1 ÷ 500 s.",
          period: "2 is how many ms one wave takes, and how many squares. So how many are there on 10 squares?",
          over: "No. One wave takes 1 ÷ 500 = 0.002 s = 2 ms. How many are there in 10 ms?",
          wrong: "No. First the time of one wave: 1 ÷ 500 s. Then see how many fit into 10 ms.",
          empty: "Write a number.",
        },
      },
      {
        name: "What a knock looks like",
        title: "What does a knock on a table look like?",
        lines: ["A knock is over in a moment, no eye can follow it. So the scope stands at SINGLE, with its level a little above 0. Guess first, then the picture comes."],
        ask: "What will the line look like?",
        options: ["An even wave that goes on and on", "Tall at once, then dying away", "One single thin stroke"],
        right: 1,
        replies: [
          "No. The table is pushed only once. Then it trembles by itself, less and less. In the picture is a computed knock.",
          "Right. The table is pushed once, then it trembles until it is still. In the picture is a computed knock. Yours comes on the next screen.",
          "No, a table is not still at once. It goes on trembling, less and less. In the picture is a computed knock.",
        ],
      },
      {
        name: "Catch a knock",
        title: "Catch your own knock",
        lines: ["[listen:Switch on the microphone: the sound stays on this page, nothing is kept or sent]", "[stop:Microphone off]. In the picture now: {ear}."],
        ticks: [
          "Be quiet, press AUTO: how much does the line tremble?",
          "Set LEVEL a little above that trembling.",
          "Press SINGLE, and knock on the table once with the spoon.",
          "SINGLE again, now with the level at the line in the middle: the noise of the room is enough, before you knock.",
        ],
        ask: "Suppose you knock, and the scope goes on waiting. Why?",
        options: ["Level too high", "Level too low", "TIME is wrong"],
        right: 0,
        replies: [
          "Right. The knock did not reach the level, so nothing started a picture. Lower the level, or knock nearer.",
          "No, with a low level the opposite happens: the noise of the room is enough to take the picture. Here the knock did not reach the level, so lower it.",
          "No, TIME only sets how wide the picture is. When it begins, the level decides: the knock did not reach it.",
        ],
      },
      {
        name: "If you want to go on",
        title: "Later, if you like: with real wires",
        lines: [
          `<b>For nothing:</b> <a href="${PULSEVIEW}">PulseView</a>, a program for logic analyzers, has a demo without a device: invented signals, a real trigger (<a href="${MANUAL}">manual</a>).`,
          `<b>For about $27:</b> a small USB logic analyzer (<a href="${SPARKFUN}">SparkFun</a>, price of 25 December 2026). It shows how a button joins and parts several times at one press: the <b>bounce</b>.`,
        ],
        warning: "The analyzer bears no more than 5.25 V: two AA cells, 3 V, never four of them, and never the wire of a motor.",
        ticks: [
          `On a breadboard, as with the <a href="${CAPACITOR}?en#build-1">capacitor</a>: + to one leg of the button, its other leg to D0, the first wire.`,
          "10 kΩ from D0 to the −: 0 V while nobody presses.",
          "GND, the ground of the analyzer, to the −. The batteries last of all.",
          "In PulseView: trigger of D0 to rising, Run, then press the button.",
        ],
        aside: ["How long does a bounce last?", `Somebody <a href="${BOUNCING}">measured 18 switches</a>: 1.6 ms on average, 6.2 ms at most. Two that bounced much longer, one of them for 157 ms, are left out of these. The line in the picture is invented.`],
      },
    ],
  },
};
