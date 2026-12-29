// Where a learner says that something is not clear, or wrong. The server at jewelnath.dev keeps the words, the address of the screen and its name,
// and nobody's own name. It takes them from the published lessons only: from a copy elsewhere the box leads to the form on GitHub.

const SERVER = "https://jewelnath.dev/api/feedback";
export const FORM = "https://github.com/jewel-nath/full-stack-robotics/issues/new?template=stuck.yml";
const THANKS = 3000; // ms that the thanks stay

/** Sends the words from the screen that is open, and tells whether they have arrived. `more` is a field that people do not see: a program fills it in. */
export async function send(words, title, more = "") {
  const page = location.pathname + location.search + location.hash;
  const body = JSON.stringify({ page, title, words, more, screen: `${innerWidth}x${innerHeight}` });
  const answer = await fetch(SERVER, { method: "POST", headers: { "content-type": "application/json" }, body }).catch(() => null);
  return Boolean(answer?.ok);
}

/** A button and the box that it opens, which stands above the row of the button. `place` gives the English name of the screen, such as "Torque, Learn 5: Which distance". */
export function tell(words, place) {
  const button = Object.assign(document.createElement("button"), { type: "button", className: "stuck", textContent: words.open });
  const box = Object.assign(document.createElement("form"), { className: "tell", hidden: true });
  box.innerHTML = `<label>${words.ask}<textarea rows="3" maxlength="1000" required></textarea></label><input name="more" tabindex="-1" autocomplete="off" aria-hidden="true">
    <p role="status"></p><div><button>${words.send}</button><button type="button">${words.close}</button></div>`;
  const [field, trap, said, go, leave] = ["textarea", "input", "p", "button", "[type=button]"].map((one) => box.querySelector(one));
  let thanks;

  const show = (open) => {
    clearTimeout(thanks);
    box.classList.remove("sent");
    said.textContent = "";
    box.hidden = !open;
    button.setAttribute("aria-expanded", open);
  };
  const close = () => {
    const inside = box.contains(document.activeElement);
    show(false);
    if (inside) button.focus();
  };
  button.addEventListener("click", () => {
    show(box.hidden);
    if (!box.hidden) field.focus();
  });
  leave.addEventListener("click", close);
  box.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!field.value.trim()) return;
    go.disabled = true;
    const arrived = await send(field.value, place(), trap.value);
    go.disabled = false;
    if (!arrived) return (said.innerHTML = words.failed.replace("<a>", `<a href="${FORM}">`));
    field.value = "";
    said.textContent = words.sent;
    box.classList.add("sent");
    thanks = setTimeout(close, THANKS);
  });
  for (const one of ["click", "input", "submit", "keydown"]) box.addEventListener(one, (event) => event.stopPropagation()); // the lesson itself works with these
  box.addEventListener("keydown", (event) => event.key === "Escape" && close());
  show(false);
  return { button, box, close };
}
