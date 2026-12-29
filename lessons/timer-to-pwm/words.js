// Every word of this lesson, in both languages. The two say the same: whoever changes one changes the other. [name:words] can be pressed, {name} is a number that the picture gives back.

const PWM = "../pwm/";
const MICRO = "../inside-a-microcontroller/";
const SERVO = "../stepper-servo-bldc/";
const BRIDGE = "../h-bridge/";
const FILTER = "../filter/";
const TRM = "https://documentation.espressif.com/esp32_technical_reference_manual_en.pdf";
const LEDC = "https://docs.espressif.com/projects/esp-idf/en/stable/esp32/api-reference/peripherals/ledc.html";
const CORE = "https://github.com/espressif/arduino-esp32/blob/4.0.0/cores/esp32/esp32-hal-ledc.c";
const MOVED = "https://github.com/espressif/arduino-esp32/blob/master/docs/en/migration_guides/2.x_to_3.0.rst";
const AVR = "https://ww1.microchip.com/downloads/en/DeviceDoc/Atmel-7810-Automotive-Microcontrollers-ATmega328P_Datasheet.pdf";
const WRITE = "https://docs.arduino.cc/language-reference/en/functions/analog-io/analogWrite/";
const LIBRARY = "https://github.com/arduino-libraries/Servo/blob/master/docs/readme.md";
const L298 = "https://www.st.com/resource/en/datasheet/l298.pdf";
const DRV = "https://www.ti.com/lit/ds/symlink/drv8833.pdf";
const PULSES = "https://www.pololu.com/blog/17/servo-control-interface-in-detail";
const WIRES = "https://www.pololu.com/blog/16/electrical-characteristics-of-servos-and-introduction-to-the-servo-control-interface";
const DRIVERS = "https://robotics-wiki.jewelnath.dev/wiki/components/motor-drivers/dc-motor-driver.html";
const CHIP = "https://robotics-wiki.jewelnath.dev/wiki/components/motors/pwm-servo.html";
const WOKWI = "https://wokwi.com/";

export const WORDS = {
  bn: {
    title: "Timer থেকে PWM",
    names: {
      flash: "Flash", clock: "Clock", processor: "Processor", ram: "RAM", machines: ["pin", "timer", "UART", "ADC"],
      program: "Program", pin: "Pin {n}", waits: "delay(5000)", pinWord: "pin", counter: "counter", compareWord: "compare value", compareIs: "compare value {n}", asks: "{a} < {b} ?", yes: "হ্যাঁ: 1", no: "না: 0",
      oneRound: "এক চক্কর: {n} beat", milli: "সময়, ms", bits: "{n} bit", beatsIn: "এক চক্করে {n} beat", oneRoundLasts: "এক চক্কর: {t}",
      whys: {
        motor: "20 kHz, যাতে কেউ শুনতে না পায়। 11 bit, কারণ এর বেশি ধরে না। 2048-এর 512 মানে চার ভাগের এক ভাগ।",
        lamp: "1000 Hz, চোখের চেয়ে অনেক দ্রুত। এখানে 12 bit সহজেই ধরে: 4096-এর 41 মানে 1 %। কম আলোয় চোখ ছোট ধাপও দেখে ফেলে, তাই মিহি ধাপ ভালো।",
        servo: "Servo প্রায় প্রতি 20 ms-এ একটা pulse খোঁজে, মানে 50 Hz। এত ধীর যে 16 bit ধরে: 65,536 ধাপ। তার 1.5 ÷ 20 ভাগ মানে 4915: 1.5 ms, servo-র মাঝখান।",
      },
      wholeRound: "এক চক্কর: 20 ms", ordered: "Pin-এর হুকুম", gets: "Motor যা পায়", allOn: "পুরো চালু", never: "কখনো পুরো চালু হয় না", micro: "সময়, µs", fully: "পুরো চালু", neverFully: "0-র নিচে: কখনোই পুরো না",
      timer: "timer", servoPin: "Servo-র pin", motorPin: "Motor-এর pin", secondBox: "দ্বিতীয় ঘর", writes: "program {n} লেখে", beatsOn: "{n} beat চালু",
      prescaler: "prescaler", dutyIs: "duty {n} %", roundOfSteps: "এক চক্কর, 20 ms: {n} ধাপ", servoFine: "servo মাঝখানে যায়", motorStill: "motor ঘোরে না",
      monitorHead: ["servo, Hz", "LED, Hz"], scaleEsp: "তোমার ESP32-তে 20 ms-এ 16,384 ধাপ: 14 bit, যা ESP32-S3-ও পারে।", scaleUno: "তোমার Uno-র library pulse-টা চায় µs-এ।",
      sharedEsp: "Program-টা তিনটা লাইন লেখে, প্রতিটাতে আগে servo-র pin 18-র Hz, তারপর pin 4-এর, যেখানে LED ছিল। লাইন 1: দুজনই চেয়েছে 50 Hz। লাইন 2: তারপর শুধু pin 4-কে বলা হলো 20,000। লাইন 3: শুরু থেকেই যে যার নিজেরটা চেয়েছে।",
      sharedUno: "Uno-র pin 9 আর 10-এর timer একটাই। Pin 10 পায় চার ভাগের এক ভাগ duty, তাই meter দেখায় প্রায় 1.25 V। 10 second পরে program pin 9-এ servo-র library চালু করে। Meter তখন কী দেখায়?",
    },
    kit: { board: ["তোমার board", "USB cable-সহ"], bread: ["Breadboard", "সব জোড়া লাগে"], meter: ["Multimeter", "volt মাপতে"], servo: ["ছোট servo", "SG90 বা MG90S"], led: ["LED", "লাল"], ohms: ["330 Ω", "LED, পরে servo"], filter: ["10 kΩ", "filter-এর"], tank: ["0.1 µF", "গায়ে 104"], battery: ["AA, 4টা", "servo-র জন্য"], can: ["1000 µF", "তার পাশে"], wires: ["6টা তার", "যেকোনো রঙ"], card: ["কাগজ", "angle আঁকতে"] },
    learn: [
      {
        name: "কে চালায়", title: "Program ঘুমালে pin চালায় কে?",
        lines: [
          `<code>analogWrite(4, 64)</code> দিলে pin 4 পায় চার ভাগের এক ভাগ <a href="${PWM}?bn#learn-3">duty</a>: চালু, বন্ধ, চালু, বন্ধ, ESP32-তে এক second-এ 1000 বার। পরের লাইন <code>delay(5000)</code>: 5 second program কিছুই করে না।`,
          "কিন্তু প্রতিটা “চালু” আর “বন্ধ” একটা কাজ। কাউকে না কাউকে সেটা করতেই হবে।",
          "এই lesson-এর পরে তুমি motor-কে দেবে চুপচাপ 20 kHz, servo-কে তার angle, আর জানবে কখন একজন আরেকজনের কাজ নষ্ট করে।",
        ],
        ask: "এই 5 second LED কী করে?", options: ["নিভে যায়", "পুরো জ্বলে", "মৃদু জ্বলতেই থাকে"], right: 2,
        replies: [
          "না, মৃদু জ্বলতেই থাকে। Program শুধু একবার বলে দিয়েছে। কাজটা নিয়েছে একটা timer, processor-এর পাশের ছোট একটা যন্ত্র, আর সে-ই pin চালু-বন্ধ করে চলেছে। ছবিতে pulse কম আঁকা, আসলে এই সময়ে 5000টা।",
          "না, আগের মতোই মৃদু। Program শুধু একবার বলে দিয়েছে। কাজটা নিয়েছে একটা timer, processor-এর পাশের ছোট একটা যন্ত্র, আর সে-ই pin চালু-বন্ধ করে চলেছে। ছবিতে pulse কম আঁকা, আসলে এই সময়ে 5000টা।",
          "ঠিক। Program শুধু একবার বলে দিয়েছে। কাজটা নিয়েছে একটা timer, processor-এর পাশের ছোট একটা যন্ত্র, আর সে-ই pin চালু-বন্ধ করে চলেছে। ছবিতে pulse কম আঁকা, আসলে এই সময়ে 5000টা।",
        ],
        remember: "program একবার বলে, তারপর থেকে pin চালায় timer।",
        aside: ["Timer কি program-কে ডাকতেও পারে?", `পারে, যেমন প্রতি 10 ms-এ একবার। সেটা “<a href="../interrupt/?bn">Interrupt</a>” lesson-এর গল্প। এখানে সে শুধু একটা pin চালায়।`],
      },
      {
        name: "গোনা আর তুলনা", title: "Timer-এর ভেতরে কী আছে?",
        lines: [
          "দুটো জিনিস: একটা <b>counter</b>, আর তুলনা করার জন্য একটা সংখ্যা। Counter প্রতি beat-এ এক করে বাড়ে: 0, 1, 2 … তার সবচেয়ে বড় সংখ্যার নাম <b>top</b>। সেখানে পৌঁছে সে আবার 0 থেকে শুরু করে। এখানে top 7।",
          "কাটা কাটা রেখাটা হলো <b>compare value</b>। প্রতি beat-এ timer একটাই প্রশ্ন করে: counter কি এর চেয়ে ছোট? হ্যাঁ হলে pin 1। না হলে 0।",
          "[run:নিজে নিজে চলতে দাও], নয়তো [beat:এক beat করে] এগোও। তারপর রেখাটা সরাও:",
        ],
        sliders: { compare: "Compare value" },
        remember: "একটা counter আর একটা তুলনা মিলেই PWM হয়।",
        aside: ["Code-এ?", `<code>pin = counter &lt; compare;</code> <a href="${PWM}?bn#learn-3">PWM-এর lesson-এর</a> সেই লাইনটাই: ওখানে যা ছিল <code>time % period</code>, এখানে সেটা counter। তবে এখানে কোনো program এটা চালায় না। Chip-এর ভেতরে এর জন্য আলাদা যন্ত্র আছে, প্রতি beat-এ সে নিজেই মিলিয়ে দেখে।`],
      },
      {
        name: "নয় মানে দশ", title: "এক চক্কর কত লম্বা?",
        lines: ["এবার top 9। Counter 0 থেকে 9 পর্যন্ত যায়, তারপর আবার 0। তাকে দেখো, আর মনে মনে গোনো।"],
        ask: "এক চক্করে কয়টা beat?", options: ["9", "10", "11"], right: 1,
        sum: [["{compareTen} ÷ {tenth} = {dutyTen} %", "duty"]],
        sliders: { compareTen: "Compare value" },
        replies: [
          "না, 10টা। 0-ও একটা beat: 0, 1, 2, 3, 4, 5, 6, 7, 8, 9। তাই এক চক্করে top + 1টা beat। Compare value 0 হলে pin কখনো চালু হয় না, আর 10 হলে কখনো বন্ধ হয় না। সরিয়ে দেখো।",
          "ঠিক। 0-ও একটা beat: 0, 1, 2, 3, 4, 5, 6, 7, 8, 9। তাই এক চক্করে top + 1টা beat। Compare value 0 হলে pin কখনো চালু হয় না, আর 10 হলে কখনো বন্ধ হয় না। সরিয়ে দেখো।",
          "না, 10টা। শুধু 0-টা বাড়তি: 0, 1, 2, 3, 4, 5, 6, 7, 8, 9। তাই এক চক্করে top + 1টা beat। Compare value 0 হলে pin কখনো চালু হয় না, আর 10 হলে কখনো বন্ধ হয় না। সরিয়ে দেখো।",
        ],
        remember: "এক চক্করে top + 1টা beat, তাই duty = compare value ÷ (top + 1)।",
      },
      {
        name: "তিনটা সংখ্যা", title: "তিনটা সংখ্যাই সব ঠিক করে",
        lines: [
          "ESP32-র timer পায় second-এ 80 million beat, মানে 80 MHz, যা বেশিরভাগ কাজে লাগে না। তাই counter-এর আগে একটা <b>prescaler</b>: 80 হলে প্রতি 80 beat-এর মাত্র একটা পার হয়।",
          "একটা একটা করে বদলাও, রেখা আর pin দেখো।",
        ],
        sum: [["80 MHz ÷ {prescaler} = {ticks}", "beat, এক second-এ"], ["{ticks} ÷ {beats} = {hertz} Hz", "frequency"], ["{dutySum}", "duty"]],
        sliders: { prescaler: "Prescaler", top: "Top", compareMany: "Compare value" },
        remember: "frequency = clock ÷ (prescaler × (top + 1))। Prescaler দ্বিগুণ হলে frequency অর্ধেক।",
        aside: ["আর analogWrite-এর 255?", "ওটাও একটা top: এক চক্করে 256 beat, আর 128 ঠিক অর্ধেক। PWM-এর lesson-এ আমরা 255 দিয়ে ভাগ করেছি। তফাত আধা percent-এরও কম, কোনো motor তা টের পায় না। কিন্তু নিজে frequency হিসাব করলে 1-টা যোগ করতে হয়।"],
      },
      {
        name: "দ্রুত নাকি মিহি", title: "দ্রুত আর মিহি, দুটোই হয়?",
        lines: [
          "Motor চুপচাপ চালাতে counter ঘোরে second-এ 20,000 চক্কর। Prescaler 1 হলেও এক চক্করে থাকে মাত্র 80 MHz ÷ 20 kHz = 4000 beat।",
          "ESP32 যেকোনো top নেয় না। তাকে বলতে হয় <b>bit</b>: 8 bit মানে 256 beat, বা ধাপ, আর প্রতিটা বাড়তি bit সেটা দ্বিগুণ করে।",
        ],
        ask: "20 kHz-এ সবচেয়ে বেশি কত bit ধরে?", options: ["11 bit", "12 bit", "16 bit"], right: 0,
        sum: [["80 MHz ÷ {khz} kHz = {beatsIn}", "এক চক্করের beat"], ["{most} bit = {mostSteps} ধাপ", "সবচেয়ে বেশি"]],
        sliders: { khz: "Frequency" },
        replies: [
          "ঠিক। 11 bit মানে 2048 ধাপ, 4000 beat-এ ধরে। 12 bit চায় 4096, মানে 96টা কম পড়ে। (Prescaler-টা ESP32 নিজেই প্রায় 2 করে নেয়, তাই 2048 beat-এর এক চক্কর যতক্ষণ হওয়ার কথা ততক্ষণই থাকে।) এবার frequency বদলে দেখো।",
          "না, 11। 12 bit চায় 4096 ধাপ, কিন্তু beat আছে মাত্র 4000। 96টা কম পড়ে, আর তখন কোনো PWM-ই আসে না। 11 bit মানে 2048, সেটা ধরে। (Prescaler-টা ESP32 নিজেই প্রায় 2 করে নেয়, তাই 2048 beat-এর এক চক্কর যতক্ষণ হওয়ার কথা ততক্ষণই থাকে।) এবার frequency বদলে দেখো।",
          "না, 11। 16 bit চায় 65,536 ধাপ, কিন্তু beat আছে মাত্র 4000। 12 bit-ও 4096 চায়। 11 bit মানে 2048, সেটা ধরে। (Prescaler-টা ESP32 নিজেই প্রায় 2 করে নেয়, তাই 2048 beat-এর এক চক্কর যতক্ষণ হওয়ার কথা ততক্ষণই থাকে।) এবার frequency বদলে দেখো।",
        ],
        remember: "PWM যত দ্রুত, তার ধাপ তত মোটা।",
        aside: ["যে beat-গুলো বেঁচে যায়?", "ওগুলো হারায় না। ESP32-র prescaler পূর্ণ সংখ্যা না হলেও চলে: সে counter-এর প্রতিটা beat একটু লম্বা করে, যাতে এক চক্কর ঠিক ততটাই সময় নেয়, যতটা তুমি চেয়েছ।", "Arduino-র program-এ ESP32-S3-র timer পায় শুধু 40 MHz, অর্ধেক beat। তাই সব frequency-তেই তার এক bit কম।"],
      },
      {
        name: "দুই লাইন code", title: "Program-এ এটা বলে কীভাবে?",
        lines: [
          "ESP32-তে দুই লাইনই যথেষ্ট। <code>ledcAttach</code> pin, frequency আর bit ঠিক করে, prescaler সে নিজেই বের করে নেয়। <code>ledcWrite</code> লেখে compare value। (এই timer-দের নাম LEDC: বানানো LED-র জন্য, কিন্তু motor-ও চালায়।)",
          "একটা বেছে নাও: [motor:motor], [lamp:LED], [servo:servo]।",
          "{why}",
        ],
        remember: "আগে জিনিসটার যে frequency লাগে, তারপর যত bit ধরে।",
        aside: ["Uno হলে? বা পুরোনো program?", "Uno-র <code>analogWrite</code> শুধু 8 bit জানে। Counter পায় second-এ 16 MHz ÷ 64 = 250,000 beat। Pin 5 আর 6-এ সে শুধু ওপরে গোনে, 256 beat: 977 Hz। Pin 3, 9, 10 আর 11-তে সে ওপরে উঠে আবার নামে, 510 beat: 490 Hz। (5 আর 6-এ প্রতিটা pulse সংখ্যার চেয়ে এক beat লম্বা।)", "ESP32-র “core” হলো Arduino IDE-র ভেতরে ওর software। Version 3-এর আগে লিখতে হতো <code>ledcSetup(0, 20000, 11);</code> <code>ledcAttachPin(25, 0);</code> <code>ledcWrite(0, 512);</code>, আর সেই 0 একটা channel, pin না। নতুন version-এ প্রথম দুটো আর নেই।"],
      },
      {
        name: "বিশ ভাগের এক ভাগ", title: "Servo কত মিহি করে ঘোরে?",
        lines: [
          `<a href="${SERVO}?bn#learn-7">Servo</a> 20 ms-এর মধ্যে কাজে লাগায় শুধু 1 থেকে 2 ms-এর টুকরোটা: এক চক্করের বিশ ভাগের এক ভাগ। বাকি সব ধাপ তার জন্য বৃথা। আর এই 1 ms-ই ওর প্রায় 90°।`,
          "কাটা কাটা রেখায় হাতের থাকার কথা, আর কালো দাগটা সেই ধাপ, যেটা সে পায়। Bit বাড়াও:",
        ],
        sum: [["{all} ÷ 20 = {steps}", "1 ms-এ ধাপ"], ["90° ÷ {steps} = {jump}°", "এক ধাপে ঘোরে"], ["1.5 × {steps} ≈ {middle}", "1.5 ms-এর সংখ্যা"]],
        sliders: { bits: "Timer" },
        remember: "servo বাঁচে ধাপগুলোর বিশ ভাগের এক ভাগ নিয়ে। তাই তাকে অনেক bit দাও, 14 বা 16।",
      },
      {
        name: "Driver পারে না", title: "আর যদি বেশি দ্রুত হয়?",
        lines: [
          "Timer সহজেই 100 kHz পারে, কিন্তু driver-এর, মানে motor-এর আগের chip-এর, সময় লাগে। পুরোনো চেনা L298 “চালু”-র 2.7 µs পরে পুরো চালু, আর “বন্ধ”-র 1.5 µs পরে বন্ধ হতে শুরু করে।",
          "শুরুতে দেরি 2.7 µs, শেষে 1.5: 1.2 µs খোয়া যায়। Duty 10 %। 100 kHz পর্যন্ত বাড়াও:",
        ],
        sum: [["10 % × {round} µs = {order} µs", "হুকুম"], ["{full}", "{fullWord}"]],
        sliders: { fast: "Frequency" },
        after: [`বদলের সময় সে আধা চালু, মানে <a href="${PWM}?bn#learn-11">গরম</a>। ওর maker বলে, 40 kHz-এর বেশি না।`],
        remember: "20 kHz-এর নিচে motor গুনগুন করে, আর কত ওপরে যাওয়া যায়, সেটা ঠিক করে driver।",
        aside: ["আর বেশি ধীর হলে? নতুন driver হলে?", "বেশি ধীর হলে কী হয়, তুমি জানো: কয়েকশো Hz-এ motor গুনগুন করে, 2 Hz-এ robot ঝাঁকি দেয়। প্রায় 20 kHz থেকে কেউ আর শোনে না, আর L298 সেটাও পারে। তাই 20 kHz দুজনেরই ভালো।", "DRV8833-এর volt ওঠে 0.18 µs-এ আর নামে 0.16 µs-এ, তাই প্রতিবার সে আধা চালু থাকে অনেক কম সময়। এগুলো সাধারণ মান, 5 V-এ।"],
      },
      {
        name: "এক timer, দুই pin", title: "Servo হঠাৎ পাগল হলো কেন?",
        lines: [
          "এক timer কয়েকটা pin চালাতে পারে: প্রত্যেকের নিজের compare value, কিন্তু counter সবার একটাই। Timer বেশি নেই: ESP32-তে আটটা, Uno-তে তিনটা।",
          "এই robot-এ servo আর motor এক timer-এ, দুটোই 50 Hz-এ। Motor গজগজ করে, তাই কেউ একজন motor-এর pin-কে 20 kHz করে দিল।",
          "উত্তরের পরে দেখো: [own:প্রত্যেকের নিজের timer]। তাই প্রতিটা <code>ledcAttach</code> শুরু থেকেই নিজের frequency চাইবে।",
        ],
        ask: "Servo-র pin-এ এখন কী বের হয়?", options: ["আগের মতো 50 Hz", "সেটাও 20 kHz", "কিছুই না"], right: 1,
        replies: [
          "না, সেটাও 20 kHz। Counter একটাই, আর তার এক চক্কর এখন মাত্র 50 µs। তাই servo আর 1 থেকে 2 ms-এর pulse পায় না, আর হাতটা কোথায় যাবে, কেউ বলতে পারে না।",
          "ঠিক। Counter একটাই, আর তার এক চক্কর এখন মাত্র 50 µs। তাই servo আর 1 থেকে 2 ms-এর pulse পায় না, আর হাতটা কোথায় যাবে, কেউ বলতে পারে না।",
          "না, সেটাও 20 kHz। Counter একটাই, আর তার এক চক্কর এখন মাত্র 50 µs। তাই servo আর 1 থেকে 2 ms-এর pulse পায় না, আর হাতটা কোথায় যাবে, কেউ বলতে পারে না।",
        ],
        remember: "এক timer, এক frequency। অন্য frequency লাগলে অন্য timer লাগে।",
        aside: ["কোন কোন pin এক timer-এ, জানব কীভাবে?", "ESP32-তে সেটা core-এর version-এর ওপর। আমরা code পড়েছি 29 December 2026-এ। 3.2.1, 3.3.0, 3.3.5 আর 4.0.0-তে দুই pin এক timer পায় শুধু যদি একই frequency আর একই bit চায়। তাই শুরু থেকেই যে যার নিজেরটা চাও। 3.2.0 পর্যন্ত প্রথম আর দ্বিতীয় pin সবসময় এক timer-এ, যা-ই চাও না কেন। Pin-এ আসলে কত Hz, সেটা বলে <code>ledcReadFreq(18)</code>। Build-এ চালিয়ে দেখবে।", "Uno-তে জোড়াগুলো বাঁধা: 5 আর 6, 9 আর 10, 3 আর 11। আর servo-র library 9 আর 10-এর timer-টা নিয়ে নেয়, তখন ওখানে <code>analogWrite</code>-এর PWM আর থাকে না।"],
      },
      {
        name: "চক্করের মাঝখানে", title: "মাঝপথে সংখ্যা বদলালে?",
        lines: [
          "যে program গতি ধরে রাখে, সে second-এ বহুবার নতুন compare value লেখে, আর জানে না counter তখন কোথায়।",
          "আসলে অনেক timer, ESP32 আর Uno-রটাও, প্রতি beat-এ প্রশ্ন করে না। 0-তে pin চালু হয়, আর counter ঠিক compare value-তে এলে বন্ধ। ফল একই, যতক্ষণ না counter 4-এ থাকতে program 6 বদলে 3 লেখে।",
          "দুটোই দেখো, চাইলে [beat:এক beat করে]: [direct:সোজা ভেতরে], [second:দ্বিতীয় ঘর হয়ে]।",
          "সোজা ঢুকলে counter ততক্ষণে 3 পেরিয়ে গেছে, আর দেখা হয় না। তাই pin পুরো 10 beat চালু থাকে, আর motor ঝাঁকি খায়। দ্বিতীয় ঘরে, যার নাম <b>shadow register</b>, 3 অপেক্ষা করে পরের 0 পর্যন্ত। দুই board-এই সেটা আছে।",
        ],
        remember: "ভালো timer নতুন সংখ্যা নেয় শুধু নতুন চক্করের শুরুতে।",
        aside: ["এমন timer আর কী পারে?", "<b>Centre aligned:</b> counter ওপরে উঠে আবার নামে, তাই সব pulse-এর মাঝখান এক জায়গায় থাকে। Uno-র chip-এর maker motor-এর জন্য এটাই পছন্দ করে।", `<b>Dead time:</b> <a href="${BRIDGE}?bn">H-bridge</a>-এর এক পাশের দুই switch কখনো একসাথে চালু হতে পারে না। তাই বদলের সময় দুটোই একটুক্ষণ বন্ধ থাকে। DRV8833 নিজেই 0.45 µs অপেক্ষা করে।`, "<b>সংখ্যাটা যায় কোথায়?</b> Register-এ, বরাবরের মতো। Uno-তে <code>analogWrite(3, 64)</code> সেই 64 রাখে 0xB4 address-এর ঘরে।"],
        sources: [
          `ESP32-র timer, 80 MHz, 8 + 8টা channel আর 4 + 4টা timer, আর কত frequency-তে কত bit: <a href="${TRM}">Espressif, Technical Reference Manual 5.9</a>, chapter 28। নতুন duty শুরু হয় পরের চক্করে: <a href="${LEDC}">Espressif, LEDC</a>। Shadow register নামটা ওই manual-এর chapter 29 থেকে।`,
          `Arduino-তে ESP32-র দুই লাইন, আর কে কোন timer পায়: <a href="${CORE}">core 4.0.0-র code</a>। Version 3-এ কী বদলেছে: <a href="${MOVED}">Espressif</a>।`,
          `Uno: 490 আর 980 Hz <a href="${WRITE}">Arduino</a> থেকে; 977 আর 490 হিসাব করা। Counter compare value পেরিয়ে গেলে দেখা হয় না, দ্বিতীয় ঘর, centre aligned আর 0xB4: <a href="${AVR}">ATmega328P-র data sheet</a>। Servo-র library pin 9 আর 10-এর PWM নিয়ে নেয়: <a href="${LIBRARY}">Arduino</a>।`,
          `L298: <a href="${L298}">STMicroelectronics</a>, 2 A-এ সাধারণ মান। DRV8833: <a href="${DRV}">Texas Instruments</a>। Motor-এর জন্য 20 kHz বা বেশি: <a href="${DRIVERS}">Robotics Wiki</a>। Servo-র 1 ms-এ প্রায় 90°: <a href="${PULSES}">Pololu</a>।`,
          "ধরে নেওয়া: ছবির ধীর counter-এর গতি, আর হুকুম হারালে servo-র হাত কীভাবে নড়ে। বাকি Hz, bit, ধাপ, degree আর µs হিসাব করা।",
        ],
      },
    ],
    practice: [
      {
        name: "তিন সংখ্যা থেকে", title: "এই timer কত Hz দেয়?",
        lines: ["Timer-টা পায় 16 MHz, যেমন Uno-তে। Prescaler 8, top 199, compare value 50।"],
        ask: "Frequency", unit: "kHz",
        replies: {
          right: "ঠিক: 16 MHz ÷ 8 = 2 million, আর 2 million ÷ 200 = 10,000 Hz। Duty 50 ÷ 200 = 25 %।", top: "প্রায়! কিন্তু top 199 মানে এক চক্করে 200 beat, কারণ 0-ও একটা।", hertz: "সংখ্যাটা ঠিক, তবে Hz-এ। এখানে kHz চাওয়া: 1000 দিয়ে ভাগ।", whole: "না, prescaler বাদ পড়েছে। আগে 16 MHz-কে 8 দিয়ে ভাগ করো।", duty: "না, সেটা duty, percent-এ। Frequency-তে compare value লাগে না।", wrong: "না। আগে clock ÷ prescaler, তারপর ÷ (top + 1)।", empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "কত bit", title: "এখানে কত bit ধরে?",
        lines: ["ESP32-S3-র timer Arduino-র program-এ পায় 40 MHz। একটা motor driver চলবে 25 kHz-এ, আর তুমি চাও যত মিহি পারা যায়।"],
        ask: "সবচেয়ে বেশি", unit: "bit",
        replies: {
          right: "ঠিক: 40 MHz ÷ 25 kHz = 1600 beat। 10 bit মানে 1024 ধাপ, ধরে। 11 bit চায় 2048।", over: "না। 11 bit চায় 2048 ধাপ, কিন্তু এক চক্করে beat মাত্র 1600।", under: "না। এটা ধরে, কিন্তু আরো মিহি পারা যায়। এক চক্করে 1600 beat।", beats: "না, এটা এক চক্করের beat। এর ভেতরে কত bit ধরে? 2 × 2 × 2 …", steps: "না, এটা ধাপের সংখ্যা। কত bit-এ 1024?", wrong: "না। আগে 40 MHz ÷ 25 kHz, তারপর দেখো 2 × 2 × 2 … কতবার ধরে।", empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "Pulse থেকে সংখ্যা", title: "এই pulse-এর সংখ্যা কত?",
        lines: ["ছোট একটা chip 16টা servo চালায়। ওর 12 bit: 20 ms-এর এক চক্করে 4096 ধাপ। একটা servo পাবে 1.25 ms-এর pulse।"],
        ask: "সংখ্যাটা", unit: "ধাপ",
        replies: {
          right: "ঠিক: 1.25 ÷ 20 = 0.0625, আর 0.0625 × 4096 = 256।", whole: "না, এটা পুরো চক্করের চেয়েও বেশি। 1.25 ms হলো 20 ms-এর কত ভাগ?", share: "এটা ভাগটা। এবার গুণ 4096।", one: "না, সেটা 1 ms-এর জন্য। এখানে 1.25 ms।", middle: "না, সেটা 1.5 ms-এর জন্য, মাঝখান। এখানে 1.25 ms।", wrong: "না। Pulse 20 ms-এর কত ভাগ, তারপর গুণ 4096।", empty: "একটা সংখ্যা লেখো।",
        },
      },
      {
        name: "ভুলটা খোঁজো", title: "কোন লাইনটা ভুল?",
        lines: ["একটা ESP32। Servo মাঝখানে যায়, কিন্তু motor একদম ঘোরে না। সব তার ঠিকমতো জোড়া।"],
        ask: "ভুল কোথায়?", options: ["লাইন 1", "লাইন 2", "লাইন 3", "লাইন 4"], right: 1,
        replies: [
          "না। 50 Hz-এ 14 bit সহজেই ধরে, আর servo তো চলছেই। এক চক্করে কয়টা beat লাগে আর কয়টা আছে, দেখো কোথায় মেলে না।",
          "ঠিক। 12 bit চায় 4096 beat, কিন্তু 20 kHz-এ আছে মাত্র 4000। তাই ledcAttach না করে দেয়, pin 25 কোনো timer পায় না, আর লাইন 4 কিছুই করতে পারে না। 11 bit আর 512 দিলে চলে।",
          "না। 16,384-এর 1229 মানে 1.5 ms, আর servo মাঝখানেই যায়। এক চক্করে কয়টা beat লাগে আর কয়টা আছে, দেখো কোথায় মেলে না।",
          "না, 4096-এর 1024 চার ভাগের এক ভাগ, তাতে motor ঘুরত। কিন্তু তার আগের লাইনে pin-টা timer পেয়েছে তো?",
        ],
      },
    ],
    build: [
      {
        name: "যা লাগবে", title: "টেবিলে একটা timer",
        lines: [
          "[esp:ESP32], [s3:ESP32-S3] নাকি [uno:Arduino Uno]? এই ভাগের pin, সংখ্যা আর program তোমার বাছাই মেনে চলে।",
          `Board, breadboard আর filter <a href="${MICRO}?bn#build-0">আগের lesson</a>-এর, program ঢোকানোও সেখানে। Servo, battery আর 1000 µF এসেছে <a href="${SERVO}?bn#build-0">servo tester</a> থেকে।`,
          "ESP32 হলে Boards Manager-এ “esp32”-র version 3 বা 4 লাগবে।",
        ],
        warning: "তার নাড়ানোর আগে USB cable খোলো। Servo-র battery আলাদা, আর তার + কখনো board-এ যাবে না: 6 V একটা pin মেরে ফেলতে পারে।",
        aside: ["Board ছাড়া: Wokwi", `<a href="${WOKWI}">Wokwi</a> browser-এর ভেতরের একটা simulator। Account ছাড়াই নতুন project খোলো: <a href="${WOKWI}projects/new/esp32">ESP32</a>, <a href="${WOKWI}projects/new/esp32-s3">ESP32-S3</a> বা <a href="${WOKWI}projects/new/arduino-uno">Uno</a>। [plan:Circuit-টা copy করো], আর বসাও diagram.json-এ: LED আর servo ওতেই আছে।`, "Program বসে sketch.ino-তে। Uno-র servo-র জন্য Library Manager-এ Servo যোগ করো। Volt মাপার ধাপটায় আসল board লাগবে।"],
      },
      {
        name: "Program ঘুমায়", title: "Program ঘুমায়, LED জ্বলে",
        lines: ["[copy:Program-টা copy করো]। Pin {pinLamp}-কে সে দেয় {soft} ÷ {whole}, মানে প্রায় 5 % duty, তারপর শুধু অপেক্ষা করে। আগের lesson-এর কিছু থাকলে খুলে নাও।"],
        warning: "330 Ω ছাড়া কখনো না, নইলে LED আর pin নষ্ট হতে পারে।",
        ticks: ["USB cable খোলো। Pin 4 (Uno: 3) থেকে A17-তে তার। 330 Ω (কমলা, কমলা, বাদামি): B17, B12।", "LED: লম্বা পা D12, খাটো পা D7।", "তার: A7 থেকে − rail-এ, আর − rail থেকে board-এর GND-তে।", "USB cable লাগাও, upload করো, LED দেখো।", "এবার সংখ্যাটার জায়গায় 1024 (Uno: 255) লিখে upload করো, আর মিলিয়ে দেখো।"],
        ask: "5 %-এ LED কেমন ছিল?", options: ["মৃদু, স্থির", "মাঝে মাঝে নেভে", "অন্ধকার"], right: 0,
        replies: ["ঠিক, আর সেটা program ঘুমিয়ে থাকতেই। 5 % সময় চালু, তবু চোখে 5 %-এর চেয়ে উজ্জ্বল লাগে।", "নেভার কথা না: চালু-বন্ধ হয় second-এ অন্তত 490 বার। কোনো তার ঢিলা কি না দেখো।", "ঘরটা একটু অন্ধকার করো, আলোটা মৃদু। তবুও না? দেখো LED-র লম্বা পা D12-তে কি না, তারটা ঠিক pin-এ কি না, − rail GND-তে কি না।"],
        aside: ["পুরো program, আর Uno-তে pin 3 কেন?", "<code class=\"listing\">{listing}</code>", "Uno-র pin 4 কোনো timer-এর সাথে জোড়া না, তাই সেখানে PWM নেই। PWM পারে 3, 5, 6, 9, 10 আর 11। ESP32-তে switchboard আছে, তাই সেখানে প্রায় সব output pin-ই পারে।"],
      },
      {
        name: "1 V-এর সংখ্যা", title: "কোন সংখ্যায় 1 V হয়?",
        lines: [
          `<a href="${FILTER}?bn">Filter</a> pulse-গুলোর গড় বানায়, একটা শান্ত volt। আগে মাপো pin সবসময় চালু থাকলে কত, মানে {whole}-এ, আর slider-টা সেখানে আনো। 1 V তার কত ভাগ? সংখ্যাটাও {whole}-এর ঠিক তত ভাগ।`,
          "[copy:Program-টা copy করো]: আগে {whole}, পরে তোমার সংখ্যা।",
        ],
        sliders: { steady: "সবসময় চালু" },
        ticks: ["USB cable খোলো। LED, 330 Ω, A7-এর তার সরাও।", "10 kΩ (বাদামি, কালো, কমলা): C17, C22। 0.1 µF (104): B22 আর − rail।", "USB লাগাও, upload। Meter V-এ: কালো COM, লাল VΩmA।", "লাল probe C22-এর পায়ে, কালো − rail-এ। Slider বসাও।"],
        ask: "সংখ্যাটা", unit: "= 1.00 V",
        replies: {
          right: "ঠিক: 1 V ÷ তোমার volt × পুরো সংখ্যাটা। এবার program-এ লিখে upload করো, আর meter দেখো। 0.95 থেকে 1.05 V হলে দারুণ।", full: "না, সেটা দিলে pin সবসময় চালু, আর meter তোমার পুরো volt দেখায়।", share: "এটা ভাগটা। এবার গুণ করো পুরো সংখ্যা দিয়ে।", turned: "উল্টো হয়েছে: 1 V তোমার volt-এর একটা ছোট ভাগ, তাই ভাগ করতে হবে।", wrong: "না। আগে 1 V ÷ তোমার volt, তারপর গুণ পুরো সংখ্যাটা।", empty: "একটা সংখ্যা লেখো।",
        },
        aside: ["পুরো program, আর এক ধাপ কতটুকু?", "<code class=\"listing\">{listing}</code>", "ESP32-তে এক ধাপ 3.3 V ÷ 1024 = 0.003 V, Uno-তে 5 V ÷ 255 = 0.02 V। এখানে 10 bit, কারণ ESP32-S3-তে 20 kHz-এ এর বেশি ধরে না।"],
      },
      {
        name: "কে কার সাথে", title: "দুই pin, এক timer",
        lines: ["{boardNote}", "[copy:Program-টা copy করো]। চালানোর আগে লিখে রাখো কী আসবে। Servo এখনো লাগাবে না।"],
        ticks: ["শুধু Uno: তারটা pin 3 থেকে pin 10-এ নাও। Meter যেমন আছে থাক।", "Upload করো। ESP32: Serial Monitor খোলো, 115200। Uno: 15 second meter দেখো।"],
        ask: "লাইন 3, বা Uno-র meter শেষে কী দেখায়?", options: ["50 আর 20000", "20000 আর 20000", "Uno: 0 V"], right: 0,
        replies: [
          "ঠিক, দুজনের আলাদা timer। আলাদা frequency চাইলে তোমার core আলাদা timer দেয়। কিন্তু লাইন 2-তে দুটোই 20000: শুরুতে দুজনই 50 Hz চেয়েছিল, তাই এক timer-এ ছিল। শুরু থেকেই যে যার নিজেরটা চাও।",
          "এটাও হতে পারে: তোমার core সম্ভবত 3.2.0 বা আরো পুরোনো। সেখানে প্রথম দুই pin সবসময় এক timer-এ। Boards Manager-এ নতুন version নাও, বা LED-র লাইনে লেখো ledcAttachChannel(4, 20000, 10, 2): তখন সে পরের timer পায়।",
          "ঠিক। Library-টা 9 আর 10-এর timer নিজের জন্য নিয়ে নিয়েছে, আর pin 10-এ PWM শেষ। Uno-তে servo থাকলে motor দাও 3, 5, 6 বা 11-তে।",
          "এই লাইনগুলো আসে ESP32 থেকে। তুমি বেছেছ Uno: সেখানে 10 second পরে meter দেখো।",
          "এটা Uno-র জন্য। তুমি বেছেছ ESP32: সেখানে Serial Monitor-এর লাইন 3 দেখো।",
        ],
        remember: "তার জোড়ার আগে দেখে নাও, কে কার সাথে timer ভাগ করে।",
        aside: ["পুরো program, হাতে copy করার জন্য", "<code class=\"listing\">{listing}</code>"],
      },
      {
        name: "Servo লাগাও", title: "Servo-টা লাগাও",
        lines: [
          `<a href="${SERVO}?bn#build-4">Servo tester</a>-এর মতোই: + সাধারণত মাঝের লাল তার, − সবচেয়ে গাঢ়টা, আর সবচেয়ে হালকাটা pulse নেয়। নিশ্চিত না হলে লাগাবে না: <a href="${WIRES}">+ আর − উল্টো হলে</a> সে নষ্ট। সে সয় 6 V, নতুন AA দেয় 6.4 পর্যন্ত: ব্যবহার করা চারটা নাও, বা NiMH।`,
        ],
        warning: "Battery-র + যাবে শুধু servo-তে। ওর হাত জোর করে ঘোরাবে না।",
        ticks: ["USB cable খোলো। Meter, filter, pin-এর তার সরাও।", "330 Ω: B17, B12। Pin 18 (Uno: 9) থেকে A17-তে তার।", "1000 µF: লম্বা পা নিচের + rail, খাটো পা − rail।", "Servo: ওর + যাবে + rail-এ, ওর − যাবে − rail-এ, pulse-এর তার A12-তে।", "Holder, একটা battery বাইরে: + যাবে + rail-এ, − যাবে − rail-এ।"],
        remember: "servo-র current আসে তার battery থেকে, board দেয় শুধু pulse, আর দুই − একসাথে জোড়া।",
        aside: ["330 Ω আর 1000 µF কেন?", "তার ভুল হলে 330 Ω pin-এর current কম রাখে: 3.3 V ÷ 330 Ω = 0.01 A। Servo-র pulse-এ তার কিছু যায় আসে না।", "Servo চলা শুরু করলে 1000 µF volt ধরে রাখে। একটা battery বাইরে থাকে, যাতে সব দেখে নেওয়ার আগে কিছু না নড়ে। ছবিতে তারের রঙ মানে voltage, বরাবরের মতো, তোমার servo-র তারের রঙ না।"],
      },
      {
        name: "প্রথম হুকুম", title: "Servo তার হুকুম পায়",
        lines: ["[copy:Program-টা copy করো]। সে pin {pinServo}-তে দেয় 1.5 ms-এর pulse, second-এ 50 বার।"],
        ticks: ["সব তার আরেকবার দেখো, সবচেয়ে আগে servo-র + আর −। USB cable লাগাও, upload করো।", "শেষ battery-টা ঢোকাও।"],
        ask: "হাতটা কী করে?", options: ["মাঝখানে যায়", "নড়ে না", "গুনগুন করে, কাঁপে"], right: 0,
        replies: [
          "দারুণ। Board শুধু pulse দেয়, জোরটা আসে battery থেকে।",
          "সে মাঝখানেই ছিল? তাহলে পরের ধাপে নড়বে। নইলে দেখো: শেষ battery-টা ঢুকেছে? GND আর battery-র − এক rail-এ? Pulse-এর তার A12-তে? সব ঠিক, তবু নড়ে না? ESP32-র pin দেয় মাত্র 3.3 V। তোমার servo তাকে 1 বলে মানে, এটা আমরা ধরে নিয়েছি। 555-এর tester-এ চললে তোমার servo-র আরো volt লাগে: Uno বা অন্য servo দিয়ে দেখো।",
          "একটা battery খুলে নাও। + আর − কি ঠিক জায়গায়? Battery কি দুর্বল? GND কি − rail-এ? তারপর আবার চেষ্টা করো।",
        ],
        remember: "timer pulse পাঠাতেই থাকে, program কিছু না করলেও।",
        aside: ["পুরো program, হাতে copy করার জন্য", "<code class=\"listing\">{listing}</code>"],
      },
      {
        name: "30 ডিগ্রি", title: "30°-র সংখ্যা কত?",
        lines: ["Pulse 1 থেকে 2 ms হলে servo ঘোরে প্রায় 90°, আর 1.5 ms মানে মাঝখান। লম্বা pulse দিয়ে তাকে সেখান থেকে 30° ঘোরাও।", "{scale} [copy:Program-টা copy করো], পরে ওতে তোমার সংখ্যা।"],
        ticks: ["হাতের নিচে কাগজ: হাত এখন যেখানে, সেখানে একটা রেখা, আর দুই পাশে 30° দূরে একটা করে (সমকোণ তিন ভাঁজ করলে 30°)।", "তোমার সংখ্যাটা লিখে upload করো, আর দেখো।"],
        ask: "সংখ্যাটা", unit: "= 30°",
        replies: {
          right: "ঠিক। 30 ÷ 90 = 0.333 ms বেশি, মানে 1.833 ms। ESP32-তে 1.833 ÷ 20 × 16,384 = 1502, Uno-তে 1833 µs। তোমারটা কয়েক degree কম-বেশি ঘুরতে পারে: servo সব এক না। PWM-এর একটা লাইনের পেছনে যা আছে, সব এখন তোমার জানা: তিনটা সংখ্যা, একটা তুলনা, আর একটা timer, যেটা হয়তো আরেকটা pin-ও চালায়।", middle: "না, সেটা মাঝখান, 1.5 ms।", back: "সেটা 30° উল্টো দিকে: 1.5 − 0.333 ms। এখানে pulse লম্বা হবে।", milli: "এটা ms। এবার সেটাকে তোমার board-এর সংখ্যায় আনো।", wrong: "না। আগে কত ms: 1.5 + 30 ÷ 90। তারপর ESP32-তে ÷ 20 × 16,384, Uno-তে × 1000।", empty: "একটা সংখ্যা লেখো।",
        },
        remember: "আগে কত ms, তারপর তোমার board যে সংখ্যা চায়।",
        aside: ["পুরো program, হাতে copy করার জন্য", "<code class=\"listing\">{listing}</code>"],
        sources: [
          "Program-গুলো 29 December 2026-এ Wokwi-তে চালানো: core 4.0.0-সহ ওর ESP32 আর ESP32-S3-তে, আর ওর Uno-তে। আসল board-এ না। 3.2.0 পর্যন্ত core কী করে, সেটা শুধু code-এ পড়া। Volt আর angle হিসাব করা। আসল board, meter বা servo দিয়ে এখনো কেউ এটা বানায়নি।",
          `ধরে নেওয়া: তোমার servo 3.3 V-কে 1 ধরে। Pololu যেসব receiver মেপেছে, তার একটা দিত 3.0 V-এর pulse: <a href="${WIRES}">Pololu</a>। 1 থেকে 2 ms-এ প্রায় 90°: <a href="${PULSES}">Pololu</a>। 12 bit আর 16টা servo-র chip: <a href="${CHIP}">Robotics Wiki</a>-র PCA9685।`,
        ],
      },
    ],
  },
  en: {
    title: "From timer to PWM",
    names: {
      flash: "Flash", clock: "Clock", processor: "Processor", ram: "RAM", machines: ["pins", "timer", "UART", "ADC"],
      program: "Program", pin: "Pin {n}", waits: "delay(5000)", pinWord: "pin", counter: "counter", compareWord: "compare value", compareIs: "compare value {n}", asks: "{a} < {b} ?", yes: "yes: 1", no: "no: 0",
      oneRound: "one round: {n} beats", milli: "time, ms", bits: "{n} bits", beatsIn: "{n} beats in one round", oneRoundLasts: "one round: {t}",
      whys: {
        motor: "20 kHz, so that nobody hears it. 11 bits, because no more fit. 512 of 2048 is a quarter.",
        lamp: "1000 Hz, far quicker than the eye. Here 12 bits fit easily: 41 of 4096 is 1 %. In soft light the eye sees even small steps, so fine ones are good.",
        servo: "A servo looks for a pulse about every 20 ms, that is 50 Hz. That is so slow that 16 bits fit: 65,536 steps. 1.5 ÷ 20 of them are 4915: 1.5 ms, the servo's middle.",
      },
      wholeRound: "one round: 20 ms", ordered: "The order at the pin", gets: "What the motor gets", allOn: "all on", never: "never all on", micro: "time, µs", fully: "all on", neverFully: "below 0: never all on",
      timer: "timer", servoPin: "The servo's pin", motorPin: "The motor's pin", secondBox: "second box", writes: "the program writes {n}", beatsOn: "on for {n} beats",
      prescaler: "prescaler", dutyIs: "duty {n} %", roundOfSteps: "one round, 20 ms: {n} steps", servoFine: "the servo goes to its middle", motorStill: "the motor does not turn",
      monitorHead: ["servo, Hz", "LED, Hz"], scaleEsp: "On your ESP32 20 ms are 16,384 steps, 14 bits, for an S3 has no more.", scaleUno: "The library of your Uno wants the pulse in µs.",
      sharedEsp: "The program writes three lines, each with the Hz of pin 18, for a servo, then of pin 4, where the LED was. Line 1: both have asked for 50 Hz. Line 2: then only pin 4 was told 20,000. Line 3: each has asked for its own from the start.",
      sharedUno: "Pins 9 and 10 of an Uno have one timer. Pin 10 gets a duty of a quarter, so the meter shows about 1.25 V. After 10 seconds the program starts the library for servos at pin 9. What does the meter show then?",
    },
    kit: { board: ["Your board", "with its USB cable"], bread: ["Breadboard", "joins it all"], meter: ["Multimeter", "for volts"], servo: ["Small servo", "SG90 or MG90S"], led: ["LED", "red"], ohms: ["330 Ω", "LED, later servo"], filter: ["10 kΩ", "for the filter"], tank: ["0.1 µF", "104 is on it"], battery: ["Four AA", "for the servo"], can: ["1000 µF", "beside it"], wires: ["6 wires", "of any colour"], card: ["Paper", "for the angle"] },
    learn: [
      {
        name: "Who switches", title: "Who works the pin while the program sleeps?",
        lines: [
          `<code>analogWrite(4, 64)</code> gives pin 4 a <a href="${PWM}?en#learn-3">duty</a> of a quarter: on, off, on, off, on an ESP32 1000 times a second. The next line is <code>delay(5000)</code>: for 5 seconds the program does nothing.`,
          "But each “on” and each “off” has to be done by somebody.",
          "After this lesson you give a motor its silent 20 kHz and a servo its angle, and you know when one spoils the work of the other.",
        ],
        ask: "What does the LED do in these 5 seconds?", options: ["It goes dark", "It shines fully", "It stays soft"], right: 2,
        replies: [
          "No, it stays soft. The program only gave the order, once. A timer took it, a small machine beside the processor, and it goes on switching the pin. The picture shows few pulses, in truth it is 5000 in this time.",
          "No, it stays as soft as before. The program only gave the order, once. A timer took it, a small machine beside the processor, and it goes on switching the pin. The picture shows few pulses, in truth it is 5000 in this time.",
          "Right. The program only gave the order, once. A timer took it, a small machine beside the processor, and it goes on switching the pin. The picture shows few pulses, in truth it is 5000 in this time.",
        ],
        remember: "the program says it once, and from then on a timer works the pin.",
        aside: ["Can a timer call the program, too?", `Yes, every 10 ms for example. That is for the lesson “<a href="../interrupt/">Interrupt</a>”. Here it only works a pin.`],
      },
      {
        name: "Count and compare", title: "What is inside a timer?",
        lines: [
          "Two things: a <b>counter</b>, and a number to compare it with. The counter goes up by one in each beat: 0, 1, 2 … Its highest number is called <b>top</b>. From there it begins again at 0. Here the top is 7.",
          "The dashed line is the <b>compare value</b>. In each beat the timer asks one question: is the counter below it? If yes, the pin is 1. If not, 0.",
          "[run:Let it run], or go [beat:beat by beat]. Then move the line:",
        ],
        sliders: { compare: "Compare value" },
        remember: "a counter and one comparison make PWM.",
        aside: ["In code?", `<code>pin = counter &lt; compare;</code> It is the line from the <a href="${PWM}?en#learn-3">lesson on PWM</a>: what was <code>time % period</code> there is the counter here. But no program runs it. The chip has a machine of its own for this, which compares by itself in each beat.`],
      },
      {
        name: "Nine makes ten", title: "How long is one round?",
        lines: ["Now the top is 9. The counter goes from 0 to 9, and then to 0 again. Watch it, and count along."],
        ask: "How many beats does one round have?", options: ["9", "10", "11"], right: 1,
        sum: [["{compareTen} ÷ {tenth} = {dutyTen} %", "duty"]],
        sliders: { compareTen: "Compare value" },
        replies: [
          "No, 10. The 0 is a beat too: 0, 1, 2, 3, 4, 5, 6, 7, 8, 9. So one round has top + 1 beats. With a compare value of 0 the pin never comes on, and with 10 it never goes off. Move it and see.",
          "Right. The 0 is a beat too: 0, 1, 2, 3, 4, 5, 6, 7, 8, 9. So one round has top + 1 beats. With a compare value of 0 the pin never comes on, and with 10 it never goes off. Move it and see.",
          "No, 10. Only the 0 comes on top: 0, 1, 2, 3, 4, 5, 6, 7, 8, 9. So one round has top + 1 beats. With a compare value of 0 the pin never comes on, and with 10 it never goes off. Move it and see.",
        ],
        remember: "one round has top + 1 beats, so duty = compare value ÷ (top + 1).",
      },
      {
        name: "Three numbers", title: "Three numbers settle everything",
        lines: [
          "The timer of an ESP32 gets 80 million beats a second, 80 MHz, mostly too many. So a <b>prescaler</b> stands before the counter. If it is 80, only one of 80 beats gets through.",
          "Change them one by one, and watch the line and the pin.",
        ],
        sum: [["80 MHz ÷ {prescaler} = {ticks}", "beats a second"], ["{ticks} ÷ {beats} = {hertz} Hz", "frequency"], ["{dutySum}", "duty"]],
        sliders: { prescaler: "Prescaler", top: "Top", compareMany: "Compare value" },
        remember: "frequency = clock ÷ (prescaler × (top + 1)). Twice the prescaler, half the frequency.",
        aside: ["And the 255 of analogWrite?", "That is a top, too: 256 beats in one round, and 128 is just half. In the lesson on PWM we divided by 255. The difference is less than half a percent, and no motor feels it. But whoever works out a frequency has to add the 1."],
      },
      {
        name: "Fast or fine", title: "Can it be both, fast and fine?",
        lines: [
          "For a silent motor the counter makes 20,000 rounds a second. Even with a prescaler of 1, a round then has only 80 MHz ÷ 20 kHz = 4000 beats.",
          "An ESP32 does not take every top. One tells it <b>bits</b>: 8 bits are 256 beats, or steps, and each bit more doubles them.",
        ],
        ask: "How many bits fit at 20 kHz, at the most?", options: ["11 bits", "12 bits", "16 bits"], right: 0,
        sum: [["80 MHz ÷ {khz} kHz = {beatsIn}", "beats in one round"], ["{most} bits = {mostSteps} steps", "the most that fit"]],
        sliders: { khz: "Frequency" },
        replies: [
          "Right. 11 bits are 2048 steps, and they fit into 4000 beats. 12 bits want 4096, so 96 are missing. (The ESP32 finds a prescaler of about 2, so a round of 2048 beats lasts as long as it should.) Now change the frequency.",
          "No, 11. 12 bits want 4096 steps, but there are only 4000 beats: 96 are missing, and then no PWM comes at all. 11 bits are 2048, and they fit. (The ESP32 finds a prescaler of about 2, so a round of 2048 beats lasts as long as it should.) Now change the frequency.",
          "No, 11. 16 bits want 65,536 steps, but there are only 4000 beats. 12 bits want 4096, too many as well. 11 bits are 2048, and they fit. (The ESP32 finds a prescaler of about 2, so a round of 2048 beats lasts as long as it should.) Now change the frequency.",
        ],
        remember: "the faster the PWM, the coarser its steps.",
        aside: ["And the beats that are left over?", "They are not lost. The prescaler of an ESP32 need not be a whole number: it makes each beat of the counter a little longer, until one round takes just as long as you asked for.", "In an Arduino program the timer of an ESP32-S3 gets only 40 MHz, half as many beats. So it has one bit less at each frequency."],
      },
      {
        name: "Two lines of code", title: "How does one say it in a program?",
        lines: [
          "On an ESP32 two lines are enough. <code>ledcAttach</code> settles pin, frequency and bits, and finds the prescaler by itself. <code>ledcWrite</code> writes the compare value. (LEDC is the name of these timers: made for LEDs, but they work motors too.)",
          "Choose one: [motor:a motor], [lamp:an LED], [servo:a servo].",
          "{why}",
        ],
        remember: "first the frequency that the thing needs, then as many bits as fit.",
        aside: ["On an Uno? Or in an older program?", "The <code>analogWrite</code> of an Uno knows only 8 bits. Its counter gets 16 MHz ÷ 64 = 250,000 beats a second. At pins 5 and 6 it only counts up, 256 beats: 977 Hz. At pins 3, 9, 10 and 11 it goes up and down again, 510 beats: 490 Hz. (At 5 and 6 each pulse is one beat longer than the number says.)", "The “core” of an ESP32 is its software in the Arduino IDE. Before version 3 one wrote <code>ledcSetup(0, 20000, 11);</code> <code>ledcAttachPin(25, 0);</code> <code>ledcWrite(0, 512);</code>, and that 0 is a channel, not a pin. The first two are gone in newer versions."],
      },
      {
        name: "One twentieth", title: "How finely does a servo turn?",
        lines: [
          `Of the 20 ms a <a href="${SERVO}?en#learn-7">servo</a> uses only the piece from 1 to 2 ms: one twentieth of a round. All other steps are lost to it. And this 1 ms is all of its 90° or so.`,
          "Dashed: where the arm should be. Black mark: the step it gets. Add bits:",
        ],
        sum: [["{all} ÷ 20 = {steps}", "steps in 1 ms"], ["90° ÷ {steps} = {jump}°", "for each step"], ["1.5 × {steps} ≈ {middle}", "the number for 1.5 ms"]],
        sliders: { bits: "Timer" },
        remember: "a servo lives on a twentieth of the steps. So give it many bits, 14 or 16.",
      },
      {
        name: "The driver cannot", title: "And if it is too fast?",
        lines: [
          "The timer does 100 kHz with ease, but the driver, the chip before the motor, needs time. A common old one, the L298, is all on 2.7 µs after “on”, and starts to go off 1.5 µs after “off”.",
          "2.7 µs late at the start, 1.5 at the end: 1.2 µs are missing. The duty is 10 %. Go up to 100 kHz:",
        ],
        sum: [["10 % × {round} µs = {order} µs", "the order"], ["{full}", "{fullWord}"]],
        sliders: { fast: "Frequency" },
        after: [`While it changes it is half on, and <a href="${PWM}?en#learn-11">hot</a>. Its maker gives 40 kHz as the most.`],
        remember: "below 20 kHz a motor hums, and how far up you can go, the driver decides.",
        aside: ["And too slow? And a newer driver?", "Too slow you know: at some 100 Hz a motor hums, at 2 Hz the robot jerks. From about 20 kHz on nobody hears it, and an L298 still does that. So 20 kHz suits both.", "The volts of a DRV8833 go up in 0.18 µs and down in 0.16 µs, so each time it is half on for far less long. These are typical values, at 5 V."],
      },
      {
        name: "One timer, two pins", title: "Why does the servo suddenly go mad?",
        lines: [
          "One timer can work several pins: each has its own compare value, but all have the same counter. Timers are few: an ESP32 has eight, an Uno three.",
          "Here servo and motor are on one timer, both at 50 Hz. The motor growls, so somebody sets its pin to 20 kHz.",
          "Once answered, see [own:a timer for each]. So let each <code>ledcAttach</code> ask for its own frequency from the start.",
        ],
        ask: "What comes out of the servo's pin now?", options: ["50 Hz, as before", "20 kHz, too", "Nothing"], right: 1,
        replies: [
          "No, 20 kHz, too. There is only one counter, and one of its rounds now lasts only 50 µs. So the servo gets no pulse of 1 to 2 ms any more, and nobody can say where its arm goes.",
          "Right. There is only one counter, and one of its rounds now lasts only 50 µs. So the servo gets no pulse of 1 to 2 ms any more, and nobody can say where its arm goes.",
          "No, 20 kHz, too. There is only one counter, and one of its rounds now lasts only 50 µs. So the servo gets no pulse of 1 to 2 ms any more, and nobody can say where its arm goes.",
        ],
        remember: "one timer, one frequency. Who needs another frequency needs another timer.",
        aside: ["How do I know which pins are on one timer?", "On an ESP32 that depends on the version of the core. We read its code on 29 December 2026. In 3.2.1, 3.3.0, 3.3.5 and 4.0.0 two pins get one timer only if they ask for the same frequency and the same bits. So let each ask for its own from the start. Up to 3.2.0 the first and the second pin were always on one timer, whatever they asked for. How many Hz a pin really has, <code>ledcReadFreq(18)</code> tells. You will try it in Build.", "On an Uno the pairs are fixed: 5 and 6, 9 and 10, 3 and 11. And the library for servos takes the timer of 9 and 10. Then <code>analogWrite</code> makes no PWM there any more."],
      },
      {
        name: "In mid-round", title: "A new number in mid-round?",
        lines: [
          "A program that holds a speed writes a new compare value many times a second, wherever the counter is.",
          "Many timers, those of ESP32 and Uno too, do it so: at 0 the pin goes on, and where the counter meets the compare value, here 6, off. That is the same, until the program writes a 3 while the counter is at 4.",
          "Look at both, or go [beat:beat by beat]: [direct:straight in], [second:through a second box].",
          "Straight in, the counter is past the 3 and misses it: on for 10 beats, and the motor jolts. In the second box, the <b>shadow register</b>, the 3 waits for the next 0. Both boards have it.",
        ],
        remember: "a good timer takes a new number only when a new round begins.",
        aside: ["What else can such timers do?", "<b>Centre aligned:</b> the counter goes up and down again, so the middle of each pulse stays in the same place. For motors the maker of the Uno's chip prefers this.", `<b>Dead time:</b> the two switches on one side of an <a href="${BRIDGE}?en">H-bridge</a> must never be on together. So at each change both are off for a moment. A DRV8833 waits 0.45 µs by itself.`, "<b>Where does the number go?</b> Into a register, as always. On an Uno <code>analogWrite(3, 64)</code> puts the 64 into the box at the address 0xB4."],
        sources: [
          `The timers of an ESP32, 80 MHz, 8 + 8 channels and 4 + 4 timers, and how many bits at which frequency: <a href="${TRM}">Espressif, Technical Reference Manual 5.9</a>, chapter 28. A new duty begins in the next round: <a href="${LEDC}">Espressif, LEDC</a>. The name shadow register is from chapter 29 of that manual.`,
          `The two lines for an ESP32 in Arduino, and who gets which timer: <a href="${CORE}">the code of core 4.0.0</a>. What version 3 changed: <a href="${MOVED}">Espressif</a>.`,
          `The Uno: 490 and 980 Hz from <a href="${WRITE}">Arduino</a>; 977 and 490 are computed. A counter that is past the compare value misses it, the second box, centre aligned and 0xB4: <a href="${AVR}">data sheet of the ATmega328P</a>. The library for servos takes the PWM of pins 9 and 10: <a href="${LIBRARY}">Arduino</a>.`,
          `The L298: <a href="${L298}">STMicroelectronics</a>, typical values at 2 A. The DRV8833: <a href="${DRV}">Texas Instruments</a>. 20 kHz or more for a motor: <a href="${DRIVERS}">Robotics Wiki</a>. About 90° for 1 ms of a servo: <a href="${PULSES}">Pololu</a>.`,
          "Assumed: how fast the slow counter in the pictures goes, and how a servo's arm moves when it has lost its order. All other Hz, bits, steps, degrees and µs are computed.",
        ],
      },
    ],
    practice: [
      {
        name: "From three numbers", title: "How many Hz does this timer give?",
        lines: ["The timer gets 16 MHz, as in an Uno. Prescaler 8, top 199, compare value 50."],
        ask: "Frequency", unit: "kHz",
        replies: {
          right: "Right: 16 MHz ÷ 8 = 2 million, and 2 million ÷ 200 = 10,000 Hz. The duty is 50 ÷ 200 = 25 %.", top: "Nearly! But top 199 means 200 beats in one round, for the 0 is one too.", hertz: "The number is right, but in Hz. Here it should be kHz: divide by 1000.", whole: "No, the prescaler is missing. First divide 16 MHz by 8.", duty: "No, that is the duty in percent. For the frequency one does not need the compare value.", wrong: "No. First clock ÷ prescaler, then ÷ (top + 1).", empty: "Write a number.",
        },
      },
      {
        name: "How many bits", title: "How many bits fit here?",
        lines: ["In an Arduino program the timer of an ESP32-S3 gets 40 MHz. A motor driver is to run at 25 kHz, and you want it as fine as it can be."],
        ask: "At the most", unit: "bits",
        replies: {
          right: "Right: 40 MHz ÷ 25 kHz = 1600 beats. 10 bits are 1024 steps, and they fit. 11 bits want 2048.", over: "No. 11 bits want 2048 steps, but one round has only 1600 beats.", under: "No. That fits, but it can be finer. One round has 1600 beats.", beats: "No, that is the beats in one round. How many bits fit into them? 2 × 2 × 2 …", steps: "No, that is the number of steps. How many bits make 1024?", wrong: "No. First 40 MHz ÷ 25 kHz, then see how often 2 × 2 × 2 … fits into that.", empty: "Write a number.",
        },
      },
      {
        name: "A number for a pulse", title: "Which number makes this pulse?",
        lines: ["A small chip works 16 servos. It has 12 bits: 4096 steps in one round of 20 ms. A servo is to get a pulse of 1.25 ms."],
        ask: "The number", unit: "steps",
        replies: {
          right: "Right: 1.25 ÷ 20 = 0.0625, and 0.0625 × 4096 = 256.", whole: "No, that is more than the whole round. Which part of 20 ms is 1.25 ms?", share: "That is the part. Now times 4096.", one: "No, that is for 1 ms. Here it is 1.25 ms.", middle: "No, that is for 1.5 ms, the middle. Here it is 1.25 ms.", wrong: "No. Which part of 20 ms is the pulse? Then times 4096.", empty: "Write a number.",
        },
      },
      {
        name: "Find the fault", title: "Which line is wrong?",
        lines: ["An ESP32. The servo goes to its middle, but the motor does not turn at all. All wires are right."],
        ask: "Where is the fault?", options: ["Line 1", "Line 2", "Line 3", "Line 4"], right: 1,
        replies: [
          "No. At 50 Hz 14 bits fit easily, and the servo does work. Compare how many beats one round needs with how many there are: where does it not fit?",
          "Right. 12 bits want 4096 beats, but at 20 kHz there are only 4000. So ledcAttach refuses, pin 25 gets no timer, and line 4 can do nothing. With 11 bits and 512 it runs.",
          "No. 1229 of 16,384 is 1.5 ms, and the servo does go to its middle. Compare how many beats one round needs with how many there are: where does it not fit?",
          "No, 1024 of 4096 is a quarter, and with that the motor would turn. But did the pin get a timer in the line before?",
        ],
      },
    ],
    build: [
      {
        name: "What you need", title: "A timer on your table",
        lines: [
          "[esp:ESP32], [s3:ESP32-S3] or [uno:Arduino Uno]? Pins, numbers and programs of this part follow your choice.",
          `Board, breadboard and filter are those of the <a href="${MICRO}?en#build-0">lesson before</a>, which also says how a program gets in. Servo, battery and 1000 µF come from the <a href="${SERVO}?en#build-0">servo tester</a>.`,
          "For an ESP32 you need version 3 or 4 of “esp32” in the Boards Manager.",
        ],
        warning: "Pull the USB cable out before you move a wire. The servo has a battery of its own, and its + never goes to the board: 6 V may kill a pin.",
        aside: ["Without a board: Wokwi", `<a href="${WOKWI}">Wokwi</a> is a simulator in the browser. Open a new project, without an account: <a href="${WOKWI}projects/new/esp32">ESP32</a>, <a href="${WOKWI}projects/new/esp32-s3">ESP32-S3</a> or <a href="${WOKWI}projects/new/arduino-uno">Uno</a>. [plan:Copy the circuit], and paste it under diagram.json: LED and servo are in it.`, "Programs go under sketch.ino. For the servo of an Uno add Servo in the Library Manager. The step that measures volts needs a real board."],
      },
      {
        name: "The program sleeps", title: "The program sleeps, the LED shines",
        lines: ["[copy:Copy the program]. Pin {pinLamp} gets a duty of {soft} ÷ {whole}, about 5 %, then it only waits. Clear the breadboard first."],
        warning: "Never without the 330 Ω, or LED and pin may break.",
        ticks: ["USB cable out. A wire from pin 4 (Uno: 3) to A17. 330 Ω (orange, orange, brown): B17, B12.", "LED: long leg D12, short leg D7.", "Wires: A7 to the − rail, and the − rail to GND on your board.", "USB cable in, upload, look at the LED.", "Write 1024 (Uno: 255) as the number, upload, and compare."],
        ask: "How was the LED at 5 %?", options: ["Soft and steady", "Dark now and then", "Dark"], right: 0,
        replies: ["Right, and that while the program sleeps. It is on for 5 % of the time, yet to the eye it looks brighter than 5 %.", "It should not go dark: it goes on and off at least 490 times a second. See whether a wire is loose.", "Make the room a little darker, for the light is soft. Still nothing? See whether the LED's long leg is in D12, the wire at the right pin, and the − rail at GND."],
        aside: ["The whole program, and why pin 3 on an Uno?", "<code class=\"listing\">{listing}</code>", "Pin 4 of an Uno is joined to no timer, so there is no PWM. Its pins for PWM are 3, 5, 6, 9, 10 and 11. An ESP32 has its switchboard, so there nearly every output pin can do it."],
      },
      {
        name: "A number for 1 V", title: "Which number makes 1 V?",
        lines: [
          `The <a href="${FILTER}?en">filter</a> makes one calm voltage, the mean. First measure your pin always on, with {whole}, and set the slider to it. Which part of that is 1 V? The number is the same part of {whole}.`,
          "[copy:Copy the program]: first {whole}, later your number.",
        ],
        sliders: { steady: "Always on" },
        ticks: ["USB cable out. Take out LED, 330 Ω, wire at A7.", "10 kΩ (brown, black, orange): C17, C22. 0.1 µF (104): B22 and the − rail.", "USB in, upload. Meter on V: black COM, red VΩmA.", "Red probe on C22's leg, black in the − rail. Set the slider."],
        ask: "The number", unit: "= 1.00 V",
        replies: {
          right: "Right: 1 V ÷ your volts × the full number. Now write it into the program, upload, and look at the meter. 0.95 to 1.05 V is very good.", full: "No, with that the pin is always on, and the meter shows all of your volts.", share: "That is the part. Now times the full number.", turned: "It is turned round: 1 V is a small part of your volts, so you have to divide.", wrong: "No. First 1 V ÷ your volts, then times the full number.", empty: "Write a number.",
        },
        aside: ["The whole program, and how much is one step?", "<code class=\"listing\">{listing}</code>", "On an ESP32 one step is 3.3 V ÷ 1024 = 0.003 V, on an Uno 5 V ÷ 255 = 0.02 V. It is 10 bits here, because on an ESP32-S3 no more fit at 20 kHz."],
      },
      {
        name: "Who shares", title: "Two pins, one timer",
        lines: ["{boardNote}", "[copy:Copy the program]. First write down what will come. No servo yet."],
        ticks: ["Uno only: move the wire from pin 3 to pin 10. Leave the meter as it is.", "Upload. ESP32: open the Serial Monitor, 115200. Uno: watch the meter for 15 seconds."],
        ask: "Line 3, or the Uno's meter at the end?", options: ["50 and 20000", "20000 and 20000", "Uno: 0 V"], right: 0,
        replies: [
          "Right, each has a timer of its own. Your core gives another timer to a pin that asks for another frequency. But in line 2 both have 20000: at first both had asked for 50 Hz, so they were on one timer. Let each ask for its own from the start.",
          "That is possible too: your core is probably 3.2.0 or older. There the first two pins are always on one timer. Take a newer version in the Boards Manager, or write ledcAttachChannel(4, 20000, 10, 2) in the LED's line: then it gets the next timer.",
          "Right. The library has taken the timer of 9 and 10 for itself, and there is no PWM at pin 10 any more. On an Uno with a servo put motors on 3, 5, 6 or 11.",
          "Those lines come from an ESP32. You have chosen the Uno: there look at the meter, after 10 seconds.",
          "That is for an Uno. You have chosen an ESP32: there look at line 3 in the Serial Monitor.",
        ],
        remember: "before you join wires, look who shares a timer with whom.",
        aside: ["The whole program, to copy by hand", "<code class=\"listing\">{listing}</code>"],
      },
      {
        name: "Join the servo", title: "Join the servo",
        lines: [
          `As in the <a href="${SERVO}?en#build-4">servo tester</a>: mostly + is red, in the middle, − the darkest, the pulses the lightest. Not sure? Do not join it: <a href="${WIRES}">+ and − turned round</a> kill it. It bears 6 V, new AA give up to 6.4: take used ones, or NiMH.`,
        ],
        warning: "The battery's + goes to the servo only. Never force its arm.",
        ticks: ["USB cable out. Meter, filter, pin's wire away.", "330 Ω: B17, B12. A wire from pin 18 (Uno: 9) to A17.", "1000 µF: long leg lower + rail, short leg − rail.", "Servo: + to the + rail, − to the − rail, pulses to A12.", "Holder, one battery out: + to the + rail, − to the − rail."],
        remember: "the battery gives the servo its current, the board only the pulse, and both − are joined.",
        aside: ["Why the 330 Ω and the 1000 µF?", "If a wire is wrong, the 330 Ω keep the pin's current small: 3.3 V ÷ 330 Ω = 0.01 A. To the servo's pulse they make no difference.", "The 1000 µF hold up the volts when the servo starts. One battery stays out so that nothing moves before you have looked at it all. In the picture a wire's colour is its voltage, as always, and not that of your servo."],
      },
      {
        name: "Its first order", title: "The servo gets its order",
        lines: ["[copy:Copy the program]. It gives pin {pinServo} pulses of 1.5 ms, 50 times a second."],
        ticks: ["Look at all wires once more, above all at + and − of the servo. USB cable in, upload.", "Put in the last battery."],
        ask: "What does the arm do?", options: ["Goes to its middle", "Does not move", "Hums and trembles"], right: 0,
        replies: [
          "Very good. The board only gives the pulse, the strength comes from the battery.",
          "Was it in its middle already? Then it moves in the next step. Else look: is the last battery in? Are GND and the battery's − in one rail? Is the wire for the pulses in A12? All right, and still nothing? The pin of an ESP32 gives only 3.3 V, and that your servo takes this for a 1 is assumed. If it works on the 555 tester, it wants more volts: try it with an Uno, or take another servo.",
          "Take a battery out. Are + and − in the right places? Are the batteries weak? Is GND in the − rail? Then try once more.",
        ],
        remember: "the timer sends the pulses for ever, even while the program does nothing.",
        aside: ["The whole program, to copy by hand", "<code class=\"listing\">{listing}</code>"],
      },
      {
        name: "30 degrees", title: "Which number makes 30°?",
        lines: ["From 1 to 2 ms the servo turns by about 90°, and 1.5 ms is its middle. Turn it 30° from there, with a longer pulse.", "{scale} [copy:Copy the program], later with your number."],
        ticks: ["Paper under the arm: a line where it is, and one 30° to each side (a right angle folded in three).", "Write your number in, upload, and look."],
        ask: "Number", unit: "= 30°",
        replies: {
          right: "Right. 30 ÷ 90 = 0.333 ms more, so 1.833 ms. On an ESP32 1.833 ÷ 20 × 16,384 = 1502, on an Uno 1833 µs. Yours may turn some degrees more or less: servos differ. Now you know all that is behind one line of PWM: three numbers, one comparison, and a timer that may be shared.", middle: "No, that is the middle, 1.5 ms.", back: "That is 30° the other way: 1.5 − 0.333 ms. Here the pulse gets longer.", milli: "Those are ms. Now make the number of your board from it.", wrong: "No. First the ms: 1.5 + 30 ÷ 90. Then on an ESP32 ÷ 20 × 16,384, on an Uno × 1000.", empty: "Write a number.",
        },
        remember: "first how many ms, then the number that your board wants.",
        aside: ["The whole program, to copy by hand", "<code class=\"listing\">{listing}</code>"],
        sources: [
          "The programs ran in Wokwi on 29 December 2026, on its ESP32 and ESP32-S3 with core 4.0.0 and on its Uno, and not on a real board. What cores up to 3.2.0 do we only read in their code. Volts and angles are computed. Nobody has built this with a real board, meter or servo yet.",
          `Assumed: that your servo takes 3.3 V for a 1. Of the receivers that Pololu measured, one gave pulses of 3.0 V: <a href="${WIRES}">Pololu</a>. About 90° from 1 to 2 ms: <a href="${PULSES}">Pololu</a>. The chip with 12 bits for 16 servos: the PCA9685 in the <a href="${CHIP}">Robotics Wiki</a>.`,
        ],
      },
    ],
  },
};
