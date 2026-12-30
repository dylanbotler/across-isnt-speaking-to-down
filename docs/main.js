import { ENTRIES, SIZE, NUDGE, ENDING, AFTERWARDS, letters, cellsOf, lengthOf } from "./puzzle.js";

const $ = s => document.querySelector(s);
const NAME = { nell: "Nell", hugh: "Hugh" };
const KEY = "across-isnt-speaking-to-down";
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const cells = new Map();          // "r,c" -> { r, c, answer, value, el, input, words: {across, down}, locked }
const at = (r, c) => cells.get(r + "," + c);
let here = null, dir = "across", squeezing = false, over = false, run = 0;

const make = (tag, cls, text) => {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (text != null) el.textContent = text;
  return el;
};

for (const e of ENTRIES) {
  e.setter = e.dir === "across" ? "nell" : "hugh";
  e.other = e.dir === "across" ? "hugh" : "nell";
  e.cells = cellsOf(e).map(([r, c], i) => {
    const k = r + "," + c;
    if (!cells.has(k)) cells.set(k, { r, c, answer: letters(e.word)[i], value: "", words: {} });
    const cell = cells.get(k);
    cell.words[e.dir] = e;
    if (i === 0) cell.number = e.n;
    return cell;
  });
}

for (let r = 0; r < SIZE; r++) for (let c = 0; c < SIZE; c++) {
  const cell = at(r, c);
  if (!cell) { $("#grid").append(make("div", "block")); continue; }
  const el = cell.el = make("div", "cell"), input = cell.input = make("input");
  if (cell.number) el.append(make("i", "", cell.number));
  Object.assign(input, { type: "text", autocomplete: "off", spellcheck: false });
  input.setAttribute("autocapitalize", "characters");
  input.setAttribute("autocorrect", "off");
  el.append(input);
  $("#grid").append(el);
  input.addEventListener("focus", () => { enter(cell); });
  input.addEventListener("mousedown", () => { if (here === cell && document.activeElement === input) turn(); });
  input.addEventListener("input", ev => typed(cell, ev));
  input.addEventListener("keydown", ev => keyed(cell, ev));
}

for (const e of ENTRIES) {
  const li = e.li = make("li"), b = e.button = make("button", "clue");
  b.append(make("b", "", e.n), make("span", "", `${e.clue}\u00a0(${lengthOf(e)})`));
  b.addEventListener("click", () => go(e));
  li.append(b);
  $(`#${e.dir} ol`).append(li);
}

const word = () => here && here.words[dir];
const solved = e => e.cells.every(c => c.value === c.answer);

function label(cell) {
  const parts = Object.values(cell.words).map(e => `${e.n} ${e.dir}, square ${e.cells.indexOf(cell) + 1} of ${e.cells.length}`);
  cell.input.setAttribute("aria-label", parts.join("; "));
}

// Letters already on the page that the cursor has just jumped over. Someone typing
// the whole word will type them again, and they shouldn't land in the next gap.
let passed = [];
const lettersIn = cells => cells.flatMap(c => [...(c.value || "")]);

function enter(cell) {
  passed = [];
  if (cell !== here) setSqueeze(false);
  here = cell;
  if (!cell.words[dir]) dir = dir === "across" ? "down" : "across";
  cell.input.select();
  paint();
}

function turn() {
  const other = dir === "across" ? "down" : "across";
  if (here && here.words[other]) { dir = other; paint(); }
}

function go(e) {
  if (over) return;
  dir = e.dir;
  const cell = e.cells.find(c => !c.value) || e.cells.find(c => !c.locked) || e.cells[0];
  here = null;
  cell.input.focus({ preventScroll: innerWidth > 1020 });
  enter(cell);
  passed = lettersIn(e.cells.slice(0, e.cells.indexOf(cell)));
}

function step(cell, by) {
  const list = word().cells;
  for (let i = list.indexOf(cell) + by; list[i]; i += by) if (!list[i].locked) {
    list[i].input.focus();
    if (by > 0) passed = lettersIn(list.slice(list.indexOf(cell) + 1, i));
    return list[i];
  }
}

function put(cell, value) {
  if (cell.locked) return;
  cell.value = value === "SU" && cell.answer === "US" ? "US" : value;
  cell.input.value = cell.value;
  cell.el.classList.toggle("two", cell.value.length > 1);
}

function typed(cell, ev) {
  const got = (ev.data || cell.input.value).toUpperCase().replace(/[^A-Z]/g, "").slice(-1);
  if (!got) { put(cell, cell.input.value ? cell.value : ""); after(); return; }
  let owed = [];
  if (!squeezing && passed[0] === got) {
    // If the letter would do for the gap as well, use it there and expect it once more.
    const [first, ...rest] = passed;
    if (cell.answer !== got) {
      passed = rest;
      put(cell, cell.value || "");
      cell.input.select();
      return;
    }
    owed = [...rest, first];
  }
  if (squeezing && cell.value) {
    put(cell, cell.value.slice(0, 1) + got);
    setSqueeze(false);
  } else put(cell, got);
  after();
  if (!over && !word().done) {
    const list = word().cells;
    if (!step(cell, 1)) passed = lettersIn(list.slice(list.indexOf(cell) + 1));
    passed = [...owed, ...passed];
  }
  if (document.activeElement === cell.input) cell.input.select();
}

function keyed(cell, ev) {
  if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
  const move = { ArrowLeft: ["across", 0, -1], ArrowRight: ["across", 0, 1], ArrowUp: ["down", -1, 0], ArrowDown: ["down", 1, 0] }[ev.key];
  if (move) {
    ev.preventDefault();
    const [d, dr, dc] = move;
    if (cell.words[d] && dir !== d) { dir = d; paint(); return; }
    for (let r = cell.r + dr, c = cell.c + dc; r >= 0 && c >= 0 && r < SIZE && c < SIZE; r += dr, c += dc)
      if (at(r, c)) { if (at(r, c).words[d]) dir = d; at(r, c).input.focus(); return; }
  } else if (ev.key === "Backspace" && (!cell.value || cell.locked)) {
    ev.preventDefault();
    const back = step(cell, -1);
    if (back) { put(back, ""); after(); }
  } else if (ev.key === "Enter") { ev.preventDefault(); next(); }
  else if (ev.key === " ") { ev.preventDefault(); turn(); }
}

function next() {
  if (over) return;
  const from = word() ? ENTRIES.indexOf(word()) : -1;
  for (let i = 1; i <= ENTRIES.length; i++) {
    const e = ENTRIES[(from + i) % ENTRIES.length];
    if (!solved(e)) return go(e);
  }
}

function setSqueeze(on) {
  squeezing = on;
  $("#squeeze").setAttribute("aria-pressed", on);
}

// Locks any word that has come right. Returns true if one has.
function lock() {
  let any = false;
  for (const e of ENTRIES) {
    if (e.done || !solved(e)) continue;
    e.done = any = true;
    e.li.classList.add("solved");
    e.li.append(make("p", `reply say-${e.other}`, e.reply));
    for (const c of e.cells) {
      c.locked = true;
      c.input.readOnly = true;
      c.el.classList.add(e.dir[0]);
      if (c.answer.length > 1 && !c.el.classList.contains("shared")) {
        c.el.classList.add("shared");
        const pair = make("span", "pair");
        pair.append(make("span", "nell", c.answer[0]), make("span", "hugh", c.answer[1]));
        pair.setAttribute("aria-hidden", "true");
        c.el.append(pair);
      }
    }
  }
  return any;
}

// The letter still to go in, if a word is right except that its shared square holds only one of the two.
function leftOver(e) {
  const shared = e.cells.find(c => c.answer.length > 1);
  if (!shared || shared.value.length !== 1 || !shared.answer.includes(shared.value)) return "";
  return e.cells.every(c => c === shared || c.value === c.answer) ? shared.answer.replace(shared.value, "") : "";
}

function after() {
  const any = lock();
  save();
  if (ENTRIES.every(e => e.done)) finish(false);
  else paint();
  return any;
}

const line = ([who, text]) => {
  const p = make("p", "line");
  p.append(make("b", who, NAME[who]), make("span", `say-${who}`, text));
  return p;
};

function paint() {
  if (over) return;
  const e = word();
  for (const c of cells.values()) c.el.classList.toggle("word", !!e && e.cells.includes(c));
  for (const x of ENTRIES) x.button.classList.toggle("on", x === e);
  const now = $("#now");
  if (!e) { now.replaceChildren(make("p", "", "Pick a clue or a square, and type.")); return; }
  const p = make("p");
  p.append(make("b", e.setter, `${e.n} ${e.dir} `), `${e.clue}\u00a0(${lengthOf(e)})`);
  const lines = [p];
  if (e.done) lines.push(line([e.other, e.reply]));
  else if (leftOver(e)) lines.push(line(NUDGE(leftOver(e))));
  now.replaceChildren(...lines);
}

const wait = ms => new Promise(done => setTimeout(done, ms));

async function finish(quick) {
  over = true;
  const mine = ++run;
  document.activeElement?.blur();
  for (const c of cells.values()) c.el.classList.remove("word");
  for (const e of ENTRIES) e.button.classList.remove("on");
  $("#buttons").hidden = true;
  const now = $("#now");
  now.replaceChildren();
  // The last word solved gets its reply read before they start talking.
  if (!quick) await wait(1500);
  for (const l of ENDING) {
    if (mine !== run) return;
    now.append(line(l));
    if (!quick) await wait(1900);
  }
  if (mine !== run) return;
  // The title has changed too, so go back up to it.
  const change = () => { together(); if (!quick) scrollTo(0, 0); };
  if (!quick && !calm.matches && document.startViewTransition) {
    for (const e of ENTRIES) e.li.style.viewTransitionName = `${e.dir}-${e.n}`;
    $("#middle").style.viewTransitionName = "middle";
    document.startViewTransition(change);
  } else change();
}

function together() {
  const ol = $("#both ol");
  const inOrder = [...ENTRIES].sort((a, b) => a.n - b.n || a.dir.localeCompare(b.dir));
  ol.replaceChildren(...inOrder.map(e => {
    const li = make("li"), row = make("div", "clue");
    row.append(make("b", e.setter, `${e.n} ${e.dir}`), make("span", "", `${e.after}\u00a0(${lengthOf(e)})`));
    li.append(row);
    li.style.viewTransitionName = `${e.dir}-${e.n}`;
    return li;
  }));
  $("#across").hidden = $("#down").hidden = true;
  $("#both").hidden = false;
  $("#isnt").textContent = "Is";
  $("#intro").textContent = AFTERWARDS;
  document.body.classList.add("together");
}

function save() {
  try { localStorage.setItem(KEY, JSON.stringify([...cells].map(([k, c]) => [k, c.value]))); } catch {}
}

$("#next").addEventListener("click", next);
$("#squeeze").addEventListener("click", () => {
  if (!here) return;
  setSqueeze(!squeezing && !here.locked);
  here.input.focus();
});
$("#give").addEventListener("click", () => {
  if (!here) next();
  const wrong = c => c.value !== c.answer;
  const cell = wrong(here) ? here : word().cells.find(wrong);
  if (!cell) return;
  put(cell, cell.answer);
  if (!after()) step(cell, 1);
});
$("#again").addEventListener("click", () => {
  try { localStorage.removeItem(KEY); } catch {}
  location.reload();
});

for (const c of cells.values()) label(c);
try { for (const [k, v] of JSON.parse(localStorage.getItem(KEY)) || []) if (cells.has(k) && /^[A-Z]{0,2}$/.test(v)) put(cells.get(k), v); } catch {}
lock();
if (ENTRIES.every(e => e.done)) finish(true); else paint();
