// Every word of this lesson, in both languages. The two say the same: whoever changes one changes the other.
//
//   [stretch:Stretch the arm]      words that can be pressed: they do something in the picture
//   {kgcm}                       a number that the picture gives back
//   <b class="warm">orange</b>   in the colour that the thing has in the picture
//
// `right` names the reply that is right.

const WIKI = "https://jewel-nath.github.io/robotics-wiki/wiki";
const JOINT = `${WIKI}/concepts/size-an-arm-joint.html`;
const SERVOS = `${WIKI}/components/motors/feetech-sts3215.html`;
const MOTORS = `${WIKI}/guides/choose-a-joint-motor.html`;
const ROBOT = `${WIKI}/robots/so-101.html`;
const ROBOT_FILE = "https://github.com/TheRobotStudio/SO-ARM100/blob/main/Simulation/SO101/so101_new_calib.urdf";

export const WORDS = {
  bn: {
    title: "Torque",
    strain: "কিছুক্ষণ পারবে, তারপর গরম হয়ে ছেড়ে দেবে।",
    needs: "লাগে {n}",
    allDay: "সারাদিন (rated)",
    moment: "এক মুহূর্ত (stall)",
    kit: { scale: "রান্নাঘরের scale", ruler: "Ruler, 30 cm", pencils: "Pencil, 2টা", books: "বই", thing: "ভারী কিছু" },
    learn: [
      {
        name: "হাত বাড়ালে",
        title: "হাত বাড়ালেই motor হাঁপায় কেন?",
        lines: [
          "Robot-এর হাতে 100 g-এর ছোট একটা box। কাছে ধরে রাখলে কাঁধের motor আরামে থাকে।",
          "[stretch:হাতটা সামনে বাড়াও], আর বাঁয়ের মাপটা দেখো। {strain}",
          "Box ভারী হয়নি, motor-ও বদলায়নি। বেড়েছে শুধু দূরত্ব। তাহলে দূরত্বের এত জোর কোথা থেকে আসে?",
        ],
      },
      {
        name: "Torque",
        title: "Torque হলো ঘোরানোর জোর",
        lines: [
          "ঝোলানো ভার joint-টাকে ঘুরিয়ে নামাতে চায়: <b class=\"warm\">কমলা</b> তীর। Motor সমান জোরে উল্টো দিকে ধরে রাখে: <b class=\"cool\">নীল</b> তীর। এই ঘোরানোর জোরের নাম torque।",
          "একই ভার ঝোলাও [d10:10 cm], [d20:20 cm] আর [d40:40 cm] দূরে: {mass} kg × {far} cm = {kgcm} kg·cm।",
          "নিচের ঘরটা দেখো: চওড়ায় দূরত্ব, উঁচুতে ভার। ওর ক্ষেত্রফলই torque।",
        ],
      },
      {
        name: "কোন দূরত্ব",
        title: "দূরত্ব মাপতে হয় সোজা পাশে",
        lines: ["ভার টানে সোজা নিচে। তাই হাত কত লম্বা, সেটা না। ভারটা joint থেকে কতটা পাশে সরে আছে, গোনা হয় সেটাই।"],
        sliders: { angle: "হাত কতটা তোলা" },
        after: [
          "হাতটা 40 cm লম্বাই আছে, কিন্তু পাশের দূরত্ব এখন {beside} cm। Torque তাই {kgcm} kg·cm।",
          "একদম খাড়া করলে দুটোই 0। এই জন্য কাজ না থাকলে robot-এর হাত গুটিয়ে রাখা ভালো।",
        ],
      },
      {
        name: "নিজের ভার",
        title: "হাতের নিজের ভারও টানে",
        lines: [
          `ছবির হাতটা <a href="${ROBOT}">SO-101</a>, একটা open-source robot arm। কাঁধের পর থেকে ওর নিজেরই ভার 385 g। হিসাবের সময় ধরে নাও পুরোটা আছে এক জায়গায়, ওর ভারকেন্দ্রে: কাঁধ থেকে 22.9 cm দূরে।`,
          "হাতের জন্য 0.385 × 22.9 = 8.8, box-এর জন্য 0.1 × 41 = 4.1। মোট 12.9 kg·cm, অথচ motor সারাদিন ধরতে পারে 10।",
          "[drop:Box নামিয়ে রাখো]। শুধু হাতটা সোজা ধরে রাখতেই চলে যাচ্ছে motor-এর সাধ্যের 88%।",
        ],
      },
      {
        name: "হিসাব",
        title: "একটা সূত্র, দুইটা একক",
        lines: ["পৃথিবী 1 kg-কে টানে 9.8 newton বা 9.8 N জোরে। তাই বইয়ে torque লেখা হয় N·m-এ:"],
        formula: "{mass} kg × 9.8 × {metres} m = {nm} N·m",
        sliders: { mass: "ভার", far: "দূরত্ব" },
        after: ["Servo-র দোকানে লেখা থাকে kg·cm: এটা {kgcm} kg·cm। মনে রেখো, 1 N·m মানে প্রায় 10 kg·cm।"],
      },
      {
        name: "Motor বাছা",
        title: "বড় সংখ্যাটা দেখে motor কিনো না",
        lines: [
          "দোকানে বড় করে লেখা থাকে stall torque: আটকে গিয়ে এক মুহূর্তে যত জোর। সারাদিন ধরে রাখতে পারে rated torque, stall-এর তিন থেকে চার ভাগের এক ভাগ।",
          "এই হাতের লাগে 12.9 kg·cm। বসিয়ে দেখো: [usual:STS3215], [strong:STS3250], [large:STS3095]।",
          "Rated torque লাগার চেয়ে অন্তত দেড় গুণ হলে ভালো। হাত ছোট করলে, বা মাথার ভার কমালেও কাজ হয়।",
        ],
        aside: ["Stall-এর জোরটা সারাদিন পারে না কেন?", '<a href="../power-and-heat/index.html?bn">তাপের জন্য</a>। টান দ্বিগুণ হলে motor-এর তাপ হয় চার গুণ, আর সেটা বেরিয়ে যাওয়ার সময় পায় না।'],
      },
    ],
    practice: [
      {
        name: "অর্ধেক দূরে",
        ask: "0.5 kg-এর ভারটা 40 cm থেকে 20 cm-এ আনলে torque কত হবে?",
        options: ["আগের মতোই", "অর্ধেক", "চার ভাগের এক ভাগ"],
        right: 1,
        replies: [
          "দেখো, কমে গেল। ভার একই, কিন্তু দূরত্ব কমেছে।",
          "ঠিক। 0.5 × 40 = 20, আর 0.5 × 20 = 10 kg·cm।",
          "অত কমে না। দূরত্ব অর্ধেক হলে গুণফলও অর্ধেক।",
        ],
      },
      {
        name: "ভাসিয়ে রাখো",
        ask: "পেছনে 300 g কত দূরে বসালে হাত নিজে নিজে সোজা থাকবে?",
        how: "সামনে ঝুলছে 200 g, joint থেকে 30 cm দূরে। আগে হিসাব করো, তারপর পেছনের ভারটা সরাও।",
        sliders: { back: "পেছনের ভার" },
        right: "level",
        replies: {
          front: "সামনের দিক নেমে যাচ্ছে। পেছনের torque কম।",
          back: "পেছনের দিক নেমে যাচ্ছে। পেছনের torque বেশি।",
          level: "ঠিক। 0.2 × 30 = 0.3 × 20 = 6 kg·cm। দুই দিক সমান, তাই motor-এর প্রায় কিছুই ধরতে হয় না।",
        },
      },
      {
        name: "কত তুলতে পারবে",
        ask: "এই servo সবচেয়ে বেশি কত kg ধরে রাখতে পারবে?",
        how: "সে সারাদিন ধরতে পারে 10 kg·cm, আর জিনিসটা থাকবে 25 cm দূরে।",
        unit: "kg",
        replies: {
          right: "ঠিক, 10 ÷ 25 = 0.4 kg। হাতের নিজের ভার ধরলে আরও কম।",
          gram: "400 g-ই ঠিক। Kg-তে সেটা 0.4।",
          times: "গুণ হয়ে গেছে। ভার = torque ÷ দূরত্ব।",
          upside: "উল্টো ভাগ হয়েছে। 10-কে 25 দিয়ে ভাগ করো।",
          light: "এটা পারবে, তবে আরও বেশিও পারবে।",
          heavy: "এত ভারে motor গরম হয়ে ছেড়ে দেবে। 10 ÷ 25 করে দেখো।",
          none: "0-র চেয়ে বড় একটা সংখ্যা চাই।",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "দুই একক",
        ask: "Motor-এর গায়ে লেখা 2 N·m। সেটা কত kg·cm?",
        unit: "kg·cm",
        replies: {
          right: "ঠিক। 1 N·m প্রায় 10 kg·cm, তাই 2 N·m প্রায় 20।",
          small: "উল্টো দিকে গেছে। N·m বড় একক, তাই kg·cm-এ সংখ্যাটা বড় হবে।",
          large: "বেশি হয়ে গেছে। 1 N·m প্রায় 10 kg·cm।",
          wrong: "মিললো না। 1 N·m প্রায় 10 kg·cm।",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
    ],
    build: [
      {
        name: "যা লাগবে",
        title: "Motor ছাড়াই torque মাপো",
        lines: [
          "একটা রান্নাঘরের scale, 30 cm-এর ruler, দুটো pencil আর কয়েকটা বই।",
          "আর ছোট অথচ ভারী কিছু, 100 থেকে 300 g: যেমন ভরা ছোট একটা কৌটা।",
          "Ruler হবে robot-এর হাত, একটা pencil তার joint, আর scale করবে motor-এর কাজ।",
        ],
      },
      {
        name: "ভার মাপো",
        title: "আগে জিনিসটার ভার মাপো",
        lines: ["কৌটাটা সোজা scale-এর ওপর রাখো।"],
        ask: "কত দেখায়?",
        unit: "g",
        replies: {
          right: "ঠিক আছে। এই সংখ্যাটা পরের ধাপে লাগবে।",
          light: "একটু হালকা। 50 g-এর কম হলে scale-এর ছোট ভুলও বড় দেখায়।",
          heavy: "একটু ভারী। Ruler বেঁকে গেলে হিসাব মিলবে না।",
          none: "Scale চালু আছে তো? 0-র চেয়ে বড় একটা সংখ্যা চাই।",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "হাত বানাও",
        title: "এবার ruler দিয়ে হাত",
        lines: [
          "Ruler-এর 0 দাগ থাকুক বইয়ের ওপরের pencil-এ, 30 দাগ scale-এর ওপরের pencil-এ। দুই দিক সমান উঁচু করে scale-এ tare চাপো।",
          "কৌটা বসাও [s10:10], [s15:15] আর [s30:30] দাগে। 30-এ scale পায় পুরো ভার। 15-এ পাওয়ার কথা তোমার {weight} g-এর অর্ধেক, {half} g।",
        ],
        ask: "15 দাগে কত দেখায়?",
        unit: "g",
        replies: {
          right: "মিলে গেছে! দূরত্ব অর্ধেক, তাই যতটা ধরে রাখতে হয় সেটাও অর্ধেক।",
          whole: "এটা তো পুরো ভার। কৌটাটা কি 30 দাগে আছে?",
          low: "কম দেখাচ্ছে। কৌটার মাঝখান 15 দাগের আগে পড়েছে, নয়তো ruler অন্য কোথাও ঠেকে আছে।",
          high: "বেশি দেখাচ্ছে। কৌটা রাখার আগে tare চেপেছিলে তো?",
          empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "নিজের motor",
        title: "তোমার robot-এর motor কোনটা?",
        lines: ["হাত সোজা সামনে বাড়ানো, এটাই সবচেয়ে কঠিন ভঙ্গি। তোমার মাপ বসাও:"],
        sliders: { lift: "যা তুলবে", reach: "হাতের দৈর্ঘ্য", arm: "হাতের ভার" },
        after: [
          "ধরে রাখতে লাগে {hold} kg·cm। দেড় গুণ ধরলে rated torque চাই অন্তত <b>{need}</b> kg·cm।",
          `আরও <a href="${MOTORS}">motor</a> আর <a href="${JOINT}">পুরো হিসাব</a> Robotics Wiki-তে আছে।`,
        ],
        sources: [
          `হাতের ভার আর মাপ: SO-101-এর <a href="${ROBOT_FILE}">robot file</a> থেকে যোগ করা। যোগফল <a href="${JOINT}">wiki-র calculator</a>-এর সাথে মেলে।`,
          `Servo-র rated আর stall torque: Feetech-এর দেওয়া, STS3095-এরটা একজন বিক্রেতার। <a href="${SERVOS}">সব model পাশাপাশি</a>। STS3215 এখানে 12 V-এরটা।`,
          `দেড় গুণ জায়গা রাখা: <a href="${JOINT}">wiki-র পরামর্শ</a>।`,
          "1 kg-এর ওপর পৃথিবীর টান পুরোটা লিখলে 9.80665 N।",
          "শেষ হিসাবে হাতের ভার ঠিক মাঝখানে ধরা। Joint-এর ঘষা, ধাক্কা আর হঠাৎ চলা ধরা হয়নি।",
        ],
      },
    ],
  },
  en: {
    title: "Torque",
    strain: "It can do that for a while. Then it gets hot and lets go.",
    needs: "needs {n}",
    allDay: "all day (rated)",
    moment: "for a moment (stall)",
    kit: { scale: "Kitchen scale", ruler: "Ruler, 30 cm", pencils: "2 pencils", books: "Books", thing: "Something heavy" },
    learn: [
      {
        name: "Stretch the arm",
        title: "Why does the motor strain when the arm stretches?",
        lines: [
          "The robot holds a small box of 100 g. Close to its body, that is easy for the motor in its shoulder.",
          "[stretch:Stretch the arm] and watch the gauge on the left. {strain}",
          "The box is no heavier, and the motor is the same. Only the distance has grown. So what does distance do?",
        ],
      },
      {
        name: "Torque",
        title: "Torque is how hard something turns",
        lines: [
          "A weight that hangs there wants to turn the joint down: the <b class=\"warm\">orange</b> arrow. The motor holds against it just as hard: the <b class=\"cool\">blue</b> one. How hard they turn is called torque.",
          "Hang the same weight at [d10:10 cm], [d20:20 cm] and [d40:40 cm]: {mass} kg × {far} cm = {kgcm} kg·cm.",
          "Look at the rectangle below: as wide as the distance, as high as the weight. Its area is the torque.",
        ],
      },
      {
        name: "Which distance",
        title: "Measure the distance on the level",
        lines: ["A weight pulls straight down. So it does not matter how long the arm is. What counts is how far to the side of the joint the weight is."],
        sliders: { angle: "How far the arm is raised" },
        after: [
          "The arm is still 40 cm long, but the weight is now {beside} cm to the side. So the torque is {kgcm} kg·cm.",
          "Straight up, both are 0. That is why a robot had better fold its arm when there is nothing to do.",
        ],
      },
      {
        name: "Its own weight",
        title: "The arm's own weight pulls too",
        lines: [
          `This arm is the <a href="${ROBOT}">SO-101</a>, an open-source robot arm. Beyond its shoulder it has a mass of 385 g itself. For the sum, take all of that to be in one place, its centre of mass: 22.9 cm from the shoulder.`,
          "The arm makes 0.385 × 22.9 = 8.8, the box 0.1 × 41 = 4.1. Together 12.9 kg·cm, and the motor can hold 10 all day.",
          "[drop:Put the box down]. Just to hold the bare arm out, the motor needs 88% of what it can do.",
        ],
      },
      {
        name: "The sum",
        title: "One formula, two units",
        lines: ["The earth pulls 1 kg with 9.8 newtons, 9.8 N. So books give torque in N·m:"],
        formula: "{mass} kg × 9.8 × {metres} m = {nm} N·m",
        sliders: { mass: "Weight", far: "Distance" },
        after: ["Shops that sell servos write kg·cm: this is {kgcm} kg·cm. Keep in mind that 1 N·m is about 10 kg·cm."],
      },
      {
        name: "Choose a motor",
        title: "Do not buy a motor for its big number",
        lines: [
          "Shops print the stall torque in large letters: what a motor gives for a moment, when it is blocked. All day it holds its rated torque, a third to a quarter of that.",
          "This arm needs 12.9 kg·cm. Try a motor: [usual:STS3215], [strong:STS3250], [large:STS3095].",
          "The rated torque should be at least one and a half times what is needed. A shorter arm helps too, and less weight at its end.",
        ],
        aside: ["Why can it not give its stall torque all day?", '<a href="../power-and-heat/index.html?en">Because of the heat</a>. Twice the pull makes four times the heat in the motor, and that has no time to get out.'],
      },
    ],
    practice: [
      {
        name: "Half as far",
        ask: "The weight of 0.5 kg moves from 40 cm to 20 cm. What happens to the torque?",
        options: ["It stays the same", "It is half as large", "It is a quarter"],
        right: 1,
        replies: [
          "Look, it got smaller. The weight is the same, but it is nearer.",
          "Right. 0.5 × 40 = 20, and 0.5 × 20 = 10 kg·cm.",
          "Not that much. At half the distance the product is half as large.",
        ],
      },
      {
        name: "Let it float",
        ask: "How far back must 300 g be, so that the arm stays level by itself?",
        how: "In front hang 200 g, 30 cm from the joint. Work it out first, then move the weight at the back.",
        sliders: { back: "Weight at the back" },
        right: "level",
        replies: {
          front: "The front goes down. There is too little torque at the back.",
          back: "The back goes down. There is too much torque at the back.",
          level: "Right. 0.2 × 30 = 0.3 × 20 = 6 kg·cm. Both sides are equal, so the motor has almost nothing to hold.",
        },
      },
      {
        name: "How much can it lift",
        ask: "How many kg can this servo hold at most?",
        how: "It holds 10 kg·cm all day, and the load will be 25 cm out.",
        unit: "kg",
        replies: {
          right: "Right, 10 ÷ 25 = 0.4 kg. With the arm's own weight it is less.",
          gram: "400 g is right. In kg that is 0.4.",
          times: "You multiplied. Weight = torque ÷ distance.",
          upside: "Upside down. Divide 10 by 25.",
          light: "It can hold that, and more.",
          heavy: "With so much, the motor gets hot and lets go. Try 10 ÷ 25.",
          none: "It has to be more than 0.",
          empty: "Write a number.",
        },
      },
      {
        name: "Two units",
        ask: "A motor is marked 2 N·m. How many kg·cm is that?",
        unit: "kg·cm",
        replies: {
          right: "Right. 1 N·m is about 10 kg·cm, so 2 N·m are about 20.",
          small: "The other way round. N·m is the larger unit, so the number in kg·cm is larger.",
          large: "That is too much. 1 N·m is about 10 kg·cm.",
          wrong: "That is not it. 1 N·m is about 10 kg·cm.",
          empty: "Write a number.",
        },
      },
    ],
    build: [
      {
        name: "What you need",
        title: "Measure torque without a motor",
        lines: [
          "A kitchen scale, a ruler of 30 cm, two pencils and a few books.",
          "And something small but heavy, 100 to 300 g, such as a small jar that is full.",
          "The ruler will be the robot's arm, one pencil its joint, and the scale does the work of the motor.",
        ],
      },
      {
        name: "Weigh it",
        title: "First weigh the jar",
        lines: ["Put it straight on the scale."],
        ask: "What does it show?",
        unit: "g",
        replies: {
          right: "Good. You need this number in the next step.",
          light: "A little light. Below 50 g, a small error of the scale looks large.",
          heavy: "A little heavy. If the ruler bends, the sum will not fit.",
          none: "Is the scale on? It has to be more than 0.",
          empty: "Write a number.",
        },
      },
      {
        name: "Make an arm",
        title: "Now make an arm of the ruler",
        lines: [
          "Its 0 mark lies on a pencil on the books, its 30 mark on the pencil on the scale. Bring both ends to the same height, then press tare.",
          "Put the jar on the [s10:10], [s15:15] and [s30:30] mark. At 30 the scale carries all of it. At 15 it should carry half of your {weight} g, which is {half} g.",
        ],
        ask: "What does it show at 15?",
        unit: "g",
        replies: {
          right: "It fits! Half the distance, so there is only half as much to hold.",
          whole: "That is the whole weight. Is the jar on the 30 mark?",
          low: "Less than half. The middle of the jar is before the 15 mark, or the ruler touches something else.",
          high: "More than half. Did you press tare before you put the jar on?",
          empty: "Write a number.",
        },
      },
      {
        name: "Your own motor",
        title: "Which motor does your robot need?",
        lines: ["Stretched out level is the hardest pose of an arm. Set the sizes of yours:"],
        sliders: { lift: "What it lifts", reach: "Arm length", arm: "The arm itself" },
        after: [
          "To hold it takes {hold} kg·cm. With half as much again, the rated torque should be at least <b>{need}</b> kg·cm.",
          `There are more <a href="${MOTORS}">motors</a>, and <a href="${JOINT}">the whole sum</a>, in the Robotics Wiki.`,
        ],
        sources: [
          `Masses and lengths of the arm: added up from the SO-101's own <a href="${ROBOT_FILE}">robot file</a>. The result fits <a href="${JOINT}">the wiki's calculator</a>.`,
          `Rated and stall torque of the servos: from Feetech, their maker, and for the STS3095 from a seller. <a href="${SERVOS}">All models side by side</a>. The STS3215 here is the one for 12 V.`,
          `Half as much again in reserve: <a href="${JOINT}">the wiki's advice</a>.`,
          "The pull of the earth on 1 kg, written out: 9.80665 N.",
          "The last sum takes the arm's weight in its middle, and leaves out friction in the joint, knocks and sudden moves.",
        ],
      },
    ],
  },
};
