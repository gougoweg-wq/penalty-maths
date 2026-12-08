// node test/gen.test.mjs — independent check: recompute every answer from the DISPLAYED text only.
import { makeProblem, TOPIC_IDS } from '../gen.js';
const num = s => (s.match(/\d+/g) || []).map(Number);
function solveText(q) {
  let m;
  if ((m = q.match(/^(\d+) \+ (\d+)$/))) return +m[1] + +m[2];
  if ((m = q.match(/^(\d+) − (\d+)$/))) return +m[1] - +m[2];
  if ((m = q.match(/^(\d+) × (\d+)$/))) return +m[1] * +m[2];
  if ((m = q.match(/^(\d+) ÷ (\d+)$/))) return +m[1] / +m[2];
  if ((m = q.match(/^(\d+)\/(\d+) (?:of|от) (\d+)$/))) return +m[3] / +m[2] * +m[1];
  if ((m = q.match(/^(\d+)% (?:of|от) (\d+)$/))) return +m[2] * +m[1] / 100;
  if (q.includes('=')) { // brute force the equation
    const f = q.replace(/−/g, '-').replace(/÷/g, '/').replace(/(\d)x/g, '$1*x').replace(/(\d)\(/g, '$1*(');
    const [l, r] = f.split('='); const fn = new Function('x', `return (${l}) - (${r})`);
    const roots = []; for (let x = 0; x <= 20000; x++) if (Math.abs(fn(x)) < 1e-9) roots.push(x);
    return roots.length === 1 ? roots[0] : NaN;
  }
  // word problems: decide the operation from the wording
  const n = num(q);
  if (/more|ещё|Дали ещё/.test(q) && !/then|потом/.test(q)) return n[0] + n[1];
  if (/then|потом/.test(q)) return n[0] + n[1] + n[2];
  if (/given away|отдали/.test(q)) return n[0] - n[1];
  if (/packs|пачки/.test(q)) return n[0] * n[1];
  if (/shared|делят/.test(q)) return n[0] / n[1];
  return NaN;
}
let n = 0, fails = 0;
for (const lang of ['en', 'ru']) for (const t of TOPIC_IDS) for (const d of [0, 1, 2]) {
  let ex;
  for (let i = 0; i < 600; i++) {
    const p = makeProblem(t, d, lang); n++; ex = p;
    const v = solveText(p.q);
    const bad = !Number.isInteger(p.ans) || p.ans < 0 || v !== p.ans || p.opts.length !== 4 || new Set(p.opts).size !== 4 || !p.opts.includes(p.ans) || p.opts.some(o => o < 0) || !p.why.includes(String(p.ans));
    if (bad) { fails++; if (fails < 15) console.log('FAIL', lang, t, d, JSON.stringify(p), 'recomputed', v); }
  }
  if (lang === 'en') console.log(t.padEnd(5), d, '|', ex.q, '=', ex.ans, '|', ex.why);
}
console.log(fails ? `FAIL ${fails}/${n}` : `OK ${n} problems`);
process.exit(fails ? 1 : 0);
