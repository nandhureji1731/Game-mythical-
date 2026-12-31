import { chromium } from "playwright-core";
import { levels } from "./src/levels.ts";
import { preview } from "vite";
const srv = await preview({
  preview: { host: "127.0.0.1", port: 4195, strictPort: true },
});
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
page.on("response", (r) => {
  if (!r.ok()) errors.push(r.url());
});
const k = page.keyboard,
  press = (s) => k.press(s),
  wait = (f, a, timeout = 6000) => page.waitForFunction(f, a, { timeout });
const shot = (name) => page.screenshot({ path: name + ".png" });
const play = () => page.waitForSelector(".hud", { timeout: 3000 });
const prompt = () =>
  wait(
    () => document.querySelector(".prompt")?.textContent.includes("Interact"),
    null,
    3000,
  );
const walk = async (x, tol = 45) => {
  await k.down("Shift");
  await k.down("d");
  await wait(
    (x) => +document.querySelector("#ui").dataset.x >= x,
    x - tol,
    12500,
  );
  await k.up("d");
  await k.up("Shift");
};
try {
  await page.addInitScript(() =>
    localStorage.setItem(
      "malabar-1prefs",
      JSON.stringify({ scale: 0.75, quality: 0 }),
    ),
  );
  await page.goto("http://127.0.0.1:4195");
  await page.waitForSelector("nav");
  await press("Enter");
  for (const [i, l] of levels.entries()) {
    if (i) await press("Enter");
    await press("Enter");
    await play();
    await press("f");
    console.log("Walking", i + 1, l.name);
    for (let j = 0; j < l.route.length; j += 2) {
      const x = l.route[j],
        y = l.route[j + 1];
      if (y >= 140 && y <= 185) {
        await walk(x - 190);
        await page.waitForTimeout(350);
        await press("Space");
        await wait(
          () => +document.querySelector("#ui").dataset.y < 430,
          null,
          3000,
        );
        await wait(
          () => +document.querySelector("#ui").dataset.y === 450,
          null,
          3000,
        );
        await press("Space");
      }
      await walk(x);
      if (y >= 185) {
        await page.waitForTimeout(500);
        await k.down("w");
        await prompt();
        await k.up("w");
      } else if (y < 140 && y) {
        await page.waitForTimeout(680);
        await press("Space");
      }
      await prompt();
      await press("e");
      if (j === 2) await shot("chapter" + (i + 1));
      console.log("clue", j / 2, await page.locator(".objective").innerText());
    }
    await walk(2560);
    await wait(() => document.querySelector(".prompt")?.textContent.length > 0);
    await press("e");
    await page.waitForSelector(".grid", { timeout: 2600 });
    for (const code of l.code) {
      const click = (idx) =>
        page
          .locator(".grid button")
          .nth(idx)
          .evaluate((b) => b.click());
      if (i === 6) {
        await click(0);
        await click(0);
        await click(2);
        await page.getByText("Align", { exact: true }).click();
      } else for (const id of code) await click(+id);
    }
    await page.waitForSelector(".film", { timeout: 2500 });
    await press("Enter");
    await play();
    await walk(2900);
    await press("e");
    await page.waitForSelector(".film", { timeout: 2600 });
    console.log("Completed", i + 1);
  }
  await press("Enter");
  await shot("ending");
  await press("Enter");
  await page.waitForSelector("text=Replay");
  console.log("Reached credits", errors);
  if (errors.length) throw Error(errors.join());
} catch (e) {
  console.log(
    await page.locator("main").innerText(),
    await page.locator("#ui").evaluate((el) => ({ ...el.dataset })),
    errors,
  );
  await shot("failed");
  throw e;
} finally {
  await browser.close();
  srv.httpServer.close();
}
