// 挿絵パネル(900x580)。コード描画のフラット風ベクター。drawIll(ctx, name, u): u = そのカットが始まってからの秒。
(function () {
  const W = 900, H = 580, INK = '#33304a';
  const ease = x => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x), cl = (x, a, b) => Math.max(a, Math.min(b, x));
  let c;
  function st(fill, lw = 7) { if (fill) { c.fillStyle = fill; c.fill(); } if (lw) { c.strokeStyle = INK; c.lineWidth = lw; c.lineJoin = c.lineCap = 'round'; c.stroke(); } }
  const rect = (x, y, w, h, r, fill, lw) => { c.beginPath(); c.roundRect(x, y, w, h, r); st(fill, lw); };
  const circ = (x, y, r, fill, lw) => { c.beginPath(); c.arc(x, y, r, 0, 7); st(fill, lw); };
  const ell = (x, y, rx, ry, fill, lw, rot = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, 7); st(fill, lw); };
  const poly = (pts, fill, lw) => { c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); st(fill, lw); };
  const line = (x1, y1, x2, y2, col = INK, lw = 7) => { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.strokeStyle = col; c.lineWidth = lw; c.lineCap = 'round'; c.stroke(); };
  const text = (s, x, y, size, col = INK, w = 900) => { c.font = `900 ${size}px "Noto Sans CJK JP",sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = col; c.fillText(s, x, y, w); };
  const sky = (a, b) => { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, W, H); };
  const arrow = (x, y1, y2, col = '#f08a3c') => { line(x, y1, x, y2, col, 12); c.beginPath(); c.moveTo(x - 20, y2 + (y2 < y1 ? 6 : -6)); c.lineTo(x, y2 - (y2 < y1 ? 22 : -22)); c.lineTo(x + 20, y2 + (y2 < y1 ? 6 : -6)); c.fillStyle = col; c.fill(); };
  const person = (x, y, col) => { circ(x, y - 70, 26, '#ffd9b0', 6); rect(x - 30, y - 40, 60, 90, 22, col, 6); };
  function escLanes(u) { [140, 470].forEach(x0 => { rect(x0, 100, 290, 440, 30, '#cfd6e0', 6); for (let y = 100 + (u * 60) % 50; y < 530; y += 50) line(x0 + 12, y, x0 + 278, y, '#aab3c2', 6); }); }
  const SILVER ='#e6eaf0', SILVER_D = '#aab3c2', COPPER = '#d98a56', COPPER_D = '#a85f34';
  function waves(y0, col, u, amp = 8) { c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 20) c.lineTo(x, y0 + amp * Math.sin(x / 70 + u * 2)); c.lineTo(W, H); c.closePath(); c.fillStyle = col; c.fill(); }
  function coin(x, y, rx, ry, thick, face, edge, label, lsz) {
    ell(x, y + thick, rx, ry, edge, 7); rect(x - rx, y, rx * 2, thick, 0, edge, 0); line(x - rx, y, x - rx, y + thick); line(x + rx, y, x + rx, y + thick);
    ell(x, y + thick, rx, ry, edge, 0); c.beginPath(); c.ellipse(x, y + thick, rx, ry, 0, 0, Math.PI); st(null, 7);
    ell(x, y, rx, ry, face, 7); if (label) { c.save(); c.translate(x, y); c.scale(1, ry / rx); text(label, 0, 0, lsz, INK); c.restore(); }
  }
  function signal(lit, glow) {
    rect(130, 190, 640, 230, 70, '#4a5a6a'); rect(160, 215, 580, 180, 55, '#3b4856', 0);
    ['#ee5b5b', '#f4c64a', '#4fcf8a'].forEach((col, i) => {
      const x = 270 + i * 180, on = lit === i;
      if (on && glow) { const g = c.createRadialGradient(x, 305, 20, x, 305, 150); g.addColorStop(0, col + 'aa'); g.addColorStop(1, col + '00'); c.fillStyle = g; c.fillRect(x - 160, 150, 320, 310); }
      circ(x, 305, 62, on ? col : '#26303b', 7);
    });
    rect(430, 420, 40, 140, 0, '#4a5a6a', 7);
  }
  function post(kind, x, y, s) {
    c.save(); c.translate(x, y); c.scale(s, s);
    if (kind === 'red') {
      rect(-90, -170, 180, 300, 40, '#e0443c'); ell(0, -170, 90, 36, '#ea6a5e', 7); rect(-60, -60, 120, 18, 9, '#5a1c1c'); rect(-70, 10, 140, 70, 16, '#c93a33', 5);
      text('〒', 0, 45, 56, '#fff'); rect(-70, 130, 140, 28, 8, '#44415a');
    } else {
      rect(-12, -10, 24, 170, 0, '#6b5a4a'); rect(-85, -190, 170, 210, 14, '#3d3a46'); poly([[-105, -190], [0, -250], [105, -190]], '#2b2933');
      for (let i = 1; i < 4; i++) line(-85 + i * 42, -180, -85 + i * 42, 10, '#58555f', 4);
      rect(-55, -120, 110, 16, 8, '#cbb36a', 5); rect(-45, -50, 90, 50, 8, '#58555f', 5);
    }
    c.restore();
  }
  function face(cx, cy, k, col) {  // 人物シルエット（特定の人物ではない）
    circ(cx, cy - 22 * k, 34 * k, col, 0); c.beginPath(); c.ellipse(cx, cy + 66 * k, 62 * k, 52 * k, 0, Math.PI, 0); c.fillStyle = col; c.fill();
  }
  function bill(x, y, rot, u, glow) {
    c.save(); c.translate(x, y); c.rotate(rot);
    rect(-270, -140, 540, 280, 18, '#cfe2c6'); rect(-250, -120, 500, 240, 10, null, 4);
    for (let i = 0; i < 5; i++) line(-240, -90 + i * 45, -120, -90 + i * 45, '#9db99a', 5);
    for (let i = 0; i < 4; i++) line(130, -80 + i * 55, 235, -80 + i * 55, '#9db99a', 5);
    ell(0, 0, 92, 108, glow ? `rgba(255,248,200,${0.35 + 0.65 * glow})` : '#bcd3b6', 6);
    if (glow) { c.save(); c.globalAlpha = glow; face(0, 10, 1.15, '#8aa886'); c.restore(); }
    c.restore();
  }
  function tick(x, y, k = 1) { c.beginPath(); c.moveTo(x - 40 * k, y); c.lineTo(x - 10 * k, y + 32 * k); c.lineTo(x + 44 * k, y - 36 * k); c.strokeStyle = '#3aa86b'; c.lineWidth = 16 * k; c.lineCap = c.lineJoin = 'round'; c.stroke(); }

  const CUTS = {
    coin_water(u) {
      sky('#e5f4fb', '#c4e5f5'); circ(780, 90, 46, '#ffe08a', 0); waves(340, '#7ec4e8', u); waves(420, '#5fb0dc', u + 1, 6);
      for (let k = 0; k < 3; k++) { const f = ((u / 2.4) + k / 3) % 1; c.globalAlpha = 0.7 * (1 - f); ell(450, 350, 120 + 200 * f, 14 + 26 * f, null, 5); c.globalAlpha = 1; }
      const dy = 4 * Math.sin(u * 2.2); coin(450, 296 + dy, 150, 36, 18, SILVER, SILVER_D, '1', 70);
    },
    coin_weight(u) {
      sky('#fff4dc', '#fbe3b5'); const a = ease(u / 1.2) * 11 * Math.PI / 180;
      rect(430, 330, 40, 200, 0, '#a07a52'); rect(340, 520, 220, 30, 14, '#8a6540');
      c.save(); c.translate(450, 330); c.rotate(-a); line(-300, 0, 300, 0, INK, 12); c.restore();
      [-1, 1].forEach(s => {
        const px = 450 + s * 300 * Math.cos(a), py = 330 - s * 300 * Math.sin(a) * 1, bx = px, by = py + 150;
        line(px, py, bx - 90, by, INK, 5); line(px, py, bx + 90, by, INK, 5); rect(bx - 120, by, 240, 18, 9, '#c9b78f');
        if (s < 0) { rect(bx - 60, by - 100, 120, 100, 16, SILVER); text('1', bx, by - 50, 66); } else { rect(bx - 60, by - 100, 120, 100, 30, '#8fd0f0'); text('水', bx, by - 50, 62); }
      });
      circ(450, 330, 16, '#f6a43c', 6);
      c.globalAlpha = ease((u - 1) / 0.6); text('約2.7倍', 450, 70, 80, '#d2603a'); text('同じ体積なら', 450, 140, 40); c.globalAlpha = 1;
    },
    coin_dent(u) {
      sky('#e5f4fb', '#cfe9f7'); const p = ease(u / 1.8), dent = 40 * p, cy = 258 + dent * 0.9 - 70 * (1 - p);
      c.beginPath(); c.moveTo(-10, H + 20); for (let x = -10; x <= W + 10; x += 10) c.lineTo(x, 300 + dent * Math.exp(-(((x - 450) / 150) ** 2)) + 3 * Math.sin(x / 60 + u * 2)); c.lineTo(W + 10, H + 20); c.closePath(); st('#79c2e8', 7);
      ell(450, cy + 18, 175, 28, SILVER_D, 0); rect(275, cy, 350, 26, 12, SILVER); ell(450, cy, 175, 22, SILVER, 6);
      const pu = 0.6 + 0.4 * Math.sin(u * 4); c.globalAlpha = p * pu; [350, 450, 550].forEach(x => arrow(x, 480, 400 + 4 * Math.sin(u * 4))); c.globalAlpha = 1;
      c.globalAlpha = p; text('表面張力', 450, 520, 56, '#fff'); c.globalAlpha = 1;
    },
    coin_sink(u) {
      sky('#e5f4fb', '#cfe9f7'); waves(250, '#79c2e8', u, 4); c.fillStyle = '#5fb0dc'; c.fillRect(0, 520, W, 60);
      const fall = ease(u / 0.8); c.save(); c.translate(250, 60); c.rotate(2.1);
      rect(-50, -80, 100, 150, 24, '#f58fb2'); rect(-22, 70, 44, 40, 8, '#ffd45a'); c.restore();
      if (u < 1.0) { c.beginPath(); c.ellipse(310, 130 + 130 * fall, 14, 20, 0, 0, 7); st('#ffd0e1', 5); }
      for (let k = 0; k < 3; k++) { const f = cl((u - 0.9) / 1.5, 0, 1); c.globalAlpha = 0.5 * (1 - f); ell(340, 262, 30 + 160 * f, 8 + 12 * f, null, 5); c.globalAlpha = 1; }
      const s = ease((u - 0.9) / 2.2), y = 250 + 230 * s, r = s * 1.1;
      c.save(); c.translate(450, y); c.rotate(r); coin(0, 0, 100, 24, 14, SILVER, SILVER_D, '1', 46); c.restore();
      for (let k = 0; k < 5; k++) { const f = (u * 0.5 + k * 0.2) % 1; circ(400 + 20 * k + 10 * Math.sin(f * 9 + k), 520 - 250 * f, 8 + k, 'rgba(255,255,255,.7)', 3); }
    },
    bill_plain(u) { sky('#fdf3e0', '#f6dfb8'); bill(450, 290 + 6 * Math.sin(u * 2), -0.06, u, 0); },
    bill_light(u) {
      sky('#ffeaa8', '#fff6d6'); const g = ease(u / 1.5);
      c.save(); c.translate(790, 80); for (let k = 0; k < 12; k++) { c.rotate(Math.PI / 6); line(80, 0, 130 + 14 * Math.sin(u * 3 + k), 0, '#f6b93c', 8); } c.restore(); circ(790, 80, 56, '#ffd24a', 7);
      c.save(); c.globalAlpha = 0.25 * g; poly([[790, 80], [180, 160], [720, 470]], '#fff', 0); c.restore(); bill(430, 310, -0.1, u, g);
    },
    bill_thin(u) {
      sky('#eaf2fb', '#dbe8f5'); const k = ease(u / 1.2);
      c.beginPath(); c.moveTo(60, 260); c.lineTo(840, 260); c.lineTo(840, 360); for (let x = 840; x >= 60; x -= 10) { const t = (x - 60) / 780, th = 20 + 70 * Math.max(0, Math.sin(t * 9)) ** 0.7 * k; c.lineTo(x, 340 + th - 20); } c.closePath(); st('#e7dcc2', 7);
      [150, 300, 450, 600, 750].forEach((x, i) => { c.globalAlpha = 0.5 + 0.5 * Math.sin(u * 3 + i); arrow(x, 540, 460, '#f6b93c'); c.globalAlpha = 1; });
      text('厚い・うすいで', 450, 90, 54); text('図柄が浮かぶ', 450, 160, 54, '#d2603a');
    },
    bill_check(u) {
      sky('#fdf3e0', '#f6dfb8'); bill(450, 300, -0.04, u, 1); const mx = 300 + 300 * ease(u / 1.4), my = 250;
      line(mx + 70, my + 80, mx + 140, my + 170, '#8a6540', 22); circ(mx, my, 90, 'rgba(255,255,255,.55)', 12); c.globalAlpha = ease((u - 1.2) / 0.4); tick(760, 90, 1.5); c.globalAlpha = 1;
    },
    mh_round(u) {
      sky('#8a8f99', '#6f747e'); for (let i = 0; i < 6; i++) line(0, 80 + i * 110, W, 80 + i * 110, '#7b808a', 4);
      circ(450, 300, 220, '#4d535e', 8); circ(450, 300, 190, '#6a717d', 6); c.save(); c.translate(450, 300); c.rotate(u * 0.15);
      for (let i = -5; i <= 5; i++) { line(i * 38, -150, i * 38, 150, '#4d535e', 5); line(-150, i * 38, 150, i * 38, '#4d535e', 5); } c.restore();
      c.beginPath(); c.arc(450, 300, 100, 0, 7); c.fillStyle = '#6a717d'; c.fill(); c.strokeStyle = '#4d535e'; c.lineWidth = 7; c.stroke(); circ(450, 300, 40, '#8a919d', 6);
    },
    mh_square(u) {
      sky('#b9d7ee', '#a6c8e2'); rect(0, 330, 300, 250, 0, '#9b7b58'); rect(600, 330, 300, 250, 0, '#9b7b58'); rect(300, 330, 300, 250, 0, '#3a3140', 0); line(300, 330, 300, 580); line(600, 330, 600, 580);
      const f = ease((u - 0.7) / 1.3), ang = -f * 0.95, y = 300 + 210 * f * f, x = 450 + 10 * f; c.save(); c.translate(x, y); c.rotate(ang); rect(-150, -15, 300, 30, 6, '#9aa3b2'); c.restore();
      c.globalAlpha = ease((u - 1.2) / 0.5); text('落ちる!', 450, 110, 80, '#d2433a'); c.globalAlpha = 1;
    },
    mh_measure(u) {
      sky('#fdf3e0', '#f6dfb8'); const a = u * 0.9, A = 150;
      c.save(); c.translate(250, 300); rect(-A, -A, 2 * A, 2 * A, 10, '#c9d9ee');
      c.rotate(-Math.PI / 4); const d = A + 62 * Math.abs(Math.cos(a)); line(-d, 0, d, 0, '#e0443c', 12); c.restore();
      c.save(); c.translate(650, 300); circ(0, 0, A, '#f7d6a8', 7); c.rotate(a); line(-A, 0, A, 0, '#3a86d6', 12); c.restore();
      text('長さが変わる', 250, 500, 46, '#e0443c'); text('いつも同じ', 650, 500, 46, '#3a86d6');
    },
    mh_weight(u) {
      sky('#e7eef7', '#d3dfee'); const f = ease(u / 1.6); c.beginPath(); c.arc(450, 400, 260, Math.PI, 0); c.closePath(); st('#fff', 8);
      for (let i = 0; i <= 8; i++) { const a = Math.PI + i * Math.PI / 8; line(450 + 230 * Math.cos(a), 400 + 230 * Math.sin(a), 450 + 200 * Math.cos(a), 400 + 200 * Math.sin(a), INK, 6); }
      c.save(); c.translate(450, 400); c.rotate(Math.PI + (0.5 + 0.14 * Math.sin(u * 5) * f) * Math.PI * f + 0.0); line(0, 0, 205, 0, '#e0443c', 10); c.restore(); circ(450, 400, 22, INK, 0);
      text('40〜50kg', 450, 480, 90, '#d2603a'); circ(450, 150, 0, null, 0);
    },
    sg_light(u) { sky('#bfe3f8', '#e4f4fc'); signal(Math.floor((u / 0.9) % 3), true); },
    sg_green(u) {
      sky('#bfe3f8', '#e4f4fc'); signal(2, true); const f = ease(u / 0.6); c.globalAlpha = f; rect(240, 40, 420, 100, 30, '#fff'); text('緑色信号', 450, 92, 66, '#2f9e63'); c.globalAlpha = 1;
      rect(330, 470, 240, 80, 20, '#f6e3a1'); text('昭和5年', 450, 510, 52);
    },
    sg_ao(u) {
      sky('#fdf3e0', '#f6dfb8'); rect(130, 60, 640, 190, 28, '#fff'); text('緑', 270, 155, 130, '#2f9e63'); const f = ease((u - 0.5) / 0.6);
      c.globalAlpha = 1 - f; text('法令', 640, 155, 70); c.globalAlpha = f; text('青', 650, 155, 130, '#2f6fd0'); c.globalAlpha = 1;
      line(180, 160, 360, 160, '#e0443c', 10); c.globalAlpha = f; arrow(450, 290, 350, '#f08a3c'); circ(450, 395, 50, '#4fcf8a', 7); c.globalAlpha = 1;
      text('世間は「青信号」', 450, 495, 50);
    },
    sg_leaf(u) {
      sky('#d6efff', '#b7e1b0'); const s = 1 + 0.03 * Math.sin(u * 2.5); c.save(); c.translate(450, 300); c.rotate(-0.35 + 0.05 * Math.sin(u * 1.5)); c.scale(s, s);
      c.beginPath(); c.moveTo(-230, 0); c.bezierCurveTo(-120, -200, 130, -200, 240, 0); c.bezierCurveTo(130, 200, -120, 200, -230, 0); st('#58c27a', 8);
      line(-230, 0, 240, 0, '#2f9e63', 8); text('青', 0, -60, 150, '#fff'); c.restore();
      text('青葉', 450, 510, 76, '#2f9e63');
    },
    post_red(u) { sky('#e9f2fb', '#cfe0f0'); rect(0, 480, W, 100, 0, '#a3a8b0', 0); line(0, 480, W, 480); post('red', 450, 330 - 14 * Math.abs(Math.sin(u * 2.2)) * (u < 1.5 ? 1 : 0), 1.2); },
    post_black(u) {
      sky('#efe4d0', '#e0cfae'); rect(0, 480, W, 100, 0, '#a58f6a', 0); line(0, 480, W, 480); post('black', 450, 330, 1.25); c.globalAlpha = ease(u / 0.6); text('木・黒', 150, 90, 66); c.globalAlpha = 1;
    },
    post_swap(u) {
      sky('#f3ead8', '#e7d9bf'); rect(0, 490, W, 90, 0, '#a58f6a', 0); line(0, 490, W, 490); post('black', 210, 350, 0.95); const f = ease((u - 0.5) / 0.8);
      c.globalAlpha = 0.4 + 0.6 * f; post('red', 690, 340, 1.05); c.globalAlpha = 1; arrow(0, 0, 0, 'rgba(0,0,0,0)'); line(350, 280, 530, 280, '#f08a3c', 16); poly([[530, 240], [590, 280], [530, 320]], '#f08a3c', 0);
      c.globalAlpha = f; text('明治41年', 450, 90, 70, '#d2433a'); c.globalAlpha = 1;
    },
    post_eye(u) {
      sky('#dfe6ee', '#cfd7e1'); [[80, 190, 160], [260, 150, 220], [600, 130, 200], [760, 170, 180]].forEach(([x, h, w]) => rect(x - 50, 480 - h, 100, h, 6, '#aeb7c4', 5));
      rect(0, 480, W, 100, 0, '#b4b9c1', 0); line(0, 480, W, 480); post('red', 450, 340, 1.1);
      for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + u; const r1 = 190 + 12 * Math.sin(u * 4 + k); line(450 + r1 * Math.cos(a), 300 + r1 * Math.sin(a), 450 + (r1 + 40) * Math.cos(a), 300 + (r1 + 40) * Math.sin(a), '#f6b93c', 9); }
      ell(120, 90, 70, 44, '#fff', 6); circ(120 + 10 * Math.sin(u * 2), 90, 20, '#3a86d6', 0); circ(120 + 10 * Math.sin(u * 2), 90, 8, INK, 0);
    },
    coin10(u) {
      sky('#fff0dc', '#f7d7b0'); const k = Math.abs(Math.cos(u * 0.9)) * 0.12 + 0.88; c.save(); c.translate(450, 300); c.scale(k, 1);
      circ(0, 0, 240, COPPER, 8); circ(0, 0, 214, null, 4); for (let a = 0; a < 60; a++) { const t = a * Math.PI / 30; line(228 * Math.cos(t), 228 * Math.sin(t), 240 * Math.cos(t), 240 * Math.sin(t), COPPER_D, 3); }
      c.restore(); c.save(); c.translate(450, 300); c.scale(k, 1); text('10', 0, -150, 90, '#7b4220'); rect(-110, 20, 220, 70, 8, '#c4733f', 5); poly([[-130, 20], [0, -45], [130, 20]], '#8f5a3a', 6); rect(-170, 50, 70, 40, 4, '#c4733f', 5); rect(100, 50, 70, 40, 4, '#c4733f', 5); c.restore();
    },
    kyoto_pin(u) {
      sky('#e6f1da', '#cfe4bd'); c.beginPath(); c.moveTo(150, 360); c.bezierCurveTo(130, 180, 330, 90, 520, 120); c.bezierCurveTo(740, 150, 800, 330, 700, 440); c.bezierCurveTo(580, 530, 220, 520, 150, 360); st('#f4f0d2', 7);
      const b = Math.abs(Math.sin(u * 3)) * 26 * (u < 2 ? 1 : 0.3), f = ease(u / 0.4);
      for (let k = 0; k < 2; k++) { const r = ((u / 1.4) + k / 2) % 1; c.globalAlpha = 0.6 * (1 - r); ell(450, 400, 30 + 150 * r, 10 + 40 * r, null, 5); c.globalAlpha = 1; }
      c.save(); c.translate(450, 390 - b); c.globalAlpha = f; c.beginPath(); c.arc(0, -90, 62, Math.PI * 0.85, Math.PI * 2.15); c.lineTo(0, 0); c.closePath(); st('#e0443c', 7); circ(0, -92, 22, '#fff', 0); c.restore();
      c.globalAlpha = ease((u - 0.5) / 0.5); text('京都府宇治市', 450, 70, 78); c.globalAlpha = 1;
    },
    hoo_hall(u) {
      sky('#d9eef9', '#f6f0d6'); waves(430, '#8ccbe6', u, 5); const RED = '#d0553f', ROOF = '#5f8383';
      rect(60, 330, 130, 100, 4, RED); rect(710, 330, 130, 100, 4, RED); poly([[40, 330], [125, 280], [210, 330]], ROOF); poly([[690, 330], [775, 280], [860, 330]], ROOF);
      rect(300, 330, 300, 100, 4, RED); rect(190, 360, 120, 70, 4, RED); rect(590, 360, 120, 70, 4, RED); rect(380, 240, 140, 100, 4, RED);
      poly([[250, 330], [450, 250], [650, 330]], ROOF); poly([[340, 245], [450, 150], [560, 245]], ROOF);
      [[395, 290], [505, 290]].forEach(([x, y]) => rect(x - 18, y, 36, 40, 4, '#ffe3a1', 5)); rect(432, 360, 36, 70, 4, '#7b3326', 5); rect(334, 372, 36, 58, 4, '#ffe3a1', 5); rect(530, 372, 36, 58, 4, '#ffe3a1', 5);
      circ(450, 142, 14, '#f5c542', 5); c.save(); c.globalAlpha = 0.25; c.translate(0, 602); c.scale(1, -0.4); rect(300, 330, 300, 100, 4, RED, 0); c.restore();
      c.globalAlpha = ease(u / 0.5); text('平等院 鳳凰堂', 450, 60, 70); c.globalAlpha = 1;
    },
    year(u) {
      sky('#fff0dc', '#f7d7b0'); circ(330, 300, 190, COPPER, 8); circ(330, 300, 168, null, 4); text('10', 330, 250, 80, '#7b4220'); rect(250, 300, 160, 56, 6, '#c4733f', 5); poly([[235, 300], [330, 240], [425, 300]], '#8f5a3a', 6);
      const f = ease(u / 0.7); c.globalAlpha = f; rect(500, 130, 330, 130, 24, '#fff'); text('昭和26年', 665, 195, 70, '#d2603a');
      c.save(); c.translate(665, 380 + 8 * Math.sin(u * 3)); circ(0, 0, 90, '#f5c542', 8); circ(0, 0, 70, null, 4); text('国宝', 0, 0, 62); c.restore(); text('おなじ年', 665, 520, 52); c.globalAlpha = 1;
    },
    // ---- Phase 6 (バッチ2) ----
    sky_ray(u) {
      sky('#bfe3f8', '#e4f4fc'); circ(140, 130, 76, '#ffd84a', 8); const g = ease(u / 1.2);
      ['#ee5b5b', '#f6a23c', '#f4d64a', '#4fcf8a', '#4a90e2', '#8a5ad6'].forEach((col, i) => line(220, 150 + i * 6, 220 + 620 * g, 190 + i * 58, col, 16));
      rect(250, 20, 400, 80, 24, '#fff'); text('光はいろんな色', 450, 60, 50);
    },
    sky_blue(u) {
      sky('#4f9be8', '#bfe0fa'); circ(110, 100, 60, '#ffd84a', 7); line(150, 140, 420, 300, '#fff', 10); circ(450, 320, 34, '#fff', 6);
      for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4 + 0.4, r = 50 + ((u * 140 + k * 30) % 150); circ(450 + r * Math.cos(a), 320 + r * Math.sin(a), 12, '#2f6fd0', 0); }
      rect(210, 20, 480, 80, 24, '#fff'); text('青い光が散らばる', 450, 60, 48, '#2f6fd0');
    },
    ss_long(u) {
      sky('#cfe8fb', '#fbe3c4'); rect(0, 430, W, 150, 0, '#7fbf8a', 0); line(0, 430, W, 430); const g = ease(u / 1);
      circ(450, 70, 40, '#ffd84a', 6); line(450, 110, 450, 110 + 290 * g, '#f6b93c', 12); circ(70, 390, 48, '#ff9a4a', 6); line(110, 395, 110 + 310 * g, 395 + 30 * g, '#e0443c', 12);
      circ(450, 415, 16, INK, 0); text('昼：短い', 620, 230, 52, INK, 300); text('夕方：長い', 270, 300, 52, '#d2433a', 300);
    },
    ss_red(u) {
      sky('#6a5aa8', '#ff8a4a'); circ(450, 430 + 10 * Math.sin(u), 120, '#ffd070', 0); rect(0, 450, W, 130, 0, '#3b2a4a', 0);
      poly([[0, 450], [150, 380], [300, 450]], '#3b2a4a', 0); poly([[560, 450], [720, 360], [900, 450]], '#3b2a4a', 0); rect(230, 40, 440, 90, 28, '#fff'); text('赤い光が届く', 450, 85, 52, '#d2433a');
    },
    esc_side(u) {
      sky('#e9f2fb', '#cfe0f0'); escLanes(u); person(285, 430, '#4a90e2'); c.globalAlpha = 0.45; person(615, 430, '#ee8a8a'); c.globalAlpha = 1; arrow(615, 330, 170); text('片側を空ける', 450, 50, 56, INK, 600);
    },
    esc_stand(u) {
      sky('#e9f2fb', '#cfe0f0'); escLanes(u); person(285, 430, '#4a90e2'); person(615, 430, '#ee8a8a'); text('二列で立ち止まる', 450, 50, 54, '#2f9e63', 600);
    },
    jk_three(u) {
      sky('#fdf3e0', '#f7e2bf'); const P = [[450, 130, 'グー', '#f6a23c'], [220, 400, 'チョキ', '#4fcf8a'], [680, 400, 'パー', '#4a90e2']];
      for (let i = 0; i < 3; i++) {
        const [x1, y1] = P[i], [x2, y2] = P[(i + 1) % 3], a = Math.atan2(y2 - y1, x2 - x1), mx = (x1 + x2) / 2, my = (y1 + y2) / 2, ca = Math.cos(a), sa = Math.sin(a);
        line(x1 + 100 * ca, y1 + 100 * sa, x2 - 110 * ca, y2 - 110 * sa, '#e0443c', 10); poly([[mx + 22 * ca, my + 22 * sa], [mx - 14 * ca - 18 * sa, my - 14 * sa + 18 * ca], [mx - 14 * ca + 18 * sa, my - 14 * sa - 18 * ca]], '#e0443c', 0);
      }
      P.forEach(([x, y, t, col], i) => { const s = 1 + 0.06 * Math.sin(u * 4 - i * 2.1); c.save(); c.translate(x, y); c.scale(s, s); circ(0, 0, 88, col, 8); text(t, 0, 0, t.length > 2 ? 50 : 70, '#fff', 150); c.restore(); });
      text('三すくみ', 150, 60, 50, INK, 240);
    },
    jk_old(u) {
      sky('#efe4d0', '#e0cfae');
      [['虫拳', '蛇・蛙・なめくじ'], ['狐拳', '狐・庄屋・鉄砲'], ['じゃんけん', 'グー・チョキ・パー']].forEach(([a, b], i) => { c.globalAlpha = ease((u - i * 0.5) / 0.5); rect(60, 50 + i * 170, 780, 140, 28, i === 2 ? '#fff6c8' : '#fff'); text(a, 250, 120 + i * 170, 56, '#d2603a', 330); text(b, 600, 120 + i * 170, 44, INK, 420); });
      c.globalAlpha = 1;
    },
    on_tri(u) {
      sky('#fdf3e0', '#f5dfb5'); rect(0, 500, W, 80, 0, '#c89a64', 0); line(0, 500, W, 500); c.save(); c.translate(0, -8 * Math.abs(Math.sin(u * 2.5)));
      poly([[450, 90], [200, 480], [700, 480]], '#fff', 8); poly([[395, 345], [505, 345], [560, 480], [340, 480]], '#2a2f36', 0); [[400, 250], [470, 200], [500, 290], [350, 330]].forEach(([x, y]) => ell(x, y, 12, 7, '#f1ead8', 0, 0.5)); c.restore();
      text('三角形', 770, 110, 64, '#d2603a', 200);
    },
    on_mt(u) {
      sky('#cfeaff', '#eaf6ff'); rect(0, 480, W, 100, 0, '#8fcf9a', 0); line(0, 480, W, 480); poly([[40, 480], [240, 150], [440, 480]], '#6fa27e', 8); poly([[240, 150], [190, 235], [240, 215], [290, 240]], '#fff', 5);
      c.globalAlpha = ease(u / 0.6); text('＝', 480, 330, 100, '#d2603a', 120); poly([[690, 200], [580, 420], [800, 420]], '#fff', 8); poly([[660, 330], [720, 330], [745, 420], [635, 420]], '#2a2f36', 0); c.globalAlpha = 1; text('山の形？', 450, 70, 56, INK, 500);
    },
    on_shape(u) {
      sky('#fdf3e0', '#f5dfb5'); rect(0, 430, W, 150, 0, '#c89a64', 0); line(0, 430, W, 430); c.globalAlpha = ease(u / 0.6);
      poly([[170, 160], [60, 380], [280, 380]], '#fff', 8); ell(450, 290, 115, 85, '#fff', 8); circ(740, 290, 95, '#fff', 8); text('三角', 170, 480, 56, INK, 200); text('俵形', 450, 480, 56, INK, 200); text('丸', 740, 480, 56, INK, 200); c.globalAlpha = 1;
    },
    wr_pair(u) {
      sky('#fdf3e0', '#f3e2c2'); const a = 0.22 * ease((u - 0.6) / 0.9); rect(-30 + 450, 70, 60, 50, 12, '#e8c68a', 6);
      [-1, 1].forEach(s => { c.save(); c.translate(450, 70); c.rotate(s * a); rect(s > 0 ? 0 : -30, 0, 30, 380, 12, '#e8c68a', 6); c.restore(); });
      text(a > 0.1 ? '割ると…ふたつに' : 'まだ誰も使っていない', 450, 40, 44, INK, 700);
    },
    wr_edo(u) {
      sky('#efe4d0', '#e0cfae'); const k = ease(u / 0.6), k2 = ease((u - 1) / 0.6); c.globalAlpha = k; rect(40, 120, 340, 340, 34, '#fff'); text('江戸', 210, 190, 70, '#d2603a', 280); text('引き裂き箸', 210, 290, 52, INK, 300); text('（竹）', 210, 370, 50, INK, 280);
      c.globalAlpha = k2; poly([[395, 270], [450, 270], [450, 240], [505, 290], [450, 340], [450, 310], [395, 310]], '#f08a3c', 0); rect(520, 120, 340, 340, 34, '#fff'); text('吉野', 690, 190, 70, '#d2603a', 280); text('杉の端材', 690, 290, 52, INK, 300); text('（酒樽）', 690, 370, 50, INK, 280); c.globalAlpha = 1;
    },
    ty_block(u) {
      sky('#e9f2fb', '#cfe0f0'); rect(0, 470, W, 110, 0, '#a3a8b0', 0); line(0, 470, W, 470); const k = ease(u / 0.8);
      c.globalAlpha = k; rect(250, 200, 400, 230, 24, '#b9bcc2', 7); for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) circ(320 + i * 65, 255 + j * 60, 16, '#cfd2d8', 5); c.globalAlpha = 1;
      text('1967年 岡山で世界初', 450, 60, 54, INK, 800); text('最初はコンクリート色', 450, 135, 44, INK, 700);
    },
    ty_yellow(u) {
      sky('#e9f2fb', '#cfe0f0'); rect(0, 470, W, 110, 0, '#5a5f68', 0); line(0, 470, W, 470); const k = ease(u / 0.8);
      rect(250, 200, 400, 230, 24, k > 0.5 ? '#f6cf2a' : '#b9bcc2', 7); for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) circ(320 + i * 65, 255 + j * 60, 16, '#f9e27a', 5);
      text('弱視の人にも見やすい黄色', 450, 60, 52, INK, 820); text('暗い路面と区別しやすい', 450, 135, 44, INK, 700);
    },
    em_mirror(u) {
      sky('#f4efe6', '#e2d9c8'); rect(120, 80, 660, 440, 20, '#d9d2c2', 7); rect(190, 130, 520, 330, 14, '#dff0fa', 7);
      const g = ((u * 0.4) % 1); poly([[190, 130], [190 + 120, 130], [190 + 40, 460], [190, 460]], '#ffffff', 0); line(300 + 200 * g, 150, 230 + 200 * g, 440, '#ffffffaa', 20);
      rect(730, 200, 40, 200, 10, '#aab3c2', 5); circ(750, 250, 10, '#ee5b5b', 0); circ(750, 300, 10, '#aab3c2', 0); text('エレベーターの鏡', 450, 40, 46, INK, 600);
    },
    em_wheel(u) {
      sky('#f4efe6', '#e2d9c8'); rect(120, 110, 660, 380, 20, '#e8e2d4', 7); rect(190, 140, 520, 250, 14, '#dff0fa', 7); text('鏡', 450, 215, 60, '#7fa8c0', 160);
      const x = 520 - 80 * ease(u / 1.2); circ(x, 330, 38, '#4a90e2', 6); circ(x, 330, 12, '#fff', 4); rect(x - 22, 255, 44, 60, 16, '#4a90e2', 6); circ(x, 232, 24, '#ffd9b0', 6);
      arrow(640, 300, 380, '#f08a3c'); line(130, 410, 770, 410); text('後ろ向きで降りる', 450, 45, 50, INK, 700);
    },
    pw_round(u) {
      sky('#bfe3f8', '#eaf6fc'); rect(120, 80, 660, 430, 60, '#f1f3f6', 8); rect(300, 150, 300, 260, 110, '#8ec8ec', 8); circ(560, 210, 22, '#fff', 0);
      text('角が丸い窓', 450, 45, 54, INK, 700); ;
    },
    pw_comet(u) {
      sky('#f1ece0', '#ddd2bb'); const k = ease(u / 0.8);
      rect(60, 130, 340, 300, 16, '#fff', 7); rect(120, 190, 220, 180, 0, '#8ec8ec', 7); line(120, 190, 150 + 20 * k, 215 + 20 * k, '#e0443c', 8);
      rect(500, 130, 340, 300, 16, '#fff', 7); rect(560, 190, 220, 180, 70, '#8ec8ec', 7);
      text('角あり', 230, 475, 44, '#e0443c', 300); text('角が丸い', 670, 475, 44, '#2f9e63', 300); text('コメットの教訓', 450, 50, 50, INK, 700);
    },
    yc_yawn(u) {
      sky('#fdf3e0', '#f5dfb5'); [[250, 'normal'], [650, 'yawn']].forEach(([x, k], i) => {
        const o = k === 'yawn' ? 28 * Math.abs(Math.sin(u * 1.6 - 0.8)) : 28 * Math.abs(Math.sin(u * 1.6)); circ(x, 300, 120, '#ffd9b0', 8); circ(x - 40, 270, 10, INK, 0); circ(x + 40, 270, 10, INK, 0);
        ell(x, 350, 34, 12 + o, '#a8433a', 6); });
      text('あくび → あくび', 450, 60, 56, INK, 700);
    },
    yc_why(u) {
      sky('#fdf3e0', '#f5dfb5'); ['共感説', '気づく力', '注意をそろえる'].forEach((t, i) => { c.globalAlpha = ease((u - i * 0.5) / 0.5); rect(130, 110 + i * 130, 640, 100, 28, i === 0 ? '#fff6c8' : '#fff'); text(t, 450, 160 + i * 130, 52, '#d2603a', 560); });
      c.globalAlpha = 1; text('どれも、諸説あり', 450, 50, 44, INK, 600);
    },
    pp_kernel(u) {
      sky('#fdf3e0', '#f6dfb8'); rect(0, 490, W, 90, 0, '#c89a64', 0); line(0, 490, W, 490); const t = u % 3, pop = t > 1.6 ? ease((t - 1.6) / 0.3) : 0;
      if (pop < 0.5) { ell(450, 360 - 14 * Math.abs(Math.sin(u * 5)) * (t > 1 ? 1 : 0), 70, 90, '#f6cf2a', 8); text('水分14%', 450, 360, 36, INK, 120); }
      else { const s = 1 + 0.25 * Math.sin(u * 3); [[400, 330, 70], [480, 300, 80], [450, 380, 70], [370, 390, 55]].forEach(([x, y, r]) => circ(x, y - 40 * (1 - pop) , r * s, '#fff', 8)); }
      text(pop < 0.5 ? '粒の中に水分' : 'ポンッ！', 450, 60, 56, INK, 600);
    },
    pp_steam(u) {
      sky('#fdf3e0', '#f6dfb8'); const p = Math.min(1, u / 2.4); ell(450, 320, 150, 190, '#f6cf2a', 8);
      for (let i = 0; i < 14; i++) { const a = i * 2.4 + u * 1.5, r = 40 + 55 * ((Math.sin(a) + 1) / 2); circ(450 + r * Math.cos(a * 0.7) * 1.2, 320 + r * Math.sin(a) * 1.5, 8 + 4 * p, '#fff', 0); }
      c.strokeStyle = '#e0443c'; c.lineWidth = 8; c.setLineDash([14, 10]); c.beginPath(); c.ellipse(450, 320, 150 + 14 * p, 190 + 14 * p, 0, 0, 7); c.stroke(); c.setLineDash([]);
      text('水蒸気 → 圧力UP → 約180度で破裂', 450, 50, 40, INK, 820);
    },
    er_graphite(u) {
      sky('#f4f1ea', '#e3ddcf'); rect(60, 230, 780, 150, 12, '#fff', 7); for (let i = 0; i < 70; i++) { const x = 100 + (i * 37) % 700, y = 260 + (i * 53) % 90; circ(x, y, 5, '#33304a', 0); }
      text('鉛筆の字＝黒鉛の粒', 450, 80, 54, INK, 760); text('紙にくっついている', 450, 150, 46, INK, 700);
    },
    er_crumb(u) {
      sky('#f4f1ea', '#e3ddcf'); rect(60, 330, 780, 80, 12, '#fff', 7); const x = 250 + 300 * (0.5 + 0.5 * Math.sin(u * 2));
      rect(x - 90, 250, 180, 120, 22, '#f2a8b8', 7); for (let i = 0; i < 12; i++) circ(x - 70 + i * 13, 360, 5, '#33304a', 0);
      [[150, 450], [210, 470], [700, 460], [760, 440]].forEach(([a, b]) => ell(a, b, 22, 9, '#555', 0, 0.5)); text('消しゴムが粒を取る → 消しカス', 450, 60, 44, INK, 820);
    },
  };
    // 全画面シーン: 900x580のカットを幅いっぱい(x1.2)に拡大して上部に置き、上端・下端の1行を画面端まで引き延ばして背景とつなぐ
  const SW = 1080, SH = 1920, SC = SW / W, TOP = 170, off = document.createElement('canvas'); off.width = W; off.height = H;
  function scene(ctx, name, u) {
    draw(off.getContext('2d'), name, u); const h = H * SC;
    ctx.clearRect(0, 0, SW, SH); ctx.drawImage(off, 0, 6, W, 2, 0, 0, SW, TOP); ctx.drawImage(off, 0, H - 8, W, 2, 0, TOP + h, SW, SH - TOP - h); ctx.drawImage(off, 0, TOP, SW, h);
  }
  function draw(ctx, name, u) { c = ctx; ctx.clearRect(0, 0, W, H); ctx.save(); (CUTS[name] || CUTS.coin_water)(u); ctx.restore(); }
  window.NagiIll = { W, H, CUTS, scene, names: Object.keys(CUTS), draw };
})();
