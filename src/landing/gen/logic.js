/* eslint-disable */
// @ts-nocheck
// Generated from the landing page canvas (Round 11): the page's state and behaviour.
// Hand-edited since: suDone sends the sign-up (sendSignup) before it says "You're on the list".
import { sendSignup } from '../signup'
import { emailProblem, suggestEmail } from '../email'
import { browserSaysNo, count, setTurnedOff, turnedOff } from '../count'

// Kit's confirmation email is off, so joining sends nothing right away. If it's turned on, this becomes
// 'Check your email to confirm. Then I’ll email you when Komichi opens.', and the privacy page's section 3 changes with it
// ("Kit sends you one email to confirm your address." in place of "Joining doesn’t send you an email right away.").
// Pressing "Join the list" keeps focus in the email field, so its blur hint can't push the button out from under the press.
function keepFocus(e) { var a = document.activeElement; if (a && a.type === 'email') e.preventDefault(); }
var DONE_BODY = 'I’ll email you when Komichi opens.'
var EM_MSG = { empty: 'Add an email I can write to.', dot: 'Check the part after the\u00a0@, like gmail.com.' }
var CONSENT = 'I’ll email you news about Komichi, including when it opens and when paid plans open. You can unsubscribe with one click.'
export default function makeLogic(DCLogic) {
var LV_STAIR = [{"text": "あ", "level": "Hiragana", "options": ["o", "a", "me"], "answer": "a", "romaji": "a"}, {"text": "カ", "level": "Katakana", "options": ["ra", "ka", "wa"], "answer": "ka", "romaji": "ka"}, {"text": "毎日", "level": "N5", "options": ["まいあさ", "まいにち", "なんにち"], "answer": "まいにち", "meaning": "every day"}, {"text": "運動", "level": "N4", "options": ["うんてん", "うんどう", "うんよう"], "answer": "うんどう", "meaning": "exercise"}, {"text": "情報", "level": "N3", "options": ["じょうほう", "じょうぶ", "しょうほう"], "answer": "じょうほう", "meaning": "information"}, {"text": "構造", "level": "N2", "options": ["こうそう", "こうぞく", "こうぞう"], "answer": "こうぞう", "meaning": "structure"}, {"text": "頻繁", "level": "N1", "options": ["ひんぱん", "ひんばん", "びんぱん"], "answer": "ひんぱん", "meaning": "frequent"}];
var LV_N = 7, LV_SIZE = 96, LV_DX = 115, LV_DY = 31, LV_T = 72, LV_K = 34 / 96, LV_START_MAX = 6;
var LV_WM = { left: -149.25, top: 114, nameLeft: -22.75, nameWidth: 172 }, LV_NAME_H = (172 * 1563) / 6903;
var LV_TOTALS = { kana: 208, N5: 79, N4: 166, N3: 367, N2: 363, N1: 1037 };
var LV_START_OF = ['kana', 'kana', 'N5', 'N4', 'N3', 'N2', 'N1'];
var LV_SAMPLES = { kana: 'あいうえお', N5: '一二三四五', N4: '習計研究試', N3: '政経議論際', N2: '竹虫林森玉', N1: '刀弓汽里分' };
var LV_TITLES = ['You’ve learned your first kana', 'You can read hiragana', 'You can read kana', 'You can read N5 words', 'You can read N4 words', 'You can read N3 words', 'You can read N2 words', 'You can read N1 words'];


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
  constructor(a, b) { super(a, b); this.state = Object.assign({ su: 'email', suEmail: '',  lvx: { k: 'w' }, lvPicks: {}, lvBurst: null, lvTk: 0, lvOk: 0, lvSc: 1,joined: false, lv: -1, copied: false, phase: 'scatter', round: 0, cyc: 0, entered: false, landed: false, placed: false, wrong: null, drag: -1, dx: 0, dy: 0, over: false, hop: 0, burst: 0, wig: 0, touched: false, busy: false, done: false, wf: (window.innerWidth >= 1024 || window.innerWidth >= 584), fsc: Math.min(1, ((window.innerWidth >= 1024 || window.innerWidth >= 584) ? 1 : (window.innerWidth - 32) / 358)), }, INIT); }



  join(first) { var all = document.querySelectorAll('input[type=email]'); var el = first ? all[0] : document.querySelector('#join input[type=email]'); if (el && !el.checkValidity()) { el.reportValidity(); return; } if (el && !el.value) { el.focus(); return; } this.setState({ joined: true }); this.focusSoon('#joined5'); }
  reveal() {
    if (!window.IntersectionObserver) return;
    document.documentElement.classList.add('rvon');
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.setAttribute('data-rv', 'on'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -10% 0px' });
    document.querySelectorAll('[data-rv="1"]').forEach(function (el) { io.observe(el); });
  }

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
  lvMeasure() { var col = document.querySelector('#level .lvcol10'); if (!col) return; var w = Math.min(390, col.clientWidth); var sc = Math.max(0.5, w / 390); var m = col.querySelector('main'); var h = m ? m.offsetHeight : 0; if (Math.abs(sc - this.state.lvSc) > 0.001 || h !== this.state.lvH) this.setState({ lvSc: sc, lvH: h }); }
  lvWatch() {
    var me = this; this.lvMeasure(); window.addEventListener('resize', function () { me.lvMeasure(); }); if (window.ResizeObserver) { var lvm = document.querySelector('#level main'); if (lvm) { var lvRo = new ResizeObserver(function () { me.lvMeasure(); }); lvRo.observe(lvm); } }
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
    var sc = this.state.lvSc; V.lvBoxStyle = 'width:' + (390 * sc) + 'px' + (this.state.lvH ? ';height:' + (this.state.lvH * sc) + 'px' : ''); V.lvScrStyle = 'transform:scale(' + sc + ')';
    return V;
  }

  // Light or dark: the device's setting until the sun or moon is tapped; the choice is kept on this device only.
  modeApply(m) {
    var root = document.documentElement;
    if (m) root.dataset.mode = m; else delete root.dataset.mode;
    root.style.colorScheme = m || '';
    var tc = document.querySelector('meta[name=theme-color]'); if (tc) tc.content = m === 'dark' ? '#0a0f1b' : '#f0f7ff';
    Array.prototype.forEach.call(document.querySelectorAll('source[media]'), function (el) {
      if (el.dataset.media == null) el.dataset.media = el.getAttribute('media');
      el.setAttribute('media', m === 'dark' ? 'all' : m === 'light' ? 'not all' : el.dataset.media);
    });
  }
  // Light is the default; dark only when the visitor picks it (the choice is remembered).
  // The nav sticks to the top; its backing shows once the page has scrolled. Its invite link goes to the
  // hero's email field (or the line saying you're on the list) and puts the cursor there.
  navWatch() {
    var nav = document.querySelector('.n12'); if (!nav) return;
    var on = function () { nav.classList.toggle('stuck', window.scrollY > 8); };
    window.addEventListener('scroll', on, { passive: true }); on();
    var pill = nav.querySelector(".pill12");
    if (pill) pill.addEventListener('click', function (e) {
      // The first screen asks for the email in the level check's result; the pill goes to the last form, #join.
      var to = document.querySelector('#emf11') || document.querySelector('#join [tabindex]') || document.querySelector('#join');
      if (!to) return; e.preventDefault();
      var rm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      to.scrollIntoView({ behavior: rm ? 'auto' : 'smooth', block: 'center' });
      setTimeout(function () { to.focus({ preventScroll: true }); }, rm ? 0 : 450);
    });
  }
  modeInit() {
    var m = ''; try { m = localStorage.getItem('komichi-mode') || ''; } catch (e) {}
    if (m !== 'dark') m = 'light';
    this.mode = m; this.modeApply(m); this.setState({ dm: m === 'dark' });
  }
  modeSet(m) {
    this.mode = m; try { localStorage.setItem('komichi-mode', m); } catch (e) {}
    this.modeApply(m); this.setState({ dm: m === 'dark' });
  }
  fanWatch() {
    var st = document.getElementById('fan12'); if (!st) return;
    var pin = st.querySelector('.fanpin12'), track = st.querySelector('.fanset12'), big = st.querySelector('.fanh12');
    var cards = Array.prototype.slice.call(st.querySelectorAll('.fanc12')), labs = Array.prototype.slice.call(st.querySelectorAll('.fanl12'));
    var rm = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
    var cl = function (x) { return Math.min(1, Math.max(0, x)); };
    var geo = null, geo0 = null, cur = null, raf = 0;
    // On a phone one card fills the width, so the group label rides pinned above it instead of in the row.
    var cap = document.createElement('div'); cap.className = 'fancap12'; cap.setAttribute('aria-hidden', 'true');
    cap.innerHTML = '<span class="fct12"></span><span class="fcd12"></span>'; pin.appendChild(cap);
    var capT = cap.firstChild, capD = cap.lastChild, capKey = '';
    // Lay the headline and the three groups out in one row; scrolling down moves the row sideways.
    function measure() {
      var W = pin.clientWidth, H = pin.clientHeight, n = W < 760;
      var w = Math.min(n ? Math.min(360, W * 0.84) : Math.min(280, H * 0.42), (H - 150) / 1.92);
      var pad = Math.max(16, W * 0.05), gapC = n ? 16 : 24, gapG = n ? 40 : 72, x = pad, pos = [], mh = [0, 0, 0], lx = [];
      big.style.left = x + 'px'; x += big.offsetWidth + gapG;
      cards.forEach(function (c) {
        var g = +c.dataset.g, i = +c.dataset.i; c.style.width = w + 'px';
        if (i === 0 && g > 0) x += gapG - gapC;
        if (i === 0) lx[g] = x;
        var h = c.offsetHeight; if (h > mh[g]) mh[g] = h;
        pos.push({ c: c, x: x, h: h }); x += w + gapC;
      });
      var max = Math.max(0, x - gapC + pad - W);
      geo0 = { n: n, mh: mh };
      cap.style.top = Math.max(88, H / 2 - Math.max(mh[0], mh[1], mh[2]) / 2 + 12 - 76) + 'px';
      labs.forEach(function (l) { var g = +l.dataset.g; l.style.transform = 'translate(' + lx[g] + 'px,' + (H / 2 - mh[g] / 2 + 12 - 36) + 'px)'; });
      geo = { W: W, H: H, w: w, pos: pos, max: max };
    }
    function target() { var r = st.getBoundingClientRect(); var p = cl(-r.top / (r.height - window.innerHeight)); return -geo.max * cl((p - 0.03) / 0.94); }
    function paint(off) {
      track.style.transform = 'translateX(' + off + 'px)';
      // The card nearest the middle is full size; the others step back a little.
      geo.pos.forEach(function (p) {
        var mid = p.x + off + geo.w / 2 - geo.W / 2, s = 1 - Math.min(0.1, Math.abs(mid) / geo.W * 0.2);
        p.c.style.transform = 'translate(' + p.x + 'px,' + (geo.H / 2 - p.h / 2 + 12) + 'px) scale(' + s + ') rotate(' + (mid / geo.W * 3) + 'deg)';
      });
      if (geo0 && geo0.n) {
        // The card nearest the middle names the group; the caption shows once the headline has gone.
        var best = null, bd = 1e9; geo.pos.forEach(function (p) { var d = Math.abs(p.x + off + geo.w / 2 - geo.W / 2); if (d < bd) { bd = d; best = p; } });
        var on = best && bd < geo.w * 0.75, g = on ? +best.c.dataset.g : -1, i = on ? +best.c.dataset.i : -1, key = g + ':' + i;
        cap.classList.toggle('on', on);
        if (on && key !== capKey) {
          var gk = capKey.split(':')[0]; capKey = key;
          var lab = labs.filter(function (l) { return +l.dataset.g === g; })[0];
          if (String(g) !== gk) { capT.textContent = lab ? lab.textContent : ''; cap.classList.remove('swap'); void cap.offsetWidth; cap.classList.add('swap'); }
          var k = cards.filter(function (c) { return +c.dataset.g === g; }).length;
          var h = ''; for (var j = 0; j < k; j++) h += '<i' + (j === i ? ' class="now"' : '') + '></i>'; capD.innerHTML = h;
        }
      }
    }
    // The row follows the scroll with a little lag, so a fast flick glides instead of whipping past.
    function tick() {
      raf = 0; if (rm.matches) return;
      var r = st.getBoundingClientRect(); if (r.bottom < -50 || r.top > window.innerHeight + 50) { cur = null; return; }
      var t = target(); cur = cur === null ? t : cur + (t - cur) * 0.14;
      paint(cur);
      if (Math.abs(t - cur) > 0.3) raf = requestAnimationFrame(tick);
    }
    function go() { if (!raf) raf = requestAnimationFrame(tick); }
    function reset() {
      if (rm.matches) { [track, big].concat(cards, labs).forEach(function (e) { e.style.transform = ''; e.style.width = ''; e.style.left = ''; }); return; }
      measure(); cur = null; go();
    }
    window.addEventListener('scroll', go, { passive: true }); window.addEventListener('resize', reset);
    if (rm.addEventListener) rm.addEventListener('change', reset);
    reset();
  }

  // The level check in the hero: one word at a time, then where you'd start and the invite again.
  // Plain DOM inside #chk13 (the template leaves that box empty, so the renderer never touches it).
  checkMount() {
    var box = document.getElementById('chk13'); if (!box) return;
    var me = this;
    var Q = [
      { t: 'あ', o: ['o', 'a', 'me'], a: 'a', m: 'Hiragana' },
      { t: 'カ', o: ['ra', 'ka', 'wa'], a: 'ka', m: 'Katakana' },
      { t: '毎日', o: ['まいあさ', 'まいにち', 'なんにち'], a: 'まいにち', m: 'N5' },
      { t: '運動', o: ['うんてん', 'うんどう', 'うんよう'], a: 'うんどう', m: 'N4' },
      { t: '情報', o: ['じょうほう', 'じょうぶ', 'しょうほう'], a: 'じょうほう', m: 'N3' },
      { t: '構造', o: ['こうそう', 'こうぞく', 'こうぞう'], a: 'こうぞう', m: 'N2' },
      { t: '頻繁', o: ['ひんぱん', 'ひんばん', 'びんぱん'], a: 'ひんぱん', m: 'N1' }
    ];
    var STEPS = ['Kana', 'N5', 'N4', 'N3', 'N2', 'N1'];
    var CK = '<svg class="ck13" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    var deck = null, opts = null, path = null, timer = 0;
    var all = function (sel) { return Array.prototype.slice.call(box.querySelectorAll(sel)); };
    // Keep the card's height moving smoothly when its contents change.
    var fit = function (fn) {
      var h0 = box.offsetHeight; fn(); box.style.height = 'auto'; var h1 = box.offsetHeight;
      box.style.height = h0 + 'px'; void box.offsetHeight; box.style.height = h1 + 'px';
      clearTimeout(me._chkFit); me._chkFit = setTimeout(function () { box.style.height = 'auto'; }, 380);
    };
    var tileFor = function (k, d) {
      var t = document.createElement('div'); t.className = 'tile13'; t.dataset.d = d; t.style.setProperty('--d', d); t.setAttribute('lang', 'ja');
      t.innerHTML = '<span class="rd13" aria-hidden="true">' + Q[k].a + '</span><span class="w13">' + Q[k].t + '</span>';
      if (d > 0) t.setAttribute('aria-hidden', 'true');
      return t;
    };
    var start = function (focus) {
      me.chkLv = null; if (me._chkStarted) me.heroForm(true); me._chkStarted = true;
      fit(function () {
        box.innerHTML = '<div class="view13"><p class="sup13">Read a few words. See where you’d start.</p><div class="deck13"></div><div class="opts13" role="group" aria-label="Choose the reading"></div><button type="button" class="out13">I can’t read kana yet</button><div class="path13" aria-hidden="true">' + Q.map(function () { return '<i></i>'; }).join('') + '</div></div>';
        deck = box.querySelector('.deck13'); opts = box.querySelector('.opts13'); path = all('.path13 i');
        for (var d = 2; d >= 0; d--) deck.appendChild(tileFor(d, d));
        box.querySelector('.out13').onclick = function () { result(0); };
      });
      ask(0, focus);
    };
    var ask = function (k, focus) {
      path.forEach(function (p, i) { p.className = i < k ? 'done' : i === k ? 'now' : ''; });
      opts.innerHTML = Q[k].o.map(function (o, i) { return '<button type="button" class="opt13" style="--i:' + i + '" lang="' + (/^[a-z]+$/.test(o) ? 'en' : 'ja') + '"><span>' + o + CK + '</span><i class="st13" aria-hidden="true"></i></button>'; }).join('');
      var bs = all('.opt13');
      if (focus) bs[0].focus({ preventScroll: true });
      bs.forEach(function (b, bi) {
        b.onclick = function (e) {
          var r = b.getBoundingClientRect(), ok = Q[k].o[bi] === Q[k].a;
          if (e.clientX) { b.style.setProperty('--x', (e.clientX - r.left) + 'px'); b.style.setProperty('--y', (e.clientY - r.top) + 'px'); }
          bs.forEach(function (x, xi) {
            x.disabled = true;
            if (Q[k].o[xi] === Q[k].a) x.classList.add('right'); else if (x !== b) x.classList.add('dim');
          });
          if (!ok) b.classList.add('wrong');
          var top = deck.querySelector('.tile13[data-d="0"]');
          top.querySelector('.rd13').classList.add('on'); if (ok) top.classList.add('nod');
          clearTimeout(timer); timer = setTimeout(function () { ok ? next(k, focus || document.activeElement === b) : result(k); }, ok ? 700 : 1300);
        };
      });
    };
    // The answered tile lifts off; the ones behind step forward, and a new one joins the back.
    var next = function (k, focus) {
      if (k + 1 >= Q.length) return result(7);
      var tiles = all('.tile13');
      var top = deck.querySelector('.tile13[data-d="0"]'); top.classList.add('out'); top.dataset.d = 'x';
      var gone = function () { if (top.parentNode) top.remove(); };
      top.addEventListener('transitionend', function (e) { if (e.propertyName === 'transform') gone(); }); setTimeout(gone, 2600);
      tiles.forEach(function (t) { if (t === top) return; var d = +t.dataset.d - 1; t.dataset.d = d; t.style.setProperty('--d', d); if (d === 0) t.removeAttribute('aria-hidden'); });
      if (k + 3 < Q.length) { var n = tileFor(k + 3, 3); n.style.opacity = 0; deck.insertBefore(n, deck.firstChild); requestAnimationFrame(function () { requestAnimationFrame(function () { n.style.opacity = ''; n.dataset.d = 2; n.style.setProperty('--d', 2); }); }); }
      ask(k + 1, focus);
    };
    // Only where you'd start, never a score. The stairs show the path; the tile hops onto your step.
    // The result also answers "Where are you now?", so the sign-up skips that step.
    var result = function (k) {
      var line = k === 0 ? 'You’d start with hiragana, the first kana.' : k <= 2 ? 'You’d start with N5 kanji.' : 'You’d start at ' + Q[Math.min(k, 6)].m + '.';
      var at = k <= 1 ? 0 : k === 2 ? 1 : Math.min(k, 6) - 1;
      me.chkLv = k === 0 ? 0 : k <= 2 ? 1 : k === 3 ? 2 : k === 4 ? 3 : 4;
      var v = box.querySelector('.view13'); if (v) v.classList.add('leave');
      setTimeout(function () {
        fit(function () {
          box.innerHTML = '<div class="res13"><div class="stairs13" aria-hidden="true">' + STEPS.map(function (s, i) { return '<div class="step13' + (i === at ? ' me' : '') + '" style="--s:' + i + '"><b></b><small>' + s + '</small></div>'; }).join('') + '<span class="hop13" lang="ja">こ</span></div><h2 class="rh13" tabindex="-1">' + line + '</h2><p class="rlead13">Join the list, and I’ll email you when Komichi opens.</p><div class="rf13"></div><button type="button" class="out13 again13">Do it again</button></div>';
          var st = box.querySelector('.stairs13'), bar = all('.step13')[at].querySelector('b'), hop = box.querySelector('.hop13');
          var sr = st.getBoundingClientRect(), mr = bar.getBoundingClientRect();
          // The bar is still growing, so land on its final height.
          var tx = mr.left - sr.left + mr.width / 2 - 15, ty = mr.bottom - sr.top - (14 + at * 15) - 37;
          hop.style.setProperty('--tx', tx + 'px'); hop.style.setProperty('--ty', ty + 'px');
          hop.style.setProperty('--fx', (sr.width / 2 - 15) + 'px'); hop.style.setProperty('--fy', '-40px');
          me.chkForm(); me.heroForm(!!me.state.joined && !me._chkJoined);
          box.querySelector('.again13').onclick = function () { var r = box.querySelector('.res13'); r.classList.add('view13', 'leave'); setTimeout(function () { start(true); }, 160); };
        });
        var h = box.querySelector('.rh13'); if (h) h.focus({ preventScroll: true });
      }, v ? 160 : 0);
    };
    this.chkRender = function () { if (box.querySelector('.rf13')) me.chkForm(); };
    start(false);
  }
  // While the result offers its own sign-up, the hero form steps aside, so there's one email field, not two.
  heroForm(show) {
    var el = document.getElementById('invite'); if (!el || (!show) === el.classList.contains('away14')) return;
    var rm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (rm) { el.classList.toggle('away14', !show); el.style.height = ''; return; }
    var h0 = el.offsetHeight; el.classList.toggle('away14', !show); el.style.height = 'auto';
    var h1 = show ? el.offsetHeight : 0; el.style.height = h0 + 'px'; void el.offsetHeight; el.style.height = h1 + 'px';
    clearTimeout(this._hfT); this._hfT = setTimeout(function () { el.style.height = ''; }, 220);
  }
  // The sign-up under the result: the email only, sent with the level the check found.
  chkForm() {
    var me = this, f = document.querySelector('#chk13 .rf13'); if (!f) return;
    var lead = document.querySelector('#chk13 .rlead13'); if (lead) lead.hidden = !!this.state.joined;
    var ERRI = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><path d="M12 8v4"></path><path d="M12 16h.01"></path></svg>';
    if (this.state.joined) {
      // "You're on the list" shows once, in the form that was used.
      f.innerHTML = (this._chkJoined || this.state.joined) ? '<div class="rdone13" tabindex="-1"><div class="rdt13">You’re on the list</div><p>' + DONE_BODY + '</p></div>' : '';
      return;
    }
    f.innerHTML = '<label for="emc13" class="sr12">Your email</label><input id="emc13" type="email" name="email" autocomplete="email" placeholder="Your email" aria-invalid="false"><p class="emerr14" id="emec14" hidden>' + ERRI + '<span>Add an email I can write to.</span></p><p class="emtyp14" id="emct14" hidden>Did you mean <button type="button" class="sulink11"></button>?</p><p class="emok14">' + CONSENT + '</p><button type="button" class="rbtn13 press">Join the list</button><p class="rerr13" role="alert" hidden>That didn’t send. Try again in a moment.</p>';
    var inp = f.querySelector('input'), btn = f.querySelector('.rbtn13'), err = f.querySelector('.rerr13'), eml = f.querySelector('.emerr14');
    var typ = f.querySelector('.emtyp14'), typBtn = typ.querySelector('button');
    typBtn.onclick = function () { inp.value = typBtn.textContent; typ.hidden = true; inp.removeAttribute('aria-describedby'); inp.focus(); };
    var typo = function (onlyIfShown) {
      if (onlyIfShown && typ.hidden) return;
      var ok = !emailProblem(inp.value, inp.checkValidity()), fix = ok ? suggestEmail(inp.value) : null;
      if (ok && !eml.hidden) { eml.hidden = true; inp.setAttribute('aria-invalid', 'false'); if (inp.getAttribute('aria-describedby') === 'emec14') inp.removeAttribute('aria-describedby'); }
      typ.hidden = !fix; if (fix) typBtn.textContent = fix;
      if (fix) inp.setAttribute('aria-describedby', 'emct14'); else if (inp.getAttribute('aria-describedby') === 'emct14') inp.removeAttribute('aria-describedby');
    };
    inp.onblur = function () { typo(false); }; inp.oninput = function () { typo(true); };
    btn.onmousedown = keepFocus;
    var other = document.querySelector('#emh11'); if (other && other.value) inp.value = other.value;
    var go = function () {
      var bad = emailProblem(inp.value, inp.checkValidity());
      eml.hidden = !bad; inp.setAttribute('aria-invalid', bad ? 'true' : 'false');
      if (bad) { eml.querySelector('span').textContent = EM_MSG[bad]; typ.hidden = true; inp.setAttribute('aria-describedby', 'emec14'); inp.focus(); return; }
      if (typ.hidden) inp.removeAttribute('aria-describedby');
      if (me.state.suBusy) return;
      count('signup-start');
      btn.setAttribute('aria-busy', 'true'); err.hidden = true;
      me.setState({ suBusy: true, suErr: false, suEmail: inp.value, lv: me.chkLv });
      sendSignup(inp.value, me.chkLv, undefined, 'check').then(function (ok) {
        btn.removeAttribute('aria-busy');
        if (!ok) { me.setState({ suBusy: false }); err.hidden = false; return; }
        me._chkJoined = true; me.setState({ su: 'done', joined: true, suBusy: false });
        var box = document.getElementById('chk13'), h0 = box.offsetHeight;
        me.chkForm(); box.style.height = 'auto'; var h1 = box.offsetHeight; box.style.height = h0 + 'px'; void box.offsetHeight; box.style.height = h1 + 'px';
        setTimeout(function () { box.style.height = 'auto'; }, 380);
        var d = box.querySelector('.rdone13'); if (d) d.focus({ preventScroll: true });
      });
    };
    btn.onclick = go;
    inp.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); go(); } };
  }
  suInput(sc) { return document.querySelector(sc === 'h' ? '#emh11' : '#emf11'); }
  suNext(sc) {
    var el = this.suInput(sc); if (!el) return;
    // A missing or mistyped email gets Komichi's own line under the field, not the browser's bubble.
    var E = sc === 'h' ? 'emErrh' : 'emErrf', st = {};
    var bad = emailProblem(el.value, el.checkValidity());
    if (bad) { st[E] = bad; this.setState(st); el.focus(); return; }
    st[E] = false; this.setState(st);
    count('signup-start');
    var other = this.suInput(sc === 'h' ? 'f' : 'h'); if (other) other.value = el.value;
    // The level check already answered "Where are you now?".
    if (this.chkLv != null) { this.setState({ suEmail: el.value, lv: this.chkLv }); this.suDone(sc); return; }
    this.setState({ su: 'level', suEmail: el.value });
    this.focusSoon((sc === 'h' ? '#invite' : '#join') + ' .chip5');
    if (this.measureArrow) { setTimeout(this.measureArrow, 60); setTimeout(this.measureArrow, 360); }
  }
  // "Did you mean …?" is a hint, never a block: it appears when the field is left, follows edits while it shows, and goes when the address looks right.
  typoCheck(sc, onlyIfShown) {
    var el = this.suInput(sc), T = sc === 'h' ? 'typoh' : 'typof', st = {}; if (!el || (onlyIfShown && !this.state[T])) return;
    var ok = !emailProblem(el.value, el.checkValidity()), fix = ok ? suggestEmail(el.value) : null, E = sc === 'h' ? 'emErrh' : 'emErrf';
    // Once the address looks right, an old error under the field goes too.
    if (ok && this.state[E]) st[E] = false;
    if ((this.state[T] && this.state[T].fix) !== fix) st[T] = fix ? { fix: fix } : null;
    if (Object.keys(st).length) this.setState(st);
  }
  typoUse(sc) {
    var el = this.suInput(sc), T = sc === 'h' ? 'typoh' : 'typof', t = this.state[T], st = {}; if (!el || !t) return;
    el.value = t.fix; st[T] = null; this.setState(st); el.focus();
  }
  suBack(sc) {
    this.setState({ su: 'email', suErr: false, lvErr: false }); var me = this;
    setTimeout(function () { var el = me.suInput(sc); if (el) { el.focus({ preventScroll: true }); try { el.select(); } catch (x) {} } }, 60);
    if (this.measureArrow) { setTimeout(this.measureArrow, 60); setTimeout(this.measureArrow, 360); }
  }
  suDone(sc) {
    if (this.state.lv < 0) { this.setState({ lvErr: true }); this.focusSoon((sc === 'h' ? '#invite' : '#join') + ' .chip5'); return; }
    if (this.state.suBusy) return;
    this.setState({ suBusy: true, suErr: false }); var me = this;
    sendSignup(this.state.suEmail, this.state.lv, undefined, sc === 'h' ? 'price' : 'join').then(function (ok) {
      if (!ok) {
        me.setState({ suBusy: false, suErr: true });
        // The line sits under the button, which can be at the very bottom of the screen.
        setTimeout(function () { var el = document.querySelector((sc === 'h' ? '#invite' : '#join') + ' .suerr11'); if (el) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, 60);
        return;
      }
      me.setState({ su: 'done', joined: true, suBusy: false });
      if (me.chkRender) me.chkRender();
      me.focusSoon(sc === 'h' ? '#invite [data-done]' : '#joined5');
      if (me.measureArrow) { setTimeout(me.measureArrow, 60); setTimeout(me.measureArrow, 360); }
    });
  }
  lvKey(e) {
    var k = e.key, d = (k === 'ArrowDown' || k === 'ArrowRight') ? 1 : (k === 'ArrowUp' || k === 'ArrowLeft') ? -1 : 0; if (!d) return;
    e.preventDefault(); var g = e.currentTarget.parentElement, bs = Array.prototype.slice.call(g.querySelectorAll('.chip5'));
    var i = (bs.indexOf(e.currentTarget) + d + bs.length) % bs.length; this.setState({ lv: i, lvErr: false }); bs[i].focus();
  }
  // The footer's "Don’t count my visits": 'on' (counting), 'off' (turned off here) or 'gpc' (the browser says no).
  cntState() { return browserSaysNo() ? 'gpc' : turnedOff() ? 'off' : 'on'; }
  cntSet(off) {
    setTurnedOff(off);
    this.setState({ cnt: this.cntState(), cntAnim: true });
    // The row's text changes in place; keyboard focus moves to the row's new button.
    setTimeout(function () { var b = document.getElementById(off ? 'cnton5' : 'cntoff5'); if (b) b.focus({ preventScroll: true }); }, 0);
  }
  componentDidMount() {
    this.setState({ cnt: this.cntState() });
    this.modeInit();
    this.navWatch();
    this.fanWatch();
    this.checkMount();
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
    var LVV = this.lvVals();
    return Object.assign(LVV, {
      suE: s.su === 'email' ? '' : 'display:none', suLevel: s.su === 'level', suEmail: s.suEmail, suNo: s.suBusy ? 'true' : 'false', emErrh: !!s.emErrh, emErrf: !!s.emErrf, emInvh: s.emErrh ? 'true' : 'false', emInvf: s.emErrf ? 'true' : 'false', emDbh: s.emErrh ? 'emeh14' : s.typoh ? 'emth14' : '', emDbf: s.emErrf ? 'emef14' : s.typof ? 'emtf14' : '',
      emMsgh: EM_MSG[s.emErrh] || EM_MSG.empty, emMsgf: EM_MSG[s.emErrf] || EM_MSG.empty, doneBody: DONE_BODY,
      typoOnh: !!s.typoh, typoh: s.typoh ? s.typoh.fix : '', onTypoh: () => this.typoUse('h'), typoOnf: !!s.typof, typof: s.typof ? s.typof.fix : '', onTypof: () => this.typoUse('f'), lvErr: !!s.lvErr, lvDbh: s.lvErr ? 'lveh14' : '', lvDbf: s.lvErr ? 'lvef14' : '', suBusy: s.suBusy ? 'true' : 'false', suErr: !!s.suErr, onLvKey: (e) => this.lvKey(e),
      onSuNexth: () => this.suNext('h'), onSuBackh: () => this.suBack('h'), onSuDoneh: () => this.suDone('h'), onSuKeyh: (e) => { if (e.key === 'Enter') { e.preventDefault(); this.suNext('h'); } }, onKeepFocus: keepFocus, onSuBlurh: () => this.typoCheck('h', false), onSuInh: () => this.typoCheck('h', true),
      onSuNextf: () => this.suNext('f'), onSuBackf: () => this.suBack('f'), onSuDonef: () => this.suDone('f'), onSuKeyf: (e) => { if (e.key === 'Enter') { e.preventDefault(); this.suNext('f'); } }, onSuBlurf: () => this.typoCheck('f', false), onSuInf: () => this.typoCheck('f', true),

      cntOn: (s.cnt || 'on') === 'on', cntOff: s.cnt === 'off', cntGpc: s.cnt === 'gpc', cntAnim: s.cntAnim ? 'fcnt anim' : 'fcnt',
      onCntOff: () => this.cntSet(true), onCntOn: () => this.cntSet(false),
      mdL: s.dm ? 'false' : 'true', mdD: s.dm ? 'true' : 'false', onMdL: () => this.modeSet('light'), onMdD: () => this.modeSet('dark'),
      notJoined: !s.joined, isJoined: !!s.joined, onJoin: () => this.join(), onJoinHero: () => this.join(true), onJoinKey: (e) => { if (e.key === 'Enter') { e.preventDefault(); this.join(!e.target.closest('#join')); } }, onCopy: () => this.copy(), copyLabel: s.copied ? 'Link copied' : 'Copy link', copyNote: s.copied ? 'Link copied' : '',
      lv0: s.lv === 0 ? 'true' : 'false', lvT0: (s.lv === 0 || (s.lv < 0 && 0 === 0)) ? '0' : '-1', onLv0: () => this.setState({ lv: 0, lvErr: false }),
      lv1: s.lv === 1 ? 'true' : 'false', lvT1: (s.lv === 1 || (s.lv < 0 && 1 === 0)) ? '0' : '-1', onLv1: () => this.setState({ lv: 1, lvErr: false }),
      lv2: s.lv === 2 ? 'true' : 'false', lvT2: (s.lv === 2 || (s.lv < 0 && 2 === 0)) ? '0' : '-1', onLv2: () => this.setState({ lv: 2, lvErr: false }),
      lv3: s.lv === 3 ? 'true' : 'false', lvT3: (s.lv === 3 || (s.lv < 0 && 3 === 0)) ? '0' : '-1', onLv3: () => this.setState({ lv: 3, lvErr: false }),
      lv4: s.lv === 4 ? 'true' : 'false', lvT4: (s.lv === 4 || (s.lv < 0 && 4 === 0)) ? '0' : '-1', onLv4: () => this.setState({ lv: 4, lvErr: false }),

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
