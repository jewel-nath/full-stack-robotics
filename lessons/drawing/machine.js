// A small machine that runs the very lines that stand on the screen: a little C++ on real bytes, so that a picture of the memory cannot disagree with its program.
// It knows the whole numbers of 8, 16 and 32 bits, float, pointers, references, arrays, struct, functions, if, for, while, casts and what one does with bits.
// What C++ leaves open it marks as trouble, and makes up no value. What it does was compared with g++: machine.test.js.
//
//   const { steps } = run("int left = 120;\nint* p = &left;\n*p = 99;");
//   steps[0]   before the first line, steps[1] after it, and so on. Each one has
//     line     the line that was just done, counted from 0, or -1
//     inside   the function that works now, "" outside of all
//     cells    all numbers that have a name now: { name, label, index, type, at, size, value, of, also, gone, hurt, to }. A value that nobody knows is null
//     wrote    [address, bytes] that this line has written, or null
//     read     the addresses of the variables that this line has read, in their order
//     trouble  null, "past" (beyond the end of an array), "full" (an int too large), "shift", "null", "gone" (a variable that is no more), "unknown" (never written)
//     byte(at) one byte of the memory, or null where nobody has written

import { Reader } from "./cpp.js";

const KINDS = { // bytes, and how a DataView calls it
  bool: [1, "Uint8"], char: [1, "Uint8"], int8_t: [1, "Int8"], uint8_t: [1, "Uint8"], int16_t: [2, "Int16"], uint16_t: [2, "Uint16"], int32_t: [4, "Int32"], uint32_t: [4, "Uint32"], float: [4, "Float32"], double: [8, "Float64"],
};
const POINTER = 4; // bytes of an address on a 32-bit chip
const ROOM = 512; // bytes of the memory
const MOST = 500; // steps, so that a program without an end is noticed
const REAL = ["float", "double"];

class Stop extends Error {}
const up = (at, size) => Math.ceil(at / size) * size;
const fail = (words) => {
  throw new ReferenceError(words);
};

class Machine {
  bytes = new DataView(new ArrayBuffer(ROOM));
  written = new Uint8Array(ROOM);
  hurt = new Uint8Array(ROOM); // written by somebody who went past the end of an array
  steps = [];
  all = []; // every variable that there was: { name, type, at, of, also, gone }
  trouble = null;
  wrote = null;
  read = [];

  constructor(source, { start = 1000, int = 4 } = {}) {
    Object.assign(this, { start, next: start, int, inside: "", names: {} }, new Reader(source).program());
  }

  // ---- types and where things lie ----

  kind = (type) => (type === "int" ? KINDS[this.int === 2 ? "int16_t" : "int32_t"] : type.to ? [POINTER, "Uint32"] : KINDS[type]);

  size(type) {
    if (type.of) return type.count * this.size(type.of);
    return this.structs[type] ? this.place(type).size : this.kind(type)[0];
  }

  /** A number wants to begin at a multiple of its own size. */
  align(type) {
    if (type.of) return this.align(type.of);
    return this.structs[type] ? Math.max(...this.structs[type].map((one) => this.align(one.type))) : this.size(type);
  }

  /** The parts of a struct, one after the other, and its size. */
  place(name) {
    let size = 0;
    const parts = this.structs[name].map((one) => {
      const from = up(size, this.align(one.type));
      size = from + this.size(one.type);
      return { ...one, from };
    });
    return { parts, size: up(size, Math.max(...parts.map((one) => this.align(one.type)))) };
  }

  /** What two numbers are made to before they are added: nothing is smaller than an int, and between equals unsigned wins. */
  common(...types) {
    for (const real of ["double", "float"]) if (types.includes(real)) return real;
    const [first, second = first] = types.map((type) => (this.size(type) < this.int ? "int" : type));
    if (this.size(first) !== this.size(second)) return this.size(first) > this.size(second) ? first : second;
    return this.isUnsigned(first) ? first : second;
  }
  isUnsigned = (type) => this.kind(type)[1].startsWith("Uint");

  /** A number as this type holds it: what is too large is cut to its last bits. */
  cut(type, value) {
    if (value === null || type === "void") return value;
    const [, name] = this.kind(type);
    const box = new DataView(new ArrayBuffer(8));
    box[`set${name}`](0, value);
    return type === "bool" ? Number(value !== 0) : box[`get${name}`](0);
  }

  // ---- the memory ----

  /** The place in our own bytes, or the end of the program where there is none. */
  from(at, size) {
    if (at === 0) this.stop("null");
    if (at < this.start || at + size > this.start + ROOM) this.stop("past");
    if (this.isGone(at)) this.trouble ??= "gone";
    return at - this.start;
  }

  load({ at, type }) {
    const [size, name] = this.kind(type);
    const from = this.from(at, size);
    this.read.push(at);
    if (this.written.subarray(from, from + size).every(Boolean)) return { type, value: this.bytes[`get${name}`](from, true) };
    this.trouble ??= "unknown";
    return { type, value: null };
  }

  store({ at, type, past = false }, { type: own, value }) {
    const [size, name] = this.kind(type);
    const from = this.from(at, size);
    this.wrote = [at, size];
    this.written.fill(value === null ? 0 : 1, from, from + size);
    this.hurt.fill(past ? 1 : 0, from, from + size);
    if (value !== null) this.bytes[`set${name}`](from, this.convert(type, own, value), true);
  }

  convert = (type, own, value) => this.cut(type, REAL.includes(own) && !REAL.includes(type) && type !== "bool" ? Math.trunc(value) : value);

  isGone(at) {
    const holds = ({ at: from, type }) => at >= from && at < from + this.size(type);
    return this.all.some((one) => one.gone && holds(one)) && !this.all.some((one) => !one.gone && holds(one));
  }

  stop(trouble) {
    this.trouble = trouble;
    throw new Stop(trouble);
  }

  // ---- what something is worth ----

  /** Where something lies: { at, type }. */
  find(one) {
    if (one.kind === "name") return this.names[one.name] ?? fail(`nobody has declared "${one.name}"`);
    if (one.kind === "there") {
      const { type, value } = this.work(one.of);
      return { at: value ?? this.stop("unknown"), type: type.to };
    }
    if (one.kind === "field") {
      const { at, type } = this.find(one.of);
      const part = this.place(type).parts.find(({ name }) => name === one.name) ?? fail(`"${type}" has no "${one.name}"`);
      return { at: at + part.from, type: part.type };
    }
    if (one.kind !== "at") return fail(`"${one.kind}" has no address`);
    const index = this.work(one.index).value;
    if (!this.isArray(one.of)) {
      const { type, value } = this.work(one.of);
      return { at: value + index * this.size(type.to), type: type.to };
    }
    const { at, type } = this.find(one.of);
    const past = index < 0 || index >= type.count;
    if (past) this.trouble ??= "past";
    return { at: at + index * this.size(type.of), type: type.of, past };
  }

  isArray = (one) => ["name", "field", "at"].includes(one.kind) && Boolean(this.find(one).type.of);

  /** { type, value }. A value that nobody knows is null. */
  work(one) {
    if (one.kind === "number") return this.number(one);
    if (one.kind === "null") return { type: { to: "int" }, value: 0 };
    if (one.kind === "sum") return this.sum(one);
    if (one.kind === "call") return this.enter(one);
    if (one.kind === "address") {
      const { at, type } = this.find(one.of);
      return { type: { to: type }, value: at };
    }
    if (one.kind === "cast") {
      const { type, value } = this.work(one.of);
      return { type: one.type, value: value === null ? null : this.convert(one.type, type, value) };
    }
    if (one.kind === "turn") { // ~
      const { type, value } = this.work(one.of);
      const wide = this.common(type);
      return { type: wide, value: value === null ? null : this.cut(wide, ~value) };
    }
    if (one.kind === "put") {
      const value = this.work(one.value);
      this.store(this.find(one.place), value);
      return value;
    }
    const place = this.find(one);
    return place.type.of ? { type: { to: place.type.of }, value: place.at } : this.load(place); // the name of an array is the address of its first element
  }

  /** What stands there as a number is an int. A larger one is unsigned if it was written in hex, else it has 32 bits. */
  number({ value, type, hex }) {
    if (type) return { type, value };
    const most = 2 ** (8 * this.int - 1);
    return { value, type: value < most ? "int" : hex && value < 2 * most ? (this.int === 2 ? "uint16_t" : "uint32_t") : value < 2 ** 31 ? "int32_t" : "uint32_t" };
  }

  sum({ sign, a, b }) {
    if (sign === "&&" || sign === "||") {
      const first = Boolean(this.work(a).value);
      return { type: "bool", value: Number(first === (sign === "&&") ? Boolean(this.work(b).value) : first) };
    }
    const [left, right] = [this.work(a), this.work(b)];
    if (left.type.to && !right.type.to && "+-".includes(sign)) return { type: left.type, value: left.value + (sign === "+" ? 1 : -1) * right.value * this.size(left.type.to) };
    const compares = /^([<>]=?|[=!]=)$/.test(sign);
    const shifts = sign === "<<" || sign === ">>";
    const type = shifts ? this.common(left.type) : left.type.to ? left.type : this.common(left.type, right.type);
    if (left.value === null || right.value === null) return { type: compares ? "bool" : type, value: null };
    const [x, y] = [this.cut(type, left.value), shifts ? right.value : this.cut(type, right.value)];
    if (compares) return { type: "bool", value: Number({ "==": x === y, "!=": x !== y, "<": x < y, ">": x > y, "<=": x <= y, ">=": x >= y }[sign]) };
    if (shifts && (y < 0 || y >= 8 * this.size(type))) return this.open(type, "shift");
    const value = this.reckon(sign, x, y, type);
    if (value === null) return this.open(type, "full");
    const cut = this.cut(type, value);
    const free = REAL.includes(type) || this.isUnsigned(type) || "&|^<<>>".includes(sign); // these may be cut. For the others C++ promises nothing when they are too large
    return cut === value || free ? { type, value: cut } : this.open(type, "full");
  }

  reckon(sign, x, y, type) {
    const whole = !REAL.includes(type);
    if (whole && y === 0 && "/%".includes(sign)) return null;
    if (sign === "*" && this.isUnsigned(type)) return Number(BigInt.asUintN(8 * this.size(type), BigInt(x) * BigInt(y)));
    if (sign === "/") return whole ? Math.trunc(x / y) : x / y;
    return { "+": () => x + y, "-": () => x - y, "*": () => x * y, "%": () => x % y, "&": () => x & y, "|": () => x | y, "^": () => x ^ y, "<<": () => x << y, ">>": () => (this.isUnsigned(type) ? x >>> y : x >> y) }[sign]();
  }

  open(type, trouble) {
    this.trouble ??= trouble;
    return { type, value: null };
  }

  // ---- doing one line after the other ----

  make({ name, type, same, value }) {
    if (same) return this.call(name, this.find(value));
    const at = up(this.next, this.align(type));
    this.next = at + this.size(type);
    const first = this.first(value); // a function that is asked for it works behind these boxes
    this.names[name] = { at, type };
    this.all = this.all.filter((one) => !one.gone || at >= one.at + this.size(one.type) || this.next <= one.at); // its boxes have a new owner
    this.written.fill(0, at - this.start, this.next - this.start);
    this.all.push({ name, type, at, of: this.inside });
    if (first) this.fill({ at, type }, first);
  }

  /** What a variable begins with, or null: { type, value }, or a list of them. */
  first(value) {
    if (value?.kind === "list") return { list: value.all.map((one) => this.first(one)) };
    return value?.kind ? this.work(value) : value;
  }

  /** One more name for the same boxes. */
  call(name, place) {
    this.names[name] = place;
    this.all.push({ name, ...place, of: this.inside, also: true });
  }

  /** Puts it into its boxes. In braces the parts that are not named are 0. */
  fill(place, value) {
    const { at, type } = place;
    if (!value.list) return this.store(place, value);
    const parts = type.of ? Array.from({ length: type.count }, (_, n) => ({ at: at + n * this.size(type.of), type: type.of })) : this.place(type).parts.map((part) => ({ at: at + part.from, type: part.type }));
    parts.forEach((part, n) => this.fill(part, value.list[n] ?? (part.type.of || this.structs[part.type] ? { list: [] } : { type: "int", value: 0 })));
    this.wrote = [at, this.size(type)];
  }

  enter({ name, gives }) {
    const one = this.functions[name] ?? fail(`there is no function "${name}"`);
    const given = one.takes.map((takes, n) => (takes.same ? this.find(gives[n]) : this.work(gives[n])));
    const { names, inside, next, line, end } = this;
    Object.assign(this, { names: {}, inside: name, wrote: null, next: end });
    this.end = this.reach([{ kind: "declare", names: one.takes }, ...one.body], end);
    one.takes.forEach((takes, n) => (takes.same ? this.call(takes.name, given[n]) : this.make({ ...takes, value: given[n] })));
    if (this.wrote) this.wrote = [end, this.next - end];
    this.step(line); // the function has its own boxes now
    let back = { type: "void", value: null };
    try {
      this.each(one.body);
    } catch (thrown) {
      if (!thrown.back) throw thrown;
      back = thrown.back;
    }
    this.leave((own) => own.of === name);
    Object.assign(this, { names, inside, next, line, end, wrote: null });
    return back;
  }

  /** Where the boxes of these lines end. As a compiler does it, a function gets room for all of its variables at once, and one that it calls begins behind them. */
  reach(body, from) {
    let [next, most] = [from, from];
    for (const { kind, names = [], first, body: inside = [], other = [] } of body) {
      if (kind === "declare") for (const { type, same } of names) if (!same) next = up(next, this.align(type)) + this.size(type);
      const inner = [[first, ...inside].filter(Boolean), other].map((one) => this.reach(one, next));
      most = Math.max(most, next, ...inner);
    }
    return up(most, POINTER);
  }

  /** The boxes stay as they are, but nobody owns them any more. */
  leave(belongs) {
    this.all = this.all.filter((own) => !(own.also && belongs(own)));
    for (const own of this.all) if (belongs(own)) own.gone = true;
  }

  each(body) {
    for (const one of body) this.do(one);
  }

  do(one) {
    this.line = one.line;
    this.wrote = null;
    if (one.kind === "declare") {
      one.names.forEach((name) => this.make(name));
      this.step(one.line);
    } else if (one.kind === "do") {
      this.work(one.one);
      this.step(one.line);
    } else if (one.kind === "return") {
      const back = one.value ? this.work(one.value) : { type: "void", value: null };
      this.step(one.line);
      throw Object.assign(new Error("return"), { back });
    } else if (one.kind === "if") {
      const { value } = this.work(one.test);
      this.step(one.line);
      this.scope(() => this.each(value ? one.body : one.other));
    } else if (one.kind === "block") this.scope(() => this.each(one.body));
    else this.scope(() => this.loop(one));
  }

  loop({ line, first, test, next, body }) {
    if (first) first.names.forEach((name) => this.make(name));
    this.step(line);
    while (this.work(test).value) {
      this.scope(() => this.each(body));
      Object.assign(this, { line, wrote: null });
      if (next) this.work(next);
      this.step(line);
    }
  }

  /** What is declared between two braces ends with them. */
  scope(work) {
    const { names, next } = this;
    const before = this.all.length;
    const older = new Set(this.all);
    this.names = { ...names };
    work();
    if (this.all.length > before) this.leave((own) => !older.has(own));
    Object.assign(this, { names, next });
  }

  /** Keeps what is seen after a line. */
  step(line) {
    if (this.steps.length > MOST) throw new RangeError("this program does not end");
    const { start, inside, wrote, read, trouble } = this;
    const [bytes, written] = [new Uint8Array(this.bytes.buffer.slice(0)), this.written.slice()];
    this.steps.push({ line, inside, cells: this.cells(), wrote, read, trouble, byte: (at) => (written[at - start] ? bytes[at - start] : null) });
    Object.assign(this, { wrote: null, read: [], trouble: null });
  }

  cells() {
    this.read = []; // to look at them is not to read them
    const cells = [];
    const add = (type, at, own) => {
      if (type.of) for (let n = 0; n < type.count; n += 1) add(type.of, at + n * this.size(type.of), { ...own, label: `${own.label}[${n}]`, index: n });
      else if (this.structs[type]) for (const part of this.place(type).parts) add(part.type, at + part.from, { ...own, name: part.name, label: `${own.label}.${part.name}` });
      else {
        const [size, { value }] = [this.size(type), this.load({ at, type })];
        cells.push({ ...own, type: type.to ? `${type.to.to ? "…*" : type.to}*` : type, at, size, value, to: type.to ? value : null, hurt: this.hurt.subarray(at - this.start, at - this.start + size).some(Boolean) });
      }
    };
    for (const { name, type, at, of, gone = false } of this.all.filter((one) => !one.also)) add(type, at, { name, label: name, index: null, of, gone, also: [] });
    for (const { name, at, of } of this.all.filter((one) => one.also)) cells.find((one) => one.at === at)?.also.push({ name, of });
    return cells;
  }

  run() {
    this.end = this.reach(this.body, this.start);
    this.step(-1);
    try {
      this.each(this.body);
    } catch (error) {
      if (!(error instanceof Stop)) throw error;
      this.wrote = null;
      this.step(this.line);
    }
    return this.steps;
  }
}

/** Runs a program to its end. `start` is the number of the first box, `int` how many bytes an int has: 4 on an ESP32, 2 on an Uno. */
export const run = (source, options) => ({ source, steps: new Machine(source, options).run() });

/** What the variables hold at the end, by their names: { left: 99, "ticks[1]": 20 }. */
export const ends = ({ steps }) => Object.fromEntries(steps.at(-1).cells.filter((one) => !one.gone).map(({ label, value }) => [label, value]));
