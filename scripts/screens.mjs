import { chromium } from "playwright";
import sharp from "sharp";
const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage();
page.on("pageerror", (e) => console.log(e.message));
page.on("console", (m) => {
  if (m.type() === "error") console.log(m.text().slice(0, 140));
});
for (const width of [1440, 390, 768]) {
  await page.setViewportSize({ width, height: width === 1440 ? 900 : 850 });
  for (const route of [
    "",
    "get-started",
    "resources",
    "contact",
    "about",
    "faq",
    "how-it-works",
    "admin/login",
  ]) {
    await page.goto("http://localhost:3000/" + route);
    await page.evaluate(() => document.fonts.ready);
    if (!route) await page.waitForTimeout(500);
    const name = (route.replace("/", "-") || "home") + width;
    const buf = await page.screenshot({ fullPage: !!route });
    await sharp(buf)
      .resize({ width: Math.round(width * 0.6) })
      .toFile(".local/" + name + ".jpg");
    if (
      !route ||
      (width === 1440 && ["get-started", "resources"].includes(route))
    )
      await sharp(buf)
        .webp({ quality: 85 })
        .toFile("docs/screenshots/" + name + ".webp");
  }
}
await browser.close();
