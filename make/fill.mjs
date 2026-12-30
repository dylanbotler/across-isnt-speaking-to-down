// Looks for a filling of the 9x9 grid. usage: node fill.mjs WORDLIST FREQUENCIES [seconds]
import fs from 'node:fs';
const [,, dict, freq, secs = '60', topn = '16000'] = process.argv;
const ok = new Set(fs.readFileSync(dict, 'utf8').split(/\s+/).map(w => w.toUpperCase()));
const top = fs.readFileSync(freq, 'utf8').split('\n').slice(0, +topn).map(l => l.split(/\s/)[0].toUpperCase());
const good = new Set(`TEA EGO SAD OLD END BED CAT DOG PIE EAR EYE OWE SOB ROW RUG PEN INK BIN JAM HAT PET LIE LIP NAG NOD HUG OUR TWO YES NOT WET APE ASS OAF PIG RAT ICE HER HIM SHE OWN SIT MAT TIN EGG HOT COD EEL OAT NUT
TOAST SPOON SULKS STOVE SORRY TEARS ALONE LOVER HEART WRONG RIGHT ANGER DRAMA TRUCE PEACE SILLY NEVER APART ANKLE ONION ERASE SINCE SMOKE ALARM PANIC COMIC MUSIC MAGIC ATTIC TOXIC CHAIR CLOCK CRUMB CHEAP CHESS COUCH CREAM CRUST CURSE CLUES CABIN COACH SHOUT STEAL THIEF STOLE SNORE SOCKS DOORS SLAMS SPITE SCORN SWEAR SIGHS SAUCE SPARE STAMP STOOL SPACE SQUID TOWEL TITLE TWICE UNTIE UNCLE UNITE NOISE NOISY NIECE NURSE NIGHT ISSUE IDIOT INNER IDEAL IRATE TRUTH TASTE TEASE TEETH DRAIN DREAM DRINK DINER DITCH DWELL OLIVE OCEAN OFTEN ORDER OTHER OUGHT MARRY MOUTH MERCY MINUS METAL PASTE PIANO PLATE PROUD QUIET ROAST RADIO RINSE REPLY ELBOW EMPTY EVENT EXTRA EATEN EATER ENEMY ENTER ESSAY GRAVY GUILT GUEST HOTEL HONEY HOUSE LEAVE LEMON LEAST LATER LUNCH ANNOY AWFUL ADMIT AGREE ARGUE AUNTS ANGRY AISLE APRON ASIDE BLAME BREAD BURNT BROOM BRIDE BOAST DRAWS DOUBT ROMAN ROSES CARDS TRAIN TOOTH TOTAL
APOLOGISE STUBBORN SOMETIMES SANDWICH CROSSWORD MARMALADE HALLOWEEN DISHONEST DIFFERENT IMPATIENT IMPORTANT SCISSORS PRINCIPLE OFFENDING OBSTINATE ORCHESTRA ESSENTIAL EXPLOSION EXPENSIVE EXTENSION APARTMENT ADMISSION ASPARAGUS NIGHTMARE STATEMENT SPAGHETTI SENTIMENT SUSPICION SATELLITE TELEPHONE TELEGRAPH TREATMENT TEMPERATE BREAKFAST CHOCOLATE CIGARETTE COMPANION CORRECTLY INNOCENCE INSURANCE IGNORANCE INTERVENE NECESSARY NEWSPAPER NOSTALGIC ATTENTION BACHELORS ETIQUETTE EXCHANGES MISTAKES PENCILS OPERATION SEPARATED SEPARATES CANDLESTICK CARPENTER CUTTLEFISH`.split(/\s+/));
const bylen = {};
for (const n of [3, 5, 9]) bylen[n] = [...new Set([...top.filter(w => w.length === n && ok.has(w)), ...[...good].filter(w => w.length === n)])];
console.log(Object.entries(bylen).map(([n, l]) => n + ':' + l.length).join(' '));
const C = (r, c) => r * 9 + c;
let best = 0; const t0 = Date.now();
const pats = [[[0, 9]], [[0, 3], [4, 9]], [[0, 5], [6, 9]]];
while (Date.now() - t0 < secs * 1000) {
  const pick = () => { const x = Math.random(); return x < .16 ? 0 : x < .58 ? 1 : 2; };
  const mir = p => p === 0 ? 0 : 3 - p;
  const a = pick(), b = pick(), d = pick(), e = pick();
  const rows = { 0: a, 2: b, 6: mir(b), 8: mir(a) }, cols = { 0: d, 2: e, 6: mir(e), 8: mir(d) };
  const slots = [];
  for (const r in rows) for (const [s, t] of pats[rows[r]]) slots.push(Array.from({ length: t - s }, (_, i) => C(+r, s + i)));
  for (const c in cols) for (const [s, t] of pats[cols[c]]) slots.push(Array.from({ length: t - s }, (_, i) => C(s + i, +c)));
  const g = {};
  'DISC*SION'.split('').forEach((x, i) => g[C(4, i)] = x);
  'COMB*TION'.split('').forEach((x, i) => g[C(i, 4)] = x);
  let steps = 0; const used = {};
  const fits = s => bylen[s.length].filter(w => { for (let i = 0; i < w.length; i++) if (g[s[i]] && g[s[i]] !== w[i]) return false; return !used[w]; });
  const go = left => {
    if (!left.length) return true;
    if (++steps > 250) return false;
    let bi = 0, bf = null;
    for (let i = 0; i < left.length; i++) { const f = fits(left[i]); if (!f.length) return false; if (!bf || f.length < bf.length) { bf = f; bi = i; } }
    const s = left[bi], rest = left.filter((_, i) => i !== bi);
    bf = bf.map(w => [w, Math.random() + (good.has(w) ? .8 : 0)]).sort((x, y) => y[1] - x[1]).slice(0, 12);
    for (const [w] of bf) {
      const old = s.map(k => g[k]); s.forEach((k, i) => g[k] = w[i]); used[w] = 1;
      if (go(rest)) return true;
      s.forEach((k, i) => g[k] = old[i]); delete used[w];
    }
    return false;
  };
  if (!go(slots)) continue;
  const ws = Object.keys(used), sc = ws.filter(w => good.has(w)).length / ws.length + ws.length * .02;
  if (sc >= best - .02) {
    best = Math.max(best, sc);
    console.log(sc.toFixed(2), slots.map(s => s.map(k => g[k]).join('')).map(w => good.has(w) ? w : w.toLowerCase()).join(' '));
  }
}
