// The Build part worked out moment by moment: a 555 switches a load at the end of a long wire, and a diode lets charge into a small capacitor and not back,
// so that a meter shows the highest volts that came. This takes some time, so the page uses the results in decouple.js, and the test does the sum again.

const DT = 0.5e-9; // s of one step
const LONG = 12e-6; // s: the load comes on at 1 µs and goes off at 6 µs
const [ON, OFF] = [1e-6, 6e-6];
const STRAY = 64e-12; // F between the board's strips, its wires and the diode: assumed
const LOSS = 600; // Ω that let the ringing die away on the board: assumed
const DIODE = { amps: 2.5e-9, volts: 0.045 }; // a 1N4148, from its usual curve
const NEAR = { farads: 1e-7, ohms: 0.05, henry: 1e-8 }; // 0.1 µF with its legs
const LARGE = { farads: 1e-3, ohms: 0.15, henry: 2e-8 }; // 1000 µF
const EDGE = 100e-9 / 0.6; // s for the whole edge: Texas Instruments gives 100 ns for the middle 60 % of it, usually

/** What one pulse does while the keeper stands at `kept` volts: the charge that it gets, in A·s, and the highest and the lowest volts at the chip. */
function pulse(kept, { henry, edge = EDGE, amps = 0.084, rest = 0.01, battery = 6, ohms = 1.4, caps = [] }) {
  const all = caps.map((own) => ({ ...own, volts: battery, amps: 0 }));
  const now = { volts: battery - ohms * rest, amps: rest, charge: 0, top: 0, low: battery };
  for (let t = 0; t < LONG; t += DT) {
    const load = rest + amps * (Math.min(1, Math.max(0, (t - ON) / edge)) - Math.min(1, Math.max(0, (t - OFF) / edge)));
    now.amps += (DT * (battery - ohms * now.amps - now.volts)) / henry;
    const into = Math.min(1, DIODE.amps * (Math.exp(Math.min(20, (now.volts - kept) / DIODE.volts)) - 1));
    let left = now.amps - load - into;
    for (const one of all) {
      one.amps += (DT * (now.volts - one.volts - one.ohms * one.amps)) / one.henry;
      one.volts += (DT * one.amps) / one.farads;
      left -= one.amps;
    }
    now.volts += (DT * (left - (now.volts - battery) / LOSS)) / STRAY;
    now.charge += into * DT;
    now.top = Math.max(now.top, now.volts);
    now.low = Math.min(now.low, now.volts);
  }
  return now;
}

/** Where the meter comes to rest: there one pulse brings as much charge as the meter drinks until the next one. `own` are the henry of the wire, and what else is not as usual. */
export function kept(own, { meter = 1e7, hertz = 4800 } = {}) {
  const caps = [own.near && NEAR, own.large && LARGE].filter(Boolean);
  let [low, high] = [2, 30];
  for (let n = 0; n < 13; n++) {
    const middle = (low + high) / 2;
    if (pulse(middle, { ...own, caps }).charge > middle / meter / hertz) low = middle;
    else high = middle;
  }
  const { top, low: least } = pulse(low, { ...own, caps });
  return { shows: low, top, least };
}
