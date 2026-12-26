// A hand that pulls something up and down in a picture: a finger, a mouse, or the keys ↑ and ↓.

/**
 * `grip` is a shape in the picture `node` where the hand may take hold, transparent and with the class "pull-grip". These are called:
 * begin(y) when it takes hold, to(y) as it moves, and end() when it lets go, with y in the units of the picture; and key(way) with 1 while ↑ is held, -1
 * while ↓ is, and 0 when it is let go.
 *
 * The browser must not scroll with a finger that pulls here. `touch-action` does nothing on a shape inside an SVG, so the touch itself is kept from
 * it. A finger beside the grip scrolls as always.
 */
export function pulled({ node, grip, begin, to, end, key }) {
  let held = null; // the finger that has taken hold
  const height = ({ clientX, clientY }) => new DOMPoint(clientX, clientY).matrixTransform(node.getScreenCTM().inverse()).y;
  grip.setAttribute("tabindex", "0");
  grip.addEventListener("touchstart", (event) => event.preventDefault(), { passive: false });
  grip.addEventListener("pointerdown", (event) => {
    if (held !== null) return;
    held = event.pointerId;
    grip.setPointerCapture(held);
    begin(height(event));
  });
  grip.addEventListener("pointermove", (event) => event.pointerId === held && to(height(event)));
  for (const name of ["pointerup", "pointercancel"]) grip.addEventListener(name, (event) => {
    if (event.pointerId !== held) return;
    held = null;
    end();
  });
  const ways = { ArrowUp: 1, ArrowDown: -1 };
  grip.addEventListener("keydown", (event) => {
    if (!ways[event.key]) return;
    event.preventDefault(); // else the page scrolls
    if (!event.repeat) key(ways[event.key]);
  });
  grip.addEventListener("keyup", (event) => ways[event.key] && key(0));
  grip.addEventListener("blur", () => key(0));
}
