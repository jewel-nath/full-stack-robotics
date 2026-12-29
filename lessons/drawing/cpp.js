// Reads the small part of C++ that machine.js runs, and makes of its text what is to be done, line by line.

const TYPES = ["void", "bool", "char", "int", "int8_t", "uint8_t", "int16_t", "uint16_t", "int32_t", "uint32_t", "float", "double"];
const SIGNS = [["||"], ["&&"], ["|"], ["^"], ["&"], ["==", "!="], ["<", ">", "<=", ">="], ["<<", ">>"], ["+", "-"], ["*", "/", "%"]]; // from the weakest to the strongest
const PUTS = ["=", "+=", "-=", "*=", "/=", "%=", "&=", "|=", "^=", "<<=", ">>="];
const WORD = /'.'|0x[\da-f]+[ul]*|0b[01]+[ul]*|\d+\.\d*f?|\d+[ul]*|[a-z_]\w*|<<=|>>=|\+\+|--|<<|>>|&&|\|\||[-+*/%&|^<>=!]=|\S/gi;

const literal = (word) => {
  if (word.startsWith("'")) return { kind: "number", value: word.charCodeAt(1), type: "char" };
  if (word.includes(".")) return { kind: "number", value: parseFloat(word), type: word.endsWith("f") ? "float" : "double" };
  return { kind: "number", value: Number(word.replace(/[ul]+$/i, "")), hex: /^0[xb]/i.test(word), ...(/u/i.test(word) && { type: "uint32_t" }) };
};
const ONE = literal("1");

export class Reader {
  at = 0;
  structs = new Set();

  constructor(source) {
    this.all = source.split("\n").flatMap((text, line) => [...text.replace(/\/\/.*$/, "").matchAll(WORD)].map(([word]) => ({ word, line })));
  }

  get word() {
    return this.all[this.at]?.word;
  }
  get line() {
    return this.all[this.at]?.line;
  }
  is = (...some) => some.includes(this.word);
  take = (...some) => (this.is(...some) ? this.next() : null);
  next = () => this.all[this.at++].word;
  need(one) {
    if (!this.take(one)) throw new SyntaxError(`"${one}" should stand where "${this.word}" does, line ${(this.line ?? 0) + 1}`);
  }
  isType = () => this.is("const", ...TYPES, ...this.structs);

  type() {
    this.take("const");
    let type = this.next();
    while (this.take("*")) type = { to: type };
    return type;
  }

  /** The whole text: its structs, its functions, and what is done one after the other. */
  program() {
    const [structs, functions, body] = [{}, {}, []];
    while (this.word !== undefined) {
      if (this.take("struct")) {
        const name = this.next();
        this.structs.add(name);
        structs[name] = [];
        for (this.need("{"); !this.take("}"); ) structs[name].push(...this.declare().names);
        this.need(";");
      } else if (this.isFunction()) {
        this.type();
        const [name, takes] = [this.next(), []];
        for (this.need("("); !this.take(")"); this.take(",")) takes.push({ type: this.type(), same: Boolean(this.take("&")), name: this.next() });
        functions[name] = { takes, body: this.body() };
      } else body.push(this.statement());
    }
    return { structs, functions, body };
  }

  isFunction() {
    if (!this.isType()) return false;
    const start = this.at;
    this.type();
    this.next();
    const yes = this.is("(");
    this.at = start;
    return yes;
  }

  /** What stands in braces, or the one line without them. */
  body() {
    if (!this.take("{")) return [this.statement()];
    const all = [];
    while (!this.take("}")) all.push(this.statement());
    return all;
  }

  declare() {
    const { line } = this;
    const type = this.type();
    const names = [];
    do {
      const same = Boolean(this.take("&"));
      const name = this.next();
      const count = this.take("[") ? Number(this.next()) : null;
      if (count !== null) this.need("]");
      names.push({ name, same, type: count === null ? type : { of: type, count }, value: this.take("=") ? this.first() : null });
    } while (this.take(","));
    this.need(";");
    return { kind: "declare", line, names };
  }

  /** What a variable begins with: one value, or several in braces. */
  first() {
    if (!this.take("{")) return this.value();
    const all = [];
    for (; !this.take("}"); this.take(",")) all.push(this.first());
    return { kind: "list", all };
  }

  statement() {
    const { line } = this;
    if (this.isType()) return this.declare();
    if (this.is("{")) return { kind: "block", line, body: this.body() };
    if (this.take("return")) {
      const value = this.is(";") ? null : this.value();
      this.need(";");
      return { kind: "return", line, value };
    }
    if (this.take("if")) return { kind: "if", line, test: this.test(), body: this.body(), other: this.take("else") ? this.body() : [] };
    if (this.take("while")) return { kind: "loop", line, test: this.test(), body: this.body() };
    if (this.take("for")) {
      this.need("(");
      const first = this.declare();
      const test = this.value();
      this.need(";");
      const next = this.change();
      this.need(")");
      return { kind: "loop", line, first, test, next, body: this.body() };
    }
    const one = this.change();
    this.need(";");
    return { kind: "do", line, one };
  }

  test() {
    this.need("(");
    const test = this.value();
    this.need(")");
    return test;
  }

  /** Something that is done: a call, or a place that gets a new value. */
  change() {
    const place = this.value();
    const by = this.take("++", "--");
    if (by) return { kind: "put", place, value: { kind: "sum", sign: by[0], a: place, b: ONE } };
    const sign = this.take(...PUTS);
    if (!sign) return place;
    const value = this.value();
    return { kind: "put", place, value: sign === "=" ? value : { kind: "sum", sign: sign.slice(0, -1), a: place, b: value } };
  }

  value(level = 0) {
    if (level === SIGNS.length) return this.single();
    let a = this.value(level + 1);
    for (let sign = this.take(...SIGNS[level]); sign; sign = this.take(...SIGNS[level])) a = { kind: "sum", sign, a, b: this.value(level + 1) };
    return a;
  }

  single() {
    if (this.take("&")) return { kind: "address", of: this.single() };
    if (this.take("*")) return { kind: "there", of: this.single() };
    if (this.take("~")) return { kind: "turn", of: this.single() };
    if (this.take("!")) return { kind: "sum", sign: "==", a: this.single(), b: literal("0") };
    if (this.take("-")) return { kind: "sum", sign: "-", a: literal("0"), b: this.single() };
    if (this.take("(")) {
      if (this.isType()) {
        const type = this.type();
        this.need(")");
        return { kind: "cast", type, of: this.single() };
      }
      const inside = this.value();
      this.need(")");
      return this.after(inside);
    }
    const word = this.next();
    if (/^['\d]/.test(word)) return literal(word);
    if (word === "nullptr") return { kind: "null" };
    if (word === "true" || word === "false") return { ...literal(word === "true" ? "1" : "0"), type: "bool" };
    return this.after({ kind: "name", name: word });
  }

  /** What may follow a name: [i], .part and (a, b). */
  after(one) {
    for (;;) {
      if (this.take("[")) {
        one = { kind: "at", of: one, index: this.value() };
        this.need("]");
      } else if (this.take(".")) one = { kind: "field", of: one, name: this.next() };
      else if (this.take("(")) {
        const gives = [];
        for (; !this.take(")"); this.take(",")) gives.push(this.value());
        one = { kind: "call", name: one.name, gives };
      } else return one;
    }
  }
}
