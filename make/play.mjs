// Plays the puzzle through in a real browser. node make/play.mjs URL OUTDIR   (PLAYWRIGHT = path to playwright's index.mjs)
import { ENTRIES, letters } from "../docs/puzzle.js";
const { chromium } = await import(process.env.PLAYWRIGHT);
const [url, out] = process.argv.slice(2);
const browser = await chromium.launch();
const errors = [], ok = (t, what) => { console.log((t ? "ok   " : "FAIL ") + what); if (!t) process.exitCode = 1; };
const open = async (w, h, extra = {}) => {
  const p = await (await browser.newContext({ viewport: { width: w, height: h }, ...extra })).newPage();
  p.on("pageerror", e => errors.push(e.message));
  p.on("console", m => m.type() === "error" && errors.push(m.text()));
  await p.goto(url); await p.evaluate(() => document.fonts.ready);
  return p;
};
const clue = (p, n, dir) => p.locator(`#${dir} .clue`).nth(ENTRIES.filter(e => e.dir === dir).findIndex(e => e.n === n));
for (const [name, w, h, extra] of [["wide", 1280, 800, {}], ["phone", 390, 780, { hasTouch: true, isMobile: true, reducedMotion: "reduce" }]]) {
  const p = await open(w, h, extra), shot = (n, full = true) => p.screenshot({ path: `${out}/${name}-${n}.png`, fullPage: full });
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${name}: nothing sticks out sideways`);
  await shot(1, false);
  await clue(p, 1, "across").click(); await p.keyboard.type("sad");
  ok(await p.locator("#now .say-hugh").count() === 1, `${name}: Hugh answers 1 across`);
  await clue(p, 8, "across").click(); await p.keyboard.type("discusion");
  ok(await p.locator("#across .solved").count() === 1, `${name}: one letter in the middle isn't enough`);
  await clue(p, 8, "across").click();
  await p.locator("#grid input").nth(0).focus();
  await clue(p, 8, "across").click();
  // DISC U SION, with the second letter still to go in
  const row = p.locator("#grid > div");
  for (const [i, l] of [..."DISCUSION"].entries()) { await row.nth(36 + i).locator("input").focus(); await p.keyboard.type(l); }
  ok((await p.locator("#now").innerText()).includes("an S left over"), `${name}: Nell drops a hint`);
  await row.nth(40).locator("input").focus();
  await p.locator("#squeeze").click(); await p.keyboard.type("s");
  ok(await p.locator("#across .solved").count() === 2, `${name}: two letters in the middle finish 8 across`);
  await shot(2);
  await p.reload();
  ok(await p.locator("#across .solved").count() === 2, `${name}: progress is kept`);
  for (const e of ENTRIES) {
    if (await clue(p, e.n, e.dir).evaluate(b => b.parentElement.classList.contains("solved"))) continue;
    await clue(p, e.n, e.dir).click();
    for (const [i, l] of letters(e.word).entries()) {
      const c = row.nth(e.dir === "across" ? e.r * 9 + e.c + i : (e.r + i) * 9 + e.c).locator("input");
      if (await c.evaluate(x => x.readOnly)) continue;
      await c.focus(); await p.keyboard.type(l);
    }
  }
  await p.waitForSelector(".together", { timeout: 20000 });
  await p.waitForTimeout(1500);
  ok(await p.locator("#both li").count() === ENTRIES.length, `${name}: they make up`);
  ok(await p.locator("h1").evaluate(h => { const b = h.getBoundingClientRect(); return b.top >= 0 && b.bottom <= innerHeight && h.textContent.includes("Is Speaking"); }), `${name}: the new title is on the screen`);
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${name}: the end fits too`);
  await shot(3);
  await p.reload(); ok(await p.locator("#both").isVisible(), `${name}: they're still speaking after a reload`);
  await p.locator("#again").click(); await p.waitForTimeout(500);
  ok(await p.locator("#across .solved").count() === 0, `${name}: it rubs out`);
}
// Every word typed whole, then again with only the gaps, over whatever is already solved
for (const whole of [true, false]) for (const first of ["across", "down"]) {
  const t = await open(1280, 800, { reducedMotion: "reduce" });
  const bad = [];
  for (const e of [...ENTRIES].sort((a, b) => (b.dir === first) - (a.dir === first))) {
    const li = clue(t, e.n, e.dir).locator("xpath=..");
    const done = () => li.evaluate(x => x.classList.contains("solved"));
    if (await t.locator(".together").count() || await done()) continue;
    await clue(t, e.n, e.dir).click();
    for (const [i, l] of letters(e.word).entries()) {
      const c = t.locator("#grid > *").nth(e.dir === "across" ? e.r * 9 + e.c + i : (e.r + i) * 9 + e.c).locator("input");
      if (whole || !(await c.evaluate(x => x.readOnly))) await t.keyboard.type(l[0]);
    }
    if (!(await t.locator(".together").count()) && !(await done())) {
      const hint = (await t.locator("body").innerText()).includes("left over");
      bad.push(e.n + e.dir[0] + (hint ? "" : " (and no hint)"));
    }
  }
  // The two ten-letter words need the squeeze, which is played above.
  ok(bad.sort().join(" ") === "3d 8a", `${first} first, ${whole ? "whole words" : "gaps only"}: typing solves all but ${bad.join(" ")}`);
}
// With only the give button
const q = await open(1280, 800, { reducedMotion: "reduce" });
for (let i = 0; i < 90 && await q.locator("#give").isVisible(); i++) { await q.locator("#give").click(); if (await q.locator("#next").isVisible()) await q.locator("#next").click(); }
await q.waitForSelector(".together", { timeout: 20000 }).catch(() => {});
ok(await q.locator(".together").count() === 1, "it can be finished on given letters alone");
ok(!errors.length, "no errors " + errors.join(" | "));
await browser.close();
