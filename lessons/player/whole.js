// The picture over the whole window, for a phone, where it is small beside the text: two fingers make it larger, one finger or the mouse moves it.
// The picture itself grows and not a photograph of it, so every line stays sharp, and whatever can be pressed or dragged in it goes on working.

const [MOST, MOST_3D] = [5, 2]; // times as large as the window. A 3D picture is computed anew for each size, so it grows less
const STEP = 1.5; // how much one press of + does
const SLIP = 8; // px that a finger may slip and still press
const SIGNS = { nearer: "M12 5V19M5 12H19", farther: "M5 12H19", close: "M6 6L18 18M18 6L6 18" };
const icon = (d) => `<svg class="sign-of" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;

/** How large the picture may be, and where its left upper corner has to stay, so that it always fills the window. */
export function fit({ zoom, x, y }, [wide, high], most = MOST) {
  const size = Math.max(1, Math.min(most, zoom));
  return { zoom: size, x: Math.min(0, Math.max(wide - wide * size, x)), y: Math.min(0, Math.max(high - high * size, y)) };
}
/** Makes it `by` times as large, and what lies at (px, py) stays there. */
export function zoomed({ zoom, x, y }, by, [px, py], window, most = MOST) {
  const size = Math.max(1, Math.min(most, zoom * by));
  const grown = size / zoom;
  return fit({ zoom: size, x: px - (px - x) * grown, y: py - (py - y) * grown }, window, most);
}

/** The button that opens it. `picture` is the stage of the lesson, and `words` says what its buttons do. */
export function whole(picture, words) {
  const opener = Object.assign(document.createElement("button"), { type: "button", className: "larger", title: words.open, innerHTML: icon("M14 5H19V10M19 5L13.5 10.5M10 19H5V14M5 19L10.5 13.5") });
  opener.setAttribute("aria-label", words.open);
  const bar = Object.assign(document.createElement("div"), { className: "whole-bar", hidden: true });
  bar.innerHTML = Object.entries(SIGNS).map(([name, d]) => `<button type="button" data-whole="${name}" aria-label="${words[name]}" title="${words[name]}">${icon(d)}</button>`).join("");
  document.body.append(bar);

  let place = { zoom: 1, x: 0, y: 0 };
  let open = false;
  const fingers = new Map(); // that lie on the picture: where each of them is now
  let [taken, slipped, before] = [false, 0, null]; // whether the lesson itself has taken the finger, how far it went, and where the fingers were
  const size = () => [innerWidth, innerHeight];
  const most = () => (picture.querySelector(".layer.shown canvas") ? MOST_3D : MOST);
  function put(next) {
    place = next;
    for (const [name, value] of Object.entries({ "--zoom": place.zoom, "--x": `${place.x}px`, "--y": `${place.y}px` })) picture.style.setProperty(name, value);
    bar.querySelector('[data-whole="farther"]').disabled = place.zoom <= 1;
    bar.querySelector('[data-whole="nearer"]').disabled = place.zoom >= most();
  }
  function show(on) {
    if (on === open) return;
    open = on;
    document.body.classList.toggle("whole-picture", on);
    bar.hidden = !on;
    for (const one of document.querySelectorAll("header, .words")) one.inert = on;
    fingers.clear();
    put({ zoom: 1, x: 0, y: 0 });
    (on ? bar.querySelector('[data-whole="close"]') : opener).focus({ preventScroll: true });
  }
  /** Back on a phone closes the picture and not the lesson: it has a step of its own in the browser's history. */
  const close = () => (history.state?.whole ? history.back() : show(false));

  opener.addEventListener("click", () => {
    history.pushState({ whole: true }, "");
    show(true);
  });
  addEventListener("popstate", () => show(Boolean(history.state?.whole)));
  addEventListener("resize", () => open && put(fit(place, size(), most())));
  addEventListener("keydown", (event) => open && event.key === "Escape" && close());
  bar.addEventListener("click", ({ target }) => {
    const name = target.closest("button")?.dataset.whole;
    if (name === "close") close();
    else if (name) put(zoomed(place, name === "nearer" ? STEP : 1 / STEP, size().map((one) => one / 2), size(), most()));
  });

  // ---- the fingers ----

  /** The middle of all fingers, and how far two of them are apart. */
  const spread = () => {
    const [a, b = a] = [...fingers.values()];
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, apart: Math.hypot(a.x - b.x, a.y - b.y) };
  };
  const own = (target) => Boolean(target.closest?.(".pull-grip, canvas")) || getComputedStyle(picture.querySelector(".layer.shown") ?? picture).touchAction === "pinch-zoom"; // there one finger belongs to the lesson: it drags or turns something
  picture.addEventListener("pointerdown", (event) => {
    if (!open || event.target.closest(".rest")) return;
    if (!fingers.size) [taken, slipped] = [own(event.target), 0];
    fingers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    before = spread();
  });
  picture.addEventListener("touchmove", (event) => open && event.preventDefault(), { passive: false }); // the browser neither scrolls nor makes the page larger meanwhile
  addEventListener("pointermove", (event) => {
    if (!open || !fingers.has(event.pointerId)) return;
    fingers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (taken && fingers.size < 2) return;
    const now = spread();
    slipped += Math.hypot(now.x - before.x, now.y - before.y) + Math.abs(now.apart - before.apart);
    const moved = { ...place, x: place.x + now.x - before.x, y: place.y + now.y - before.y };
    put(zoomed(moved, before.apart && now.apart ? now.apart / before.apart : 1, [now.x, now.y], size(), most()));
    before = now;
  });
  for (const name of ["pointerup", "pointercancel"]) addEventListener(name, (event) => fingers.delete(event.pointerId) && fingers.size && (before = spread()));
  picture.addEventListener("click", (event) => {
    if (!open || slipped < SLIP || event.target.closest(".rest")) return;
    event.stopPropagation(); // whoever moved the picture did not press what lies below the finger
    event.preventDefault();
    slipped = 0;
  }, { capture: true });
  picture.addEventListener("wheel", (event) => {
    if (!open) return;
    event.preventDefault();
    put(zoomed(place, Math.exp(-event.deltaY / 400), [event.clientX, event.clientY], size(), most()));
  }, { passive: false });
  return opener;
}
