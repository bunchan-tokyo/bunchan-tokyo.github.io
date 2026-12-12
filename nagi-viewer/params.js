// パラメータ計算とcue処理（DOM非依存・純関数）。ブラウザでは window.NagiParams、Nodeでは module.exports。
(function (root) {
  // パラメータ定義: [最小, 最大, 既定]
  const DEFS = {
    bob: [-40, 40, 0],      // 浮き沈み px（+が下）
    tilt: [-4, 4, 0],       // 頭の傾き 度（首の下地が足りる範囲に制限）
    blink: [0, 1, 0],       // 0=開 1=閉
    mouth: [0, 1, 0],       // 口の開き
    smile: [0, 1, 0],       // 口角の広がり
    brow: [-1, 1, 0],       // 眉の上下（+上）
    eyeScale: [0.5, 1.6, 1],// 目の大きさ
    pawWave: [-32, 32, 0],  // 振る腕の角度 度（付け根の下地が足りる範囲に制限）
    pawHold: [-3, 3, 0],    // ノートを持つ腕の上下 px（頭との境が開かない範囲に制限）
    breathe: [0.97, 1.03, 1], // 呼吸: ナギ全体の拡縮（背景は動かさない）
    sway: [-3, 3, 0],       // 体全体の左右スウェイ 度（体の下側を支点に回転）
    gazeX: [-6, 6, 0],      // 視線: 目の位置 px
    gazeY: [-6, 6, 0],
    nod: [0, 10, 0],        // うなずき: 頭だけ下がる px（頭の下端は体へ差し込み済みなので下方向のみ）
    headX: [-5, 5, 0],      // 頭の左右 px（首振り）
  };
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const names = Object.keys(DEFS);
  const defaults = () => Object.fromEntries(names.map(n => [n, DEFS[n][2]]));
  function clampParams(p) {
    const out = {};
    for (const n of names) {
      const v = Number(p && p[n]);
      out[n] = Number.isFinite(v) ? clamp(v, DEFS[n][0], DEFS[n][1]) : DEFS[n][2];
    }
    return out;
  }

  const EASE = 0.35;  // 表情・モーション切替のイージング秒数
  const EXPRESSIONS = {
    normal: {},
    smile: { smile: 1, brow: 0.3, eyeScale: 0.85, mouth: 0 },
    surprised: { brow: 1, eyeScale: 1.45, mouth: 0.9, smile: 0 },
  };
  // 待機の生命感: 呼吸・スウェイ・頭の微細な傾き・視線移動（idle/wave 共通）
  const life = t => ({
    breathe: 1 + 0.012 * Math.sin(t * 2.0), sway: 1.5 * Math.sin(t * 0.9 + 0.5), headX: 2 * Math.sin(t * 0.5 + 2),
    gazeX: 4.5 * Math.sin(t * 0.55) * Math.cos(t * 0.31 + 1), gazeY: 2.5 * Math.sin(t * 0.43 + 2) * Math.cos(t * 0.27),
  });
  const MOTIONS = {
    idle: (t) => ({ ...life(t), bob: 10 * Math.sin(t * 1.6), tilt: 2.5 * Math.sin(t * 0.8) + 0.8 * Math.sin(t * 2.3 + 1), pawHold: 3 * Math.sin(t * 1.6 + 1) }),
    wave: (t) => ({ ...life(t), bob: 8 * Math.sin(t * 1.6), tilt: 3 * Math.sin(t * 0.8) + 0.8 * Math.sin(t * 2.3 + 1), pawWave: 28 * Math.sin(t * 7), pawHold: 3 * Math.sin(t * 1.6 + 1) }),
  };

  // 自動瞬き: 周期4秒、閉じ0.16秒の三角波
  function autoBlink(t, period = 4, dur = 0.16) {
    const ph = t % period;
    return ph < dur ? 1 - Math.abs(ph / dur * 2 - 1) : 0;
  }

  // 瞬きパターン: 擬似乱数で間隔2.4〜5.2秒、3回に1回は二回瞬き(0.3秒後にもう一度)。決定的なので撮り直しても同じ
  const hash = k => { const x = Math.sin(k * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const BLINKS = (() => { const a = []; let t = 1.8; for (let k = 0; t < 3600; k++) { a.push(t); if (hash(k) < 0.34) a.push(t + 0.3); t += 2.4 + 2.8 * hash(k + 99); } return a; })();
  function blinkPattern(t, dur = 0.16) {
    let v = 0;
    for (const b of BLINKS) { if (b > t) break; const ph = t - b; if (ph < dur) v = Math.max(v, 1 - Math.abs(ph / dur * 2 - 1)); }
    return v;
  }

  // ジェスチャー: u=0..1 の進行から加算パラメータを返す。env=sin(πu) で入りと戻りを滑らかに
  const env = u => Math.sin(Math.PI * u);
  const GESTURES = {
    nod: { dur: 1.0, fn: u => ({ nod: 9 * (0.5 - 0.5 * Math.cos(4 * Math.PI * u)) }) },
    shake: { dur: 1.1, fn: u => ({ headX: 4 * Math.sin(4 * Math.PI * u) * env(u), tilt: 3 * Math.sin(4 * Math.PI * u) * env(u), gazeX: 4 * Math.sin(4 * Math.PI * u) * env(u) }) },
    paws: { dur: 1.3, fn: u => ({ pawWave: 26 * Math.sin(6 * Math.PI * u) * env(u), pawHold: 3 * Math.sin(6 * Math.PI * u + 1) * env(u), sway: 1 * Math.sin(6 * Math.PI * u) * env(u) }) },
    hop: { dur: 0.7, fn: u => ({ bob: -28 * env(u), breathe: 0.015 * env(u) }) },
    rock: { dur: 1.5, fn: u => ({ sway: 2.5 * Math.sin(6 * Math.PI * u) * env(u), bob: 4 * Math.sin(6 * Math.PI * u + 1) * env(u) }) },  // 足バタバタの代替（足は分離できない）
  };
  const smooth = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
  const mixObj = (a, b, w, base = {}) => { const o = {}; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const x = a[k] === undefined ? (base[k] || 0) : a[k], y = b[k] === undefined ? (base[k] || 0) : b[k]; o[k] = x + (y - x) * w; } return o; };

  // cue 正規化: 不明なexpression/motionは無視（現状維持）し、paramsは範囲内に収める
  function parseCue(raw) {
    let o = raw;
    if (typeof raw === 'string') { try { o = JSON.parse(raw); } catch (e) { return null; } }
    if (!o || typeof o !== 'object' || Array.isArray(o)) return null;
    const cue = { seq: o.seq === undefined ? null : o.seq, params: {} };
    if (typeof o.gesture === 'string' && GESTURES[o.gesture]) cue.gesture = o.gesture;
    if (typeof o.expression === 'string' && EXPRESSIONS[o.expression]) cue.expression = o.expression;
    if (typeof o.motion === 'string' && MOTIONS[o.motion]) cue.motion = o.motion;
    if (o.params && typeof o.params === 'object') {
      for (const n of names) if (Number.isFinite(Number(o.params[n])) && o.params[n] !== null) cue.params[n] = clamp(Number(o.params[n]), DEFS[n][0], DEFS[n][1]);
    }
    if (typeof o.autoBlink === 'boolean') cue.autoBlink = o.autoBlink;
    return cue;
  }

  const newState = () => ({ expression: 'normal', motion: 'idle', override: {}, autoBlink: true, seq: undefined, gestures: [] });
  // 同じseqは再適用しない（ポーリングで毎回同じcueが来ても手動操作を潰さない）
  // t(秒)を渡すと表情/モーション切替をイージングし、gestureの開始時刻にもなる。省略時は即切替（従来動作）
  function applyCue(state, cue, t) {
    if (!cue) return state;
    if (cue.seq !== null && cue.seq === state.seq) return state;
    const s = { ...state, seq: cue.seq };
    if (t !== undefined) {
      if (cue.expression && cue.expression !== state.expression) Object.assign(s, { prevExpression: state.expression, exprT: t });
      if (cue.motion && cue.motion !== state.motion) Object.assign(s, { prevMotion: state.motion, motionT: t });
      if (cue.gesture) s.gestures = [...(state.gestures || []), { name: cue.gesture, t0: t }];
    }
    if (cue.expression) s.expression = cue.expression;
    if (cue.motion) s.motion = cue.motion;
    if (cue.autoBlink !== undefined) s.autoBlink = cue.autoBlink;
    s.override = cue.params || {};  // 毎回置換: cueのparamsは「今の上書き」
    return s;
  }

  // 時刻tでの最終パラメータ = 既定 + 表情 + モーション + (自動瞬き) → override で上書き
  function computeParams(state, t) {
    const we = state.exprT === undefined ? 1 : smooth((t - state.exprT) / EASE), wm = state.motionT === undefined ? 1 : smooth((t - state.motionT) / EASE);
    const ex = we < 1 ? mixObj(EXPRESSIONS[state.prevExpression] || {}, EXPRESSIONS[state.expression], we, defaults()) : EXPRESSIONS[state.expression];
    const mo = wm < 1 ? mixObj(MOTIONS[state.prevMotion || 'idle'](t), MOTIONS[state.motion](t), wm) : MOTIONS[state.motion](t);
    const p = { ...defaults(), ...ex, ...mo };
    for (const g of state.gestures || []) {
      const u = (t - g.t0) / GESTURES[g.name].dur;
      if (u >= 0 && u < 1) for (const [k, v] of Object.entries(GESTURES[g.name].fn(u))) p[k] = (p[k] === undefined ? 0 : p[k]) + v;
    }
    if (state.autoBlink) p.blink = Math.max(p.blink, blinkPattern(t));
    return clampParams({ ...p, ...state.override });
  }

  // タイムライン(timeline.json)の時刻tの状態: その時刻以前の最後のcue + 音量由来のmouth（既存cue制御とは独立。同じ computeParams に渡せる）
  function stateAt(tl, t) {
    let c = tl.cues[0];
    for (const x of tl.cues) if (x.t <= t) c = x;
    const i = clamp(Math.floor(t * tl.fps), 0, tl.mouth.length - 1);
    const ci = tl.cues.indexOf(c), pc = tl.cues[ci - 1];
    const st = { expression: c.expression, motion: c.motion, override: { mouth: t >= tl.duration ? 0 : tl.mouth[i] }, autoBlink: true, gestures: tl.gestures || [] };
    if (pc) Object.assign(st, { prevExpression: pc.expression, prevMotion: pc.motion, exprT: c.t, motionT: c.t });
    return st;
  }
  const subAt = (tl, t) => (tl.subs.find(s => t >= s.t0 && t < s.t1) || {}).text || '';

  // クレジットは音声の最後の2秒だけ（音声末尾 = 最終字幕t1 + 0.15）
  const creditAt = (tl, t) => t >= tl.subs[tl.subs.length - 1].t1 + 0.15 - 2;

  const api = { GESTURES, blinkPattern, stateAt, subAt, creditAt, DEFS, names, EXPRESSIONS, MOTIONS, defaults, clampParams, autoBlink, parseCue, newState, applyCue, computeParams };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.NagiParams = api;
})(typeof window !== 'undefined' ? window : globalThis);
