// Every word of this lesson, in both languages. The two say the same: whoever changes one changes the other.
//
//   [burn:Join the two]          words that can be pressed: they do something in the picture
//   {milli}                      a number that the picture gives back
//   <b class="warm">orange</b>   in the colour that the thing has in the picture
//
// `right` names the reply that is right. `aside` is folded: a question that some will ask, and its answer.

const WIKI = "https://jewel-nath.github.io/robotics-wiki/wiki";
const METER = `${WIKI}/lab-tools/measuring/multimeter.html#using-it`;
const ENERGIZER = "https://data.energizer.com/pdfs/alkaline_appman.pdf";
const VISHAY = "https://www.vishay.com/docs/83055/tlur540.pdf";
const PATENT = "https://patents.google.com/patent/US2838639A/en";
const RESISTORS = "https://www.vishay.com/docs/28771/basics.pdf";
const TOWERPRO = "https://towerpro.com.tw/product/sg90-7/";
const VELLEMAN = "https://cdn.velleman.eu/downloads/1/dvm830gbnlfresd.pdf";

export const WORDS = {
  bn: {
    title: "Voltage, current, resistance",
    flash: "এক ঝলক, তারপর শেষ।",
    each: "প্রতি second-এ {n}টা",
    servo: "Servo",
    pieces: { coat: "রঙের প্রলেপ", cap: "Cap", film: "Carbon film", groove: "খাঁজ" },
    kit: { battery: "Battery, 6 V", board: "Breadboard", resistor: "Resistor", meter: "Multimeter", wires: "তার, 2টা" },
    learn: [
      {
        name: "LED পুড়ে গেল",
        title: "LED-টা পুড়ে গেল কেন?",
        lines: [
          "Robot-এর সামনে একটা আলো চাই। Battery আছে, নতুন একটা LED-ও আছে। [burn:সোজা লাগিয়ে দাও]। {flash}",
          "Battery ঠিক আছে, LED-তেও দোষ ছিল না। তাহলে পুড়লো কেন?",
          "এটা বুঝতে তিনটা জিনিস চিনতে হবে: ঠেলা, চলা আর বাধা। মানে voltage, current আর resistance।",
        ],
      },
      {
        name: "Voltage",
        title: "Voltage হলো ঠেলা",
        lines: [
          "Battery-র দুই মাথার মধ্যে একটা ঠেলা থাকে, সেটাই current চালায়। এর নাম voltage, মাপা হয় volt বা V-তে।",
          "একটা AA battery দেয় 1.5 V। একটার পর একটা বসালে ঠেলা যোগ হয়: [one:একটা], [two:দুটো], [four:চারটা]।",
          "ছবিতে রঙই voltage। <b class=\"cool\">নীল</b> মানে 0 V, <b class=\"warm\">কমলা</b> মানে 6 V, আর মাঝের রংগুলো মাঝের voltage।",
        ],
      },
      {
        name: "Current",
        title: "Current হলো চলা",
        lines: [
          "ঠেলা খেয়ে তারের ভেতর charge চলে। এই চলাটাই current, ছবির সাদা ফোঁটাগুলো।",
          "এক second-এ যত charge পার হয়, current তত। মাপা হয় ampere বা A-তে, ছোট হলে mA-তে: 1000 mA = 1 A। গুনে দেখো, এখানে প্রতি second-এ দুটো ফোঁটা মানে 20 mA।",
          "[open:Switch খুলে দাও]। সব ফোঁটা একসাথে থামে। Current চলতে হলে পথটা ঘুরে battery-তে ফিরতে হয়।",
        ],
        aside: ["Electron তো উল্টো দিকে যায়?", "হ্যাঁ। তারে চলে electron, − থেকে + এর দিকে। Electron চেনার অনেক আগে মানুষ + থেকে − ধরে নিয়েছিল, সেটাই রয়ে গেছে। হিসাব দুইভাবেই এক, তাই আমরাও + থেকে − আঁকি।"],
      },
      {
        name: "Resistance",
        title: "Resistance হলো বাধা",
        lines: [
          "যা current-কে আটকায়, তার resistance আছে। মাপা হয় ohm বা Ω-তে। শুধু বাধা দেওয়ার জন্যই একটা part আছে, নাম resistor।",
          "ভেতরে ceramic-এর কাঠি, গায়ে [film:carbon-এর পাতলা film]। Film-টা [groove:প্যাঁচ দিয়ে কাটা], তাই current-কে ঘুরে ঘুরে যেতে হয়।",
          "প্যাঁচ বেশি হলে পথ লম্বা আর সরু, বাধাও বেশি: [r100:100 Ω], [r300:300 Ω], [r1000:1000 Ω]। Current এখন {milli} mA।",
        ],
      },
      {
        name: "Ohm's law",
        title: "তিনটার একটাই নিয়ম",
        lines: ["Voltage বাড়ালে current বাড়ে। Resistance বাড়ালে current কমে। নাড়িয়ে দেখো:"],
        formula: "{volts} V ÷ {ohms} Ω = {amps} A",
        sliders: { volts: "Battery", ohms: "Resistor" },
        after: ["মানে {milli} mA। নিয়মটার নাম Ohm's law: I = V ÷ R। ঘুরিয়ে লিখলে V = I × R, আর R = V ÷ I।"],
      },
      {
        name: "LED বাঁচানো",
        title: "এবার LED-টা বাঁচবে",
        lines: [
          "LED নিজে current-কে প্রায় আটকায়ই না। সোজা battery-তে লাগালে current ওর সীমা, 20 mA, পার হয়ে যায়। তাই পুড়েছিল।",
          "পথে একটা [save:330 Ω resistor বসাও]। Current থাকে 12 mA-এর কাছে, আর LED জ্বলতেই থাকে।",
          "কোন LED-তে কত Ω লাগবে, সেই হিসাব LED-র lesson-এ।",
        ],
      },
    ],
    practice: [
      {
        name: "কোথায় বেশি",
        ask: "Current কোথায় বেশি?",
        how: "Resistor-এর আগে (A) আর পরে (B), দুই জায়গায় ফোঁটা গোনা হবে।",
        options: ["A-তে, resistor-এর আগে", "B-তে, resistor-এর পরে", "দুই জায়গায় সমান"],
        right: 2,
        replies: [
          "গুনে দেখো, সমান। Resistor current খেয়ে ফেলে না, পুরো পথেই কমিয়ে দেয়।",
          "গুনে দেখো, সমান। B-তে বেশি হলে বাড়তি charge আসতো কোথা থেকে?",
          "ঠিক। যত ঢোকে, তত বের হয়। Resistor-এ কমে voltage: রং বদলেছে, ফোঁটার গতি বদলায়নি।",
        ],
      },
      {
        name: "কত ohm",
        ask: "Battery 6 V। Current চাই 20 mA। Resistor কত Ω?",
        unit: "Ω",
        replies: {
          right: "ঠিক। 20 mA মানে 0.02 A, আর 6 ÷ 0.02 = 300 Ω।",
          milli: "20 mA-কে আগে A বানাও: 0.02 A। তারপর 6-কে ওটা দিয়ে ভাগ করো।",
          times: "গুণ হয়ে গেছে। R = V ÷ I, মানে ভাগ।",
          upside: "উল্টো ভাগ হয়েছে। Voltage-কে current দিয়ে ভাগ করো।",
          low: "বাধা কম হয়ে গেছে। ছবিতে দেখো, current 20 mA-এর বেশি।",
          high: "বাধা বেশি হয়ে গেছে। ছবিতে দেখো, current 20 mA-এর কম।",
          none: "0 Ω মানে কোনো বাধাই নেই, এটা short।",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "কাটা তার",
        ask: "Robot-এর আলো জ্বলছে না। তারটা কোথায় কাটা?",
        how: "কালো probe battery-র − এ আছে। লাল probe ছোঁয়াও [p1:1], [p2:2], [p3:3] আর [p4:4]-এ, দেখো meter কী বলে।",
        options: ["1 আর 2-এর মাঝে", "2 আর 3-এর মাঝে", "3 আর 4-এর মাঝে"],
        right: 1,
        replies: [
          "না। 1 আর 2 দুটোতেই 6 V। Current চলছে না, তাই resistor-এও কিছু কমেনি।",
          "ঠিক। 2-এ 6 V, 3-এ 0 V, তাই তারটা এদের মাঝেই কাটা। জোড়া দিতেই আলো জ্বললো।",
          "না। 3 আর 4 দুটোতেই 0 V। Voltage তার আগেই হারিয়ে গেছে।",
        ],
      },
      {
        name: "লম্বা তার",
        ask: "লম্বা তারে কত V হারায়?",
        how: "Robot arm-এর শেষ servo-টা দুর্বল। সে নেয় 2 A। Battery থেকে আসা-যাওয়ার লম্বা চিকন তারে মোট 0.5 Ω।",
        unit: "V",
        replies: {
          right: "ঠিক। 2 × 0.5 = 1 V তারেই শেষ, servo পায় মাত্র 5 V। মোটা তারে বাধা কম, তাই হারায়ও কম।",
          divided: "ভাগ না, গুণ: V = I × R।",
          left: "5 V হলো servo যা পায়। তারে হারায় কত?",
          wrong: "মিললো না। V = I × R, মানে 2 × 0.5।",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
    ],
    build: [
      {
        name: "যা লাগবে",
        title: "যা লাগবে",
        lines: [
          "একটা 1000 Ω resistor। মান লেখা থাকে রঙের দাগে: বাদামি 1, কালো 0, আর লাল মানে 100 দিয়ে গুণ। 10 × 100 = 1000।",
          "শেষের সোনালি দাগ বলে, আসল মান 5% এদিক-ওদিক হতে পারে।",
          "সাথে চারটা AA battery, একটা breadboard, দুটো তার আর একটা multimeter।",
        ],
      },
      {
        name: "Resistance মাপো",
        title: "আগে resistance মাপো",
        lines: [`<a href="${METER}">Meter</a>-এর dial দাও Ω-তে, অনেক meter-এ 2k ঘরে। কালো তার COM গর্তে, লাল তার VΩmA গর্তে। Resistor কোথাও না লাগিয়ে দুই পায়ে দুই probe ধরো।`],
        ask: "Meter কত দেখায়?",
        unit: "Ω",
        replies: {
          right: "ঠিক আছে। 950 থেকে 1050-এর মধ্যে, মানে 5%-এর ভেতরে।",
          kilo: "Meter হয়তো kΩ দেখাচ্ছে। 1 kΩ = 1000 Ω, তাই 1000 দিয়ে গুণ করে লেখো।",
          off: "1000 থেকে দূরে। দাগের রংগুলো আরেকবার মেলাও, আর probe শক্ত করে ধরো।",
          empty: "একটা সংখ্যা লেখো।",
        },
        warning: "Battery লাগানো circuit-এ Ω মাপবে না। Meter ভুল দেখায়, নষ্টও হতে পারে।",
      },
      {
        name: "Voltage মাপো",
        title: "এবার voltage",
        lines: [
          "Circuit বানাও: + rail থেকে resistor-এর এক পা, অন্য পা থেকে − rail। Battery সবশেষে।",
          "Dial দাও V-তে, অনেক meter-এ 20 ঘরে। দুই probe ছোঁয়াও resistor-এর দুই পায়ে। কিছু খুলতে হয় না।",
        ],
        ask: "Meter কত দেখায়?",
        unit: "V",
        replies: {
          right: "ঠিক আছে। নতুন AA battery 1.5 V-এর একটু বেশিও দেখায়।",
          low: "কম দেখাচ্ছে। Battery পুরোনো, নয়তো একটা উল্টো বসানো।",
          none: "0 মানে কোথাও জোড়া লাগেনি। Rail-এর তার দুটো দেখো।",
          high: "চারটা AA-তে এত হয় না। Dial V-তে আছে তো?",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "Current মাপো",
        title: "শেষে current",
        lines: [
          "তোমার হিসাব: {mineVolts} V ÷ {mineOhms} Ω = {mineMilli} mA।",
          "+ rail-এর তারটা খুলে সেই ফাঁকে meter বসাও: লাল probe + rail-এ, কালোটা resistor-এর পায়ে। Dial mA-তে, বা 20m ঘরে।",
        ],
        ask: "Meter কত দেখায়?",
        unit: "mA",
        replies: {
          right: "মিলে গেছে! কাগজের হিসাব আর আসল circuit এক কথা বলছে।",
          amps: "এটা মনে হয় A। 1000 দিয়ে গুণ করলে mA হয়।",
          low: "হিসাবের চেয়ে কম। Probe দুটো শক্ত করে ধরে আবার দেখো।",
          high: "হিসাবের চেয়ে বেশি। Resistor-টা 1000 Ω-ই তো?",
          none: "0 মানে পথটা কোথাও খোলা, নয়তো meter-এর fuse কাটা।",
          empty: "একটা সংখ্যা লেখো।",
        },
        warning: "mA-তে রেখে দুই probe সোজা battery-তে ছোঁয়াবে না। Meter তখন প্রায় খালি তার, ভেতরের fuse কেটে যাবে।",
        sources: [
          `1.5 V: AA battery-র গায়ে লেখা থাকে। নতুন হলে, কিছু না লাগালে, 1.6 V-ও হয় (<a href="${ENERGIZER}">Energizer</a>)।`,
          `LED-র সীমা 20 mA, আর LED নিজে রাখে 2 V: <a href="${VISHAY}">Vishay-এর TLUR5400</a>। 330 Ω-এ 12 mA তাই হিসাব করা: (6 − 2) ÷ 330।`,
          "LED কতক্ষণে পোড়ে: ছবির জন্য ধরে নেওয়া।",
          `Resistor-এর ভেতরটা: <a href="${PATENT}">Sprague-এর একটা patent</a>, প্রলেপ আর দাগ: <a href="${RESISTORS}">Vishay</a>। কত Ω-এ কয় প্যাঁচ: হিসাব করা, একই film ধরে।`,
          `Servo-র 2 A: SG90-এর জন্য <a href="${TOWERPRO}">TowerPro</a> বলে 0.5 থেকে 2 A। তারের 0.5 Ω: হিসাব করা, 1.2 m লম্বা 28 AWG তার, <a href="${WIKI}/concepts/wire-voltage-drop-and-fuse.html">wiki-র সূত্রে</a>।`,
          `Meter-এর গর্ত, ঘর আর fuse: <a href="${VELLEMAN}">Velleman DVM830-এর manual</a>।`,
        ],
      },
    ],
  },
  en: {
    title: "Voltage, current, resistance",
    flash: "One flash, and it is gone.",
    each: "{n} each second",
    servo: "Servo",
    pieces: { coat: "Coat of paint", cap: "Cap", film: "Carbon film", groove: "Groove" },
    kit: { battery: "Battery, 6 V", board: "Breadboard", resistor: "Resistor", meter: "Multimeter", wires: "2 wires" },
    learn: [
      {
        name: "The LED burnt out",
        title: "Why did the LED burn out?",
        lines: [
          "The robot needs a light. There is a battery, and there is a new LED. [burn:Join the two]. {flash}",
          "The battery is fine, and nothing was wrong with the LED. So why did it burn out?",
          "To see why, get to know three things: the push, the flow, and what holds it back. That is voltage, current and resistance.",
        ],
      },
      {
        name: "Voltage",
        title: "Voltage is the push",
        lines: [
          "Between the two ends of a battery there is a push, and it drives the current. It is called voltage and measured in volts, V.",
          "One AA cell gives 1.5 V. Put one after the other and the push adds up: [one:one], [two:two], [four:four].",
          "In the picture the colour is the voltage. <b class=\"cool\">Blue</b> is 0 V, <b class=\"warm\">orange</b> is 6 V, and the colours between are the voltages between.",
        ],
      },
      {
        name: "Current",
        title: "Current is the flow",
        lines: [
          "The push makes charge move through the wire. This flow is the current: the white beads in the picture.",
          "The more charge passes in a second, the larger the current. It is measured in amperes, A, or in mA when it is small: 1000 mA = 1 A. Count them: here two beads a second are 20 mA.",
          "[open:Open the switch]. All the beads stop at once. A current needs a way that leads back to the battery.",
        ],
        aside: ["Don't electrons go the other way?", "They do. In a wire it is electrons that move, from − to +. Long before anybody knew of them, people had settled on + to −, and so it stayed. The sums are the same either way, so we draw it from + to − too."],
      },
      {
        name: "Resistance",
        title: "Resistance holds it back",
        lines: [
          "Whatever holds the current back has resistance. It is measured in ohms, Ω. One part is made for nothing else: the resistor.",
          "Inside is a ceramic rod with [film:a thin film of carbon] on it. A [groove:groove winds round] the film, so the current has to go round and round.",
          "More turns make the way longer and narrower, and hold back more: [r100:100 Ω], [r300:300 Ω], [r1000:1000 Ω]. The current is now {milli} mA.",
        ],
      },
      {
        name: "Ohm's law",
        title: "One rule joins the three",
        lines: ["More voltage, more current. More resistance, less current. Try it:"],
        formula: "{volts} V ÷ {ohms} Ω = {amps} A",
        sliders: { volts: "Battery", ohms: "Resistor" },
        after: ["That is {milli} mA. The rule is called Ohm's law: I = V ÷ R. Turned round it says V = I × R, and R = V ÷ I."],
      },
      {
        name: "Save the LED",
        title: "This time the LED lives",
        lines: [
          "An LED hardly holds the current back. Joined straight to the battery, it got more than the 20 mA it can bear. That is why it burnt out.",
          "Put [save:a 330 Ω resistor] in the way. The current stays near 12 mA, and the LED keeps shining.",
          "How many Ω an LED needs is worked out in the lesson on LEDs.",
        ],
      },
    ],
    practice: [
      {
        name: "Where is more",
        ask: "Where is the current larger?",
        how: "The beads are counted before the resistor (A) and after it (B).",
        options: ["At A, before the resistor", "At B, after the resistor", "The same at both"],
        right: 2,
        replies: [
          "Count them: it is the same. A resistor does not use current up, it makes it smaller in the whole loop.",
          "Count them: it is the same. If there were more at B, where would the extra charge come from?",
          "Right. What goes in comes out. What gets less in the resistor is voltage: the colour has changed, the speed of the beads has not.",
        ],
      },
      {
        name: "How many ohms",
        ask: "The battery has 6 V. You want 20 mA. How many Ω?",
        unit: "Ω",
        replies: {
          right: "Right. 20 mA is 0.02 A, and 6 ÷ 0.02 = 300 Ω.",
          milli: "First turn 20 mA into A: 0.02 A. Then divide 6 by that.",
          times: "You multiplied. R = V ÷ I, so divide.",
          upside: "Upside down. Divide the voltage by the current.",
          low: "Too little to hold it back. See the picture: more than 20 mA flow.",
          high: "Too much. See the picture: less than 20 mA flow.",
          none: "0 Ω holds nothing back, that is a short circuit.",
          empty: "Write a number.",
        },
      },
      {
        name: "The broken wire",
        ask: "The robot's light stays dark. Where is the wire broken?",
        how: "The black probe is on the battery's −. Touch [p1:1], [p2:2], [p3:3] and [p4:4] with the red one, and see what the meter says.",
        options: ["Between 1 and 2", "Between 2 and 3", "Between 3 and 4"],
        right: 1,
        replies: [
          "No. There are 6 V at 1 and at 2. No current flows, so nothing is lost in the resistor either.",
          "Right. 6 V at 2 and 0 V at 3, so the wire is broken between them. Joined again, the light shines.",
          "No. There is 0 V at 3 and at 4. The voltage was lost before that.",
        ],
      },
      {
        name: "The long wire",
        ask: "How many volts are lost in the long wire?",
        how: "The last servo of the robot's arm is weak. It takes 2 A. The long thin wire to it and back has 0.5 Ω in all.",
        unit: "V",
        replies: {
          right: "Right. 2 × 0.5 = 1 V is lost on the way, so the servo gets only 5 V. A thicker wire has less resistance and loses less.",
          divided: "Do not divide, multiply: V = I × R.",
          left: "5 V is what the servo gets. How much is lost in the wire?",
          wrong: "That is not it. V = I × R, so 2 × 0.5.",
          empty: "Write a number.",
        },
      },
    ],
    build: [
      {
        name: "What you need",
        title: "What you need",
        lines: [
          "A resistor of 1000 Ω. Its coloured rings say so: brown is 1, black is 0, and red means times 100. 10 × 100 = 1000.",
          "The gold ring at the end says that the real value may be 5% more or less.",
          "And four AA cells, a breadboard, two wires and a multimeter.",
        ],
      },
      {
        name: "Measure the resistance",
        title: "First, measure the resistance",
        lines: [`Turn the <a href="${METER}">meter's</a> dial to Ω, on many meters to 2k. The black lead goes into COM, the red one into VΩmA. Hold a probe to each wire of the loose resistor.`],
        ask: "What does the meter show?",
        unit: "Ω",
        replies: {
          right: "Good. Between 950 and 1050, so within its 5%.",
          kilo: "Your meter may be showing kΩ. 1 kΩ = 1000 Ω, so multiply by 1000.",
          off: "That is far from 1000. Compare the colours of the rings again, and press the probes on firmly.",
          empty: "Write a number.",
        },
        warning: "Never measure Ω in a circuit with a battery in it. The meter shows something wrong, and may break.",
      },
      {
        name: "Measure the voltage",
        title: "Now the voltage",
        lines: [
          "Build the circuit: from the + rail to one end of the resistor, from its other end to the − rail. The battery comes last.",
          "Turn the dial to V, on many meters to 20. Touch the two ends of the resistor with the probes. Nothing has to be taken apart.",
        ],
        ask: "What does the meter show?",
        unit: "V",
        replies: {
          right: "Good. New AA cells show a little more than 1.5 V each.",
          low: "That is low. The cells are old, or one of them is the wrong way round.",
          none: "0 means that something is not joined. Look at the two wires to the rails.",
          high: "Four AA cells do not give that much. Is the dial on V?",
          empty: "Write a number.",
        },
      },
      {
        name: "Measure the current",
        title: "Last, the current",
        lines: [
          "Your sum: {mineVolts} V ÷ {mineOhms} Ω = {mineMilli} mA.",
          "Take out the wire from the + rail and put the meter in the gap: the red probe on the + rail, the black one on the resistor. The dial goes to mA, or 20m.",
        ],
        ask: "What does the meter show?",
        unit: "mA",
        replies: {
          right: "It fits! The sum on paper and the real circuit say the same.",
          amps: "That looks like A. Multiply by 1000 to get mA.",
          low: "Less than the sum. Press the probes on firmly and look again.",
          high: "More than the sum. Is the resistor really one of 1000 Ω?",
          none: "0 means that the way is open somewhere, or that the meter's fuse has blown.",
          empty: "Write a number.",
        },
        warning: "On mA, never touch the battery with both probes. The meter is then almost a bare wire, and its fuse blows.",
        sources: [
          `1.5 V: printed on an AA cell. A new one with nothing joined to it can show 1.6 V (<a href="${ENERGIZER}">Energizer</a>).`,
          `The LED's limit of 20 mA, and the 2 V that it keeps: <a href="${VISHAY}">TLUR5400 by Vishay</a>. So the 12 mA with 330 Ω are computed: (6 − 2) ÷ 330.`,
          "How long the LED takes to burn out: assumed for the picture.",
          `The inside of the resistor: <a href="${PATENT}">a patent of Sprague</a>, its coat and rings: <a href="${RESISTORS}">Vishay</a>. How many turns for how many Ω: computed, for one and the same film.`,
          `The servo's 2 A: <a href="${TOWERPRO}">TowerPro</a> gives 0.5 to 2 A for its SG90. The wire's 0.5 Ω: computed for 1.2 m of 28 AWG, with <a href="${WIKI}/concepts/wire-voltage-drop-and-fuse.html">the wiki's formula</a>.`,
          `The meter's sockets, ranges and fuse: <a href="${VELLEMAN}">manual of the Velleman DVM830</a>.`,
        ],
      },
    ],
  },
};
