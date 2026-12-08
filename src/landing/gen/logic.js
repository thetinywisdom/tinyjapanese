/* eslint-disable */
// @ts-nocheck
// Generated from the landing page canvas (Round 11): the page's state and behaviour.
// Hand-edited since: suDone sends the sign-up (sendSignup) before it says "You're on the list".
import { sendSignup } from '../signup'
export default function makeLogic(DCLogic) {
var DK_AREAS = [["kanji", "kanji lesson", ["The Komichi lesson teaching the kanji 日: day; sun, its readings and an example sentence.", "The Komichi lesson teaching the kanji 月: month; moon, its readings and an example sentence.", "The Komichi lesson teaching the kanji 木: tree; wood, its readings and an example sentence."]], ["verb", "verb form lesson", ["The Komichi lesson teaching the polite form of ru-verbs: drop る, then add ます, as in 食べる to 食べます.", "The Komichi lesson teaching the polite form of u-verbs: change the last sound to the い row, then add ます.", "The Komichi lesson teaching the polite forms of する and 来る: します and 来ます."]], ["grammar", "grammar lesson", ["The Komichi lesson teaching 〜です, is, am, are (polite), with how it's built and example sentences.", "The Komichi lesson teaching 〜ではありません, is not (polite), with how it's built and example sentences.", "The Komichi lesson teaching 〜でした, was, were (polite), with how it's built and example sentences."]]];
var LV_STAIR = [{"text": "あ", "level": "Hiragana", "options": ["o", "a", "me"], "answer": "a", "romaji": "a"}, {"text": "カ", "level": "Katakana", "options": ["ra", "ka", "wa"], "answer": "ka", "romaji": "ka"}, {"text": "毎日", "level": "N5", "options": ["まいあさ", "まいにち", "なんにち"], "answer": "まいにち", "meaning": "every day"}, {"text": "運動", "level": "N4", "options": ["うんてん", "うんどう", "うんよう"], "answer": "うんどう", "meaning": "exercise"}, {"text": "情報", "level": "N3", "options": ["じょうほう", "じょうぶ", "しょうほう"], "answer": "じょうほう", "meaning": "information"}, {"text": "構造", "level": "N2", "options": ["こうそう", "こうぞく", "こうぞう"], "answer": "こうぞう", "meaning": "structure"}, {"text": "曖昧", "level": "N1", "options": ["あいまい", "えいまい", "あいみ"], "answer": "あいまい", "meaning": "vague"}];
var LV_N = 7, LV_SIZE = 96, LV_DX = 115, LV_DY = 31, LV_T = 72, LV_K = 34 / 96, LV_START_MAX = 6;
var LV_WM = { left: -149.25, top: 114, nameLeft: -22.75, nameWidth: 172 }, LV_NAME_H = (172 * 1563) / 6903;
var LV_TOTALS = { kana: 208, N5: 79, N4: 166, N3: 367, N2: 363, N1: 1037 };
var LV_START_OF = ['kana', 'kana', 'N5', 'N4', 'N3', 'N2', 'N1'];
var LV_SAMPLES = { kana: 'あいうえお', N5: '一二三四五', N4: '習計研究試', N3: '政経議論際', N2: '竹虫林森玉', N1: '刀弓汽里分' };
var LV_TITLES = ['You’ve learned your first kana', 'You can read hiragana', 'You can read kana', 'You can read N5 words', 'You can read N4 words', 'You can read N3 words', 'You can read N2 words', 'You can read N1 words'];

function toKanaLite(s) {
  var t = (s || '').trim().toLowerCase().replace(/[\s。、.,!?]+$/g, '');
  var kata = 'ァ'.charCodeAt(0), kataEnd = 'ヶ'.charCodeAt(0);
  var out = '';
  for (var i = 0; i < t.length; i++) { var c = t.charCodeAt(i); out += (c >= kata && c <= kataEnd) ? String.fromCharCode(c - 96) : t[i]; }
  var map = { nichi: 'にち', niti: 'にち', hi: 'ひ', bi: 'び', ka: 'か', jitsu: 'じつ', jitu: 'じつ' };
  return map[out] || out;
}

var MODE = 'gap';
var GN = {"FW": 358, "S": 44, "SC": 0.82, "GAP": 4, "DS": 0.78, "COLS": 7, "ROWS": 3, "N": 20, "FS": 20, "R": 12, "DIM": [2, 50], "SY": 40, "CY": 112, "HY": 170, "FH": 168};
var GW = {"FW": 520, "S": 52, "SC": 1, "GAP": 6, "DS": 0.78, "COLS": 10, "ROWS": 3, "N": 30, "FS": 24, "R": 14, "DIM": [0, 52, 104], "SY": 44, "CY": 124, "HY": 194, "FH": 188};
var G = GN;
var SENT = [{"chars": "日本語を勉強します", "words": [["日本語", "にほんご", 0, 3], ["勉強", "べんきょう", 4, 2]], "meaning": "I study Japanese.", "gap": 3, "chips": ["に", "を", "が"]}, {"chars": "図書館で勉強します", "words": [["図書館", "としょかん", 0, 3], ["勉強", "べんきょう", 4, 2]], "meaning": "I study at the library.", "gap": 3, "chips": ["を", "に", "で"]}, {"chars": "友達と話します", "words": [["友達", "ともだち", 0, 2], ["話", "はな", 3, 1]], "meaning": "I talk with a friend.", "gap": 2, "chips": ["と", "を", "で"]}];
var POOL = ["日", "を", "し", "に", "書", "友", "話", "本", "勉", "ま", "が", "館", "達", "山", "語", "強", "す", "図", "で", "と", "川", "火", "水", "木", "金", "月", "学", "生", "先", "年"];
var KANA = "ぁあぃいぅうぇえぉおかがきぎくぐけげこごさざしじすずせぜそぞただちぢっつづてでとどなにぬねのはばぱひびぴふぶぷへべぺほぼぽまみむめもゃやゅゆょよらりるれろわをん";
var TH = {"page": "var(--lp-page)", "card": "var(--lp-card)", "soft": "var(--lp-soft)", "stack": "var(--lp-stack)", "ink": "var(--lp-ink)", "muted": "var(--lp-muted)", "line": "var(--lp-line)", "input": "var(--lp-input)", "m": "var(--lp-m)", "onm": "var(--lp-onm)", "lf": "var(--lp-lf)", "band": "var(--lp-band)", "bandInk": "var(--lp-bandInk)", "bandMuted": "var(--lp-bandMuted)", "bandLine": "var(--lp-bandLine)"};
var INIT = {};

function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function isKana(ch) { return KANA.indexOf(ch) >= 0; }

function hintGeo(s) { var tx = (G.FW / 2 - (G.S + 24)) * s.fsc, ty = Math.round((G.CY + G.S) * s.fsc + 8), bw = Math.round(G.FW * s.fsc), tw = s.htw || 232, tl = (bw - tw) / 2, ax = Math.max(2, Math.round(tl + 16)), ttop = ty + 40;
  var aw = Math.max(8, Math.round(tx - ax)), ah = ttop - 2 - ty, L = 0, px = 0, py = ah;
  for (var k = 1; k <= 24; k++) { var u = k / 24, v = 1 - u, x = 3 * v * u * u * aw + u * u * u * aw, y = v * v * v * ah + 3 * v * v * u * 0.45 * ah + 3 * v * u * u * 0.8 * ah; L += Math.hypot(x - px, y - py); px = x; py = y; }
  return { ax: ax, ay: ty, aw: aw, ah: ah, hx: Math.round(tx - 9), hy: ty - 2, ty: ttop, len: Math.ceil(L) + 4 }; }
function pitch() { return G.S * G.SC + G.GAP; }
// box top-left for a tile whose VISUAL box (after scale sc, about its centre) has centre x cx and top vy
function box(cx, vy, sc) { return { x: cx - G.S / 2, y: vy - G.S * (1 - sc) / 2 }; }
function slotCx(k, n) { return G.FW / 2 + pitch() * (k - (n - 1) / 2); }
function rowCounts(total, rows) { var out = [], left = total; for (var r = 0; r < rows; r++) { var c = Math.ceil(left / (rows - r)); out.push(c); left -= c; } return out; }
function layout(st) {
  var sent = SENT[st.round], chars = sent.chars.split(''), n = chars.length;
  var used = {}, slotOf = {}, rnd = rng(st.cyc * 7919 + 13);
  for (var k = 0; k < n; k++) {
    for (var i = 0; i < G.N; i++) if (!used[i] && POOL[i] === chars[k]) { used[i] = 1; slotOf[i] = k; break; }
  }
  var cells = []; for (var c = 0; c < G.COLS * G.ROWS; c++) cells.push(c);
  for (var c2 = cells.length - 1; c2 > 0; c2--) { var j = Math.floor(rnd() * (c2 + 1)); var tmp = cells[c2]; cells[c2] = cells[j]; cells[j] = tmp; }
  var cw = G.FW / G.COLS, chh = G.FH / G.ROWS;
  var out = POOL.slice(0, G.N).map(function (chr, i) {
    var cell = cells[i % cells.length], cx = cell % G.COLS, cy = Math.floor(cell / G.COLS);
    var x = cx * cw + cw / 2 - G.S / 2 + (rnd() - .5) * (cw - G.S) * 0.9, y = cy * chh + chh / 2 - G.S / 2 + (rnd() - .5) * (chh - G.S) * 0.9;
    x = Math.max(4, Math.min(G.FW - G.S - 4, x)); y = Math.max(4, Math.min(G.FH - G.S - 4, y));
    return { i: i, ch: chr, kind: 'free', x: x, y: y, r: (rnd() - .5) * 24, s: 1, d: 0, slot: -1, wave: cx + cy };
  });
  if (st.phase !== 'build') return { tiles: out, n: n, sent: sent };
  var gapTile = -1, choices = [], dims = [];
  out.forEach(function (t) {
    if (t.i in slotOf) {
      t.slot = slotOf[t.i];
      if (MODE === 'gap' && t.slot === sent.gap) { gapTile = t.i; return; }
      var b = box(slotCx(t.slot, n), G.SY, G.SC); t.kind = 'sent'; t.x = b.x; t.y = b.y; t.r = 0; t.s = G.SC; t.d = Math.round(480 * (1 - Math.pow(0.82, t.slot)));
    }
  });
  out.forEach(function (t) {
    if (t.kind === 'sent') return;
    if (MODE === 'gap' && (t.i === gapTile || (sent.chips.indexOf(t.ch) >= 0 && choices.every(function (c) { return out[c].ch !== t.ch; })))) choices.push(t.i);
    else dims.push(t.i);
  });
  if (MODE === 'gap') {
    choices.sort(function (a, b) { return sent.chips.indexOf(out[a].ch) - sent.chips.indexOf(out[b].ch); });
    var cp = G.S + 24;
    choices.forEach(function (ci, k) { var t = out[ci]; var b = box(G.FW / 2 + cp * (k - (choices.length - 1) / 2), G.CY, 1); t.kind = 'choice'; t.x = b.x; t.y = b.y; t.r = 0; t.s = 1; t.d = 420 + k * 40; });
    if (st.bad >= 0 && !st.placed && out[st.bad] && out[st.bad].kind === 'choice') { var tb = out[st.bad], bb = box(slotCx(sent.gap, n), G.SY, G.SC); tb.x = bb.x; tb.y = bb.y; tb.r = 0; tb.s = G.SC; tb.bad = true; }
    if (st.placed) { var t = out[gapTile]; var b = box(slotCx(sent.gap, n), G.SY, G.SC); t.kind = 'sent'; t.x = b.x; t.y = b.y; t.r = 0; t.s = G.SC; t.d = 0; t.placed = true; }
  }
  // leftovers: same column pitch as the sentence, rows centred, no tilt
  var counts = rowCounts(dims.length, G.DIM.length), di = 0, mess = rng(st.cyc * 104729 + 7);
  G.DIM.forEach(function (vy, r) {
    for (var k = 0; k < counts[r]; k++) {
      var t = out[dims[di++]]; t.kind = 'dim'; t.s = 0.86; t.d = 120 + Math.round(260 * (1 - Math.pow(0.8, t.wave)));
    }
  });
  return { tiles: out, n: n, sent: sent, gapTile: gapTile };
}
function hitBlank(x, y) {
  var els = document.elementsFromPoint ? document.elementsFromPoint(x, y) : [];
  for (var i = 0; i < els.length; i++) { if (els[i].getAttribute && els[i].getAttribute('data-blank') === '1') return true; }
  return false;
}

class Component extends DCLogic {
  constructor(a, b) { super(a, b); this.state = Object.assign({ su: 'email', suEmail: '',  dk: [0, 1, 2].map(function () { return { top: 0, tk: 0, slot: 0, oid: 0, outs: [null, null, null] }; }), lvx: { k: 'w' }, lvPicks: {}, lvBurst: null, lvTk: 0, lvOk: 0, lvSc: 1,demoPhase: 'teach', demoText: '', demoNote: '', demoTyped: '', demoBurst: 0, joined: false, lv: -1, copied: false, ls: 'teach',phase: 'scatter', round: 0, cyc: 0, entered: false, landed: false, placed: false, wrong: null, drag: -1, dx: 0, dy: 0, over: false, hop: 0, burst: 0, wig: 0, touched: false, busy: false, done: false, wf: (window.innerWidth >= 1024 || window.innerWidth >= 584), fsc: Math.min(1, ((window.innerWidth >= 1024 || window.innerWidth >= 584) ? 1 : (window.innerWidth - 32) / 358)), }, INIT); }


  demoAsk() { this.setState({ demoPhase: 'ask' }); this.focusSoon('#demoIn'); }
  demoType(e) { this.setState({ demoText: e.target.value }); }
  demoCheck() {
    var raw = this.state.demoText; var k = toKanaLite(raw);
    if (!k) return;
    if (k === 'にち') { this.setState({ demoPhase: 'done', demoNote: '', demoBurst: this.state.demoBurst + 1 }); this.focusSoon('#demoDone5'); return; }
    if (k === 'ひ' || k === 'び' || k === 'じつ') { this.setState({ demoNote: 'other', demoTyped: raw, demoText: '' }); return; }
    this.setState({ demoNote: 'miss', demoTyped: raw, demoText: '' });
  }
  demoAgain() { this.setState({ demoPhase: 'teach', demoText: '', demoNote: '', demoTyped: '' }); this.focusSoon('#demoStart5'); }

  join(first) { var all = document.querySelectorAll('input[type=email]'); var el = first ? all[0] : document.querySelector('#join input[type=email]'); if (el && !el.checkValidity()) { el.reportValidity(); return; } if (el && !el.value) { el.focus(); return; } this.setState({ joined: true }); this.focusSoon('#joined5'); }
  reveal() {
    if (!window.IntersectionObserver) return;
    document.documentElement.classList.add('rvon');
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.setAttribute('data-rv', 'on'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -10% 0px' });
    document.querySelectorAll('[data-rv="1"]').forEach(function (el) { io.observe(el); });
  }

  lsGo(step, sel) { this.setState({ ls: step }); this.focusSoon(sel || '#lesson .hot6'); }
  focusSoon(sel) { setTimeout(function () { var el = document.querySelector(sel); if (el) el.focus({ preventScroll: true }); }, 60); }
  copy() { var u = location.href.split('#')[0]; try { navigator.clipboard && navigator.clipboard.writeText(u); } catch (e) {} this.setState({ copied: true }); clearTimeout(this._ct); var me = this; this._ct = setTimeout(function () { me.setState({ copied: false }); }, 2000); }

  lvTitleOf(s) { if (s.k === 's') return s.i === 0 ? 'How do you read this?' : 'And this one?'; if (s.k === 't') return 'Let’s learn this one'; var m = this.lvMiss(s); return m === null ? null : LV_TITLES[m]; }
  lvStep(s) { return (s.k === 's' || s.k === 't' || s.k === 'r') ? s.i : s.k === 'done' ? LV_N : null; }
  lvMiss(s) { return s.k === 'r' ? s.i : s.k === 'done' ? LV_N : null; }
  lvGo(next, extra) {
    var t0 = this.lvTitleOf(this.state.lvx), t1 = this.lvTitleOf(next);
    var up = Object.assign({ lvx: next }, extra || {});
    if (t1 !== t0) up.lvTk = this.state.lvTk + 1;
    if (next.k === 's' && (this.state.lvx.k !== 's' || this.state.lvx.i !== next.i)) up.lvOk = this.state.lvOk + 1;
    this.setState(up);
    var me = this; setTimeout(function () { var h = document.querySelector('#level .lvfocus'); if (h && me.state.lvx.k !== 'w') h.focus({ preventScroll: true }); }, 30);
  }
  lvBackOf(s) { switch (s.k) { case 's': return s.i === 0 ? { k: 'f' } : { k: 's', i: s.i - 1 }; case 't': return { k: 's', i: s.i }; case 'r': return { k: 't', i: s.i }; case 'done': return { k: 's', i: LV_N - 1 }; } return null; }
  lvAnswer(i, o) {
    var picks = Object.assign({}, this.state.lvPicks); picks[i] = o;
    if (o !== LV_STAIR[i].answer) return this.lvGo({ k: 't', i: i }, { lvPicks: picks });
    this.lvGo(i + 1 < LV_N ? { k: 's', i: i + 1 } : { k: 'done' }, { lvPicks: picks, lvBurst: { k: i + 1, id: this.state.lvBurst ? this.state.lvBurst.id + 1 : 1 } });
  }
  lvToForm() { var el = document.querySelectorAll('input[type=email]')[0]; if (!el) return; el.scrollIntoView({ behavior: 'smooth', block: 'center' }); setTimeout(function () { el.focus({ preventScroll: true }); }, 450); }
  lvMeasure() { var col = document.querySelector('#level .lvcol10'); if (!col) return; var w = Math.min(390, (window.innerHeight - 48) * 0.46209, col.clientWidth); var sc = Math.max(0.5, w / 390); if (Math.abs(sc - this.state.lvSc) > 0.001) this.setState({ lvSc: sc }); }
  lvWatch() {
    var me = this; this.lvMeasure(); window.addEventListener('resize', function () { me.lvMeasure(); });
    var el = document.querySelector('#level'); if (!el) return;
    var go = function () { if (me.state.lvx.k !== 'w' || me._lvWelcomed) return; me._lvWelcomed = true; setTimeout(function () { if (me.state.lvx.k === 'w') me.setState({ lvx: { k: 'f' } }); }, 900); };
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) { this.setState({ lvx: { k: 'f' } }); return; }
    if (!window.IntersectionObserver) { go(); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { go(); io.disconnect(); } }); }, { threshold: 0.35 });
    io.observe(el.querySelector('.lvcol10') || el);
  }
  lvSeeded(seed) { var a = seed; return function () { a |= 0; a = (a + 0x6d2b79f5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  lvBurstParts(k) {
    var rnd = this.lvSeeded(7 * k), pick = function (xs) { return xs[Math.floor(rnd() * xs.length)]; }, between = function (a, b) { return a + rnd() * (b - a); };
    var CONF = ['var(--mastered)', 'var(--learning-fill)', 'var(--learning)'], cy = LV_T + LV_SIZE / 2, out = [];
    out.push({ cls: 'p ring rounded-[26px]', st: 'left:-48px;top:' + (cy - 48) + 'px;width:96px;height:96px;box-shadow:0 0 0 2px var(--mastered);animation:tj-stair-ring ' + (360 + 40 * k) + 'ms cubic-bezier(.23,1,.32,1) both' });
    var sparks = [0, 0, 4, 6, 8, 8, 10, 10][k];
    for (var j = 0; j < sparks; j++) out.push({ cls: 'p spark rounded-[2px] bg-mastered', st: 'left:-1.5px;top:' + (cy - 6) + 'px;width:3px;height:12px;--a:' + ((360 / sparks) * j + (sparks === 4 ? 22 : 0)) + 'deg;animation:tj-stair-spark ' + (380 + 20 * k) + 'ms cubic-bezier(.23,1,.32,1) both' });
    var pop = [0, 0, 0, 0, 8, 14, 22, 0][k], reach = [0, 0, 0, 0, 70, 100, 130, 0][k];
    for (var q = 0; q < pop; q++) {
      var ang = (between(-160, -20) * Math.PI) / 180, dist = between(0.5, 1) * reach, w = pick([8, 10, 12]);
      var bg = pick(CONF), dx = Math.round(Math.cos(ang) * dist * 1.4), up = Math.round(Math.sin(ang) * dist), fall = Math.round(between(60, 140)), r = Math.round(between(-540, 540)), dl = Math.round(between(0, 80));
      out.push({ cls: 'p rounded-[2px]', st: 'left:' + (-w / 2) + 'px;top:' + (cy - 4) + 'px;width:' + w + 'px;height:' + Math.round(w * 0.45) + 'px;background:' + bg + ';--dx:' + dx + 'px;--up:' + up + 'px;--fall:' + fall + 'px;--r:' + r + 'deg;animation:tj-stair-pop 900ms cubic-bezier(.2,.6,.35,1) ' + dl + 'ms both' });
    }
    if (k >= 6) out.push({ cls: 'p rounded-full', st: 'left:-160px;top:' + (cy - 160) + 'px;width:320px;height:320px;background:radial-gradient(closest-side,color-mix(in oklab,var(--mastered) 22%,transparent),transparent);animation:tj-stair-glow 900ms ease-out both' });
    return out;
  }
  lvRainParts() {
    var rnd = this.lvSeeded(49), pick = function (xs) { return xs[Math.floor(rnd() * xs.length)]; }, between = function (a, b) { return a + rnd() * (b - a); };
    var CONF = ['var(--mastered)', 'var(--learning-fill)', 'var(--learning)'], out = [];
    for (var j = 0; j < 36; j++) {
      var w = pick([8, 10, 12, 14]), left = between(0, 97).toFixed(1), bg = pick(CONF), sway = Math.round(between(-40, 40)), r = Math.round(between(-720, 720)), du = Math.round(between(1500, 2400)), dl = Math.round(between(0, 500));
      out.push({ cls: 'p rounded-[2px]', st: 'left:' + left + '%;top:-24px;width:' + w + 'px;height:' + Math.round(w * 0.45) + 'px;background:' + bg + ';--sway:' + sway + 'px;--r:' + r + 'deg;animation:tj-stair-rain ' + du + 'ms cubic-bezier(.3,.1,.6,1) ' + dl + 'ms both' });
    }
    return out;
  }
  lvVals() {
    var s = this.state.lvx, burst = this.state.lvBurst, me = this, V = {};
    var n = this.lvStep(s), miss = this.lvMiss(s), home = miss === null ? null : Math.min(miss, LV_START_MAX);
    var quiz = n !== null, p = home !== null ? home : Math.min(n === null ? 0 : n, LV_N - 1);
    var lead = s.k === 'done' ? 900 : 60, wave = {}; wave[p - 2] = 0; wave[p - 1] = 40; wave[p] = 80; wave[p + 1] = 110; wave[p + 2] = 130;
    var welcome = s.k === 'w', EASE = 'cubic-bezier(.32,.72,0,1)', POP = 'cubic-bezier(.34,1.56,.64,1)', K = LV_K, WM = LV_WM;
    V.lvCont = s.k === 'w' ? 'transform:translate(' + (WM.left + LV_SIZE * K * 0.5) + 'px,' + (WM.top - K * LV_T) + 'px) scale(' + K + ');transition:transform 520ms ' + EASE + ' 260ms'
      : s.k === 'f' ? 'transform:translate(' + (-LV_DX) + 'px,22px);transition:transform 560ms ' + EASE + ' 60ms' : 'transform:none;transition:transform 480ms ' + EASE + ' 80ms';
    V.lvGlide = 'transform:' + (welcome ? 'translateY(108px)' : 'none') + ';transition:transform 520ms ' + EASE + ' 260ms';
    var hopFrom = burst && burst.k >= 5 ? Math.max(0, Math.min(burst.k, LV_N - 1) - 3) : null;
    var dash = 'border-width:' + (welcome ? (1.5 / K) + 'px' : '1.5px') + ';transition:border-width 560ms ' + EASE + ' 60ms';
    for (var i = 0; i < LV_N; i++) {
      var delay = quiz ? lead + (wave[i] !== undefined ? wave[i] : (i > p ? 130 : 0)) : 0;
      var mastered = n !== null && i < n, current = n === i && s.k === 's', learning = n === i && (s.k === 't' || s.k === 'r'), ringed = home === i;
      V['lvS' + i + 'o'] = 'left:' + (-LV_SIZE / 2 + LV_DX * i) + 'px;top:' + (LV_T - LV_DY * i) + 'px;translate:' + (quiz ? (-LV_DX * p) + 'px 0' : '0 0') + ';opacity:' + (i >= 3 && !quiz ? 0 : 1) + ';transition:translate 460ms cubic-bezier(.3,.7,.4,1) ' + delay + 'ms, opacity 300ms ease-out';
      V['lvS' + i + 'y'] = 'transform:translateY(' + (quiz ? LV_DY * p : 0) + 'px);transition:transform 460ms cubic-bezier(.36,-1.15,.6,1) ' + delay + 'ms';
      V['lvS' + i + 'flip'] = 'transform:' + (welcome ? 'none' : 'rotateY(180deg)') + ';transition:transform 560ms cubic-bezier(.77,0,.175,1) ' + (welcome ? 0 : 420 + 120 * i) + 'ms';
      V['lvS' + i + 'dash'] = dash;
      V['lvS' + i + 'cw'] = 'opacity:' + (current ? 1 : 0) + ';transition:opacity 160ms ease-out ' + (current ? 140 : 0) + 'ms';
      V['lvS' + i + 'cf'] = 'transform:' + (current ? 'none' : 'scale(.88)') + ';transition:transform 320ms ' + POP + ' ' + (current ? 140 : 0) + 'ms';
      V['lvS' + i + 'lw'] = 'opacity:' + (learning ? 1 : 0) + ';transition:opacity 160ms ease-out';
      V['lvS' + i + 'mw'] = 'opacity:' + (mastered ? 1 : 0) + ';transition:opacity 160ms ease-out';
      V['lvS' + i + 'hop'] = (hopFrom !== null && burst && i >= hopFrom && i < burst.k) ? 'animation:tj-stair-hop' + (burst.k % 2 ? '' : '-b') + ' 520ms ease-out ' + (620 + 70 * (i - hopFrom)) + 'ms both' : '';
      V['lvS' + i + 'mf'] = 'transform:' + (mastered ? 'none' : 'scale(.9)') + ';transition:transform 280ms ' + POP;
      V['lvS' + i + 'lab'] = 'opacity:' + (mastered || learning ? 1 : 0) + ';transition:opacity 200ms ease-out 200ms';
      V['lvS' + i + 'ring'] = 'opacity:' + (ringed ? 1 : 0) + ';transition:opacity 200ms ease-out ' + (ringed ? lead + 560 : 0) + 'ms';
    }
    var NH = LV_NAME_H;
    V.lvWm = 'left:' + ((WM.nameLeft - (WM.left + LV_SIZE * K * 0.5)) / K) + 'px;top:' + ((WM.top + LV_SIZE * K - NH - (WM.top - K * LV_T)) / K) + 'px;width:' + (WM.nameWidth / K) + 'px;height:' + (NH / K) + 'px;opacity:' + (welcome ? 1 : 0) + ';transition:' + (welcome ? 'opacity 220ms ease-out 500ms' : 'opacity 120ms ease-out');
    var title = this.lvTitleOf(s), tk = this.state.lvTk % 2;
    V.lvTitleA = !!title && tk === 0; V.lvTitleB = !!title && tk === 1; V.lvTitleText = title || '';
    V.lvNotW = s.k !== 'w'; V.lvF = s.k === 'f'; V.lvAsk = s.k === 's'; V.lvT = s.k === 't';
    var res = miss === null ? null : { start: LV_START_OF[home], title: LV_TITLES[miss] };
    V.lvR = !!res; V.lvRKana = !!res && res.start === 'kana'; V.lvRMore = !!res && res.start !== 'kana';
    var ok = this.state.lvOk % 2; V.lvOptsA = s.k === 's' && ok === 0; V.lvOptsB = s.k === 's' && ok === 1;
    var step = n !== null && n < LV_N ? LV_STAIR[n] : LV_STAIR[0];
    V.lvWord = step.text; V.lvAnswer = step.answer; V.lvMeaning = step.meaning || ''; V.lvRomaji = step.romaji || ''; V.lvLevel = step.level;
    V.lvTWord = !!step.meaning; V.lvTKana = !step.meaning;
    V.lvOptions = s.k === 's' ? step.options.map(function (o) {
      var picked = me.state.lvPicks[s.i] === o, kana = !!step.romaji;
      var cls = 'tj-stair-option flex h-13 items-center justify-center rounded-2xl ' + (picked ? '' : 'bg-card ') + 'text-xl text-foreground ' + (picked ? '' : 'shadow-[inset_0_0_0_1px_var(--border)] ') + 'outline-none focus-visible:ring-[3px] focus-visible:ring-ring ' + (kana ? 'font-bold' : 'font-jp font-medium') + (picked ? ' relative bg-primary/10 shadow-[inset_0_0_0_2px_var(--primary)]' : '');
      return { text: o, cls: cls, lang: kana ? 'en' : 'ja', pressed: picked ? 'true' : 'false', picked: picked, pick: function () { me.lvAnswer(s.i, o); } };
    }) : [];
    if (res) { V.lvStart = res.start; V.lvSample = LV_SAMPLES[res.start].split('').map(function (c) { return { c: c }; }); V.lvMore = (LV_TOTALS[res.start] - 5).toLocaleString('en-US'); V.lvToLearn = LV_TOTALS[res.start].toLocaleString('en-US') + ' to learn'; }
    else { V.lvStart = ''; V.lvSample = []; V.lvMore = ''; V.lvToLearn = ''; }
    var bk = burst ? burst.id % 2 : 0; V.lvBurstA = !!burst && bk === 1; V.lvBurstB = !!burst && bk === 0; V.lvBurstParts = burst ? this.lvBurstParts(burst.k) : [];
    V.lvRain = s.k === 'done' && !!burst && burst.k === LV_N; V.lvRainParts = V.lvRain ? this.lvRainParts() : [];
    V.lvBack = function () { var prev = me.lvBackOf(me.state.lvx); if (!prev) return; me.lvGo(prev, { lvBurst: null }); };
    V.lvStartTest = function () { me.lvGo({ k: 's', i: 0 }); };
    V.lvNotYet = function () { me.lvGo({ k: 't', i: me.state.lvx.i }); };
    V.lvNext = function () { me.lvGo({ k: 'r', i: me.state.lvx.i }); };
    V.lvToForm = function () { me.lvToForm(); };
    var sc = this.state.lvSc; V.lvBoxStyle = 'width:' + (390 * sc) + 'px;height:' + (844 * sc) + 'px'; V.lvScrStyle = 'transform:scale(' + sc + ')';
    return V;
  }

  dkToss(d, dir, fx, fr, fromKey) {
    var all = this.state.dk.slice(); var o = Object.assign({}, all[d]); var outs = o.outs.slice();
    var sl = o.slot, id = o.oid + 1;
    outs[sl] = { card: o.top, dir: dir, fx: fx || 0, fr: fr || 0, id: id };
    o.oid = id; o.slot = (sl + 1) % 3; o.top = (o.top + 1) % 3; o.tk = o.tk + 1; o.outs = outs; all[d] = o;
    this._dkNud = this._dkNud || {}; this._dkNud[d] = true;
    this.setState({ dk: all });
    var me = this;
    setTimeout(function () { var a2 = me.state.dk.slice(); var o2 = Object.assign({}, a2[d]); var ou = o2.outs.slice(); if (ou[sl] && ou[sl].id === id) { ou[sl] = null; o2.outs = ou; a2[d] = o2; me.setState({ dk: a2 }); } }, 420);
    if (fromKey) setTimeout(function () { var el = document.querySelector('#dk' + d + ' .dkt11'); if (el) el.focus({ preventScroll: true }); }, 40);
  }
  dkDown(d, e) {
    if (e.button > 0) return;
    var el = e.currentTarget; el.classList.remove('dknud11');
    this._dkNud = this._dkNud || {}; this._dkNud[d] = true;
    this._dk = { d: d, el: el, id: e.pointerId, x0: e.clientX, y0: e.clientY, dx: 0, rot: 0, drag: false, moved: 0, pts: [[e.clientX, performance.now()]], w: el.offsetWidth || 347 };
    el.style.transition = '';
  }
  dkMove(d, e) {
    var g = this._dk; if (!g || g.d !== d || g.id !== e.pointerId) return;
    var dx = e.clientX - g.x0, dy = e.clientY - g.y0;
    g.moved = Math.max(g.moved, Math.abs(dx) + Math.abs(dy));
    if (!g.drag) {
      if (Math.abs(dx) > 6 && Math.abs(dx) > Math.abs(dy)) { g.drag = true; try { g.el.setPointerCapture(g.id); } catch (x) {} }
      else if (Math.abs(dy) > 10) { this._dk = null; return; }
      else return;
    }
    g.el.style.zIndex = '6'; g.dx = dx; g.rot = Math.max(-12, Math.min(12, dx / (0.7 * g.w) * 8));
    g.pts.push([e.clientX, performance.now()]); if (g.pts.length > 5) g.pts.shift();
    g.el.style.translate = dx + 'px 0'; g.el.style.rotate = g.rot + 'deg';
  }
  dkBack(g) {
    var el = g.el; el.style.transition = 'translate 200ms cubic-bezier(0.23,1,0.32,1), rotate 200ms cubic-bezier(0.23,1,0.32,1)';
    el.style.translate = '0px 0'; el.style.rotate = '0deg';
    setTimeout(function () { el.style.transition = ''; el.style.translate = ''; el.style.rotate = ''; el.style.zIndex = ''; }, 220);
  }
  dkUp(d, e) {
    var g = this._dk; if (!g || g.d !== d || g.id !== e.pointerId) return; this._dk = null;
    if (!g.drag) { if (g.moved < 10) this.dkToss(d, -1, 0, 0); return; }
    var p0 = g.pts[0], p1 = g.pts[g.pts.length - 1], v = (p1[1] - p0[1]) > 0 ? (p1[0] - p0[0]) / (p1[1] - p0[1]) : 0;
    var dir = g.dx < 0 ? -1 : 1;
    if (Math.abs(g.dx) > g.w * 0.25 || (Math.abs(v) > 0.11 && (v < 0 ? -1 : 1) === dir && Math.abs(g.dx) > 16)) {
      g.el.style.translate = ''; g.el.style.rotate = ''; this.dkToss(d, dir, g.dx, g.rot);
    } else this.dkBack(g);
  }
  dkCancel(d, e) { var g = this._dk; if (!g || g.d !== d) return; this._dk = null; if (g.drag) this.dkBack(g); }
  dkKey(d, e) {
    var k = e.key;
    if (k === 'Enter' || k === ' ' || k === 'ArrowLeft') { e.preventDefault(); this.dkToss(d, -1, 0, 0, true); }
    else if (k === 'ArrowRight') { e.preventDefault(); this.dkToss(d, 1, 0, 0, true); }
  }
  dkWatch() {
    if (!window.IntersectionObserver) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var me = this; this._dkNud = this._dkNud || {};
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return; io.unobserve(en.target);
        var d = Number(en.target.id.slice(2));
        setTimeout(function () {
          if (me._dkNud[d]) return; me._dkNud[d] = true;
          var el = en.target.querySelector('.dkt11'); if (!el) return;
          el.classList.add('dknud11'); el.addEventListener('animationend', function f() { el.classList.remove('dknud11'); el.removeEventListener('animationend', f); });
        }, 500 + d * 140);
      });
    }, { threshold: 0.6 });
    document.querySelectorAll('.dk11').forEach(function (el) { io.observe(el); });
  }
  dkVals() {
    var V = {}, me = this;
    this.state.dk.forEach(function (o, d) {
      var a = DK_AREAS[d][0], kind = DK_AREAS[d][1], moving = o.tk > 0;
      V['dk' + d + 'a'] = o.tk % 2 === 0; V['dk' + d + 'b'] = o.tk % 2 === 1;
      V['dk' + d + 'tc'] = moving ? 'dkin11' : ''; V['dk' + d + 'p1'] = moving ? 'dkup11' : ''; V['dk' + d + 'p2'] = moving ? 'dknew11' : '';
      V['dk' + d + 'c'] = 'ci11-' + a + '-' + o.top;
      V['dk' + d + 'lbl'] = DK_AREAS[d][2][o.top] + ' Next ' + kind + ': tap, swipe, or press Enter.';
      V['dk' + d + 'alt'] = moving ? DK_AREAS[d][2][o.top] : '';
      for (var k = 0; k < 3; k++) {
        var x = o.outs[k];
        V['dk' + d + 'o' + k] = !!x;
        V['dk' + d + 'o' + k + 'cls'] = x ? (x.dir < 0 ? 'dkoutL11' : 'dkoutR11') : '';
        V['dk' + d + 'o' + k + 'st'] = x ? ('--fx:' + x.fx + 'px;--fr:' + x.fr + 'deg') : '';
        V['dk' + d + 'o' + k + 'c'] = x ? ('ci11-' + a + '-' + x.card) : '';
      }
      V['dkDown' + d] = function (e) { me.dkDown(d, e); }; V['dkMove' + d] = function (e) { me.dkMove(d, e); };
      V['dkUp' + d] = function (e) { me.dkUp(d, e); }; V['dkCancel' + d] = function (e) { me.dkCancel(d, e); };
      V['dkKey' + d] = function (e) { me.dkKey(d, e); };
    });
    return V;
  }

  suInput(sc) { return document.querySelector(sc === 'h' ? '#emh11' : '#emf11'); }
  suNext(sc) {
    var el = this.suInput(sc); if (!el) return;
    if (!el.value) { el.focus(); return; }
    if (!el.checkValidity()) { el.reportValidity(); return; }
    var other = this.suInput(sc === 'h' ? 'f' : 'h'); if (other) other.value = el.value;
    this.setState({ su: 'level', suEmail: el.value });
    this.focusSoon((sc === 'h' ? '#invite' : '#join') + ' .chip5');
    if (this.measureArrow) { setTimeout(this.measureArrow, 60); setTimeout(this.measureArrow, 360); }
  }
  suBack(sc) {
    this.setState({ su: 'email', suErr: false }); var me = this;
    setTimeout(function () { var el = me.suInput(sc); if (el) { el.focus({ preventScroll: true }); try { el.select(); } catch (x) {} } }, 60);
    if (this.measureArrow) { setTimeout(this.measureArrow, 60); setTimeout(this.measureArrow, 360); }
  }
  suDone(sc) {
    if (this.state.lv < 0) { this.focusSoon((sc === 'h' ? '#invite' : '#join') + ' .chip5'); return; }
    if (this.state.suBusy) return;
    this.setState({ suBusy: true, suErr: false }); var me = this;
    sendSignup(this.state.suEmail, this.state.lv).then(function (ok) {
      if (!ok) {
        me.setState({ suBusy: false, suErr: true });
        // The line sits under the button, which can be at the very bottom of the screen.
        setTimeout(function () { var el = document.querySelector((sc === 'h' ? '#invite' : '#join') + ' .suerr11'); if (el) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, 60);
        return;
      }
      me.setState({ su: 'done', joined: true, suBusy: false });
      me.focusSoon(sc === 'h' ? '#invite [data-done]' : '#joined5');
      if (me.measureArrow) { setTimeout(me.measureArrow, 60); setTimeout(me.measureArrow, 360); }
    });
  }
  lvKey(e) {
    var k = e.key, d = (k === 'ArrowDown' || k === 'ArrowRight') ? 1 : (k === 'ArrowUp' || k === 'ArrowLeft') ? -1 : 0; if (!d) return;
    e.preventDefault(); var g = e.currentTarget.parentElement, bs = Array.prototype.slice.call(g.querySelectorAll('.chip5'));
    var i = (bs.indexOf(e.currentTarget) + d + bs.length) % bs.length; this.setState({ lv: i }); bs[i].focus();
  }
  componentDidMount() {
    this.dkWatch();
    this.lvWatch();
    this.reveal();
    this.rm = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    this.measure = () => {
      var el = document.querySelector('[data-fieldbox]'); if (!el) return;
      var w = el.clientWidth || 358, wf = w >= 440, sc = Math.min(1, w / (wf ? 520 : 358)); var ht = document.querySelector('[data-hinttext]'); var htw = ht ? ht.offsetWidth : 0; if (htw && htw !== this.state.htw) this.setState({ htw: htw });
      if (wf !== this.state.wf || Math.abs(sc - this.state.fsc) > 0.001) this.setState({ wf: wf, fsc: sc });
    };
    this.measure(); setTimeout(this.measure, 50);
    this.measureArrow = () => {
      var hd = document.querySelector('.h12'), mg = document.querySelector('[data-donemsg]'), inp = document.querySelector('#invite [data-target]:not([style*="none"] *)');
      if (!hd || !mg || !inp || !this.state.done || !mg.offsetParent) { if (this.state.arr) this.setState({ arr: null }); return; }
      var H = hd.getBoundingClientRect(), M = mg.getBoundingClientRect(), I = inp.getBoundingClientRect();
      var sx = Math.round(M.left - H.left - 16), sy = Math.round(M.top - H.top + M.height / 2), ex = Math.round(I.right - H.left + 16), ey = Math.round(I.top - H.top + I.height / 2);
      if (sx - ex < 40) { if (this.state.arr) this.setState({ arr: null }); return; }
      var arr = { x: ex, y: Math.min(sy, ey), w: sx - ex, h: Math.max(2, Math.abs(sy - ey)), flip: ey > sy ? -1 : 1, hx: ex - 2, hy: ey - 9 };
      if (!this.state.arr || JSON.stringify(this.state.arr) !== JSON.stringify(arr)) this.setState({ arr: arr });
    };
    window.addEventListener('resize', () => this.measureArrow());
    if (INIT.done) { setTimeout(this.measureArrow, 700); setTimeout(this.measureArrow, 1600); }
    window.addEventListener('resize', this.measure);
    if (INIT.frozen) return;
    this.tA = setTimeout(() => this.setState({ entered: true }), 1000);
    this.tB = setTimeout(() => this.build(), 1150);
    if (MODE === 'gap' && !this.rm) this.tW = setTimeout(() => this.wiggle(), 4400);
  }
  componentWillUnmount() { window.removeEventListener('resize', this.measure); [this.tA, this.tB, this.tC, this.tW, this.tL, this.tD, this.tH, this.tBad].forEach(clearTimeout); }
  build() {
    clearTimeout(this.tC); clearTimeout(this.tD);
    this.setState({ phase: 'build', landed: false });
    this.tD = setTimeout(() => this.setState({ landed: true }), 1300); clearTimeout(this.tH); this.tH = setTimeout(() => this.setState({ cue: true }), 800);
    if (MODE === 'fall') this.loop();
  }
  loop() {
    clearTimeout(this.tL);
    if (this.rm) return;
    this.tL = setTimeout(() => { if (this.state.busy) { this.loop(); return; } this.another(); }, 5200);
  }
  scatterThen(next) {
    clearTimeout(this.tC); clearTimeout(this.tL); clearTimeout(this.tD);
    this.setState(Object.assign({ phase: 'scatter', landed: false, cyc: this.state.cyc + 1 }, next.now || {}));
    this.tC = setTimeout(() => { this.setState(Object.assign({ cyc: this.state.cyc + 1 }, next.later)); this.build(); }, 700);
  }
  another() { this.scatterThen({ later: { round: (this.state.round + 1) % SENT.length } }); }
  fieldTap() { if (this.state.phase === 'scatter') { clearTimeout(this.tB); this.setState({ entered: true }); this.build(); } else this.another(); }
  fieldDown() {
    if (this.state.phase !== 'scatter' || this.state.cyc !== 0 || INIT.frozen) return;
    clearTimeout(this.tA); clearTimeout(this.tB); this.setState({ entered: true }); this.build();
  }
  enter() { this.setState({ busy: true }); }
  leave() { this.setState({ busy: false }); }
  wiggle() {
    if (!this.state.touched && this.state.landed && !this.state.placed && this.state.wig < 3) this.setState({ wig: this.state.wig + 1 });
    this.tW = setTimeout(() => this.wiggle(), 6000);
  }
  down(i, e) {
    if (this.state.placed || this.state.phase !== 'build') return;
    var el = e.currentTarget; try { el.setPointerCapture(e.pointerId); } catch (x) {}
    var r = el.getBoundingClientRect();
    this.d = { i: i, x: e.clientX, y: e.clientY, sc: (r.width / (el.offsetWidth || r.width)) || 1, moved: false };
    this.setState({ drag: i, dx: 0, dy: 0, touched: true, tried: true, landed: true });
  }
  move(e) {
    var d = this.d; if (!d) return;
    var dx = (e.clientX - d.x) / d.sc, dy = (e.clientY - d.y) / d.sc;
    if (Math.abs(dx) + Math.abs(dy) > 6) d.moved = true;
    this.setState({ dx: dx, dy: dy, over: d.moved && hitBlank(e.clientX, e.clientY) });
  }
  up(e) {
    var d = this.d; if (!d) return; this.d = null;
    var over = hitBlank(e.clientX, e.clientY);
    this.setState({ drag: -1, dx: 0, dy: 0, over: false });
    if (!d.moved || over) this.tryTile(d.i);
  }
  cancel() { this.d = null; this.setState({ drag: -1, dx: 0, dy: 0, over: false }); }
  tryTile(i) {
    if (this.state.placed || this.state.phase !== 'build' || this.state.bad >= 0) return;
    var sent = SENT[this.state.round];
    if (POOL[i] === sent.chars[sent.gap]) this.setState({ placed: true, wrong: null, touched: true, tried: true, landed: true, hop: this.state.hop + 1, burst: this.state.burst + 1, done: this.state.round === SENT.length - 1 }); if (this.state.round === SENT.length - 1) { setTimeout(this.measureArrow, 650); setTimeout(this.measureArrow, 1400); }
    else this.setState({ wrong: POOL[i], wrongTile: i, touched: true, tried: true, landed: true, shake: (this.state.shake || 0) + 1, bad: i }); clearTimeout(this.tBad); this.tBad = setTimeout(() => this.setState({ bad: -1 }), 720);
  }
  gapNext() { this.scatterThen({ now: { placed: false, wrong: null, touched: false }, later: { round: this.state.round + 1 } }); }
  gapRestart() { this.scatterThen({ now: { placed: false, wrong: null, touched: false, done: false, arr: null }, later: { round: 0 } }); }

  renderVals() {
    var s = this.state;
    G = s.wf ? GW : GN;
    var LVV = Object.assign(this.lvVals(), this.dkVals());
    return Object.assign(LVV, {
      suE: s.su === 'email' ? '' : 'display:none', suLevel: s.su === 'level', suEmail: s.suEmail, suNo: (s.lv < 0 || s.suBusy) ? 'true' : 'false', suBusy: s.suBusy ? 'true' : 'false', suErr: !!s.suErr, onLvKey: (e) => this.lvKey(e),
      onSuNexth: () => this.suNext('h'), onSuBackh: () => this.suBack('h'), onSuDoneh: () => this.suDone('h'), onSuKeyh: (e) => { if (e.key === 'Enter') { e.preventDefault(); this.suNext('h'); } },
      onSuNextf: () => this.suNext('f'), onSuBackf: () => this.suBack('f'), onSuDonef: () => this.suDone('f'), onSuKeyf: (e) => { if (e.key === 'Enter') { e.preventDefault(); this.suNext('f'); } },

      demoTeach: s.demoPhase === 'teach', demoAskOn: s.demoPhase === 'ask', demoDone: s.demoPhase === 'done',
      demoText: s.demoText, demoTyped: s.demoTyped,
      demoOther: s.demoNote === 'other', demoMiss: s.demoNote === 'miss',
      onDemoAsk: () => this.demoAsk(), onDemoType: (e) => this.demoType(e), onDemoCheck: () => this.demoCheck(),
      onDemoKey: (e) => { if (e.key === 'Enter') this.demoCheck(); }, onDemoAgain: () => this.demoAgain(),
      demoHop: s.demoBurst % 2 ? 'kHopA 560ms cubic-bezier(0.34,1.56,0.64,1) both' : 'kHopB 560ms cubic-bezier(0.34,1.56,0.64,1) both',
      notJoined: !s.joined, isJoined: !!s.joined, onJoin: () => this.join(), onJoinHero: () => this.join(true), onJoinKey: (e) => { if (e.key === 'Enter') { e.preventDefault(); this.join(!e.target.closest('#join')); } }, onCopy: () => this.copy(), copyLabel: s.copied ? 'Link copied' : 'Copy link', copyNote: s.copied ? 'Link copied' : '',
      lsOn_day_teach: s.ls === 'teach' ? 'on' : 'off', lsOn_day_q: s.ls === 'q' ? 'on' : 'off', lsOn_day_right: s.ls === 'right' ? 'on' : 'off', lsOn_day_wrong: s.ls === 'wrong' ? 'on' : 'off', lsAh_day_teach: s.ls !== 'teach', lsAh_day_q: s.ls !== 'q', lsAh_day_right: s.ls !== 'right', lsAh_day_wrong: s.ls !== 'wrong',
      ls_day_teach: s.ls === 'teach', ls_day_q: s.ls === 'q', ls_day_right: s.ls === 'right', ls_day_wrong: s.ls === 'wrong',
      lsHint: ({ teach: 'Tap Next to practice.', q: 'Pick what 日 means.', wrong: 'Tap Continue to try again.', right: 'You learned 1 kanji.' })[s.ls] || '',
      onLsNext: () => this.lsGo('q'), onLsBack: () => this.lsGo('q'), onLsDone: () => this.focusSoon('#lesson .done6 a'), onLsAgain: () => this.lsGo('teach'),
      onLsPick0: () => this.lsGo('wrong', null),
      onLsPick1: () => this.lsGo('wrong', null),
      onLsPick2: () => this.lsGo('wrong', null),
      onLsPick3: () => this.lsGo('right', "#lsHint8"),
      lv0: s.lv === 0 ? 'true' : 'false', lvT0: (s.lv === 0 || (s.lv < 0 && 0 === 0)) ? '0' : '-1', onLv0: () => this.setState({ lv: 0 }),
      lv1: s.lv === 1 ? 'true' : 'false', lvT1: (s.lv === 1 || (s.lv < 0 && 1 === 0)) ? '0' : '-1', onLv1: () => this.setState({ lv: 1 }),
      lv2: s.lv === 2 ? 'true' : 'false', lvT2: (s.lv === 2 || (s.lv < 0 && 2 === 0)) ? '0' : '-1', onLv2: () => this.setState({ lv: 2 }),
      lv3: s.lv === 3 ? 'true' : 'false', lvT3: (s.lv === 3 || (s.lv < 0 && 3 === 0)) ? '0' : '-1', onLv3: () => this.setState({ lv: 3 }),

      ftiles: (() => {
        var L = layout(s);
        return L.tiles.map((t) => {
          var kana = isKana(t.ch), dragging = s.drag === t.i, building = s.phase === 'build';
          var choice = t.kind === 'choice', dim = t.kind === 'dim';
          var tr;
          if (dragging) tr = 'none';
          else if (t.placed) tr = 'transform 380ms cubic-bezier(0.23,1,0.32,1), opacity 200ms ease-out';
          else if (building && s.landed) tr = 'transform 320ms cubic-bezier(0.23,1,0.32,1), opacity 200ms ease-out';
          else if (building) tr = 'transform 720ms cubic-bezier(0.22,1,0.36,1) ' + t.d + 'ms, opacity 300ms ease-out ' + t.d + 'ms';
          else tr = 'transform 520ms cubic-bezier(0.22,1,0.36,1), opacity 240ms ease-out';
          var anim = 'none';
          if (!s.entered) anim = 'kTileIn 480ms cubic-bezier(0.23,1,0.32,1) ' + Math.round(560 * (1 - Math.pow(0.8, t.wave))) + 'ms both';
          else if (t.kind === 'sent' && s.placed && s.hop) anim = (s.hop % 2 ? 'kHopA' : 'kHopB') + ' 560ms cubic-bezier(0.34,1.56,0.64,1) ' + (200 + Math.round(240 * (1 - Math.pow(0.7, Math.abs(t.slot - SENT[s.round].gap))))) + 'ms both';
          else if (t.bad) anim = (s.shake % 2 ? 'kShakeA' : 'kShakeB') + ' 420ms ease-in-out 220ms both';
          else if (t.kind === 'sent' && s.bad >= 0) anim = (s.shake % 2 ? 'kNoA' : 'kNoB') + ' 420ms ease-in-out 220ms both';
          else if (choice && s.wig && !s.touched) anim = (s.wig % 2 ? 'kWigA' : 'kWigB') + ' 700ms ease-in-out ' + '300ms both';
          var pick = choice && !s.placed;
          return {
            ch: t.ch, label: t.ch, role: pick ? 'button' : 'presentation', ah: pick ? 'false' : 'true', tab: pick ? '0' : '-1',
            key: pick ? (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.tryTile(t.i); } } : null,
            sz: G.S, rad: G.R, fs: G.FS, x: Math.round(t.x + (dragging ? s.dx : 0)), y: Math.round(t.y + (dragging ? s.dy : 0)),
            r: dragging ? 0 : Math.round(t.r), s: t.s, lift: dragging ? 1.08 : 1,
            o: dim ? 0 : 1, tr: tr, z: dragging ? 30 : (t.bad ? 12 : choice ? 10 : (t.kind === 'sent' ? 5 : 1)),
            cur: pick ? 'grab' : (MODE === 'fall' ? 'pointer' : 'default'), ta: pick ? 'none' : 'auto', cls: pick && !dragging ? 'press' : '',
            fw: kana ? 700 : 500,
            bg: kana ? TH.card : TH.m, fg: kana ? TH.ink : TH.onm,
            border: kana ? (pick ? '1.5px solid ' + TH.ink : '1px solid ' + TH.line) : '1px solid ' + TH.m,
            shadow: dragging ? '0 10px 28px rgba(0,0,0,0.22)' : (pick ? '0 2px 0 ' + TH.line : 'none'),
            anim: anim,
            down: pick ? (e) => this.down(t.i, e) : null, move: pick ? (e) => this.move(e) : null,
            up: pick ? (e) => this.up(e) : null, cancel: pick ? () => this.cancel() : null,
          };
        });
      })(),
      fruby: (() => {
        var sent = SENT[s.round], n = sent.chars.length, on = s.phase === 'build';
        return sent.words.map((w) => {
          var last = w[2] + w[3] - 1;
          var lands = Math.round(480 * (1 - Math.pow(0.82, last))) + 560;
          return { t: w[1], x: Math.round((slotCx(w[2], n) + slotCx(last, n)) / 2), y: G.SY - 19, o: on ? 1 : 0, d: on && !s.landed ? lands : 0 };
        });
      })(),
      onFieldDown: () => this.fieldDown(), onFieldEnter: (e) => { if (!e || e.pointerType === 'mouse') this.enter(); }, onFieldLeave: () => this.leave(),
      gm0: s.round === 0 && s.placed,
      g0_ni: s.round === 0 && !s.placed && s.wrong === 'に',
      g0_ga: s.round === 0 && !s.placed && s.wrong === 'が',
      gm1: s.round === 1 && s.placed,
      g1_wo: s.round === 1 && !s.placed && s.wrong === 'を',
      g1_ni: s.round === 1 && !s.placed && s.wrong === 'に',
      gm2: s.round === 2 && s.placed,
      g2_wo: s.round === 2 && !s.placed && s.wrong === 'を',
      g2_de: s.round === 2 && !s.placed && s.wrong === 'で',

      gNext: s.placed && !s.done, gDone: s.placed && s.done, fburst: s.placed && s.burst > 0,
      bx: Math.round(slotCx(SENT[s.round].gap, SENT[s.round].chars.length) - G.S / 2), by: Math.round(G.SY - G.S * (1 - G.SC) / 2),
      bo: s.phase === 'build' && !s.placed ? 1 : 0, bd: s.phase === 'build' && !s.landed ? 900 : 0,
      bborder: s.over ? '2px solid ' + TH.ink : '1.5px dashed ' + TH.muted, bbg: s.over ? TH.soft : 'transparent',
      onGapNext: () => this.gapNext(), onGapRestart: () => this.gapRestart(),

      fw: G.FW, fh: G.FH, fsc: s.fsc, boxW: Math.round(G.FW * s.fsc), boxH: Math.round(G.FH * s.fsc),
      bsz: G.S, brad: G.R, bsc: s.over ? Math.round(G.SC * 108) / 100 : G.SC,
      burstTop: G.SY - 40, burstH: G.FH - G.SY + 40,
      arrOn: !!(s.arr && s.done), dAx: s.arr ? s.arr.x : 0, dAy: s.arr ? s.arr.y : 0, dAw: s.arr ? s.arr.w : 0, dAh: s.arr ? s.arr.h : 0, dFlip: s.arr ? s.arr.flip : 1, dHx: s.arr ? s.arr.hx : 0, dHy: s.arr ? s.arr.hy : 0,
      banim: s.bad >= 0 ? (s.shake % 2 ? 'kNoA' : 'kNoB') + ' 420ms ease-in-out 220ms both' : 'none', ranim: s.bad >= 0 ? (s.shake % 2 ? 'kNoA' : 'kNoB') + ' 420ms ease-in-out 220ms both' : 'none',
      rubyFs: Math.round(14 / s.fsc * 10) / 10, rubyDy: Math.round((14 - 14 / s.fsc) * 10) / 10,
      srSentence: (function () { var q = SENT[s.round], c = Array.from(q.chars); if (!s.placed) c[q.gap] = '＿'; return c.join('') + (s.placed ? '. ' + q.meaning : '. Which tile fills the gap?'); })(),
      hAx: hintGeo(s).ax, hAy: hintGeo(s).ay, hAw: hintGeo(s).aw, hAh: hintGeo(s).ah, hHx: hintGeo(s).hx, hHy: hintGeo(s).hy, hTy: hintGeo(s).ty,
      hintO: s.cue && !s.tried && s.phase === 'build' ? 1 : 0, hintOn: !s.tried ? '1' : '0', hLen: hintGeo(s).len, hGap: hintGeo(s).len * 2, hOff: hintGeo(s).len + 8,
      hintTr: s.cue && !s.tried && s.phase === 'build' ? 'none' : 'opacity 160ms ease-out',
      hintT1: s.cue && !s.tried ? 'kHintIn 360ms cubic-bezier(0.23,1,0.32,1) both' : 'none',
      hintT2: s.cue && !s.tried ? 'kHintIn 360ms cubic-bezier(0.23,1,0.32,1) 70ms both' : 'none',
      gAsk: !!(s.landed && s.tried && !s.placed && !s.wrong && s.phase === 'build'),
      hintAnim: s.tried || !s.wig ? 'none' : (s.wig % 2 ? 'kBobA' : 'kBobB') + ' 1300ms ease-in-out both',
      hintDraw: s.cue && !s.tried ? 'kDrawV 420ms cubic-bezier(0.77,0,0.175,1) 220ms both' : 'none',
      hintDraw2: s.cue && !s.tried ? 'kDraw 200ms cubic-bezier(0.23,1,0.32,1) 580ms both' : 'none',

    });
  }
}

return Component;
}
