const P = window.NagiParams;
const cv = document.getElementById('cv'), ctx = cv.getContext('2d');
let meta, imgs = {}, state = P.newState(), manual = null, cueStatus = 'cue: -';
const T0 = performance.now();

async function load() {
  meta = await (await fetch('layers/meta.json')).json();
  cv.width = cv.height = 800;
  await Promise.all(Object.keys(meta.layers).map(n => new Promise((ok, ng) => {
    const i = new Image(); i.onload = () => { imgs[n] = i; ok(); }; i.onerror = ng; i.src = `layers/${n}.png`;
  })));
  buildUI(); requestAnimationFrame(frame); setInterval(pollCue, 500); pollCue();
}

async function pollCue() {
  try {
    const r = await fetch('cue.json?_=' + Date.now(), { cache: 'no-store' });
    if (!r.ok) throw new Error(r.status);
    const cue = P.parseCue(await r.text());
    if (!cue) { cueStatus = 'cue: invalid JSON (ignored)'; return; }
    if (manual) manual = null, document.getElementById('manual').checked = false;
    state = P.applyCue(state, cue);
    cueStatus = `cue ok seq=${cue.seq} expr=${state.expression} motion=${state.motion}`;
  } catch (e) { cueStatus = 'cue: unreachable (' + e.message + ')'; }
}

// レイヤー描画: 原画座標(1600)→キャンバス(800)。pivotを中心に回転/拡縮
function draw(name, p, tf = {}) {
  const L = meta.layers[name], img = imgs[name]; if (!img) return;
  const px = tf.pivot ? tf.pivot[0] : L.x + L.w / 2, py = tf.pivot ? tf.pivot[1] : L.y + L.h / 2;
  ctx.save();
  ctx.translate(px + (tf.dx || 0), py + (tf.dy || 0));
  ctx.rotate((tf.rot || 0) * Math.PI / 180);
  ctx.scale(tf.sx || 1, tf.sy || 1);
  ctx.globalAlpha = tf.alpha === undefined ? 1 : tf.alpha;
  ctx.drawImage(img, L.x - px, L.y - py);
  ctx.restore();
}
const center = n => [meta.layers[n].x + meta.layers[n].w / 2, meta.layers[n].y + meta.layers[n].h / 2];

function render(p) {
  ctx.setTransform(0.5, 0, 0, 0.5, 0, 0);
  ctx.clearRect(0, 0, 1600, 1600);
  const pv = meta.pivots, bob = p.bob;
  draw('bg', p);
  draw('body', p, { dy: bob * 0.5 });
  draw('arm_hold', p, { pivot: pv.arm_hold, dy: bob * 0.5 + p.pawHold });
  // 頭グループ: 頭の枢軸まわりに回転。子パーツは同じ変換を共有
  ctx.save();
  ctx.translate(pv.head[0], pv.head[1] + bob); ctx.rotate(p.tilt * Math.PI / 180); ctx.translate(-pv.head[0], -pv.head[1]);
  draw('head', p);
  const browDy = -p.brow * 14, es = p.eyeScale, open = 1 - p.blink;
  for (const s of ['l', 'r']) {
    draw('brow_' + s, p, { dy: browDy });
    draw('eye_' + s, p, { sx: es, sy: Math.max(0.06, es * open) });
  }
  const mo = p.mouth, ms = 1 + 0.3 * p.smile;
  const mc = center('mouth');
  draw('mouth', p, { pivot: [mc[0], meta.layers.mouth.y], sx: ms, sy: 1 + 0.15 * p.smile, dy: mo * 6, alpha: 1 - Math.min(1, mo * 1.5) });
  if (mo > 0.02) draw('mouth_open', p, { pivot: [center('mouth_open')[0], meta.layers.mouth_open.y], sx: 0.7 + 0.5 * p.smile * 0 + 0.3 * mo, sy: mo, alpha: Math.min(1, mo * 3) });
  ctx.restore();
  draw('arm_wave', p, { pivot: pv.arm_wave, rot: p.pawWave, dy: bob * 0.5 });
}

function frame(now) {
  const t = (now - T0) / 1000;
  const p = manual ? P.clampParams(manual) : P.computeParams(state, t);
  render(p);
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
