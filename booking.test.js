const { test } = require("node:test");
const assert = require("node:assert/strict");
const B = require("./booking.js");

test("40 unique seats use three pricing tiers", () => {
  assert.equal(new Set(B.seats).size, 40);
  assert.equal(B.total(["A1", "C3", "E8"]), 650);
  assert.equal(B.total(B.seats), 8800);
});

test("a competing hold cannot partially reserve a selection", () => {
  const state = {};
  assert.ok(B.hold(state, ["A1"], "first", 0));
  assert.equal(B.hold(state, ["C1", "A1"], "second", 1), false);
  assert.equal(state.C1, undefined);
  assert.equal(B.confirm(state, ["A1"], "second", 1), false);
  assert.equal(B.hold(state, ["A9"], "second", 1), false);
  assert.equal(B.hold(state, ["C1", "C1"], "second", 1), false);
});

test("holds expire at the exact deadline and old checkouts cannot release a new hold", () => {
  let state = {};
  B.hold(state, ["B1"], "first", 0);
  assert.ok(B.owns(state, ["B1"], "first", B.holdTime - 1));
  assert.equal(B.confirm(state, ["B1"], "first", B.holdTime), false);
  state = B.restore(JSON.stringify(state), B.holdTime);
  assert.ok(B.hold(state, ["B1"], "second", B.holdTime));
  B.release(state, "first");
  assert.equal(state.B1.id, "second");
});

test("confirmed seats survive reload and cancellations check the booking id", () => {
  const state = {};
  B.hold(state, ["A2", "D4"], "order", 0);
  assert.ok(B.confirm(state, ["A2", "D4"], "order", 1));
  const saved = B.restore(JSON.stringify(state), B.holdTime + 1);
  assert.equal(B.hold(saved, ["D4"], "new", B.holdTime + 1), false);
  assert.equal(B.cancel(saved, "D4", "old"), false);
  assert.ok(B.cancel(saved, "D4", "order"));
  assert.deepEqual(Object.keys(saved), ["A2"]);
});

test("unrecognised seats and invalid entries are ignored, damaged JSON fails closed", () => {
  const input = { F1: { status: "booked", id: "one" }, A2: { status: "held" }, B2: null };
  assert.deepEqual(B.restore(JSON.stringify(input), 0), {});
  assert.throws(() => B.restore("{", 0));
});
