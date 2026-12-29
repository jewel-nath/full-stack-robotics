// Every word of this lesson, in both languages. The two say the same: whoever changes one changes the other.
//
//   [ten:Ten readings]           words that can be pressed: they do something in the picture
//   {spread}                     a number that the picture gives back
//   <span class="later">         waits until the question of the screen is answered
//
// `right` names the reply that is right. `aside` is folded: a question that some will ask, and its answer.

const SAFETY = "../safety-factor/";
const FILTER = "../filter/";
const SMALL = "https://www.st.com/resource/en/datasheet/vl53l0x.pdf";
const LONG = "https://www.st.com/resource/en/datasheet/vl53l1x.pdf";
const MANUAL = "https://www.st.com/resource/en/user_manual/dm00279088.pdf";
const LIDAR = "https://www.livoxtech.com/mid-360/specs";
const PLA = "https://prusament.com/wp-content/uploads/2022/10/PLA_Prusament_TDS_2021_10_EN.pdf";
const HUMAN = "https://www.keele.ac.uk/media/keeleuniversity/facnatsci/schpsych/weardenpublications/wearden1991.pdf";

export const WORDS = {
  bn: {
    title: "Mean and spread",
    names: {
      mm: "mm", mean: "mean", median: "median", readings: "প্রতিটা দাগ একটা reading, mm", means: "প্রতিটা দাগ {n}টা reading-এর mean, mm", away: "mean থেকে কত দূরে, {n}", squares: "প্রতিটার square, {n}²", side: "এদের mean, একটা square", band: "{n} spread", outside: "বাইরে: 100-এ {n}",
      count: "{n}টা reading", blind: "না দেখে চলে {n} m", tape: "ফিতা: 500", offset: "offset 20", precise: "precise, accurate নয়", accurate: "accurate, precise নয়", wide: "spread 12", wish: "চাই 3", unsorted: "যেমন এসেছে, mm",
      start: "চাপো", stop: "আবার চাপো", counting: "মনে মনে 5 second", of: "{all}-এর মধ্যে {n}", full: "সব শেষ", anew: "নতুন করে শুরু", example: "একটা উদাহরণ, তোমার নয়", time: "সময়", from: "mean থেকে", square: "square", out: "বাদ দেওয়া: {n}", singles: "প্রতিটা stop, s", fours: "চারটার mean, s", goal: "5.00", late: "চারটার mean − offset",
    },
    kit: { page: ["এই page", "সময় লুকানো stop watch"], paper: ["কাগজ আর কলম", "পাঁচটা সংখ্যার হিসাব"], phone: ["Calculator", "phone-এরটাই চলে, √ সহ"], quiet: ["একটু চুপচাপ জায়গা", "প্রায় 15 minute"] },
    learn: [
      {
        name: "কিছুই নড়ে না",
        title: "Robot দাঁড়িয়ে আছে। সংখ্যাটা দাঁড়ায় না কেন?",
        lines: [
          "একটা robot দেয়ালের সামনে স্থির। তার sensor আলো দিয়ে মাপে দেয়াল কত দূরে, second-এ 30 বার। কিছুই নড়ে না। তবু একবার আসে 524 mm, তারপর 521, 523, 539।",
          "কোনটা ঠিক? একটা দেখে কেউ বলতে পারে না। তাই আমরা 100টা reading নিই, আর প্রতিটাকে একটা গোল দাগ করে মাপকাঠিতে বসাই।",
        ],
        ask: "100টা দাগ দেখতে কেমন হবে?",
        options: ["সব এক জায়গায়", "সমান ছড়ানো", "এক জায়গা ঘিরে জড়ো"],
        right: 2,
        replies: [
          "না। প্রতিটা reading একটু আলাদা, তাই সব এক জায়গায় পড়ে না। কিন্তু তারা জড়ো হয়: 520 mm-এর কাছে অনেক, যত দূরে তত কম। এমন একটা স্তূপ কী বলে, আর একটা সংখ্যাকে কতটা বিশ্বাস করা যায়, সেটাই এই lesson।",
          "না। দাগগুলো জড়ো হয়: 520 mm-এর কাছে অনেক, যত দূরে তত কম। এমন একটা স্তূপ কী বলে, আর একটা সংখ্যাকে কতটা বিশ্বাস করা যায়, সেটাই এই lesson।",
          "ঠিক। 520 mm-এর কাছে অনেক, যত দূরে তত কম। এমন একটা স্তূপ কী বলে, আর একটা সংখ্যাকে কতটা বিশ্বাস করা যায়, সেটাই এই lesson।",
        ],
        remember: "একটা reading কম বলে। অনেকগুলো মিলে দেখায় তারা কোথায় জড়ো হয়।",
      },
      {
        name: "স্তূপ",
        title: "স্তূপটা কীভাবে পড়ে?",
        lines: [
          "প্রতিটা দাগ একটা reading, মাপকাঠিতে নিজের জায়গায়। এক সারি 5 mm চওড়া: 518 থেকে 522 পর্যন্ত সব দাঁড়ায় 520-এর ওপর।",
          "[one:একটা reading]: এটা মাঝেরও হতে পারে, কিনারারও। [ten:দশটা]: একটা আন্দাজ হয়। [hundred:একশোটা]: এবার একটা আকার আছে। সবচেয়ে উঁচু সারি 520-এ, সেখানে 21টা দাগ।",
          "Program দাগের বদলে আঁকে [bars:bar], দাগগুলোর সমান উঁচু। এই ছবির নাম <b>histogram</b>।",
          "Reading-গুলো আলাদা হয় কেন? Sensor আলো পাঠায়, আর যেটুকু ফেরে সেটুকু গোনে। প্রতিবার একটু কম বা বেশি ফেরে, আর ভেতরের electronics-ও একটু কাঁপে।",
        ],
        remember: "একটা reading যা লুকায়, স্তূপ তা দেখায়: reading-গুলো কোথায় জড়ো হয়, আর কতটা চওড়া হয়ে।",
      },
      {
        name: "Mean",
        title: "স্তূপের মাঝখান কোথায়?",
        lines: [
          "পাঁচটা reading নাও, সমান ওজনের মতো করে একটা কাঠির ওপর বসাও। কোথায় ধরলে কাঠিটা সোজা থাকবে?",
          "ঠিক <b>mean</b>-এ। বাংলায় একে গড় বলে: সব যোগ করো, যতগুলো তত দিয়ে ভাগ দাও। পঞ্চমটা সরাও:",
        ],
        sliders: { fifth: "পঞ্চম reading" },
        sum: [["505 + 525 + 515 + 520 + {fifth}", "= {sum}"], ["{sum} ÷ 5", "= {middle} mm"]],
        after: ["বাঁয়ের দাগগুলো mean থেকে যতটা দূরে, যোগ করলে {left} mm। ডানের গুলোও ঠিক ততটাই: {rest} mm। তাই কাঠিটা সোজা থাকে।"],
        remember: "Mean হলো সেই জায়গা, যেখানে স্তূপটা ভর রেখে সোজা থাকে।",
      },
      {
        name: "একটা পাগলা reading",
        title: "দশটার একটা যদি একদম ভুল হয়?",
        lines: [
          "নয়টা reading 505 থেকে 535-এর মধ্যে। দশমটার সময় কেউ দেয়ালের দরজাটা একটু খোলে। আলো ভেতর দিয়ে চলে যায়, আর sensor বলে 1520 mm।",
          "আরেক রকম মাঝখানও আছে: reading-গুলো ছোট থেকে বড় সাজাও, আর ঠিক মাঝেরটা নাও। এর নাম <b>median</b>। দশটা হলে সেটা পঞ্চম আর ষষ্ঠটার মাঝামাঝি।",
        ],
        sliders: { wild: "দশম reading" },
        ask: "পাগলা reading-টা কাকে টেনে সরায়?",
        options: ["Mean-কে", "Median-কে", "দুটোকেই"],
        right: 0,
        replies: [
          "ঠিক। Mean 520 থেকে চলে যায় 620-এ, যেখানে একটাও reading নেই। Median থাকে 520-এই: সে শুধু দেখে কোন দিকে কয়টা আছে, কত দূরে তা নয়। Slider দিয়ে পাগলাটাকে নিজে সরাও।",
          "না, উল্টো। Median থাকে 520-এই: সে শুধু দেখে কোন দিকে কয়টা আছে, কত দূরে তা নয়। Mean চলে যায় 620-এ, যেখানে একটাও reading নেই। Slider দিয়ে পাগলাটাকে নিজে সরাও।",
          "না, শুধু একটাকে। Mean চলে যায় 620-এ, যেখানে একটাও reading নেই। Median থাকে 520-এই: সে শুধু দেখে কোন দিকে কয়টা আছে, কত দূরে তা নয়। Slider দিয়ে পাগলাটাকে নিজে সরাও।",
        ],
        remember: "একটা পাগলা reading mean-কে টেনে সরায়, median-কে প্রায় নয়। তাই median নাও, বা পাগলাটাকে বাদ দাও, কিন্তু সেটা লিখে রাখো আর কারণ খোঁজো।",
        aside: ["Median মানে কি p50?", "হ্যাঁ। অর্ধেক request যদি 80 ms-এর কমে শেষ হয়, সেটাই p50। p99-এর জন্যও সাজাতে হয়, কিন্তু দেখতে হয় প্রায় শেষ মাথায়।", "পাগলা reading-টাই কখনো সবচেয়ে দরকারি: এখানে সে একটা খোলা দরজার খবর দিয়েছে।"],
      },
      {
        name: "Spread, হাতে হাতে",
        title: "স্তূপটা কতটা চওড়া?",
        lines: ["Reading-গুলো mean থেকে কত দূরে? কেউ 15, কেউ 5, একজন 0। আমরা চাই এর জন্য একটাই সংখ্যা, চার ধাপে:"],
        sum: [["1. [sticks:Mean থেকে কত দূরে?]", "−15, +15, +5, −5, 0"], ["2. [squares:প্রতিটার square]", "225, 225, 25, 25, 0"], ["3. [side:এদের mean]", "500 ÷ 5 = 100"], ["4. [root:তার root]", "√100 = 10 mm"]],
        after: [
          "Square কেন? এমনি যোগ করলে সব কেটে 0 হয়। Square-এ minus নেই: −15 × −15 = 225।",
          "ধাপ 3 আঁকে 100-র একটা square। ধাপ 4 দেয় তার ধার, আবার mm-এ: 10, কারণ 10 × 10 = 100। এটা 100-র <b>root</b>, আর এখানে সেটাই <b>spread</b>। Code-এ: <b>standard deviation</b>।",
        ],
        remember: "Spread বলে reading-গুলো সাধারণত mean থেকে কত দূরে থাকে। এখানে 10 mm।",
        aside: ["Minus বাদ দিয়ে সোজা mean নিলে হয় না?", "হয়: (15 + 15 + 5 + 5 + 0) ÷ 5 = 8 mm। কিন্তু সবাই square-ই ধরেছে, কারণ তাতে একটা সহজ নিয়ম মেলে, সেটা তিন screen পরে আসছে। তাই data sheet-এ 10-টাই থাকে, 8 নয়।", "কিছু program 5-এর বদলে 4 দিয়ে ভাগ দেয়, কারণ mean-টাও ওই কয়টা reading থেকেই বানানো। <code>numpy.std</code> ভাগ দেয় 5 দিয়ে, Python-এর <code>statistics.stdev</code> 4 দিয়ে। 20টা বা বেশি reading হলে কিছু আসে যায় না: তফাত 3%-এর কম।"],
      },
      {
        name: "এক spread, দুই spread",
        title: "এক spread-এর ভেতরে কয়টা, দুইয়ের ভেতরে কয়টা?",
        lines: ["আবার সেই 100টা reading: mean 520, spread 10। Mean থেকে দুই দিকে পটিটা চওড়া করো:"],
        sliders: { times: "পটি" },
        formula: "পটির ভেতরে 100টার {inside}টা",
        after: [
          "এক spread-এর ভেতরে তিনটার প্রায় দুটো, দুই spread-এর ভেতরে 100টার প্রায় 95টা। [bell:এই আকারের] স্তূপ হলেই এমন: একটা চূড়া, দুই পাশ একই রকম। ওপরের রেখাটার নাম <b>bell</b>, ঘণ্টার মতো।",
          "[loose:আরেকটা sensor-এর স্তূপে] দুটো চূড়া। এটা bell নয়, এখানে নিয়মটা চলে না। দুটো চূড়া মানে দুটো জিনিস মিশে গেছে: তার screw ঢিলা, তাই সে কখনো এদিকে হেলে থাকে, কখনো ওদিকে।",
        ],
        remember: "এক spread-এর ভেতরে তিনটার প্রায় দুটো। দুই spread-এর ভেতরে 100টার প্রায় 95টা।",
      },
      {
        name: "± মানে কী",
        title: "Data sheet-এ “± 10 mm” মানে কী?",
        lines: [
          "Data sheet-এ নির্মাতা তার জিনিসের বর্ণনা দেয়। সেখানে ± (পড়ো “plus-minus”)-এর তিনটা মানে হতে পারে। তিনটাই চাপো:",
          "[single:এক spread], লেখা থাকে 1σ (পড়ো “sigma”): প্রায় প্রতি তিনটার একটা এর বাইরে পড়ে।",
          "[double:দুই spread], 2σ: 100টার প্রায় 5টা বাইরে।",
          "[limit:একটা সীমা], “max.”: একটাও বাইরে নয়, নির্মাতা সেই কথা দেয়।",
          `যেমন একটা lidar, মানে চারদিকে আলো দিয়ে মাপে এমন sensor, লেখে “2 cm (1σ)”। <a href="${SAFETY}?bn#learn-3">Print করার একটা plastic</a>-এর নির্মাতা তার জোর লেখে 51 ± 3, কিন্তু কোন ±, তা লেখে না। তখন জিজ্ঞেস করো। ততক্ষণ ধরে নাও এক spread, কারণ তাতেই সবচেয়ে বেশি বাইরে পড়ে।`,
        ],
        remember: "± দেখলে জিজ্ঞেস করো: এক spread, দুই, নাকি একটা সীমা?",
      },
      {
        name: "চারটার mean",
        title: "চারটা reading, একটা mean: কতটা শান্ত?",
        lines: ["চারটা reading নাও, আর লেখো শুধু তাদের mean। এটা 100 বার করো, আর এই 100টা mean-এর একটা স্তূপ বানাও। ছবির ওপরে 100টা একা একা reading, তাদের spread 10 mm। Spread যত ছোট, কাঁপুনি তত কম, মানে তত শান্ত।"],
        ask: "Mean-গুলোর spread কত হবে?",
        options: ["একই: 10 mm", "অর্ধেক: 5 mm", "সিকি: 2.5 mm"],
        right: 1,
        replies: [
          "না, অর্ধেক। চারটার মধ্যে কোনোটা বড়, কোনোটা ছোট, আর mean-এ তারা একে অন্যকে কিছুটা কেটে দেয়।",
          "ঠিক। চারটার মধ্যে কোনোটা বড়, কোনোটা ছোট, আর mean-এ তারা একে অন্যকে কিছুটা কেটে দেয়। শুধু কিছুটা: reading চার গুণ, কাঁপুনি অর্ধেক।",
          "না, শুধু অর্ধেক। চারটার মধ্যে কোনোটা বড়, কোনোটা ছোট, আর mean-এ তারা একে অন্যকে কেটে দেয়, কিন্তু পুরোটা নয়: অনেক সময় তিনটাই এক দিকে পড়ে।",
        ],
        after: [
          `<span class="later">এবার প্রতি mean-এ আরও বেশি নাও: [n1:1] [n4:4] [n16:16] [n100:100]</span>`,
          `<span class="later">এই স্তূপের spread {own} mm। নিয়মটা: <b>spread ÷&nbsp;√n</b>, আর n হলো এক mean-এ কয়টা reading। এখানে √{size}&nbsp;=&nbsp;{root}, কারণ {root}&nbsp;×&nbsp;{root}&nbsp;=&nbsp;{size}। তাই 10&nbsp;÷&nbsp;{root}&nbsp;=&nbsp;{calm} mm।</span>`,
        ],
        remember: "Reading চার গুণ: কাঁপুনি অর্ধেক। 100 গুণ: দশ ভাগের এক ভাগ।",
        aside: [`<span class="later">ঠিক অর্ধেক কেন?</span>`, "একটা পয়সা দিয়ে হিসাব করো। ধরো প্রতিটা reading হয় 10 mm বেশি, নয় 10 mm কম। চারটার জন্য আছে 2 × 2 × 2 × 2 = 16 রকম।", "16-র মধ্যে 2 বার চারটাই এক দিকে: mean 10 সরে। 8 বার তিনটা এক দিকে, একটা উল্টো দিকে: 5 সরে। 6 বার দুই-দুই: 0 সরে।", "এবার spread, আগের মতোই। Square হলো 2 বার 100, 8 বার 25 আর 6 বার 0, সব মিলে 400। তাদের mean 400 ÷ 16 = 25, আর √25 = 5: 10-এর অর্ধেক।"],
      },
      {
        name: "কয়টা যথেষ্ট",
        title: "কয়টা reading যথেষ্ট?",
        lines: ["চারটা reading ছিল 2 গুণ শান্ত, 16টা 4 গুণ। তাই যত গুণ শান্ত চাও, সেই সংখ্যাকে তার নিজের সাথেই গুণ করো: ততগুলো reading লাগে। কতটা কাঁপুনি চলবে? [w5:5 mm] [w2:2.5 mm] [w1:1 mm]"],
        formula: "n = (spread ÷ যত চাও)²",
        sum: [["10 ÷ {wanted}", "= {times} গুণ শান্ত"], ["{times} × {times}", "= {count}টা reading"], ["{count} × 0.033 s", "= {seconds} s"], ["{seconds} s × 0.5 m/s", "= {way} m"]],
        after: ["Second-এ 30টা, তাই একটা reading নেয় 0.033 s। ততক্ষণ robot 0.5 m/s-এ চললে সে চলে না দেখে: 100টা reading-এ 1.65 m, আর দেয়াল মাত্র 2 m দূরে।"],
        remember: "কাঁপুনি অর্ধেক করতে চার গুণ সময় লাগে। যতগুলো দরকার ততগুলো নাও, যতগুলো পারো ততগুলো নয়।",
        aside: ["প্রতিবার কি নতুন করে অপেক্ষা করতে হয়?", `না। সবচেয়ে পুরোনো reading-টা ফেলে নতুনটা নিলে mean নিজেই সাথে সাথে চলে। <a href="${FILTER}?bn">Filter</a>-ও প্রায় তাই: একটা চলতি mean, যেখানে নতুন reading বেশি গোনা হয়।`, "কিন্তু robot চললে পুরোনো reading আর সত্যি থাকে না। তাই এমন mean একটু দেরিতে আসে।"],
      },
      {
        name: "শান্ত, কিন্তু ঠিক?",
        title: "শান্ত হলেই কি ঠিক?",
        lines: ["100টা reading-এর mean 520 mm, আর সেটা কাঁপে মাত্র 10 ÷ √100 = 1 mm। এবার একটা ফিতা নিয়ে মাপি, দেয়ালটা আসলে কত দূরে।"],
        ask: "1000টা reading নিলে কি আসল সংখ্যাটা পাবই?",
        options: ["হ্যাঁ, 1000 যথেষ্ট", "না, নিশ্চিত নয়"],
        right: 1,
        replies: [
          "না। ফিতা বলে 500 mm। প্রতিটা reading 20 mm বেশি, সবাই একই দিকে, তাই mean-এ কিছুই কাটে না। এমন সরে থাকার নাম offset। সেটা দেখায় শুধু অন্য কিছু, যাকে তুমি বিশ্বাস করো: যেমন একটা ফিতা।",
          "ঠিক। ফিতা বলে 500 mm। প্রতিটা reading 20 mm বেশি, সবাই একই দিকে, তাই mean-এ কিছুই কাটে না। এমন সরে থাকার নাম offset। সেটা দেখায় শুধু অন্য কিছু, যাকে তুমি বিশ্বাস করো: যেমন একটা ফিতা।",
        ],
        after: [
          `<span class="later">Data sheet-এর দুটো শব্দ: <b>precise</b> মানে reading-গুলো কাছাকাছি। <b>Accurate</b> মানে তাদের মাঝখানটা ঠিক জায়গায়। Target-এ সেটা মাঝের কালো বিন্দু।</span>`,
          `<span class="later">এখন তুমি 20টা reading দেখে বলতে পারো: তারা কোথায় জড়ো হয়, একটা কতটা এদিক-ওদিক হয়, তাদের mean কতটা, আর কোনটা শুধু ফিতাই বলতে পারে।</span>`,
        ],
        remember: "Mean কাঁপুনি কমায়, offset কখনো নয়।",
        sources: [
          "Reading-গুলো একটা random generator থেকে, এমন একটা যা সাধারণত যেমন হয় তেমন দেখায়। Sensor-এর spread 10 mm, offset 20 mm, আর bell আকার ধরে নেওয়া।",
          `একটা reading-এ 33 ms, আর temperature বদলালে ± 30 mm পর্যন্ত offset: <a href="${SMALL}">VL53L0X-এর data sheet</a>, ST, table 13 থেকে 15।`,
          `একটা reading-এ N গুণ সময় দিলে standard deviation √N গুণ কমে: <a href="${MANUAL}">ST-র manual UM2039</a>, 6.1।`,
          `Accuracy আর repeatability-র মানে: <a href="${LONG}">VL53L1X-এর data sheet</a>, 7.2। 1σ: <a href="${LIDAR}">Livox Mid-360</a>। 51 ± 3 MPa: <a href="${PLA}">Prusament PLA</a>।`,
        ],
      },
    ],
    practice: [
      {
        name: "চারবার ওজন",
        ask: "একটা রান্নাঘরের scale একই cup চারবার মাপল: 101, 107, 99 আর 93 g। Spread কত?",
        how: "Mean, তা থেকে কত দূরে, square, এদের mean, root।",
        unit: "g",
        replies: {
          right: "ঠিক। Mean 100। দূরে 1, 7, −1, −7, square 1, 49, 1, 49, সব মিলে 100। 100 ÷ 4 = 25, আর √25 = 5 g।",
          square: "25 হলো square-গুলোর mean। এখনো root বাকি।",
          sum: "100 হলো mean, আর এখানে square-গুলোর যোগফলও 100। সেই যোগফলকে 4 দিয়ে ভাগ দাও, তারপর root।",
          plain: "এটা minus বাদ দিয়ে কে কত দূরে, তার mean। কাছাকাছি, কিন্তু spread-এর জন্য আগে square, শেষে root।",
          far: "না, এটা শুধু সবচেয়ে দূরেরগুলো দেখে। Spread-এ চারটাই গোনা হয়।",
          wrong: "না। Mean 100। প্রতিটা তা থেকে কত দূরে? সেগুলোর square, তাদের mean, তারপর root।",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "কয়টা লাগবে",
        ask: "একটা sensor-এর spread 12 mm। তুমি চাও mean কাঁপুক মাত্র 3 mm। কয়টা reading লাগবে?",
        how: "আগে: কত গুণ শান্ত?",
        unit: "টা",
        replies: {
          right: "ঠিক। 12 ÷ 3 = 4 গুণ শান্ত, আর তাতে লাগে 4 × 4 = 16টা reading।",
          root: "না, 4 হলো কত গুণ শান্ত। চারটা reading-এ কাঁপুনি শুধু অর্ধেক হয়, মানে 6 mm।",
          more: "যথেষ্ট তো হবেই, কিন্তু দরকারের চেয়ে বেশি। কত গুণ শান্ত চাও? সেই সংখ্যা গুণ সেই সংখ্যা।",
          wrong: "না, এতে 3 mm হয় না। কত গুণ শান্ত চাও? সেই সংখ্যা গুণ সেই সংখ্যা।",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "দুটো data sheet",
        ask: "একটা robot-এর হাত কখনোই 15 mm-এর বেশি ভুল করতে পারবে না। কোন sensor নেবে?",
        how: "কাটা দাগ দুটো 15 mm-এ। ছোট সংখ্যাটাই কি ভালো?",
        options: ["A: ± 15 mm max.", "B: ± 10 mm (1σ)"],
        right: 0,
        replies: [
          "ঠিক। A কথা দেয় একটাও 15 mm-এর বাইরে যাবে না। B-তে 10 mm মাত্র এক spread, 15 mm হলো দেড়। ছবিতে 100টার 14টা reading বাইরে পড়ে।",
          "না। B-তে 10 mm মাত্র এক spread, 15 mm হলো দেড়। ছবিতে 100টার 14টা reading বাইরে পড়ে। A কথা দেয় একটাও যাবে না।",
        ],
      },
      {
        name: "বিশটা reading",
        ask: "একটা দেয়ালের 20টা reading, mm-এ। খাতায় কী লিখবে?",
        how: "এখানে ± মানে এক spread, সেটা হিসাব করে দেওয়া আছে। দেখো কোথায় জড়ো, আর কোনটা একা।",
        options: ["810 ± 46 mm", "800 ± 6 mm, আর 1010 বাদ দিয়েছি", "ঠিক 800 mm"],
        right: 1,
        replies: [
          "না। 810-এর কাছে প্রায় কোনো reading নেই। একটা পাগলা reading mean-কে টেনেছে, আর spread-কে করেছে প্রায় আট গুণ।",
          "ঠিক। 19টা 800 ঘিরে জড়ো, spread 6। দুই spread মানে 12 mm: একটা reading প্রায় সব সময় তার মধ্যে। তাদের mean কাঁপে মাত্র 6 ÷ √19, প্রায় 1.4 mm। 1010 বাদ, কিন্তু সেটা লেখো আর কারণ খোঁজো। সবগুলো একসাথে সরে আছে কি না, সেটা বলতে পারে শুধু ফিতা।",
          "না। 800 হলো mean, কিন্তু একটা reading সাধারণত 6 mm এদিক-ওদিক হয়। আর একটা offset আছে কি না, সেটা কেউ ফিতা দিয়ে দেখেনি। “ঠিক” বলা যায় না।",
        ],
      },
    ],
    build: [
      {
        name: "যা লাগবে",
        title: "তোমার ভেতরের ঘড়িটা মাপো",
        lines: [
          "এবার sensor তুমি নিজে। সময় না দেখে 5 second-এ একটা stop watch থামাবে, 40 বার। তোমার সময়গুলো একটা স্তূপ হবে, আর তুমি জানবে নিজেকে কতটা বিশ্বাস করা যায়।",
          "সব মিলে প্রায় 15 minute লাগে, তার মধ্যে 5 minute শুধু থামানো।",
          "তোমার সময়গুলো এই page-এই থাকে। কোথাও পাঠানো হয় না, জমাও রাখা হয় না: page আবার load করলেই চলে যায়।",
        ],
      },
      {
        name: "বিশ বার 5 second",
        title: "বিশ বার 5 second",
        lines: ["আগে আন্দাজ করো: তোমার spread কত হবে?"],
        sliders: { guess: "আমার আন্দাজ" },
        after: [
          "এবার বড় বোতামটা চাপো, বা space bar। মনে মনে 5 second গোনো, আবার চাপো। এভাবে 20 বার। মাঝে যখন খুশি একটু থামো।",
          "Page এখনো কোনো সময় দেখায় না। দেখলে তুমি পরেরবার নিজেকে শুধরে নিতে, তখন আর একই জিনিস বারবার মাপা হতো না।",
          "ভুলে আঙুল পরপর দুবার লেগে গেলে দ্বিতীয়বারেরটা গোনা হয় না।",
        ],
        remember: "মাপার আগে আন্দাজটা বলে রাখো। তাহলেই বোঝা যায়, কতটা জানতে।",
      },
      {
        name: "পাঁচটা হাতে",
        title: "প্রথম পাঁচটা হাতে হিসাব করো",
        lines: [
          "ছবিতে তোমার প্রথম পাঁচটা সময়, না থাকলে একটা উদাহরণ। এক second-এর 100 ভাগের হিসাবে, তাই point ছাড়া হিসাব চলে: 523 মানে 5.23 s।",
          "Mean: যোগ করো, 5 দিয়ে ভাগ দাও, পুরো সংখ্যায় আনো। তারপর প্রতিটা থেকে mean বাদ, প্রতিটার square, square-গুলোর mean, আর শেষে root, calculator-এ √। একটু round করলে ক্ষতি নেই।",
        ],
        ask: "এদের spread কত?",
        unit: "×&nbsp;0.01&nbsp;s",
        replies: {
          right: "ঠিক। ছবিতে প্রতিটা ধাপ আছে। 100 দিয়ে ভাগ দিলে সেটা second-এ তোমার spread।",
          square: "এটা square-গুলোর mean। এখনো root বাকি।",
          mean: "এটা mean। এখন প্রতিটা তা থেকে কত দূরে, সেটা লাগবে।",
          wrong: "না, এখনো মেলেনি। এখন ছবিতে mean আর প্রতিটা তা থেকে কত দূরে, দেখা যায়: নিজেরটার সাথে মেলাও।",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "তোমার স্তূপ",
        title: "তোমার 20টা stop",
        lines: ["এবার স্তূপটা খোলে। তোমার আন্দাজের সাথে মেলাও:"],
        sum: [["Mean", "{mean} s"], ["Spread", "{spread} s, আন্দাজ ছিল {guess} s"], ["এক spread-এর ভেতরে", "{kept}টার {in1}টা, 20টার 11 থেকে 16 স্বাভাবিক"], ["দুই spread-এর ভেতরে", "{kept}টার {in2}টা"], ["Offset: mean − 5.00", "{offset} s"], ["Mean-টা কাঁপে", "{spread} ÷ √{kept} = {calm20} s"]],
        after: [
          "শেষ সংখ্যাটা তোমার mean-এর spread। Offset কি এমন দুটোর চেয়ে বড়? এমনি এমনি এত দূরে পড়ে 100টা mean-এর মাত্র 5টার মতো, তাই offset-টা আসল: 5.00-এর ওপরে হলে তুমি ধীরে গোনো, নিচে হলে তাড়াতাড়ি।",
          "গোনা ভুলে গিয়েছিলে? ছবিতে সেই দাগটা চাপো, সে বাদ যাবে। কিন্তু শুধু যেটায় ভুল হয়েছে জানো।",
        ],
        remember: "Mean 5.00-এ নেই? সেটা তোমার offset। আরও stop দিলে শান্ত হয়, কিন্তু ঠিক হয় না।",
      },
      {
        name: "চারটার mean",
        title: "চারটার mean কতটা কম কাঁপে?",
        lines: ["আগে আন্দাজ করো: চারটা stop-এর mean-এর spread, একটা stop-এর spread-এর কত ভাগ?"],
        sliders: { share: "আমার আন্দাজ" },
        after: [
          "আরও 20 বার [watch:থামাও]। তারপর page প্রতি চারটা নিয়ে mean করে: 40টা stop, দশটা mean। তখন খোলো [heaps:দুটো স্তূপ]।",
          `<span class="later">একটা stop-এর spread {spread} s, চারটার mean-এর {calm4} s। মানে {ratio}%, আন্দাজ ছিল {share}%।</span>`,
          `<span class="later">নিয়ম বলে √4 = 2, তাই 50%। দশটা mean খুব কম, তাই 30 থেকে 75% পর্যন্ত সবই স্বাভাবিক। যে stop-এ ভুল হয়েছে, এখানেও তাকে বাদ দেওয়া যায়।</span>`,
        ],
        remember: "নিয়মটা তোমার বেলায়ও চলে: চারটার mean প্রায় অর্ধেক কাঁপে।",
      },
      {
        name: "Offset বাদ",
        title: "এবার offset বাদ দাও",
        lines: [
          "তোমার সব stop-এর mean {mean} s, তাই তোমার offset {offset} s। এটা জানা থাকলে প্রতিবার বাদ দেওয়া যায়। ফিতা দিয়ে মেলানো sensor-এর বেলায়ও তাই করে।",
          "এবার চারটা নতুন stop-এর mean আগে থেকে বলো। Offset বাদ দিলে সেটা 5.00-এর কাছে থাকার কথা। কত কাছে? চারটার mean-এর spread তোমার spread-এর অর্ধেক, {half} s, আর বেশির ভাগ থাকে দুই spread-এর ভেতরে, মানে 2 × {half} s-এর মধ্যে। তাই {low} আর {high} s-এর মাঝে।",
          "[watch:চারবার থামাও], তারপর দেখো [result:ফল]।",
          `<span class="later">চারটার mean − offset = {last} s। আসলটা ছিল 5.00।</span>`,
        ],
        remember: "Mean কাঁপুনি কমায়, আর জানা একটা offset বাদ দেওয়া যায়। দুটো মিলে সংখ্যাটা বিশ্বাস করা যায়।",
        sources: [
          `Second গোনে এমন মানুষের spread 4 থেকে 8 second-এ প্রায় 5 থেকে 7%, মানে 5 second-এ 0.25 থেকে 0.35 s: <a href="${HUMAN}">Wearden, 1991</a>, ছবি 1 থেকে পড়া। তাদের প্রতিবার সময় বলা হতো, তাই তোমারটা বড় হতে পারে।`,
          "30 থেকে 75%, 11 থেকে 16, আর শেষের ফল যে দশবারে প্রায় নয়বার তার পটির ভেতরে পড়ে: এই page-এর নিয়মে হিসাব করা, কেউ মাপেনি। উদাহরণের stop-গুলো random generator থেকে।",
        ],
      },
    ],
  },
  en: {
    title: "Mean and spread",
    names: {
      mm: "mm", mean: "mean", median: "median", readings: "each dot is one reading, mm", means: "each dot is a mean of {n} readings, mm", away: "how far from the mean, {n}", squares: "the square of each, {n}²", side: "their mean as one square", band: "{n} × spread", outside: "outside: {n} of 100",
      count: "{n} readings", blind: "drives blind for {n} m", tape: "tape: 500", offset: "offset 20", precise: "precise, not accurate", accurate: "accurate, not precise", wide: "spread 12", wish: "wanted 3", unsorted: "as they came, mm",
      start: "Press", stop: "Press again", counting: "count 5 seconds", of: "{n} of {all}", full: "All done", anew: "begin anew", example: "an example, not yours", time: "time", from: "from the mean", square: "squared", out: "taken out: {n}", singles: "single stops, s", fours: "means of four, s", goal: "5.00", late: "mean of four − offset",
    },
    kit: { page: ["This page", "a stop watch, time hidden"], paper: ["Paper and a pen", "to work out five numbers"], phone: ["A calculator", "with √, your phone's will do"], quiet: ["A quiet place", "for about 15 minutes"] },
    learn: [
      {
        name: "Nothing moves",
        title: "The robot stands still. Why doesn't the number?",
        lines: [
          "A robot stands still in front of a wall. Its sensor measures with light how far away the wall is, 30 times a second. Nothing moves. Yet it says 524 mm once, and then 521, 523, 539.",
          "Which one is right? Nobody can tell from a single one. So we take 100 readings and put each as a dot on a scale.",
        ],
        ask: "What will the 100 dots look like?",
        options: ["All at one place", "Spread evenly", "Gathered round a place"],
        right: 2,
        replies: [
          "No. Each reading is a little different, so they do not all fall on one place. But they gather: many near 520 mm, fewer the further out. What such a heap tells, and how far a number can be trusted, is what this lesson is about.",
          "No. They gather: many near 520 mm, fewer the further out. What such a heap tells, and how far a number can be trusted, is what this lesson is about.",
          "Right. Many near 520 mm, fewer the further out. What such a heap tells, and how far a number can be trusted, is what this lesson is about.",
        ],
        remember: "One reading tells little. Many together show where they gather.",
      },
      {
        name: "The heap",
        title: "How does one read the heap?",
        lines: [
          "Each dot is one reading, at its place on the scale. A column is 5 mm wide: all from 518 to 522 stand on 520.",
          "[one:One reading]: it may be from the middle or from the edge. [ten:Ten]: enough for a first guess. [hundred:A hundred]: now there is a shape. The highest column is at 520, with 21 dots.",
          "Programs draw [bars:bars] instead of dots, as high as the dots. This picture is called a <b>histogram</b>.",
          "Why do the readings differ? The sensor sends out light and counts what comes back. Each time it is a little more or less, and the electronics inside tremble a little too.",
        ],
        remember: "The heap shows what one reading hides: where the readings gather, and how widely.",
      },
      {
        name: "Mean",
        title: "Where is the middle of the heap?",
        lines: [
          "Put five readings on a beam, as equal weights. Where must one hold it so that it stays level?",
          "Right at the <b>mean</b>. You know it as the average: add them all up, divide by how many there are. Move the fifth one:",
        ],
        sliders: { fifth: "Fifth reading" },
        sum: [["505 + 525 + 515 + 520 + {fifth}", "= {sum}"], ["{sum} ÷ 5", "= {middle} mm"]],
        after: ["Add up how far the dots on the left are from the mean: {left} mm. Those on the right make just as much: {rest} mm. That is why the beam stays level."],
        remember: "The mean is the place where the heap balances.",
      },
      {
        name: "One wild reading",
        title: "What if one of ten is quite wrong?",
        lines: [
          "Nine readings lie between 505 and 535. During the tenth somebody opens the door in the wall for a moment. The light goes through it, and the sensor says 1520 mm.",
          "There is another kind of middle: sort the readings from small to large and take the one in the middle. This is the <b>median</b>. With ten it is halfway between the fifth and the sixth.",
        ],
        sliders: { wild: "Tenth reading" },
        ask: "Which one does the wild reading pull away?",
        options: ["The mean", "The median", "Both"],
        right: 0,
        replies: [
          "Right. The mean goes from 520 to 620, where there is not a single reading. The median stays at 520: it only asks how many lie on each side, not how far away. Move the wild one yourself with the slider.",
          "No, the other one. The median stays at 520: it only asks how many lie on each side, not how far away. The mean goes to 620, where there is not a single reading. Move the wild one yourself with the slider.",
          "No, only one of them. The mean goes to 620, where there is not a single reading. The median stays at 520: it only asks how many lie on each side, not how far away. Move the wild one yourself with the slider.",
        ],
        remember: "A wild reading pulls the mean away, but hardly the median. So take the median, or leave the wild one out, say so, and look for its cause.",
        aside: ["Is the median p50?", "Yes. If half of the requests take less than 80 ms, that is p50. For p99 one sorts them too, but looks almost at the end.", "A wild reading may be the most important one: this one told of an open door."],
      },
      {
        name: "Spread, by hand",
        title: "How wide is the heap?",
        lines: ["How far from the mean do the readings lie: some 15, some 5, one 0. We want one number for that, in four steps:"],
        sum: [["1. [sticks:How far from the mean?]", "−15, +15, +5, −5, 0"], ["2. [squares:The square of each]", "225, 225, 25, 25, 0"], ["3. [side:Their mean]", "500 ÷ 5 = 100"], ["4. [root:The root of it]", "√100 = 10 mm"]],
        after: [
          "Why squares? Added up as they are, left and right cancel to 0. Squares have no minus: −15 × −15 = 225.",
          "Step 3 draws that mean, 100, as a square. Step 4 asks for its side, in mm again: 10, for 10 × 10 = 100. This side is the <b>root</b> of 100, and here it is the <b>spread</b>. In code: <b>standard deviation</b>.",
        ],
        remember: "The spread says how far from the mean the readings usually lie. Here 10 mm.",
        aside: ["Why not leave out the minus and take the mean of that?", "One can: (15 + 15 + 5 + 5 + 0) ÷ 5 = 8 mm. But people have agreed on the squares, because with them a simple rule holds that comes three screens on. So data sheets mean the 10, not the 8.", "Some programs divide by 4 instead of 5, because the mean was made of the same few readings. <code>numpy.std</code> divides by 5, Python's <code>statistics.stdev</code> by 4. With 20 readings or more it hardly matters: they differ by less than 3%."],
      },
      {
        name: "One spread, two spreads",
        title: "How many lie within one spread, how many within two?",
        lines: ["The 100 readings again: mean 520, spread 10. Widen the band from the mean to both sides:"],
        sliders: { times: "Band" },
        formula: "{inside} of 100 are in the band",
        after: [
          "Within one spread lie about two of three, within two about 95 of 100. So it is with every heap [bell:of this shape]: one top, both sides alike. The line above it is called a <b>bell</b>.",
          "[loose:Another sensor's heap] has two tops. It is no bell, and the rule does not hold. Two tops say that two things are mixed: its screw is loose, so it leans now one way, now the other.",
        ],
        remember: "Within one spread about two of three. Within two about 95 of 100.",
      },
      {
        name: "What ± means",
        title: "What does “± 10 mm” mean on a data sheet?",
        lines: [
          "A maker describes a part in its data sheet. There ±, “plus or minus”, can mean three things. Press all three:",
          "[single:One spread], written 1σ (say “sigma”): about every third falls outside.",
          "[double:Two spreads], 2σ: about 5 of 100 fall outside.",
          "[limit:A limit], “max.”: none falls outside, that is what the maker promises.",
          `For example a lidar, a sensor that measures all round with light, says “2 cm (1σ)”. A <a href="${SAFETY}?en#learn-3">plastic for printing</a> says 51 ± 3 of its strength, but not which ±. Then ask. Until you know, take it for one spread, for then the most fall outside.`,
        ],
        remember: "When you see ±, ask: one spread, two, or a limit?",
      },
      {
        name: "A mean of four",
        title: "Four readings, one mean: how much calmer?",
        lines: ["Take four readings and write down only their mean. Do that 100 times, and these 100 means make a heap. Above in the picture are single readings, with a spread of 10 mm. The smaller the spread, the calmer."],
        ask: "How large is the spread of the means?",
        options: ["The same: 10 mm", "Half: 5 mm", "A quarter: 2.5 mm"],
        right: 1,
        replies: [
          "No, half. Of the four some are too large and some too small, and in the mean they partly cancel.",
          "Right. Of the four some are too large and some too small, and in the mean they partly cancel. Only partly: four times the readings, half the spread.",
          "No, only half. Of the four some are too large and some too small, and in the mean they cancel, but not fully: often three of them lie on the same side.",
        ],
        after: [
          `<span class="later">Now take more for each mean: [n1:1] [n4:4] [n16:16] [n100:100]</span>`,
          `<span class="later">The spread of this heap is {own} mm. The rule: <b>spread ÷&nbsp;√n</b>, with n readings in each mean. Here √{size}&nbsp;=&nbsp;{root}, for {root}&nbsp;×&nbsp;{root}&nbsp;=&nbsp;{size}. So 10&nbsp;÷&nbsp;{root}&nbsp;=&nbsp;{calm} mm.</span>`,
        ],
        remember: "Four times the readings: half the trembling. 100 times: a tenth.",
        aside: [`<span class="later">Why exactly half?</span>`, "Work it out with a coin. Say each reading is either 10 mm too large or 10 mm too small. For four of them there are 2 × 2 × 2 × 2 = 16 ways.", "In 2 of the 16 all four lie on one side: the mean is 10 off. In 8 it is three against one: 5 off. In 6 it is two against two: 0 off.", "Now the spread, as before. The squares are 2 times 100, 8 times 25 and 6 times 0, together 400. Their mean is 400 ÷ 16 = 25, and √25 = 5: half of 10."],
      },
      {
        name: "How many are enough",
        title: "How many readings are enough?",
        lines: ["Four readings were twice as calm, 16 were four times. So take how many times calmer you want it, times itself. How much trembling do you accept? [w5:5 mm] [w2:2.5 mm] [w1:1 mm]"],
        formula: "n = (spread ÷ wanted)²",
        sum: [["10 ÷ {wanted}", "= {times} times calmer"], ["{times} × {times}", "= {count} readings"], ["{count} × 0.033 s", "= {seconds} s"], ["{seconds} s × 0.5 m/s", "= {way} m"]],
        after: ["At 30 a second each reading takes 0.033 s. If the robot drives at 0.5 m/s meanwhile, it drives blind: with 100 readings for 1.65 of the 2 m to the wall."],
        remember: "Half the trembling costs four times the time. Take as many as you need, not as many as you can.",
        aside: ["Must one wait anew each time?", `No. Drop the oldest reading and take in the newest, and the mean runs along. A <a href="${FILTER}?en">filter</a> is nearly that: a mean that runs along, in which new readings count more.`, "But when the robot drives, old readings are no longer true. So such a mean comes a little late."],
      },
      {
        name: "Calm, but right?",
        title: "Is what is calm also right?",
        lines: ["The mean of 100 readings is 520 mm, and it trembles by only 10 ÷ √100 = 1 mm. Now we take a tape measure and look how far away the wall really is."],
        ask: "With 1000 readings, do we surely get the true number?",
        options: ["Yes, 1000 are enough", "No, not surely"],
        right: 1,
        replies: [
          "No. The tape says 500 mm. Every reading is 20 mm too large, all to the same side, so in the mean nothing cancels. Such a shift is called an offset. Only something else that you trust can show it, such as a tape.",
          "Right. The tape says 500 mm. Every reading is 20 mm too large, all to the same side, so in the mean nothing cancels. Such a shift is called an offset. Only something else that you trust can show it, such as a tape.",
        ],
        after: [
          `<span class="later">Two words of data sheets: <b>precise</b> means that the readings lie close together. <b>Accurate</b> means that their middle is in the right place. On the targets that is the black point.</span>`,
          `<span class="later">Now you can look at 20 readings and say where they gather, how far off a single one usually is, how far their mean is, and what only a tape can tell.</span>`,
        ],
        remember: "A mean takes away the trembling, never an offset.",
        sources: [
          "The readings come from a random generator, one that looks as such heaps usually do. The sensor's spread of 10 mm, its offset of 20 mm and the shape of a bell are assumed.",
          `33 ms for a reading, and an offset of up to ± 30 mm when the temperature changes: <a href="${SMALL}">data sheet of the VL53L0X</a>, ST, tables 13 to 15.`,
          `N times the time for a reading makes its standard deviation √N times smaller: <a href="${MANUAL}">ST's manual UM2039</a>, 6.1.`,
          `What accuracy and repeatability mean: <a href="${LONG}">data sheet of the VL53L1X</a>, 7.2. 1σ: <a href="${LIDAR}">Livox Mid-360</a>. 51 ± 3 MPa: <a href="${PLA}">Prusament PLA</a>.`,
        ],
      },
    ],
    practice: [
      {
        name: "Weighed four times",
        ask: "A kitchen scale weighs the same cup four times: 101, 107, 99 and 93 g. How large is the spread?",
        how: "The mean, how far from it, squares, their mean, the root.",
        unit: "g",
        replies: {
          right: "Right. The mean is 100. Away from it 1, 7, −1, −7, squares 1, 49, 1, 49, together 100. 100 ÷ 4 = 25, and √25 = 5 g.",
          square: "25 is the mean of the squares. The root is still to be taken.",
          sum: "100 is the mean, and here the squares add up to 100 too. Divide that sum by 4, then take the root.",
          plain: "This is the mean of how far they lie away, without the minus. It is near, but for the spread take squares first and the root at the end.",
          far: "No, this looks only at those that lie furthest out. In the spread all four count.",
          wrong: "No. The mean is 100. How far from it is each one? Take the squares of that, their mean, then the root.",
          empty: "Write a number.",
        },
      },
      {
        name: "How many it takes",
        ask: "A sensor has a spread of 12 mm. You want a mean that trembles by only 3 mm. How many readings does it take?",
        how: "First: how many times calmer?",
        unit: "readings",
        replies: {
          right: "Right. 12 ÷ 3 = 4 times calmer, and that takes 4 × 4 = 16 readings.",
          root: "No, 4 is how many times calmer. Four readings only halve the trembling, to 6 mm.",
          more: "That is surely enough, but more than it takes. How many times calmer do you want it? That number times itself.",
          wrong: "No, that does not get you to 3 mm. How many times calmer do you want it? That number times itself.",
          empty: "Write a number.",
        },
      },
      {
        name: "Two data sheets",
        ask: "A robot's arm must never be wrong by more than 15 mm. Which sensor do you take?",
        how: "The dashed lines are at 15 mm. Is the smaller number the better one?",
        options: ["A: ± 15 mm max.", "B: ± 10 mm (1σ)"],
        right: 0,
        replies: [
          "Right. A promises that none goes beyond 15 mm. With B 10 mm is only one spread, and 15 mm is one and a half. In the picture 14 of 100 readings fall outside.",
          "No. With B 10 mm is only one spread, and 15 mm is one and a half. In the picture 14 of 100 readings fall outside. A promises that none does.",
        ],
      },
      {
        name: "Twenty readings",
        ask: "Twenty readings of a wall, in mm. What do you write down?",
        how: "The ± here is one spread, and it is worked out for you. Look where they gather, and which one is alone.",
        options: ["810 ± 46 mm", "800 ± 6 mm, and I left out 1010", "Exactly 800 mm"],
        right: 1,
        replies: [
          "No. There is hardly a reading near 810. One wild reading has pulled the mean, and has made the spread almost eight times as large.",
          "Right. 19 of them gather round 800, with a spread of 6. Two spreads are 12 mm: so close a single one nearly always is. Their mean trembles by only 6 ÷ √19, about 1.4 mm. You leave out 1010, but you write that down and look for the cause. Whether all of them are shifted together, only a tape can tell.",
          "No. 800 is the mean, but a single reading is usually 6 mm off. And nobody has checked with a tape whether there is an offset. One cannot say “exactly”.",
        ],
      },
    ],
    build: [
      {
        name: "What you need",
        title: "Measure the clock inside you",
        lines: [
          "Now you are the sensor. You stop a watch after 5 seconds without seeing the time, 40 times. Your times make a heap, and you find out how far you can trust yourself.",
          "It takes about 15 minutes in all, and only 5 of them are for the stops.",
          "Your times stay in this page. They are sent nowhere and kept nowhere: when you load the page again, they are gone.",
        ],
      },
      {
        name: "Twenty times 5 seconds",
        title: "Twenty times 5 seconds",
        lines: ["Foretell first: how large will your spread be?"],
        sliders: { guess: "My guess" },
        after: [
          "Now press the large button, or the space bar. Count 5 seconds in your head, and press again. Do that 20 times. Rest in between whenever you like.",
          "The page does not show any time yet. If you saw it, you would correct yourself the next time, and that would no longer be measuring the same thing again and again.",
          "Does your finger touch twice in a row by mistake? The second touch is not counted.",
        ],
        remember: "Say your guess before you measure. Only then do you see how much you knew.",
      },
      {
        name: "Five by hand",
        title: "Work out the first five by hand",
        lines: [
          "The picture shows your first five times, or an example if you have none. They are hundredths of a second, so that you can do without a decimal point: 523 is 5.23 s.",
          "The mean: add them up, divide by 5, round to a whole number. Then take the mean away from each, square each, take the mean of the squares, and at the end the root, √ on the calculator. A little rounding does no harm.",
        ],
        ask: "How large is their spread?",
        unit: "×&nbsp;0.01&nbsp;s",
        replies: {
          right: "Right. The picture shows each step. Divided by 100 it is your spread in seconds.",
          square: "This is the mean of the squares. The root is still to be taken.",
          mean: "This is the mean. Now you need how far each one is from it.",
          wrong: "No, not yet. The picture now shows the mean, and how far each one is from it: compare them with yours.",
          empty: "Write a number.",
        },
      },
      {
        name: "Your heap",
        title: "Your 20 stops",
        lines: ["Now the heap opens. Compare it with your guess:"],
        sum: [["Mean", "{mean} s"], ["Spread", "{spread} s, your guess was {guess} s"], ["Within one spread", "{in1} of {kept}, 11 to 16 of 20 are usual"], ["Within two spreads", "{in2} of {kept}"], ["Offset: mean − 5.00", "{offset} s"], ["The mean trembles by", "{spread} ÷ √{kept} = {calm20} s"]],
        after: [
          "The last number is the spread of your mean. Is your offset more than two of these? By chance only about 5 of 100 lie so far out, so it is real: above 5.00 you count too slowly, below too fast.",
          "Did you once forget to count? Press that dot to take it out. But only if you know that it went wrong.",
        ],
        remember: "Is your mean not at 5.00? That is your offset. More stops make it calmer, not right.",
      },
      {
        name: "Means of four",
        title: "How much less does a mean of four tremble?",
        lines: ["Foretell first: how large is the spread of means of four stops, compared with that of single stops?"],
        sliders: { share: "My guess" },
        after: [
          "[watch:Stop] another 20 times. Then the page takes the mean of every four: 40 stops, ten means. Now open [heaps:the two heaps].",
          `<span class="later">Single stops have a spread of {spread} s, means of four {calm4} s. That is {ratio}%, and your guess was {share}%.</span>`,
          `<span class="later">The rule says √4 = 2, so 50%. Ten means are very few, so all from 30 to 75% is quite usual. A stop that went wrong can be taken out here too.</span>`,
        ],
        remember: "The rule holds for you too: a mean of four trembles about half as much.",
      },
      {
        name: "Without the offset",
        title: "Now take off your offset",
        lines: [
          "The mean of all your stops is {mean} s, so your offset is {offset} s. Once it is known, it can be taken off each time. One does the same with a sensor that was checked with a tape.",
          "Now foretell the mean of four new stops. With the offset taken off it should lie near 5.00. How near? A mean of four has half your spread, {half} s, and most lie within two spreads, so within 2 × {half} s. That is between {low} and {high} s.",
          "[watch:Stop four times], then look at [result:the result].",
          `<span class="later">Mean of four − offset = {last} s. The goal was 5.00.</span>`,
        ],
        remember: "A mean calms the trembling, and an offset that is known can be taken off. With both, the number can be trusted.",
        sources: [
          `People who count seconds have a spread of about 5 to 7% at 4 to 8 seconds, so 0.25 to 0.35 s at 5 seconds: <a href="${HUMAN}">Wearden, 1991</a>, read off figure 1. They were told their time after each try, so yours may be larger.`,
          "30 to 75%, 11 to 16, and that the last result lies in its band about nine times out of ten: computed by the rules of this page, not measured by anybody. The stops of the example come from a random generator.",
        ],
      },
    ],
  },
};
