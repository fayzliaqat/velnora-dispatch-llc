import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { TOTP, Secret } from "otpauth";
import { pages } from "../lib/pages";
import postgres from "postgres";
if (!process.env.DATABASE_URL?.match(/@127\.0\.0\.1:55439\/qa_\d+$/))
  throw Error("Use npm run e2e");
const db = postgres(process.env.DATABASE_URL);
test.afterAll(async () => {
  await db.end();
});
test("Routes, links, responsive layout and axe", async ({ page, request }) => {
  const links = new Set<string>();
  for (const k of [...Object.keys(pages), "admin/login"]) {
    const res = await page.goto("/" + k);
    expect(res?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveCount(1);
    for (const href of await page
      .locator("a")
      .evaluateAll((as) => as.map((a) => a.getAttribute("href") || "")))
      if (href.startsWith("/")) links.add(href);
    for (const width of [320, 375, 390, 430, 768, 1024, 1280, 1440, 1920]) {
      await page.setViewportSize({ width, height: 860 });
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
        k + width,
      ).toBeLessThanOrEqual(width);
    }
    const violations = (
      await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
        .analyze()
    ).violations;
    expect
      .soft(
        violations.map((v) => [v.id, v.nodes.map((n) => n.target)]),
        k,
      )
      .toEqual([]);
  }
  for (const link of links)
    expect(
      Object.hasOwn(pages, link.split("?")[0].slice(1)),
      link,
    ).toBeTruthy();
  for (const path of [
    "/truck-types/hotshot",
    "/services/broker-setup",
    "/unknown",
  ])
    expect((await request.get(path)).status()).toBe(404);
  expect(await (await request.get("/sitemap.xml")).text()).not.toContain(
    "thank-you",
  );
});
test("Mobile navigation, keyboard, trip and gallery", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByText("Skip to content")).toBeFocused();
  await page.getByLabel("Next image").click();
  await expect(page.locator("picture img")).toHaveAttribute(
    "src",
    "/road1.webp",
  );
  await page.getByRole("button", { name: "Menu" }).click();
  await page.getByText("Resources", { exact: true }).first().click();
  await page.keyboard.press("Escape");
  await page.locator("nav summary").last().press("Enter");
  await page.locator("nav").getByText("Trip Calculator").click();
  for (const [i, v] of [
    "400",
    "100",
    "1200",
    "4",
    "5",
    "20",
    "10",
    "5",
  ].entries())
    await page.locator("main input").nth(i).fill(v);
  await expect(page.getByText("$710.00")).toBeVisible();
});
test("Contact and carrier forms, validation, retry", async ({ page }) => {
  for (const route of ["contact", "get-started"]) {
    await page.goto("/" + route);
    const button = page.locator("form button.btn");
    await button.click();
    await expect(page.locator("[name=name]")).toBeFocused();
    await page.locator("[name=name]").fill("Example " + route);
    await page.locator("[name=email]").fill("example@example.com");
    await page.locator("[name=phone]").fill("2025550123");
    if (route === "get-started") {
      await button.click();
      await page.locator("[name=equipment]").fill("Van");
      await page.locator("[name=trucks]").fill("2");
      await page.locator("[name=lanes]").fill("Regional");
      await button.click();
      await page.locator("form").getByText("Back", { exact: true }).click();
      await button.click();
      await button.click();
    } else await page.locator("textarea").fill("Dispatch question");
    await page.getByRole("checkbox").check();
    if (route === "contact") {
      await page.route("**/api/inquiry", (r) => r.abort(), { times: 1 });
      await button.click();
      await expect(page.locator("form").getByRole("alert")).toBeVisible();
    }
    await button.click();
    await expect(page).toHaveURL(/thank-you/);
  }
});
test("Owner auth, filters, records, export and session revocation", async ({
  page,
  request,
}) => {
  expect((await request.get("/api/export")).status()).toBe(401);
  await db`insert into inbox.leads(id,kind,name,email,phone,details) values(gen_random_uuid(),'contact','Owner demo','test@example.com','2025550123','{}')`;
  await page.goto("/admin");
  await expect(page).toHaveURL(/admin\/login/);
  const { email, password, secret } = JSON.parse(process.env.QA_LOGIN!);
  const code = new TOTP({ secret: Secret.fromBase32(secret) }).generate();
  for (const [name, val] of Object.entries({ email, password, code }))
    await page.locator("[name=" + name + "]").fill(val);
  await page.locator("form button").click();
  await expect(page.getByText("Inquiry inbox")).toBeVisible();
  await page.getByLabel("Search").fill("Owner demo");
  await page.getByLabel("Filter status").selectOption("New");
  await page.getByText("Filter", { exact: true }).click();
  await page.waitForURL(/q=/);
  await expect(page.getByText("Example get-started")).toHaveCount(0);
  await page.getByText("Owner demo").click();
  await page.locator("[name=status]").selectOption("Qualified");
  await page.locator("textarea").fill("Confirmed preferences");
  await page.getByText("Save changes").click();
  await expect(page.getByText(/Confirmed preferences/)).toBeVisible();
  expect(await (await page.request.get("/api/export")).text()).toContain(
    "Qualified",
  );
  await db.begin(async (sql) => {
    const [current] =
      await sql`delete from inbox.sessions returning token,owner`;
    await sql`insert into inbox.sessions values(${current.token},${current.owner},now()-interval '1 minute')`;
  });
  expect((await page.request.get("/api/export")).status()).toBe(401);
});
test("Boundaries, duplicate protection, limits and durable queue", async ({
  request,
}) => {
  const headers = { origin: "http://localhost:3001" };
  const data = {
    kind: "contact",
    name: "Duplicate",
    email: "test@example.com",
    phone: "2025550123",
    message: "Test",
    website: "",
    consent: true,
    id: crypto.randomUUID(),
    token: "",
  };
  const submit = (payload: object) =>
    request.post("/api/inquiry", { data: payload, headers });
  expect(
    (await request.post("/api/edit", { data: {}, headers })).status(),
  ).toBe(401);
  expect((await request.post("/api/inquiry", { data })).status()).toBe(403);
  expect((await submit({ ...data, message: "x".repeat(18000) })).status()).toBe(
    413,
  );
  expect((await submit({ ...data, message: "<script>" })).status()).toBe(400);
  expect(
    (await Promise.all([submit(data), submit(data)])).map((r) => r.status()),
  ).toEqual([200, 200]);
  expect(
    (await db`select * from inbox.mail where lead=${data.id}`).length,
  ).toBe(1);
  for (let i = 0; i < 12; i++) await submit(data);
  expect((await submit(data)).status()).toBe(429);
});
