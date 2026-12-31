import { chromium } from "playwright-core";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 720 },
    offline: true,
  });
  page.setDefaultTimeout(12000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text());
  });
  const press = (s) => page.keyboard.press(s);
  const click = (s) =>
    page.getByText(s, { exact: true }).click();
  await page.goto(new URL("./dist/Malabar.html", import.meta.url).href);
  await page.waitForSelector("nav");
  await page.waitForTimeout(650);
  await page.screenshot({ path: "menu.png" });
  await click("Settings");
  await page.locator("select").nth(2).selectOption("1.5");
  await page.locator("select").nth(1).selectOption("1");
  await page.locator("select").nth(0).selectOption("ml");
  await press("Escape");
  await page.waitForSelector("text=പുതിയ കളി");
  await page.locator("nav button").nth(3).click();
  await page.locator("select").first().selectOption("en");
  await press("Escape");
  await click("Controls");
  await page.locator(".grid button").nth(7).click();
  await press("q");
  await press("Escape");
  
  await click("New Game");
  await press("Enter");
  await page.waitForSelector(".hud");
  await press("q");
  await page.waitForSelector(".panel");
  await press("Escape");
  await press("m");
  await page.waitForSelector("article");
  await press("Escape");
  await press("h");
  await click("More");
  await click("More");
  await press("Escape");
  await press("Escape");
  await click("Save");
  await page.reload();
  await click("Continue");
  await page.waitForSelector(".hud");
  await page.waitForTimeout(700);
  await page.screenshot({ path: "play.png" });
  assert.equal(
    await page.evaluate(
      () => JSON.parse(localStorage.getItem("malabar-1")).hints,
    ),
    3,
  );
  assert.deepEqual(errors, []);
  console.log(
    "Offline menu, graphics, language, remapping, play, inventory, map, hints, save and continue passed",
  );
} finally {
  await browser.close();
}


