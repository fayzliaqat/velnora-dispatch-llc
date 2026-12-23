import test from "node:test";
import assert from "node:assert/strict";
import { challenge, local } from "../lib/server";
test("Challenge must match hostname and action", async (t) => {
  assert(!local);
  process.env.TURNSTILE_SECRET = crypto.randomUUID();
  let response = {};
  t.mock.method(globalThis, "fetch", async () => Response.json(response));
  for (response of [
    { success: false },
    { success: true, hostname: "unknown", action: "inquiry" },
    { success: true, hostname: "preview.example.com", action: "other" },
  ])
    assert.equal(await challenge("invalid"), false);
  response = {
    success: true,
    hostname: "preview.example.com",
    action: "inquiry",
  };
  assert.equal(await challenge("valid"), true);
});
