// Every word of this lesson, in both languages. The two say the same: whoever changes one changes the other.
//
//   [own:On a shaft of its own]  a word that can be pressed: it changes the picture
//   {outer}                      a number that the picture gives back
//
// `right` names the reply that is right. `aside` is folded: a question that some will ask, and its answer.

const FREE = "../free-body-diagram/";
const FRICTION = "../friction/";
const TIRED = "../stress-concentration-fatigue/";
const POLOLU = "https://www.pololu.com/product/5117/faqs";
const NMB = "https://product.minebeamitsumi.com/en/resource/pdf/bearing/NMB_BRG_ProductCatalog_E_Oct2019.pdf";
const KOYO = "https://koyo.jtekt.co.jp/en/support/bearing-knowledge/8-4000.html";
const NAMES = "https://koyo.jtekt.co.jp/en/support/bearing-knowledge/6-3000.html";
const IGUS = "https://www.igus.eu/info/plain-bearings-iglidur-g-material-data";
const PLA = "https://3dp.seas.harvard.edu/files/2023/01/PLAMDS.pdf";
const NSK = "https://www.nsk.com/tools-resources/abc-bearings/mounting/";
const SLIDES = "https://www.reliableplant.com/Read/27189/locating-non-locating-bearings";
const WIKI = "https://robotics-wiki.jewelnath.dev/wiki/components/mechanical/bearing-belt-gearbox.html";

export const WORDS = {
  bn: {
    title: "Shaft আর bearing",
    names: {
      motor: "motor", gearbox: "gearbox", floor: "মেঝে", weight: "weight", askew: "shaft এখানে বাঁকা হয়ে চাপ দেয়", coupling: "coupling", frame: "frame", bearings: "দুটো bearing", bushing: "bushing", ball: "ball bearing", holds: "কত জোরে আটকায়", presses: "load: {n} N",
      outer: "বাইরের", inner: "ভেতরের", ten: "নড়া আঁকা 10 গুণ বড় করে", sixty: "বাড়া আঁকা 60 গুণ বড় করে", squeezed: "বল চাপা পড়ে", slides: "এটা সরতে পারে", kept: "এটা ধরা", tips: "কাত হয়ে যায়",
      across: "আড়াআড়ি: radial", along: "বরাবর: axial", over: "কাত করতে চায়", pulled: "টান", pressed: "চাপ", turns: "কত পাক", stress: "ফোঁটায় stress, MPa (0-র নিচে: চাপ)", bent: "বেশি বাঁকা করে আঁকা",
      hole: "গর্ত", outside: "বাইরে", wide: "চওড়া", good: "আস্ত", dents: "বলের দাগ বসে", seat: "seat", shoulder: "shoulder", which: "10 mm shaft-এর জন্য কোনটা?", cm: "{n} cm",
    },
    kit: {
      scale: ["রান্নাঘরের scale", "আর উপুড় করা একটা mug"],
      rule: ["30 cm-এর শক্ত ruler", "pencil আর tape"],
      thing: ["50 থেকে 150 g-র কিছু", "সাবান, বা tape-এ জড়ানো coin"],
      box: ["পাতলা card-এর box, 4 × 12 cm", "আর 22 cm বা লম্বা কাঠি"],
      eraser: ["একটা eraser", "card ফুটো করার সময় পেছনে"],
      bearing: ["থাকলে একটা 608 bearing", "skateboard থেকে"],
    },
    learn: [
      {
        name: "Motor-এর shaft-এ চাকা",
        title: "কোনটা আগে নষ্ট হয়?",
        lines: [
          "40 N-এর একটা robot, মানে প্রায় 4 kg, দাঁড়ায় দুটো চাকায়। মেঝে প্রতিটাকে 20 N দিয়ে ওপরে ঠেলে। প্রতিটা চাকা সরাসরি বসে একটা <b>shaft</b>-এ, যে গোল rod তাকে ঘোরায়। সেটা বেরোয় <b>gear motor</b> থেকে, মানে gear-ভরা একটা box-ওয়ালা motor। Box-টার নাম gearbox।",
        ],
        ask: "অনেক দিন চললে কোনটা আগে নষ্ট হয়?",
        options: ["চাকার rubber", "Gearbox, যেখান দিয়ে shaft বেরোয়", "Motor, বেশি গরম হয়ে"],
        right: 1,
        replies: [
          "না, rubber তো এর জন্যই বানানো। কিন্তু ওই 20 N চাকা থেকে সরু shaft-এ যায়, আর shaft যেখানে gearbox থেকে বেরোয় সেখানে বাঁকা হয়ে চাপ দেয়। ওটা এর জন্য বানানো নয়।",
          "ঠিক। ওই 20 N চাকা থেকে সরু shaft-এ যায়, আর shaft যেখানে gearbox থেকে বেরোয় সেখানে বাঁকা হয়ে চাপ দেয়। ওটা ঘোরানোর জন্য বানানো, robot বয়ে বেড়ানোর জন্য নয়।",
          "না। Weight চাকাকে ওপরে ঠেলে, ঘোরায় না, তাই motor সেটা প্রায় টেরই পায় না। টের পায় gearbox, যেখান দিয়ে shaft বেরোয়: সেখানে shaft বাঁকা হয়ে চাপ দেয়।",
        ],
        remember: "ছোট gear motor ঘোরাতে পারে, robot বইতে পারে না।",
      },
      {
        name: "নিজের shaft",
        title: "চাকাকে তার নিজের shaft দাও",
        lines: [
          "[motor:Motor-এর shaft-এ]: 20 N-এর পুরোটাই যায় gearbox-এ। দাগটা ওই load-এর পথ।",
          "[own:নিজের shaft-এ]: shaft-টা ধরে রাখে দুটো <b>bearing</b>। Bearing-এ shaft ঘুরতে পারে, কিন্তু পাশে সরতে পারে না। ওগুলো বসে robot-এর frame-এ, তাই load এখন যায় frame-এ। Motor শুধু ঘোরায়, নরম একটা <b>coupling</b> দিয়ে। ওটা ঘোরা পার করে দেয়, কিন্তু পাশের দিকে ছাড় দেয়।",
        ],
        after: [
          "সব robot-এর কি এটা লাগে? 1 kg-এর robot-এ প্রতি চাকায় 5 N। এমন ছোট gear motor-এর এক maker বলেন, তার shaft-এ আড়াআড়ি “সম্ভবত” 2.5 থেকে 5 N চলে। তাই ছোট robot-এ চাকা motor-এ বসানো ভুল নয়: একদম সীমায়, তবু চলে। এর চেয়ে ভারী হলে চাকাকে নিজের shaft দাও।",
        ],
        remember: "Load বয় bearing, motor শুধু ঘোরায়।",
      },
      {
        name: "ঘষা নয়, গড়ানো",
        title: "এত সহজে ঘোরে কেন?",
        lines: [
          `সবচেয়ে সহজ bearing হলো [bushing:bushing]: shaft-কে ঘিরে একটা মসৃণ নল। তার ভেতরে shaft ঘষে চলে, আর <a href="${FRICTION}?bn">friction</a> তাকে আটকায়। [ball:Ball bearing]-এ দুটো ring, মাঝে বল। এবার load বদলাও, আর দেখো কত জোরে আটকায়:`,
        ],
        sliders: { load: "Shaft-এ load" },
        formula: "{load} N × µ {mu} = {rubs} N",
        after: [
          "বল গড়ায়, চাকার মতো। যেখানে ছোঁয়, সেখানে এক মুহূর্ত স্থির থাকে, তারপর উঠে যায়। কিছু ঘষে ছিঁড়তে হয় না। তাই এখানে µ 0.0015, আর plastic-এর শুকনো bushing-এ 0.1।",
          "Bushing সস্তা, ছোট, ধুলোও সয়। যেখানে আস্তে ঘোরে আর load কম, যেমন gripper-এর আঙুলে, সেখানে ওটাই যথেষ্ট।",
        ],
        remember: "গড়ালে আটকায় ঘষার চেয়ে প্রায় 70 গুণ কম।",
      },
      {
        name: "একটা না দুটো",
        title: "একটা bearing-এ হবে না?",
        lines: [
          "Bearing যে গর্তে বসে, তা হলো তার <b>seat</b>। Print করলে প্রায়ই একটু ফাঁক থাকে, এখানে 0.1 mm। হাতটা 100 mm লম্বা।",
          "[one:একটা bearing] থাকলে shaft কাত হয়ে যায়। [two:দুটো] থাকলে শুধু ওই ফাঁকটুকু। ওদের দূরে সরাও:",
        ],
        sliders: { spread: "দুটোর distance" },
        formula: "ডগা নড়ে {swing} mm",
        after: ["Bearing দুটো যত কাছে, একই ফাঁকে shaft তত বেশি বাঁকা হয়ে বসতে পারে। লম্বা হাত সেটা বড় করে।", "নিয়মটা: নড়া = ফাঁক × (1 + 2 × হাত ÷ distance)। 10 mm-এ 0.1 × (1 + 2 × 100 ÷ 10) = 2.1 mm।"],
        remember: "দূরে বসানো দুটো bearing shaft-কে সোজা রাখে।",
        aside: ["1 আর 2 কোথা থেকে?", "Shaft বাইরের seat-এই 0.1 mm নড়ে, সেটা 1। আবার এক seat-এ ওপরে আর অন্যটায় নিচে লেগে সে বাঁকা হয়: 10 mm-এ 0.1 mm। হাত 10 গুণ লম্বা, তাই ডগায় 1 mm। সেটা একবার ওপরে, একবার নিচে, তাই 2।"],
      },
      {
        name: "কে কত বয়",
        title: "কোন bearing কত জোরে ঠেলে?",
        lines: [
          "আবার চাকাটা। মেঝে তাকে 20 N দিয়ে ওপরে ঠেলে। বাইরের bearing থেকে চাকা 20 mm দূরে, আর দুই bearing-এর মাঝে মাত্র 10 mm। দুটোই frame-এ বসানো।",
        ],
        ask: "Bearing দুটো shaft-কে কত জোরে ঠেলে?",
        options: ["10 N করে, 20 ভাগ হয়ে যায়", "বাইরেরটা 20 N, ভেতরেরটা কিছু না", "বাইরেরটা 60 N, ভেতরেরটা 40 N"],
        right: 2,
        replies: [
          "না। ভাগ হতো চাকাটা দুই bearing-এর মাঝখানে থাকলে। কিন্তু চাকা বাইরে, তাই সে shaft-কে কাত করতে চায়। ঠেকাতে বাইরেরটা 60 N নিচে ঠেলে, ভেতরেরটা 40 N ওপরে। কেন, সেটা এর পরের screen-এ।",
          "না। তাহলে force মিলে 0 হয়, কিন্তু চাকা shaft-কে কাত করে ফেলত। ঠেকাতে বাইরেরটা 60 N নিচে ঠেলে, ভেতরেরটা 40 N ওপরে। কেন, সেটা এর পরের screen-এ।",
          "ঠিক, মেঝের 20 N-এর চেয়ে অনেক বেশি! বাইরেরটা shaft-কে নিচে ঠেলে, ভেতরেরটা ওপরে। কেন, সেটা এর পরের screen-এ।",
        ],
        remember: "কাছাকাছি দুটো bearing চাকার load-এর চেয়ে অনেক বেশি বয়।",
      },
      {
        name: "একটা lever",
        title: "Shaft-টা কেটে আলাদা করো",
        lines: [
          `Shaft-কে ঠেলে তিনটা জিনিস: মেঝে ওপরে, বাইরের bearing নিচে, ভেতরেরটা ওপরে। Shaft কাত হয় না, তাই torque মিলে 0। কব্জা ধরো ভেতরের bearing, হলুদ ফোঁটা, <a href="${FREE}?bn#learn-10">আগের মতোই</a>। এবার ওই bearing-টা দূরে সরাও:`,
        ],
        sliders: { apart: "দুটোর distance" },
        sum: [["চাকা", "কব্জা থেকে {apart} + 20 = {far} mm"], ["Torque", "20 N × {far} mm = বাইরের × {apart} mm"], ["বাইরের", "20 × {far} ÷ {apart} = {outer} N, নিচে"], ["ওপর = নিচ", "20 + ভেতরের = {outer}, তাই {inner} N, ওপরে"]],
        after: ["কব্জা থেকে মেঝের ঠেলা দূরে, বাইরের bearing কাছে। তাই bearing-কে বেশি জোরে ঠেলতে হয়।"],
        remember: "দূরে বসালে shaft কম নড়ে, আর bearing কম বয়।",
        aside: ["চাকা দুই bearing-এর মাঝে থাকলে?", "তাহলে সবচেয়ে ভালো। ঠিক মাঝখানে থাকলে মেঝের 20 N সমান ভাগ হয়, দুটোই 10 N করে নিচে ঠেলে। তাই সাইকেলের চাকা দুই পাশ থেকে ধরা থাকে।"],
      },
      {
        name: "কোন দিক থেকে",
        title: "Load কোন দিক থেকে আসে?",
        lines: [
          "[wheel:চাকায়] load আসে shaft-এর আড়াআড়ি, পাশ থেকে। একে বলে <b>radial</b>।",
          "[table:ঘুরন্ত table-এ] যা রাখো, তা shaft বরাবর চাপ দেয়। একে বলে <b>axial</b>।",
          "[crane:Table-এ একটা হাত] থাকলে তার load shaft-কে কাত করতে চায়। ছোট একটা bearing সেটা আটকাতে পারে না। লাগে দুটো, একটা থেকে আরেকটা দূরে, নয়তো এত বড় একটা, যার বলগুলোই দূরে দূরে।",
          "সাধারণ ball bearing বানানো radial load-এর জন্য। একটু axial-ও সে নেয়, দুই দিক থেকেই, যেমন চাকা বাঁক নিলে। শুধু axial-এর জন্য আছে thrust bearing: দুটো চ্যাপ্টা ring, মাঝে বল।",
        ],
        remember: "Radial মানে shaft-এর আড়াআড়ি, axial মানে shaft বরাবর।",
      },
      {
        name: "একটা ধরা, একটা খোলা",
        title: "দুটোই শক্ত করে ধরলে কী হয়?",
        lines: [
          "PLA-তে print করা একটা frame, দুই bearing-এর মাঝে 80 mm। পাশের motor-এ সে গরম হয়, আর PLA steel-এর shaft-এর চেয়ে বেশি বাড়ে। [both:দুটোই ধরা], অথবা [free:একটা খোলা]। গরম করো:",
        ],
        sliders: { warmer: "আগের চেয়ে গরম" },
        formula: "frame বাড়ে {gap} mm বেশি",
        after: [
          "ধরা মানে seat-এ দুই পাশে একটা করে ধাপ, ring সরতে পারে না। দুটোই ধরা থাকলে বাইরের ring যায় frame-এর সাথে, ভেতরেরটা থাকে shaft-এ। মাঝের বল চাপা পড়ে, আর shaft শক্ত ঘোরে।",
          "একটা খোলা, মানে তার seat মসৃণ, ধাপ নেই: সে সরে যায়, অন্যটা একাই shaft-কে জায়গায় রাখে।",
        ],
        remember: "একটা bearing ধরে রাখো, অন্যটাকে সরতে দাও।",
        aside: ["0.07 mm কীভাবে এলো?", "প্রতি °C-তে PLA বাড়ে তার দৈর্ঘ্যের 10 লাখ ভাগের 41 ভাগ, bearing-এর steel 12.5 ভাগ। 30 °C বেশি গরমে 80 × 30 × (41 − 12.5) ÷ 1,000,000 = 0.07 mm। চুলের মতো পাতলা, কিন্তু শক্ত bearing-এর জন্য অনেক।"],
      },
      {
        name: "প্রতি পাকে একবার",
        title: "ঘুরন্ত shaft ক্লান্ত হয় কেন?",
        lines: ["মেঝে চাকাকে সব সময় একই জোরে ওপরে ঠেলে, তাই shaft একটু ওপরে বাঁকা। ফোঁটাটা দেখো। নিচে এলে সেখানে টান। আধ পাক পরে ওপরে, তখন চাপ। তাই প্রতি পাক একটা পুরো cycle:"],
        sliders: { thick: "Shaft কত মোটা" },
        formula: "একবার টান, একবার চাপ: {mpa} MPa",
        after: [
          `Minute-এ 100 পাক ঘুরলে 10 লাখ cycle হয় মাত্র 167 ঘণ্টায়। Steel একবারে যা ধরে, তার অর্ধেকের নিচে, এখানে 200 MPa (কাটা দাগ), সে <a href="${TIRED}?bn#learn-9">যত cycle হোক সয়</a>।`,
          `কিন্তু shaft যেখানে হঠাৎ সরু হয়, ধারালো কোনায় stress দ্বিগুণও হতে পারে: 2 × 151 = 302 MPa, 200-র বেশি। <a href="${TIRED}?bn#practice-3">ভাঙা shaft-টা</a> এভাবেই ভেঙেছিল। বাঁচায় আরো মোটা shaft, আর একটা <a href="${TIRED}?bn#learn-3">গোল কোনা</a>।`,
        ],
        remember: "প্রতি পাকে shaft একবার এদিক-ওদিক বাঁকে।",
        aside: ["151 MPa কীভাবে এলো?", "বাইরের bearing-এর কাছে torque 20 N × 20 mm। গোল shaft-এর জন্য stress = 32 × torque ÷ (π × মোটা³): 32 × 20 × 20 ÷ (3.14 × 3 × 3 × 3) = 151 MPa। মোটা তিনবার গোনা হয়, তাই দ্বিগুণ মোটা হলে stress আট ভাগের এক ভাগ।"],
      },
      {
        name: "Bearing-এর নাম",
        title: "নামেই লেখা আছে গর্তটা কত",
        lines: [
          "প্রতিটা bearing-এ একটা number লেখা থাকে। তার শেষটা বলে গর্ত কত বড়।",
          "[n608:608]: তিন digit, তাই শেষেরটা, 8 mm। [n623:623]: 3 mm। [n6800:6800]: চার digit, তাই শেষের দুটো, আর 00 মানে 10 mm। 01 হলো 12, 02 হলো 15, 03 হলো 17। 04 থেকে 5 দিয়ে গুণ: 04 মানে 20 mm।",
          "সামনের digit-গুলো বলে ring আর বল কত মোটা। সেটা data sheet দেখে নাও: 6800-র গর্ত 608-এর চেয়ে বড়, অথচ বাইরে সে ছোট।",
          "পেছনের অক্ষর হলো ঢাকনা, দুই পাশেই। <b>ZZ</b>: পাতলা steel। <b>2RS</b>: rubber, ধুলো আরো ভালো আটকায়, কিন্তু একটু শক্ত ঘোরে। অক্ষর না থাকলে খোলা।",
        ],
        remember: "নামের শেষটাই গর্ত।",
        aside: ["Sheet-এ C আর C₀-ও থাকে। ওগুলো কী?", "C হলো যে load-এ 10টার মধ্যে 9টা bearing 10 লাখ পাক টেকে। 608-এর 3297 N। Load অর্ধেক করলে টেকে 8 গুণ পাক।", "C₀ যে bearing স্থির দাঁড়িয়ে থাকে তার জন্য, 608-এর 1368 N। এর বেশিতে বল ring-এ দাগ বসায়।", "আমাদের 60 N তার কাছে কিছুই না। ছোট robot-এ bearing নষ্ট হয় ধুলোয়, ধাক্কায়, আর ভুল করে চেপে বসালে।"],
      },
      {
        name: "Print-এ বসানো",
        title: "Print করা জিনিসে কীভাবে বসাবে?",
        lines: [
          "ধরা bearing-টা বসে গোল একটা পকেটে, নিচে একটা ধাপ, তার <b>shoulder</b>। ওপরে একটা ঢাকনা screw করে ওটাকে আটকাও।", "Print কখনো ঠিক মাপে হয় না। তাই আগে তিনটা seat print করে দেখো: একটা bearing-এর সমান, একটা 0.1 আর একটা 0.2 mm বড়। যেটায় জোরে ঠেললে ঢোকে, সেটা ধরা bearing-এর জন্য। তার চেয়ে এক মাপ বড়টা খোলাটার জন্য।",
          "ঢোকাতে একটা নল দিয়ে [outer:বাইরের ring-এ চাপো]। [inner:ভেতরের ring-এ চাপলে] জোরটা যায় বলের ভেতর দিয়ে, আর বল ring-এ দাগ বসায়। Shaft-এ পরাতে উল্টো: ভেতরের ring-এ চাপো।",
          "এখন চাকার নিজের shaft আছে, দূরে দূরে দুটো bearing, একটা খোলা। Motor শুধু ঘোরায়।",
        ],
        remember: "যে ring আঁটসাঁট বসে, চাপো সেই ring-এ।",
        sources: [
          `Gear motor-এর 2.5 থেকে 5 N: <a href="${POLOLU}">Pololu</a>, তার সবচেয়ে ছোট metal gear motor-এর জন্য, 0.25 থেকে 0.5 kgf। তারা নিজেরাই “সম্ভবত” লেখে, মেপে দেখেনি।`,
          `Bearing-এর মাপ, C, C₀, life আর steel-এর বাড়া: <a href="${NMB}">NMB-র catalogue</a>। Ball bearing-এর µ 0.0010 থেকে 0.0015: <a href="${KOYO}">Koyo</a>, আর <a href="${NAMES}">নামের নিয়মও</a>। Plastic-এর শুকনো bushing-এর 0.08 থেকে 0.15: <a href="${IGUS}">igus</a>।`,
          `PLA কতটা বাড়ে: <a href="${PLA}">একটা data sheet</a>। অন্যরা এর দুই-তিন গুণও লেখে, তাই ফাঁকটা আরো বড়ও হতে পারে। একটা ধরা, একটা খোলা: <a href="${SLIDES}">SKF</a>। কোন ring-এ চাপবে: <a href="${NSK}">NSK</a>।`,
          `দুটো bearing দূরে দূরে, আর আগে print করে দেখা: <a href="${WIKI}">Robotics Wiki</a>।`,
          "Robot, 20 mm, seat-এর ফাঁক 0.1 mm, খোলা bearing-এর এক মাপ বড় seat, minute-এ 100 পাক, আর ধারালো কোনায় দ্বিগুণ stress ধরে নেওয়া। Force, নড়া, stress আর ফাঁক হিসাব করা, মাপা নয়।",
        ],
      },
    ],
    practice: [
      {
        name: "বাইরের bearing",
        ask: "মেঝে একটা চাকাকে 8 N দিয়ে ওপরে ঠেলে। চাকা বাইরের bearing থেকে 25 mm দূরে, আর দুই bearing-এর মাঝে 50 mm। বাইরের bearing shaft-কে কত N দিয়ে ঠেলে?",
        how: "Shaft-টা কেটে আলাদা করো, কব্জা ধরো ভেতরের bearing।",
        unit: "N",
        replies: {
          right: "ঠিক। 8 × 75 ÷ 50 = 12 N, নিচে। ভেতরেরটা 12 − 8 = 4 N, ওপরে।",
          inner: "4 N হলো ভেতরেরটা। বাইরেরটাকে মেঝের 8 N-ও সামলাতে হয়।",
          floor: "না, 8 N হলো মেঝের ঠেলা। চাকা বাইরে দাঁড়ায়, তাই lever তাকে বড় করে।",
          turned: "না। ভেতরের bearing থেকে বাইরেরটা 50 mm, চাকা 50 + 25 = 75 mm। দুটো উল্টে গেছে।",
          wrong: "না। কব্জা থেকে চাকা 50 + 25 = 75 mm দূরে, তাই 8 × 75 ÷ 50।",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "হাতটা নড়ে",
        ask: "Robot-এর একটা হাত যে shaft-এ বসে, তার দুটো bearing মাত্র 10 mm দূরে। হাতের ডগা নড়বড় করে। কী করবে?",
        how: "ডগা কেন নড়ে, আগে সেটা ভাবো।",
        options: ["আরো জোরালো motor লাগাই", "আরো বেশি load ধরে এমন bearing লাগাই", "একই bearing 40 mm দূরে বসাই"],
        right: 2,
        replies: [
          "না। Motor shaft-কে ঘোরায়, কিন্তু নড়াটা আড়াআড়ি। ওদিকে motor-এর কিছু করার নেই। Bearing দুটো দূরে বসাও।",
          "না। বেশি load ধরলেও seat-এর ফাঁক একই থাকে, তাই shaft ততটাই বাঁকা হয়ে বসে। Bearing দুটো দূরে বসাও।",
          "ঠিক। একই ফাঁকে shaft এখন অনেক সোজা থাকে, আর প্রতিটা bearing-কে বইতেও হয় কম।",
        ],
      },
      {
        name: "গরমে শক্ত",
        ask: "Print করা frame-এ দুটো bearing-ই আঁটসাঁট করে ধরা। ঠান্ডায় shaft সহজে ঘোরে। এক ঘণ্টা motor চলার পরে শক্ত হয়ে যায়। কী করবে?",
        how: "গরমে frame-এর কী হয়?",
        options: ["বেশি করে তেল দিই", "একটা bearing-কে তার seat-এ সরতে দিই", "আরো বড় bearing লাগাই"],
        right: 1,
        replies: [
          "না। বল শুকনো বলে আটকায় না, চাপা পড়ে আটকায়। তেল সেই চাপ কমায় না। একটা bearing-কে সরতে দাও।",
          "ঠিক। Frame shaft-এর চেয়ে বেশি বাড়ে। একটা bearing সাথে সরতে পারলে বল আর চাপা পড়ে না।",
          "না। বড় bearing-ও দুই পাশ থেকে চাপা পড়বে, কারণ frame তো বাড়বেই। একটা bearing-কে সরতে দাও।",
        ],
      },
      {
        name: "কোন bearing",
        ask: "একটা 10 mm shaft, robot ধুলোয় চলবে। কোন bearing নেবে?",
        how: "শেষের digit আর অক্ষরগুলো পড়ো।",
        options: ["6010", "6000-2RS", "626-ZZ"],
        right: 1,
        replies: [
          "না। 6010-এর শেষ 10, আর 04 থেকে 5 দিয়ে গুণ: গর্ত 50 mm। তার কোনো ঢাকনাও নেই।",
          "ঠিক। শেষে 00, তাই গর্ত 10 mm, আর 2RS মানে দুই পাশে rubber-এর ঢাকনা, ধুলো আটকাতে।",
          "না। তিন digit, শেষে 6, তাই গর্ত 6 mm। ZZ ধুলো কিছুটা আটকায়, কিন্তু 10 mm shaft এতে ঢুকবে না।",
        ],
      },
    ],
    build: [
      {
        name: "যা লাগবে",
        title: "Bearing কত বয়, আঙুলে টের পাও",
        lines: [
          "Ruler হবে shaft, pencil আর তোমার আঙুল হবে দুটো bearing। Scale দেখাবে একটা bearing কত বয়।",
          "তারপর একটা কাঠি আর card-এর box-এ দেখবে, দূরে বসালে নড়া কতটা কমে।",
        ],
      },
      {
        name: "10 cm দূরে",
        title: "Pencil আর আঙুল, দুটো bearing",
        lines: ["Pencil বাইরের bearing, আঙুল ভেতরেরটা, জিনিসটা চাকা, কিন্তু উল্টো: সে নিচে ঠেলে, তাই pencil ওপরে, আঙুল নিচে।"],
        sliders: { thing: "জিনিসটা" },
        ticks: [
          "আগে জিনিসটা মাপো, আর slider-এ বসাও।",
          "Mug-টা উপুড় করে scale-এর মাঝখানে রাখো, ধারে রাখলে ভুল দেখাতে পারে। তার ওপর pencil-টা tape দিয়ে আটকাও।",
          "Pencil-এর ওপর ruler আড়াআড়ি রাখো, যেন সে নিজেই সমান থাকে, প্রায় 15-র দাগে। Tare চাপো, তার weight আর গোনা হয় না।",
          "জিনিসটার মাঝখানটা রাখো pencil থেকে 10 cm ডানে, আর এক আঙুলে 10 cm বাঁয়ে চাপো, যতক্ষণ না ruler সমান হয়। স্থির থেকে scale পড়ো।",
        ],
        after: ["প্রায় 2 × {thing} = {two} g দেখাবে: জিনিসটা, আর আঙুলও। দুটোই 10 cm দূরে, তাই সমান চাপে।"],
      },
      {
        name: "5 cm দূরে",
        title: "এবার আঙুল কাছে আনো",
        lines: [
          "জিনিসটা যেখানে আছে সেখানেই থাক, {thing} g। কিন্তু আঙুল চাপবে pencil থেকে মাত্র 5 cm দূরে।",
          "আগে হিসাব করে লেখো scale কত দেখাবে। কব্জা ধরো আঙুলটা। তারপর করে দেখো। হিসাবের 12%-এর মধ্যে এলে ভালো।",
        ],
        ask: "Scale কত দেখালো?",
        unit: "g",
        replies: {
          right: "ঠিক, জিনিসটার প্রায় 3 গুণ! তোমার আঙুলকে চাপতে হলো 2 গুণ। কাছের bearing কেন বেশি বয়, সেটা এখন আঙুলে টের পেলে।",
          twice: "এটা প্রায় 2 গুণ, আগের মতো। আঙুল কি সত্যিই pencil থেকে 5 cm দূরে?",
          less: "এটা প্রায় দেড় গুণ। আঙুল কি কাছে না এনে দূরে সরালে? অথবা জিনিসটা pencil-এর দিকে সরে গেছে?",
          alone: "এটা শুধু জিনিসটা। Ruler কি সমান, আর আঙুল কি তাকে নিচে চাপছে? জিনিসটা pencil-এর ঠিক ওপরে নেই তো?",
          wrong: "হিসাব থেকে অনেক দূরে। Tare চেপেছিলে? জিনিসটা 10 cm আর আঙুল 5 cm দূরে আছে কিনা দেখো।",
          empty: "একটা সংখ্যা লেখো।",
        },
        remember: "Bearing দুটো যত কাছে, দুটোই তত বেশি বয়।",
      },
      {
        name: "কাছের দুটো গর্ত",
        title: "দুটো গর্তে একটা কাঠি",
        warning: "Pencil-এর মাথা card ফুটো করে, হাতও করে। Card-এর পেছনে eraser ধরো, কখনো হাত নয়।",
        ticks: [
          "Box-এর যে দুই দেয়াল 4 cm দূরে, তাতে মুখোমুখি দুটো গর্ত করো।",
          "কাঠিটা দুটোর ভেতর দিয়ে ঢোকাও, যেন এক পাশে 8 cm বেরিয়ে থাকে। একটু নেড়ে গর্ত দুটো সামান্য বড় করো।",
          "Box চেপে ধরো। ডগাটা একবার যতটা যায় ওপরে তোলো, একবার নিচে নামাও। কত mm, ruler-এ মাপো, আর slider-এ বসাও।",
        ],
        sliders: { first: "ডগা নড়লো" },
        after: ["5 থেকে 15 mm ভালো। কম হলে গর্ত দুটো আরেকটু বড় করো।"],
      },
      {
        name: "দূরের দুটো গর্ত",
        title: "এবার তিন গুণ দূরে",
        lines: [
          "4 cm দূরে ডগা নড়েছিল {first} mm। এবার যে দুই দেয়াল 12 cm দূরে, তাতে ঠিক তত বড় দুটো গর্ত করো, আবার eraser পেছনে রেখে। আবার 8 cm বেরিয়ে থাকবে।",
          `<a href="#learn-3">নিয়মটা</a> মনে করো: 4 cm-এর ওই {first} mm হলো ফাঁক × (1 + 2 × 8 ÷ 4) = ফাঁক × 5। 12 cm-এ সেটা ফাঁক × (1 + 2 × 8 ÷ 12) = ফাঁক × 2.3। তাই আগে ফাঁকটা বের করো, তারপর নতুন mm। লিখে রেখে তারপর মাপো।`,
        ],
        ask: "ডগা কত mm নড়লো?",
        unit: "mm",
        replies: {
          right: "ঠিক, প্রায় অর্ধেক। হিসাবে সমান বড় গর্তে 0.47 গুণ। তিন ভাগের এক ভাগ নয়, কারণ গর্তের নিজের ফাঁকটুকু তো থেকেই যায়।",
          same: "প্রায় আগের মতোই। নতুন গর্ত দুটো কি আগের চেয়ে বড় হয়ে গেছে?",
          more: "আগের চেয়েও বেশি? নতুন গর্ত দুটো বেশি বড়, অথবা কাঠি 8 cm-এর বেশি বেরিয়ে আছে।",
          small: "হিসাবের চেয়ে অনেক কম। নতুন গর্ত দুটো বোধহয় বেশি আঁটসাঁট। একটু নেড়ে আগের মতো বড় করো।",
          empty: "একটা সংখ্যা লেখো।",
        },
        remember: "একই ফাঁক, কিন্তু দূরে বসালে নড়ে কম।",
      },
      {
        name: "একটা আসল bearing",
        title: "এবার একটা আসল bearing",
        ticks: [
          "Ring-এর লেখাটা পড়ো, আর শেষ digit থেকে গর্তের মাপ বলো। তারপর ruler-এ মেপে দেখো।",
          "ভেতরের ring দুই আঙুলে ধরে বাইরেরটা ঘোরাও।",
          "ঘোরার সময় বাইরের ring-কে মাঝখানের দিকে চাপো: এটা radial load। খসখস করলে ভেতরে ধুলো বা দাগ আছে।",
        ],
        after: [
          "Bearing নেই? তাহলে খোঁজো কোথায় আছে: skateboard-এর প্রতিটা চাকায় দুটো, দুই পাশে, যত দূরে জায়গা হয়। সাইকেলের চাকায়, পাখায়, পুরোনো printer-এও আছে।",
          "Skateboard-এ shaft স্থির থাকে, তার ওপর চাকা ঘোরে। তাই সেই shaft প্রতি পাকে এদিক-ওদিক বাঁকে না।",
        ],
        remember: "দূরে দূরে দুটো bearing: এখন থেকে সবখানে চোখে পড়বে।",
      },
    ],
  },

  en: {
    title: "Shaft and bearing",
    names: {
      motor: "motor", gearbox: "gearbox", floor: "floor", weight: "weight", askew: "here the shaft presses at a slant", coupling: "coupling", frame: "frame", bearings: "two bearings", bushing: "bushing", ball: "ball bearing", holds: "how hard it holds back", presses: "load: {n} N",
      outer: "outer", inner: "inner", ten: "how far it swings is drawn 10 times as large", sixty: "how much it grows is drawn 60 times as large", squeezed: "balls are squeezed", slides: "this one can slide", kept: "this one is held", tips: "it tips",
      across: "across it: radial", along: "along it: axial", over: "wants to tip it", pulled: "pull", pressed: "push", turns: "turns", stress: "stress at the dot, MPa (below 0: push)", bent: "drawn far too bent",
      hole: "hole", outside: "outside", wide: "width", good: "unharmed", dents: "the balls leave dents", seat: "seat", shoulder: "shoulder", which: "Which one for a 10 mm shaft?", cm: "{n} cm",
    },
    kit: {
      scale: ["A kitchen scale", "and a mug, upside down"],
      rule: ["A stiff ruler of 30 cm", "a pencil and tape"],
      thing: ["Something of 50 to 150 g", "soap, or coins in tape"],
      box: ["A box of thin card, 4 × 12 cm", "and a stick, 22 cm or longer"],
      eraser: ["An eraser", "to hold behind the card"],
      bearing: ["A 608 bearing, if at hand", "from a skateboard"],
    },
    learn: [
      {
        name: "A wheel on the motor",
        title: "What wears out first?",
        lines: [
          "A robot of 40 N, so about 4 kg, stands on two wheels. The floor pushes each one up with 20 N. Each wheel sits right on a <b>shaft</b>, the round rod that turns it. That comes out of a <b>gear motor</b>, a motor with a box full of gears, its gearbox.",
        ],
        ask: "After a long time, what wears out first?",
        options: ["The rubber of the wheels", "The gearbox, where the shaft comes out", "The motor, which gets too hot"],
        right: 1,
        replies: [
          "No, the rubber is made for this. But the 20 N go on from the wheel into the thin shaft, and where that comes out of the gearbox it presses at a slant. That place is not made for it.",
          "Right. The 20 N go on from the wheel into the thin shaft, and where that comes out of the gearbox it presses at a slant. That place is made for turning, not for carrying a robot.",
          "No. The weight pushes the wheel up but does not turn it, so the motor hardly feels it. The gearbox does, where the shaft comes out: there the shaft presses at a slant.",
        ],
        remember: "A small gear motor can turn a wheel, but not carry a robot.",
      },
      {
        name: "A shaft of its own",
        title: "Give the wheel a shaft of its own",
        lines: [
          "[motor:On the motor's shaft]: all of the 20 N go into the gearbox. The dashed line is the way of this load.",
          "[own:On a shaft of its own]: two <b>bearings</b> hold the shaft. In a bearing a shaft can turn, but not move aside. They sit in the robot's frame, so now the load goes into the frame. The motor only turns the shaft, through a soft <b>coupling</b>. That hands on the turning, but gives way to the side.",
        ],
        after: [
          "Does every robot need this? One of 1 kg puts 5 N on each wheel. A maker of such small gear motors says that their shafts bear “probably” 2.5 to 5 N across them. So on a small robot it is not wrong to put the wheel on the motor: it is right at the limit, and it drives. For a heavier one, give the wheel a shaft of its own.",
        ],
        remember: "The bearings carry the load, the motor only turns.",
      },
      {
        name: "Rolling, not sliding",
        title: "Why does it turn so easily?",
        lines: [
          `The simplest bearing is a [bushing:bushing], a smooth sleeve round the shaft. The shaft slides in it, and <a href="${FRICTION}?en">friction</a> holds it back. A [ball:ball bearing] has two rings with balls between them. Change the load, and see how hard it holds back:`,
        ],
        sliders: { load: "Load on the shaft" },
        formula: "{load} N × µ {mu} = {rubs} N",
        after: [
          "A ball rolls like a wheel: where it touches, it stands still for a moment and lifts off again. Nothing has to be torn loose. So µ is 0.0015 here, but 0.1 in a dry bushing of plastic.",
          "A bushing is cheap, small, and does not mind dust. Where a shaft turns slowly and carries little, as in a gripper's finger, it will do.",
        ],
        remember: "Rolling holds back almost 70 times less.",
      },
      {
        name: "One or two",
        title: "Would one bearing not do?",
        lines: [
          "The hole that a bearing sits in is its <b>seat</b>. A printed one often leaves some room, here 0.1 mm. The arm is 100 mm long.",
          "With [one:one bearing] the shaft tips. With [two:two], only that little room is left. Move them apart:",
        ],
        sliders: { spread: "Distance apart" },
        formula: "the tip swings {swing} mm",
        after: ["The nearer they are, the more the shaft can slant with the same room. The long arm makes that large.", "The rule: swing = room × (1 + 2 × arm ÷ distance). At 10 mm that is 0.1 × (1 + 2 × 100 ÷ 10) = 2.1 mm."],
        remember: "Two bearings far apart keep a shaft straight.",
        aside: ["Why the 1, and why the 2?", "In the outer seat itself the shaft moves by 0.1 mm: that is the 1. It can also slant, up in one seat and down in the other: 0.1 mm over 10 mm. The arm is 10 times as long, so that is 1 mm at its tip, once up and once down: that is the 2."],
      },
      {
        name: "Who bears how much",
        title: "How hard does each bearing push?",
        lines: [
          "The wheel again. The floor pushes it up with 20 N. It stands 20 mm away from the outer bearing, and the two bearings are only 10 mm apart. Both sit in the frame.",
        ],
        ask: "How hard do the bearings push the shaft?",
        options: ["10 N each, they share the 20", "The outer one 20 N, the inner one nothing", "The outer one 60 N, the inner one 40 N"],
        right: 2,
        replies: [
          "No. They would share it if the wheel stood in the middle between them. But it stands outside, so it wants to tip the shaft. To stop that, the outer one pushes down with 60 N, the inner one up with 40 N. Why, comes on the next screen.",
          "No. Then the forces would add up to 0, but the wheel would tip the shaft. To stop that, the outer one pushes down with 60 N, the inner one up with 40 N. Why, comes on the next screen.",
          "Right, far more than the 20 N of the floor! The outer one pushes the shaft down, the inner one pushes it up. Why, comes on the next screen.",
        ],
        remember: "Two bearings near each other bear far more than the load on the wheel.",
      },
      {
        name: "A lever",
        title: "Cut the shaft free",
        lines: [
          `Three things push the shaft: the floor up, the outer bearing down, the inner one up. It does not tip, so the torques add up to 0. The hinge is the inner bearing, the yellow dot, <a href="${FREE}?en#learn-10">as before</a>. Move that bearing away:`,
        ],
        sliders: { apart: "Distance apart" },
        sum: [["Wheel", "{apart} + 20 = {far} mm from the hinge"], ["Torque", "20 N × {far} mm = outer × {apart} mm"], ["Outer", "20 × {far} ÷ {apart} = {outer} N, down"], ["Up = down", "20 + inner = {outer}, so {inner} N, up"]],
        after: ["The floor pushes far from the hinge, the outer bearing near it. So that one must push harder."],
        remember: "Far apart: less swing, and less to bear.",
        aside: ["And if the wheel is between the two bearings?", "That is best of all. In the very middle the 20 N of the floor are shared, and both push down with 10 N. That is why the wheel of a bicycle is held on both sides."],
      },
      {
        name: "From which side",
        title: "From which side does the load come?",
        lines: [
          "At [wheel:a wheel] the load comes across the shaft, from its side. This is called <b>radial</b>.",
          "What you put on [table:a turning table] presses along the shaft. This is called <b>axial</b>.",
          "With [crane:an arm on the table], its load wants to tip the shaft. One small bearing cannot stop that. It takes two, one far from the other, or one so large that its own balls are far apart.",
          "An ordinary ball bearing is made for radial load. It takes some axial load too, from both sides, as when a wheel goes round a bend. For axial load alone there are thrust bearings: two flat rings with balls between them.",
        ],
        remember: "Radial is across the shaft, axial is along it.",
      },
      {
        name: "One held, one free",
        title: "And if you hold both tight?",
        lines: [
          "A frame printed in PLA, with 80 mm between its two bearings. A motor warms it, and PLA grows more than the steel shaft. [both:Both held], or [free:one free]. Warm it up:",
        ],
        sliders: { warmer: "Warmer than before" },
        formula: "the frame grows {gap} mm more",
        after: [
          "Held means a step on both sides in the seat, so that the ring cannot move. With both held, the outer rings go with the frame, the inner ones stay with the shaft. The balls are squeezed, and it turns hard.",
          "Free means a smooth seat without steps. This one slides, and the other one alone keeps the shaft in place.",
        ],
        remember: "Hold one bearing, let the other one slide.",
        aside: ["How do you get 0.07 mm?", "For each °C PLA grows by 41 millionths of its length, the steel of a bearing by 12.5. At 30 °C more that is 80 × 30 × (41 − 12.5) ÷ 1,000,000 = 0.07 mm. As thin as a hair, but a lot for a stiff bearing."],
      },
      {
        name: "Once in each turn",
        title: "Why does a turning shaft tire?",
        lines: ["The floor always pushes the same, so the shaft stays bent up. Watch the dot: below it is pulled, half a turn later pressed. Each turn is a cycle:"],
        sliders: { thick: "How thick the shaft is" },
        formula: "pulled, then pressed: {mpa} MPa",
        after: [
          `100 turns a minute make 1 million cycles in 167 hours. Below half of what it bears once, here 200 MPa (dashed), steel bears <a href="${TIRED}?en#learn-9">any number</a>.`,
          `Where a shaft gets thinner, a sharp corner can double the stress: 2 × 151 = 302 MPa, more than 200. So the <a href="${TIRED}?en#practice-3">broken shaft</a> broke. A thicker one helps, and a <a href="${TIRED}?en#learn-3">round corner</a>.`,
        ],
        remember: "Each turn bends the shaft once to and fro.",
        aside: ["How do you get 151 MPa?", "Beside the outer bearing the torque is 20 N × 20 mm. For a round shaft the stress is 32 × torque ÷ (π × thickness³): 32 × 20 × 20 ÷ (3.14 × 3 × 3 × 3) = 151 MPa. The thickness counts three times, so twice as thick has an eighth of the stress."],
      },
      {
        name: "The name of a bearing",
        title: "Its name tells you the hole",
        lines: [
          "Each bearing has a number on it. The end of it says how large the hole is.",
          "[n608:608]: three digits, so the last one, 8 mm. [n623:623]: 3 mm. [n6800:6800]: four digits, so the last two, and 00 stands for 10 mm. 01 is 12, 02 is 15 and 03 is 17. From 04 on, multiply by 5: 04 is 20 mm.",
          "The digits in front say how thick the rings and balls are. For that, look into its data sheet: the 6800 has a larger hole than the 608, and yet it is smaller outside.",
          "The letters behind are its covers, on both sides. <b>ZZ</b> is thin steel. <b>2RS</b> is rubber, which keeps dust out better but turns a little harder. No letters: open.",
        ],
        remember: "The end of the name is the hole.",
        aside: ["The sheet also names C and C₀. What are they?", "C is the load at which 9 of 10 bearings last 1 million turns. For the 608 it is 3297 N. Half the load, and they last 8 times as many turns.", "C₀ is for a bearing that stands still, 1368 N for the 608. Above that the balls leave dents in the rings.", "Our 60 N are nothing against that. In a small robot bearings die of dust, of knocks, and of being pressed in wrongly."],
      },
      {
        name: "Into a print",
        title: "How do you put it into a printed part?",
        lines: [
          "The held bearing sits in a round pocket with a step, the <b>shoulder</b>. Screw a lid on top.", "No print has exactly the right size. So first print three seats to try: one as large as the bearing, one 0.1 and one 0.2 mm larger. The one that it goes into with a firm push is for the held bearing, the next larger one for the free one.",
          "To push it in, use a tube and [outer:press on the outer ring]. If you [inner:press on the inner one], the force goes through the balls, and they leave dents in the rings. Onto a shaft it is the other way round: press on the inner ring.",
          "Now the wheel has its own shaft and two bearings far apart, one of them free. The motor only turns.",
        ],
        remember: "Press on the ring that sits tight.",
        sources: [
          `The gear motor's 2.5 to 5 N: <a href="${POLOLU}">Pololu</a>, for its smallest metal gear motors, 0.25 to 0.5 kgf. They write “probably” themselves, and have not measured it.`,
          `Sizes of the bearings, C, C₀, life, and how steel grows: <a href="${NMB}">NMB's catalogue</a>. µ of ball bearings, 0.0010 to 0.0015: <a href="${KOYO}">Koyo</a>, and <a href="${NAMES}">the rules of the names</a> too. A dry plastic bushing, 0.08 to 0.15: <a href="${IGUS}">igus</a>.`,
          `How much PLA grows: <a href="${PLA}">a data sheet</a>. Others write two or three times that, so the difference may well be larger. One held, one free: <a href="${SLIDES}">SKF</a>. Which ring to press: <a href="${NSK}">NSK</a>.`,
          `Two bearings far apart, and seats printed to try: <a href="${WIKI}">Robotics Wiki</a>.`,
          "The robot, the 20 mm, the room of 0.1 mm in the seat, the next larger seat for the free bearing, 100 turns a minute and twice the stress in a sharp corner are assumed. Forces, swing, stress and growth are computed, not measured.",
        ],
      },
    ],
    practice: [
      {
        name: "The outer bearing",
        ask: "The floor pushes a wheel up with 8 N. It stands 25 mm away from the outer bearing, and the two bearings are 50 mm apart. With how many N does the outer bearing push the shaft?",
        how: "Cut the shaft free, and take the inner bearing as the hinge.",
        unit: "N",
        replies: {
          right: "Right. 8 × 75 ÷ 50 = 12 N, down. The inner one is 12 − 8 = 4 N, up.",
          inner: "4 N is the inner one. The outer one has to deal with the 8 N of the floor too.",
          floor: "No, 8 N is the push of the floor. The wheel stands outside, so the lever makes more of it.",
          turned: "No. From the inner bearing it is 50 mm to the outer one, and 50 + 25 = 75 mm to the wheel. You have turned the two round.",
          wrong: "No. The wheel is 50 + 25 = 75 mm from the hinge, so 8 × 75 ÷ 50.",
          empty: "Write a number.",
        },
      },
      {
        name: "A shaky arm",
        ask: "The arm of a robot sits on a shaft whose two bearings are only 10 mm apart. The tip of the arm is shaky. What do you do?",
        how: "First think why the tip moves.",
        options: ["Put in a stronger motor", "Put in bearings that bear more load", "Put the same bearings 40 mm apart"],
        right: 2,
        replies: [
          "No. The motor turns the shaft, but this moves across it. There the motor can do nothing. Put the bearings further apart.",
          "No. They may bear more, but the room in their seats is the same, so the shaft lies just as slanted. Put the bearings further apart.",
          "Right. With the same room the shaft stays much straighter now, and each bearing has less to bear too.",
        ],
      },
      {
        name: "Stiff when warm",
        ask: "In a printed frame both bearings are held tight. When cold, the shaft turns easily. After the motor has run for an hour, it turns hard. What do you do?",
        how: "What does warmth do to the frame?",
        options: ["Use more oil", "Let one bearing slide in its seat", "Put in larger bearings"],
        right: 1,
        replies: [
          "No. The balls are not stuck because they are dry, but because they are squeezed. Oil does not change that. Let one bearing slide.",
          "Right. The frame grows more than the shaft. When one bearing can go along, the balls are no longer squeezed.",
          "No. Larger ones are squeezed from both sides too, for the frame grows all the same. Let one bearing slide.",
        ],
      },
      {
        name: "Which bearing",
        ask: "A shaft of 10 mm, in a robot that drives through dust. Which bearing do you take?",
        how: "Read the last digits, and the letters.",
        options: ["6010", "6000-2RS", "626-ZZ"],
        right: 1,
        replies: [
          "No. 6010 ends in 10, and from 04 on you multiply by 5: its hole is 50 mm. It has no covers either.",
          "Right. It ends in 00, so its hole is 10 mm, and 2RS means covers of rubber on both sides, against the dust.",
          "No. Three digits with a 6 at the end, so its hole is 6 mm. ZZ keeps some of the dust out, but a shaft of 10 mm does not go in.",
        ],
      },
    ],
    build: [
      {
        name: "What you need",
        title: "Feel with a finger what a bearing bears",
        lines: [
          "A ruler will be the shaft, and a pencil and your finger the two bearings. A kitchen scale shows how much one of them bears.",
          "Then a stick and a box of card show you how much less it swings with the bearings far apart.",
        ],
      },
      {
        name: "10 cm apart",
        title: "A pencil and a finger, two bearings",
        lines: ["Pencil: outer bearing. Finger: inner one. Thing: the wheel, upside down. So the pencil pushes up, the finger down."],
        sliders: { thing: "The thing" },
        ticks: [
          "First weigh the thing, and set the slider to it.",
          "Put the mug upside down in the middle of the scale (at its edge it may read wrong). Tape the pencil on it.",
          "Lay the ruler across the pencil so that it stays level, near its 15 mark. Press tare, to leave out its weight.",
          "Lay the thing with its middle 10 cm right of the pencil. With one finger press 10 cm left of it until the ruler is level. Read the scale.",
        ],
        after: ["It shows about 2 × {thing} = {two} g: the thing, and your finger, which presses as hard at the same distance."],
      },
      {
        name: "5 cm apart",
        title: "Now bring your finger nearer",
        lines: [
          "The thing stays where it is, {thing} g. But your finger will press only 5 cm from the pencil.",
          "First work out what the scale will show, and write it down. Take your finger as the hinge. Then try it. Within 12% of your sum is good.",
        ],
        ask: "What did the scale show?",
        unit: "g",
        replies: {
          right: "Right, about 3 times the thing! Your finger had to press with 2 times. Now you have felt why bearings near each other bear more.",
          twice: "This is about 2 times, as before. Is your finger really 5 cm from the pencil?",
          less: "This is about one and a half times. Did you move your finger away and not nearer? Or did the thing slip towards the pencil?",
          alone: "This is only the thing. Is the ruler level, and does your finger press it down? And does the thing not lie right above the pencil?",
          wrong: "This is far from the sum. Did you press tare? See whether the thing is 10 cm away, and your finger 5 cm.",
          empty: "Write a number.",
        },
        remember: "The nearer the two bearings, the more both of them bear.",
      },
      {
        name: "Two holes, near",
        title: "A stick in two holes",
        warning: "The point of a pencil goes through card, and through a hand too. Hold the eraser behind the card, never your hand.",
        ticks: [
          "In the two walls of the box that are 4 cm apart, make a hole each, right across from each other.",
          "Put the stick through both, so that 8 cm stick out on one side. Wiggle it until the holes are a little wide.",
          "Hold the box down. Lift the tip as far as it goes, then lower it as far as it goes. Measure how many mm that is, and set the slider to it.",
        ],
        sliders: { first: "The tip moved" },
        after: ["5 to 15 mm are good. If it is less, make the holes a little wider."],
      },
      {
        name: "Two holes, far",
        title: "Now three times as far apart",
        lines: [
          "At 4 cm the tip moved {first} mm. Now make two holes, just as wide, in the walls that are 12 cm apart, again with the eraser behind. Again 8 cm stick out.",
          `Remember <a href="#learn-3">the rule</a>: the {first} mm at 4 cm were room × (1 + 2 × 8 ÷ 4) = room × 5. At 12 cm it is room × (1 + 2 × 8 ÷ 12) = room × 2.3. So first the room, then the new mm. Write them down, then measure.`,
        ],
        ask: "How many mm did the tip move?",
        unit: "mm",
        replies: {
          right: "Right, about half. By the sum it is 0.47 times as far, when the holes are equally wide. It is not a third, for the room in the hole itself is still there.",
          same: "Nearly as before. Did the new holes get wider than the old ones?",
          more: "More than before? The new holes are too wide, or more than 8 cm stick out.",
          small: "Far less than the sum. The new holes are probably tighter. Wiggle the stick until they are as wide as the old ones.",
          empty: "Write a number.",
        },
        remember: "With the same room, bearings further apart let it swing less.",
      },
      {
        name: "A real bearing",
        title: "Now a real bearing",
        ticks: [
          "Read the name on its ring, and say from the last digit how large the hole is. Then measure it.",
          "Hold the inner ring with two fingers, and spin the outer one.",
          "Press the outer ring towards the middle while it turns: that load is radial. Is it rough? Then there is dust or a dent inside.",
        ],
        after: [
          "No bearing at hand? Then find out where they are: each wheel of a skateboard has two, one on either side, as far apart as there is room. There are some in the wheels of a bicycle, in a fan and in an old printer.",
          "On a skateboard the shaft stands still, and the wheel turns on it. So that shaft is not bent one way and the other in each turn.",
        ],
        remember: "Two bearings far apart: from now on you will see them everywhere.",
      },
    ],
  },
};
