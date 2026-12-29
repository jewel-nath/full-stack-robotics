// The words that every lesson shares.

// What one presses has one English name, the same in both languages. What speaks to the reader is in the reader's own language.
const NAMES = { parts: { learn: "Learn", practice: "Practice", build: "Build" }, next: "Next", before: "Back", check: "Check", shelf: "All parts" };
const BOX = { open: "Feedback", send: "Send", close: "Close" };

export const COMMON = {
  bn: {
    ...NAMES,
    place: "{course}, {count}টার মধ্যে {n} নম্বর lesson",
    begin: { practice: "এবার Practice", build: "এবার Build" },
    all: "সব lesson",
    play: "ছবি চালাও",
    pause: "ছবি থামাও",
    whole: { open: "ছবি বড় করে দেখো", close: "Lesson-এ ফিরে যাও", nearer: "আরও কাছে", farther: "একটু দূরে" },
    more: "নিচে আরও আছে",
    remember: "মনে রাখো:",
    turn: "টেনে ঘুরিয়ে দেখো",
    real: { sends: "sound পাঠায়", hears: "echo শোনে", eye: "sensor এইটুকু", antenna: "Wi-Fi antenna" }, // names at the real parts: drawing/shelf.js
    noDepth: "এই browser 3D দেখাতে পারছে না।",
    wait: "ছবি আসছে…",
    sources: "সংখ্যাগুলো কোথা থেকে",
    tell: { ...BOX, ask: "কী বুঝলে না, বা কী ঠিক করা দরকার?", sent: "পৌঁছে গেছে। ধন্যবাদ!", failed: "পাঠানো গেল না। একটু পরে আবার চেষ্টা করো, নয়তো <a>GitHub-এ লেখো</a>।" },
  },
  en: {
    ...NAMES,
    place: "{course}, lesson {n} of {count}",
    begin: { practice: "Now practise", build: "Now build it" },
    all: "All lessons",
    play: "Let the picture move",
    pause: "Hold the picture still",
    whole: { open: "See the picture larger", close: "Back to the lesson", nearer: "Nearer", farther: "Farther" },
    more: "More below",
    remember: "Remember:",
    turn: "Drag to turn it",
    real: { sends: "sends the sound", hears: "hears the echo", eye: "only this is the sensor", antenna: "Wi-Fi antenna" },
    noDepth: "This browser cannot show 3D.",
    wait: "The picture is coming…",
    sources: "Where the numbers come from",
    tell: { ...BOX, ask: "What is not clear, or needs fixing?", sent: "It has arrived. Thank you!", failed: "It did not get through. Try again in a moment, or <a>write it on GitHub</a>." },
  },
};
