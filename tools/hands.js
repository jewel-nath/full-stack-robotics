// What a script does on a lesson's screen in the place of a learner, and the lesson's clock, which goes on only when it is told to: for pictures.js and cards.js.

export const HANDS = `(() => {
  const due = [];
  let now = 1000;
  window.requestAnimationFrame = (one) => due.push(one);
  performance.now = () => now;
  const find = (what, name) => document.querySelector(\`[data-\${what}="\${name}"]\`);
  Object.assign(window, {
    async goOn(seconds) { // the lesson's clock is moved by this alone
      for (let n = 0; n < seconds * 20; n++) {
        now += 50;
        for (const one of due.splice(0)) one(now);
        if (n % 10 === 0) await 0;
      }
    },
    press: (name) => find("do", name).click(), // a framed word
    pick: (n) => find("answer", n).click(), // an option, from 0
    tick: (n) => find("tick", n).click(), // a step of the building
    unfold: () => (document.querySelector(".fold").open = true), // the first folded question
    tap: (where) => document.querySelector(".layer.shown " + where).dispatchEvent(new MouseEvent("click", { bubbles: true })), // something in the picture, by its selector
    slide: (name, value) => Object.assign(find("set", name), { value }).dispatchEvent(new Event("input", { bubbles: true })),
    type(value) { // a number into the field
      document.querySelector(".field input").value = value;
      document.querySelector(".field button").click();
    },
  });
})()`;
export const STILL = "*, ::before, ::after { transition: none !important; animation: none !important; }"; // styles that change slowly are at their end at once
