// Penalty Maths problem set: the original word problems + the 8 shared topics.
import { problem, options, R, pick } from './mathcore.js';
export { options };
export const TOPIC_IDS = ['word', 'add', 'sub', 'mul', 'div', 'mix', 'frac', 'pct', 'eq'];

const NAMES = { en: ['Alex', 'Mia', 'Sam', 'Leo', 'Ella', 'Max'], ru: ['Саша', 'Миша', 'Лена', 'Петя', 'Аня', 'Макс'] };
const THINGS = { en: ['football cards', 'stickers', 'marbles', 'goals', 'coins', 'tickets'], ru: ['футбольных карточек', 'наклеек', 'шариков', 'голов', 'монет', 'билетов'] };

// Word templates. Numbers appear in the text in the order used by `ex` (checked independently in tests).
function word(d, lang, rnd) {
  const L = lang === 'ru' ? 'ru' : 'en', who = pick(NAMES[L], rnd), th = pick(THINGS[L], rnd);
  const m = [20, 99, 999][d];
  const kinds = d === 0 ? ['more', 'left', 'three'] : ['more', 'left', 'three', 'packs', 'share'];
  const k = pick(kinds, rnd);
  let a, b, c, ans, q, why;
  if (k === 'more') { a = R(Math.ceil(m / 4), m - 2, rnd); b = R(2, Math.max(3, Math.min(m - a, d ? 60 : 9)), rnd); ans = a + b; why = `${a} + ${b} = ${ans}`;
    q = L === 'ru' ? `У ${who} ${th}: ${a}. Дали ещё ${b}. Сколько стало?` : `${who} has ${a} ${th} and gets ${b} more. How many now?`; }
  else if (k === 'left') { a = R(Math.ceil(m / 3), m, rnd); b = R(2, a - 1, rnd); ans = a - b; why = `${a} − ${b} = ${ans}`;
    q = L === 'ru' ? `Было ${th}: ${a}. ${b} отдали. Сколько осталось?` : `There are ${a} ${th}. ${b} are given away. How many are left?`; }
  else if (k === 'three') { a = R(2, Math.ceil(m / 2), rnd); b = R(2, Math.ceil(m / 4), rnd); c = R(2, Math.ceil(m / 4), rnd); ans = a + b + c; why = `${a} + ${b} + ${c} = ${ans}`;
    q = L === 'ru' ? `У ${who} ${th}: ${a}. Потом дали ${b}, потом ещё ${c}. Сколько всего?` : `${who} has ${a} ${th}, gets ${b}, then ${c} more. How many altogether?`; }
  else if (k === 'packs') { a = R(2, d === 2 ? 12 : 9, rnd); b = R(3, d === 2 ? 15 : 10, rnd); ans = a * b; why = `${a} × ${b} = ${ans}`;
    q = L === 'ru' ? `Купили пачки карточек: ${a} шт., в каждой по ${b}. Сколько карточек всего?` : `${who} buys ${a} packs with ${b} cards in each. How many cards?`; }
  else { b = R(2, d === 2 ? 9 : 6, rnd); ans = R(3, d === 2 ? 25 : 10, rnd); a = ans * b; why = `${a} ÷ ${b} = ${ans}`;
    q = L === 'ru' ? `Наклейки: ${a} шт. Их поровну делят друзья: ${b} чел. Сколько у каждого?` : `${a} stickers are shared equally by ${b} friends. How many each?`; }
  return { topic: 'word', kind: 'word-' + k, q, ans, why };
}

export function makeProblem(topic, d, lang = 'en', rnd = Math.random) {
  const p = topic === 'word' ? word(d, lang, rnd) : problem(topic, d, lang, rnd);
  p.opts = options(p.ans, 4, rnd);
  return p;
}
