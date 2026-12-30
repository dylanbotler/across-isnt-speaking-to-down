// Checks that the words really cross, the grid is symmetrical and the numbers are right.
import { ENTRIES, SIZE, letters, cellsOf } from "../docs/puzzle.js";
const g = new Map(), bad = [];
for (const e of ENTRIES) cellsOf(e).forEach(([r, c], i) => {
  const k = r + "," + c, l = letters(e.word)[i];
  if (g.has(k) && g.get(k) !== l) bad.push(`${e.n} ${e.dir}: ${l} meets ${g.get(k)}`);
  if (r >= SIZE || c >= SIZE) bad.push(`${e.n} ${e.dir} leaves the grid`);
  g.set(k, l);
});
const on = (r, c) => g.has(r + "," + c);
let n = 0; const want = [];
for (let r = 0; r < SIZE; r++) for (let c = 0; c < SIZE; c++) {
  if (on(r, c) !== on(SIZE - 1 - r, SIZE - 1 - c)) bad.push(`not symmetrical at ${r},${c}`);
  if (!on(r, c)) continue;
  const a = !on(r, c - 1) && on(r, c + 1), d = !on(r - 1, c) && on(r + 1, c);
  if (a || d) n++;
  if (a) want.push(`${n} across ${r},${c}`);
  if (d) want.push(`${n} down ${r},${c}`);
}
const have = ENTRIES.map(e => `${e.n} ${e.dir} ${e.r},${e.c}`);
for (const w of want) if (!have.includes(w)) bad.push(`missing ${w}`);
for (const h of have) if (!want.includes(h)) bad.push(`misnumbered ${h}`);
for (let r = 0; r < SIZE; r++) console.log(Array.from({ length: SIZE }, (_, c) => (g.get(r + "," + c) || "·").padEnd(2)).join(" "));
console.log(bad.length ? bad.join("\n") : `fine: ${ENTRIES.length} words`);
process.exit(bad.length ? 1 : 0);
