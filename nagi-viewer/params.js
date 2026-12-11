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

  const EXPRESSIONS = {
    normal: {},
    smile: { smile: 1, brow: 0.3, eyeScale: 0.85, mouth: 0 },
    surprised: { brow: 1, eyeScale: 1.45, mouth: 0.9, smile: 0 },
  };
  const MOTIONS = {
    idle: (t) => ({ bob: 10 * Math.sin(t * 1.6), tilt: 2.5 * Math.sin(t * 0.8), pawHold: 3 * Math.sin(t * 1.6 + 1) }),
    wave: (t) => ({ bob: 8 * Math.sin(t * 1.6), tilt: 3 * Math.sin(t * 0.8), pawWave: 28 * Math.sin(t * 7), pawHold: 3 * Math.sin(t * 1.6 + 1) }),
  };

  // 自動瞬き: 周期4秒、閉じ0.16秒の三角波
  function autoBlink(t, period = 4, dur = 0.16) {
    const ph = t % period;
    return ph < dur ? 1 - Math.abs(ph / dur * 2 - 1) : 0;
  }

  // cue 正規化: 不明なexpression/motionは無視（現状維持）し、paramsは範囲内に収める
  function parseCue(raw) {
    let o = raw;
    if (typeof raw === 'string') { try { o = JSON.parse(raw); } catch (e) { return null; } }
    if (!o || typeof o !== 'object' || Array.isArray(o)) return null;
    const cue = { seq: o.seq === undefined ? null : o.seq, params: {} };
    if (typeof o.expression === 'string' && EXPRESSIONS[o.expression]) cue.expression = o.expression;
    if (typeof o.motion === 'string' && MOTIONS[o.motion]) cue.motion = o.motion;
    if (o.params && typeof o.params === 'object') {
      for (const n of names) if (Number.isFinite(Number(o.params[n])) && o.params[n] !== null) cue.params[n] = clamp(Number(o.params[n]), DEFS[n][0], DEFS[n][1]);
    }
    if (typeof o.autoBlink === 'boolean') cue.autoBlink = o.autoBlink;
    return cue;
  }

  const newState = () => ({ expression: 'normal', motion: 'idle', override: {}, autoBlink: true, seq: undefined });
  // 同じseqは再適用しない（ポーリングで毎回同じcueが来ても手動操作を潰さない）
  function applyCue(state, cue) {
    if (!cue) return state;
    if (cue.seq !== null && cue.seq === state.seq) return state;
    const s = { ...state, seq: cue.seq };
    if (cue.expression) s.expression = cue.expression;
    if (cue.motion) s.motion = cue.motion;
    if (cue.autoBlink !== undefined) s.autoBlink = cue.autoBlink;
    s.override = cue.params || {};  // 毎回置換: cueのparamsは「今の上書き」
    return s;
  }

  // 時刻tでの最終パラメータ = 既定 + 表情 + モーション + (自動瞬き) → override で上書き
  function computeParams(state, t) {
    const p = { ...defaults(), ...EXPRESSIONS[state.expression], ...MOTIONS[state.motion](t) };
    if (state.autoBlink) p.blink = Math.max(p.blink, autoBlink(t));
    return clampParams({ ...p, ...state.override });
  }

  // タイムライン(timeline.json)の時刻tの状態: その時刻以前の最後のcue + 音量由来のmouth（既存cue制御とは独立。同じ computeParams に渡せる）
  function stateAt(tl, t) {
    let c = tl.cues[0];
    for (const x of tl.cues) if (x.t <= t) c = x;
    const i = clamp(Math.floor(t * tl.fps), 0, tl.mouth.length - 1);
    return { expression: c.expression, motion: c.motion, override: { mouth: t >= tl.duration ? 0 : tl.mouth[i] }, autoBlink: true };
  }
  const subAt = (tl, t) => (tl.subs.find(s => t >= s.t0 && t < s.t1) || {}).text || '';

  // クレジットは音声の最後の2秒だけ（音声末尾 = 最終字幕t1 + 0.15）
  const creditAt = (tl, t) => t >= tl.subs[tl.subs.length - 1].t1 + 0.15 - 2;

  const api = { stateAt, subAt, creditAt, DEFS, names, EXPRESSIONS, MOTIONS, defaults, clampParams, autoBlink, parseCue, newState, applyCue, computeParams };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.NagiParams = api;
})(typeof window !== 'undefined' ? window : globalThis);
