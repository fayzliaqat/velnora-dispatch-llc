import test from "node:test";
import assert from "node:assert/strict";
import { estimate, csv, inquiry, login, edit } from "../lib/schema";
import { entries, dial } from "../lib/business";
test("All miles and expenses", () =>
  assert.deepEqual(
    estimate(["400", "100", "1200", "4", "5", "20", "10", "5"]),
    [500, 3, 2.4, 400, 60, 710],
  ));
test("Optional expenses blank", () =>
  assert.deepEqual(
    estimate(["10", "", "100", "3", "5", "", "", ""]),
    [10, 10, 10, 6, 0, 94],
  ));
test("Invalid estimates", () => {
  for (const x of [
    ["0", "1", "3", "1", "2", "", "", ""],
    ["1", "1", "3", "1", "0", "", "", ""],
    ["1", "-1", "3", "1", "2", "", "", ""],
    ["1", "1", "3", "1", "2", "", "", "101"],
  ])
    assert.equal(estimate(x), undefined);
});
test("Exports escape formulas and quotes", () => {
  assert.equal(csv(" =1"), '"\' =1"');
  assert.equal(csv('x"y'), '"x""y"');
});
test("Deny unpublished services and equipment", () => {
  assert.equal(entries("services").length, 7);
  assert.equal(entries("truck-types").length, 5);
  assert.equal(dial("+1 (304) 832-9408"), "tel:+13048329408");
});
test("Strict input", () => {
  const lead = {
    kind: "contact",
    id: crypto.randomUUID(),
    name: "Test",
    phone: "2025550123",
    email: "test@example.com",
    message: "Test",
    consent: true,
    token: "",
    website: "",
  };
  assert(inquiry.safeParse(lead).success);
  for (const bad of [
    { message: "<b>" },
    { consent: false },
    { phone: "0" },
    { email: "x@a.co\n" },
    { status: "Closed" },
    { website: "spam" },
  ])
    assert(!inquiry.safeParse({ ...lead, ...bad }).success);
  assert(
    !login.safeParse({ email: "owner@example.com", password: "password" })
      .success,
  );
  assert(
    !edit.safeParse({ id: lead.id, status: "Unknown", follow: "", note: "" })
      .success,
  );
});
