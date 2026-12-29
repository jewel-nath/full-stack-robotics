// Every word of this lesson, in both languages. The two say the same: whoever changes one changes the other.
//
//   [side:on its side]           a word that can be pressed: it changes the picture
//   {share}                      a number that the picture gives back
//
// `right` names the reply that is right. What a screen can have: html() in ../player/player.js.

const CAD = "../cad/";
const STRESS = "../stress-and-strain/";
const BENDING = "../bending/";
const SAFETY = "../safety-factor/";
const SCREWS = "../screws-and-inserts/";
const FITS = "../fits-and-tolerances/";
const PLA = "https://prusament.com/wp-content/uploads/2022/10/PLA_Prusament_TDS_2021_10_EN.pdf";
const HOOKS = "https://www.cnckitchen.com/blog/the-influence-of-layer-height-on-the-strength-of-fdm-3d-prints";
const WALLS = "https://www.cnckitchen.com/blog/the-effect-of-extrusion-width-on-strength-and-quality-of-3d-prints";
const MODELING = "https://help.prusa3d.com/article/modeling-with-3d-printing-in-mind_164135";
const SUPPORT = "https://help.prusa3d.com/article/support-material_1698";
const INFILL = "https://help.prusa3d.com/article/infill_42";
const BRIM = "https://help.prusa3d.com/article/skirt-and-brim_133969";
const HUBS = "https://www.hubs.com/knowledge-base/how-design-parts-fdm-3d-printing/";
const TEARDROP = "https://pollen.am/design_for_3d_printing_holes";
const PRUSASLICER = "https://github.com/prusa3d/PrusaSlicer/releases";
const ORCASLICER = "https://www.orcaslicer.com/";

export const WORDS = {
  bn: {
    title: "Design for 3D printing",
    names: {
      along: "layer বরাবর টানা", across: "layer-এর আড়াআড়ি টানা", now: "এখন {n} MPa", torn: "{n} MPa-তে ছিঁড়ল", foot: "foot", plate: "plate", insert: "insert", ten_times: "Layer-গুলো 10 গুণ মোটা করে আঁকা", layer_n: "layer {n}",
      lies_stand: "Bed-এ: foot-এর ওপর দাঁড়িয়ে", lies_flat: "Bed-এ: plate-এর ওপর শুয়ে", lies_side: "Bed-এ: এক পাশের ওপর", was_stand: "Robot-এ, দাঁড়িয়ে print করা", was_flat: "Robot-এ, plate শুইয়ে print করা", was_side: "Robot-এ, পাশের ওপর print করা",
      tears_plate: "plate ছেঁড়ে", tears_foot: "foot ছেঁড়ে",
      clean: "পরিষ্কার থাকে", rough: "ধার খসখসে হয়", droops: "ঝুলে পড়ে", enlarged: "দুটো লাইন, বড় করে",
      spans: "{n} mm: পরিষ্কার", sags: "{n} mm: একটু ঝোলে", falls: "ধরার কিছু নেই: পড়ে যায়", thrown: "{n} g support, পরে ফেলে দেওয়া",
      before: "আগে", after: "বদলানোর পরে", support: "support {n} g", none: "support লাগে না", stays: "{n} g ঢাল, থেকে যায়", higher: "{n} mm উঁচু",
      from_above: "দেয়ালটা, ওপর থেকে দেখা", too_thin: "একটা লাইনের চেয়েও সরু", gap: "লাইন {n}টা, ফাঁক {mm} mm", full: "লাইন {n}টা, ফাঁক নেই", four: "4 × 0.45 = 1.8 mm",
      arm_infill: "দেয়াল 2 লাইন, infill 50%", arm_walls: "দেয়াল 4 লাইন, infill 15%", weight: "হাতের ওজন", stiffness: "নিরেট হাতের তুলনায় কত stiff",
      start_foot: "প্রথম layer চ্যাপ্টা হয়ে বাইরে বেরোয়", start_chamfer: "বেরোয়, কিন্তু নকশার বাইরে যায় না", start_lift: "ঠান্ডা হয়ে ছোট হয়, কোনা ওঠে", start_brim: "চওড়া পাতলা পাড় ধরে রাখে",
      more_than: "{n} N, এখনো ধরে আছে", snapped: "ভেঙে গেল",
      screw_insert: "Screw layer-গুলোকে আলাদা করে", screw_through: "Bolt layer-গুলোকে চেপে ধরে", screw_between: "Screw layer-গুলোকে চিরে দেয়",
      part: "এ পর্যন্ত print", this_layer: "শুধু এই layer", fin: "0.3 mm কিনারা", key_wall: "দেয়াল", key_props: "support", key_model: "তোমার নকশা",
      hook_ask: "এই hook-এ একটা ব্যাগ ঝুলবে", hook_lies: "প্রতিটা layer একটা আস্ত hook", hook_stands: "দুই layer-এর মাঝখানে ছেঁড়ে",
      shelf_0: "শেষ মাথাটা প্রায় সমান্তরাল: ঝোলে", shelf_1: "45°: নিজেই নিজেকে ধরে", shelf_2: "পাতলা, কিন্তু এখনো হাওয়ায়",
      broke: "ভাঙা মুখটা মসৃণ আর সমান", arm_again: "আবার একই জায়গায় ভাঙে", arm_holds: "Layer এখন লম্বালম্বি: ধরে রাখে",
      whole: "আস্ত ফালি", seam: "মাঝে জোড়া", held_both: "দুই মাথা ধরা", held_one: "এক মাথা ধরা", cube: "20 mm-এর cube", count: "{n}টা layer", fewer: "ছবিতে layer কম করে আঁকা", fan: "হেলানো দেয়াল: 30° থেকে 70°", spans_piece: "Bridge: 5 থেকে 30 mm", bars_piece: "দুটো একই bar",
    },
    kit: { carton: ["মোটা carton", "পার্সেলের বাক্স, 3 mm-এর মতো"], glue: ["Glue stick, কাঁচি", "আর একটা ruler"], bag: ["কাপ, পানি, পাতলা ব্যাগ", "সুতা, নিচে একটা তোয়ালে"], books: ["চারটা ভারী বই", "পাতলা card, একটা coin"] },
    learn: [
      {
        name: "Layer-এর ওপর layer",
        title: "Print মানে layer-এর গাদা",
        lines: [
          `<a href="${CAD}?bn">CAD lesson-এর</a> holder-টা এবার print হবে। Printer plastic গলায়, আর একটা গরম সরু মুখ দিয়ে লাইনের মতো করে ফেলে। মুখটার নাম <b>nozzle</b>। লাইনের পাশে লাইন মিলে একটা <b>layer</b>, 0.2 mm উঁচু। তার ওপর পরেরটা। সবার নিচে সমতল <b>bed</b>।`,
          "দেখো সেটা কীভাবে [print:print হয়]। তারপর একই মাপের দুটো টুকরো [pull:টানো], একটা layer বরাবর, একটা আড়াআড়ি।",
        ],
        after: ["একটা লাইন নিজে আস্ত plastic। কিন্তু দুই layer-এর মাঝে গরম লাইন শুধু ঠান্ডা লাইনের গায়ে একটু গলে লেগেছে। তাই PLA layer বরাবর ধরে 51 MPa, আর দুই layer-এর মাঝে মাত্র 17, তিন ভাগের এক ভাগ। দুটোই মেপেছে কোম্পানি Prusament। আরেকজন print করা অনেকগুলো hook ভেঙেছেন: আড়াআড়ি টানলে সবগুলো অর্ধেকেরও কম ধরেছে। আর ভাঙা মুখটা হয়েছে মসৃণ আর সমান, ঠিক দুই layer-এর মাঝখানে।"],
        remember: "Print layer বরাবর শক্ত, আর দুই layer-এর মাঝে দুর্বল।",
      },
      {
        name: "তিনভাবে শোয়ানো",
        title: "Bed-এ কীভাবে রাখবে?",
        lines: [
          "Robot-এ একটা load holder-টাকে shaft-এর গর্ত থেকে টানবে, তীর যেদিকে। কিন্তু print করার সময় তুমি তাকে ঘুরিয়ে রাখতে পারো: [stand:foot-এর ওপর দাঁড়িয়ে], [flat:plate-এর ওপর শুয়ে], বা [side:এক পাশের ওপর]। Layer সব সময় bed-এর সমান্তরাল, আর পরে part-এর সাথেই থাকে।",
        ],
        ask: "কোনটা সবচেয়ে বেশি টান সইবে?",
        options: ["দাঁড়িয়ে", "Plate-এর ওপর", "এক পাশের ওপর"],
        right: 2,
        replies: [
          "না। দাঁড়ালে layer-গুলো plate-টাকে আড়াআড়ি কাটে, তাই plate দুই layer-এর মাঝে ছেঁড়ে, 75 N-এ। Plate শোয়ালে foot-টা খাড়া হয়ে থাকে, তাই এবার foot ছেঁড়ে, 55 N-এ। পাশের ওপর রাখলে প্রতিটা layer একটা আস্ত L, আর সে ধরে 165 N। ওপরের শব্দ তিনটা আবার চেপে মিলিয়ে দেখো।",
          "না, এটাই সবচেয়ে কম ধরে। Plate এখন শক্ত, কিন্তু foot-টা খাড়া হয়ে আছে, তাই layer-গুলো তাকে আড়াআড়ি কাটে, আর সে ছেঁড়ে 55 N-এ। দাঁড়ালে plate ছেঁড়ে, 75 N-এ। পাশের ওপর রাখলে প্রতিটা layer একটা আস্ত L, আর সে ধরে 165 N। ওপরের শব্দ তিনটা আবার চেপে মিলিয়ে দেখো।",
          "ঠিক, 165 N। প্রতিটা layer একটা আস্ত L, তাই টান সবখানে layer বরাবর যায়। দাঁড়ালে layer plate-টাকে আড়াআড়ি কাটে, আর সে ছেঁড়ে 75 N-এ। Plate শোয়ালে foot-টা খাড়া থাকে, আর সে ছেঁড়ে 55 N-এ। ওপরের শব্দ তিনটা আবার চেপে মিলিয়ে দেখো।",
        ],
        remember: "আগে ভাবো part-টা কোথায় ছিঁড়তে চাইবে। সেখানে layer যেন আড়াআড়ি না থাকে।",
        aside: ["N-গুলো কীভাবে হিসাব করা?", `<a href="${BENDING}?bn">Bending-এর</a> হাতের stress-এর মতো: টান যত দূরে আর জায়গাটা যত পাতলা, stress তত বেশি। যেখানে সেটা 17 MPa-তে পৌঁছায়, layer বরাবর হলে 51 MPa-তে, সেখানে ছেঁড়ে। Foot-এর জায়গাটা টান থেকে 16.7 mm দূরে, plate-এরটা মাত্র 12.2। তাই layer একই রকম হলে foot আগে যায়। Part-টা নিরেট ধরা, আর ভেতরের কোনার বাড়তি stress বাদ।`, `একই file-এর দুটো print-ও ঠিক সমান ধরে না। তাই হাতে জায়গা রাখো: <a href="${SAFETY}?bn">safety factor</a>।`],
      },
      {
        name: "হাওয়ায় ঝোলা",
        title: "দেয়াল হেলে গেলে কী হয়?",
        lines: ["প্রতিটা লাইনের নিচে কিছু থাকতে হয়। দেয়াল হেলানো হলে প্রতিটা লাইন নিচেরটার চেয়ে একটু বাইরে পড়ে। যা এভাবে হাওয়ায় বেরিয়ে থাকে, তার নাম <b>overhang</b>। দেয়ালটা হেলাও। Angle মাপা হয় খাড়া দাগ থেকে:"],
        sliders: { lean: "কতটা হেলানো" },
        formula: "লাইনের {share}% নিচেরটার ওপর",
        after: ["45° পর্যন্ত লাইনের অর্ধেকের বেশি নিচেরটার ওপর থাকে, তাই ভালো হয়। তার পরে ধার ঝুলতে শুরু করে। অনেক printer 60° পর্যন্ত পারে। কয়েকটা পারে 75°: তাদের জোরালো fan লাইনটাকে ঝোলার আগেই ঠান্ডা করে।"],
        remember: "খাড়া থেকে 45° পর্যন্ত হেলানো দেয়াল নিজেই নিজেকে ধরে।",
        aside: ["আমার program উল্টো মাপে?", "Print-এর কিছু program bed থেকে মাপে, যেমন PrusaSlicer: সেখানে খাড়া দেয়াল 90°। 45° দুই হিসাবেই একই। কিন্তু 60° এক হিসাবে হলে অন্য হিসাবে 30°।"],
      },
      {
        name: "Bridge আর support",
        title: "আর যদি নিচে একদম কিছু না থাকে?",
        lines: ["দুই দেয়ালের মাঝে ফাঁক, তার ওপর ছাদ। লাইনটা [both:দুই মাথায় ধরা], [one:এক মাথায় ধরা], নাকি নিচে [props:support]?"],
        sliders: { gap: "ফাঁক" },
        after: [
          "দুই মাথায় ধরা হলে লাইনটা দড়ির মতো টান হয়ে থাকে: এটা একটা <b>bridge</b>। 5 mm পর্যন্ত পরিষ্কার, তার বেশি হলে একটু ঝোলে। এক মাথায় ধরা হলে টান দেওয়ার কিছু নেই, তাই লাইনটা পড়ে যায়।",
          "<b>Support</b> মানে নিচে একটা হালকা মাচা, printer নিজেই বানায়, তুমি পরে ভেঙে ফেলো। তাতে plastic আর সময় যায়, আর যেখানে লেগেছিল সেখানটা খসখসে থাকে।",
        ],
        remember: "দুই মাথায় ধরা লাইন অল্প ফাঁক পার হয়। এক মাথায় ধরা লাইন পারে না।",
      },
      {
        name: "ছোট একটা বদল",
        title: "আকার বদলাও, support বাদ দাও",
        lines: ["বেশির ভাগ support লাগেই না, যদি আকারটা একটু বদলাও। তিনটা জায়গা দেখো: [edge:নিচের ধার], [hole:পাশ থেকে গর্ত], [shelf:তাক]।"],
        after: [
          "<b>নিচের ধার:</b> গোল হলে bed-এর কাছে প্রায় সমান্তরাল হয়ে হাওয়ায় থাকে। তাকে 45°-এ সোজা কেটে দাও: এর নাম <b>chamfer</b>।<br><b>পাশ থেকে গর্ত,</b> খাড়া দেয়ালের ভেতর দিয়ে: তার ছাদটা ঝোলে। ওপরে 45°-এর একটা চূড়া দাও, পানির ফোঁটার মতো: <b>teardrop</b>।<br><b>তাক:</b> নিচে 45°-এর ঢাল দাও। সেটা থেকে যায়, আর তাকটাকে ধরেও রাখে।",
          "ধার আর গর্তে support-এর ওজন প্রায় কিছুই না। কিন্তু ভেঙে তোলা কঠিন, আর তাতে দাগ থেকে যায়।",
        ],
        remember: "যা এক পাশে ঝুলে থাকে, সে যেন খাড়া থেকে 45°-এর বেশি না হেলে।",
        aside: ["Holder-টা পাশের ওপর print করলে তার গর্তগুলো?", `তখন সব গর্তই খাড়া দেয়ালে। Shaft-এর 8 mm-এর গর্তটা teardrop হোক, ছোট screw-এর গর্তগুলোর ছাদ এমনিতেই অল্প ফাঁক। আর গর্ত আঁকার চেয়ে একটু ছোট বেরোয়: সেটা <a href="${FITS}?bn">fits and tolerances-এর</a> কথা।`],
      },
      {
        name: "আস্ত লাইন",
        title: "দেয়াল কত মোটা আঁকবে?",
        lines: ["সাধারণ nozzle 0.4 mm চওড়া। তার লাইনটা একটু চ্যাপ্টা হয়, তাই হয় 0.45 mm চওড়া। দেয়াল হলো পাশাপাশি আস্ত আস্ত লাইন, আর printer লাইনকে অর্ধেক করতে পারে না। এমন একটা মাপ খোঁজো যেখানে ফাঁক থাকে না:"],
        sliders: { wall: "দেয়াল" },
        replies: {
          thin: "একটা লাইনও ধরে না। Printer এই দেয়াল বাদ দেয়, print-এ সেটা থাকেই না।",
          gap: "মাঝখানে একটা ফাঁক থাকে, আরেকটা লাইনের জন্য বেশি সরু। দেয়ালটা যেন দুটো আলাদা পাতলা দেয়াল।",
          right: "হ্যাঁ। আস্ত লাইন, ফাঁক নেই: 0.45, 0.9, 1.35, 1.8 আর এভাবে।",
        },
        right: "right",
        remember: "দেয়াল আঁকো আস্ত আস্ত লাইনের মাপে: লাইনের সংখ্যা × 0.45 mm।",
        aside: ["কয়টা লাইন লাগে?", "এক লাইনের দেয়াল শুধু একটা চামড়া। Prusa-র তৈরি setting-এ কম করে দুটো। যে part load নেয়, আমরা তাতে চারটা বা বেশি নিই: একজনের test-এ hook দুই লাইনে ধরেছে প্রায় 20 kg, চার লাইনে 33 kg। Holder-এর 3 mm-এ ছয়টা লাইন ধরে: 6 × 0.45 = 2.7 mm, একটু ফাঁক থাকে। তাই 2.7 আঁকলে আরো ভালো হতো।", "নতুন কিছু program লাইনকে একটু চওড়া বা সরু করে ফাঁকটা ভরে দেয়। শেষ screen-এ দেখবে কীভাবে সেটা আগেই জানা যায়।"],
      },
      {
        name: "Plastic কোথায় দেবে",
        title: "মোটা দেয়াল, না ভরা ভেতর?",
        lines: [`<a href="${BENDING}?bn">Bending-এর</a> হাতটা, 200 mm লম্বা, এক মাথা থেকে দেখা। বাইরে কয়েক লাইনের দেয়াল। ভেতরে একটা জাল, এর নাম <b>infill</b>। 15% মানে ভেতরের জায়গার 15% plastic, বাকিটা হাওয়া।`],
        ask: "কোন হাতটা বেশি stiff?",
        options: ["বাঁয়েরটা: অনেক infill", "ডানেরটা: মোটা দেয়াল", "দুটো সমান"],
        right: 1,
        replies: [
          "না, ডানেরটা, আর সে হালকাও। আমাদের হিসাবে সে 27 g-এ নিরেট হাতের 82% stiff। বাঁয়েরটা 31 g-এ 75%। Bending-এ কাজ করে মাঝখান থেকে দূরের plastic, আর infill থাকে মাঝখানে।",
          "ঠিক, আর সে হালকাও। আমাদের হিসাবে সে 27 g-এ নিরেট হাতের 82% stiff। বাঁয়েরটা 31 g-এ 75%। Bending-এ কাজ করে মাঝখান থেকে দূরের plastic, আর infill থাকে মাঝখানে।",
          "না, ডানেরটা বেশি stiff, আর হালকাও। আমাদের হিসাবে সে 27 g-এ নিরেট হাতের 82% stiff। বাঁয়েরটা 31 g-এ 75%। Bending-এ কাজ করে মাঝখান থেকে দূরের plastic, আর infill থাকে মাঝখানে।",
        ],
        remember: "Part-টা আরো stiff চাও? আগে দেয়ালে লাইন বাড়াও, infill পরে।",
        aside: ["তাহলে infill কেন?", "সে ছাদকে ধরে রাখে, যাতে ওপরের layer-কে লম্বা bridge হতে না হয়। Prusa বলে, 10 থেকে 15%-ই বেশির ভাগ সময় যথেষ্ট। দুই লাইনের দেয়াল আর 15% infill-এর হাত মাত্র 18 g, নিরেট হাতের 50 g-এর পাশে, আর তবু তার 57% stiff।"],
      },
      {
        name: "প্রথম layer",
        title: "সবচেয়ে নিচের layer",
        lines: ["প্রথম layer-কে আটকে থাকতে হয়, তাই bed-এ যেন তেল বা আঙুলের ছাপ না থাকে। তবু সেখানে দুটো গোলমাল হয়। কাটা দাগ তোমার নকশা।"],
        after: [
          "[foot:হাতির পা]: nozzle প্রথম layer-টাকে bed-এ চেপে দেয়, তাই সেটা একটু বাইরে বেরোয়। তখন part-টা গর্তে বা অন্য part-এর পাশে বসে না। এর ওষুধ নিচে আধা mm-এর মতো একটা [chamfer:chamfer]।",
          "[lift:কোনা ওঠা], মানে <b>warping</b>: plastic ঠান্ডা হলে ছোট হয়। ওপরের layer-গুলো ভেতরের দিকে টানে, আর বড় সমান part-এর কোনা উঠে যায়। এর ওষুধ [brim:brim]: প্রথম layer-এ চারপাশে একটা পাতলা পাড়, কম করে 3 mm চওড়া, পরে ছিঁড়ে ফেলো।",
        ],
        remember: "নিচের ধারে ছোট chamfer দাও, আর বড় সমান part-এ brim।",
      },
      {
        name: "সরু খুঁটি",
        title: "একা দাঁড়ানো খুঁটি",
        lines: ["Robot-এর হাতের ওপর 8 mm মোটা একটা axle দাঁড়িয়ে, মানে চাকার রড। হাত থেকে 20 mm ওপরে একটা load তাকে পাশে টানে। বানাও [one:একসাথে], [split:দুই টুকরোয়], বা [bolt:steel-এর bolt] দিয়ে:"],
        after: [
          "একসাথে print করলে হাতটা ভালো শোয়, কিন্তু খুঁটির layer-গুলো ছোট ছোট গোল চাকতি। 43 N-এ সবচেয়ে নিচেরটা খুলে যায়।",
          "তাই part-টা কেটে দুই করো, যাতে প্রতিটা নিজের মতো ভালো করে শোয়। শুইয়ে print করা খুঁটিটা হাতের গর্তে আঠা দিয়ে বসাও। সে ধরে 128 N, তিন গুণ। Steel-এর bolt আরো অনেক বেশি।",
        ],
        remember: "একটা part সব দিকে ভালো শোয় না? কেটে দুই টুকরো করো।",
      },
      {
        name: "Screw আর layer",
        title: "Screw layer ছেঁড়ে, না চেপে ধরে?",
        lines: [
          `<a href="${SCREWS}?bn">Insert</a> হলো পিতলের thread, গরম করে plastic-এ বসানো, অনেক সময় ছোট একটা খুঁটিতে। তিনভাবে screw লাগাও:`,
          "[insert:Insert-এ]: screw খুঁটিটাকে ওপরে টানে, আর layer-গুলো আলাদা হয়ে যায়।<br>[between:পাশ থেকে]: screw দুই layer-এর মাঝে ঢোকে, কাঠে কুড়ালের মতো, আর part-টা চিরে দেয়।<br>[through:এপার ওপার]: bolt-এর মাথা আর nut layer-গুলোকে একসাথে চেপে ধরে।",
        ],
        after: ["Insert চাইলে তার চারপাশে দেয়ালে বেশি লাইন দাও, আর তার খুঁটিটা part-এর কোনো দেয়ালের সাথে জোড়া আঁকো, যাতে একা না দাঁড়ায়। বড় টান যেখানে, সেখানে bolt এপার ওপার।"],
        remember: "Screw যেন layer-কে চেপে ধরে, টেনে আলাদা না করে।",
      },
      {
        name: "Preview পড়া",
        title: "Print করার আগে সব দেখে নাও",
        lines: ["যে program তোমার part-কে layer-এ কাটে, তার নাম <b>slicer</b>। তার <b>preview</b> প্রতিটা layer আগেই দেখায়। পাশের ওপর রাখা holder 36 mm উঁচু: 36 ÷ 0.2 = 180 layer।"],
        sliders: { layer: "Layer" },
        after: [
          "নকশায় কিছু আছে, কিন্তু সেখানে লাইন নেই? Printer সেটা বাদ দেবে, যেমন এই 0.3 mm-এর পাতলা কিনারা: একটা লাইনই 0.45 mm চওড়া। ধূসর হলো support, এখানে shaft-এর গোল গর্তে। সাদা মানে ফাঁকা।",
          "সে সময় আর গ্রামও বলে, এখানে প্রায় 6 g। Layer 0.3 mm উঁচু হলে লাগে মাত্র 120টা। কিন্তু hook-এর test-এ সেগুলো ধরেছে 0.2 mm-এর মাত্র অর্ধেক।",
        ],
        remember: "Preview-তে যা নেই, print-এও তা থাকবে না।",
        sources: [
          `Layer বরাবর 51 MPa, দুই layer-এর মাঝে 17 MPa ("interlayer adhesion", তাদের নিজের পদ্ধতিতে মাপা), 1.24 g/cm³: <a href="${PLA}">Prusament PLA</a>।`,
          `মাপা: hook, শোয়ানো আর দাঁড়ানো, 0.3 mm-এর layer: <a href="${HOOKS}">CNC Kitchen</a>। দেয়ালে দুই আর চার লাইন: <a href="${WALLS}">একই জায়গা</a>।`,
          `0.45 mm-এর লাইন, 45 থেকে 60°, chamfer: <a href="${MODELING}">Prusa</a>, <a href="${SUPPORT}">support</a>, <a href="${INFILL}">infill</a> আর <a href="${BRIM}">brim</a>। 5 mm-এর bridge, হাতির পা: <a href="${HUBS}">Protolabs Network</a>। <a href="${TEARDROP}">Teardrop</a>: Pollen AM।`,
          "এই page হিসাব করে: holder আর খুঁটির N, লাইনের %, হাতের ওজন আর stiffness, support-এর গ্রাম।",
          "ধরে নেওয়া: part নিরেট, যেখানে অন্য কিছু বলা নেই। Infill যতটা জায়গা ভরে, ততটাই stiff। Support 15% ভরা। Chamfer-এর আধা mm-ও। কতটা ঝোলে, বেরোয় বা ওঠে, সেটা আন্দাজে আঁকা।",
        ],
      },
    ],
    practice: [
      {
        name: "Hook",
        ask: "এই hook-এ একটা ব্যাগ ঝুলবে। Bed-এ কীভাবে রাখবে?",
        how: "ভাবো ব্যাগটা কোথায় টানবে, আর সেখানে layer কোন দিকে যাবে।",
        options: ["দাঁড় করিয়ে, যেভাবে ঝুলবে", "শুইয়ে", "যেকোনোভাবে, infill 100% দিলেই হলো"],
        right: 1,
        replies: [
          "না। তখন layer-গুলো ডাঁটাটাকে আড়াআড়ি কাটে, আর ব্যাগ তাদের একটা থেকে আরেকটাকে টেনে আলাদা করে। শুইয়ে দিলে প্রতিটা layer একটা আস্ত hook।",
          "ঠিক। প্রতিটা layer একটা আস্ত hook, আর টান layer বরাবর যায়।",
          "না। 100% infill-এও দুই layer-এর মাঝের জোড়া দুর্বলই থাকে: 51-এর জায়গায় 17 MPa। দাঁড় করালে সে ওখানেই ছিঁড়বে। শুইয়ে দাও।",
        ],
      },
      {
        name: "চার লাইনের দেয়াল",
        ask: "একটা দেয়ালে ঠিক চারটা লাইন চাই, nozzle 0.4 mm। কত mm মোটা আঁকবে?",
        how: "একটা লাইন কতটা চওড়া হয়, সেটা nozzle-এর মাপ নয়।",
        unit: "mm",
        replies: {
          right: "ঠিক। 4 × 0.45 = 1.8 mm। চারটা আস্ত লাইন, মাঝখানে ফাঁক নেই।",
          nozzle: "এটা nozzle-এর চওড়া দিয়ে হিসাব। কিন্তু লাইন চ্যাপ্টা হয়ে একটু চওড়া হয়: 0.45 mm। 1.6 mm-এ চতুর্থ লাইনটা আর ধরবে না।",
          layer: "এটা layer-এর উচ্চতা দিয়ে হিসাব, 0.2 mm। লাইন কতটা চওড়া, সেটা নাও: 0.45 mm।",
          point: "দশমিকের জায়গাটা দেখো: 0.45 mm চারবার।",
          wrong: "না। একটা লাইন 0.45 mm চওড়া। চারটা পাশাপাশি।",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "তাক",
        ask: "একটা দেয়াল থেকে তাক বেরিয়ে আছে, 20 mm। কোন বদলে আর support লাগবে না?",
        how: "দেখো প্রতিটা লাইনের নিচে কী থাকে, তাকের একদম শেষ মাথা পর্যন্ত।",
        options: ["নিচে বড় গোল fillet", "নিচে 45°-এর সোজা ঢাল", "তাকটা অর্ধেক পাতলা"],
        right: 1,
        replies: [
          "না। দেয়ালের কাছে fillet খাড়া, সেখানে ঠিক আছে। কিন্তু শেষ মাথার দিকে সে প্রায় সমান্তরাল হয়ে যায়, আর সেখানে লাইনগুলো হাওয়ায়। সোজা 45°-এর ঢাল শেষ পর্যন্ত নিজেকে ধরে।",
          "ঠিক। ঢালের প্রতিটা লাইনের অর্ধেকের বেশি নিচেরটার ওপর, একদম শেষ মাথা পর্যন্ত। আর তাকটাও শক্ত হয়।",
          "না। পাতলা হলেও তার প্রথম layer 20 mm হাওয়ায়, আর শুধু এক মাথায় ধরা। নিচে 45°-এর ঢাল দাও।",
        ],
      },
      {
        name: "ভাঙা হাত",
        ask: "একটা print করা হাত ভেঙে গেছে। ভাঙা মুখটা মসৃণ আর সমান। এবার কী করবে?",
        how: "Learn-এর প্রথম screen-এর hook-গুলোর কথা ভাবো। তাদের ভাঙা মুখ কেমন ছিল?",
        options: ["Infill বাড়াব", "দেয়ালে লাইন বাড়াব", "Bed-এ অন্যভাবে শোয়াব"],
        right: 2,
        replies: [
          "না। মসৃণ মুখ মানে সে দুই layer-এর মাঝে খুলে গেছে। ভেতরে বেশি plastic দিলেও জোড়াটা সেখানেই থাকে। এমনভাবে শোয়াও যাতে layer হাতের লম্বালম্বি যায়।",
          "এতে একটু বেশি ধরবে, কিন্তু আবার একই জায়গায় খুলবে। মসৃণ মুখ মানে সে দুই layer-এর মাঝে ছিঁড়েছে। আগে এমনভাবে শোয়াও যাতে layer হাতের লম্বালম্বি যায়। তারপর দেয়াল।",
          "ঠিক। মসৃণ মুখ মানে সে দুই layer-এর মাঝে খুলে গেছে। শোয়ালে layer হাতের লম্বালম্বি যায়। তার পরেও না হলে দেয়ালে লাইন বাড়াও।",
        ],
      },
    ],
    build: [
      {
        name: "যা লাগবে",
        title: "Printer লাগবে না",
        lines: [
          "Carton দিয়ে তুমি একটা layer-এর জোড়া বানাবে আর ছিঁড়ে দেখবে। তারপর card দিয়ে bridge। এগুলো print নয়, শুধু তার মতো, কিন্তু কারণটা একই।",
          "শেষে দুটো ধাপ শুধু যদি চাও: একটা slicer, সেটা বিনা পয়সার, আর যার printer আছে তার জন্য তিনটা ছোট টুকরো।",
          "এই Build আমরা ভেবে আর হিসাব করে বানিয়েছি, নিজেরা করে দেখিনি। অন্য কিছু হলে Feedback-এ লেখো।",
        ],
      },
      {
        name: "দুটো bar",
        title: "আস্ত একটা bar, আর জোড়া দেওয়া একটা",
        lines: ["জোড়াটা হবে দুই layer-এর মাঝখানটার মতো। তাই আঠা যেন carton-এর চেয়ে দুর্বল হয়: শুধু ছোট একটা ফোঁটা। ব্যাগ bar-কে বাঁকাবে, আর তাতে ওপরের পাশে টান পড়ে।"],
        ticks: [
          "Carton থেকে 15 mm চওড়া ফালি কাটো: পাঁচটা 120 mm লম্বা, দশটা 60 mm।",
          "লম্বা পাঁচটা একটার ওপর একটা লাগাও, পুরো গায়ে আঠা দিয়ে: আস্ত bar।",
          "ছোটগুলো একইভাবে লাগাও: পাঁচটা করে দুটো আধা bar।",
          "আধা দুটো মাথায় মাথায় জোড়ো, মটরদানার মতো এক ফোঁটা আঠায়, টেবিলে সোজা রেখে। সব এক ঘণ্টা শুকাও।",
        ],
        ask: "দুটোতেই একই পানি ঝুলবে। কোনটা আগে ভাঙবে?",
        options: ["আস্তটা", "জোড়া দেওয়াটা", "দুটো একসাথে"],
        right: 1,
        replies: [
          "আমরা উল্টোটা ভাবি। আস্তটায় প্রতিটা ফালি টান বরাবর একটানা যায়, যেমন print-এ লাইন। জোড়া দেওয়াটায় টান যায় শুধু অল্প একটু আঠার ভেতর দিয়ে। পরের ধাপে দেখো।",
          "আমরাও তাই ভাবি, আর ঠিক জোড়াটায়। সেখানে টান যায় শুধু অল্প একটু আঠার ভেতর দিয়ে, যেমন দুই layer-এর মাঝে। পরের ধাপে দেখো।",
          "মাপ একই, carton-ও একই, কিন্তু একটার মাঝে জোড়া আছে। আমরা ভাবি সেটা আগে খুলবে। পরের ধাপে দেখো।",
        ],
      },
      {
        name: "ছেঁড়ো",
        title: "পানি ঝোলাও, আর লেখো",
        lines: ["আগে ধাপগুলো করো। তারপর বসাও কত g-তে জোড়াটা খুলেছে।"],
        warning: "নিচে তোয়ালে, পা দূরে, আর কখনো 500 g-এর বেশি নয়।",
        ticks: [
          "আস্ত bar-টা টেবিলে রাখো, 80 mm বাইরে, বাকিটার ওপর দুটো ভারী বই।",
          "মাথা থেকে 10 mm ভেতরে ব্যাগটা বাঁধো, তার ভেতরে কাপ। অল্প অল্প করে পানি ঢালো, 500 ml পর্যন্ত। 1 ml মানে 1 g।",
          "একইভাবে অন্য bar-টা। জোড়া খুলে গেলে থামো।",
        ],
        sliders: { seam: "জোড়া খুলেছে" },
        after: [
          "আস্তটা 500 g ধরে রাখল? তাহলে সে জোড়ার অন্তত 500 ÷ {seam} = {times} গুণ শক্ত। Prusament-এর PLA-র print-এ সেটা 51 ÷ 17 = 3 গুণ।",
        ],
        remember: "Print একটা শিকলের মতো। তার সবচেয়ে দুর্বল আংটা দুই layer-এর মাঝখানে।",
        aside: ["জোড়া খুলল না, carton ছিঁড়ল?", "তাহলে আঠা carton-এর চেয়ে শক্ত ছিল। প্রতিটা printer ঠিক এটাই চায়, কিন্তু পুরো পারে না। আরো কম আঠা দিয়ে আবার করো।"],
      },
      {
        name: "Bridge আর overhang",
        title: "এক মাথা ছেড়ে দাও",
        ticks: [
          "পাতলা card থেকে একটা ফালি কাটো, 20 mm চওড়া, 120 mm লম্বা।",
          "সমান উঁচু দুই গাদা বইয়ের মাঝে 80 mm ফাঁক রাখো, ফালিটা ওপরে শোয়াও। মাঝখানে একটা coin। কতটা নামল, ruler দিয়ে দেখো।",
        ],
        ask: "এবার একই ফালি শুধু এক মাথায় ধরা, 80 mm বাইরে, coin শেষ মাথায়। আগে বলো: কত গুণ নামবে?",
        options: ["2 গুণ", "4 গুণ", "16 গুণ"],
        right: 2,
        replies: [
          "আরো অনেক বেশি: 16 গুণ। Bending-এর lesson-এ দুই মাথা ধরা bar নেমেছিল 16 ভাগের এক ভাগ। এখন এক গাদা বই সরাও, আর ফালির ওপর একটা বই চাপা দিয়ে দেখো। ফালি এত খাড়া হয়ে ঝুললে ঠিক ঠিক 16 গুণ হয় না, তবে অনেক বেশি নামবেই।",
          "আরো বেশি: 16 গুণ। Bending-এর lesson-এ দুই মাথা ধরা bar নেমেছিল 16 ভাগের এক ভাগ। এখন এক গাদা বই সরাও, আর ফালির ওপর একটা বই চাপা দিয়ে দেখো। ফালি এত খাড়া হয়ে ঝুললে ঠিক ঠিক 16 গুণ হয় না, তবে অনেক বেশি নামবেই।",
          "ঠিক। Bending-এর lesson-এ দুই মাথা ধরা bar নেমেছিল 16 ভাগের এক ভাগ। এখন এক গাদা বই সরাও, আর ফালির ওপর একটা বই চাপা দিয়ে দেখো। ফালি এত খাড়া হয়ে ঝুললে ঠিক ঠিক 16 গুণ হয় না, তবে অনেক বেশি নামবেই।",
        ],
        remember: "একই লম্বায় bridge অনেক কম নামে, এক মাথায় ধরা জিনিস অনেক বেশি। Print-এর লাইনেও তাই।",
      },
      {
        name: "ইচ্ছে হলে: slicer",
        title: "ইচ্ছে হলে: একটা cube কাটো",
        lines: [`Printer ছাড়াই চলে। <a href="${PRUSASLICER}">PrusaSlicer</a> আর <a href="${ORCASLICER}">OrcaSlicer</a> দুটোই বিনা পয়সার, যেকোনো একটা নাও। Click-গুলো আমরা চেষ্টা করে দেখিনি। Button অন্যরকম হলে, কী দেখার কথা সেটা ধরে এগোও।`],
        ticks: [
          "Program খোলো, আর যেকোনো printer বেছে নাও যার nozzle 0.4 mm। Layer-এর উচ্চতা 0.20 mm করো। ফাঁকা একটা bed দেখার কথা।",
          "Bed-এ right click করে একটা তৈরি আকার যোগ করো, box বা cube। তার মাপ করো 20 × 20 × 20 mm। Bed-এর ওপর একটা cube দেখার কথা।",
        ],
        ask: "Slice চাপার আগে বলো: কয়টা layer হবে?",
        unit: "layer",
        replies: {
          right: "ঠিক, 20 ÷ 0.2 = 100। এবার Slice লেখা button-টা চাপো। Cube-টা লাইনে ভরা দেখার কথা। পাশের slider টেনে নিচে নামো: বাইরে দেয়াল, ভেতরে infill। আর সময় আর গ্রাম পড়ো, নিরেট cube হতো প্রায় 10 g।",
          ten: "দশমিকের জায়গাটা দেখো। প্রতিটা layer 0.2 mm, আর cube 20 mm উঁচু।",
          width: "এটা লাইনের চওড়া দিয়ে হিসাব। Layer গোনে উচ্চতা: 0.2 mm।",
          times: "গুণ নয়, ভাগ: 20 mm-এ 0.2 mm কতবার ধরে?",
          wrong: "না। 20 mm উঁচু, প্রতিটা layer 0.2 mm। কতবার ধরে?",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "Printer থাকলে",
        title: "Printer থাকলে: তিনটা ছোট টুকরো",
        warning: "রাতে বা খালি বাসায় কখনো print চালিও না। Nozzle আর bed-এ হাত পোড়ে, আর ধোঁয়া খারাপ: ঘরে বাতাস চলতে দাও, সেখানে ঘুমিও না।",
        ticks: [
          "<b>পাঁচটা হেলানো দেয়াল,</b> খাড়া থেকে 30, 40, 50, 60 আর 70°, support ছাড়া। নিচ থেকে দেখো: কোন angle থেকে ধার খসখসে? সেটাই তোমার printer-এর সীমা।",
          "<b>Bridge:</b> 5, 10, 20 আর 30 mm ফাঁকের ওপর ছাদ। কোনটায় লাইন ঝুলতে শুরু করে?",
          "<b>দুটো একই bar,</b> 60 × 6 × 3 mm, একটা শোয়ানো, একটা দাঁড় করানো, brim সহ। কাপড়ে জড়িয়ে হাতে ভাঙো। দাঁড়ানোটার মুখ মসৃণ হওয়ার কথা, শোয়ানোটার এবড়োখেবড়ো।",
        ],
        after: ["তিনটাই CAD-এ আঁকো, যেমন সেই lesson-এ। Slicer-এর সময় আর গ্রাম আগে লিখে রাখো, পরে মেলাও।"],
        remember: "অন্যের সংখ্যা দিয়ে শুরু করো, আর নিজের printer-এর সংখ্যা দিয়ে part আঁকো।",
      },
    ],
  },
  en: {
    title: "Design for 3D printing",
    names: {
      along: "pulled along its layers", across: "pulled across its layers", now: "now {n} MPa", torn: "torn at {n} MPa", foot: "foot", plate: "plate", insert: "insert", ten_times: "The layers are drawn 10 times as thick", layer_n: "layer {n}",
      lies_stand: "On the bed: standing on its foot", lies_flat: "On the bed: flat on its plate", lies_side: "On the bed: on its side", was_stand: "On the robot, printed standing", was_flat: "On the robot, printed flat on its plate", was_side: "On the robot, printed on its side",
      tears_plate: "the plate tears", tears_foot: "the foot tears",
      clean: "comes out clean", rough: "the edge gets rough", droops: "it droops", enlarged: "two lines, enlarged",
      spans: "{n} mm: clean", sags: "{n} mm: sags a little", falls: "nothing to hold on to: it falls", thrown: "{n} g of support, thrown away later",
      before: "before", after: "after the change", support: "support {n} g", none: "needs no support", stays: "{n} g of slope, which stays", higher: "{n} mm higher",
      from_above: "the wall, seen from above", too_thin: "thinner than one line", gap: "lines: {n}, gap {mm} mm", full: "lines: {n}, no gap", four: "4 × 0.45 = 1.8 mm",
      arm_infill: "walls 2 lines, infill 50%", arm_walls: "walls 4 lines, infill 15%", weight: "what the arm weighs", stiffness: "how stiff, next to a solid arm",
      start_foot: "the first layer is squashed and bulges out", start_chamfer: "it bulges, but not beyond your drawing", start_lift: "it cools and shrinks, the corners lift", start_brim: "a wide, thin edge holds it down",
      more_than: "{n} N, and it still holds", snapped: "snapped",
      screw_insert: "the screw pulls the layers apart", screw_through: "the bolt presses the layers together", screw_between: "the screw splits the layers",
      part: "printed so far", this_layer: "this layer alone", fin: "0.3 mm edge", key_wall: "wall", key_props: "support", key_model: "your drawing",
      hook_ask: "a bag will hang from this hook", hook_lies: "each layer is a whole hook", hook_stands: "it tears between two layers",
      shelf_0: "its end is nearly level: it droops", shelf_1: "45°: it carries itself", shelf_2: "thinner, but still in the air",
      broke: "the broken face is smooth and flat", arm_again: "it breaks in the same place again", arm_holds: "the layers run along it now: it holds",
      whole: "whole strips", seam: "with a seam", held_both: "held at both ends", held_one: "held at one end", cube: "a cube of 20 mm", count: "{n} layers", fewer: "drawn with fewer layers than it has", fan: "leaning walls: 30° to 70°", spans_piece: "bridges: 5 to 30 mm", bars_piece: "two equal bars",
    },
    kit: { carton: ["Thick carton", "of a parcel, about 3 mm"], glue: ["Glue stick, scissors", "and a ruler"], bag: ["Cup, water, light bag", "thread, a towel below"], books: ["Four heavy books", "thin card, a coin"] },
    learn: [
      {
        name: "Layer upon layer",
        title: "A print is a stack of layers",
        lines: [
          `The holder from <a href="${CAD}?en">the lesson on CAD</a> is going to be printed. A printer melts plastic and lays it down as a line, out of a hot tip, the <b>nozzle</b>. Line beside line makes a <b>layer</b>, 0.2 mm high. The next one goes on top. Under it all is a flat plate, the <b>bed</b>.`,
          "Watch it [print:being printed]. Then [pull:pull] two equal pieces, one along its layers and one across.",
        ],
        after: ["Within a line the plastic is one piece. But between two layers a hot line has only melted a little into a cooler one. So PLA bears 51 MPa along its layers, and only 17 between two of them, a third. Prusament, who makes it, has measured both. Somebody else broke dozens of printed hooks: across the layers all bore less than half. Their broken faces were smooth and flat, right between two layers."],
        remember: "a print is strong along its layers and weak between them.",
      },
      {
        name: "Three ways to lie",
        title: "How should it lie on the bed?",
        lines: [
          "In the robot a load will pull at the hole for the shaft, the way the arrow points. But to print the holder you may turn it as you like: [stand:standing on its foot], [flat:flat on its plate], or [side:on its side]. The layers are always level with the bed, and afterwards they stay in the part.",
        ],
        ask: "Which one bears the most?",
        options: ["Standing", "Flat on its plate", "On its side"],
        right: 2,
        replies: [
          "No. When it stands, the layers cut across the plate, so the plate tears between two of them, at 75 N. Flat on its plate the foot points up, so now the foot tears, at 55 N. On its side each layer is a whole L, and it bears 165 N. Press the three words again and compare.",
          "No, this one bears the least. The plate is strong now, but the foot points up, so the layers cut across it, and it tears at 55 N. When it stands, the plate tears, at 75 N. On its side each layer is a whole L, and it bears 165 N. Press the three words again and compare.",
          "Right, 165 N. Each layer is a whole L, so the pull runs along the layers everywhere. When it stands, the layers cut across the plate, and it tears at 75 N. Flat on its plate the foot points up, and it tears at 55 N. Press the three words again and compare.",
        ],
        remember: "first think where the part will want to tear. The layers must not cut across there.",
        aside: ["How are the N worked out?", `Like the stress in the arm of <a href="${BENDING}?en">bending</a>: the further away the pull, and the thinner the place, the larger it is. The holder tears where it reaches 17 MPa, or 51 MPa along the layers. The place in the foot is 16.7 mm from the pull, the one in the plate only 12.2, so with the same layers the foot goes first. The part is taken as solid, and the extra stress in the inner corner is left out.`, `Even two prints of the same file do not bear quite the same. So leave some room: <a href="${SAFETY}?en">safety factor</a>.`],
      },
      {
        name: "Out in the air",
        title: "What if a wall leans?",
        lines: ["Each line needs something below it. When a wall leans, each line lies a little further out than the one below. What sticks out into the air like that is called an <b>overhang</b>. Lean the wall. The angle is counted from upright:"],
        sliders: { lean: "It leans by" },
        formula: "{share}% of a line lies on the one below",
        after: ["Up to 45° more than half of each line lies on the one below, so it comes out well. Beyond that the edge begins to droop. Many printers manage 60°. A few reach 75°, with strong fans that cool a line before it droops."],
        remember: "up to 45° from upright, a leaning wall carries itself.",
        aside: ["My program counts the other way?", "Some programs for printing count from the bed, such as PrusaSlicer: there an upright wall has 90°. 45° is the same in both. But 60° in one of them is 30° in the other."],
      },
      {
        name: "Bridge and support",
        title: "And if there is nothing below at all?",
        lines: ["Two walls with a gap, and a roof over it. Is its line [both:held at both ends], [one:held at one end], or does it lie on [props:support]?"],
        sliders: { gap: "Gap" },
        after: [
          "Held at both ends, the line is stretched like a rope: that is a <b>bridge</b>. Up to 5 mm it is clean, a longer one sags a little. Held at one end, there is nothing to stretch it against, so it falls.",
          "<b>Support</b> is a light scaffold below, which the printer makes too and you break off afterwards. It costs plastic and time, and where it touched the part, the part stays rough.",
        ],
        remember: "a line that is held at both ends gets over a small gap. One that is held at one end does not.",
      },
      {
        name: "A small change",
        title: "Change it, and drop the support",
        lines: ["A small change of shape, and most support is not needed. Look at three places: [edge:a lower edge], [hole:a hole from the side], [shelf:a shelf]."],
        after: [
          "<b>A lower edge:</b> when it is round, it is nearly level close to the bed, and hangs in the air. Cut it off straight at 45°: that is a <b>chamfer</b>.<br><b>A hole from the side,</b> through an upright wall: its roof droops. Give it a tip of 45° at the top, like a drop of water: a <b>teardrop</b>.<br><b>A shelf:</b> give it a slope of 45° below, which stays and helps.",
          "In the first two the support weighs next to nothing. But it is hard to break out, and it leaves scars.",
        ],
        remember: "what hangs out on one side must not lean more than 45° from upright.",
        aside: ["And the holes of the holder, when it is printed on its side?", `Then all of them go through upright walls. Make the 8 mm hole for the shaft a teardrop. The roofs of the small holes for screws are short gaps anyway. And a hole comes out a little smaller than it was drawn: that is for <a href="${FITS}?en">fits and tolerances</a>.`],
      },
      {
        name: "Whole lines",
        title: "How thick do you draw a wall?",
        lines: ["The usual nozzle is 0.4 mm wide. Its line is pressed a little flat, so it is 0.45 mm wide. A wall is whole lines side by side, and a printer cannot halve a line. Find a thickness that leaves no gap:"],
        sliders: { wall: "Wall" },
        replies: {
          thin: "Not even one line fits. The printer leaves this wall out, and it is missing in the print.",
          gap: "In the middle a gap is left, too narrow for one more line. The wall is really two thin walls beside each other.",
          right: "Yes. Whole lines and no gap: 0.45, 0.9, 1.35, 1.8 and so on.",
        },
        right: "right",
        remember: "draw a wall in whole lines: the number of lines × 0.45 mm.",
        aside: ["How many lines does it need?", "A wall of one line is only a skin. Prusa's ready settings have at least two. For a part that carries a load we take four or more: somebody's test hooks bore about 20 kg with two, and 33 kg with four. Into the 3 mm of the holder go six lines: 6 × 0.45 = 2.7 mm, and a small gap is left. So 2.7 would have been the better thickness.", "Some newer programs make a line a little wider or narrower and fill the gap that way. On the last screen of Learn you see how to know that beforehand."],
      },
      {
        name: "Where the plastic goes",
        title: "Thick walls, or a full inside?",
        lines: [`The arm from <a href="${BENDING}?en">bending</a>, 200 mm long, seen from its end. Outside it has walls of a few lines. Inside is a grid, called <b>infill</b>. 15% means that 15% of the space inside is plastic, the rest is air.`],
        ask: "Which arm is stiffer?",
        options: ["The left: much infill", "The right: thick walls", "Both the same"],
        right: 1,
        replies: [
          "No, the right one, and it is lighter too. By our sum it is 82% as stiff as a solid arm, at 27 g. The left one weighs 31 g and has 75%. In bending the plastic far from the middle does the work, and infill sits in the middle.",
          "Right, and it is lighter too. By our sum it is 82% as stiff as a solid arm, at 27 g. The left one weighs 31 g and has 75%. In bending the plastic far from the middle does the work, and infill sits in the middle.",
          "No, the right one is stiffer, and it is lighter too. By our sum it is 82% as stiff as a solid arm, at 27 g. The left one weighs 31 g and has 75%. In bending the plastic far from the middle does the work, and infill sits in the middle.",
        ],
        remember: "for a stiffer part first add lines to the walls. Infill comes later.",
        aside: ["Then why is there infill at all?", "It carries the roof, so that the upper layers need not be long bridges. Prusa says that 10 to 15% is enough for most parts. An arm with walls of two lines and 15% infill weighs only 18 g, next to 50 g for a solid one, and still has 57% of its stiffness."],
      },
      {
        name: "The first layer",
        title: "The lowest layer of all",
        lines: ["The first layer has to stick, so the bed must be clean of grease. Two things still go wrong there. The dashed lines are your drawing."],
        after: [
          "[foot:Elephant's foot]: the nozzle presses the first layer onto the bed, so it bulges out a little. Then the part does not go into its place, or not flat against another. The cure is a [chamfer:chamfer] at the bottom, about half a mm.",
          "[lift:Lifted corners], or <b>warping</b>: plastic shrinks as it cools. The upper layers pull inwards, and the corners of a large, flat part come up. The cure is a [brim:brim]: a thin edge all round in the first layer, at least 3 mm wide, which you tear off later.",
        ],
        remember: "a small chamfer at the lower edge, and a brim for large, flat parts.",
      },
      {
        name: "A thin post",
        title: "A post that stands alone",
        lines: ["On a robot's arm stands an axle, the rod for a wheel, 8 mm thick. A load pulls it sideways, 20 mm above the arm. Make it [one:in one piece], [split:in two pieces], or with [bolt:a steel bolt]:"],
        after: [
          "In one piece the arm lies well, but the layers of the post are small round discs. At 43 N the lowest one comes off.",
          "So cut the part in two, and each half can lie as it likes. A post that was printed lying down is glued into a hole of the arm and bears 128 N, three times as much. A steel bolt bears far more.",
        ],
        remember: "a part does not lie well for every pull? Cut it in two.",
      },
      {
        name: "Screws and layers",
        title: "Does the screw tear the layers, or press them?",
        lines: [
          `An <a href="${SCREWS}?en">insert</a> is a thread of brass, melted into the plastic, often into a small post. Put a screw in, in three ways:`,
          "[insert:Into an insert]: the screw pulls the post upwards, and the layers come apart.<br>[between:From the side]: the screw goes in between two layers like an axe into wood, and splits the part.<br>[through:Right through]: the head of the bolt and its nut press the layers together.",
        ],
        after: ["If you want an insert, put more lines into the wall around it, and let its post grow out of a wall of the part, so that it does not stand alone. Where the pull is large, take a bolt right through."],
        remember: "let a screw press the layers together, not pull them apart.",
      },
      {
        name: "Reading a preview",
        title: "Look at all of it before you print",
        lines: ["The program that cuts your part into layers is called a <b>slicer</b>. Its <b>preview</b> shows each layer beforehand. The holder on its side is 36 mm high: 36 ÷ 0.2 = 180 layers."],
        sliders: { layer: "Layer" },
        after: [
          "Something in your drawing has no line? The printer leaves it out, like this thin edge of 0.3 mm: a line is 0.45 mm wide. Grey is support, here in the shaft's round hole. White is air.",
          "It also tells the time and the grams, here about 6 g. With layers 0.3 mm high there are only 120, but in the test with the hooks they bore only half of what those of 0.2 mm did.",
        ],
        remember: "what is missing in the preview will be missing in the print.",
        sources: [
          `51 MPa along the layers, 17 MPa between them (“interlayer adhesion”, measured in a way of their own), 1.24 g/cm³: <a href="${PLA}">Prusament PLA</a>.`,
          `Measured: hooks printed lying and standing, and layers of 0.3 mm: <a href="${HOOKS}">CNC Kitchen</a>. Walls of two and of four lines: <a href="${WALLS}">the same place</a>.`,
          `Lines of 0.45 mm, 45 to 60°, the chamfer: <a href="${MODELING}">Prusa</a>, also on <a href="${SUPPORT}">support</a>, <a href="${INFILL}">infill</a> and the <a href="${BRIM}">brim</a>. Bridges of 5 mm, elephant's foot: <a href="${HUBS}">Protolabs Network</a>. <a href="${TEARDROP}">Teardrop</a>: Pollen AM.`,
          "This page computes the N of the holder and the post, the % of a line, the weight and stiffness of the arm, and the grams of support.",
          "Assumed: parts are solid where nothing else is said. Infill is as stiff as the share of space that it fills. Support is 15% full. The half mm of the chamfer too. How far something droops, bulges or lifts is drawn by guess.",
        ],
      },
    ],
    practice: [
      {
        name: "A hook",
        ask: "A bag will hang from this hook. How do you lay it on the bed?",
        how: "Think where the bag will pull, and which way the layers will run there.",
        options: ["Standing, the way it will hang", "Lying on its side", "Any way, if the infill is 100%"],
        right: 1,
        replies: [
          "No. Then the layers cut across its stem, and the bag pulls one of them off the other. When it lies, each layer is a whole hook.",
          "Right. Each layer is a whole hook, and the pull runs along the layers.",
          "No. Even with 100% infill the joint between two layers stays weak: 17 MPa instead of 51. Printed standing, it will tear there. Lay it down.",
        ],
      },
      {
        name: "A wall of four lines",
        ask: "A wall should have exactly four lines, with a nozzle of 0.4 mm. How many mm thick do you draw it?",
        how: "A line does not come out as wide as the nozzle.",
        unit: "mm",
        replies: {
          right: "Right. 4 × 0.45 = 1.8 mm. Four whole lines, and no gap in the middle.",
          nozzle: "That is computed with the width of the nozzle. But the line is pressed flat and gets a little wider: 0.45 mm. Into 1.6 mm the fourth line does not fit.",
          layer: "That is computed with the height of a layer, 0.2 mm. Take the width of a line: 0.45 mm.",
          point: "Look at the decimal point: 0.45 mm, four times.",
          wrong: "No. One line is 0.45 mm wide. Four of them lie side by side.",
          empty: "Write a number.",
        },
      },
      {
        name: "A shelf",
        ask: "A shelf sticks 20 mm out of a wall. Which change means that it needs no support?",
        how: "Look at what lies below each line, right to the end of the shelf.",
        options: ["A large round fillet below", "A straight slope of 45° below", "A shelf half as thick"],
        right: 1,
        replies: [
          "No. Close to the wall the fillet is steep, and there it is fine. But towards the end it becomes nearly level, and there the lines hang in the air. A straight slope of 45° carries itself to the end.",
          "Right. More than half of each line lies on the one below, right to the end. And the shelf gets stronger too.",
          "No. However thin it is, its first layer still hangs 20 mm out in the air, held at one end only. Give it a slope of 45° below.",
        ],
      },
      {
        name: "A broken arm",
        ask: "A printed arm has broken. The broken face is smooth and flat. What do you do now?",
        how: "Think of the hooks on the first screen of Learn. What did their broken faces look like?",
        options: ["More infill", "More lines in the walls", "Lay it on the bed another way"],
        right: 2,
        replies: [
          "No. A smooth face means that it came apart between two layers. With more plastic inside, the joint is still in the same place. Lay it so that the layers run along the arm.",
          "It would bear a little more, and come apart in the same place again. A smooth face means that it tore between two layers. First lay it so that the layers run along the arm. The walls come after that.",
          "Right. A smooth face means that it came apart between two layers. Lay it down, and the layers run along the arm. If that is still not enough, add lines to the walls.",
        ],
      },
    ],
    build: [
      {
        name: "What you need",
        title: "You need no printer",
        lines: [
          "Out of carton you make a joint like the one between two layers, and tear it. Then a bridge out of card. They are no prints, only something like them, but the reason is the same.",
          "At the end come two steps that you do only if you like: a slicer, which costs nothing, and three small pieces for those who have a printer.",
          "We worked this part out by thinking and by sums, and have not done it ourselves. If something turns out differently, write it under Feedback.",
        ],
      },
      {
        name: "Two bars",
        title: "One bar whole, one with a seam",
        lines: ["The seam stands for the place between two layers. So its glue must be weaker than the carton: only a dab. The bag will bend the bars, which pulls at their upper side."],
        ticks: [
          "Cut strips of carton 15 mm wide: five 120 mm long, ten 60 mm long.",
          "Glue the five long ones on top of each other, all over: the whole bar.",
          "Glue the short ones in the same way, to two half bars of five.",
          "Join the halves end to end with a dab of glue as large as a pea, straight on the table. Let all dry for an hour.",
        ],
        ask: "The same water hangs from both. Which breaks first?",
        options: ["The whole one", "The one with the seam", "Both at once"],
        right: 1,
        replies: [
          "We expect the opposite. In the whole one each strip runs along the pull without a break, like the lines of a print. In the other the pull goes through a little glue only. See for yourself in the next step.",
          "We think so too, and right at the seam. There the pull goes through a little glue only, as between two layers. See for yourself in the next step.",
          "They have the same size and the same carton, but one of them has a seam. We expect that to open first. See for yourself in the next step.",
        ],
      },
      {
        name: "Tear them",
        title: "Hang water on them",
        lines: ["Do the steps, then set where the seam opened."],
        warning: "A towel below, feet away, never more than 500 g.",
        ticks: [
          "Lay the whole bar on the table, 80 mm out, two heavy books on the rest.",
          "Tie the bag with the cup 10 mm from the tip. Pour in water slowly, up to 500 ml. 1 ml is 1 g.",
          "The same with the other bar. Stop when the seam opens.",
        ],
        sliders: { seam: "The seam opened at" },
        after: [
          "Did the whole one hold 500 g? Then it is at least 500 ÷ {seam} = {times} times as strong. In a print of PLA it is 51 ÷ 17 = 3 times.",
        ],
        remember: "a print is like a chain. Its weakest link lies between two layers.",
        aside: ["The seam held, and the carton tore?", "Then the glue was stronger than the carton. That is just what every printer would like, and never quite gets. Do it again with less glue."],
      },
      {
        name: "Bridge and overhang",
        title: "Let go of one end",
        ticks: [
          "Cut a strip out of thin card, 20 mm wide and 120 mm long.",
          "Make two piles of books of the same height, 80 mm apart, and lay the strip across. Put a coin in the middle. See with the ruler how far it sinks.",
        ],
        ask: "Now the same strip is held at one end only, 80 mm stick out, and the coin lies at the tip. Say it first: how many times as far does it sink?",
        options: ["2 times", "4 times", "16 times"],
        right: 2,
        replies: [
          "Much further: 16 times. In the lesson on bending a bar held at both ends sank a sixteenth as far. Now take one pile away, lay a book on the end of the strip, and look. A strip that hangs so steeply does not sink exactly 16 times as far, but still much further.",
          "Further still: 16 times. In the lesson on bending a bar held at both ends sank a sixteenth as far. Now take one pile away, lay a book on the end of the strip, and look. A strip that hangs so steeply does not sink exactly 16 times as far, but still much further.",
          "Right. In the lesson on bending a bar held at both ends sank a sixteenth as far. Now take one pile away, lay a book on the end of the strip, and look. A strip that hangs so steeply does not sink exactly 16 times as far, but still much further.",
        ],
        remember: "of the same length, a bridge sinks far less than something held at one end. The same holds for a line in a print.",
      },
      {
        name: "If you like: a slicer",
        title: "If you like: slice a cube",
        lines: [`It works without a printer. <a href="${PRUSASLICER}">PrusaSlicer</a> and <a href="${ORCASLICER}">OrcaSlicer</a> both cost nothing, take either. We have not tried the clicks. If a button is different, go by what you should see.`],
        ticks: [
          "Open the program and choose any printer with a nozzle of 0.4 mm. Set the height of a layer to 0.20 mm. You should see an empty bed.",
          "Click on the bed with the right button and add a ready shape, a box or cube. Make it 20 × 20 × 20 mm. You should see a cube on the bed.",
        ],
        ask: "Say it before you press Slice: how many layers will it have?",
        unit: "layers",
        replies: {
          right: "Right, 20 ÷ 0.2 = 100. Now press the button Slice. You should see the cube made of lines. Pull the slider at its side down: walls outside, infill inside. And read the time and the grams. A solid cube would have about 10 g.",
          ten: "Look at the decimal point. Each layer is 0.2 mm, and the cube is 20 mm high.",
          width: "That is computed with the width of a line. Layers count the height: 0.2 mm.",
          times: "Divide, do not multiply: how many times do 0.2 mm fit into 20 mm?",
          wrong: "No. It is 20 mm high, and each layer 0.2 mm. How many times does that fit?",
          empty: "Write a number.",
        },
      },
      {
        name: "With a printer",
        title: "With a printer: three small pieces",
        warning: "Never let it print at night or in an empty house. The nozzle and the bed burn, and the fumes are bad for you: air the room, and do not sleep in it.",
        ticks: [
          "<b>Five leaning walls,</b> 30, 40, 50, 60 and 70° from upright, without support. From which angle on is the lower edge rough? That is your printer's limit.",
          "<b>Bridges:</b> roofs over gaps of 5, 10, 20 and 30 mm. At which one do the lines begin to sag?",
          "<b>Two equal bars,</b> 60 × 6 × 3 mm, one lying, one standing with a brim. Wrap them in a cloth and break them by hand. The standing one should break smooth, the lying one rough.",
        ],
        after: ["Draw the three in CAD, as in the lesson on it. Write down the slicer's time and grams, and compare afterwards."],
        remember: "begin with other people's numbers, and draw your parts with those of your own printer.",
      },
    ],
  },
};
