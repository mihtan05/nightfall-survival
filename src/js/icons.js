'use strict';
/* =========================================================
   ICON GIAO DIỆN — thay ký tự Unicode/emoji (mỗi máy hiện một kiểu) bằng ảnh pixel 32×32.
   Vũ khí (V9) và phần lớn bị động vẽ bằng code; vật phẩm lấy khung sprite trong atlas 0x72 nếu có.
   ICONS[key] = dataURL; iconEl(key) tạo <img>. Key: id nâng cấp, 'i_' + vật phẩm, 'ui_' + nút.
   ========================================================= */
const ICONS = {};
const ICON_SPEC = {
  // vũ khí & bị động (khớp id trong UPGRADES)
  bolt: ['draw', 'bolt'], orbit: ['draw', 'orbit'], lightning: ['draw', 'lightning'], knife: ['draw', 'knife'], aura: ['draw', 'aura'], nova: ['draw', 'nova'],
  'evo:bolt': ['draw', 'bolt4'], 'evo:orbit': ['draw', 'orbit4'], 'evo:lightning': ['draw', 'lightning4'],   // dạng tiến hoá (V9 T2), xem weaponIcon
  'evo:knife': ['draw', 'knife4'], 'evo:aura': ['draw', 'aura4'], 'evo:nova': ['draw', 'nova4'],
  might: ['atlas', 'weapon_golden_sword'], haste: ['draw', 'hourglass'], area: ['draw', 'crystal'], swift: ['draw', 'boot'],
  vital: ['atlas', 'ui_heart_full'], magnet: ['shape', 'magnet'], armor: ['draw', 'shield'], regen: ['draw', 'cross'],
  heal: ['atlas', 'flask_big_red'],
  // vật phẩm
  i_potion: ['atlas', 'flask_big_red'], i_magnet: ['shape', 'magnet'], i_shield: ['draw', 'shieldBlue'],
  i_speed: ['atlas', 'flask_big_green'], i_rage: ['atlas', 'flask_big_yellow'], i_bomb: ['atlas', 'bomb_f0'],
  i_freeze: ['shape', 'freeze'], i_xp2: ['shape', 'xp2'],
  i_bless: ['draw', 'bless'], i_pact: ['draw', 'pact'],   // hiệu ứng của bàn thờ (V9 T4)
  // nút giao diện
  ui_pause: ['draw', 'pause'], ui_sound: ['draw', 'sound'], ui_mute: ['draw', 'mute'], ui_fs: ['draw', 'fullscreen'],
  ui_kill: ['atlas', 'skull'],
};

// Hình vẽ code (khung 32×32). Viền tối 1 nét để đồng bộ với sprite có viền.
function poly32(g, pts, fill, stroke = '#120d1c') {
  g.beginPath(); g.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) g.lineTo(pts[i], pts[i + 1]);
  g.closePath(); g.fillStyle = fill; g.fill(); g.lineWidth = 2; g.strokeStyle = stroke; g.stroke();
}
// Mảnh ghép của icon vũ khí (V9 T2). Màu lấy từ WEAPON_LOOK để icon khớp màu vũ khí trong trận.
const lookCol = (id, tier) => WEAPON_LOOK[id].tiers[tier - 1];
function at32(g, x, y, rot, k, f) { g.save(); g.translate(x, y); g.rotate(rot); g.scale(k, k); f(g); g.restore(); }
// Mũi tên hướng +x, gốc ở giữa thân, dài ~30
function arrow32(g, col, col2) {
  poly32(g, [-12, -2.5, 4, -2.5, 4, 2.5, -12, 2.5], col2);
  poly32(g, [-16, -7, -9, -7, -5, 0, -9, 7, -16, 7, -12, 0], col);
  poly32(g, [1, -10, 17, 0, 1, 10, 5, 0], col);
}
// Dao hướng +x: lưỡi bản rộng, chắn vàng, chuôi nâu
function dagger32(g, col, guard) {
  poly32(g, [-16, -3, -7, -3, -7, 3, -16, 3], '#8a5a2a');
  poly32(g, [-5, -5.5, 10, -5.5, 18, 2, 10, 5.5, -5, 5.5], col);
  g.fillStyle = '#ffffff'; g.fillRect(-3, -3.5, 13, 2.5);
  poly32(g, [-8, -9, -4, -9, -4, 9, -8, 9], guard);
}
// Trăng khuyết: hình tròn R bị khoét bởi hình tròn rr lệch dx; lưng trăng hướng −x. Dùng chung với moonImg (render.js)
function crescent(g, R, rr, dx) {
  const a = Math.acos((R * R + dx * dx - rr * rr) / (2 * R * dx)), b = Math.acos((dx * dx + rr * rr - R * R) / (2 * rr * dx));
  g.beginPath(); g.arc(0, 0, R, a, TAU - a); g.arc(dx, 0, rr, Math.PI + b, Math.PI - b, true); g.closePath();
}
function moon32(g, x, y, rot, R, col, edge) {
  at32(g, x, y, rot, 1, () => { crescent(g, R, R * 0.8, R * 0.62); g.fillStyle = col; g.fill(); g.lineWidth = 2; g.strokeStyle = edge; g.stroke(); });
}
function skull32(g, y, bone) {
  g.fillStyle = '#120d1c'; circle(g, 16, y, 9); g.fillRect(10, y + 3, 12, 9);
  g.fillStyle = bone; circle(g, 16, y, 7.5); g.fillRect(11.5, y + 4, 9, 6.5);
  g.fillStyle = '#120d1c'; g.fillRect(11, y - 2, 4, 5); g.fillRect(17, y - 2, 4, 5); g.fillRect(14, y + 7, 1.5, 4); g.fillRect(17, y + 7, 1.5, 4);
}
// Làn độc: các cuộn khói quanh viền
function fume32(g, col, dark) {
  for (const [c, d] of [['#120d1c', 1.5], [dark, 0], [col, -2.5]]) { g.fillStyle = c; for (const [x, y, r] of [[8, 23, 5], [24, 23, 5], [5, 14, 2.5], [27, 14, 2.5], [16, 27, 3]]) circle(g, x, y, r + d); }
}
function hammer32(g, head, light) {
  at32(g, 16, 13, -0.5, 1, () => {
    poly32(g, [-2.5, 3, 2.5, 3, 2.5, 17, -2.5, 17], '#8a5a2a');
    poly32(g, [-11, -8, 11, -8, 11, 4, -11, 4], head);
    g.fillStyle = light; g.fillRect(-9, -6, 18, 3);
  });
}
const ICON_DRAW = {
  bolt: g => { const L = lookCol('bolt', 1); at32(g, 15.5, 16.5, -Math.PI / 4, 1.02, () => arrow32(g, L.col, L.col2)); },
  bolt4: g => { const L = lookCol('bolt', 3); for (const a of [-0.6, 0.6, 0]) at32(g, 16, 31, a - Math.PI / 2, 1, () => {   // ba mũi xoè từ một gốc
    poly32(g, [3, -2, 18, -2, 18, 2, 3, 2], L.col2); poly32(g, [15, -7.5, 29, 0, 15, 7.5, 18, 0], a ? lookCol('bolt', 4).col : L.col); }); },
  orbit: g => { moon32(g, 17, 16, 0.5, 14, lookCol('orbit', 3).col, '#120d1c'); g.fillStyle = lookCol('orbit', 1).col2; circle(g, 6.5, 12, 1.5); circle(g, 8, 19, 2); },
  orbit4: g => { const L = lookCol('orbit', 4); moon32(g, 14, 14, 0.6, 12, L.col, L.col2); moon32(g, 19, 19, 0.6 + Math.PI, 11, lookCol('orbit', 3).col, L.col2); },
  lightning: g => { poly32(g, [18, 1, 4, 18, 13, 18, 9, 31, 28, 12, 18, 12, 24, 1], lookCol('lightning', 2).col); g.fillStyle = '#ffffff'; poly32(g, [17, 4, 10, 15, 15, 15], '#ffffff', '#ffffff00'); },
  lightning4: g => {
    const c = lookCol('lightning', 4).col;
    poly32(g, [12, 13, 3, 17, 6, 19, 1, 27, 13, 19], c); poly32(g, [20, 13, 29, 18, 26, 20, 31, 28, 18, 19], c);
    poly32(g, [18, 1, 7, 17, 14, 17, 11, 31, 25, 13, 18, 13, 23, 1], c); poly32(g, [17, 4, 12, 14, 16, 14], '#ffffff', '#ffffff00');
  },
  knife: g => at32(g, 15, 17, -Math.PI / 4, 1.12, () => dagger32(g, lookCol('knife', 1).col, '#c08a3a')),
  knife4: g => { const L = lookCol('knife', 4); for (const a of [-0.7, 0.7, 0]) at32(g, 16 + Math.sin(a) * 9, 18 - Math.cos(a) * 3, a - Math.PI / 2, 0.82, () => dagger32(g, a ? L.col2 : L.col, '#b0601a')); },
  aura: g => { fume32(g, lookCol('aura', 1).col, '#2a8a48'); skull32(g, 13, '#e8f5e0'); },
  aura4: g => {
    fume32(g, lookCol('aura', 4).col, '#8a1830'); skull32(g, 13, '#ffe6ea');
    for (const [c, r] of [['#120d1c', 5.5], ['#ff2a48', 4]]) { g.fillStyle = c; circle(g, 25, 25, r); poly(g, [25 - r * 0.85, 23.5, 25, 23 - r * 1.9, 25 + r * 0.85, 23.5]); }
  },
  nova: g => {
    g.lineCap = 'round';
    for (const [c, w] of [['#120d1c', 5], [lookCol('nova', 1).col, 2.5]]) { g.strokeStyle = c; g.lineWidth = w; for (const r of [9, 14]) { g.beginPath(); g.arc(16, 17, r, 0.6, Math.PI - 0.6); g.stroke(); } }
    hammer32(g, '#a9b4c8', '#e6eefa');
  },
  nova4: g => {
    poly32(g, [2, 25, 10, 27, 16, 23, 22, 27, 30, 25, 26, 31, 6, 31], '#7a4a22');
    g.strokeStyle = '#120d1c'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(16, 23); g.lineTo(13, 27); g.lineTo(17, 31); g.moveTo(8, 25); g.lineTo(10, 30); g.moveTo(24, 25); g.lineTo(22, 30); g.stroke();
    hammer32(g, lookCol('nova', 4).col, '#fff3c8');
  },
  // Tinh thể bàn thờ (tên = khoá ALTARS): mỗi loại một dáng để không phải dựa vào màu. drawAltar dùng chung hình này
  bless: g => {   // giọt nước
    g.beginPath(); g.moveTo(16, 2); g.bezierCurveTo(19, 9, 26, 14, 26, 20.5); g.arc(16, 20.5, 10, 0, Math.PI); g.bezierCurveTo(6, 14, 13, 9, 16, 2); g.closePath();
    g.fillStyle = ALTARS.bless.color; g.fill(); g.lineWidth = 2; g.strokeStyle = '#120d1c'; g.stroke();
    g.fillStyle = '#e4f8ff'; ellipse(g, 12, 20, 2, 4.5);
  },
  pact: g => {   // con mắt
    g.beginPath(); g.moveTo(1, 16); g.quadraticCurveTo(16, -2, 31, 16); g.quadraticCurveTo(16, 34, 1, 16); g.closePath();
    g.fillStyle = ALTARS.pact.color; g.fill(); g.lineWidth = 2; g.strokeStyle = '#120d1c'; g.stroke();
    g.fillStyle = '#f3eaff'; circle(g, 16, 16, 6.5); g.fillStyle = '#2a1048'; ellipse(g, 16, 16, 2.5, 6);
  },
  duel: g => { for (const s of [1, -1]) at32(g, 16 - s * 1.5, 16, -Math.PI / 2 + s * 0.8, 1, () => {   // hai kiếm chéo, lưỡi thon
    poly32(g, [-19, -2, -12, -2, -12, 2, -19, 2], '#8a5a2a'); poly32(g, [-10, -2.8, 13, -2.8, 19, 0, 13, 2.8, -10, 2.8], ALTARS.duel.color); poly32(g, [-12, -6, -9, -6, -9, 6, -12, 6], '#b0601a');
  }); },
  hourglass: g => {
    g.fillStyle = '#8a5a2a'; g.fillRect(7, 3, 18, 3); g.fillRect(7, 26, 18, 3);
    poly32(g, [9, 6, 23, 6, 16, 16], '#e8d9a8'); poly32(g, [16, 16, 23, 26, 9, 26], '#e8d9a8');
    g.fillStyle = '#d9a441'; g.fillRect(12, 21, 8, 4);
  },
  crystal: g => { poly32(g, [16, 2, 26, 13, 16, 30, 6, 13], '#b07cff'); g.fillStyle = '#e6d4ff'; g.fillRect(12, 9, 3, 6); },
  boot: g => {
    poly32(g, [10, 4, 19, 4, 19, 20, 28, 22, 28, 28, 8, 28, 8, 20], '#4fbf8a');
    g.fillStyle = '#e6fff1'; poly32(g, [19, 8, 29, 4, 26, 11, 19, 12], '#e6fff1');
  },
  shield: g => poly32(g, [16, 3, 27, 7, 26, 18, 16, 29, 6, 18, 5, 7], '#a9a9bc'),
  shieldBlue: g => { poly32(g, [16, 3, 27, 7, 26, 18, 16, 29, 6, 18, 5, 7], '#4da6ff'); g.fillStyle = '#bfe6ff'; g.fillRect(11, 9, 3, 9); },
  cross: g => poly32(g, [12, 4, 20, 4, 20, 12, 28, 12, 28, 20, 20, 20, 20, 28, 12, 28, 12, 20, 4, 20, 4, 12, 12, 12], '#4fdc6a'),
  pause: g => { g.fillStyle = '#ece6ff'; g.fillRect(9, 7, 5, 18); g.fillRect(18, 7, 5, 18); },
  sound: g => {
    poly32(g, [5, 12, 11, 12, 18, 6, 18, 26, 11, 20, 5, 20], '#ece6ff', '#ece6ff');
    g.strokeStyle = '#ece6ff'; g.lineWidth = 2.5;
    g.beginPath(); g.arc(18, 16, 6, -0.9, 0.9); g.stroke(); g.beginPath(); g.arc(18, 16, 11, -0.9, 0.9); g.stroke();
  },
  mute: g => {
    poly32(g, [4, 12, 10, 12, 17, 6, 17, 26, 10, 20, 4, 20], '#9c90b8', '#9c90b8');
    g.strokeStyle = '#ff5c7a'; g.lineWidth = 3; g.beginPath(); g.moveTo(21, 11); g.lineTo(29, 21); g.moveTo(29, 11); g.lineTo(21, 21); g.stroke();
  },
  fullscreen: g => {
    g.strokeStyle = '#ece6ff'; g.lineWidth = 3; g.beginPath();
    g.moveTo(5, 12); g.lineTo(5, 5); g.lineTo(12, 5); g.moveTo(20, 5); g.lineTo(27, 5); g.lineTo(27, 12);
    g.moveTo(27, 20); g.lineTo(27, 27); g.lineTo(20, 27); g.moveTo(12, 27); g.lineTo(5, 27); g.lineTo(5, 20); g.stroke();
  },
};

// Icon lấy từ atlas: thêm viền sáng 1px (atlas không còn viền vẽ sẵn) — cùng cách dựng với viền sprite trong render.js
function outlineIcon(c) {
  const mk = () => { const o = document.createElement('canvas'); o.width = o.height = 32; return o; };
  const sil = whiten(c, CFG.outline.enemy), mask = mk(), out = mk(), mg = mask.getContext('2d'), og = out.getContext('2d');
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) mg.drawImage(sil, dx, dy);
  og.globalAlpha = CFG.outline.inner; og.drawImage(mask, 0, 0);
  og.globalAlpha = 1; og.drawImage(c, 0, 0);
  return out;
}
function buildIcons() {
  const img = ATLAS_SRC && Assets.imgs[ATLAS_SRC];
  for (const [key, [kind, name]] of Object.entries(ICON_SPEC)) {
    let c = document.createElement('canvas'); c.width = c.height = 32;
    const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    if (kind === 'atlas') {
      const f = img && ATLAS.frames[name];
      if (!f) continue;
      const k = Math.max(1, Math.floor(28 / Math.max(f[2], f[3])));    // phóng theo số nguyên cho sắc nét
      const w = f[2] * k, h = f[3] * k;
      g.drawImage(img, f[0], f[1], f[2], f[3], Math.round((32 - w) / 2), Math.round((32 - h) / 2), w, h);
      c = outlineIcon(c);
    } else if (kind === 'shape') {                                    // dùng lại hình vẽ vật phẩm trong game
      g.translate(16, 16); g.scale(1.9, 1.9);
      SHAPES[name](g, { x: 0, y: 0, anim: 0, flash: 0 });
    } else ICON_DRAW[name](g);
    try { ICONS[key] = c.toDataURL(); } catch { /* file:// trên Chrome: ảnh atlas làm "bẩn" canvas → không xuất được, dùng ký tự dự phòng */ }
  }
  // gắn icon cho các phần tử tĩnh có data-icon
  for (const el of document.querySelectorAll('[data-icon]')) setIcon(el, el.dataset.icon);
}
function iconEl(key, fallback = '') {
  if (ICONS[key]) { const i = new Image(); i.src = ICONS[key]; i.alt = ''; i.draggable = false; return i; }
  const s = document.createElement('span'); s.textContent = fallback; return s;
}
// Icon vũ khí theo trạng thái tiến hoá (V9 T2)
function weaponIcon(id, evo) { return iconEl(evo ? 'evo:' + id : id, WEAPONS[id].icon); }
function setIcon(el, key, fallback) { el.replaceChildren(iconEl(key, fallback)); }
