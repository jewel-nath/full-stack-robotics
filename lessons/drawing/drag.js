// Something in a picture that a hand takes wherever it wants: a finger, a mouse, or the four arrow keys. For up and down alone: pull.js

const KEYS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };

/**
 * `grip` is a shape in the picture `node` where the hand may take hold, transparent and with the class "pull-grip". `to(x, y)` is called as it moves, in the
 * units of the picture, and `by(right, down)` for each press of an arrow key, once with 1 or −1.
 *
 * The browser must not scroll with a finger that drags here, so the touch itself is kept from it (see pull.js), and the arrow keys do not turn the page.
 */
export function draggable({ node, grip, to, by }) {
  let held = null; // the finger that has taken hold
  const at = ({ clientX, clientY }) => new DOMPoint(clientX, clientY).matrixTransform(node.getScreenCTM().inverse());
  grip.setAttribute("tabindex", "0");
  grip.addEventListener("touchstart", (event) => event.preventDefault(), { passive: false });
  grip.addEventListener("pointerdown", (event) => {
    if (held !== null) return;
    held = event.pointerId;
    grip.setPointerCapture(held);
  });
  grip.addEventListener("pointermove", (event) => {
    if (event.pointerId !== held) return;
    const { x, y } = at(event);
    to(x, y);
  });
  for (const name of ["pointerup", "pointercancel"]) grip.addEventListener(name, (event) => event.pointerId === held && (held = null));
  grip.addEventListener("keydown", (event) => {
    if (!KEYS[event.key]) return;
    event.preventDefault();
    event.stopPropagation(); // else the page goes to the next screen
    by(...KEYS[event.key]);
  });
}
