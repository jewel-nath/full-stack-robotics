// The first page: where to begin, the lessons that are ready, the steps, the projects that one can build with them, and what each step holds.

import { svg, tint } from "./drawing/draw.js";
import { ROBOT_WHEEL, robot } from "./drawing/robot.js";
import * as list from "./list.js";
import { path } from "./needs.js";
import { visited } from "./player/count.js";
import { together, tongue, translate } from "./player/language.js";
import { next as nextOf, progress } from "./player/memory.js";
import { tell } from "./player/tell.js";
import { COMMON, ENTER } from "./player/words.js";
import { picture } from "./projects.js";

const { PARTS, PROJECTS, STEPS, WAY } = together({ ...list });
const words = together({
  bn: {
    path: "প্রথম তার থেকে নিজের robot পর্যন্ত, ছবি নেড়ে শেখা", other: "English", first: "এখান থেকে শুরু", next: "এরপর এটা", stopped: "এখানে থেমেছিলে: {place}", done: "শেষ করেছো", begun: "{place} পর্যন্ত",
    sofar: "{ready}টা তৈরি lesson-এর {done}টা শেষ করেছো।", all: "যে {ready}টা lesson তৈরি, সব কটা শেষ করেছো!",
    what: {
      "voltage-current-resistance": "একটা LED পুড়ে যায়, আরেকটা বাঁচে। কেন, সেটা ছবি নেড়ে বোঝো। শেষে নিজের meter দিয়ে মিলিয়ে দেখো।",
      multimeter: "একটা মরা robot-এ meter ছুঁইয়ে দোষটা খুঁজে বের করো। আর একটা fuse উড়িয়ে দেখো, এখানে যার দাম লাগে না।",
      "power-and-heat": "নড়ছে না, তবু robot-এর motor গরম। Heat-টা কোথা থেকে আসে দেখো, তারপর নিজের motor-এ মেপে নাও।",
      "h-bridge": "চারটা switch দিয়ে একটা robot-কে সামনে নাও, পেছনে নাও, আর থামাও। শেষে আসল breadboard-এ বানিয়ে মাপো।",
      "dc-motor": "ঢালে উঠলে robot ধীর হয়, অথচ motor বেশি current নেয়। কেন, সেটা চাকা ঘুরিয়ে বোঝো, তারপর নিজের motor-এর রেখা আঁকো।",
      "stepper-servo-bldc": "Commutator বাদ দাও, আর coil-গুলো নিজের হাতে একটা একটা করে চালু করো: magnet যায় তোমার পেছনে। দেখো stepper কীভাবে 1.8° করে ঘোরে আর step হারালেও টের পায় না, servo কীভাবে নিজের জায়গা খুঁজে পায়, ESC কীভাবে জানে magnet কোথায়, আর কোন কাজে কোন motor। শেষে একটা servo tester বানাও।",
      "ldo-and-buck": "Battery-তে 12 V, brain চায় 5 V। একটা উপায় বাড়তি volt-কে heat বানায়, আরেকটা switch করে নামায়: দুটোই নিজে চালিয়ে দেখো, হিসাব করো কে কত গরম হয় আর battery কত ampere দেয়, আর শেষে breadboard-এ একটা LM317 দিয়ে নিজের volt নিজে ঠিক করো।",
      battery: "Meter বলে 5.9 V, তবু robot restart নেয়। দেখো battery-র ভেতরের resistor কী করে, কোনটা কতক্ষণ চলে, 3S2P মানে কী, আর lithium-কে কেন সাবধানে রাখতে হয়। শেষে নিজের AA cell-এর ভেতরের Ω মাপো।",
      "fuse-and-wire": "দুই তার ছুঁয়ে গেলে এক second-এ কী হয়, আর একটা চিকন পাত কীভাবে তার আগেই সব থামায়। তার আর fuse বাছো, fuse-টা ঠিক জায়গায় বসাও, আর পুরো robot-টা সাজাও ঠিক ক্রমে। শেষে মাপো 10 m তার কত volt খায়।",
      "noise-and-decoupling": "Chip-এর পাশের ছোট capacitor-টা সরাও, দেখো 3.3 V কেমন কেঁপে ওঠে। ওটা board-এর যেকোনো জায়গায় নয়, chip-এর একদম পাশে কেন, noise আর কোন কোন পথে আসে, আর শেষে এমন একটা meter বানাও যে সবচেয়ে উঁচু volt-টা মনে রাখে।",
      datasheet: "11 V দিলে driver-টা চলবে, না ভাঙবে? 30 পাতার datasheet-এ কোথায় দেখতে হয় জানো, কোন সংখ্যাটা সীমা আর কোনটা শুধু সাধারণ একটা chip, graph থেকে নিজেরটা পড়ো, আর শেষে আসল PDF থেকে পাঁচটা limit খুঁজে মিলিয়ে নাও।",
      units: "800 mA আর 1.2 A, কোনটা বেশি? Unit কী, সেটা মাপার কাঠি দিয়ে দেখো, তারপর সাধারণ একটা ruler দিয়ে মাপো এক পাতা কাগজ কত পুরু।",
      proportion: "Speed দ্বিগুণ হলে robot থামতে কত জায়গা নেয়? আন্দাজ করো, তারপর দেখো কেন। শেষে একটা মার্বেল গড়িয়ে নিজেই মেপে নাও।",
      "turning-a-formula": "একটা robot-এর হাতে 4 second সময়। কোন speed-এ চলবে? পাল্লা সোজা রেখে formula ঘোরাও, তারপর না খুলেই বলো প্যাকেটে কয়টা coin।",
      "reading-a-graph": "একটা রেখা দেখে বলো robot-টা কী করেছিল। তারপর নিজে robot চালিয়ে রেখা আঁকো, আর শেষে বোতলের পানি কতদূর উঠবে, মাপার আগেই বলে দাও।",
      "angle-sine-cosine": "Motor জানে শুধু angle, কিন্তু robot-কে জানতে হবে হাত কোথায়। দুইটা বাতি জ্বালিয়ে arm-এর দুই ছায়া দেখো, তারপর কাগজ ভাঁজ করে মেপে নাও।",
      "places-and-frames": "“বলটা 2 m সামনে।” কার সামনে? একই বল robot দেখে সামনে, তুমি দেখো বাঁয়ে। Robot ঘুরিয়ে দেখো সংখ্যাগুলো কীভাবে বদলায়, আর শেষে কাগজে একটা ঘর এঁকে ruler দিয়ে মিলিয়ে নাও।",
      matrix: "চারটা সংখ্যা বদলাও, আর একটা F ঘোরে, চওড়া হয়, উল্টে যায়। কোন সংখ্যার কী কাজ দেখো, camera থেকে ঘর পর্যন্ত সব এক matrix-এ আনো, আর শেষে একই সংখ্যা দিয়ে কাগজে একটা F আর browser-এ একটা web page ঘোরাও।",
      "rate-of-change": "গড়ে 1 m/s, কিন্তু দেয়ালে লাগার মুহূর্তে speed কত? একটা বাঁকা দাগ থেকে speed আর acceleration বের করো, শেষে phone-এর video দিয়ে একটা marble-এর acceleration মাপো।",
      "adding-up": "Robot জানে শুধু তার speed, তাহলে কত দূর গেল? ফালি করে জমা করো, দেখো দাঁড়িয়ে থাকা robot কীভাবে নিজের হিসাবে সরে যায়, আর শেষে bus-এ বসে শুধু speed লিখে বলো এক minute-এ কত দূর গেলে।",
      "comes-to-rest": "চা ঠান্ডা হয় আর robot speed পায় একই বাঁকা রেখায়। দেখো কেন, একটা সংখ্যা τ দিয়ে সব আগে থেকে বলে দাও, আর শেষে এক কাপ গরম পানিতে 20 minute পরের temperature আগেই হিসাব করে মেলাও।",
      "waves-and-frequency": "একটা robot কাঁপে, আর রেখাটা এলোমেলো। Wave যোগ করো, আবার খুলে ফেলো, আর frequency দেখে বলো দোষ চাকার না motor-এর। শেষে সুতায় বাঁধা একটা nut কত তালে দুলবে, সেটা আগেই হিসাব করে মেলাও।",
      "magnet-and-current": "রান্নাঘরের foil-এ current দাও, আর magnet তাকে এক পাশে ঠেলে দেয়। কোন পাশে, আর কত জোরে, সেটা বের করো। একই ঠেলায় motor ঘোরে, আর উল্টো পথে voltage হয়। শেষে নিজে একটা ছোট motor বানাও।",
      "echo-distance": "Echo-র সময় থেকে distance বের করো, আর দেখো sensor কখন ভুল বলে: বেশি কাছে, বেশি তাড়াতাড়ি, কাত দেয়ালে। শেষে tray-এর পানিতে ঢেউ দিয়ে ruler ছাড়া মাপো।",
      "mean-and-spread": "Robot স্থির, তবু তার sensor প্রতিবার অন্য সংখ্যা বলে। দেখো 100টা reading কীভাবে জড়ো হয়ে একটা স্তূপ হয়, spread হাতে হিসাব করো, data sheet-এর ± পড়ো, আর দেখো চারটার mean কতটা শান্ত আর কোনটা কোনো mean-ই ঠিক করতে পারে না। শেষে নিজের ভেতরের ঘড়িটা মাপো।",
      probability: "Robot জেগে উঠে দেখে একটা দরজা। কিন্তু করিডোরে দরজা তিনটা। 100টা কল্পনার robot-কে প্রতি জায়গায় দাঁড় করাও, যারা মেলে না তাদের কেটে দাও, আর দেখো তিনটা টিলা থেকে কীভাবে একটা হয়। গোনো, 99% ঠিক detector-এরও বেশির ভাগ alarm কেন মিথ্যা। শেষে দুটো ব্যাগের বীজ দিয়ে দেখো, “90% নিশ্চিত” কথাটার দাম কত।",
      "one-line": "পাঁচটা মাপ, আর একটাও এক সারিতে নেই। নিজের হাতে তাদের মাঝে একটা রেখা বসাও, square-গুলোর যোগফল ছোট করো, আর সেরা রেখাটা হাতে হিসাব করো। দেখো একটা পাগলা দাগ রেখাকে কতটা ঘোরায়, আর কোথায় রেখাকে বিশ্বাস করা যায়। শেষে একটা rubber band মাপো, আর আগে থেকে বলো সে কত লম্বা হবে।",
      "memory-and-pointers": "একটা program লাইন ধরে চালাও, আর দেখো memory-র কোন ঘর বদলায়। Pointer দিয়ে function-কে তোমার ঘরে পাঠাও, আর দেখো index এক বেশি হলে motor-এর speed নিজে নিজে বদলে যায় কেন। শেষে program-গুলো নিজে চালাও, আর computer-কে দিয়ে ভুলটা ধরাও।",
      "bits-and-hex": "আটটা switch চেপে একটা byte বানাও, hex পড়ো, আর দেখো 127-এর পরে কেন −128 আসে। চিহ্ন ভুলে গেলে একটা স্থির robot কেন ছুটে যায়, আর একটা sensor-এর একটাই bit কীভাবে বদলায়। শেষে একটা motion sensor-এর 19 byte নিজেই পড়ো, আগে হাতে, তারপর Python-এ।",
      "two-jobs": "একটা robot আলো জ্বালায়-নেভায় আর তাই দেয়াল দেখে না: চোখের সামনে ধাক্কা খায়। Delay-র জায়গায় ঘড়ি বসাও, দুটো তাল আলাদা করো, আর দেখো stop button সবচেয়ে বেশি কতক্ষণ অপেক্ষা করে। শেষে তিনটা আলো আর একটা button নিজে চালাও, board-এ, browser-এ বা Python-এ।",
      "inside-a-microcontroller": "Microcontroller-এর ঢাকনা খোলো, আর দেখো একটা লাইন চলার সময় ভেতরে কে কী করে। একটামাত্র bit লিখে নিজেই pin-এ 3.3 V আনো, আর বের করো power দিলেই robot লাফ দেয় কেন। শেষে নিজের ESP32 বা Uno-তে LED জ্বালাও digitalWrite ছাড়া, আর একটা meter দিয়ে beat গোনো।",
      "timer-to-pwm": "Timer-এর ভেতরে তাকাও: একটা counter আর একটা তুলনা মিলেই PWM। তিনটা সংখ্যা বদলে frequency আর duty বানাও, দেখো কেন দ্রুত হলে ধাপ মোটা হয়, আর কেন motor-এর frequency বদলালে servo পাগল হয়ে যায়। শেষে হিসাব করে বের করা একটা সংখ্যা দিয়ে নিজের servo-কে 30° ঘোরাও।",
      interrupt: "একটা loop মাঝে মাঝে তাকায়, আর চাকার 17টা pulse-এর 1টা গোনে। Pin-কে নিজে ডাকতে দাও, দেখো processor মাঝপথে কী রেখে কী করে, আর একটা সংখ্যাকে পড়ার মাঝখানে ছিঁড়ে ফেলো। শেষে একটা button দশবার চাপো, আর চারটা program দিয়ে গোনো: একটা প্রায় সব হারায়, একটা হাজার গোনে, শেষেরটা ঠিক দশ।",
      imu: "একটা ছোট chip টের পায় কতটা ঠেলা লাগছে আর কত দ্রুত সে ঘোরে। দেখো একজন কেন কাঁপে আর আরেকজন কেন ধীরে সরে যায়, তারপর একটা slider দিয়ে দুজনকে মিলিয়ে সত্যি angle-টা বের করো। শেষে দুটো বইয়ের একটা ঢাল মাপো।",
      "distance-sensors": "একই ঘরে চারটা sensor বসাও: ultrasonic, ছোট laser, infrared আর lidar। দেখো কাত দেয়াল, পর্দা, কাচ আর রোদে কে কখন ভুল বলে, আর “জানি না” কীভাবে একটা সংখ্যা সেজে আসে। শেষে নিজের ঘরে মাপো, আগে বলে তারপর মেপে, কোনো part না থাকলেও।",
      "sensor-calibration": "Gripper বলে 745। সেটা কত gram? একটা reference দিয়ে তার zero আর scale বের করো, একটা chip উল্টে দেখো gravity কীভাবে নিজেই reference হয়, আর দেখো কোন ভুল কোনো calibration-এ সারে না। শেষে একটা কাচের বয়ামকে gram বলতে শেখাও।",
      "state-machine": "Radio link কেটে গেছে, শেষ command ছিল “চলো”, আর robot চলতেই থাকে। ছকের খালি ঘরটা ভরো, তাহলে সে নিজে থামে। একটা watchdog-কে খাওয়াও, তারপর ভুলে যাও, আর দেখো সে আটকে যাওয়া program-কে কীভাবে আবার শুরু করায়। শেষে তিনটা LED আর একটা button দিয়ে নিজে চালাও, board-এ বা browser-এ।",
      "inside-a-board": "একটা circuit board layer ধরে ধরে খোলো, আর আঙুল দিয়ে একটা net ধরে via দিয়ে উল্টো পিঠে যাও। দেখো copper কত পাতলা, via কীভাবে তৈরি হয়, আর pad কেন চারটা spoke-এ ঝোলে। শেষে foil আর staple দিয়ে নিজেই একটা via বানাও।",
      "symbol-to-track": "একই circuit দুই ছবিতে: schematic-এ একটা net চাপো, আর board-এ তার pad জ্বলে ওঠে। দেখো একটা ভুল pin নম্বরে motor কেন আর থামে না, আর শেষ trace-টা নিজে আঁকো। শেষে কাগজে footprint বানিয়ে meter-এর beep দিয়ে net list মেলাও।",
      placement: "একটা board-এর জিনিসগুলো টেনে সাজাও আর ঘোরাও, আর দেখো দাগগুলো কত ছোট হয়, কাটাকাটি কত কমে। শেখো কোন ক্রমে বসাতে হয়, আর capacitor তার pin থেকে 20 mm দূরে থাকলে কী হয়। শেষে কাগজ আর সুতা দিয়ে নিজেই একটা board সাজাও।",
      "return-path": "একটা trace-এর নিচে copper-এর পাতে current কোন পথে ফেরে, নিজের চোখে দেখো। Frequency বাড়াও, দেখো সে ছোট পথ ছেড়ে trace-এর নিচে চলে আসে। Ground-এ একটা slot টেনে দেখো loop কত বড় হয়, আর শেষে রান্নার foil-এ মেপে দেখো current কোথায় ঘন।",
      "trace-width": "Board-এর একটা trace টেনে সরু করো, আর দেখো motor আটকালে সে কখন লাল হয়। Ohm বের করো square গুনে, আর জেনে নাও 1955 সালের রেখাগুলোকে কতটা বিশ্বাস করা যায়। শেষে রান্নাঘরের foil দিয়ে একটা trace বানিয়ে তার millivolt মাপো চার জায়গা ছুঁয়ে।",
      "thermal-vias": "একটা motor driver-এর নিচে একটা একটা করে via বসাও, আর দেখো সে কত ঠান্ডা হয়: শুরুতে অনেক, পরে প্রায় কিছুই না। তারপর নিচের copper টেনে বড় করো, সেটা কেটে দাও, আর খুঁজে বের করো heat কোথায় আটকায়। শেষে গরম পানির ওপর মাখন গলাও, foil-এর ফালিকে via বানিয়ে।",
      "series-and-parallel": "Robot-এর একটা আলো নষ্ট হলে অন্যটাও কি নিভবে? আন্দাজ করো, ছবিতে দেখো কেন, তারপর breadboard-এ দুভাবেই বানিয়ে মাপো।",
      "kcl-and-kvl": "Robot-এর 0.3 A হারিয়ে গেছে, আরেকটার 1.5 V। দুটো নিয়ম দিয়ে খুঁজে বের করো, তারপর breadboard-এ মেপে মেলাও।",
      "voltage-divider": "5 V থেকে 3.3 V বানাও দুটো resistor দিয়ে, দেখো কেন সেখান থেকে motor চলে না, তারপর একটা knob ঘুরিয়ে meter-এর সংখ্যা ওঠাও-নামাও।",
      ground: "তার ঠিকই লাগানো, তবু motor নড়ে না। কেন, সেটা দেখো উঁচু-নিচু ছবিতে, তারপর জানো motor চালু হলেই sensor কেন ভুল বলে।",
      capacitor: "Battery কেটে দিলেও LED জ্বলতে থাকে। Capacitor-কে একটা tank হিসেবে দেখো, কত দ্রুত ভরে আর খালি হয় হিসাব করো, brain-কে জাগিয়ে রাখো, আর শেষে ঘড়ি আর meter দিয়ে নিজেরটার µF মাপো।",
      inductor: "Coil-এর switch খুলে দাও, আর 6 V-এর battery থেকে voltage লাফ দেয় কয়েক শ volt-এ। কেন, সেটা দেখো একটা ভারী চাকায়, আর বের করো কত উঁচুতে আর কোন দিকে। শেষে 1.5 V-এর একটা cell দিয়ে এমন LED-তে ঝলক দাও, যার 3 V লাগে।",
      filter: "Motor-এর জন্য sensor-এর রেখা কাঁপে। একটা resistor আর একটা capacitor দিয়ে কাঁপুনিটা সরাও, cut-off নিজে সরিয়ে দেখো কী লাভ আর কত দেরি, তারপর একই কাজ এক লাইন code-এ করো। শেষে এত ধীর একটা filter বানাও যে তোমার হাতই wave।",
      oscilloscope: "Meter বলে সব ঠিক, তবু robot-এর brain restart হয়। একটা oscilloscope-এর knob নিজে ঘোরাও, trigger বসিয়ে সেই এক মুহূর্তকে ধরো, আর শেষে নিজের phone-এর microphone দিয়ে একটা টোকার ছবি তোলো।",
      "diode-and-led": "Battery উল্টো বসলেও robot বেঁচে যায়, একটা ছোট diode থাকলে। দেখো সে কেন এক দিকেই খোলে, নীল LED কেন বেশি volt নেয়, data sheet-এর scale পড়ো, আর যেকোনো LED-র resistor নিজে বের করো।",
      mosfet: "Brain-এর ছোট একটা pin কীভাবে বড় current চালু করে। দেখো gate খুলে রাখলে কী হয়, কম volt পেলে MOSFET কেন গরম হয়, data sheet-এর কোন সারিটা দেখতে হয়, আর নিজের MOSFET আঙুল দিয়ে চালাও।",
      "flyback-diode": "Motor বন্ধ করলে battery-র 6 V থেকে spike ওঠে 55 V-এ। দেখো একটা diode কীভাবে তাকে শান্ত করে: current ঘুরে ঘুরে শেষ হয়। বেছে নাও ঠিক diode, ঠিক দিক আর ঠিক জায়গা, আর শেষে নিজের motor চালাও MOSFET দিয়ে।",
      "op-amp": "আটকে যাওয়া motor shunt-এ দেয় মাত্র কয়েক mV। একটা op-amp আর দুটো resistor দিয়ে সেটা বড় করো, কত গুণ হবে আগেই হিসাব করো, দেখো সে কোথায় ভুল করে, আর শেষে breadboard-এ সত্যিকারের motor-এর current মাপো।",
      "logic-level": "Pin কত volt-এ 1 পড়ে, কত volt-এ 0, আর মাঝখানে কী হয়। দেখো 3.3 V আর 5 V-এর part জুড়লে কী হয়, খোলা pin কেন নিজে নিজে বদলায়, আর একটা resistor কীভাবে সেটা থামায়। শেষে button দিয়ে নিজে বানাও।",
      pwm: "Robot আস্তে চালাতে হবে, কিন্তু আধা খোলা MOSFET পুড়ে যায়। তাই চালু আর বন্ধ করো খুব দ্রুত: duty বদলাও, দেখো গড় volt আর motor-এর গতি কত হয়, motor কখন ঝাঁকি দেয়, শিস দেয় বা MOSFET গরম হয়, আর শেষে একটা 555 দিয়ে নিজের motor-এর গতি ঠিক করো।",
      adc: "Chip volt থেকে সংখ্যা বানায় শুধু “উঁচু, না নিচু?” প্রশ্ন করে। সেই খেলাটা নিজে খেলো, দেখো কেন সংখ্যাটা কাঁপে, ভুল হয় বা মিথ্যা ঢেউ দেখায়, আর শেষে breadboard-এ দশটা resistor আর একটা LED দিয়ে নিজেই হও ADC।",
      bus: "একটা অক্ষর তার দিয়ে যায় কীভাবে, সেটা bit ধরে ধরে দেখো। ভুল baud-এ A কেন আবোলতাবোল হয়, I2C-তে কে সাড়া দেয়, আর কোনটা কখন নেবে। শেষে একটা button আর একটা LED দিয়ে নিজের হাতে একটা অক্ষর পাঠাও।",
      can: "Motor-এর পাশে একটা তার ভুল বলে, অথচ দুটো তার ঠিকই বলে কেন, সেটা নিজে দেখো। তিনজন একসাথে কথা বললে কার কথা আগে যায়, সেখানে একজন হয়ে নিজে খেলো। আর একটা চুপ bus-এর দোষ খোঁজো একটা meter দিয়ে।",
      "force-and-vectors": "দুই robot 10 করে টানে, তবু একসাথে 20 হয় না। কেন, সেটা তীর দিয়ে দেখো, তারপর ঢাল আর দড়ির হিসাব করো, শেষে তিনটা rubber band-এ মিলিয়ে নাও।",
      torque: "হাত বাড়ালেই robot-এর motor হাঁপায় কেন? হিসাবটা চোখে দেখো, তারপর নিজের robot-এর motor বেছে নাও।",
      "free-body-diagram": "Motor চাকা ঘোরায়, কিন্তু robot-কে সামনে ঠেলে মেঝে। Robot-টাকে ছবি থেকে কেটে আলাদা করে প্রতিটা ঠেলা আর টান বের করো, শেষে একটা kitchen scale-এ মেপে নাও।",
      "centre-of-mass": "একই robot, একই weight, তবু একটা ঢালে পড়ে যায়, অন্যটা দাঁড়িয়ে থাকে। Battery ওপরে-নিচে সরিয়ে দেখো কখন robot উল্টে যায়, শেষে cardboard কেটে centre of mass নিজে খুঁজে বের করো।",
      friction: "Motor শক্তিশালী, চাকা বনবন করে ঘোরে, তবু robot নড়ে না। চাকা কখন পিছলায় আর gripper-কে কত জোরে চাপতে হয়, সেটা হিসাব করো, শেষে একটা তক্তা আর ruler দিয়ে নিজেই µ মাপো।",
      motion: "একই speed, একই brake, তবু ভারী robot দ্বিগুণ দূর গড়ায়। Force আসলে কী করে, সেটা ঠেলে দেখো, F = m·a দিয়ে থামার পথ আর motor-এর জোর হিসাব করো, শেষে কয়েকটা coin দিয়ে একটা খেলনা গাড়ি টেনে নিজেই মিলিয়ে নাও।",
      "moment-of-inertia": "একই weight, শুধু দ্বিগুণ দূরে, আর ঘোরানো 4 গুণ কঠিন। কেন, সেটা কাঠি ঘুরিয়ে দেখো, জানো robot-এর হাত ঘোরার আগে গোটায় কেন, শেষে একটা কাঠি আর দুটো battery সুতায় ঝুলিয়ে নিজেই মাপো।",
      "energy-and-power": "খাড়া পথে উঠলে, না লম্বা পথে, battery-র বেশি energy যায় কোনটায়? ঢাল বদলে দেখো, হিসাব করো motor-এর কত watt লাগে আর পথে কতটা heat হয়ে হারায়, শেষে সিঁড়ি বেয়ে উঠে নিজের watt মাপো।",
      "heat-and-heat-sink": "Motor-এর heat কোন পথে বের হয়, আর কোথায় আটকায়? দেখো heat বয় current-এর মতো, হিসাব করো ভেতরটা কত গরম আর কতক্ষণে, আর শেষে দুই টুকরো বরফ দিয়ে মাপো ধাতু কত watt নিয়ে যায়।",
      "springs-and-vibration": "Robot-এর হাত থামে, তবু কাঁপে। Spring আর mass থেকে তার নিজের তাল বের করো, resonance খোঁজো, camera-কে নরম পায়ে বসাও, আর শেষে একটা ruler কতটা নামে দেখেই বলে দাও সে কত দ্রুত কাঁপবে।",
      "stress-and-strain": "দুটো ফিতা, একটা লম্বা, একটা ছোট: কোনটা আগে ছেঁড়ে? প্রতি mm² কত টান বহন করে দেখো, কোন সীমা পার হলে জিনিস আর ফেরে না খোঁজো, আর শেষে plastic-এর ব্যাগের এক ফালি টেনে নিজে সেই সীমা মাপো।",
      bending: "একই ruler শুইয়ে ধরলে বাঁকে, কাত করে ধরলে প্রায় নড়েই না। ভেতরে কোথায় টান আর কোথায় চাপ দেখো, একটা হাত কতটা নামবে হিসাব করো, আর শেষে এক পাতা কাগজে দশটা coin ধরে রাখো।",
      "torsion-shear-buckling": "Bolt কাটে, shaft মোচড়ায়, আর সরু খুঁটি এক মুহূর্তে বেঁকে যায়। দেখো কেন, কত ওজনে সেটা হবে আগেই বলো, আর শেষে একটা spaghetti-কে scale-এর ওপর চেপে নিজে মাপো।",
      "stress-concentration-fatigue": "দুটো হাত, একই মোটা, কিন্তু একটা ভাঙে তার ধারালো কোনায়। দেখো stress কোথায় জমে, গোল কোনায় হাতটা কত দিন বেশি টেকে হিসাব করো, আর শেষে একটা paper clip কতবার বাঁকালে ভাঙবে আগেই বলে দাও।",
      "safety-factor": "হিসাবে হাতটা 3.5 kg ধরে, তবু 1 kg পড়তেই ভেঙে যায়। দেখো একটা ধাক্কা, একটা দুর্বল print আর একটা ভোলা ওজন কতটা জায়গা খেয়ে ফেলে, হাতটাকে নিরাপদ হওয়া পর্যন্ত বড় করো, আর শেষে 10টা spaghetti ভেঙে নিজের factor বানাও।",
      "choosing-a-material": "একই হাত steel, aluminium, carbon, PLA আর nylon দিয়ে: কোনটা কত নামে, কত ওজন, কত দাম। তারপর পাঁচটাকেই সমান stiff করো, দেখো কে হালকায় জেতে, আর শেষে তিনটা ruler দিয়ে নিজেই মাপো।",
      "shaft-and-bearing": "চাকা motor-এর shaft-এ বসালে ছোট gearbox-কে পুরো robot বইতে হয়। দেখো দুটো bearing কীভাবে সেই load নেয়, দূরে বসালে কেন কম বয় আর কম নড়ে, আর শেষে scale-এ আঙুল দিয়ে টের পাও।",
      "screws-and-inserts": "Tight করা bolt আসলে একটা টানা spring। দেখো হাতের কাজের কতটা friction-এ হারায়, পাশের টান কে ধরে, আর ঝাঁকুনিতে bolt কেন ঢিলা হয়। Plastic-এ insert না nut বেছে নাও, আর শেষে শুধু friction দিয়ে একটা বোতল ঝোলাও।",
      "linkage-and-gripper": "কয়েকটা strip আর pin দিয়ে ঘোরা হয়ে যায় দোলা, আর servo-র ঘোরা হয়ে যায় gripper-এর আঙুল। গুনে দেখো কতভাবে নড়ে, আগেই বলো crank পুরো ঘুরবে কিনা, আর শেষে card দিয়ে বানাও আর scale-এ মাপো।",
      cad: "একটা part আসলে একটা program। Sketch-এর কোনা টেনে দেখো সে নড়ে, তারপর একটা একটা constraint দিয়ে তাকে আটকাও। দেখো কোন ভুলে একটা সংখ্যা বদলালেই গর্ত সরে যায় বা fillet লাফ দেয়, আর শেষে motor-এর holder-টা কাগজে আসল মাপে বানাও।",
      "fits-and-tolerances": "একই drawing থেকে print করা 100টা ring, আর একটাও ঠিক মাপে নয়। গর্ত আর shaft-এর zone সরিয়ে দেখো কখন ঢোকে, কখন চেপে ঢোকাতে হয়, 10 H7/g6 পড়ো, আর 200টা robot-এ দেখো পাঁচটা part-এর ছোট ভুল মিলে কত হয়। শেষে card-এর ফালি কেটে নিজের ভুলটা আগে থেকে হিসাব করো।",
      "design-for-printing": "3D print মানে layer-এর গাদা: layer বরাবর শক্ত, মাঝে দুর্বল। একই holder bed-এ তিনভাবে রাখো আর দেখো কোথায় ছেঁড়ে। শেখো কোন ছোট বদলে support লাগে না, দেয়াল কত মোটা আঁকবে, আর printer ছাড়াই carton দিয়ে একটা layer-এর জোড়া ছিঁড়ে দেখো।",
      "ways-of-making": "একই holder পাঁচভাবে বানাও, আর দেখো প্রতিটা উপায় আকারে কী বদলাতে চায়। গোল cutter-কে কোনায় টেনে দেখো কী থেকে যায়, বাঁকানো sheet খুলে তার সমতল মাপ হিসাব করো, mould টেনে খুলে দেখো কোথায় আটকায়, আর বের করো কয়টা বানালে mould পোষায়। শেষে carton বাঁকিয়ে নিজের হিসাবটা মেলাও।",
      fea: "Browser-এর ভেতরেই একটা ছোট FEA চলে: একটা হাতকে triangle-এ কাটো, mesh সূক্ষ্ম করো, দেখো উত্তর কখন থামে আর কখন থামে না। তারপর একটা ruler-এর জন্য হাতের হিসাব, FEA আর নিজের মাপ পাশাপাশি রাখো।",
    },
    goal: ["Idea থেকে শেষ robot পর্যন্ত,", "পুরোটা নিজে বুঝে"], method: "প্রতিটা বিষয় ছবি নেড়ে দেখবে, নিজে হিসাব করবে, তারপর হাতে বানিয়ে মাপবে। Math-এ দুর্বল হলেও চলবে: ছবি আগে, formula পরে।",
    ready: "{n}টা lesson তৈরি", shelf: "প্রথমটা থেকে শুরু করো, বা যেটা জানতে চাও সেটা নাও। কোনো lesson-এ অঙ্ক লাগলে Math-এর lesson-গুলো আছে।",
    whole: "ষোলো ধাপে পুরো robot", way: "প্রতিটা ধাপে আগে শিখবে, তারপর নিজে কিছু একটা বানাবে। মোট {n}টা lesson, {ready}টা তৈরি।",
    learn: "শিখবে", build: "বানাবে",
    projects: "এগুলো নিজে বানাতে পারবে", links: "আগে নিজে চলা, তারপর হাত, তারপর দুটো এক robot-এ, তারপর ওড়া আর হাঁটা। Design-গুলো open source হলে link এখানেই বসবে।", after: "ধাপ {n}-এর পরে",
    inside: "কোন ধাপে কী শিখবে", order: "ধাপ 1, 2 আর 3 পাশাপাশি চলে, বাকিগুলো একটার পর একটা। হলুদ নামগুলো এখনই খোলা যায়।", topics: "সব বিষয়",
    count: "{n}টা lesson", some: "{n}টা lesson, {ready}টা তৈরি",
  },
  en: {
    path: "From the first wire to a robot of your own, in pictures that you can move", other: "বাংলা", first: "First lesson", next: "This one next", stopped: "You stopped here: {place}", done: "You have finished it", begun: "up to {place}",
    sofar: "You have finished {done} of the {ready} lessons that are ready.", all: "You have finished all {ready} lessons that are ready!",
    what: {
      "voltage-current-resistance": "One LED burns out, another one lives. Find out why by moving the picture. Then check it with a meter of your own.",
      multimeter: "Find the fault in a dead robot with a meter. And blow a fuse, here where it costs nothing.",
      "power-and-heat": "A robot's motor stands still and yet gets hot. See where the heat comes from, then measure it on a motor of your own.",
      "h-bridge": "Drive a robot forward and back and stop it with four switches. Then build it on a real breadboard and measure.",
      "dc-motor": "Up a slope a robot slows down, and yet its motor takes more current. Turn a wheel to see why, then draw the line of your own motor.",
      "stepper-servo-bldc": "Leave out the commutator and switch the coils by hand: the magnet follows you. See how a stepper turns by 1.8° and never notices a lost step, how a servo finds its place, how an ESC knows where the magnet is, and which motor is for which job. In the end build a servo tester.",
      "ldo-and-buck": "The battery has 12 V, the brain wants 5. One way turns the extra volts into heat, the other switches them down: work both, find how hot each gets and how many amperes the battery gives, and in the end set your own volts with an LM317 on a breadboard.",
      battery: "The meter says 5.9 V, and yet the robot restarts. See what the resistor inside a battery does, how long which battery lasts, what 3S2P means, and why lithium needs care. In the end measure the ohms inside your own AA cells.",
      "fuse-and-wire": "What happens within a second when two wires touch, and how a thin strip of metal ends it before that. Choose the wire and the fuse, put the fuse in its place, and set up the whole robot in the right order. In the end measure how many volts 10 m of wire take.",
      "noise-and-decoupling": "Take away the small capacitor beside a chip, and watch 3.3 V shake. See why it has to sit right beside the chip and not somewhere on the board, by which other ways noise comes, and in the end build a meter that remembers the highest volts.",
      datasheet: "Does the driver work at 11 V, or does it break? See where to look in the 30 pages of a datasheet, which number is a limit and which only a usual chip, read your own from a graph, and in the end find five limits in a real PDF and check them.",
      units: "800 mA or 1.2 A: which is more? See with sticks what a unit is, then measure with an ordinary ruler how thick a sheet of paper is.",
      proportion: "Twice the speed: how much room does a robot need to stop? Guess, then see why. In the end you roll a marble and measure it yourself.",
      "turning-a-formula": "A robot has 4 seconds to get there. How fast must it drive? Turn a formula round on a balance that stays level, then say how many coins are in a closed packet.",
      "reading-a-graph": "Look at a line and say what the robot did. Then drive a robot yourself to draw one, and in the end say how high the water in a bottle will get before you measure it.",
      "angle-sine-cosine": "A motor knows only its angle, but a robot has to know where its hand is. Light two lamps and see the two shadows of an arm, then fold paper and measure.",
      "places-and-frames": "“The ball is 2 m ahead.” Ahead of whom? The same ball is in front for the robot and to the left for you. Turn the robot and see how the numbers change, and in the end draw a room on paper and check your sum with a ruler.",
      matrix: "Change four numbers, and an F turns, gets wide or flips over. See which number does what, put the whole way from a camera to the room into one matrix, and in the end turn an F on paper and a web page in your browser with the same numbers.",
      "rate-of-change": "1 m/s on average, but how fast was the robot when it hit the wall? Find speed and acceleration in a bent line, and in the end measure the acceleration of a marble with your phone.",
      "adding-up": "A robot knows only its speed. How far did it get? Add it up strip by strip, see how a robot that stands still moves away in its own count, and in the end sit in a bus, write down the speed, and say how far you got in a minute.",
      "comes-to-rest": "Tea cools and a robot gets up to speed along the same bent line. See why, foretell it all with one number, τ, and in the end say how warm a cup of water will be in 20 minutes, then wait and compare.",
      "waves-and-frequency": "A robot shakes, and the line is a mess. Add waves, take them apart again, and tell by the frequency whether it is the wheel or the motor. In the end foretell the beat of a nut on a string, and check it with a clock.",
      "magnet-and-current": "Send a current through kitchen foil, and a magnet pushes it aside. Find out which way and how hard, see the same push turn a motor and the other way round make a voltage, and in the end build a small motor.",
      "echo-distance": "Turn the time of an echo into a distance, and see when a sensor is wrong: too near, too soon, at a tilted wall. At the end you measure a tray with a wave of water and no ruler.",
      "mean-and-spread": "A robot stands still, yet its sensor says another number each time. See 100 readings gather in a heap, work out their spread by hand and read the ± of a data sheet. Find out how much calmer a mean of four is, and what no mean can mend. In the end measure the clock inside you.",
      probability: "A robot wakes up before a door, but the corridor has three of them. Put 100 imagined robots at its places, strike out those that do not fit, and see three hills become one. Count why most alarms of a detector can be false though it is right 99% of the time. In the end find out with two bags of beans what \"90% sure\" is worth.",
      "one-line": "Five measurements, and not in one line. Lay a line among them with your own hand, make the squares small, and work out the best line by hand. See how far one wild dot turns it, and where a line can be trusted. In the end measure a rubber band, and say beforehand how long it will get.",
      "memory-and-pointers": "Run a program line by line and see which boxes of the memory change. Send a function to your own boxes with a pointer, and see why a motor's speed changes by itself when an index is one too large. Then run the programs yourself and have the computer find the fault.",
      "bits-and-hex": "Press eight switches to make a byte, read hex, and see why −128 comes after 127. Find out why a robot at rest drives off when its program forgets a sign, and how to change a single bit of a sensor. Then read the 19 bytes of a motion sensor yourself, first by hand and then in Python.",
      "two-jobs": "A robot blinks its light and so misses the wall: watch it crash. Put the clock in the place of the delay, give two jobs a rhythm each, and find how long a stop button waits at worst. In the end run three lights and a button yourself, on a board, in the browser or in Python.",
      "inside-a-microcontroller": "Take the lid off a microcontroller and see who does what while one line runs. Put 3.3 V on a pin by writing one single bit, and find out why a robot jumps when it is switched on. Then light an LED on your own ESP32 or Uno without digitalWrite, and count beats with a meter.",
      "timer-to-pwm": "Look inside a timer: a counter and one comparison make PWM. Turn three numbers into a frequency and a duty, see why faster means coarser, and why a servo goes mad when the motor's frequency changes. Then turn your own servo by 30° with a number that you have worked out.",
      interrupt: "A loop looks now and then, and counts 1 of a wheel's 17 pulses. Let the pin call by itself, step through what the processor puts aside, and tear a number apart while it is being read. In the end tap a button ten times and count it with four programs: one misses nearly all, one counts a thousand, and the last one ten.",
      imu: "A small chip feels how hard it is pushed and how fast it turns. See why one half of it trembles and the other slowly creeps away, and join them with a slider until they give the true angle. Then measure a slope made of two books.",
      "distance-sensors": "Put four sensors into the same room: ultrasonic, a small laser, infrared and a lidar. See which of them errs at a slanted wall, a curtain, glass or in the sun, and how “I do not know” comes disguised as a number. Then foretell and measure in your own room, even without a single part.",
      "sensor-calibration": "A gripper says 745. How many grams is that? Find its zero and its scale with a reference, turn a chip over and see how gravity alone can calibrate it, and see which faults no calibration mends. Then teach a glass jar to say grams.",
      "state-machine": "The radio link breaks off, the last command was “forward”, and the robot drives on. Fill the empty box in its table, and it stops by itself. Feed a watchdog, then forget it, and see how it restarts a program that hangs. In the end run it yourself with three LEDs and a button, on a board or in the browser.",
      "inside-a-board": "Take a circuit board apart, layer by layer, and follow one net with your finger through a via to the other side. See how thin copper is, how a via is made and why a pad hangs on four spokes, then make a via of your own from foil and a staple.",
      "symbol-to-track": "See one circuit in two pictures: press a net in the schematic, and its pads light up on the board. Find out why one wrong pin number leaves a motor running for ever, and draw the last trace yourself. In the end draw footprints on paper and test a net list with the meter's beep.",
      placement: "Drag and turn the parts of a board, and watch its lines get shorter and its crossings go away. Learn in which order parts are placed, and what it costs when a capacitor sits 20 mm from its pin, then place a board of your own from paper and thread.",
      "return-path": "Watch which way the current comes back in the sheet of copper below a trace. Raise the frequency and see it leave the short way and move under the trace, pull a slot into the ground and see the loop grow, then measure on kitchen foil where the current is dense.",
      "trace-width": "Make a trace on a board thinner and see when a blocked motor turns it red. Find its ohms by counting squares, and how far one can trust the lines of 1955. In the end make a trace of kitchen foil and measure its millivolts by touching it at four points.",
      "thermal-vias": "Set one via after another below a motor driver and see how much cooler it gets: much at first, then hardly. Then pull the copper below larger, cut it, and find where the heat gets stuck. In the end melt butter above warm water, with strips of foil as vias.",
      "series-and-parallel": "When one light of a robot breaks, does the other go out too? Guess, see why, then build it both ways on a breadboard and measure.",
      "kcl-and-kvl": "One robot misses 0.3 A, another one 1.5 V. Find both with two laws, then check the laws on a breadboard with your meter.",
      "voltage-divider": "Make 3.3 V out of 5 V with two resistors, see why no motor runs from there, then turn a knob and move the number on your meter.",
      ground: "The wire is in, and yet the motor does not move. See why in a picture of heights, then find out why a sensor is wrong whenever the motors start.",
      capacitor: "An LED goes on shining when its battery is cut off. See the capacitor as a tank, work out how fast it fills and empties, keep a brain awake with it, and in the end measure the µF of your own with a clock and a meter.",
      inductor: "Switch a coil off, and the voltage jumps from 6 V to hundreds of volts. See why with a heavy wheel in a water pipe, and find out how high it jumps and which way. In the end flash an LED that needs 3 V from one cell of 1.5 V.",
      filter: "A motor makes the line of a sensor tremble. Take the trembling out with a resistor and a capacitor, move the cut-off and see what it gains and how late it gets, and do the same in one line of code. In the end build a filter so slow that your hand is the wave.",
      oscilloscope: "The meter says all is well, and yet the robot's brain restarts. Turn the knobs of an oscilloscope yourself, set its trigger and catch that one moment, and in the end take the picture of a knock with the microphone of your phone.",
      "diode-and-led": "One small diode saves a robot from a battery that is in backwards. See why it opens one way only and why a blue LED takes more volts, read the scale of a data sheet, and find the resistor for any LED.",
      mosfet: "How a weak pin switches a large current. See what an open gate does, why too few volts leave a MOSFET half on and hot, and which row of the data sheet counts, and switch one with your finger.",
      "flyback-diode": "Switch a motor off, and a spike of 55 V hits the MOSFET. See how one diode calms it: the current goes round and round until it is over. Choose the right diode, the right way round and the right place, and in the end run a motor of your own.",
      "op-amp": "A motor that is stuck shows itself by a few mV on a shunt. Make them larger with an op-amp and two resistors, work out beforehand how many times, see where it goes wrong, and in the end measure the current of a real motor on a breadboard.",
      "logic-level": "From how many volts a pin reads a 1, up to how many a 0, and what lies between. See what 3.3 V and 5 V do to each other, why an open pin changes by itself, and how one resistor stops that, then build it with buttons.",
      pwm: "A robot should drive slowly, but a MOSFET that is half on burns. So switch it on and off, quickly: change the duty, see which mean and which speed come of it, when the motor jerks, whistles or the MOSFET gets hot, and in the end set the speed of your own motor with a 555.",
      adc: "A chip makes a number of a voltage by asking only “higher or lower?”. Play this game yourself, see why the number trembles, is wrong or shows false waves, and in the end be the ADC on a breadboard, with ten resistors and an LED.",
      bus: "See how a letter crosses a wire, bit after bit: why a wrong baud turns an A into rubbish, who answers on I2C, and which of the three to take when. Then send a letter by hand, with a button and an LED.",
      can: "See why one wire beside a motor lies and two do not. Three speak at once, and you are one of them: find out who goes first. Then find the fault of a silent bus with a meter, and play it by hand with two buttons and an LED.",
      "force-and-vectors": "Two robots pull with 10 each, and yet it is not 20. See why with arrows, work out slopes and ropes, and in the end try it with three rubber bands.",
      torque: "Why does a robot's motor strain as soon as the arm stretches? See the sum before your eyes, then choose the motor for a robot of your own.",
      "free-body-diagram": "The motor turns the wheels, but it is the floor that pushes a robot forwards. Cut the robot free, find every push and pull on it, and in the end measure one with a kitchen scale.",
      "centre-of-mass": "Two robots with the same weight, and yet one falls over on a slope where the other still stands. Move the battery up and down to see when a robot falls, and in the end find a centre of mass yourself with a piece of cardboard.",
      friction: "A strong motor, wheels that spin fast, and yet the robot stays where it is. Work out when a wheel slips and how hard a gripper must squeeze, and in the end measure µ yourself with a board and a ruler.",
      motion: "The same speed and the same brake, and yet the heavy robot rolls twice as far. Push things to see what a force really does, work out stopping ways and the push of a motor with F = m·a, and in the end check it with a toy car pulled by a few coins.",
      "moment-of-inertia": "The same weights, only twice as far out, and they are 4 times as hard to turn. Spin sticks to see why, find out why a robot folds its arm before it swings, and in the end measure it with a skewer and two batteries on threads.",
      "energy-and-power": "The steep way up or the long one: which takes more from the battery? Change the ramp and see, work out how many watts a motor needs and how much is lost as heat, and in the end walk up some stairs and measure your own watts.",
      "heat-and-heat-sink": "Which way does the heat of a motor leave, and where is it held up? See that heat flows like a current, work out how hot the inside gets and how soon, and in the end measure with two pieces of ice how many watts metal carries.",
      "springs-and-vibration": "A robot's arm stops and still trembles. Find the beat of its own from its stiffness and mass, look for resonance, put a camera on soft feet, and in the end say how fast a ruler will shake only from how far it sinks.",
      "stress-and-strain": "Two strips, one long and one short: which tears first? See how much each square millimetre carries, find the limit after which a thing does not come back, and in the end pull a strip of a plastic bag and measure that limit yourself.",
      bending: "The same ruler bends when it lies flat and hardly moves on its edge. See where it is pulled and where it is pressed inside, work out how far an arm sinks, and in the end carry ten coins on one sheet of paper.",
      "torsion-shear-buckling": "A bolt is cut, a shaft twists, and a thin post folds in a moment. See why, say beforehand at which weight it happens, and in the end press a piece of spaghetti on a kitchen scale and measure it yourself.",
      "stress-concentration-fatigue": "Two arms are equally thick, yet one breaks at its sharp corner. See where stress gathers, work out how many more days a round corner gives, and in the end foretell after how many bends a paper clip breaks.",
      "safety-factor": "By the sum an arm bears 3.5 kg, yet 1 kg breaks it in a fall. See how much room a knock, a weak print and a forgotten weight take, let the arm grow until it is safe, and in the end break ten pieces of spaghetti to find a factor of your own.",
      "choosing-a-material": "The same arm in steel, aluminium, carbon, PLA and nylon: how far each sinks, what it weighs and what it costs. Then make all five equally stiff and see which one is lightest, and in the end find the winner among three rulers yourself.",
      "shaft-and-bearing": "A wheel on the motor's own shaft makes a small gearbox carry the robot. See two bearings take that load, find out why they bear less and swing less when they are far apart, and in the end feel it with a finger and a kitchen scale.",
      "screws-and-inserts": "A tightened bolt is a stretched spring. See how much of your hand's work is lost in friction, what carries a pull to the side, and why a shaken bolt comes loose. Choose between an insert and a nut for plastic, and in the end hang a bottle on friction alone.",
      "linkage-and-gripper": "A few strips and pins turn a spin into a swing, and a servo into the finger of a gripper. Count in how many ways a linkage can move, say beforehand whether its crank goes right round, and in the end build one out of card and weigh its finger's push.",
      cad: "A part is a program. Drag the corners of a sketch, then pin it down with one constraint after the other. See which mistakes make a hole miss or a fillet jump when one number changes, and in the end make the motor's holder on paper at its true size.",
      "fits-and-tolerances": "100 rings printed from one drawing, and not one has its size. Slide the zones of a hole and its shaft to see when they go together and when they have to be pressed, read 10 H7/g6, and see with 200 robots what the small errors of five parts add up to. In the end cut strips of card and foretell your own error.",
      "design-for-printing": "A 3D print is a stack of layers, strong along them and weak between them. Turn one holder on the bed in three ways and see where each one tears. Learn which small change of shape needs no support and how thick to draw a wall, and tear a joint of carton that is like the one between two layers.",
      "ways-of-making": "Make one holder in five ways, and see what each of them wants of its shape. Drag a round cutter into a corner and see what stays, unfold a bent sheet and work out its flat length, pull a mould apart and see where it catches, and find from how many pieces it pays. In the end bend carton and foretell its size.",
      fea: "A small FEA runs in the page: cut an arm into triangles, make the mesh finer, and see when its answer settles and when it never does. Then put a sum by hand, the FEA and your own measurement of a ruler side by side.",
    },
    goal: ["From an idea to the finished robot,", "and you understand all of it"], method: "You see each topic in a picture that you can move, work it out yourself, then build it and measure. Weak at mathematics? No matter: pictures first, formulas later.",
    ready: "{n} lessons are ready", shelf: "Begin with the first one, or take what you want to know. Mathematics is there for when a lesson needs it.",
    whole: "A whole robot in sixteen steps", way: "In each step you first learn, and then build something yourself. {n} lessons in all, {ready} of them ready.",
    learn: "You learn", build: "You build",
    projects: "You can build these yourself", links: "First driving itself, then an arm, then both in one robot, then flying and walking. The links come here when the designs are open source.", after: "After step {n}",
    inside: "What you learn in each step", order: "Steps 1, 2 and 3 go side by side, the others one after the other. The yellow names can be opened now.", topics: "All topics",
    count: "{n} lessons", some: "{n} lessons, {ready} ready",
  },
}[tongue]);

const $ = (one) => document.querySelector(one);
const fill = (words, values) => words.replace(/\{(\w+)\}/g, (_, name) => values[name]);
const all = (step) => step.groups.flatMap((group) => group.lessons);
const begun = (one) => (progress(one.folder).done ? null : progress(one.folder).at); // the screen where somebody stopped
const link = (one) => `${one.folder}/?${tongue}${begun(one) ? `#${begun(one)}` : ""}`;
const place = (key) => `${COMMON[tongue].parts[key.split("-")[0]]} ${Number(key.split("-")[1]) + 1}`; // "learn-4" is Learn 5
const lessons = STEPS.flatMap(all);
const ready = lessons.filter((one) => one.folder);
const MATHEMATICS = 3; // this step is learned beside the others, whenever one of them needs it. So nobody is sent there from here
const way = path(list.STEPS).filter((one) => one.folder && one.step !== MATHEMATICS);
const { folder } = nextOf(ready, way);
const next = ready.find((one) => one.folder === folder);
const done = ready.filter((one) => progress(one.folder).done).length;

$(".path").textContent = words.path;
translate($(".other"), words.other);
$(".now").textContent = begun(next) ? fill(words.stopped, { place: place(begun(next)) }) : next === ready[0] ? words.first : words.next;
$(".lead h3").textContent = next[tongue];
$(".what").textContent = words.what[next.folder];
Object.assign($(".go"), { textContent: begun(next) ? ENTER.again : ENTER.first, href: link(next) });
if (done) $(".sofar").textContent = fill(done < ready.length ? words.sofar : words.all, { done, ready: ready.length });
$(".goal h2").innerHTML = words.goal.map((half) => `<span>${half}</span>`).join(" ");
$(".goal p").textContent = words.method;
$(".places").innerHTML = WAY.map(({ [tongue]: [name, question] }) => `<li><b>${name}</b> <span>${question}</span></li>`).join("");

// The way is a wire: its colour rises from the first step to the last, as a voltage does.
const colour = (n) => tint((n - 1) / STEPS.length);
const stop = (n) => `<span class="stop" style="--own: ${colour(n)}">${n}</span>`;
// The lessons that are ready, each with a picture of itself: tools/cards.js takes it.
const state = (one) => (progress(one.folder).done ? `<span class="done">${words.done}</span>` : begun(one) ? `<span class="begun">${fill(words.begun, { place: place(begun(one)) })}</span>` : "");
$(".ready h2").textContent = fill(words.ready, { n: ready.length });
$(".ready .under").textContent = words.shelf;
$(".shelf").innerHTML = STEPS.map((step) => [step, all(step).filter((one) => one.folder)]).filter(([, some]) => some.length).map(([{ n, short }, some]) => `<h3>${stop(n)}${short[tongue]}</h3>
  <ul>${some.map((one) => `<li><a href="${link(one)}"><img src="${one.folder}/card.webp" width="640" height="448" alt="" loading="lazy"><span><b>${one[tongue]}</b> ${state(one)}<span class="about">${words.what[one.folder]}</span></span></a></li>`).join("")}</ul>`).join("");

$(".twelve h2").textContent = words.whole;
$(".twelve .under").textContent = fill(words.way, { n: lessons.length, ready: ready.length });
const stage = ({ n, [tongue]: { name, learn, build } }) => `<li style="--from: ${colour(n)}; --to: ${colour(n + 1)}">
  <a href="#step-${n}">${stop(n)}<b>${name}</b></a><p><b>${words.learn}</b> ${learn}</p><p><b>${words.build}</b> ${build}</p></li>`;
$(".way").innerHTML = PARTS.map(({ [tongue]: name, steps }) => `<h3 style="--from: ${colour(steps[0])}">${name}</h3><ol>${steps.map((n) => stage(STEPS[n - 1])).join("")}</ol>`).join("");

$(".projects h2").textContent = words.projects;
$(".projects .under").textContent = words.links;
$(".family").append(...PROJECTS.map(({ name, after, [tongue]: what }) => {
  const one = document.createElement("li");
  one.innerHTML = `<div class="stand"></div><h3>${name}</h3><p class="after"><a href="#step-${after}">${fill(words.after, { n: after })}</a></p><p>${what}</p>`;
  one.firstChild.append(picture(name));
  return one;
}));

const count = (some) => {
  const open = some.filter((one) => one.folder).length;
  return fill(open ? words.some : words.count, { n: some.length, ready: open }).replace(/^1 lessons/, "1 lesson");
};
const lesson = (one) => {
  if (!one.folder) return `<li>${one[tongue]}</li>`;
  return `<li><a href="${link(one)}">${one[tongue]}</a> ${state(one)}</li>`;
};
$(".inside h2").textContent = words.inside;
$(".inside .under").textContent = words.order;
$(".index").innerHTML = STEPS.map((step) => `<details id="step-${step.n}">
  <summary><h3>${stop(step.n)}${step[tongue].name}</h3><span class="count">${count(all(step))}</span></summary>
  <div class="holds"><div>${step.groups.map((group) => `${group[tongue] && `<h4>${group[tongue]}</h4>`}<ol start="${group.lessons[0].n}">${group.lessons.map(lesson).join("")}</ol>`).join("")}</div>
  ${step.topics.length ? `<div><h4>${words.topics}</h4><dl>${step.topics.map(({ [tongue]: [name, about] }) => `<div><dt>${name}</dt> <dd>${about}</dd></div>`).join("")}</dl></div>` : ""}</div></details>`).join("");

const HOME = "https://github.com/jewel-nath/full-stack-robotics";
$("footer").innerHTML = `<a href="${HOME}">GitHub</a>`;
const { button, box } = tell(COMMON[tongue].tell, () => "First page");
$("footer").prepend(button, box);
/** Opens the step that the address names, and goes there: at the start too, for the parts were not there when the page was opened. */
function unfold() {
  const one = /^#step-\d+$/.test(location.hash) && $(location.hash);
  if (!one) return;
  one.open = true;
  one.scrollIntoView();
}
addEventListener("hashchange", unfold);
document.addEventListener("click", ({ target }) => target.closest?.(`a[href="${location.hash || "#"}"]`) && unfold()); // the address stays the same then
unfold();

// The robot drives once along the way of a project, from the idea to the finished robot, and stays there.
const TRIP = 7; // s
const long = matchMedia("(min-width: 941px)").matches ? 1800 : 760; // units: on a narrow page the robot is larger
const [from, to] = [92, long - 100];
const places = [...$(".places").children];
const car = robot();
const rider = svg("g", {}, car.node);
$(".road").append(svg("svg", { viewBox: `0 0 ${long} 124` }, svg("path", { class: "floor", d: "M-3000 122H5000" }), rider));
visited(tongue, "First page");
let start;
const beat = (now) => {
  start ??= now + 600;
  const part = Math.max(0, Math.min(1, (now - start) / 1000 / TRIP));
  const at = from + (to - from) * part * part * (3 - 2 * part); // it sets off and stops gently
  car.turn(at / ROBOT_WHEEL);
  rider.setAttribute("transform", `translate(${at.toFixed(1)} 122)`);
  places.forEach((one, n) => one.classList.toggle("reached", at + 92 >= (n * long) / places.length));
  if (part < 1) requestAnimationFrame(beat);
};
requestAnimationFrame(beat);
