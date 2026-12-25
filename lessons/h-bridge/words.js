// Every word of this lesson, in both languages. The two say the same: whoever changes one changes the other.
//
//   [forward:S1 and S4]          words that can be pressed: they do something in the picture
//   {stall}                      a number that the picture gives back
//   <b class="warm">6 V</b>      in the colour that the thing has in the picture
//
// `right` names the reply that is right.

export const WORDS = {
  bn: {
    title: "H-bridge",
    states: { forward: "সামনে", back: "পেছনে", brake: "Brake", coast: "গড়াচ্ছে", still: "থেমে আছে", short: "Short!", held: "আটকে আছে" },
    pieces: { brushes: "Brush", commutator: "Commutator", coil: "Coil", magnets: "Magnet", case: "খোল" },
    kit: { board: "Breadboard", switches: "Slide switch, 2টা", motor: "Gear motor", battery: "Battery, 6 V", meter: "Multimeter", wires: "Jumper wire" },
    stopped: "থামলো {n} সেকেন্ডে।",
    learn: [
      {
        name: "Battery উল্টালে",
        title: "Battery উল্টালে motor উল্টো ঘোরে",
        lines: [
          "Current বের হয় battery-র + থেকে, motor-এর ভেতর দিয়ে গিয়ে ফেরে − এ। ছবিতে কমলা তারে <b class=\"warm\">6 V</b>, নীল তারে <b class=\"cool\">0 V</b>, আর সাদা ফোঁটাগুলো current।",
          "[flip:Battery উল্টে দাও]। Current এবার উল্টো দিকে যায়, চাকাও উল্টো ঘোরে।",
          "কিন্তু চলার সময় robot নিজের battery খুলে উল্টাতে পারে না। তাহলে সে পেছনে যায় কীভাবে?",
        ],
      },
      {
        name: "Motor-এর ভেতরে",
        title: "Motor-এর ভেতরে কী আছে",
        lines: [
          "Motor খুললে দেখা যায় দুটো [magnets:magnet], আর তাদের মাঝে তামার তারের [coil:coil]।",
          "Current ঢোকে [brushes:brush] দিয়ে, ঘুরন্ত [commutator:commutator] ছুঁয়ে coil-এ যায়। তখন coil নিজেও magnet হয়ে যায়, আর পাশের magnet দুটো তাকে ঠেলে ঘোরায়।",
          "[flip:Current উল্টে দাও], ঠেলাও উল্টে যায়। Motor তাই উল্টো ঘোরে।",
        ],
      },
      {
        name: "চারটা switch",
        title: "চারটা switch, দেখতে H-এর মতো",
        lines: [
          "Motor-এর দুই পাশে দুটো করে switch বসাও। দেখতে H অক্ষরের মতো, তাই নাম H-bridge।",
          "[forward:S1 আর S4] চালু করো। Motor-এর বাঁ পাশ পায় <b class=\"warm\">6 V</b>, ডান পাশ <b class=\"cool\">0 V</b>। Robot সামনে যায়।",
          "এবার [back:S2 আর S3]। দুই পাশের রং অদলবদল হয়ে গেল, তাই robot পেছনে যায়। Battery একটুও নড়েনি।",
        ],
      },
      {
        name: "থামানো",
        title: "থামানো যায় দুইভাবে",
        lines: [
          "[coast:চারটাই বন্ধ] করলে current-এর আর পথ থাকে না। চাকা গড়িয়ে গড়িয়ে থামে। {coast}",
          "[brake:S3 আর S4] চালু করলে motor-এর দুই মাথা জোড়া লাগে। ঘুরন্ত motor নিজেও একটু current বানায়, সেই current তাকে টেনে থামায়। এর নাম brake। {brake}",
        ],
      },
      {
        name: "Short",
        title: "এক পাশের দুটো একসাথে চালু কোরো না",
        lines: [
          "[short:S1 আর S3] একসাথে চালু হলে + আর − সরাসরি জোড়া লেগে যায়। Current motor-কে পাশ কাটিয়ে সোজা battery-তে ফেরে। পথে resistance মোটে 0.8 Ω, তাই current ওঠে 6 ÷ 0.8 = 7.5 A পর্যন্ত।",
          "এর নাম short circuit। তার গরম হয়, switch পোড়ে, battery নষ্ট হয়।",
          "তাই motor driver আগে একটা switch বন্ধ করে, এক মুহূর্ত থামে, তারপর অন্যটা চালু করে। এই থামাটুকুর নাম dead time।",
        ],
      },
      {
        name: "চাকা আটকালে",
        title: "চাকা আটকে গেলে current কত?",
        lines: [
          "খালি ঘুরলে motor নেয় মাত্র 0.16 A। এবার [hold:চাকা আটকে দাও], দেখো current কত হয়।",
          "আটকে থাকা motor-এ current আটকায় শুধু তার নিজের resistance:",
        ],
        formula: "{volts} V ÷ {ohms} Ω = {stall} A",
        sliders: { volts: "Battery", ohms: "Motor-এর resistance" },
        after: ["Motor driver বাছার আগে এই সংখ্যাটা বের করে নাও। Driver-কে অন্তত এতটা current দিতে পারতে হবে।"],
      },
    ],
    practice: [
      {
        name: "পেছনে নাও",
        ask: "Robot-টাকে পেছনে নাও।",
        how: "ছবিতে switch চাপো।",
        right: "back",
        replies: {
          back: "ঠিক। S2 আর S3 চালু, তাই motor-এর ডান পাশে 6 V।",
          forward: "এটা সামনে যাচ্ছে। অন্য জোড়াটা চাই।",
          brake: "দুই পাশে একই voltage, তাই motor ঘোরে না।",
          short: "এক পাশের দুটোই চালু, এটা short! একটা বন্ধ করো।",
          one: "একটা চালু হলো। Current-এর ফেরার পথও লাগবে।",
        },
      },
      {
        name: "কোথায় short",
        ask: "S2 চালু আছে। আর কোনটা চালু করলে short হবে?",
        options: ["S1", "S3", "S4"],
        right: 2,
        replies: [
          "না। S1 আর S2 দুটোই + এর সাথে। Motor-এর দুই পাশে 6 V, তাই এটা brake।",
          "না। Current S2 থেকে motor হয়ে S3 দিয়ে ফেরে। Robot পেছনে যায়।",
          "ঠিক। S2 আর S4 এক পাশে, তাই + আর − সরাসরি জোড়া।",
        ],
      },
      {
        name: "টেবিলের কিনারা",
        ask: "Robot টেবিলের কিনারার দিকে ছুটছে। দাগে পৌঁছালে কী করবে?",
        options: ["চারটাই বন্ধ", "S3 আর S4 চালু", "S1 আর S3 চালু"],
        right: 1,
        replies: [
          "চাকা গড়াতেই থাকলো, robot পড়ে গেল।",
          "ঠিক। Brake করলে motor নিজেই নিজেকে টেনে থামায়।",
          "এটা short। Battery গরম হচ্ছে, কিন্তু চাকা থামেনি।",
        ],
      },
      {
        name: "কত ampere",
        ask: "নতুন robot: battery 12 V, motor-এর resistance 3 Ω। চাকা আটকে গেলে current কত?",
        unit: "A",
        replies: {
          right: "ঠিক, 12 ÷ 3 = 4 A। এই motor-এর driver-কে অন্তত 4 A দিতে পারতে হবে।",
          times: "গুণ হয়ে গেছে। Voltage-কে resistance দিয়ে ভাগ করো।",
          upside: "উল্টো ভাগ হয়েছে। 12-কে 3 দিয়ে ভাগ করো।",
          wrong: "মিললো না। I = V ÷ R, মানে 12 ÷ 3।",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
    ],
    build: [
      {
        name: "যা লাগবে",
        title: "যা লাগবে",
        lines: [
          "চারটা switch-এর কাজ দুটো slide switch-ই করে। একটা slide switch-এ তিনটা pin। মাঝের pin হয় বাঁয়েরটার সাথে জোড়া থাকে, নয় ডানেরটার সাথে। তাই S1 আর S3 একসাথে চালু হয় না।",
          "কেনার সময় দেখে নাও \"break before make\" লেখা আছে কি না। মানে, switch আগে এক পাশ ছাড়ে, তারপর অন্য পাশ ধরে।",
        ],
      },
      {
        name: "তার লাগাও",
        title: "একটা একটা করে তার লাগাও",
        lines: ["লাগানো হলে টিক দাও, ছবিতে তারটা এসে যাবে।"],
        ticks: [
          "দুই switch-এর বাঁ pin থেকে + rail",
          "দুই switch-এর ডান pin থেকে − rail",
          "মাঝের দুই pin থেকে motor-এর দুই তার",
          "সবশেষে battery: লাল তার +, কালো তার −",
        ],
      },
      {
        name: "চালাও",
        title: "চালিয়ে দেখো",
        lines: [
          "Switch দুটো [forward:বাইরের দিকে] ঠেলো, চাকা ঘুরবে। [back:ভেতরের দিকে] ঠেললে ঘুরবে উল্টো।",
          "দুটো [brake:এক দিকে] থাকলে motor-এর দুই মাথা একই rail-এ, মানে brake।",
          "আসল robot-এ switch-এর জায়গায় থাকে একটা <a href=\"https://jewel-nath.github.io/robotics-wiki/wiki/components/motor-drivers/dc-motor-driver.html#which-one\">driver chip</a>। পুরোনো L298N নিও না: 1 A-তে সে নিজেই 1.8 থেকে 3.2 V খেয়ে ফেলে।",
        ],
      },
      {
        name: "মাপো",
        title: "Current মেপে দেখো",
        lines: [
          "<a href=\"https://jewel-nath.github.io/robotics-wiki/wiki/lab-tools/measuring/multimeter.html#using-it\">Meter</a>-এর dial দাও 10 A-তে, লাল তার 10A লেখা গর্তে। Battery-র লাল তারটা খুলে মাঝখানে meter বসাও।",
          "মাপা হলে লাল তারটা আবার V গর্তে নাও। 10A-তে রেখে battery-র দুই মাথা ছুঁলেই short।",
        ],
        ask: "তোমার motor খালি ঘুরলে কত নেয়?",
        unit: "A",
        replies: {
          right: "ঠিক আছে। Adafruit এই রকম একটা motor মেপে পেয়েছে 0.16 A।",
          high: "একটু বেশি। চাকা কোথাও ঘষা খাচ্ছে কি না দেখো।",
          danger: "এত বেশি হলে চাকা আটকে আছে, নয়তো কোথাও short। এখনই battery খোলো।",
          none: "0 দেখালে meter-এর fuse আর তারের গর্তটা দেখো।",
          milli: "এটা মনে হয় mA। 1000 দিয়ে ভাগ করলে A হয়।",
          empty: "একটা সংখ্যা লেখো।",
        },
        warning: "চাকা হাতে আটকে রেখো না। আটকে গেলে motor নেয় 1.5 A, আর এত ছোট switch বানানো 0.5 A বা তারও কমের জন্য।",
        sources: [
          "0.16 A, 1.5 A আর 250 rpm: <a href=\"https://www.adafruit.com/product/3777\">Adafruit</a>-এর মাপা, একটা হলুদ motor-এ, 6 V-এ। তোমারটা একটু আলাদা হবে।",
          "4 Ω: হিসাব করা, 6 V ÷ 1.5 A।",
          "0.8 Ω: প্রতিটা cell-এ 0.15 Ω (<a href=\"https://data.energizer.com/pdfs/batteryir.pdf\">Energizer</a> বলে 0.15 থেকে 0.3), আর প্রতিটা switch-এ 0.1 Ω ধরে নেওয়া।",
          "থামার সময়: এই ছবির হিসাব, আসল robot-এ মাপা না।",
          "Dead time: <a href=\"https://www.ti.com/lit/ds/symlink/drv8833.pdf\">DRV8833-এর datasheet</a>। Switch-এর 0.5 A: <a href=\"https://protosupplies.com/product/miniature-slide-switch/\">একজন বিক্রেতার দেওয়া</a>।",
          "L298N-এর 1.8 থেকে 3.2 V: <a href=\"https://www.st.com/resource/en/datasheet/l298.pdf\">ST-এর datasheet</a>।",
        ],
      },
    ],
  },
  en: {
    title: "H-bridge",
    states: { forward: "Forward", back: "Back", brake: "Brake", coast: "Rolling", still: "Standing", short: "Short!", held: "Blocked" },
    pieces: { brushes: "Brushes", commutator: "Commutator", coil: "Coil", magnets: "Magnets", case: "Case" },
    kit: { board: "Breadboard", switches: "2 slide switches", motor: "Gear motor", battery: "Battery, 6 V", meter: "Multimeter", wires: "Jumper wires" },
    stopped: "It stopped after {n} seconds.",
    learn: [
      {
        name: "Flip the battery",
        title: "Flip the battery and the motor turns the other way",
        lines: [
          "Current leaves the battery at +, passes through the motor and comes back at −. In the picture the orange wire has <b class=\"warm\">6 V</b>, the blue one <b class=\"cool\">0 V</b>, and the white beads are the current.",
          "[flip:Flip the battery]. Now the current runs the other way, and so does the wheel.",
          "But a robot cannot take out its own battery and flip it while it drives. So how does it go back?",
        ],
      },
      {
        name: "Inside the motor",
        title: "What is inside the motor",
        lines: [
          "Open the motor and you find two [magnets:magnets], with a [coil:coil] of copper wire between them.",
          "Current comes in through the [brushes:brushes], which touch the turning [commutator:commutator], and goes on into the coil. That makes the coil a magnet too, and the two magnets beside it push it round.",
          "[flip:Reverse the current] and the push reverses too. So the motor turns the other way.",
        ],
      },
      {
        name: "Four switches",
        title: "Four switches in the shape of an H",
        lines: [
          "Put two switches on each side of the motor. It looks like the letter H, so it is called an H-bridge.",
          "Close [forward:S1 and S4]. The motor's left side gets <b class=\"warm\">6 V</b>, its right side <b class=\"cool\">0 V</b>. The robot goes forward.",
          "Now [back:S2 and S3]. The colours of the two sides have changed places, so the robot goes back. The battery has not moved at all.",
        ],
      },
      {
        name: "Stopping",
        title: "There are two ways to stop",
        lines: [
          "[coast:Open all four] and the current has no way through. The wheel rolls on until it stops. {coast}",
          "Close [brake:S3 and S4] and the two ends of the motor are joined. A turning motor makes a little current of its own, and that current holds it back. This is called braking. {brake}",
        ],
      },
      {
        name: "Short",
        title: "Never close both on one side",
        lines: [
          "Close [short:S1 and S3] together and + is joined straight to −. The current bypasses the motor and runs straight back to the battery. Only 0.8 Ω stand in its way, so it climbs to 6 ÷ 0.8 = 7.5 A.",
          "This is a short circuit. Wires get hot, switches burn and the battery is ruined.",
          "So a motor driver opens one switch first, waits a moment, and only then closes the other. That moment is called dead time.",
        ],
      },
      {
        name: "Blocked wheel",
        title: "How much current when the wheel is blocked?",
        lines: [
          "Turning freely, the motor takes only 0.16 A. Now [hold:block the wheel] and watch the current.",
          "In a blocked motor only its own resistance holds the current back:",
        ],
        formula: "{volts} V ÷ {ohms} Ω = {stall} A",
        sliders: { volts: "Battery", ohms: "Motor's resistance" },
        after: ["Work this number out before you choose a motor driver. The driver has to be able to give at least this much."],
      },
    ],
    practice: [
      {
        name: "Go back",
        ask: "Drive the robot back.",
        how: "Press the switches in the picture.",
        right: "back",
        replies: {
          back: "Right. S2 and S3 are closed, so the motor's right side has 6 V.",
          forward: "That is forward. It needs the other pair.",
          brake: "Both sides have the same voltage, so the motor does not turn.",
          short: "Both on one side: that is a short! Open one of them.",
          one: "One is closed. The current also needs a way back.",
        },
      },
      {
        name: "Find the short",
        ask: "S2 is closed. Which other switch would make a short?",
        options: ["S1", "S3", "S4"],
        right: 2,
        replies: [
          "No. S1 and S2 both lead to +. Both sides of the motor have 6 V, so this is a brake.",
          "No. The current goes from S2 through the motor and back by S3. The robot goes back.",
          "Right. S2 and S4 are on the same side, so + is joined straight to −.",
        ],
      },
      {
        name: "Edge of the table",
        ask: "The robot is racing towards the edge of the table. What do you do at the line?",
        options: ["Open all four", "Close S3 and S4", "Close S1 and S3"],
        right: 1,
        replies: [
          "The wheels rolled on, and the robot fell.",
          "Right. In a brake the motor holds itself back.",
          "This is a short. The battery gets hot, and the wheels do not stop.",
        ],
      },
      {
        name: "How many amperes",
        ask: "A new robot: 12 V battery, 3 Ω motor. How much current when the wheel is blocked?",
        unit: "A",
        replies: {
          right: "Right, 12 ÷ 3 = 4 A. This motor's driver has to give at least 4 A.",
          times: "That is 12 × 3. Divide the voltage by the resistance.",
          upside: "That is 3 ÷ 12. Divide 12 by 3.",
          wrong: "Not quite. I = V ÷ R, so 12 ÷ 3.",
          empty: "Write a number.",
        },
      },
    ],
    build: [
      {
        name: "What you need",
        title: "What you need",
        lines: [
          "Two slide switches do the work of four. Each has three pins, and the middle one is always joined either to the left pin or to the right one. So S1 and S3 are never closed together.",
          "Before you buy, see whether it says \"break before make\": the switch lets go of one side first, and only then takes the other.",
        ],
      },
      {
        name: "Wire it up",
        title: "Put the wires in one by one",
        lines: ["Tick each one when it is in, and it appears in the picture."],
        ticks: [
          "From the left pin of both switches to the + rail",
          "From the right pin of both switches to the − rail",
          "From the two middle pins to the motor's two wires",
          "The battery last: red wire to +, black wire to −",
        ],
      },
      {
        name: "Try it",
        title: "Try it",
        lines: [
          "Push both switches [forward:outwards] and the wheel turns. Push them [back:inwards] and it turns the other way.",
          "With both [brake:to the same side], the two ends of the motor are on one rail, and it brakes.",
          "In a real robot a <a href=\"https://jewel-nath.github.io/robotics-wiki/wiki/components/motor-drivers/dc-motor-driver.html#which-one\">driver chip</a> takes the place of the switches. Leave the old L298N alone: at 1 A it eats 1.8 to 3.2 V by itself.",
        ],
      },
      {
        name: "Measure",
        title: "Measure the current",
        lines: [
          "Turn the <a href=\"https://jewel-nath.github.io/robotics-wiki/wiki/lab-tools/measuring/multimeter.html#using-it\">meter's</a> dial to 10 A and put the red lead into the hole marked 10A. Take the battery's red wire out and put the meter in between.",
          "Then put the red lead back into V. Left in 10A, it shorts the next battery you touch.",
        ],
        ask: "How many amperes, with the wheel free?",
        unit: "A",
        replies: {
          right: "Good. Adafruit measured 0.16 A on a motor of this kind.",
          high: "A little high. See whether the wheel rubs anywhere.",
          danger: "With that much, the wheel is blocked or something is shorted. Take the battery out now.",
          none: "If it shows 0, check the meter's fuse and which hole the lead is in.",
          milli: "That looks like mA. Divide by 1000 to get A.",
          empty: "Write a number.",
        },
        warning: "Do not hold the wheel. Blocked, the motor takes 1.5 A, and a switch this small is made for 0.5 A or less.",
        sources: [
          "0.16 A, 1.5 A and 250 rpm: measured by <a href=\"https://www.adafruit.com/product/3777\">Adafruit</a> on one yellow motor at 6 V. Yours will differ a little.",
          "4 Ω: computed, 6 V ÷ 1.5 A.",
          "0.8 Ω: 0.15 Ω in each cell (<a href=\"https://data.energizer.com/pdfs/batteryir.pdf\">Energizer</a> gives 0.15 to 0.3), and 0.1 Ω assumed in each switch.",
          "The time to stop: computed by this picture, not measured on a real robot.",
          "Dead time: <a href=\"https://www.ti.com/lit/ds/symlink/drv8833.pdf\">data sheet of the DRV8833</a>. The switch's 0.5 A: <a href=\"https://protosupplies.com/product/miniature-slide-switch/\">given by a seller</a>.",
          "The L298N's 1.8 to 3.2 V: <a href=\"https://www.st.com/resource/en/datasheet/l298.pdf\">its data sheet, by ST</a>.",
        ],
      },
    ],
  },
};
