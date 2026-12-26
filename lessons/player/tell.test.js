// Run with: npm test

import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { send } from "./tell.js";
import { COMMON } from "./words.js";

let asked;
let status;
Object.assign(globalThis, { location: { pathname: "/torque/", search: "?bn", hash: "#learn-4" }, innerWidth: 390, innerHeight: 844 });
globalThis.fetch = async (address, { method, headers, body }) => {
  asked.push({ address, method, headers, ...JSON.parse(body) });
  if (!status) throw new TypeError("Failed to fetch");
  return { ok: status < 300 };
};
beforeEach(() => ([asked, status] = [[], 201]));

test("the words go with the address of the screen, its name and the size of the window, and nothing else", async () => {
  assert.equal(await send("দূরত্ব কোথা থেকে?", "Torque, Learn 5: Which distance"), true);
  assert.deepEqual(asked, [{
    address: "https://jewelnath.dev/api/feedback", method: "POST", headers: { "content-type": "application/json" },
    page: "/torque/?bn#learn-4", title: "Torque, Learn 5: Which distance", words: "দূরত্ব কোথা থেকে?", more: "", screen: "390x844",
  }]);
});

test("whoever wrote is told when the words did not arrive", async () => {
  for (status of [403, 429, 500, undefined]) assert.equal(await send("?", "Torque"), false);
});

test("both languages have the words of the box, and a way out when it fails", () => {
  const [bn, en] = [COMMON.bn.tell, COMMON.en.tell];
  assert.deepEqual(Object.keys(bn), Object.keys(en));
  for (const { failed } of [bn, en]) assert.match(failed, /<a>.+<\/a>/);
});
