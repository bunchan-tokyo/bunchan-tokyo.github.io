const P = window.NagiParams;
const cv = document.getElementById('cv'), ctx = cv.getContext('2d');
let tl = null, meta, imgs = {}, state = P.newState(), manual = null, cueStatus = 'cue: -';
const T0 = performance.now();

async function load() {
  meta = await (await fetch('layers/meta.json')).json();
  cv.width = cv.height = +new URLSearchParams(location.search).get('size') || 800;  // ?size=1600 は検証撮影用
  await Promise.all(Object.keys(meta.layers).map(n => new Promise((ok, ng) => {
    const i = new Image(); i.onload = () => { imgs[n] = i; ok(); }; i.onerror = ng; i.src = `layers/${n}.png`;
  })));
  const q = new URLSearchParams(location.search), tlUrl = q.get('tl');
  if (document.getElementById('sliders')) buildUI();
  if (tlUrl) {  // タイムライン再生モード（Shorts用）。?render=1 は外部から window.renderAt(t) で1コマずつ描画
    tl = await (await fetch(tlUrl)).json();
    if (!q.get('render')) requestAnimationFrame(tlFrame);
    window.renderAt = renderAt; window.ready = true; return;
  }
  requestAnimationFrame(frame); setInterval(pollCue, 500); pollCue();
}

async function pollCue() {
  try {
    const r = await fetch('cue.json?_=' + Date.now(), { cache: 'no-store' });
    if (!r.ok) throw new Error(r.status);
    const cue = P.parseCue(await r.text());
    if (!cue) { cueStatus = 'cue: invalid JSON (ignored)'; return; }
    if (manual) manual = null, document.getElementById('manual').checked = false;
    state = P.applyCue(state, cue, (performance.now() - T0) / 1000);
    cueStatus = `cue ok seq=${cue.seq} expr=${state.expression} motion=${state.motion}`;
  } catch (e) { cueStatus = 'cue: unreachable (' + e.message + ')'; }
}

// レイヤー描画: 原画座標(1600)の下書きキャンバスへ描き、最後に800へ縮小する。
// 縮小を最後に1回にすることで、静止時は原画と同一画素になり、レイヤー境の縮小ブレンド線(継ぎ目)が出ない。
const off = document.createElement('canvas'); off.width = off.height = 1600;
const octx = off.getContext('2d');
function draw(name, p, tf = {}) {
  const L = meta.layers[name], img = imgs[name]; if (!img) return;
  const px = tf.pivot ? tf.pivot[0] : L.x + L.w / 2, py = tf.pivot ? tf.pivot[1] : L.y + L.h / 2;
  octx.save();
  octx.translate(px + (tf.dx || 0), py + (tf.dy || 0));
  octx.rotate((tf.rot || 0) * Math.PI / 180);
  octx.scale(tf.sx || 1, tf.sy || 1);
  octx.globalAlpha = tf.alpha === undefined ? 1 : tf.alpha;
  octx.drawImage(img, L.x - px, L.y - py);
  octx.restore();
}
const center = n => [meta.layers[n].x + meta.layers[n].w / 2, meta.layers[n].y + meta.layers[n].h / 2];

// 重ね順: bg → 振る腕(根元を体の下へ差し込み) → 体 → 頭グループ → お腹 → ノートを持つ腕(頭の下端の上)
// bob は全パーツ共通で動かす（パーツ間のずれ＝継ぎ目を作らない）。
// 水面: ゆるい光の帯（背景の筋の目立ちを抑える）と、浮き沈み周期に合わせて広がる波紋リング。ナギの後ろにだけ描く
function drawWater(t) {
  octx.save(); octx.lineCap = 'round';
  for (let k = 0; k < 6; k++) {
    const y0 = 820 + k * 120; octx.beginPath();
    for (let x = -20; x <= 1620; x += 40) { const y = y0 + 9 * Math.sin(x / 110 + t * 0.7 + k * 1.7); x < 0 ? octx.moveTo(x, y) : octx.lineTo(x, y); }
    octx.strokeStyle = `rgba(255,255,255,${0.07 + 0.04 * Math.sin(t * 0.9 + k)})`; octx.lineWidth = 10; octx.stroke();
  }
  const per = 2 * Math.PI / 1.6;  // idle の bob 周期
  for (let r = 0; r < 2; r++) {
    const u = ((t / per) + r / 2) % 1;
    octx.beginPath(); octx.ellipse(800, 1180, 120 + 480 * u, 30 + 120 * u, 0, 0, 2 * Math.PI);
    octx.strokeStyle = `rgba(255,255,255,${0.5 * (1 - u) * Math.min(1, u * 6)})`; octx.lineWidth = 5 * (1 - u) + 2; octx.stroke();
  }
  octx.restore();
}

function render(p, t = 0) {
  octx.clearRect(0, 0, 1600, 1600);
  const pv = meta.pivots, bob = p.bob;
  if (!document.getElementById('ill')) { draw('bg', p); drawWater(t); }  // Shorts(全画面シーン)ではナギは枠・背景なしで描く
  // ナギ全体: 呼吸(拡縮)とスウェイ(回転)を体の下側の支点で適用。背景は動かさない
  octx.save();
  octx.translate(pv.sway[0], pv.sway[1]); octx.rotate(p.sway * Math.PI / 180); octx.scale(p.breathe, p.breathe); octx.translate(-pv.sway[0], -pv.sway[1]);
  draw('arm_wave', p, { pivot: pv.arm_wave, rot: p.pawWave, dy: bob });
  draw('body', p, { dy: bob });
  octx.save();
  octx.translate(pv.head[0] + p.headX, pv.head[1] + bob + p.nod); octx.rotate(p.tilt * Math.PI / 180); octx.translate(-pv.head[0], -pv.head[1]);
  draw('head', p);
  const browDy = -p.brow * 14, es = p.eyeScale, open = 1 - p.blink;
  for (const s of ['l', 'r']) {
    draw('brow_' + s, p, { dy: browDy });
    draw('eye_' + s, p, { dx: p.gazeX, dy: p.gazeY, sx: es, sy: Math.max(0.06, es * open) });
  }
  // 口: 閉口(左右の弧)と開口は排他。半透明で重ねない。どちらも付け根(人中の下端)を支点に拡縮する
  const mo = p.mouth, j = pv.mouth;
  if (mo < MOUTH_OPEN_AT) draw('mouth', p, { pivot: j, sx: 1 + 0.1 * p.smile, sy: 1 + 0.06 * p.smile });
  else draw('mouth_open', p, { pivot: j, sx: 0.6 + 0.4 * mo, sy: 0.2 + 0.8 * mo });
  octx.restore();
  draw('belly', p, { dy: bob });
  draw('arm_hold', p, { pivot: pv.arm_hold, dy: bob + p.pawHold });
  octx.restore();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.imageSmoothingQuality = 'high';
  ctx.clearRect(0, 0, cv.width, cv.height);
  ctx.drawImage(off, 0, 0, cv.width, cv.height);
}
const MOUTH_OPEN_AT = 0.06;

function renderAt(t) {
  render(P.computeParams(P.stateAt(tl, t), t), t);
  const ic = document.getElementById('ill'), cut = (tl.ills || []).filter(x => x.t0 <= t).pop();
  if (ic && cut && window.NagiIll) NagiIll.scene(ic.getContext('2d'), cut.name, t - cut.t0);
  const sub = document.getElementById('sub'); if (sub) sub.textContent = P.subAt(tl, t);
  const cr = document.getElementById('credit'); if (cr) cr.style.visibility = P.creditAt(tl, t) ? 'visible' : 'hidden';
}
function tlFrame() {
  const a = document.getElementById('voice');
  renderAt(a && !a.paused ? a.currentTime : 0);
  requestAnimationFrame(tlFrame);
}

function frame(now) {
  const t = (now - T0) / 1000;
  const p = manual ? P.clampParams(manual) : P.computeParams(state, t);
  render(p, t);
  document.getElementById('status').textContent = cueStatus + (manual ? ' | MANUAL' : '');
  for (const n of P.names) { const el = document.getElementById('v_' + n); if (el && !manual) el.value = p[n]; }
  requestAnimationFrame(frame);
}

function buildUI() {
  const box = document.getElementById('sliders');
  const man = document.getElementById('manual');
  man.onchange = () => { manual = man.checked ? Object.fromEntries(P.names.map(n => [n, +document.getElementById('v_' + n).value])) : null; };
  for (const n of P.names) {
    const [lo, hi] = P.DEFS[n];
    const row = document.createElement('label');
    row.innerHTML = `${n} <input type="range" id="v_${n}" min="${lo}" max="${hi}" step="${(hi - lo) / 200}" value="${P.DEFS[n][2]}">`;
    row.querySelector('input').oninput = e => { if (!manual) { man.checked = true; man.onchange(); } manual[n] = +e.target.value; };
    box.appendChild(row);
  }
  for (const [id, key] of [['expr', 'expression'], ['mot', 'motion']]) {
    const sel = document.getElementById(id);
    for (const k of Object.keys(key === 'expression' ? P.EXPRESSIONS : P.MOTIONS)) sel.add(new Option(k, k));
    sel.onchange = () => { man.checked = false; manual = null; state = { ...state, [key]: sel.value, override: {} }; };
  }
}
load();
