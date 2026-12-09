// Alexander's Penalty Maths — a penalty shoot-out where the maths IS the aim:
// your kicks must hit the target with the right answer, and as keeper you dive to the answer the rival shoots at.
import { makeProblem, TOPIC_IDS } from './gen.js';
import { rampOrder } from './mathcore.js';

const GAME = 'penalty-maths';
const $ = id => document.getElementById(id);
const store = {
  get(k, d) { try { const v = localStorage.getItem(GAME + ':' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(GAME + ':' + k, JSON.stringify(v)); } catch (e) {} },
};
const LEVELS = ['easy', 'medium', 'hard'];
const STAGES = 4;

// ---------- text ----------
const TXT = {
  en: {
    kick: 'Matchday programme', t1: "Alexander's", t2: 'Penalty', t3: 'Maths',
    how: 'Five kicks each. Shoot at the number that answers the sum. When the rival steps up, dive to the answer he is aiming at.',
    cup: 'Cup run', stages: ['Group game', 'Quarter-final', 'Semi-final', 'Final'], won: 'Trophies',
    sheet: 'Team sheet', level: 'Level', keys: 'Mouse, touch or keys 1–4 · P pause',
    lv: [['Easy', 'Sunday league'], ['Medium', 'County cup'], ['Hard', 'Premier']],
    topics: { word: 'Word problems', add: 'Addition', sub: 'Subtraction', mul: 'Multiplication', div: 'Division', mix: 'Mixed', frac: 'Fractions', pct: 'Percentages', eq: 'Equations' },
    go: 'Kick off', soundOn: 'Sound on', soundOff: 'Sound off', pause: 'Pause', paused: 'Half-time', resume: 'Back on', menu: 'Menu',
    attack: 'Penalty', defend: 'Save it', you: 'Alexander · shoot at the answer', rival: n => `${n} · dive to the answer`, read: 'Read',
    goal: 'Goal!', saved: 'Saved', save: 'Great save!', scored: 'They score', streak: 'Streak',
    winT: (a, b) => `You win ${a}–${b}!`, loseT: (a, b) => `Lost ${a}–${b}`, drawT: (a, b) => `Draw ${a}–${b}`,
    winS: s => `Through to the next round of the cup${s ? ': ' + s : ''}.`, loseS: 'So close. Every save and every goal counts: try the same round again.', champ: 'Champions! The trophy is yours.',
    next: 'Next match', again: 'Replay', acc: 'Right answers', pts: 'Points', best: 'Best',
    rivals: ['Riverside', 'Hilltop Utd', 'Northgate', 'Harbour FC'], abbr: ['RIV', 'HIL', 'NOR', 'HAR'], me: 'ALX',
    bestL: s => `Best here: ${s} / 3 stars`, sudden: 'Sudden death', form: 'Form', wl: { w: 'W', l: 'L', d: 'D' }, noForm: 'No matches yet at this level', card: 'Striker · No. 7',
  },
  ru: {
    kick: 'Программа матча', t1: 'Пенальти', t2: 'Александра', t3: '',
    how: 'По пять ударов. Бей в число, которое отвечает на пример. Когда бьёт соперник — прыгай к ответу, куда он целится.',
    cup: 'Путь к кубку', stages: ['Группа', 'Четвертьфинал', 'Полуфинал', 'Финал'], won: 'Кубки',
    sheet: 'Состав', level: 'Уровень', keys: 'Мышь, касание или клавиши 1–4 · P пауза',
    lv: [['Легко', 'Дворовая лига'], ['Средне', 'Кубок области'], ['Сложно', 'Премьер-лига']],
    topics: { word: 'Задачи', add: 'Сложение', sub: 'Вычитание', mul: 'Умножение', div: 'Деление', mix: 'Вперемешку', frac: 'Дроби', pct: 'Проценты', eq: 'Уравнения' },
    go: 'Начать матч', soundOn: 'Звук вкл', soundOff: 'Звук выкл', pause: 'Пауза', paused: 'Перерыв', resume: 'Играть', menu: 'Меню',
    attack: 'Пенальти', defend: 'Отбей', you: 'Александр · бей в ответ', rival: n => `${n} · прыгай к ответу`, read: 'Прочитать',
    goal: 'Гол!', saved: 'Отбил', save: 'Сейв!', scored: 'Гол соперника', streak: 'Серия',
    winT: (a, b) => `Победа ${a}:${b}!`, loseT: (a, b) => `Поражение ${a}:${b}`, drawT: (a, b) => `Ничья ${a}:${b}`,
    winS: s => `Ты проходишь дальше${s ? ': ' + s : ''}.`, loseS: 'Чуть-чуть не хватило. Каждый гол и сейв на счету — сыграй этот матч ещё раз.', champ: 'Чемпион! Кубок твой.',
    next: 'Следующий матч', again: 'Переиграть', acc: 'Верных ответов', pts: 'Очки', best: 'Рекорд',
    rivals: ['Речники', 'Холм Юнайтед', 'Северные', 'Портовики'], abbr: ['РЕЧ', 'ХОЛ', 'СЕВ', 'ПОР'], me: 'АЛК',
    bestL: s => `Рекорд: ${s} / 3 звезды`, sudden: 'Серия до промаха', form: 'Форма', wl: { w: 'В', l: 'П', d: 'Н' }, noForm: 'На этом уровне ещё не играл', card: 'Нападающий · № 7',
  },
};

// ---------- settings (URL params skip the menu) ----------
const qs = new URLSearchParams(location.search);
let lang = ['ru', 'en'].includes(qs.get('lang')) ? qs.get('lang') : store.get('lang', 'en');
let topic = store.get('topic', 'word'); if (!TOPIC_IDS.includes(topic)) topic = 'word';
let level = store.get('level', 'easy'); if (!LEVELS.includes(level)) level = 'easy';
if (TOPIC_IDS.includes(qs.get('topic'))) topic = qs.get('topic');
if (LEVELS.includes(qs.get('level'))) level = qs.get('level');
const autostart = TOPIC_IDS.includes(qs.get('topic')) || LEVELS.includes(qs.get('level'));
let soundOn = store.get('sound', false);
const T = () => TXT[lang];

// ---------- audio (WebAudio, synthesised) ----------
let ac = null, noiseBuf = null;
function actx() {
  if (!soundOn) return null;
  try {
    if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    if (ac.state === 'suspended') ac.resume();
  } catch (e) { return null; }
  return ac;
}
function tone(f, t0, dur, type = 'sine', vol = .15, f2) {
  const a = actx(); if (!a) return;
  const o = a.createOscillator(), g = a.createGain(), t = a.currentTime + t0;
  o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + .05);
}
function noise(t0, dur, freq, vol = .2, q = .7) {
  const a = actx(); if (!a) return;
  const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), t = a.currentTime + t0;
  s.buffer = noiseBuf; s.loop = true; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
  g.gain.setValueAtTime(.001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(.15, dur / 3)); g.gain.exponentialRampToValueAtTime(.001, t + dur);
  s.connect(f).connect(g).connect(a.destination); s.start(t); s.stop(t + dur + .05);
}
const sfx = {
  kick() { tone(140, 0, .12, 'sine', .4, 50); noise(0, .08, 900, .25); },
  net() { noise(0, .35, 2500, .18, 1.5); },
  roar() { noise(0, 1.6, 700, .22, .4); noise(.05, 1.4, 1400, .1, .6); },
  groan() { noise(0, .9, 300, .16, .5); tone(220, 0, .5, 'triangle', .08, 150); },
  save() { tone(110, 0, .2, 'sine', .35, 60); noise(0, .1, 400, .25); },
  whistle() { tone(2100, 0, .32, 'square', .05, 2000); tone(2100, .4, .5, 'square', .05, 2050); },
  click() { tone(800, 0, .05, 'square', .05); },
};

// ---------- canvas & scene (virtual 1280x720) ----------
const cv = $('cv'); let ctx = cv.getContext('2d');
if (!ctx.roundRect) CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h) { this.rect(x, y, w, h); };
const VW = 1280, VH = 720;
let scale = 1, offX = 0, offY = 0, dpr = 1, bg = null;
const GOAL = { l: 380, r: 900, top: 262, base: 446 };
const SPOT = { x: 640, y: 592 };
const SLOTS = [{ x: 488, y: 322 }, { x: 792, y: 322 }, { x: 488, y: 402 }, { x: 792, y: 402 }];
const TR = 40;

function seeded(s) { return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function resize() {
  dpr = Math.min(window.devicePixelRatio || 1, lowQ ? 1 : 2);
  const w = innerWidth, h = innerHeight;
  cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
  scale = Math.min(w / VW, h / VH); offX = (w - VW * scale) / 2; offY = (h - VH * scale) / 2;
  bg = renderBG(w, h);
}
// static background, rendered once per resize: stands with crowd, ad boards, striped pitch, goal frame shadow
function renderBG(w, h) {
  const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height;
  const g = c.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0);
  const horizon = offY + 250 * scale, boards = offY + 286 * scale;
  // stands
  g.fillStyle = '#26303a'; g.fillRect(0, 0, w, horizon);
  const rnd = seeded(7), cols = ['#c8202b', '#f2eee3', '#c8202b', '#245c9e', '#e8a923', '#f2eee3', '#3a4651', '#c8202b'];
  const rowH = 15 * scale;
  for (let y = horizon - rowH * .6, r = 0; y > -rowH; y -= rowH, r++) {
    g.fillStyle = r % 2 ? '#1f2830' : '#2a343e'; g.fillRect(0, y - rowH * .5, w, rowH);
    for (let x = (r % 2) * 6 * scale; x < w; x += 12 * scale) {
      if (rnd() < .08) continue;
      g.fillStyle = cols[Math.floor(rnd() * cols.length)];
      g.fillRect(x, y - 3 * scale, 8 * scale, 7 * scale);
      g.fillStyle = '#e0b48c'; g.fillRect(x + 2 * scale, y - 8 * scale, 4 * scale, 5 * scale);
    }
  }
  // ad boards
  g.fillStyle = '#141414'; g.fillRect(0, horizon, w, boards - horizon);
  g.font = `700 ${22 * scale}px Oswald, Impact, sans-serif`; g.textBaseline = 'middle';
  const ads = lang === 'ru' ? ['ПЕНАЛЬТИ', '×  ÷  +  −', 'АЛЕКСАНДР 7', '%  ½  x'] : ['PENALTY MATHS', '×  ÷  +  −', 'ALEXANDER 7', '%  ½  x'];
  // boards run outwards from the goal so the goal frame never hides their text; behind the goal: plain boards
  const bw = 250 * scale, bh = boards - horizon - 8 * scale, by = horizon + 4 * scale, my = (horizon + boards) / 2;
  g.fillStyle = '#2a2a2a'; g.fillRect(offX + 360 * scale, by, 560 * scale, bh);
  g.textAlign = 'center';
  const board = (x, i) => { g.fillStyle = i % 2 ? '#c8202b' : '#f2eee3'; g.fillRect(x, by, bw, bh); g.fillStyle = i % 2 ? '#fff' : '#141414'; g.fillText(ads[i % 4], x + bw / 2, my); };
  for (let x = offX + 350 * scale - bw, i = 0; x + bw > 0; x -= 260 * scale, i++) board(x, i);
  for (let x = offX + 930 * scale, i = 2; x < w; x += 260 * scale, i++) board(x, i);
  g.textAlign = 'left';
  // pitch with perspective mowing stripes
  const vx = offX + 640 * scale, vy = offY - 900 * scale;
  g.fillStyle = '#1c5a33'; g.fillRect(0, boards, w, h - boards);
  g.save(); g.beginPath(); g.rect(0, boards, w, h - boards); g.clip();
  for (let i = -12; i < 12; i += 2) {
    const x1 = offX + (640 + i * 150) * scale, x2 = offX + (640 + (i + 1) * 150) * scale;
    g.fillStyle = '#21683b'; g.beginPath(); g.moveTo(vx, vy); g.lineTo(x1 + (x1 - vx) * 2, h + (h - vy) * 2); g.lineTo(x2 + (x2 - vx) * 2, h + (h - vy) * 2); g.closePath(); g.fill();
  }
  // grain
  const r2 = seeded(3);
  for (let i = 0; i < 1400; i++) { g.fillStyle = r2() < .5 ? '#ffffff0a' : '#0000000d'; g.fillRect(r2() * w, boards + r2() * (h - boards), 2, 2); }
  g.restore();
  // chalk lines
  g.setTransform(dpr * scale, 0, 0, dpr * scale, dpr * offX, dpr * offY);
  g.strokeStyle = '#eef2e6'; g.lineWidth = 5; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(-400, GOAL.base); g.lineTo(1680, GOAL.base); g.stroke();
  g.beginPath(); g.moveTo(270, GOAL.base); g.lineTo(150, 650); g.lineTo(1130, 650); g.lineTo(1010, GOAL.base); g.stroke();
  g.beginPath(); g.moveTo(-200, 760); g.lineTo(60, GOAL.base + 40); g.stroke();
  g.beginPath(); g.moveTo(1480, 760); g.lineTo(1220, GOAL.base + 40); g.stroke();
  g.fillStyle = '#eef2e6'; g.beginPath(); g.ellipse(SPOT.x, SPOT.y + 10, 9, 4, 0, 0, Math.PI * 2); g.fill();
  // goal shadow
  g.fillStyle = '#0000002a'; g.beginPath(); g.moveTo(GOAL.l, GOAL.base); g.lineTo(GOAL.r, GOAL.base); g.lineTo(GOAL.r - 20, GOAL.base + 14); g.lineTo(GOAL.l + 20, GOAL.base + 14); g.fill();
  return c;
}

// ---------- particles (pooled) ----------
const P = []; for (let i = 0; i < 260; i++) P.push({ on: false, x: 0, y: 0, vx: 0, vy: 0, life: 0, max: 1, c: '#fff', s: 4, rot: 0, vr: 0, g: 600 });
function emit(n, x, y, colors, sp = 300, up = 200, size = 6, grav = 600, life = 1.2) {
  for (const p of P) {
    if (n <= 0) break; if (p.on) continue; n--;
    const a = Math.random() * Math.PI * 2, v = Math.random() * sp;
    p.on = true; p.x = x; p.y = y; p.vx = Math.cos(a) * v; p.vy = Math.sin(a) * v - up; p.life = 0; p.max = life * (.6 + Math.random() * .6);
    p.c = colors[(Math.random() * colors.length) | 0]; p.s = size * (.5 + Math.random()); p.rot = Math.random() * 6; p.vr = (Math.random() - .5) * 14; p.g = grav;
  }
}

// ---------- match state ----------
let st = null; // current match
let phase = 'menu', paused = false;
let hover = -1, keySel = -1;
let shake = 0, hitstop = 0, clock = 0, last = 0;
let anim = null; // shot / dive animation
const kp = { x: 640, y: GOAL.base, rot: 0, reach: 0, side: 0 }; // keeper pose
const ball = { x: SPOT.x, y: SPOT.y, r: 15, spin: 0, sq: 1, hidden: false };
const net = { x: 0, y: 0, amt: 0 };

function newMatch() {
  const d = LEVELS.indexOf(level);
  const stage = cupStage();
  st = { d, stage, kick: 0, goalsA: 0, goalsB: 0, tallyA: [], tallyB: [], correct: 0, total: 0, streak: 0, best: 0, pts: 0, sudden: false };
  // 5+5 kicks plus sudden death (max 16): easier numbers first, harder later
  st.pool = rampOrder(Array.from({ length: 16 }, () => makeProblem(topic, d, lang)));
  phase = 'ready'; paused = false;
  $('menu').hidden = true; $('end').hidden = true; $('pause').hidden = true;
  ['bug', 'stage', 'tools', 'lower'].forEach(id => $(id).hidden = false);
  sfx.whistle();
  nextKick();
}
function cupKey() { return topic + '-' + level; }
function cupStage() { return Math.min(STAGES - 1, store.get('cup', {})[cupKey()] || 0); }

function nextKick() {
  const attack = st.kick % 2 === 0;
  st.p = st.pool.shift() || makeProblem(topic, st.d, lang);
  st.attack = attack; st.tries = 0;
  keySel = -1; hover = -1;
  ball.x = SPOT.x; ball.y = SPOT.y; ball.r = 15; ball.hidden = false; ball.sq = 1;
  kp.x = 640; kp.y = GOAL.base; kp.rot = 0; kp.reach = 0;
  net.amt = 0;
  phase = 'choose';
  drawHUD();
}

function drawHUD() {
  const t = T();
  $('nA').textContent = t.me; $('nB').textContent = t.abbr[st.stage];
  $('sc').textContent = `${st.goalsA}–${st.goalsB}`;
  const dots = (arr, n) => Array.from({ length: Math.max(5, n) }, (_, i) => `<b class="${arr[i] === 1 ? 'g' : arr[i] === 0 ? 'm' : ''}"></b>`).join('');
  const n = Math.max(st.tallyA.length, st.tallyB.length, 5);
  $('dA').innerHTML = dots(st.tallyA, n); $('dB').innerHTML = dots(st.tallyB, n);
  $('stage').textContent = `${t.stages[st.stage]} · ${t.rivals[st.stage]}${st.sudden ? ' · ' + t.sudden : ''}`;
  const tag = $('tag'); tag.textContent = st.attack ? t.attack : t.defend; tag.classList.toggle('def', !st.attack);
  $('who').textContent = st.attack ? t.you : t.rival(t.rivals[st.stage]);
  const txt = $('txt'); txt.textContent = st.p.q; txt.classList.toggle('long', st.p.q.length > 22);
  $('why').hidden = true; $('read').textContent = t.read;
  drawStreak();
}
function drawStreak() {
  const s = $('streak');
  if (st.streak >= 2) { s.hidden = false; s.innerHTML = `${T().streak} <b>×${st.streak}</b> · ${st.pts}`; s.classList.remove('bump'); void s.offsetWidth; s.classList.add('bump'); }
  else { s.hidden = st.pts === 0; s.innerHTML = `${T().pts} ${st.pts}`; }
}
let bannerT = 0;
function banner(text, cls = '') {
  const b = $('bannerT'); b.textContent = text; b.className = cls;
  $('banner').classList.add('on'); clearTimeout(bannerT); bannerT = setTimeout(() => $('banner').classList.remove('on'), 1300);
}

// ---------- input ----------
function toVirtual(cx, cy) { return { x: (cx - offX) / scale, y: (cy - offY) / scale }; }
function slotAt(x, y) { for (let i = 0; i < 4; i++) { const s = SLOTS[i]; if ((x - s.x) ** 2 + (y - s.y) ** 2 < (TR + 14) ** 2) return i; } return -1; }
cv.addEventListener('pointermove', e => { const v = toVirtual(e.clientX, e.clientY); hover = slotAt(v.x, v.y); cv.style.cursor = hover >= 0 && phase === 'choose' ? 'pointer' : 'default'; });
cv.addEventListener('pointerdown', e => {
  if (phase === 'wait') { advance(); return; }
  const v = toVirtual(e.clientX, e.clientY); const i = slotAt(v.x, v.y);
  if (i >= 0) choose(i);
});
addEventListener('keydown', e => {
  if (phase === 'menu') { if (e.key === 'Enter') { e.preventDefault(); $('bGo').click(); } return; }
  if (e.key === 'p' || e.key === 'P' || e.key === 'Escape' || e.key === 'з' || e.key === 'З') { if (phase !== 'end') setPause(!paused); return; }
  if (paused) return;
  if (phase === 'wait' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); advance(); return; }
  if (phase !== 'choose') return;
  if (e.key >= '1' && e.key <= '4') { choose(+e.key - 1); return; }
  const mv = { ArrowLeft: [0, 0, 2, 2], ArrowRight: [1, 1, 3, 3], ArrowUp: [0, 1, 0, 1], ArrowDown: [2, 3, 2, 3] }[e.key];
  if (mv) { e.preventDefault(); keySel = keySel < 0 ? 0 : mv[keySel]; }
  if ((e.key === 'Enter' || e.key === ' ') && keySel >= 0) { e.preventDefault(); choose(keySel); }
});

function choose(i) {
  if (phase !== 'choose' || paused) return;
  const p = st.p, right = p.opts[i] === p.ans, ansSlot = p.opts.indexOf(p.ans);
  phase = 'anim'; st.total++; if (right) st.correct++;
  if (st.attack) {
    // you shoot at slot i; keeper guesses: if you are right he dives the wrong way
    const dive = right ? (ansSlot % 2 === 0 ? ansSlot + 1 : ansSlot - 1) : i;
    anim = { kind: 'shot', t: 0, to: i, dive, right };
  } else {
    // rival shoots at the true answer; your keeper dives to slot i
    anim = { kind: 'save', t: 0, to: ansSlot, dive: i, right };
  }
}

function resolve() {
  const a = anim, t = T();
  if (a.kind === 'shot') {
    st.tallyA.push(a.right ? 1 : 0);
    if (a.right) { st.goalsA++; }
  } else {
    st.tallyB.push(a.right ? 0 : 1);
    if (!a.right) st.goalsB++;
  }
  if (a.right) {
    st.streak++; st.best = Math.max(st.best, st.streak);
    st.pts += 100 * (st.d + 1) * Math.min(st.streak, 5);
    hitstop = .09; shake = a.kind === 'shot' ? 14 : 9;
    const s = SLOTS[a.to];
    if (a.kind === 'shot') { net.x = s.x; net.y = s.y; net.amt = 1; emit(90, s.x, s.y, ['#c8202b', '#f2eee3', '#e8a923'], 520, 260, 9, 500, 1.6); banner(t.goal); sfx.net(); sfx.roar(); }
    else { emit(40, kp.x, kp.y - 60, ['#e8a923', '#f2eee3'], 300, 150, 7); banner(t.save, 'blue'); sfx.save(); sfx.roar(); }
    flashes = 1.4;
  } else {
    st.streak = 0; shake = 6;
    if (a.kind === 'shot') { banner(t.saved, 'ink'); sfx.save(); sfx.groan(); }
    else { const s = SLOTS[a.to]; net.x = s.x; net.y = s.y; net.amt = 1; banner(t.scored, 'ink'); sfx.net(); sfx.groan(); }
    $('why').hidden = false; $('why').textContent = st.p.why;
  }
  drawHUD(); $('why').hidden = a.right; if (!a.right) $('why').textContent = st.p.why;
  st.kick++;
  phase = 'wait'; waitT = a.right ? 1.5 : 4.5;
}
let waitT = 0, flashes = 0;
function advance() {
  if (phase !== 'wait') return;
  const done = matchOver();
  if (done) return finish();
  nextKick();
}
function matchOver() {
  const a = st.tallyA.length, b = st.tallyB.length;
  if (a !== b) return false; // rival still to kick
  if (a < 5) return false;
  if (st.goalsA !== st.goalsB) return true;
  if (a >= 8) return true; // long sudden death ends in a draw
  st.sudden = true; return false;
}
function finish() {
  phase = 'end';
  const t = T(), acc = st.correct / Math.max(1, st.total);
  const stars = acc >= .9 ? 3 : acc >= .7 ? 2 : acc >= .4 ? 1 : 0;
  const win = st.goalsA > st.goalsB, lose = st.goalsA < st.goalsB;
  const bestStars = store.get('stars', {}); const prev = bestStars[cupKey()] || 0;
  if (stars > prev) { bestStars[cupKey()] = stars; store.set('stars', bestStars); }
  const bestPts = store.get('bestPts', {}); const prevPts = bestPts[cupKey()] || 0;
  if (st.pts > prevPts) { bestPts[cupKey()] = st.pts; store.set('bestPts', bestPts); }
  let sub = lose ? t.loseS : '';
  if (win) {
    const cup = store.get('cup', {}); const stage = st.stage;
    if (stage >= STAGES - 1) { const tro = store.get('trophies', []); if (!tro.includes(cupKey())) { tro.push(cupKey()); store.set('trophies', tro); } cup[cupKey()] = 0; sub = t.champ; }
    else { cup[cupKey()] = stage + 1; sub = t.winS(t.stages[stage + 1]); }
    store.set('cup', cup);
    emit(200, 640, 200, ['#c8202b', '#f2eee3', '#e8a923'], 700, 300, 10, 400, 2.4); sfx.roar(); sfx.whistle();
  }
  if (!win && !lose) sub = t.loseS;
  const forms = store.get('form', {}); const fl = (forms[cupKey()] || []).concat(win ? 'w' : lose ? 'l' : 'd').slice(-6); forms[cupKey()] = fl; store.set('form', forms);
  $('eT').textContent = win ? t.winT(st.goalsA, st.goalsB) : lose ? t.loseT(st.goalsA, st.goalsB) : t.drawT(st.goalsA, st.goalsB);
  $('eS').textContent = sub;
  $('endStars').innerHTML = [0, 1, 2].map(i => starSVG(i < stars)).join('');
  $('eStat').innerHTML = `<div>${t.acc}<b>${st.correct}/${st.total}</b></div><div>${t.pts}<b>${st.pts}</b></div><div>${t.best}<b>${Math.max(prevPts, st.pts)}</b></div><div>${t.streak}<b>×${st.best}</b></div>`;
  $('bNext').textContent = win ? t.next : t.again; $('bAgain').textContent = t.again; $('bAgain').hidden = !win;
  $('bMenu2').textContent = t.menu;
  setTimeout(() => { $('end').hidden = false; $('bNext').focus(); }, win ? 900 : 300);
  try { window.parent.postMessage({ type: 'rts-game-result', game: GAME, topic, level, correct: st.correct, total: st.total, stars }, '*'); } catch (e) {}
}
const starSVG = on => `<svg viewBox="0 0 24 24"><path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7-6.2-3.7-6.2 3.7 1.6-7L2 9.2l7.1-.6z" fill="${on ? '#e8a923' : 'none'}" stroke="#141414" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
const trophySVG = `<svg viewBox="0 0 30 40"><path d="M7 4h16v8a8 8 0 0 1-16 0z" fill="#e8a923" stroke="#141414" stroke-width="1.5"/><path d="M7 7H3a4 4 0 0 0 4 6M23 7h4a4 4 0 0 1-4 6" fill="none" stroke="#141414" stroke-width="1.5"/><rect x="13" y="20" width="4" height="8" fill="#e8a923" stroke="#141414" stroke-width="1.5"/><rect x="8" y="28" width="14" height="6" fill="#141414"/></svg>`;

// ---------- drawing ----------
const OUT = '#141414';
function person(x, y, kit, facing, pose = 0, s = 1) {
  // y = feet. facing: 'back' (striker seen from behind) or 'front' (keeper). pose: run phase 0..1
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.lineWidth = 3; ctx.strokeStyle = OUT; ctx.lineJoin = 'round';
  const leg = Math.sin(pose * Math.PI * 2) * 10;
  // legs
  ctx.fillStyle = kit.sock;
  ctx.beginPath(); ctx.roundRect(-16 + leg * .3, -46, 12, 46, 4); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.roundRect(4 - leg * .3, -46, 12, 46, 4); ctx.fill(); ctx.stroke();
  ctx.fillStyle = OUT; ctx.fillRect(-18 + leg * .3, -6, 15, 6); ctx.fillRect(3 - leg * .3, -6, 15, 6);
  // shorts
  ctx.fillStyle = kit.shorts; ctx.beginPath(); ctx.roundRect(-20, -66, 40, 26, 5); ctx.fill(); ctx.stroke();
  // shirt
  ctx.fillStyle = kit.shirt; ctx.beginPath(); ctx.roundRect(-24, -116, 48, 54, 9); ctx.fill(); ctx.stroke();
  // arms
  ctx.beginPath(); ctx.roundRect(-34, -112, 11, 38, 5); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.roundRect(23, -112, 11, 38, 5); ctx.fill(); ctx.stroke();
  if (facing === 'back') {
    ctx.fillStyle = kit.num; ctx.font = '700 30px Oswald, Impact, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(kit.n, 0, -86);
    if (kit.name) { ctx.font = '700 9px Oswald, Impact, sans-serif'; ctx.fillText(kit.name, 0, -106); }
  } else { ctx.fillStyle = kit.num; ctx.fillRect(-24, -96, 48, 6); }
  // head
  ctx.fillStyle = '#e8b48a'; ctx.beginPath(); ctx.arc(0, -132, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = kit.hair;
  if (facing === 'back') { ctx.beginPath(); ctx.arc(0, -134, 15, Math.PI * .95, Math.PI * 2.05); ctx.lineTo(15, -128); ctx.lineTo(-15, -128); ctx.fill(); }
  else { ctx.beginPath(); ctx.arc(0, -137, 15, Math.PI, Math.PI * 2); ctx.fill(); ctx.fillStyle = OUT; ctx.fillRect(-7, -133, 4, 4); ctx.fillRect(3, -133, 4, 4); }
  ctx.restore();
}
const KIT = {
  alex: { shirt: '#c8202b', shorts: '#f2eee3', sock: '#c8202b', num: '#f2eee3', n: '7', name: 'ALEXANDER', hair: '#5a3518' },
  rival: { shirt: '#3b82c4', shorts: '#1b2c44', sock: '#3b82c4', num: '#f2eee3', n: '9', name: '', hair: '#1a1a1a' },
  keepA: { shirt: '#e8a923', shorts: '#141414', sock: '#e8a923', num: '#141414', hair: '#5a3518' },
  keepB: { shirt: '#2f8f5b', shorts: '#141414', sock: '#2f8f5b', num: '#141414', hair: '#2a2a2a' },
};
function keeper(kit) {
  ctx.save(); ctx.translate(kp.x, kp.y); ctx.rotate(kp.rot); ctx.translate(-kp.x, -kp.y);
  person(kp.x, kp.y, kit, 'front', 0, 1.05);
  // gloves
  const gy = kp.y - 120 - kp.reach * 20;
  ctx.fillStyle = '#f2eee3'; ctx.strokeStyle = OUT; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(kp.x - 40 - kp.reach * 10, gy, 9, 0, 7); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(kp.x + 40 + kp.reach * 10, gy, 9, 0, 7); ctx.fill(); ctx.stroke();
  ctx.restore();
}
function drawGoal() {
  const { l, r, top, base } = GOAL;
  // net (bulges where the ball hits)
  ctx.strokeStyle = '#ffffffaa'; ctx.lineWidth = 1.5;
  const bul = (x, y) => { if (net.amt <= 0) return 0; const d = Math.hypot(x - net.x, y - net.y); return Math.max(0, 1 - d / 120) * 18 * net.amt; };
  ctx.beginPath();
  for (let x = l + 6; x <= r - 6; x += 16) { for (let y = top + 6; y <= base; y += 10) { const b = bul(x, y); const px = x + (x - net.x) * b * .01, py = y - b * .4; if (y === top + 6) ctx.moveTo(px, py); else ctx.lineTo(px, py); } }
  for (let y = top + 6; y <= base; y += 16) { for (let x = l + 6; x <= r - 6; x += 10) { const b = bul(x, y); const px = x + (x - net.x) * b * .01, py = y - b * .4; if (x === l + 6) ctx.moveTo(px, py); else ctx.lineTo(px, py); } }
  ctx.stroke();
  // posts
  ctx.fillStyle = '#f7f7f2'; ctx.strokeStyle = OUT; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.rect(l - 10, top - 10, r - l + 20, 12); ctx.rect(l - 10, top - 10, 12, base - top + 10); ctx.rect(r - 2, top - 10, 12, base - top + 10); ctx.fill(); ctx.stroke();
}
function drawTargets() {
  if (!st || !st.p) return;
  const p = st.p, show = phase === 'choose' || phase === 'anim' || phase === 'wait';
  if (!show) return;
  for (let i = 0; i < 4; i++) {
    const s = SLOTS[i], v = p.opts[i];
    const active = phase === 'choose' && (hover === i || keySel === i);
    const isAns = v === p.ans, reveal = phase === 'wait';
    const wob = phase === 'choose' ? Math.sin(clock * 2 + i * 1.7) * 3 : 0;
    const r = TR * (active ? 1.12 : 1);
    ctx.save(); ctx.translate(s.x, s.y + wob);
    ctx.lineWidth = 3; ctx.strokeStyle = OUT;
    ctx.fillStyle = reveal && isAns ? '#2a9d55' : active ? '#e8a923' : '#f2eee3';
    ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = st.attack ? '#c8202b' : '#245c9e'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, 0, r - 7, 0, 7); ctx.stroke();
    ctx.fillStyle = reveal && isAns ? '#fff' : OUT;
    const fs = String(v).length > 3 ? 24 : 32;
    ctx.font = `700 ${fs}px Oswald, Impact, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(v, 0, 2);
    if (phase === 'choose') { ctx.fillStyle = OUT; ctx.fillRect(-r - 4, -r - 4, 20, 20); ctx.fillStyle = '#fff'; ctx.font = '700 14px Oswald, sans-serif'; ctx.fillText(i + 1, -r + 6, -r + 7); }
    ctx.restore();
  }
}
function drawBall() {
  if (ball.hidden) return;
  ctx.save(); ctx.translate(ball.x, ball.y);
  // shadow on the grass
  const groundY = anim && anim.kind ? lerp(SPOT.y, GOAL.base, Math.min(1, anim.fly || 0)) - ball.y : 0;
  ctx.fillStyle = '#00000040'; ctx.beginPath(); ctx.ellipse(0, groundY + ball.r * .9, ball.r * 1.1, ball.r * .35, 0, 0, 7); ctx.fill();
  ctx.scale(1 / ball.sq, ball.sq); ctx.rotate(ball.spin);
  ctx.fillStyle = '#fbfbf7'; ctx.strokeStyle = OUT; ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.arc(0, 0, ball.r, 0, 7); ctx.fill(); ctx.stroke();
  ctx.fillStyle = OUT; ctx.beginPath();
  for (let k = 0; k < 5; k++) { const a = k / 5 * Math.PI * 2 - Math.PI / 2; ctx.lineTo(Math.cos(a) * ball.r * .38, Math.sin(a) * ball.r * .38); } ctx.fill();
  ctx.restore();
}
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => 1 - (1 - t) * (1 - t);

function update(dt) {
  clock += dt;
  if (flashes > 0) flashes -= dt;
  if (net.amt > 0) net.amt = Math.max(0, net.amt - dt * 1.6);
  if (phase === 'wait') { waitT -= dt; if (waitT <= 0) advance(); }
  if (phase === 'choose') { kp.x = 640 + Math.sin(clock * 1.3) * 26; kp.rot = 0; kp.reach = 0; }
  if (anim && phase === 'anim') {
    const a = anim; a.t += dt;
    const run = .38, fly = .5;
    // striker run-up (seen from behind)
    a.run = Math.min(1, a.t / run);
    if (a.t >= run && !a.kicked) { a.kicked = true; sfx.kick(); emit(14, SPOT.x, SPOT.y + 10, ['#2c7a46', '#5b3a1e', '#1c5a33'], 160, 120, 5, 700, .7); shake = 3; }
    if (a.t >= run) {
      a.fly = Math.min(1, (a.t - run) / fly);
      const tgt = SLOTS[a.to]; const f = ease(a.fly);
      ball.x = lerp(SPOT.x, tgt.x, f) + Math.sin(f * Math.PI) * (tgt.x < 640 ? -40 : 40);
      ball.y = lerp(SPOT.y, tgt.y, f) - Math.sin(f * Math.PI) * 60;
      ball.r = lerp(15, 10, f); ball.spin += dt * 18;
    }
    // keeper dive starts slightly after the kick
    const kd = Math.max(0, Math.min(1, (a.t - run - .05) / .36));
    const dv = SLOTS[a.dive];
    kp.x = lerp(640, 640 + (dv.x - 640) * .82, ease(kd)); kp.y = lerp(GOAL.base, GOAL.base - (dv.y < 370 ? 70 : 25), Math.sin(kd * Math.PI / 2));
    kp.rot = (dv.x < 640 ? -1 : 1) * ease(kd) * (dv.y < 370 ? 1.15 : 1.4); kp.reach = ease(kd);
    if (a.fly >= 1 && !a.done) {
      a.done = true;
      const caught = (a.kind === 'shot' && !a.right) || (a.kind === 'save' && a.right);
      if (caught) { ball.sq = 1.4; ball.x = SLOTS[a.to].x; ball.y = SLOTS[a.to].y; }
      resolve();
    }
  }
  if (ball.sq > 1) ball.sq = Math.max(1, ball.sq - dt * 3);
  // particles
  for (const p of P) { if (!p.on) continue; p.life += dt; if (p.life > p.max) { p.on = false; continue; } p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .99; p.rot += p.vr * dt; }
  shake = Math.max(0, shake - dt * 40);
}

function render() {
  const w = cv.width, h = cv.height;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(bg, 0, 0);
  const sx = shake ? (Math.random() - .5) * shake : 0, sy = shake ? (Math.random() - .5) * shake : 0;
  ctx.setTransform(dpr * scale, 0, 0, dpr * scale, dpr * (offX + sx * scale), dpr * (offY + sy * scale));
  // camera flashes in the crowd after big moments
  if (flashes > 0) { ctx.fillStyle = '#ffffff'; for (let i = 0; i < 10; i++) { const x = (Math.sin(i * 91.7 + clock * 7) * .5 + .5) * 1280, y = (Math.cos(i * 37.1 + clock * 5) * .5 + .5) * 230; ctx.fillRect(x, y, 5, 5); } }
  drawGoal();
  const playing = st && phase !== 'menu';
  const attack = playing ? st.attack : true;
  if (playing) keeper(attack ? KIT.keepB : KIT.keepA);
  drawTargets();
  // striker from behind, left of the ball
  const runT = anim && phase === 'anim' ? anim.run : (phase === 'wait' ? 1 : 0);
  const sxp = lerp(566, 618, runT || 0), syp = lerp(648, 626, runT || 0);
  drawBall();
  person(sxp, syp, attack ? KIT.alex : KIT.rival, 'back', runT ? clock * 3 : 0, 1);
  // aim line while choosing (attack): dotted from ball to hovered target
  const tgt = phase === 'choose' ? (hover >= 0 ? hover : keySel) : -1;
  if (tgt >= 0) {
    ctx.setLineDash([6, 10]); ctx.lineDashOffset = -clock * 40; ctx.strokeStyle = attack ? '#f2eee3' : '#9cc6f0'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(SPOT.x, SPOT.y); ctx.quadraticCurveTo((SPOT.x + SLOTS[tgt].x) / 2 + (SLOTS[tgt].x < 640 ? -40 : 40), (SPOT.y + SLOTS[tgt].y) / 2 - 60, SLOTS[tgt].x, SLOTS[tgt].y); ctx.stroke(); ctx.setLineDash([]);
  }
  for (const p of P) { if (!p.on) continue; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = 1 - p.life / p.max; ctx.fillStyle = p.c; ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); ctx.restore(); }
  ctx.globalAlpha = 1;
}

// ---------- loop with auto low-quality ----------
let lowQ = false, slowT = 0;
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
  if (dt > 1 / 40) slowT += dt; else slowT = Math.max(0, slowT - dt);
  if (!lowQ && slowT > 3) { lowQ = true; resize(); }
  if (!paused) {
    if (hitstop > 0) hitstop -= dt; else update(dt);
  }
  render();
  requestAnimationFrame(frame);
}

// ---------- menu ----------
function icon(on) { return on ? '<svg viewBox="0 0 20 20"><path d="M3 7h4l5-4v14l-5-4H3z" fill="currentColor"/><path d="M14 6a5 5 0 0 1 0 8" stroke="currentColor" stroke-width="2" fill="none"/></svg>' : '<svg viewBox="0 0 20 20"><path d="M3 7h4l5-4v14l-5-4H3z" fill="currentColor"/><path d="M14 7l5 6M19 7l-5 6" stroke="currentColor" stroke-width="2"/></svg>'; }
function drawSound() {
  const t = T();
  $('bSound').innerHTML = icon(soundOn) + `<span>${soundOn ? t.soundOn : t.soundOff}</span>`;
  $('bSound2').innerHTML = soundOn ? t.soundOn : t.soundOff;
}
function drawMenu() {
  const t = T(); document.documentElement.lang = lang; document.title = lang === 'ru' ? 'Пенальти Александра' : "Alexander's Penalty Maths";
  $('mKick').textContent = t.kick; $('mT1').textContent = t.t1; $('mT2').textContent = t.t2; $('mT3').textContent = t.t3; $('mHow').textContent = t.how;
  $('mCup').textContent = `${t.cup} · ${t.topics[topic]} · ${t.lv[LEVELS.indexOf(level)][0]}`;
  const stg = cupStage();
  $('cupline').innerHTML = t.stages.map((s, i) => `<div class="${i < stg ? 'done' : i === stg ? 'now' : ''}">${s}</div>`).join('');
  const tro = store.get('trophies', []);
  $('shelf').innerHTML = tro.length ? tro.slice(0, 12).map(() => trophySVG).join('') + `<small>${t.won}: ${tro.length}</small>` : '';
  $('mSheet').textContent = t.sheet; $('bLang').textContent = lang === 'en' ? 'RU' : 'EN';
  $('topics').innerHTML = TOPIC_IDS.map((k, i) => `<button class="row ${k === topic ? 'on' : ''}" data-t="${k}"><span class="n">${i + 1}</span>${t.topics[k]}${tro.some(x => x.startsWith(k + '-')) ? '<svg class="tr" viewBox="0 0 30 40">' + trophySVG.slice(trophySVG.indexOf('>') + 1) : ''}</button>`).join('');
  $('mLevel').textContent = t.level;
  const bs = store.get('stars', {})[cupKey()] || 0;
  $('best').textContent = t.bestL(bs);
  $('levels').innerHTML = LEVELS.map((k, i) => `<button class="lv ${k === level ? 'on' : ''}" data-l="${k}"><b>${t.lv[i][0]}</b><span>${t.lv[i][1]}</span></button>`).join('');
  $('bGo').textContent = t.go; $('mKeys').textContent = t.keys;
  const form = store.get('form', {})[cupKey()] || [];
  const bp = store.get('bestPts', {})[cupKey()] || 0;
  $('mForm').textContent = t.form;
  $('form').innerHTML = (form.length ? form.slice(-6).map(r => `<b class="${r}">${t.wl[r]}</b>`).join('') : `<span>${t.noForm}</span>`) + (bp ? `<em>${t.best}: ${bp}</em>` : '');
  drawSticker();
  $('topics').querySelectorAll('[data-t]').forEach(b => b.onclick = () => { topic = b.dataset.t; store.set('topic', topic); sfx.click(); drawMenu(); });
  $('levels').querySelectorAll('[data-l]').forEach(b => b.onclick = () => { level = b.dataset.l; store.set('level', level); sfx.click(); drawMenu(); });
  drawSound();
  $('pT').textContent = t.paused; $('bRes').textContent = t.resume; $('bMenu').textContent = t.menu;
  $('bPause').querySelector('span').textContent = t.pause;
}
function drawSticker() {
  const c = $('sticker'); if (!c) return; const g = c.getContext('2d'); const k = 2; c.width = 180 * k; c.height = 230 * k;
  g.setTransform(k, 0, 0, k, 0, 0); g.fillStyle = '#c8202b'; g.fillRect(0, 0, 180, 230);
  g.fillStyle = '#d93a44'; for (let i = -4; i < 10; i++) { g.beginPath(); g.moveTo(i * 30, 0); g.lineTo(i * 30 + 15, 0); g.lineTo(i * 30 + 95, 230); g.lineTo(i * 30 + 80, 230); g.fill(); }
  ctxSwap(g, () => person(90, 200, { ...KIT.alex, shirt: '#f2eee3', num: '#c8202b', sock: '#f2eee3', shorts: '#141414' }, 'front', 0, 1.2));
  g.fillStyle = '#141414'; g.fillRect(0, 196, 180, 34); g.fillStyle = '#fff'; g.font = '700 17px Oswald, Impact, sans-serif'; g.textBaseline = 'middle';
  g.fillText('ALEXANDER', 10, 207); g.font = '600 11px Oswald, Impact, sans-serif'; g.fillStyle = '#e8a923'; g.fillText(T().card.toUpperCase(), 10, 222);
}
function ctxSwap(g, fn) { const keep = ctx; ctx = g; try { fn(); } finally { ctx = keep; } }
function toMenu() {
  phase = 'menu'; paused = false; st = null; anim = null;
  ['bug', 'stage', 'tools', 'lower', 'streak', 'pause', 'end'].forEach(id => $(id).hidden = true);
  $('menu').hidden = false; drawMenu(); $('bGo').focus();
}
function setPause(on) {
  if (phase === 'menu' || phase === 'end') return;
  paused = on; $('pause').hidden = !on;
  if (on) { $('pS').textContent = `${T().topics[topic]} · ${T().lv[LEVELS.indexOf(level)][0]} · ${st.goalsA}–${st.goalsB}`; $('bRes').focus(); if ('speechSynthesis' in window) speechSynthesis.cancel(); }
}
function speak(text) {
  try {
    if (!('speechSynthesis' in window)) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/−/g, ' minus ').replace(/×/g, ' times ').replace(/÷/g, ' divided by ').replace(/(\d+)\/(\d+)/g, '$1 over $2'));
    u.lang = lang === 'ru' ? 'ru-RU' : 'en-GB'; u.rate = .9; speechSynthesis.speak(u);
  } catch (e) {}
}

$('bGo').onclick = () => { actx(); newMatch(); };
$('bLang').onclick = () => { lang = lang === 'en' ? 'ru' : 'en'; store.set('lang', lang); bg = renderBG(innerWidth, innerHeight); drawMenu(); };
$('bSound').onclick = $('bSound2').onclick = () => { soundOn = !soundOn; store.set('sound', soundOn); drawSound(); sfx.click(); };
$('bPause').onclick = () => setPause(true);
$('bRes').onclick = () => setPause(false);
$('bMenu').onclick = toMenu; $('bMenu2').onclick = toMenu;
$('bNext').onclick = () => newMatch(); $('bAgain').onclick = () => { newMatch(); };
$('read').onclick = () => st && speak(st.p.q);
addEventListener('resize', resize);
document.addEventListener('visibilitychange', () => { if (document.hidden && st && phase !== 'end' && !paused) setPause(true); });

resize(); drawMenu();
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { bg = renderBG(innerWidth, innerHeight); });
if (autostart) newMatch(); else $('bGo').focus();
requestAnimationFrame(t => { last = t; frame(t); });
// test hook: lets automated checks read the current problem
window.__pm = { get state() { return { phase, attack: st && st.attack, opts: st && st.p && st.p.opts, ans: st && st.p && st.p.ans, goals: st && [st.goalsA, st.goalsB] }; }, choose };
