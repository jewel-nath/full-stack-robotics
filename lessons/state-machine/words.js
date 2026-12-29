// What the page says, in both languages with the same parts. The programs are the ones that are copied: programs.js.

import { BUILD } from "./programs.js";

const JOBS = "../two-jobs/";
const SEES = "../distance-sensors/";
const BRIDGE = "../h-bridge/";
const INSIDE = "../inside-a-microcontroller/";
const FUSE = "../fuse-and-wire/";
const LEVEL = "../logic-level/";
const WDT = "https://docs.espressif.com/projects/esp-idf/en/stable/esp32/api-reference/system/wdts.html";
const KCONFIG = "https://github.com/espressif/esp-idf/blob/master/components/esp_system/Kconfig";
const REASON = "https://docs.espressif.com/projects/esp-idf/en/stable/esp32/api-reference/system/misc_system_api.html";
const CORE = "https://github.com/espressif/esp32-arduino-lib-builder/blob/master/configs/defconfig.common";
const MAIN = "https://github.com/espressif/arduino-esp32/blob/master/cores/esp32/main.cpp";
const UNO = "https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf";
const STOPS = "https://robotics-wiki.jewelnath.dev/wiki/guides/size-the-power-and-the-emergency-stop.html";
const WOKWI = "https://wokwi.com/projects/new/esp32";
const FLASH = "https://docs.espressif.com/projects/arduino-esp32/en/latest/installing.html";

const listing = (source) => `<code class="listing">${source.trimEnd().replaceAll("&", "&amp;").replaceAll("<", "&lt;")}</code>`;

export const WORDS = {
  bn: {
    title: "State machine আর watchdog",
    names: {
      combinations: "তিনটা flag-এর আটটা combination:", dashed: "গোলগুলো তিনটা flag, গাঢ় মানে true। ভাঙা দাগ: হতে পারে না", state: "State", moments: ["ঢোকার সময়", "থাকার সময়", "বেরোনোর সময়"], did: ["READY, সে দাঁড়িয়ে", "state বদলায়", "ঢোকার সময়: motor on", "থাকার সময়: speed ধরে রাখা, round 1", "থাকার সময়: speed ধরে রাখা, round 2", "থাকার সময়: speed ধরে রাখা, round 3", "বেরোনোর সময়: motor off", "state বদলায়", "READY, সে দাঁড়িয়ে"], stays: "থাকে", arrives: "“forward”", sinceLast: "শেষ “forward”-এর পরে কত second", speed: "speed, m/s",
      brainWell: "এই brain ভালো আছে", brainDead: "এই brain crash করেছে", fromBrain: "brain থেকে", robot: "robot", drives: "চলে", wellMute: "সে চলছে, আর কিছু আসছে না। সব ঠিক।", deadMute: "সে চলছে, আর কিছু আসছে না। একদম একই!", wellBeat: "Beat আসতেই থাকে: সব ঠিক।", deadBeat: "0.5 s কোনো beat নেই: সে থামে।",
      tooHot: "বেশি গরম", remote: "“forward”", person: "মানুষ: go", motor: "motor", coolNow: "Motor আবার ঠান্ডা। এবার?", againHot: "গরম, ঠান্ডা, আবার গরম, চলতেই থাকে", staysLocked: "ঠান্ডা, তবু LOCKED-ই থাকে", personSaid: "একজন দেখেছে, আর go বলেছে",
      safe: { off: ["গড়িয়ে চলে", "গড়িয়ে নামে", "পড়ে যায়"], brake: ["তাড়াতাড়ি থামে", "ধীরে ধীরে নামে", "ধীরে ধীরে নামে"], hold: ["তাড়াতাড়ি থামে", "দাঁড়িয়ে থাকে", "ধরে রাখে"] },
      roundsDone: "loop-এর কয় round", dog: "Watchdog", off: "off", restarts: "কামড় দিল: chip আবার শুরু হয়", locked: "Program নতুন করে শুরু, LOCKED-এ অপেক্ষা করে", leftFor: "আর {n} s বাকি",
      rounds: "Round", distance: "Distance", fed: "খাওয়ানো", restart: "restart", trouble: { hang: "loop আটকে গেছে", skip: "একটা কাজ আর হচ্ছে না" }, found: "2 s খাওয়ানো হয়নি: watchdog ধরে ফেলেছে।", fedOn: "ওকে খাওয়ানো চলছেই, তাই কিছু ধরে না।",
      room: "50 cm", rollsNote: "গাঢ়: motor এখনো চলছে, হালকা: গড়াচ্ছে",
      restart5: ["1. Watchdog chip-কে আবার শুরু করায়", "2. Pin ছেড়ে দেয়, 10 kΩ motor-কে off রাখে", "3. তোমার program একদম গোড়া থেকে শুরু", "4. “কেন আবার শুরু হলাম?” Watchdog", "5."], begins: { READY: "5. State READY, আর “forward” এখনো আসছে", LOCKED: "5. State LOCKED, কেউ go না বলা পর্যন্ত" }, stillForward: "remote এখনো “forward” পাঠাচ্ছে",
      judged: {
        silence: { empty: "খালি, তাই সে চলতেই থাকে।", right: "সে থামে। ঠিক!", DRIVE: "খালি রাখার মতোই: সে চলতেই থাকে।", LOCKED: "সে থামে, কিন্তু radio-তে ছোট একটা ফাঁক পড়লেই কাউকে হেঁটে ওর কাছে যেতে হয়।" },
        forward: { empty: "খালি, তাই LOCKED-ই থাকে। সেটাই ঠিক, তবু লিখে রাখো।", right: "সে LOCKED-ই থাকে। ঠিক: remote fault শেষ করতে পারে না।", DRIVE: "fault আছে এমন robot-কে remote চালিয়ে দিচ্ছে!", READY: "READY, আর পরের “forward”-এই সে চলতে শুরু করে!" },
      },
      verdicts: { early: "এক round-এর চেয়েও ছোট: সুস্থ program-কেও কামড়ায়।", close: "বেশি কাছে: একটা round একটু লম্বা হলেই কামড়।", good: "ভালো: দুদিকেই জায়গা আছে। 0.5 m/s মানে second-এ 50 cm, তাই বড়জোর (50 − 25) ÷ 50 = 0.5 s।", late: "বেশি দেরি: সে অনেক দূর চলে যায়।" },
      gripper: { rows: ["OPEN", "CLOSING", "HOLDING"], columns: ["close", "touches", "2 s যায়", "open"], cells: [["CLOSING", "থাকে", "থাকে", "A"], ["থাকে", "HOLDING", "B", "OPEN"], ["C", "থাকে", "থাকে", "OPEN"]], says: ["CLOSING", "এখনো CLOSING, আর motor ঠেলেই চলেছে"] },
      light: "LED", finger: "আঙুল", commands: "“forward”", letter: "অক্ষর", green: "LED C", red: "LED A", stands: "কিছুই এগোয় না",
    },
    kit: { board: ["ESP32 board", "Arduino Uno না"], cable: ["USB cable", "data-ও যায় এমন"], bread: ["Breadboard", "সব জোড়া লাগে"], leds: ["3টা LED", "লাল, হলুদ, সবুজ"], ohms: ["3 × 330 Ω", "LED প্রতি একটা"], key: ["Push button", "6 × 6 mm"], wires: ["9টা তার", "যেকোনো রঙ"], computer: ["Computer", "Wokwi-র জন্য এটাই যথেষ্ট"] },
    learn: [
      {
        name: "তিনটা flag",
        title: "Robot কি একসাথে চলে আর দাঁড়ায়?",
        lines: [
          "Robot অনেক সময় ঠিকমতো থামে না, কারণ ওর program জানেই না সে এই মুহূর্তে কী করছে। এই lesson সেটা ঠিক করে। শেষে তোমার robot command থেমে গেলে নিজে থামবে, আর program আটকে গেলে নিরাপদে আবার শুরু হবে।",
          "এই program সেটা মনে রাখে তিনটা <b>flag</b>-এ, মানে এমন variable যা শুধু true বা false। Robot দাঁড়িয়ে আছে। যেভাবে খুশি চাপো: [drive:Drive], [stop:Stop], [fault:Fault], ধরো motor বেশি গরম। বা [again:আবার প্রথম থেকে]।",
        ],
        after: ["প্রতিটা function নিজের flag বসায়, আর অন্য একটার কথা ভুলে যায়। তিনটা flag-এর combination 2 × 2 × 2 = 8টা, আর তার মধ্যে মানে আছে শুধু তিনটার: সে চলে, সে দাঁড়িয়ে, বা fault নিয়ে দাঁড়িয়ে।"],
        remember: "Flag দিয়ে robot একই সময়ে চলতেও পারে, দাঁড়াতেও পারে। যা সত্যি হতে পারে না, program যেন সেটা বলতেই না পারে।",
        aside: ["Function-গুলো ঠিক করে নিলেই তো হয়?", "হ্যাঁ, এখানে হয়। কিন্তু একটা করে flag বাড়লে combination হয় দ্বিগুণ, আর প্রতিটা function-কে সব flag-এর কথা ভাবতে হয়। একদিন না একদিন একটা বাদ পড়েই।"],
      },
      {
        name: "একটা variable",
        title: "সবগুলোর জায়গায় একটা variable",
        lines: [
          `তাই variable থাকে একটাই, <code>state</code>। যেকোনো মুহূর্তে সে তিনটার একটা: <b>READY</b>, দাঁড়িয়ে আছে, চলতে পারে। <b>DRIVE</b>, চলছে। <b>LOCKED</b>, কিছু একটা গোলমাল হয়েছিল, তাই চলতে পারবে না। State আর তীর <a href="${JOBS}?bn#learn-8">তুমি চেনো</a>। তীরের শব্দগুলোর মানে, আর LOCKED-এ কীভাবে যায়, আসছে পরের screen-এ।`,
          "নতুন হলো তিনটা জায়গা, যেখানে কাজ হয়। একবার চলাটা দেখো, [step:এক ধাপ করে]। এখন: {did}।",
          "<b>ঢোকার সময়</b> motor on হয়, একবার। <b>থাকার সময়</b> speed ধরে রাখা হয়, প্রতি round-এ। <b>বেরোনোর সময়</b> motor off হয়, একবার।",
        ],
        remember: "State যা on করে, বেরোনোর সময় সে-ই off করে। তখন কোন তীর ধরে বেরোল, তাতে কিছু আসে যায় না।",
        aside: ["এটা তো enum আর switch?", "হ্যাঁ, ঠিক তাই। <code>enum State { READY, DRIVE, LOCKED };</code> 0, 1 আর 2-কে এই নামগুলো দেয়। আর <code>state</code> বদলাতে পারে শুধু <code>go()</code>, তাই ঢোকা বা বেরোনোর কাজ কেউ ভুলতে পারে না।"],
      },
      {
        name: "ছক",
        title: "যেটা কেউ ভাবেনি",
        lines: [
          "<b>Event</b> মানে কিছু একটা ঘটা। “forward” আসে remote থেকে, radio-তে। “silence”: 0.5 s ধরে কিছু আসেনি। “fault”: motor driver গোলমাল জানায়। “go”: robot-এর পাশে দাঁড়ানো একজন অনুমতি দেয়।",
          "3 state × 4 event মানে 12টা ঘর। প্রতিটায় লেখা পরের state। দুটো এখনো খালি।",
        ],
        ask: "সে চলছে, আর radio link কেটে গেল। এবার?",
        options: ["থামবে", "ধীর হবে", "চলতেই থাকবে"],
        right: 2,
        replies: [
          "না, সে চলতেই থাকে, সোজা দেয়ালে। ঘরটা খালি, তাই কিছুই করা হয় না। শেষ command ছিল “forward”, আর কেউ সেটা ফিরিয়ে নেয়নি।",
          "না, সে পুরো speed-এই চলতে থাকে। ঘরটা খালি, তাই কিছুই করা হয় না। শেষ command ছিল “forward”, আর কেউ সেটা ফিরিয়ে নেয়নি।",
          "ঠিক, সোজা দেয়ালে। ঘরটা খালি, তাই কিছুই করা হয় না। শেষ command ছিল “forward”, আর কেউ সেটা ফিরিয়ে নেয়নি।",
        ],
        after: ["<span class='later'>দুটোই ভরো: ঠিক না হওয়া পর্যন্ত চাপো [silence:DRIVE, silence] আর [forward:LOCKED, forward]। {box}: {judged}</span>"],
        remember: "ছকের একটা খালি ঘর মানে এমন একটা প্রশ্ন, যা কেউ করেনি।",
      },
      {
        name: "নিজে থামা",
        title: "আর কতদূর যায়?",
        lines: [
          `Remote চেপে রাখলে second-এ 10 বার “forward” আসে, আর program প্রতিবার সময়টা লিখে রাখে। একটা <b>limit</b>-এর চেয়ে বেশি সময় ধরে কিছু না এলে program brake করে, এখানে প্রতি second-এ 1 m/s। হিসাবটা তুমি চেনো, <a href="${SEES}?bn#learn-11">থামার পথ</a> থেকে।`,
        ],
        sliders: { speed: "Speed", limit: "Limit" },
        sum: [["Limit পর্যন্ত", "{speed} m/s × {limit} s = {knows} cm"], ["Brake-এর সময়", "{speed} ÷ 1 = {time} s"], ["Brake করতে করতে", "{half} m/s × {time} s = {slows} cm"], ["মোট", "{all} cm"]],
        after: ["Brake করার সময় speed গড়ে অর্ধেক। তাই motor চালানো বন্ধ করে {limit} s পরে, কিন্তু robot দাঁড়ায় {stands} s পরে।"],
        remember: "Limit না থাকলে শেষ command চিরকাল চলে।",
        aside: ["Limit কত ছোট হতে পারে? আর program-এ?", "Limit বেশি ছোট হলে radio-র প্রতিটা ছোট ফাঁকই robot-কে থামিয়ে দেয়। <code>if (now - lastCommand >= 500) go(READY);</code> থাকে loop-এর ভেতরে, command নেওয়ার জায়গায় না। কিছু না এলে ওই জায়গায় program যায়ই না। এই robot-এ DRIVE থেকে বেরোনোর <code>motorOff()</code> মানে brake।"],
      },
      {
        name: "বেঁচে থাকার চিহ্ন",
        title: "সব ঠিক, নাকি সব শেষ?",
        lines: [
          "সব order second-এ 10 বার আসে না। অনেক robot-এ আরেকটা বড় computer থাকে, ওর brain। সে ESP32-কে একবারই বলে, কালো দাগে: রান্নাঘরে যাও। তারপর সে চুপ, কারণ কিছুই বদলায়নি। নিচেরটাও চুপ, কিন্তু লাল দাগে সে crash করেছে।",
          "[mute:Robot শুধু এটুকুই পায়]। সে কি বলতে পারে, কোন brain ভালো আছে?",
          "এবার দুজনেই প্রতি 100 ms-এ ছোট একটা message পাঠায়: “আমি আছি”। এর নাম <b>heartbeat</b>। [beat:Heartbeat সহ]।",
        ],
        remember: "Heartbeat থাকলে চুপ মানে: কিছু একটা নষ্ট। আর তখন robot থামে।",
        aside: ["এটা পাঠাবে কে?", "যে loop ভাবার কাজ করে, সে-ই। একটা timer নিজে নিজে পাঠালে ভাবা অনেক আগে থেমে গেলেও beat চলতে থাকে। একই ফাঁদ আবার দেখবে “কোথায় খাওয়াবে”-তে। Limit 0.5 s হলে robot থামার আগে চারটা beat হারাতে পারে।"],
      },
      {
        name: "শুধু go বললে",
        title: "Fault শেষ। এবার চলবে?",
        lines: ["একটা মোজা চাকা আটকে দিয়েছে, তাই motor অনেক বেশি current নেয়, আর বেশি গরম হয়ে যায়। ওর driver fault জানায়, আর state হয় LOCKED। একটু পরে motor ঠান্ডা, fault শেষ। Remote-এ কেউ এখনো “forward” চেপে আছে।"],
        ask: "Robot কি এখন নিজে নিজে চলতে পারে?",
        options: ["হ্যাঁ, fault তো শেষ", "হ্যাঁ, তবে ধীরে", "না"],
        right: 2,
        replies: [
          "না। মোজাটা এখনো আছে, তাই সে আবার গরম হবে। আর হয়তো ঠিক এখনই কারো আঙুল চাকার ভেতরে, মোজাটা টেনে বের করছে।",
          "না, ধীরেও না। হয়তো ঠিক এখনই কারো আঙুল চাকার ভেতরে, মোজাটা টেনে বের করছে। আর মোজাটা এখনো আছে।",
          "ঠিক। মোজাটা এখনো আছে, তাই সে আবার গরম হবে। আর হয়তো ঠিক এখনই কারো আঙুল চাকার ভেতরে, মোজাটা টেনে বের করছে।",
        ],
        after: ["<span class='later'>মিলিয়ে দেখো: [alone:নিজে নিজে চলে], [latched:go-র জন্য অপেক্ষা করে]। এমন fault-কে বলে <b>latched</b>: কারণটা চলে গেলেও সে থাকে, যতক্ষণ না একজন মানুষ সেটা শেষ করে।</span>"],
        remember: "Fault শেষ করে মানুষ, জেনেবুঝে। সে নিজে নিজে শেষ হয় না।",
      },
      {
        name: "নিরাপদ মানে কী",
        title: "“Off” কি সবসময় নিরাপদ?",
        lines: [
          `LOCKED-এ robot-এর নিরাপদ থাকার কথা। কিন্তু সেটা কী? দেখো: মেঝেতে একটা robot, ঢালে একটা, আর load হাতে একটা arm। [off:Motor off]: কেউ কিছু ধরে নেই। [brake:Motor দিয়ে brake]: <a href="${BRIDGE}?bn#learn-4">H-bridge</a>-এর মতো, ওর দুই মাথা জোড়া।`,
          `সমান মেঝেতে এটাই যথেষ্ট। কিন্তু motor brake করে শুধু যখন কিছু তাকে ঘোরায়, কারণ তখনই সে নিজে একটা voltage বানায়। তাই ঢালের robot আর arm তবু নামে, শুধু ধীরে। সেখানে লাগে [hold:এমন brake যা ধরে রাখে]: একটা spring তাকে চেপে বন্ধ রাখে, আর খোলে শুধু বিদ্যুৎ। তাই বিদ্যুৎ ছাড়াও সে ধরে রাখে। বা এমন gearbox, যাকে load উল্টো দিকে ঘোরাতে পারে না: worm gear, যেখানে একটা screw চাকা ঘোরায়, কিন্তু চাকা screw-কে কখনো না।`,
        ],
        remember: "সমান মেঝে: motor-এর নিজের brake-ই যথেষ্ট। ঢাল বা load: এমন brake, যা বিদ্যুৎ ছাড়াও ধরে রাখে। শুধু “off” নিরাপদ সেখানে, যেখানে কিছু গড়ায় না, পড়েও না।",
        aside: ["আর এমন brake না থাকলে?", "তাহলে arm-কে ধরে রাখতে হয় motor-কেই, সারাক্ষণ current দিয়ে, আর off করার আগে program তাকে ধীরে নামিয়ে দেয়। এটা কাজ করে যতক্ষণ program আর বিদ্যুৎ আছে। বিদ্যুৎ চলে গেলে arm পড়ে যায়।"],
      },
      {
        name: "Loop আটকে যায়",
        title: "আর program নিজেই আটকে গেলে?",
        lines: [
          `লাইন 2 তোমার limit, ms-এ। লাইন 3 একটা sensor-এর জন্য অপেক্ষা করে। উত্তর কখনো না এলে loop <b>hang</b> করে, মানে আটকে যায়, আর এগোয় না। [hang:আটকে দাও]। Motor ঘুরতেই থাকে, কারণ PWM, মানে ওর দ্রুত on-off, বানায় <a href="${INSIDE}?bn#learn-8">program-এর পাশের একটা যন্ত্র</a>। আর লাইন 2-এ কেউ আর যায় না।`,
          "তাই chip-এ একটা <b>watchdog</b> আছে: নিজের একটা counter, যেটা কমতে থাকে, এখানে 2 s থেকে। Program-কে সময়মতো তাকে <b>খাওয়াতে</b> হয়, তাতে সে আবার পুরোটা থেকে শুরু করে। না হলে সে chip-কে আবার শুরু করায়।",
          "[dog:Watchdog on করো], আর নিজেই loop হও। [feed:খাওয়াও]: প্রতিটা চাপ loop-এর এক round। কয়েকবার করো, তারপর আর চেপো না: তুমি আটকে গেছ।",
        ],
        remember: "Limit নজর রাখে command-এর ওপর, watchdog নজর রাখে program-এর ওপর।",
      },
      {
        name: "কোথায় খাওয়াবে",
        title: "ওকে কোথায় খাওয়াবে?",
        lines: [`একটা লাইন লাগে, যেটা watchdog-কে খাওয়ায়। তিনটা জায়গা আছে: loop-এর প্রথম লাইন। বা একটা timer, যেটা প্রতি 100 ms-এ নিজেই loop-কে থামিয়ে একটা function ডাকে, loop যা-ই করুক (আরো আছে “<a href="../interrupt/?bn">Interrupt</a>”-এ)। বা একদম শেষে, যখন প্রতিটা কাজ লিখে রেখেছে যে সে শেষ।`],
        ask: "কোন জায়গায় সবচেয়ে বেশি গোলমাল ধরা পড়ে?",
        options: ["প্রথম লাইন", "Timer", "শেষে"],
        right: 2,
        replies: [
          "না, পুরোপুরি না। পুরো loop আটকে গেলে ধরা পড়ে। কিন্তু শুধু একটা কাজ বারবার বাদ পড়লে loop ঘুরতেই থাকে, খাওয়াতেও থাকে। দুটোই ধরে শুধু শেষেরটা।",
          "না, এটাই সবচেয়ে খারাপ জায়গা। Loop অনেক আগে আটকে গেলেও timer খাওয়াতেই থাকে। Watchdog কখনো কিছু ধরে না। দুটো গোলমালই ধরে শুধু শেষেরটা।",
          "ঠিক। Loop আটকে গেলে সে শেষ পর্যন্ত পৌঁছায় না। একটা কাজ বাদ পড়লে তার লেখাটা থাকে না। দুবারই কেউ খাওয়ায় না। Timer সবচেয়ে খারাপ জায়গা: loop অনেক আগে আটকে গেলেও সে খাওয়াতেই থাকে।",
        ],
        after: ["<span class='later'>দেখো: [first:প্রথম লাইন], [timer:timer], [end:শেষে], যখন [hangs:loop আটকে যায়] বা [skips:distance আর পড়া হয় না]।</span>"],
        remember: "খাওয়াও শুধু এক জায়গায়: loop-এর শেষে, যখন সব কাজ হয়ে গেছে।",
        aside: ["কাজ খবর দেয় কীভাবে? আর <code>enableLoopWDT()</code>?", "নিজের একটা flag দিয়ে, যেমন <code>distanceDone = true;</code>, যখন সে সত্যিই পড়েছে। শেষে <code>allReported()</code> দেখে সবগুলো true কি না, আর আবার false করে দেয়। একটা কাজ বাদ পড়ে যেমন তখন, যখন ওর sensor খুলে গেছে আর function সাথে সাথে ফিরে আসে।", "ESP32-তে 5 s-এর একটা watchdog শুরু থেকেই on, কিন্তু সে নজর রাখে chip-এর নিজের কাজের ওপর, তোমার <code>loop()</code>-এর ওপর না: আমরা ওটা 38 second আটকে রেখেছি, কিছুই হয়নি। <code>enableLoopWDT()</code> সেটা বদলায়, আর খাওয়ায় দুই round-এর মাঝখানে। তাই সে আটকে যাওয়া loop ধরে, কিন্তু বাদ পড়া কাজ ধরে না, ঠিক প্রথম লাইনের মতো।", "সবাই জানালে তবেই খাওয়াতে চাইলে ওটা বাদ দাও, <code>setup()</code>-এ লেখো <code>esp_task_wdt_add(NULL);</code>, আর শেষে খাওয়াও <code>esp_task_wdt_reset();</code> দিয়ে। Build-এ তুমি সেটাই করবে।"],
      },
      {
        name: "কতক্ষণ",
        title: "সে কতক্ষণ অপেক্ষা করবে?",
        lines: [
          "এই loop-এর সবচেয়ে লম্বা round 45 ms। Robot চলে 0.5 m/s-এ, আর একা একা যেতে পারে বড়জোর 50 cm। Watchdog chip-কে আবার শুরু করালে motor off। কিন্তু brake করতে program লাগে, আর সেটা তখন নেই: robot 25 cm গড়ায়। এক round-এর চেয়ে ছোট সময়ও ভুল, তখন সে সুস্থ program-কেও কামড়ায়। একটা ভালো সময় খোঁজো:",
        ],
        sliders: { dogTime: "Watchdog" },
        sum: [["Motor এখনো চলছে", "0.5 m/s × {dogTime} ms = {on} cm"], ["গড়ানো সহ", "{on} + 25 = {far} cm, আছে 50"]],
        after: ["{verdict}"],
        remember: "কমপক্ষে সবচেয়ে লম্বা round-এর তিন গুণ, আর বড়জোর (জায়গা − গড়ানো) ÷ speed।",
        aside: ["তিন গুণ কেন? আর কোন কোন সময় আছে?", "একদিন একটা round তোমার মাপা সবগুলোর চেয়ে লম্বা হবে, আর তখন watchdog যেন সাথে সাথে না কামড়ায়। তিন গুণ আমাদের বেছে নেওয়া, কোনো নিয়ম না।", "ESP32-তে ms তুমি নিজেই ঠিক করো। শুরু থেকে যেটা আছে, সে অপেক্ষা করে 5 s, চলন্ত robot-এর জন্য অনেক বেশি। Arduino Uno-তে দশটা ধাপ, 16 ms থেকে 8 s।", "ESP32-তে আরেকটা আছে, যে interrupt বেশি সময় নেয় তার জন্য: 300 ms।"],
      },
      {
        name: "আবার শুরু হওয়ার পরে",
        title: "সে কোন state-এ জাগবে?",
        lines: [
          `Chip আবার শুরু হয়, সব variable নতুন। তোমার প্রথম লাইনের আগে pin কিছুই ধরে রাখে না, তাই <a href="${INSIDE}?bn#learn-12">10 kΩ</a> motor-কে off রাখে। তারপর program জিজ্ঞেস করতে পারে, কেন সে আবার শুরু হলো। কিন্তু আঙুল এখনো remote-এ।`,
          "তাকে শুরু করাও [ready:READY-তে], তারপর [locked:LOCKED-এ]।",
          `এখন তোমার robot থামে command থেমে গেলে, আর program আটকে গেলেও। কিন্তু এসবই আছে সেই chip-এর ভেতরে, যেটা নিজেই নষ্ট হতে পারে। তার জন্য আছে ছোট আরেকটা chip, যাকে একইভাবে খাওয়াতে হয়। আর মানুষের জন্য লাগে এমন একটা <a href="${FUSE}?bn#learn-10">stop button, যেটা motor-এর supply কেটে দেয়</a>, কোনো program ছাড়াই।`,
        ],
        remember: "প্রতিবার শুরুতে robot LOCKED, আর সে বলে কেন। তাকে জাগায় শুধু মানুষের go।",
        aside: ["কারণটা সে কীভাবে জানে?", "<code>esp_reset_reason()</code> একটা সংখ্যা দেয়, যার একটা নাম আছে: <code>ESP_RST_POWERON</code> সাধারণ শুরু, <code>ESP_RST_TASK_WDT</code> watchdog, <code>ESP_RST_BROWNOUT</code> supply এক মুহূর্তের জন্য বেশি কমে গিয়েছিল। লিখে রাখো বা print করো, নইলে কেউ জানতেই পারবে না যে robot-এ গোলমাল আছে।"],
        sources: [
          `ESP32-র watchdog, 5 s আর 300 ms: <a href="${WDT}">Espressif, Watchdogs</a> আর <a href="${KCONFIG}">ওর setting</a>। কারণগুলো: <a href="${REASON}">esp_reset_reason</a>। Espressif-এর নিজের setting-এ সময় পেরোলে শুধু সাবধান করে। Arduino core-এ সে <a href="${CORE}">chip-কে আবার শুরু করায়</a>। <a href="${MAIN}">এখানে</a> দেখা যায় যে সে খাওয়ায় দুই round-এর মাঝে।`,
          `Uno, 16 ms থেকে 8 s: <a href="${UNO}">ATmega328P-এর data sheet</a>, table 10-3। Brake, আর বিদ্যুৎ ছাড়া কী পড়ে: <a href="${STOPS}">Robotics Wiki</a>।`,
          "2026-12-29-এ Wokwi-তে চালিয়ে দেখা, আসল board-এ না: <code>loop()</code>-এর ওপর কেউ নজর রাখে না (38 s), watchdog কামড়ায় 2 s আর 5 s পরে, আর ওর Uno-তে loop আটকে গেলেও timer খাওয়াতেই থাকে।",
          "ধরে নেওয়া: 0.5 m/s, প্রতি second-এ 1 m/s brake আর 0.5 m/s গড়িয়ে কমা, 50 cm জায়গা, লম্বা round-এর তিন গুণ, আর ঢালে ও arm-এ নামা কত দ্রুত। পথগুলো হিসাব করা। 45 ms হলো “একসাথে দুটো কাজ”-এর তিনটা কাজ।",
        ],
      },
    ],
    practice: [
      {
        name: "খালি ঘর",
        ask: "তিনটা ঘর খালি। কোনটায় ক্ষতি হয়?",
        how: "Gripper মানে দুই আঙুলের একটা হাত। এটা বন্ধ হতে থাকে, যতক্ষণ না আঙুলে কিছু ঠেকে। একটা sensor সেটা জানায়। এখন মাঝখানে কিছুই নেই।",
        options: ["A: OPEN, আর “open” এল", "B: CLOSING, আর 2 s গেল", "C: HOLDING, আর “close” এল"],
        right: 1,
        replies: [
          "না। সে তো খোলাই, তাই কিছু না হলে ক্ষতি নেই। ঠেকার মতো কিছু না থাকলে কোন ঘরটা লাগে?",
          "ঠিক। কিছুই ঠেকে না, তাই সে CLOSING-এই থাকে, আর motor আঙুল দুটো চেপেই চলে, যতক্ষণ না বেশি গরম হয়। ঘরে বসবে OPEN, সাথে একটা message।",
          "না। সে তো ধরেই আছে, তাই কিছু হওয়ার দরকার নেই। ঠেকার মতো কিছু না থাকলে কোন ঘরটা লাগে?",
        ],
      },
      {
        name: "Link ছাড়া",
        ask: "Radio link কেটে গেল। Robot আর কত cm যায়?",
        how: "সে চলে 0.4 m/s-এ। Limit 0.6 s, তারপর সে brake করে প্রতি second-এ 1 m/s।",
        unit: "cm",
        replies: {
          right: "ঠিক। Limit পর্যন্ত 0.4 × 0.6 = 0.24 m। তারপর 0.4 s ধরে brake, গড়ে 0.2 m/s, তাতে 0.08 m। মোট 32 cm।",
          metres: "Metre-এ ঠিক। cm-এ লেখো।",
          knows: "এটা শুধু limit পর্যন্ত। তারপর সে brake-ও করে।",
          slows: "এটা শুধু brake করার পথ। তার আগে limit-এর 0.6 s যায়।",
          full: "প্রায়। Brake করার সময় speed সারাক্ষণ 0.4 m/s থাকে না। গড়ে তার অর্ধেক।",
          wrong: "না। আগে speed × limit। তারপর brake-এর সময়, 0.4 ÷ 1, গুণ অর্ধেক speed, মানে গড়। দুটো যোগ করো, cm-এ।",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "পেট ভরা watchdog",
        ask: "এই robot আটকে যায়, আর ওর watchdog কখনো কামড়ায় না। কোন লাইনের দোষ?",
        how: "<code>callSensor()</code> sensor-এর কাছে উত্তর চায়। ওর তার খুলে গেছে।",
        options: ["লাইন 2, readWheels()", "লাইন 4, while", "লাইন 6, feedDog()"],
        right: 1,
        replies: [
          "না, এটা নিজের কাজ করে এগিয়ে যায়। উত্তর না এলে loop কোথায় আটকায়?",
          "ঠিক। Loop ঠিক এখানেই আটকায়, আর সারাক্ষণ watchdog-কে খাওয়ায়। While থেকে খাওয়ানোটা সরাও। আরো ভালো: অপেক্ষার একটা limit দাও।",
          "না, এটা ঠিক জায়গা, একদম শেষে। কিন্তু loop সেখানে পৌঁছায়ই না। সে কোথায় আটকায়, আর সেখানে কী করে?",
        ],
      },
      {
        name: "জেগে ওঠা",
        ask: "এরপর program কোন state-এ শুরু হওয়া উচিত?",
        how: "Battery দুর্বল ছিল, আর চলার মাঝখানে voltage এক মুহূর্তের জন্য এত কমে গেল যে chip আবার শুরু হলো। Program ওর শেষ state flash-এ লিখে রেখেছিল: DRIVE। Remote এখনো “forward” পাঠাচ্ছে।",
        options: ["DRIVE-এ, আগের মতো", "READY-তে", "LOCKED-এ"],
        right: 2,
        replies: [
          "না। তাহলে চালু হওয়ামাত্র সে নিজে নিজে চলতে শুরু করে। আর এর মধ্যে হয়তো কেউ তাকে হাতে তুলে নিয়েছে।",
          "না। “forward” এখনো আসছে, তাই সে সাথে সাথে DRIVE-এ চলে যায়। সেটা নিজে নিজে চলা শুরু করারই সমান।",
          "ঠিক। সে দাঁড়িয়ে থাকে, বলে “voltage বেশি কম”, আর একজন মানুষের go-র জন্য অপেক্ষা করে। মানুষটা আগে battery দেখে।",
        ],
      },
    ],
    build: [
      {
        name: "যা লাগবে",
        title: "তিন আলোর একটা robot",
        lines: [
          "তিনটা LED হলো robot: A, লাল, মানে LOCKED। B, হলুদ, মানে READY। C, সবুজ, জ্বলে-নেভে যতক্ষণ motor ঘুরত। Button হলো remote: যতক্ষণ চেপে রাখো, সে second-এ 10 বার “forward” বলে। বাকিটা তুমি type করো। (ছবিতে যা জ্বলে, তা-ই হলুদ।)",
          `1. সবচেয়ে সহজ, শুধু browser: <a href="${WOKWI}">Wokwi</a> একটা ESP32 board সহ নতুন project খোলে আর তার program চালায়, account ছাড়াই।<br>2. বা ছবির জিনিসগুলো, সত্যিকারের board আর <a href="${FLASH}">Arduino IDE</a> সহ। <a href="${JOBS}?bn#build-1">“একসাথে দুটো কাজ”</a>-এর breadboard এখনো থাকলে সব তৈরিই আছে।`,
        ],
        warning: "প্রতিটা LED-র নিজের 330 Ω লাগবেই। বিদ্যুৎ আসে শুধু USB cable থেকে, আর জোড়া লাগানোর সময় সেটা খোলা থাকে। এই pin-গুলোতে সত্যিকারের motor লাগিও না।",
        aside: ["আর Arduino Uno?", "ওরও watchdog আছে, শুধু ডাকতে হয় অন্যভাবে: <code>#include &lt;avr/wdt.h&gt;</code>, তারপর <code>wdt_enable(WDTO_2S);</code> আর <code>wdt_reset();</code>। এখানের দুটো program শুধু ESP32-র জন্য।"],
      },
      {
        name: "জোড়া লাগানো",
        title: "এবার জোড়া লাগাও",
        lines: [`Wokwi: [parts:part-গুলো copy করো]। ওপরে বাঁয়ে diagram.json নামের tab নাও, আগের সব মুছে বসাও, তারপর নিচে Next। Board-এ একই নম্বরের F থেকে J <a href="${LEVEL}?bn#build-2">ভেতরে জোড়া</a>, আর লম্বা − rail পুরোটাই একটা।`],
        ticks: [
          "USB cable খোলো।",
          "GND থেকে তার, ওপরের − rail-এ।",
          "তিনটা 330 Ω: H2 থেকে H6, H10 থেকে H14, H18 থেকে H22।",
          "তিনটা LED, লাল, হলুদ, সবুজ। লম্বা পা F6, F14, F22-তে। খাটো পা F8, F16, F24-তে।",
          "খাটো পা থেকে − rail-এ: তার J8, J16 আর J24 থেকে।",
          "Button, মাঝের খাঁজের ওপর: E26, E28, F26, F28। তার J28 থেকে − rail-এ।",
          "চারটা তার: 18 থেকে J2, 19 থেকে J10, 21 থেকে J18, 23 থেকে J26।",
          "ছবির সাথে মেলাও। তারপর USB cable লাগাও।",
        ],
      },
      {
        name: "ছেড়ে দাও",
        title: "Remote ছেড়ে দাও",
        lines: [
          "[plain:Program copy করো]। ওর limit 500 ms। থামলে সে print করে, আঙুল button ছাড়ার পরে কত ms গেছে।",
          "আগে কাগজে লেখো: ঠিক 500, বেশি, নাকি কম? শেষ “forward” গেছে আঙুল সরার একটু আগে।",
        ],
        ticks: [
          "Wokwi: sketch.ino নামের tab-এ আগের সব মুছে বসাও, পাশের সবুজ start button চাপো, আর অপেক্ষা করো। Board: Arduino IDE, Upload, Serial Monitor 115200 baud-এ।",
          "লাল জ্বলে। Button চাপো: কিছুই না। LOCKED ওকে শোনে না।",
          "সে যেখানে print করে, তার নিচে লেখার একটা লাইন আছে। ওখানে <code>g</code> লিখে Enter চাপো। হলুদ।",
          "Button চেপে রাখো: সবুজ জ্বলে-নেভে। ছেড়ে দাও। পাঁচবার করো।",
        ],
        ask: "তোমার একটা সংখ্যা:", unit: "ms",
        replies: {
          right: "ঠিক, 400 আর 500-এর মাঝে। Limit গোনে শেষ “forward” থেকে, আর সেটা আঙুলের চেয়ে 100 ms পর্যন্ত পুরোনো। Command থেমে গেছে, আর তোমার robot নিজে থেমেছে।",
          more: "500-এর বেশি হওয়ার কথা না। তোমার program-এ LIMIT কি 500?",
          wrong: "400 আর 500-এর মাঝে হওয়ার কথা। “ms after the finger”-এর আগের সংখ্যাটা নাও।",
          empty: "একটা সংখ্যা লেখো।",
        },
        aside: ["আমরা যে ফাঁদে পড়েছিলাম, আর পুরো program", `আমাদের প্রথম program মাঝে মাঝে অকারণে থামত, আর print করত: 4294967295 ms চুপ। ওপরে সে নিত <code>now</code>, আর নিচে <code>lastCommand = millis()</code>। সেটা 1 ms পরের, তাই <code>now - lastCommand</code> হলো −1, আর <code>uint32_t</code>-তে সেটা <a href="${JOBS}?bn#learn-4">প্রায় 430 কোটি</a>। তাই এক round-এ ঘড়ি পড়ো একবার, আর সব জায়গায় সেই সংখ্যাটাই নাও।`, listing(BUILD.plain)],
      },
      {
        name: "একটা fault",
        title: "Fault হলো, আঙুল সরেনি",
        lines: ["একই program। এবার তুমি motor driver: <code>f</code> অক্ষরটা একটা fault জানায়। আগে বলো: আঙুল button-এই আছে। <code>f</code>-এর পরে robot কী করবে, আর <code>g</code>-এর পরে? Wokwi-তে Ctrl চেপে (Mac-এ Cmd) button-এ click করো, তাহলে সেটা চাপাই থাকে।"],
        ticks: ["সবুজ জ্বলা-নেভা পর্যন্ত button চেপে রাখো।", "<code>f</code> লেখো, Enter। 5 second অপেক্ষা করো।", "<code>g</code> লেখো, Enter। আঙুল সারাক্ষণ button-এই।"],
        ask: "f-এর পরে কী হলো?",
        options: ["সবুজ জ্বলতে-নিভতেই থাকল", "লাল, g পর্যন্ত", "লাল, একটু পরে আবার সবুজ"],
        right: 1,
        replies: [
          "তাহলে f পৌঁছায়নি। সেটা কি Serial Monitor-এর লাইনে লেখা, আর Enter চেপেছ?",
          "ঠিক। “forward” এখনো আসছে, কিন্তু LOCKED, forward ঘরে লেখা: থাকে। g-এর পরে সে READY, আর পরের “forward” তাকে চালায়।",
          "এমন হওয়ার কথা না। যা লিখেছ তাতে কি একটা g ছিল? না হলে case LOCKED-এর অংশটা আমাদের সাথে মেলাও।",
        ],
        aside: ["g-এর পরে সাথে সাথে চলা কি ভালো?", "এখানে একজন জেনেবুঝে button চেপে আছে। সত্যিকারের robot-এ আরো কড়া হতে পারো: go-র পরে সে আগে দেখতে চায় remote একবার ছাড়া হয়েছে। সেটা হতো আরেকটা state, আর ছকে আরেকটা সারি।"],
      },
      {
        name: "আটকে দাও",
        title: "Loop-টা আটকে দাও",
        lines: [
          "<code>h</code> অক্ষরটা loop-কে পাঠায় এমন এক <code>while</code>-এ, যার শেষ নেই। আগে পুরোনো program দিয়ে, তারপর [watched:watchdog সহ program], 2 s-এর। Loop-এর শেষ লাইন তাকে খাওয়ায়।",
          "দুটোর জন্যই আগে বলো, আঙুল button-এই: নতুন কিছু print হতে কত second, আর তখন কোন LED জ্বলবে?",
        ],
        ticks: [
          "পুরোনো program: <code>g</code>, button চেপে রাখো, <code>h</code>। সবুজ থমকে যায়, জ্বলা বা নেভা। ছেড়ে দিলেও কিছু বদলায় না।",
          "এবার পুরোনোটার জায়গায় নতুন program বসাও, আর চালাও। <code>g</code>, button চেপে রাখো, <code>h</code>। Board আবার কিছু লেখা পর্যন্ত second গোনো।",
          "সে নিজের কথা অনেক কিছু লেখে। শুধু শেষ লাইনটা আবার তোমার program-এর।",
        ],
        ask: "কত second পরে সে আবার লিখল:", unit: "s",
        replies: {
          right: "ঠিক, প্রায় 2, আর শুরু হতে আরো একটু। তারপর সে LOCKED, যদিও আঙুল বলছে “forward”, আর সে বলে কেন: the watchdog। পুরোনো program-এ সত্যিকারের motor এখনো ঘুরত।",
          millis: "ms-এ মেলে। Second-এ লেখো।",
          early: "এত তাড়াতাড়ি হওয়ার কথা না। h-ই লিখেছিলে তো, আর নতুন program কি চলছে?",
          late: "প্রায় 2 s লাগার কথা। Wokwi-তে সময় তোমার ঘড়ির চেয়ে ধীরে চলতে পারে: ওর ছবির ওপরের ঘড়িটা দেখো। নতুন program কি বসেছে?",
          empty: "একটা সংখ্যা লেখো।",
        },
        aside: ["Watchdog-এর লাইনগুলো, আর পুরো program", "<code>esp_task_wdt_reconfigure</code> 2000 ms বসায়, আর বলে যে সময় পেরোলে chip আবার শুরু হবে। <code>esp_task_wdt_add(NULL)</code> এই loop-এর ওপর নজর রাখতে বলে, আর <code>esp_task_wdt_reset()</code> খাওয়ায়। এগুলো আছে Espressif-এর Arduino core-এ। আমরা চালিয়েছি version 4.0.0 দিয়ে।", listing(BUILD.watched)],
      },
      {
        name: "আধা second",
        title: "আধা second-এর মধ্যে off, নিশ্চিত",
        lines: [
          "সত্যিকারের robot ঠিক limit-এই থামে না: এক round-এ সময় লাগে, driver-এরও লাগে। Motor যদি সবসময় 500 ms-এর মধ্যে off হতেই হয়, limit আরো ছোট হতে হবে। তবে বেশি ছোট না, একটা “forward” তো হারাতেই পারে।",
          "বদলাও শুধু একটা সংখ্যা: <code>LIMIT = 400</code>। আগে বলো, এবার সে কত থেকে কত ms-এর মাঝে থামবে।",
        ],
        ticks: ["<code>const uint32_t LIMIT = 500;</code> লাইনে সংখ্যাটা বদলাও।", "চালাও, <code>g</code>, চেপে রাখো, ছেড়ে দাও। পাঁচবার।"],
        ask: "তোমার সবচেয়ে বড় সংখ্যা:", unit: "ms",
        replies: {
          right: "ঠিক, 300 আর 400-এর মাঝে। তাই বাকি সবকিছুর জন্য 100 ms থাকে, আর তবু তিনটা “forward” হারাতে পারে। Motor off হয় আধা second-এর মধ্যে। তারপর robot কতদূর গড়ায়, সেটা Learn থেকে জানো।",
          old: "এটা আগের limit-এর সাথে মেলে। LIMIT কি এখন 400, আর program কি আবার চালু করেছ?",
          wrong: "300 আর 400-এর মাঝে হওয়ার কথা। “ms after the finger”-এর আগের সংখ্যাটা নাও।",
          empty: "একটা সংখ্যা লেখো।",
        },
        sources: [
          "দুটো program-ই আমরা 2026-12-29-এ Wokwi-তে চালিয়েছি, core 4.0.0 দিয়ে। Limit 500-এ 24 বার থামতে লেগেছে 401 থেকে 497 ms, limit 400-এ 12 বার 301 থেকে 398 ms। h-এর প্রায় 2 s পরে সে LOCKED, আঙুল তখনো button-এ। Board-এর জায়গায় একটা নকল বসিয়ে g++-এও একই।",
          "সত্যিকারের board-এ এখনো কেউ করেনি। আবার শুরু হওয়ার আগে ESP32 যখন নিজের কথা লেখে, motor তখন আর কতক্ষণ ঘোরে, আমরা মাপিনি।",
        ],
      },
    ],
  },
  en: {
    title: "State machine and watchdog",
    names: {
      combinations: "The eight combinations of the three flags:", dashed: "the dots: the three flags, dark is true. Dashed: cannot be", state: "State", moments: ["On entering", "While in it", "On leaving"], did: ["READY, it stands", "the state changes", "on entering: motor on", "while in it: speed held, round 1", "while in it: speed held, round 2", "while in it: speed held, round 3", "on leaving: motor off", "the state changes", "READY, it stands"], stays: "stays", arrives: "“forward”", sinceLast: "seconds after the last “forward”", speed: "speed, m/s",
      brainWell: "This brain is well", brainDead: "This brain has crashed", fromBrain: "from the brain", robot: "the robot", drives: "drives", wellMute: "It drives, and nothing more comes. All is well.", deadMute: "It drives, and nothing more comes. The same!", wellBeat: "The beats go on: all is well.", deadBeat: "0.5 s without a beat: it stops.",
      tooHot: "too hot", remote: "“forward”", person: "a person: go", motor: "motor", coolNow: "The motor is cool again. And now?", againHot: "too hot, cool, too hot again, for ever", staysLocked: "cool, but it stays LOCKED", personSaid: "somebody has looked, and said go",
      safe: { off: ["it rolls on", "rolls down", "falls"], brake: ["it stops soon", "creeps down", "sinks slowly"], hold: ["it stops soon", "stays", "stays"] },
      roundsDone: "rounds of the loop", dog: "Watchdog", off: "off", restarts: "It bites: the chip restarts", locked: "The program is new, and waits in LOCKED", leftFor: "{n} s left",
      rounds: "Rounds", distance: "Distance", fed: "Fed", restart: "restart", trouble: { hang: "the loop hangs", skip: "one job is not done any more" }, found: "Not fed for 2 s: the watchdog has found it.", fedOn: "It keeps being fed, and finds nothing.",
      room: "50 cm", rollsNote: "dark: the motor is still on, pale: it rolls out",
      restart5: ["1. The watchdog restarts the chip", "2. The pins let go, 10 kΩ hold the motor off", "3. Your program begins from the top", "4. “Why did I restart?” The watchdog", "5."], begins: { READY: "5. State READY, and “forward” still comes", LOCKED: "5. State LOCKED, until a person says go" }, stillForward: "the remote still sends “forward”",
      judged: {
        silence: { empty: "empty, so it drives on.", right: "it stops. Right!", DRIVE: "the same as empty: it drives on.", LOCKED: "it stops, but after every little gap in the radio somebody has to walk to it." },
        forward: { empty: "empty, so it stays LOCKED. That is right, but write it down.", right: "it stays LOCKED. Right: a remote may not end a fault.", DRIVE: "the remote starts a robot that has a fault!", READY: "READY, and the next “forward” already starts it!" },
      },
      verdicts: { early: "Shorter than a round: it bites a healthy program.", close: "Too close: one longer round, and it bites.", good: "Good: room on both sides. 0.5 m/s is 50 cm a second, so at most (50 − 25) ÷ 50 = 0.5 s.", late: "Too late: it goes too far." },
      gripper: { rows: ["OPEN", "CLOSING", "HOLDING"], columns: ["close", "touches", "2 s pass", "open"], cells: [["CLOSING", "stays", "stays", "A"], ["stays", "HOLDING", "B", "OPEN"], ["C", "stays", "stays", "OPEN"]], says: ["CLOSING", "still CLOSING, and the motor pushes on"] },
      light: "LED", finger: "Finger", commands: "“forward”", letter: "Letter", green: "LED C", red: "LED A", stands: "nothing goes on",
    },
    kit: { board: ["ESP32 board", "not an Arduino Uno"], cable: ["USB cable", "one that carries data"], bread: ["Breadboard", "where all is joined"], leds: ["3 LEDs", "red, yellow, green"], ohms: ["3 × 330 Ω", "one for each LED"], key: ["Push button", "6 × 6 mm"], wires: ["9 wires", "of any colour"], computer: ["Computer", "enough for Wokwi"] },
    learn: [
      {
        name: "Three flags",
        title: "Can a robot drive and stand?",
        lines: [
          "A robot often stops badly because its program does not know what it is doing right now. In the end your robot stops by itself when the commands stop, and starts again safely when its program hangs.",
          "This program remembers it in three <b>flags</b>, variables that are only true or false. The robot stands. Press in any order: [drive:Drive], [stop:Stop], [fault:Fault], say the motor is too hot. Or [again:from the beginning].",
        ],
        after: ["Each function sets its own flag and forgets another. Of the 2 × 2 × 2 = 8 combinations only three make sense: it drives, it stands, or it stands with a fault."],
        remember: "With flags a robot can drive and stand at the same time. What cannot be true, the program should not be able to say.",
        aside: ["Could one not simply mend the functions?", "Yes, here. But with each new flag there are twice as many combinations, and each function has to think of all the flags. One is forgotten sooner or later."],
      },
      {
        name: "One variable",
        title: "One variable for all of them",
        lines: [
          `So there is only one variable, <code>state</code>. At each moment it is one of three: <b>READY</b>, it stands and may drive. <b>DRIVE</b>, it drives. <b>LOCKED</b>, something went wrong, and it may not. <a href="${JOBS}?en#learn-8">You know</a> the states and arrows. What the words on them mean, and how one gets into LOCKED, comes next.`,
          "New are the three places where something is done. Follow one drive, [step:step by step]. Now: {did}.",
          "<b>On entering</b> the motor goes on, once. <b>While in it</b> the speed is held, in every round. <b>On leaving</b> the motor goes off, once.",
        ],
        remember: "What a state switches on, it switches off on leaving. Then it does not matter which arrow leads out.",
        aside: ["Is this not an enum with a switch?", "Yes, just that. <code>enum State { READY, DRIVE, LOCKED };</code> gives the numbers 0, 1 and 2 these names. And only <code>go()</code> may change <code>state</code>, so nobody can forget the entering or the leaving."],
      },
      {
        name: "The table",
        title: "What nobody has thought of",
        lines: [
          "An <b>event</b> is something that happens. “forward” comes by radio from the remote. “silence”: nothing has come for 0.5 s. “fault”: the motor driver reports one. “go”: a person next to the robot allows it to drive.",
          "3 states × 4 events are 12 boxes. Each names the next state. Two are still empty.",
        ],
        ask: "It drives, and the radio link breaks off. What now?",
        options: ["It stops", "It gets slower", "It drives on"],
        right: 2,
        replies: [
          "No, it drives on, into the wall. The box is empty, so nothing is done. The last command was “forward”, and nobody has taken it back.",
          "No, it drives on at full speed. The box is empty, so nothing is done. The last command was “forward”, and nobody has taken it back.",
          "Right, into the wall. The box is empty, so nothing is done. The last command was “forward”, and nobody has taken it back.",
        ],
        after: ["<span class='later'>Fill both: press [silence:DRIVE, silence] and [forward:LOCKED, forward] until it is right. {box}: {judged}</span>"],
        remember: "An empty box in the table is a question that nobody has asked.",
      },
      {
        name: "Stop by itself",
        title: "How far does it still go?",
        lines: [
          `While the remote is held, “forward” comes 10 times a second. If none has come for longer than a <b>limit</b>, the program brakes, here by 1 m/s in each second. You know the <a href="${SEES}?en#learn-11">way to a stop</a>.`,
        ],
        sliders: { speed: "Speed", limit: "Limit" },
        sum: [["Until the limit", "{speed} m/s × {limit} s = {knows} cm"], ["Time to brake", "{speed} ÷ 1 = {time} s"], ["While it brakes", "{half} m/s × {time} s = {slows} cm"], ["Together", "{all} cm"]],
        after: ["While it brakes, its speed is half on average. So the motor stops driving after {limit} s, but the robot stands only after {stands} s."],
        remember: "Without a limit the last command never ends.",
        aside: ["How short may the limit be? And in the program?", "If the limit is too short, each small gap in the radio stops the robot. <code>if (now - lastCommand >= 500) go(READY);</code> stands in the loop, not where a command is received. When nothing is received, that place is never reached. For this robot <code>motorOff()</code>, on leaving DRIVE, is a brake."],
      },
      {
        name: "A sign of life",
        title: "All well, or all over?",
        lines: [
          "Not every order comes 10 times a second. Many robots have a second, larger computer, their brain. It tells the ESP32 only once, at the black line: drive to the kitchen. Then it is quiet, for nothing has changed. The lower one is quiet too, but at the red line it has crashed.",
          "[mute:That is all the robot gets]. Can it tell which brain is well?",
          "Now both send a small message every 100 ms: “I am still here”, a <b>heartbeat</b>. [beat:With a heartbeat].",
        ],
        remember: "With a heartbeat silence means: something is broken. And then the robot stops.",
        aside: ["Who should send it?", "The same loop that does the thinking. If a timer sends it by itself, it beats on although the thinking has long stopped. You will meet the same trap in “Where to feed”. With a limit of 0.5 s four beats may get lost before the robot stops."],
      },
      {
        name: "Only with a go",
        title: "The fault is over. Drive on?",
        lines: ["A sock blocks the wheel, so the motor takes far more current and gets too hot. Its driver reports a fault, and the state becomes LOCKED. A little later the motor is cool, the fault is over. Somebody still holds the remote at “forward”."],
        ask: "May the robot now drive on by itself?",
        options: ["Yes, the fault is over", "Yes, but slowly", "No"],
        right: 2,
        replies: [
          "No. The sock is still there, so it gets too hot again. And perhaps somebody has their fingers in the wheel just now, to pull it out.",
          "No, not slowly either. Perhaps somebody has their fingers in the wheel just now, to pull out the sock. And the sock is still there.",
          "Right. The sock is still there, so it gets too hot again. And perhaps somebody has their fingers in the wheel just now, to pull it out.",
        ],
        after: ["<span class='later'>Compare: [alone:it goes on by itself], [latched:it waits for a go]. Such a fault is called <b>latched</b>: it stays, even when its cause is over, until a person ends it.</span>"],
        remember: "A person ends a fault, on purpose. It does not end by itself.",
      },
      {
        name: "What is safe",
        title: "Is “off” always safe?",
        lines: [
          `In LOCKED the robot is to be safe. But how? Try a robot on the floor, one on a slope, and an arm with a load. [off:Motor off]: nobody holds anything. [brake:Brake with the motor]: as in the <a href="${BRIDGE}?en#learn-4">H-bridge</a>, its two ends joined.`,
          `On a level floor that is enough. But a motor brakes only while something turns it, for then it makes a voltage of its own. So robot and arm still go down, only slower. What helps there is [hold:a brake that holds]: a spring presses it shut, and only power opens it. So it holds even without power. Or a worm gear, a gearbox in which a screw turns a wheel, but the wheel never the screw.`,
        ],
        remember: "Level floor: the motor's own brake is enough. Slope or load: a brake that holds without power. “Off” alone is safe only where nothing rolls or falls.",
        aside: ["And if there is no such brake?", "Then the motor has to hold the arm with a steady current, and the program first lowers it slowly before it switches the motor off. That helps as long as program and power are still there. Without power the arm falls."],
      },
      {
        name: "The loop hangs",
        title: "And if the program itself hangs?",
        lines: [
          `Line 2 is your limit, in ms. Line 3 waits for a sensor. If its answer never comes, the loop <b>hangs</b>: it never goes on. [hang:Let it hang]. The motor keeps turning, for PWM, its fast on and off, is made by a <a href="${INSIDE}?en#learn-8">machine beside the program</a>. And nobody gets to line 2 any more.`,
          "So the chip has a <b>watchdog</b>: a counter of its own that runs down, here from 2 s. The program has to <b>feed</b> it in time, which sets it back to the start. Else it restarts the chip.",
          "[dog:Switch it on], and be the loop yourself. [feed:Feed it]: each press is one round of the loop. Do it a few times, then stop pressing: you hang.",
        ],
        remember: "The limit watches the commands, the watchdog watches the program.",
      },
      {
        name: "Where to feed",
        title: "Where do you feed it?",
        lines: [`You need one line that feeds the watchdog. There are three places for it: the first line of the loop. Or a timer, which every 100 ms interrupts the loop by itself and calls a function, whatever the loop is doing (more in “<a href="../interrupt/">Interrupt</a>”). Or the end, once each job has noted that it is done.`],
        ask: "Which place finds the most faults?",
        options: ["The first line", "The timer", "The end"],
        right: 2,
        replies: [
          "Not quite. If the whole loop hangs, it is found. But if only one job is left out again and again, the loop still goes round and feeds. Only the end finds both.",
          "No, that is the worst place. The timer feeds even when the loop has long been hanging. The watchdog never finds anything. Only the end finds both faults.",
          "Right. If the loop hangs, it never reaches the end. If a job is left out, its note is missing. In both cases nobody feeds. The timer is the worst place: it feeds even when the loop has long been hanging.",
        ],
        after: ["<span class='later'>Try: [first:first line], [timer:timer], [end:end], when [hangs:the loop hangs] or [skips:the distance is no longer read].</span>"],
        remember: "Feed at one place only: at the end of the loop, when all jobs are done.",
        aside: ["How does a job report? And <code>enableLoopWDT()</code>?", "With a flag of its own, such as <code>distanceDone = true;</code>, when it has truly read. At the end <code>allReported()</code> looks whether all are true, and sets them back to false. A job drops out, for example, when its sensor has gone and the function goes back at once.", "On an ESP32 a watchdog of 5 s is on from the start, but it watches jobs of the chip itself, not your <code>loop()</code>: we let that hang for 38 seconds, and nothing happened. <code>enableLoopWDT()</code> changes that and feeds between two rounds. So it finds a loop that hangs, but not a job that is left out, just like the first line.", "To feed only when all have reported, leave it out, put <code>esp_task_wdt_add(NULL);</code> into <code>setup()</code>, and feed at the end with <code>esp_task_wdt_reset();</code>. You will do that in Build."],
      },
      {
        name: "How long",
        title: "How long may it wait?",
        lines: [
          "The longest round of this loop takes 45 ms. The robot drives at 0.5 m/s and may go at most 50 cm on its own. When the watchdog restarts the chip, the motor is off. But braking takes a program, and it is gone: the robot rolls out for 25 cm. Shorter than a round is wrong too: it bites a healthy program. Find a good time:",
        ],
        sliders: { dogTime: "Watchdog" },
        sum: [["Motor still on", "0.5 m/s × {dogTime} ms = {on} cm"], ["With rolling out", "{on} + 25 = {far} cm of 50"]],
        after: ["{verdict}"],
        remember: "At least three times the longest round, and at most (room − rolling out) ÷ speed.",
        aside: ["Why three times? And which times are there?", "One day a round lasts longer than any that you have measured, and then the watchdog should not bite at once. Three times is our choice, no rule.", "On an ESP32 you choose the ms yourself. The one that is there from the start waits for 5 s, much too long for a robot that drives. An Arduino Uno has ten steps, from 16 ms to 8 s.", "The ESP32 has a second one, for interrupts that take too long: 300 ms."],
      },
      {
        name: "After the restart",
        title: "In which state does it wake up?",
        lines: [
          `The chip restarts, all variables are new. Before your first line the pins hold nothing, so <a href="${INSIDE}?en#learn-12">10 kΩ</a> keep the motor off. Then the program can ask why it restarted. But the finger is still on the remote.`,
          "Let it begin [ready:in READY], then [locked:in LOCKED].",
          `Now your robot stops when the commands stop, and when the program hangs. But all of this sits in the chip that may break itself. Against that helps a small second chip that is fed in the same way. And for people there has to be a <a href="${FUSE}?en#learn-10">stop button that cuts the motors' supply</a>, without any program.`,
        ],
        remember: "After every start the robot is LOCKED, and it says why. Only a person's go wakes it.",
        aside: ["How does it ask for the reason?", "<code>esp_reset_reason()</code> gives a number with a name: <code>ESP_RST_POWERON</code> is a normal start, <code>ESP_RST_TASK_WDT</code> the watchdog, <code>ESP_RST_BROWNOUT</code> a supply that was too low for a moment. Write it down or print it, or nobody ever learns that the robot has a fault."],
        sources: [
          `The watchdogs of the ESP32, 5 s and 300 ms: <a href="${WDT}">Espressif, Watchdogs</a> and <a href="${KCONFIG}">its settings</a>. The reasons: <a href="${REASON}">esp_reset_reason</a>. With Espressif's own settings a timeout only warns. In the Arduino core it <a href="${CORE}">restarts the chip</a>. <a href="${MAIN}">There</a> one also sees that it feeds between two rounds.`,
          `The Uno, 16 ms to 8 s: <a href="${UNO}">data sheet of the ATmega328P</a>, table 10-3. Brakes, and what falls without power: <a href="${STOPS}">Robotics Wiki</a>.`,
          "Tried on 2026-12-29 in Wokwi, not on a real board: that nobody watches <code>loop()</code> (38 s), that the watchdog bites after 2 s and after 5 s, and on its Uno that a timer feeds on although the loop hangs.",
          "Assumed: 0.5 m/s, braking by 1 m/s and rolling out by 0.5 m/s in each second, the room of 50 cm, three times the longest round as a margin, and how fast slope and arm sink. The ways are computed. The 45 ms are the three jobs from “Two jobs at once”.",
        ],
      },
    ],
    practice: [
      {
        name: "The empty box",
        ask: "Three boxes are empty. Which one does harm?",
        how: "A gripper is a hand with two fingers. This one closes until they touch something. A sensor reports that. Now there is nothing between them.",
        options: ["A: OPEN, and “open” comes", "B: CLOSING, and 2 s pass", "C: HOLDING, and “close” comes"],
        right: 1,
        replies: [
          "No. It is open already, so it does no harm if nothing happens. Which box does it need when there is nothing to touch?",
          "Right. Nothing is touched, so it stays in CLOSING, and the motor pushes its fingers together until it is too hot. Into the box goes OPEN, with a message.",
          "No. It is holding already, so nothing has to happen. Which box does it need when there is nothing to touch?",
        ],
      },
      {
        name: "Without a link",
        ask: "The radio link breaks off. How many cm does the robot still go?",
        how: "It drives at 0.4 m/s. The limit is 0.6 s, then it brakes by 1 m/s in each second.",
        unit: "cm",
        replies: {
          right: "Right. 0.4 × 0.6 = 0.24 m until the limit. Then it brakes for 0.4 s at 0.2 m/s on average, 0.08 m. Together 32 cm.",
          metres: "That is right in metres. Write it in cm.",
          knows: "That is only the way until the limit. Then it still brakes.",
          slows: "That is only the way while it brakes. Before that, the limit runs for 0.6 s.",
          full: "Nearly. While it brakes it is not at 0.4 m/s the whole time. On average it is half of that.",
          wrong: "No. First speed × limit. Then the time to brake, 0.4 ÷ 1, times half the speed, the average. Add both, in cm.",
          empty: "Write a number.",
        },
      },
      {
        name: "The well-fed dog",
        ask: "This robot hangs, and its watchdog never bites. Which line is to blame?",
        how: "<code>callSensor()</code> asks the sensor for an answer. Its wire has come loose.",
        options: ["Line 2, readWheels()", "Line 4, while", "Line 6, feedDog()"],
        right: 1,
        replies: [
          "No, this one does its job and goes on. Where does the loop hang when no answer comes?",
          "Right. The loop hangs just here, and feeds the watchdog all the while. Take the feeding out of the while. Better still, give the waiting a limit.",
          "No, this is the right place, at the end. But the loop never gets there. Where does it hang, and what does it do there?",
        ],
      },
      {
        name: "Waking up",
        ask: "In which state should the program begin after that?",
        how: "The battery was weak, and for a moment the voltage fell so low that the chip restarted, in the middle of a drive. The program had written its last state into flash: DRIVE. The remote still sends “forward”.",
        options: ["In DRIVE, as before", "In READY", "In LOCKED"],
        right: 2,
        replies: [
          "No. Then it drives off all by itself as soon as it is on. And perhaps somebody has picked it up meanwhile.",
          "No. “forward” still comes, so it is in DRIVE at once. That is the same as driving off by itself.",
          "Right. It stands, says “voltage too low”, and waits for a person's go. That person looks at the battery first.",
        ],
      },
    ],
    build: [
      {
        name: "What you need",
        title: "Your own robot of three lights",
        lines: [
          "Three LEDs stand for the robot: A, red, is LOCKED. B, yellow, is READY. C, green, blinks while the motor would turn. The button is the remote: as long as you hold it, it says “forward” 10 times a second. The rest you type. (In the pictures, whatever shines is yellow.)",
          `1. The easiest, only a browser: <a href="${WOKWI}">Wokwi</a> opens a new project with an ESP32 board and runs its program, without an account.<br>2. Or the things in the picture, with a real board and the <a href="${FLASH}">Arduino IDE</a>. If your breadboard from <a href="${JOBS}?en#build-1">“Two jobs at once”</a> is still there, all is done.`,
        ],
        warning: "Each LED needs its own 330 Ω. The power comes only from the USB cable, and that stays out while you join the parts. Join no real motor to these pins.",
        aside: ["And an Arduino Uno?", "It has a watchdog too, but it is called otherwise: <code>#include &lt;avr/wdt.h&gt;</code>, then <code>wdt_enable(WDTO_2S);</code> and <code>wdt_reset();</code>. The two programs here are for the ESP32 only."],
      },
      {
        name: "Joining",
        title: "Join the parts",
        lines: [`Wokwi: [parts:copy the parts]. At the top left take the tab diagram.json, put them in place of all that is there, and press Next below. On a board, holes F to J of a number are <a href="${LEVEL}?en#build-2">joined inside</a>, and so is the whole − rail.`],
        ticks: [
          "Take the USB cable out.",
          "A wire from GND to the upper − rail.",
          "Three 330 Ω: H2 to H6, H10 to H14, H18 to H22.",
          "Three LEDs, red, yellow, green: long legs in F6, F14, F22, short legs in F8, F16, F24.",
          "Wires from J8, J16, J24 to the − rail.",
          "The button over the groove: E26, E28, F26, F28. Wire: J28 to the − rail.",
          "Four wires: 18 to J2, 19 to J10, 21 to J18, 23 to J26.",
          "Compare with the picture. USB cable in.",
        ],
      },
      {
        name: "Let go",
        title: "Let go of the remote",
        lines: [
          "[plain:Copy the program]. Its limit is 500 ms. When it stops, it prints how many ms ago your finger left the button.",
          "Foretell on paper: is it exactly 500, more, or less? The last “forward” went out a little before the finger left.",
        ],
        ticks: [
          "Wokwi: put it into the tab sketch.ino in the place of all that is there, press the green start button beside it, and wait. A board: Arduino IDE, Upload, Serial Monitor at 115200 baud.",
          "Red shines. Hold the button: nothing. LOCKED does not hear it.",
          "Below the text that it prints is a line to type in. Type <code>g</code> there, and Enter. Yellow.",
          "Hold the button: green blinks. Let go. Do it five times.",
        ],
        ask: "One of your numbers:", unit: "ms",
        replies: {
          right: "Right, between 400 and 500. The limit counts from the last “forward”, and that is up to 100 ms older than your finger. On its own, your robot has stopped when the commands stopped.",
          more: "It should not be more than 500. Is LIMIT 500 in your program?",
          wrong: "It should lie between 400 and 500. Take the number in front of “ms after the finger”.",
          empty: "Write a number.",
        },
        aside: ["A trap that we fell into, and the whole program", `Our first program stopped now and then for no reason, and printed: silent for 4294967295 ms. At the top it took <code>now</code>, and further down <code>lastCommand = millis()</code>. That was 1 ms later, so <code>now - lastCommand</code> was −1, and as a <code>uint32_t</code> <a href="${JOBS}?en#learn-4">almost 4.3 billion</a>. So read the clock once in a round, and use that number everywhere.`, listing(BUILD.plain)],
      },
      {
        name: "A fault",
        title: "A fault, and the finger stays on",
        lines: ["The same program. Now you are the motor driver: the letter <code>f</code> reports a fault. Foretell, with the finger on the button: what happens after <code>f</code>, and after <code>g</code>? In Wokwi, click the button with Ctrl held, on a Mac Cmd, and it stays pressed."],
        ticks: ["Hold the button until green blinks.", "Type <code>f</code>, Enter. Wait for 5 seconds.", "Type <code>g</code>, Enter. The finger stays on all the time."],
        ask: "What happened after the f?",
        options: ["Green went on blinking", "Red, until the g", "Red, and after a moment green again"],
        right: 1,
        replies: [
          "Then the f did not arrive. Is it in the line of the Serial Monitor, and did you press Enter?",
          "Right. “forward” still comes, but in the box LOCKED, forward stands: stays. After the g it is READY, and the next “forward” starts it.",
          "It should not do that. Was there a g among what you typed? Else compare the part behind case LOCKED with ours.",
        ],
        aside: ["Is it good that it starts at once after the g?", "Here somebody holds the button on purpose. In a real robot you may be stricter: after a go it first wants to see the remote let go once. That would be a state of its own, and one more row in the table."],
      },
      {
        name: "Let it hang",
        title: "Let it hang",
        lines: [
          "The letter <code>h</code> sends the loop into a <code>while</code> without an end. First with the old program, then with [watched:the one with a watchdog] of 2 s. The end of its loop feeds it.",
          "Foretell for both, with the finger on the button: how many seconds until something new is printed, and which LED shines then?",
        ],
        ticks: [
          "The old program: <code>g</code>, hold the button, <code>h</code>. Green stands still, on or off. Letting go changes nothing.",
          "Put the new program in its place, start it. <code>g</code>, hold, <code>h</code>. Count the seconds until the board writes again.",
          "It writes a lot. Only the last line is your program again.",
        ],
        ask: "Seconds until it wrote again:", unit: "s",
        replies: {
          right: "Right, about 2, and the start takes a moment more. Then it is LOCKED, although your finger says “forward”, and it says why: the watchdog. In the old program a real motor would still be turning.",
          millis: "That fits in ms. Write it in seconds.",
          early: "That is too quick. Was it the h, and does the new program run?",
          late: "It should take about 2 s. In Wokwi time may run slower than your watch: look at the clock above its picture. Is the new program in?",
          empty: "Write a number.",
        },
        aside: ["The lines of the watchdog, and the whole program", "<code>esp_task_wdt_reconfigure</code> sets 2000 ms and says that a timeout restarts the chip. <code>esp_task_wdt_add(NULL)</code> lets this loop be watched, and <code>esp_task_wdt_reset()</code> feeds. They are in Espressif's Arduino core, version 4.0.0, with which we tried it.", listing(BUILD.watched)],
      },
      {
        name: "Half a second",
        title: "Off within half a second, for sure",
        lines: [
          "A real robot does not stop exactly at the limit: a round takes time, and so does the driver. If the motor is to be off within 500 ms, always, the limit has to be shorter. Not too short, for a “forward” may get lost.",
          "Change only one number: <code>LIMIT = 400</code>. Foretell between which two numbers of ms it stops now.",
        ],
        ticks: ["Change the number in the line <code>const uint32_t LIMIT = 500;</code>.", "Start it, <code>g</code>, hold, let go. Five times."],
        ask: "The largest of your numbers:", unit: "ms",
        replies: {
          right: "Right, between 300 and 400. So 100 ms are left for all that comes on top, and three “forward” may still get lost. The motor is off within half a second. How far the robot then rolls, you know from Learn.",
          old: "That fits the old limit. Is LIMIT 400 now, and has the program been started again?",
          wrong: "It should lie between 300 and 400. Take the number in front of “ms after the finger”.",
          empty: "Write a number.",
        },
        sources: [
          "We ran both programs in Wokwi on 2026-12-29, with core 4.0.0. 24 stops with a limit of 500 took from 401 to 497 ms, 12 with a limit of 400 from 301 to 398. After the h it was LOCKED about 2 s later, with the finger still on the button. The same in g++ with a stand-in for the board.",
          "Nobody has done it on a real board yet. How long a motor still runs while an ESP32 writes its report before the restart, we have not measured.",
        ],
      },
    ],
  },
};
