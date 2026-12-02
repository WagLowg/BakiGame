/* ==========================================================================
   ReChoice - js/entities/enemies.js
   Định nghĩa Kẻ địch, Boss, Đạn, Tinh thể & Mô hình 3D Sinh học Procedural
   ========================================================================== */
'use strict';

const T = {
  chaser:   { hp: 22,   spd: 5.4, r: 0.75, y: 0.85, col: 0xff4f6d, xp: 1,  sc: 10,   dmg: 12, face: 1 },
  shooter:  { hp: 30,   spd: 3.6, r: 0.8,  y: 0.95, col: 0x9a7bff, xp: 2,  sc: 20,   dmg: 10, range: 13, fire: 2.1, face: 1 },
  splitter: { hp: 50,   spd: 3.3, r: 1.0,  y: 1.05, col: 0x2fe0b5, xp: 3,  sc: 30,   dmg: 14, face: 1 },
  tank:     { hp: 150,  spd: 2.3, r: 1.2,  y: 0.9,  col: 0xff9a3d, xp: 6,  sc: 60,   dmg: 24, face: 1 },
  lancer:   { hp: 34,   spd: 4.4, r: 0.82, y: 0.9,  col: 0xff3b7f, xp: 2,  sc: 32,   dmg: 16, face: 1 },
  sniper:   { hp: 28,   spd: 3.1, r: 0.78, y: 1.0,  col: 0x38f0ff, xp: 3,  sc: 40,   dmg: 14, range: 17, fire: 3.4, face: 1 },
  bomber:   { hp: 26,   spd: 6.2, r: 0.72, y: 0.85, col: 0xffae22, xp: 2,  sc: 35,   dmg: 22, face: 1 },
  shielder: { hp: 78,   spd: 2.9, r: 1.0,  y: 0.95, col: 0x4da6ff, xp: 4,  sc: 55,   dmg: 16, range: 12, fire: 2.6, face: 1 },
  healer:   { hp: 46,   spd: 3.4, r: 0.85, y: 1.05, col: 0x4dff9b, xp: 4,  sc: 60,   dmg: 10, range: 13, fire: 3.2, face: 1 },
  mini:     { hp: 12,   spd: 6.8, r: 0.5,  y: 0.6,  col: 0x2fe0b5, xp: 1,  sc: 5,    dmg: 8,  face: 1 },
  boss:     { hp: 1100, spd: 2.6, r: 2.7,  y: 2.9,  col: 0xd62828, xp: 40, sc: 1500, dmg: 30, boss: 1, heavy: 1 },
  queen:    { hp: 1500, spd: 0,   r: 2.4,  y: 2.1,  col: 0xffb020, xp: 45, sc: 3000, dmg: 28, boss: 1, heavy: 1 },
  bee:      { hp: 45,   spd: 0,   r: 0.65, y: 1.4,  col: 0xffd23a, xp: 0,  sc: 15,   dmg: 12, part: 1, heavy: 1 },
  egg:      { hp: 30,   spd: 0,   r: 0.7,  y: 0.65, col: 0xfff0b0, xp: 0,  sc: 5,    dmg: 0,  part: 1, heavy: 1 },
  golem:    { hp: 1700, spd: 2.3, r: 1.75, y: 1.7,  col: 0xff7a2a, xp: 16, sc: 1200, dmg: 30, boss: 1, heavy: 1 },
  hole:     { hp: 1600, spd: 1.1, r: 2.2,  y: 1.6,  col: 0x9a4dff, xp: 55, sc: 4000, dmg: 35, boss: 1, heavy: 1 },
  twinA:    { hp: 900,  spd: 0,   r: 1.6,  y: 2.0,  col: 0xe8f4ff, xp: 30, sc: 2500, dmg: 25, boss: 1, heavy: 1 },
  twinB:    { hp: 900,  spd: 0,   r: 1.6,  y: 2.0,  col: 0x7a4dff, xp: 30, sc: 2500, dmg: 25, boss: 1, heavy: 1 },
  maestro:  { hp: 1800, spd: 0,   r: 2.4,  y: 2.2,  col: 0xffd166, xp: 60, sc: 5000, dmg: 30, boss: 1, heavy: 1 },
  note:     { hp: 110,  spd: 0,   r: 1.05, y: 1.5,  col: 0x6ef0ff, xp: 2,  sc: 40,   dmg: 15, part: 1, heavy: 1 },
  ghost:    { hp: 1400, spd: 4.2, r: 1.6,  y: 1.8,  col: 0xb07bff, xp: 60, sc: 5500, dmg: 30, boss: 1, heavy: 1 },
  decoy:    { hp: 1,    spd: 3.4, r: 1.2,  y: 1.6,  col: 0xb07bff, xp: 0,  sc: 5,    dmg: 15, part: 1 },
  thief:    { hp: 1700, spd: 4.4, r: 1.8,  y: 1.6,  col: 0x3dff8a, xp: 70, sc: 6000, dmg: 25, boss: 1, heavy: 1 },
  clock:    { hp: 2200, spd: 0,   r: 3.4,  y: 0.6,  col: 0x7ad7ff, xp: 75, sc: 7000, dmg: 20, boss: 1, heavy: 1 },
  bubble:   { hp: 1,    spd: 0,   r: 4.0,  y: 0.4,  col: 0x8fd8ff, xp: 0,  sc: 0,    dmg: 0,  part: 1, ghost: 1, heavy: 1 },
  dhead:    { hp: 900,  spd: 9.0, r: 1.6,  y: 1.4,  col: 0xff3fd0, xp: 80, sc: 8000, dmg: 35, boss: 1, heavy: 1 },
  dseg:     { hp: 80,   spd: 0,   r: 1.1,  y: 1.1,  col: 0x8a5cff, xp: 1,  sc: 40,   dmg: 22, part: 1, bar: 1, heavy: 1 },
  mine:     { hp: 8,    spd: 0,   r: 0.65, y: 0.5,  col: 0xff3355, xp: 0,  sc: 5,    dmg: 0,  part: 1, heavy: 1 },
  ultimate: { hp: 6000, spd: 2.4, r: 3.6,  y: 3.4,  col: 0xff2a7a, xp: 150,sc: 30000,dmg: 40, boss: 1, heavy: 1 }
};
const TYPES = Object.keys(T);

const BOSSES = [
  { key: 'queen',    name: 'NỮ HOÀNG TỔ ONG',       sub: 'Chỉ mất máu khi mở vỏ đẻ trứng' },
  { key: 'golem',    name: 'CỰ THẠCH PHÂN RÃ',      sub: 'Lướt qua sóng chấn động' },
  { key: 'hole',     name: 'HỐ ĐEN',                sub: 'Chờ lúc nó thở ra' },
  { key: 'twins',    name: 'GƯƠNG SONG SINH',       sub: 'Bắn vào mặt tối · hạ cả hai trong 3 giây' },
  { key: 'maestro',  name: 'NHẠC TRƯỞNG HƯ KHÔNG',  sub: 'Phá nốt nhạc trước' },
  { key: 'ghost',    name: 'BÓNG MA SĂN MỒI',       sub: 'Lướt né khi bị đánh dấu' },
  { key: 'thief',    name: 'KẺ ĐÁNH CẮP',           sub: 'Hạ nó để lấy lại nâng cấp' },
  { key: 'clock',    name: 'ĐỒNG HỒ THỜI GIAN',     sub: 'Đừng ngừng bắn' },
  { key: 'dragon',   name: 'RỒNG PLASMA',           sub: 'Phá từng đốt thân' },
  { key: 'ultimate', name: 'LÕI HƯ KHÔNG TỐI THƯỢNG',sub: 'Trận chiến cuối cùng' }
];

// 5 Hình thái Thần Chủ Tối Thượng tương ứng 5 Thế giới Đấu Trường (cả Ngoại hình 3D, Màu sắc, Tên & Đạn đặc trưng!)
const ULTIMATE_BIOME_FORMS = [
  {
    style: 0,
    name: 'LÕI KẾT GIỚI HAKUREI',
    sub: 'Thần Lực Âm Dương · Bùa Chú Hoàng Hôn',
    bodyCol: 0xb81d38, bodyEm: 0x5c0a1c, trimCol: 0xffe28a, trimEm: 0xa66b18,
    accentCol: 0xff2b8a, ringCol: 0xffb85c, auraCol: 0xff4278,
    phaseCols: [0xff2b8a, 0xffd24d, 0xff1e42],
    burstKinds: [['talisman', 'orb'], ['talisman', 'orb', 'ring'], ['talisman', 'star', 'ring']],
    burstCols: [0xff2b8a, 0xffd24d, 0xfff0f6, 0xff6b42],
    twinKind: 'talisman', twinCols: [0xff2b8a, 0xffd24d],
    spiralKinds: ['talisman', 'orb'], spiralCols: [0xff2b8a, 0xffd24d]
  },
  {
    style: 1,
    name: 'LÕI HỒNG MA TỐI THƯỢNG',
    sub: 'Chúa Tể Cánh Dơi · Trăng Máu Vĩnh Hằng',
    bodyCol: 0x2a0812, bodyEm: 0x5c081c, trimCol: 0xffc852, trimEm: 0x8f520c,
    accentCol: 0xffcf33, ringCol: 0xff294d, auraCol: 0xe61e4a,
    phaseCols: [0xff294d, 0xffcf33, 0xff0033],
    burstKinds: [['needle', 'gear'], ['needle', 'scythe', 'gear'], ['needle', 'scythe', 'ring']],
    burstCols: [0xffcf33, 0xff3b5c, 0xffffff, 0xff8c24],
    twinKind: 'needle', twinCols: [0xffcf33, 0xffffff],
    spiralKinds: ['needle', 'gear'], spiralCols: [0xffcf33, 0xff3858]
  },
  {
    style: 2,
    name: 'LÕI BĂNG GIÁ VĨNH HẰNG',
    sub: 'Nữ Hoàng Cực Quang · Tinh Thể Pha Lê',
    bodyCol: 0x72c8f5, bodyEm: 0x165a8a, trimCol: 0xe8f9ff, trimEm: 0x45b8f0,
    accentCol: 0xff3d9e, ringCol: 0x72e6ff, auraCol: 0x45c8ff,
    phaseCols: [0x45e0ff, 0xff3d9e, 0xd946ef],
    burstKinds: [['crystal', 'star'], ['crystal', 'orb', 'star'], ['crystal', 'star', 'ring']],
    burstCols: [0xff3d9e, 0xffe44d, 0xb8f4ff, 0xd946ef],
    twinKind: 'crystal', twinCols: [0xff3d9e, 0xffe44d],
    spiralKinds: ['crystal', 'star'], spiralCols: [0xff3d9e, 0xb8f4ff]
  },
  {
    style: 3,
    name: 'LÕI NGUYỆT TRÚC THẦN CẢNH',
    sub: 'Đế Quân Trăng Rằm · Hồn Lửa Cửu Vĩ',
    bodyCol: 0x156e48, bodyEm: 0x0b422a, trimCol: 0xffe27a, trimEm: 0xa67414,
    accentCol: 0xff9422, ringCol: 0xffe26b, auraCol: 0x35d694,
    phaseCols: [0x45f0a8, 0xff9422, 0xffe445],
    burstKinds: [['flame', 'coin'], ['flame', 'orb', 'coin'], ['flame', 'star', 'ring']],
    burstCols: [0xff9422, 0xffe445, 0xff4f9a, 0xffffff],
    twinKind: 'flame', twinCols: [0xff9422, 0xffe445],
    spiralKinds: ['flame', 'coin'], spiralCols: [0xff9422, 0xffe445]
  },
  {
    style: 4,
    name: 'LÕI HƯ KHÔNG TỐI THƯỢNG',
    sub: 'Thần Chủ Kết Giới · Khe Nứt Không Gian',
    bodyCol: 0x2c1248, bodyEm: 0x451068, trimCol: 0xffe088, trimEm: 0x996014,
    accentCol: 0xffe445, ringCol: 0xd946ef, auraCol: 0xa845ff,
    phaseCols: [0xd946ef, 0xffe445, 0xff2a7a],
    burstKinds: [['singularity', 'star'], ['singularity', 'scythe', 'star'], ['singularity', 'scythe', 'ring']],
    burstCols: [0xffe445, 0xff42b8, 0x5ce6ff, 0xffffff],
    twinKind: 'scythe', twinCols: [0xffe445, 0x5ce6ff],
    spiralKinds: ['singularity', 'star'], spiralCols: [0xffe445, 0xff42b8]
  }
];

function getUltimateForm() {
  const th = typeof getCurrentTheme === 'function' ? getCurrentTheme() : null;
  const idx = (th && th.style !== undefined) ? (th.style % ULTIMATE_BIOME_FORMS.length) : 4;
  return ULTIMATE_BIOME_FORMS[idx] || ULTIMATE_BIOME_FORMS[4];
}

function getBossDisplay(idx) {
  if (idx === 3) {
    const revSec = typeof getTwinReviveTime === 'function'
      ? getTwinReviveTime()
      : (typeof diffCfg === 'function' ? (diffCfg().id === 'nightmare' ? 7 : diffCfg().id === 'hard' ? 5 : 3) : 3);
    return { key: 'twins', name: 'GƯƠNG SONG SINH', sub: `Bắn vào mặt tối · hạ cả hai trong ${revSec} giây` };
  }
  if (idx === 9) {
    const f = getUltimateForm();
    return { key: 'ultimate', name: f.name, sub: f.sub };
  }
  return BOSSES[idx] || { key: 'boss', name: 'LÕI HƯ KHÔNG', sub: '' };
}

const NOTE_COLS = [0x6ef0ff, 0xff6bd6, 0xffe066, 0x7dff9a];

const EG = {
  // --- Các chi tiết Chiến Hạm Mecha (Thunder Strike Style) ---
  shipHull: new THREE.BoxGeometry(0.8, 0.35, 1.6),
  shipNose: new THREE.ConeGeometry(0.45, 1.4, 4),
  shipWedge: new THREE.ConeGeometry(0.75, 1.8, 3),
  cockpit: new THREE.BoxGeometry(0.3, 0.2, 0.65),
  wingMain: new THREE.BoxGeometry(1.5, 0.05, 0.65),
  finVert: new THREE.BoxGeometry(0.05, 0.45, 0.5),
  finHoriz: new THREE.BoxGeometry(0.6, 0.04, 0.3),
  armorPlate: new THREE.BoxGeometry(0.45, 0.14, 0.95),
  mandible: new THREE.BoxGeometry(0.2, 0.26, 1.3),
  cannon: new THREE.CylinderGeometry(0.06, 0.08, 1.1, 8),
  heavyCannon: new THREE.CylinderGeometry(0.12, 0.15, 1.8, 8),
  nozzle: new THREE.CylinderGeometry(0.16, 0.22, 0.45, 8, 1, true),
  nozzleLarge: new THREE.CylinderGeometry(0.32, 0.44, 0.75, 8, 1, true),
  flame: new THREE.ConeGeometry(0.18, 0.95, 8),
  flameLarge: new THREE.ConeGeometry(0.38, 2.2, 8),
  heavyHull: new THREE.BoxGeometry(1.9, 0.9, 3.2),
  bossWing: new THREE.BoxGeometry(2.4, 0.12, 1.1),
  coreLarge: new THREE.SphereGeometry(0.65, 16, 12),

  // --- Các khối cơ bản kế thừa & Boss ---
  dart: new THREE.OctahedronGeometry(0.55, 0), fin: new THREE.BoxGeometry(0.9, 0.05, 0.3), eye: new THREE.SphereGeometry(0.13, 10, 8),
  ico: new THREE.IcosahedronGeometry(0.5, 0), ring: new THREE.TorusGeometry(0.85, 0.06, 8, 40), spike: new THREE.ConeGeometry(0.12, 0.5, 8),
  blob: new THREE.IcosahedronGeometry(0.48, 1), core: new THREE.SphereGeometry(0.3, 14, 10),
  tankBody: new THREE.BoxGeometry(1.3, 0.8, 1.6), plate: new THREE.BoxGeometry(0.18, 0.7, 1.3), visor: new THREE.BoxGeometry(0.9, 0.18, 0.12), tread: new THREE.BoxGeometry(0.3, 0.35, 1.8),
  dodeca: new THREE.DodecahedronGeometry(1.5, 0), shell: new THREE.IcosahedronGeometry(2.3, 1), sat: new THREE.OctahedronGeometry(0.35, 0), bossRing: new THREE.TorusGeometry(4, 0.09, 8, 96),
  hex: new THREE.CylinderGeometry(1.05, 1.05, 1.7, 6), hplate: new THREE.BoxGeometry(1.05, 1.5, 0.22), crown: new THREE.ConeGeometry(0.16, 0.6, 6),
  beeBody: new THREE.SphereGeometry(0.36, 14, 10), beeBand: new THREE.TorusGeometry(0.33, 0.07, 6, 18), wingP: new THREE.PlaneGeometry(0.55, 0.3),
  egg: new THREE.SphereGeometry(0.55, 18, 14),
  rock: new THREE.DodecahedronGeometry(1.25, 0), chunk: new THREE.DodecahedronGeometry(0.28, 0),
  holeCore: new THREE.SphereGeometry(1.5, 28, 20), disk: new THREE.RingGeometry(1.7, 4.4, 72, 1), photon: new THREE.TorusGeometry(1.62, 0.05, 8, 64),
  crystal: new THREE.OctahedronGeometry(1.05, 0), mirror: new THREE.CylinderGeometry(1.75, 1.75, 2.7, 28, 1, true, -Math.PI / 2, Math.PI),
  staff: new THREE.TorusGeometry(3.4, 0.04, 6, 80),
  noteHead: new THREE.SphereGeometry(0.45, 16, 12), stem: new THREE.BoxGeometry(0.1, 0.08, 1.4), flag: new THREE.BoxGeometry(0.5, 0.06, 0.14),
  hood: new THREE.SphereGeometry(0.95, 20, 14, 0, TAU, 0, Math.PI / 2), cloak: new THREE.ConeGeometry(1, 2.2, 20, 1, true),
  palm: new THREE.BoxGeometry(1.4, 0.4, 1.15), knuckle: new THREE.SphereGeometry(0.16, 10, 8), seg: new THREE.BoxGeometry(0.22, 0.22, 0.55), wrist: new THREE.CylinderGeometry(0.45, 0.55, 0.7, 12),
  disc: new THREE.CylinderGeometry(3.2, 3.2, 0.35, 64), rim: new THREE.TorusGeometry(3.25, 0.13, 10, 96), tick: new THREE.BoxGeometry(0.16, 0.12, 0.6), gem: new THREE.OctahedronGeometry(0.55, 0),
  bubble: new THREE.SphereGeometry(4, 32, 20),
  dhead: new THREE.OctahedronGeometry(1, 0), horn: new THREE.ConeGeometry(0.16, 0.9, 8), dseg: new THREE.SphereGeometry(0.8, 16, 12), dspike: new THREE.ConeGeometry(0.16, 0.55, 6),
  mine: new THREE.IcosahedronGeometry(0.4, 0), mspike: new THREE.ConeGeometry(0.08, 0.35, 6)
};

const clefCurve = new THREE.CatmullRomCurve3([
  [0.15, -2.3], [-0.25, -2.35], [-0.45, -2.05], [-0.25, -1.8], [0.05, -1.95], [0, -1.2], [-0.05, 0], [0.1, 1.2],
  [0.45, 1.9], [0.3, 2.4], [-0.1, 2.1], [-0.2, 1.4], [0.1, 0.6], [0.6, 0], [0.7, -0.6], [0.3, -1], [-0.3, -0.9],
  [-0.55, -0.4], [-0.35, 0.15], [0.1, 0.3], [0.35, 0.05], [0.25, -0.35], [-0.05, -0.4]
].map(([x, y]) => new V3(x * 1.05, 0, -y * 1.05)));
EG.clef = new THREE.TubeGeometry(clefCurve, 200, 0.14, 10, false);

const _EA = typeof ENTITY_ART !== 'undefined' ? ENTITY_ART : null;
function stdMat(col, ei = 0.42, metal = 0.55, rough = 0.34, base = 0.52, extra) {
  return new THREE.MeshStandardMaterial(Object.assign({
    color: darken(col, base),
    emissive: col,
    emissiveIntensity: ei,
    metalness: metal,
    roughness: rough,
    flatShading: false
  }, extra || {}));
}
function paintedMat(tex, colHex, opts = {}) {
  return new THREE.MeshStandardMaterial(Object.assign({
    color: colHex !== undefined ? colHex : 0xffffff,
    map: tex || null,
    roughness: 0.48,
    metalness: 0.35,
    flatShading: false
  }, opts));
}
function wingMat(tex, colHex = 0xffffff, opts = {}) {
  return new THREE.MeshStandardMaterial(Object.assign({
    color: colHex,
    map: tex || null,
    alphaTest: 0.22,
    transparent: !!opts.transparent,
    side: THREE.DoubleSide,
    roughness: 0.55,
    metalness: 0.15
  }, opts));
}

/* ---------- Đạn & Tinh thể (Bullets & Gems — 7 Kiểu Đạn Touhou Danmaku 3D Nổi Bật Cao) ---------- */
const bulletGeo = new THREE.SphereGeometry(0.22, 12, 8);
const bulletShellGeo = new THREE.SphereGeometry(0.30, 12, 8);
const PB = pool(() => {
  const m = new THREE.Group();
  const isMob = typeof isMobilePerf === 'function' && isMobilePerf();
  // Trên Mobile: bỏ lớp halo & shell phụ để giảm 50% draw calls khi bắn nhiều đạn (PC giữ nguyên 4 lớp đầy đủ!)
  const halo = (!isMob && typeof darkHalo === 'function') ? darkHalo(1.35, 0.72) : null;
  if (halo) { halo.position.y = -0.14; m.add(halo); }
  const shell = isMob ? null : new THREE.Mesh(bulletShellGeo, new THREE.MeshBasicMaterial({ color: 0xffb547, transparent: true, opacity: 0.78 }));
  const core = new THREE.Mesh(bulletGeo, new THREE.MeshBasicMaterial({ color: 0xffffff }));
  if (shell) shell.renderOrder = 4;
  core.renderOrder = 5;
  const gl = glow(0xffb547, 1.4, 0.82, true);
  gl.renderOrder = 3;
  if (shell) m.add(shell, core, gl);
  else m.add(core, gl);
  scene.add(m);
  return new PlayerBullet(m, core, gl, shell, halo);
});

const EB_KINDS = [
  'orb', 'needle', 'talisman', 'star', 'crystal', 'flame', 'ring',
  // 8 Kiểu đạn ĐỘC QUYỀN theo ngoại hình từng Boss!
  'stinger', 'magma', 'singularity', 'musicnote', 'scythe', 'coin', 'gear', 'missile'
];
const EB_GEO = {
  orbCore: new THREE.SphereGeometry(0.23, 10, 8),
  orbShell: new THREE.SphereGeometry(0.35, 12, 10),
  orbRing: new THREE.TorusGeometry(0.38, 0.06, 6, 18),
  needleCore: new THREE.ConeGeometry(0.14, 0.96, 4),
  needleShell: new THREE.ConeGeometry(0.22, 1.18, 4),
  needleTail: new THREE.ConeGeometry(0.16, 0.48, 4),
  talisOuter: new THREE.BoxGeometry(0.54, 0.09, 0.86),
  talisInner: new THREE.BoxGeometry(0.32, 0.12, 0.60),
  starSpikeA: new THREE.OctahedronGeometry(0.34, 0),
  starCore: new THREE.SphereGeometry(0.20, 8, 6),
  crysCore: new THREE.ConeGeometry(0.17, 0.86, 6),
  crysShell: new THREE.OctahedronGeometry(0.31, 0),
  flameCore: new THREE.SphereGeometry(0.25, 10, 8),
  flameTail: new THREE.ConeGeometry(0.27, 0.82, 8),
  ringTorus: new THREE.TorusGeometry(0.44, 0.115, 8, 22),
  ringCore: new THREE.SphereGeometry(0.22, 10, 8),
  // Hình khối riêng cho 8 loại đạn đặc trưng của Boss
  stingerTip: new THREE.ConeGeometry(0.19, 1.05, 6),
  stingerBand: new THREE.CylinderGeometry(0.17, 0.19, 0.18, 6),
  stingerHex: new THREE.TorusGeometry(0.30, 0.055, 6, 6),
  magmaRock: new THREE.DodecahedronGeometry(0.36, 0),
  magmaCore: new THREE.OctahedronGeometry(0.26, 0),
  voidCore: new THREE.SphereGeometry(0.26, 12, 10),
  voidDisk: new THREE.TorusGeometry(0.48, 0.085, 8, 22),
  voidPhoton: new THREE.TorusGeometry(0.31, 0.038, 6, 18),
  noteHead: new THREE.SphereGeometry(0.25, 12, 10),
  noteStem: new THREE.BoxGeometry(0.085, 0.085, 0.72),
  noteFlag: new THREE.BoxGeometry(0.34, 0.08, 0.14),
  scytheArc: new THREE.TorusGeometry(0.44, 0.10, 8, 18, Math.PI * 1.15),
  scytheEdge: new THREE.TorusGeometry(0.47, 0.045, 6, 18, Math.PI * 1.1),
  coinDisk: new THREE.CylinderGeometry(0.36, 0.36, 0.10, 6),
  coinRim: new THREE.TorusGeometry(0.37, 0.05, 6, 6),
  coinCore: new THREE.OctahedronGeometry(0.18, 0),
  gearRing: new THREE.TorusGeometry(0.34, 0.09, 8, 18),
  gearTooth: new THREE.BoxGeometry(0.13, 0.11, 0.22),
  gearHub: new THREE.CylinderGeometry(0.16, 0.16, 0.16, 10),
  misBody: new THREE.CylinderGeometry(0.16, 0.18, 0.78, 8),
  misNose: new THREE.ConeGeometry(0.16, 0.42, 8),
  misFin: new THREE.BoxGeometry(0.48, 0.05, 0.24),
  misFlame: new THREE.ConeGeometry(0.15, 0.48, 8)
};
const ebWhiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
const ebDarkMat = new THREE.MeshBasicMaterial({ color: 0x0b0514 });
const ebCharMat = new THREE.MeshBasicMaterial({ color: 0x261410 });

const EB = pool(() => {
  const m = new THREE.Group();
  const halo = (typeof darkHalo === 'function') ? darkHalo(1.72, 0.82) : null;
  if (halo) { halo.position.y = -0.16; m.add(halo); }
  const core = new THREE.Mesh(bulletGeo, new THREE.MeshBasicMaterial({ color: 0xffffff }));
  core.visible = false;
  core.renderOrder = 5;
  const gl = glow(0xff3fa4, 2.15, 0.88, true);
  gl.renderOrder = 3;

  // Vật liệu màu ngoài đậm sắc nét + vỏ màu độ phủ cao (0.82) kết hợp lõi trắng tinh khiết chuẩn Touhou!
  const solidOuterMat = new THREE.MeshBasicMaterial({ color: 0xff3fa4 });
  const transOuterMat = new THREE.MeshBasicMaterial({ color: 0xff3fa4, transparent: true, opacity: 0.82 });
  const outerMats = [solidOuterMat, transOuterMat];

  // 1. Orb (Đạn ngọc Touhou chuẩn: lõi trắng rực + vỏ màu đậm + vành sáng dày)
  const gOrb = new THREE.Group();
  gOrb.add(new THREE.Mesh(EB_GEO.orbCore, ebWhiteMat));
  gOrb.add(new THREE.Mesh(EB_GEO.orbShell, transOuterMat));
  const oR = new THREE.Mesh(EB_GEO.orbRing, solidOuterMat); oR.rotation.x = Math.PI / 2;
  gOrb.add(oR);

  // 2. Needle (Phi đao bạc / Kim đạn nhọn sắc lẹm)
  const gNeedle = new THREE.Group();
  const nS = new THREE.Mesh(EB_GEO.needleShell, transOuterMat); nS.rotation.x = Math.PI / 2; nS.position.z = 0.12;
  const nC = new THREE.Mesh(EB_GEO.needleCore, ebWhiteMat); nC.rotation.x = Math.PI / 2; nC.position.z = 0.16;
  const nT = new THREE.Mesh(EB_GEO.needleTail, solidOuterMat); nT.rotation.x = -Math.PI / 2; nT.position.z = -0.35;
  gNeedle.add(nS, nC, nT);

  // 3. Talisman (Lá bùa Ofuda chữ nhật viền màu lõi trắng)
  const gTalis = new THREE.Group();
  gTalis.add(new THREE.Mesh(EB_GEO.talisOuter, solidOuterMat));
  gTalis.add(new THREE.Mesh(EB_GEO.talisInner, ebWhiteMat));

  // 4. Star (Đạn sao ma pháp 3D xoay tròn)
  const gStar = new THREE.Group();
  const st1 = new THREE.Mesh(EB_GEO.starSpikeA, solidOuterMat); st1.scale.set(1.65, 0.38, 0.48);
  const st2 = new THREE.Mesh(EB_GEO.starSpikeA, solidOuterMat); st2.scale.set(0.48, 0.38, 1.65);
  const st3 = new THREE.Mesh(EB_GEO.starSpikeA, transOuterMat); st3.scale.set(1.25, 0.38, 1.25); st3.rotation.y = Math.PI / 4;
  gStar.add(st1, st2, st3, new THREE.Mesh(EB_GEO.starCore, ebWhiteMat));

  // 5. Crystal (Mũi tinh thể băng sắc nhọn)
  const gCrys = new THREE.Group();
  const c1 = new THREE.Mesh(EB_GEO.crysShell, solidOuterMat); c1.scale.set(0.88, 0.68, 1.92);
  const c2 = new THREE.Mesh(EB_GEO.crysCore, ebWhiteMat); c2.rotation.x = Math.PI / 2; c2.position.z = 0.12;
  gCrys.add(c1, c2);

  // 6. Flame (Hồn lửa giọt nước / Kitsunebi)
  const gFlame = new THREE.Group();
  const fC = new THREE.Mesh(EB_GEO.flameCore, ebWhiteMat); fC.position.z = 0.1;
  const fS = new THREE.Mesh(EB_GEO.orbShell, transOuterMat); fS.position.z = 0.08;
  const fT = new THREE.Mesh(EB_GEO.flameTail, solidOuterMat); fT.rotation.x = -Math.PI / 2; fT.position.z = -0.28;
  gFlame.add(fC, fS, fT);

  // 7. Ring (Đạn vòng năng lượng hạng nặng của Boss)
  const gRing = new THREE.Group();
  const rT = new THREE.Mesh(EB_GEO.ringTorus, solidOuterMat); rT.rotation.x = Math.PI / 2;
  const rC = new THREE.Mesh(EB_GEO.ringCore, ebWhiteMat);
  gRing.add(rT, rC);

  // 8. Stinger — Đạn Ngòi Ong Chúa (mũi gai vàng sọc đen + vòng lục giác tổ ong phát sáng!)
  const gStinger = new THREE.Group();
  const stTip = new THREE.Mesh(EB_GEO.stingerTip, solidOuterMat); stTip.rotation.x = Math.PI / 2; stTip.position.z = 0.22;
  const stCore = new THREE.Mesh(EB_GEO.needleCore, ebWhiteMat); stCore.rotation.x = Math.PI / 2; stCore.position.z = 0.28;
  const stBand = new THREE.Mesh(EB_GEO.stingerBand, ebDarkMat); stBand.rotation.x = Math.PI / 2; stBand.position.z = -0.14;
  const stHex = new THREE.Mesh(EB_GEO.stingerHex, solidOuterMat); stHex.position.z = -0.22;
  gStinger.add(stTip, stCore, stBand, stHex);

  // 9. Magma — Đạn Khối Đá Dung Nham của Cự Thạch (vỏ đá đen rạn nứt + lõi dung nham trắng cam rực!)
  const gMagma = new THREE.Group();
  const mgRock = new THREE.Mesh(EB_GEO.magmaRock, ebCharMat);
  const mgLava = new THREE.Mesh(EB_GEO.magmaRock, transOuterMat); mgLava.scale.setScalar(1.12); mgLava.rotation.set(0.6, 0.8, 0.4);
  const mgCore = new THREE.Mesh(EB_GEO.magmaCore, ebWhiteMat); mgCore.scale.setScalar(1.15);
  gMagma.add(mgRock, mgLava, mgCore);

  // 10. Singularity — Đạn Hố Đen Mini (lõi hố đen tuyền + vòng photon trắng + đĩa bồi tụ nghiêng rực sáng!)
  const gSing = new THREE.Group();
  const sgCore = new THREE.Mesh(EB_GEO.voidCore, ebDarkMat);
  const sgPhot = new THREE.Mesh(EB_GEO.voidPhoton, ebWhiteMat); sgPhot.rotation.x = Math.PI / 2 - 0.35;
  const sgDisk = new THREE.Mesh(EB_GEO.voidDisk, solidOuterMat); sgDisk.rotation.x = Math.PI / 2 - 0.35;
  gSing.add(sgCore, sgPhot, sgDisk);

  // 11. MusicNote — Đạn Nốt Nhạc 3D (♪) của Nhạc Trưởng (đầu nốt trắng sáng + thân + đuôi cờ nhạc màu rực!)
  const gNote = new THREE.Group();
  const ntHeadOut = new THREE.Mesh(EB_GEO.noteHead, solidOuterMat); ntHeadOut.position.set(-0.14, 0, -0.22); ntHeadOut.scale.set(1.22, 0.85, 1.05);
  const ntHeadIn = new THREE.Mesh(EB_GEO.orbCore, ebWhiteMat); ntHeadIn.position.set(-0.14, 0.04, -0.22); ntHeadIn.scale.setScalar(0.88);
  const ntStem = new THREE.Mesh(EB_GEO.noteStem, ebWhiteMat); ntStem.position.set(0.08, 0.02, 0.14);
  const ntFlag = new THREE.Mesh(EB_GEO.noteFlag, solidOuterMat); ntFlag.position.set(0.24, 0.02, 0.38); ntFlag.rotation.y = -0.55;
  gNote.add(ntHeadOut, ntHeadIn, ntStem, ntFlag);

  // 12. Scythe — Lưỡi Hái Bóng Ma Xoay Tròn (lưỡi trăng khuyết màu rực + mép chém trắng sắc lẹm!)
  const gScythe = new THREE.Group();
  const scBlade = new THREE.Mesh(EB_GEO.scytheArc, solidOuterMat); scBlade.rotation.x = Math.PI / 2;
  const scEdge = new THREE.Mesh(EB_GEO.scytheEdge, ebWhiteMat); scEdge.rotation.x = Math.PI / 2; scEdge.position.y = 0.03;
  const scCore = new THREE.Mesh(EB_GEO.starCore, ebWhiteMat); scCore.position.set(-0.28, 0.02, 0);
  gScythe.add(scBlade, scEdge, scCore);

  // 13. Coin — Đồng Tiền / Huy Hiệu Chiến Lợi Phẩm Xoay của Kẻ Đánh Cắp
  const gCoin = new THREE.Group();
  const cnDisk = new THREE.Mesh(EB_GEO.coinDisk, solidOuterMat);
  const cnRim = new THREE.Mesh(EB_GEO.coinRim, ebWhiteMat); cnRim.rotation.x = Math.PI / 2;
  const cnCore = new THREE.Mesh(EB_GEO.coinCore, ebWhiteMat); cnCore.position.y = 0.04;
  gCoin.add(cnDisk, cnRim, cnCore);

  // 14. Gear — Bánh Răng Thời Gian 6 Răng Xoay của Boss Đồng Hồ
  const gGear = new THREE.Group();
  const grRing = new THREE.Mesh(EB_GEO.gearRing, solidOuterMat); grRing.rotation.x = Math.PI / 2;
  const grHub = new THREE.Mesh(EB_GEO.gearHub, ebWhiteMat);
  gGear.add(grRing, grHub);
  for (let k = 0; k < 6; k++) {
    const ga = (k / 6) * TAU;
    const thM = new THREE.Mesh(EB_GEO.gearTooth, solidOuterMat);
    thM.position.set(Math.sin(ga) * 0.44, 0, Math.cos(ga) * 0.44);
    thM.rotation.y = ga;
    gGear.add(thM);
  }

  // 15. Missile — Tên Lửa Plasma Chiến Hạm / Hỏa Tiễn Rồng (thân bọc giáp + mũi trắng sáng + 4 cánh đuôi + lửa đẩy!)
  const gMissile = new THREE.Group();
  const msBody = new THREE.Mesh(EB_GEO.misBody, solidOuterMat); msBody.rotation.x = Math.PI / 2;
  const msNose = new THREE.Mesh(EB_GEO.misNose, ebWhiteMat); msNose.rotation.x = Math.PI / 2; msNose.position.z = 0.56;
  const msFinH = new THREE.Mesh(EB_GEO.misFin, solidOuterMat); msFinH.position.z = -0.26;
  const msFinV = new THREE.Mesh(EB_GEO.misFin, solidOuterMat); msFinV.position.z = -0.26; msFinV.rotation.z = Math.PI / 2;
  const msFlm = new THREE.Mesh(EB_GEO.misFlame, ebWhiteMat); msFlm.rotation.x = -Math.PI / 2; msFlm.position.z = -0.58;
  gMissile.add(msBody, msNose, msFinH, msFinV, msFlm);

  const shapes = {
    orb: gOrb, needle: gNeedle, talisman: gTalis, star: gStar, crystal: gCrys, flame: gFlame, ring: gRing,
    stinger: gStinger, magma: gMagma, singularity: gSing, musicnote: gNote, scythe: gScythe, coin: gCoin, gear: gGear, missile: gMissile
  };
  for (const k in shapes) {
    shapes[k].visible = (k === 'orb');
    if (typeof shapes[k].traverse === 'function') {
      shapes[k].traverse(ch => { if (ch && ch.isMesh) ch.renderOrder = ch.material === ebWhiteMat ? 5 : 4; });
    }
    m.add(shapes[k]);
  }
  m.add(core, gl);
  scene.add(m);
  return new EnemyBullet(m, core, gl, shapes, outerMats, halo);
});

// Tinh thể Kinh Nghiệm (XP Gems — nhỏ, dịu mắt, nằm sát sàn & KHÔNG kích Bloom để tránh rối mắt ở các màn đông quái!)
const gemGeo = new THREE.OctahedronGeometry(0.14);
const gemMat = new THREE.MeshStandardMaterial({
  color: 0x3ec4a4,
  emissive: 0x145e4c,
  emissiveIntensity: 0.38,
  metalness: 0.2,
  roughness: 0.35,
  transparent: true,
  opacity: 0.76,
  flatShading: true
});
const gemGlowMat = new THREE.SpriteMaterial({ map: typeof glowTex !== 'undefined' ? glowTex : null, color: 0x3ad6b4, transparent: true, opacity: 0.28, blending: THREE.AdditiveBlending, depthWrite: false });
const GM = pool(() => {
  const m = new THREE.Mesh(gemGeo, gemMat);
  m.scale.set(0.95, 0.72, 0.95);
  m.renderOrder = 1;
  const gGlow = new THREE.Sprite(gemGlowMat);
  gGlow.scale.setScalar(0.46);
  gGlow.renderOrder = 1;
  m.add(gGlow);
  scene.add(m);
  return { m, v: new V3(), val: 1, t: 0 };
});

/* ---------- Vật phẩm Chiến trường (Battlefield Pickups Pool — Mô hình 3D chi tiết + Trụ sáng + Biểu tượng nổi!) ---------- */
const PK_TYPES = {
  heal:   { col: 0x22ff88, hex: '#22ff88', short: '+HP',  label: 'NANO HEAL',  msg: '+40 GIÁP' },
  magnet: { col: 0x00d4ff, hex: '#00d4ff', short: 'HÚT',  label: 'MAGNET',     msg: 'HÚT SẠCH TINH THỂ' },
  nuke:   { col: 0xff3322, hex: '#ff3b2f', short: 'EMP',  label: 'EMP NUKE',   msg: 'QUÉT SẠCH CHIẾN TRƯỜNG' },
  boost:  { col: 0xffd23a, hex: '#ffd23a', short: 'X2',   label: 'SUPERCHARGE',msg: 'X2 SÁT THƯƠNG (10s)' },
  ticket: { col: 0xe86bff, hex: '#f08cff', short: 'VÉ',   label: '🎟️ VÉ GACHA!', msg: '+1 VÉ GACHA ĐỊNH MỆNH' }
};

function makePickupBadgeMat(text, hexCol) {
  if (typeof document === 'undefined' || typeof THREE.SpriteMaterial !== 'function') return null;
  const c = document.createElement('canvas');
  c.width = 128; c.height = 64;
  const g = c.getContext('2d');
  if (g) {
    g.clearRect(0, 0, 128, 64);
    // Viên thuốc nền tối viền sáng sắc nét để nhìn rõ tức thì từ xa
    g.fillStyle = 'rgba(8,4,16,0.86)';
    g.strokeStyle = hexCol;
    g.lineWidth = 5;
    g.beginPath();
    g.moveTo(26, 10); g.lineTo(102, 10);
    g.quadraticCurveTo(118, 10, 118, 32); g.quadraticCurveTo(118, 54, 102, 54);
    g.lineTo(26, 54);
    g.quadraticCurveTo(10, 54, 10, 32); g.quadraticCurveTo(10, 10, 26, 10);
    g.closePath();
    g.fill(); g.stroke();
    if (typeof g.fillText === 'function') {
      // Dùng trắng ngà dịu (#d8e4f0) để giữ dưới ngưỡng Bloom ở mức Cao — chữ luôn sắc nét không bị nhòe chói!
      g.fillStyle = '#d8e4f0';
      g.font = 'bold 30px sans-serif';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(text, 64, 34);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  return new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false });
}

const pkBadgeMats = {
  heal:   makePickupBadgeMat(PK_TYPES.heal.short, PK_TYPES.heal.hex),
  magnet: makePickupBadgeMat(PK_TYPES.magnet.short, PK_TYPES.magnet.hex),
  nuke:   makePickupBadgeMat(PK_TYPES.nuke.short, PK_TYPES.nuke.hex),
  boost:  makePickupBadgeMat(PK_TYPES.boost.short, PK_TYPES.boost.hex),
  ticket: makePickupBadgeMat(PK_TYPES.ticket.short, PK_TYPES.ticket.hex)
};

// Hình khối dùng chung cho 4 vật phẩm 3D sắc nét (phóng to 1.32x, đổ khối PBR thật, KHÔNG chói Bloom ở mức Cao!)
const pkBeamGeo = new THREE.CylinderGeometry(0.10, 0.36, 2.8, 12, 1, true);
const pkFloorRingGeo = new THREE.RingGeometry(0.64, 0.90, 24);
const pkOuterRingGeo = new THREE.RingGeometry(1.02, 1.14, 6);
const pkNukeBodyGeo = (typeof THREE.LatheGeometry === 'function')
  ? new THREE.LatheGeometry([
      [0.01, -0.58], [0.22, -0.50], [0.34, -0.18], [0.36, 0.18], [0.28, 0.44], [0.14, 0.58], [0.01, 0.64]
    ].map(([x, y]) => new THREE.Vector2(x, y)), 14)
  : new THREE.SphereGeometry(0.38, 12, 10);
const pkUArchGeo = new THREE.TorusGeometry(0.36, 0.135, 10, 18, Math.PI);

const PK = pool(() => {
  const m = new THREE.Group();
  const inner = new THREE.Group();
  inner.scale.setScalar(1.32); // Phóng to mô hình 3D rõ ràng để nhìn từng chi tiết sắc nét ở mọi độ phân giải!
  m.add(inner);

  // 1. Nền tương phản tối dưới sàn + Hào quang nhẹ đặt DƯỚI mô hình (không bao giờ che mờ hay làm chói vật thể!)
  if (typeof darkHalo === 'function') {
    const pad = darkHalo(2.35, 0.78);
    pad.position.y = -0.70;
    m.add(pad);
  }
  const gl = glow(0x22ff88, 1.65, 0.34, true);
  gl.position.y = -0.35;
  gl.renderOrder = 2;
  m.add(gl);

  const rMat = new THREE.MeshBasicMaterial({ color: 0x22ff88, transparent: true, opacity: 0.52, side: THREE.DoubleSide, depthWrite: false });
  const floorRing = new THREE.Mesh(pkFloorRingGeo, rMat);
  floorRing.rotation.x = -Math.PI / 2;
  floorRing.position.y = -0.74;
  m.add(floorRing);

  const oMat = new THREE.MeshBasicMaterial({ color: 0x22ff88, transparent: true, opacity: 0.38, side: THREE.DoubleSide, depthWrite: false });
  const outerRing = new THREE.Mesh(pkOuterRingGeo, oMat);
  outerRing.rotation.x = -Math.PI / 2;
  outerRing.position.y = -0.72;
  m.add(outerRing);

  const beamMat = new THREE.MeshBasicMaterial({ color: 0x22ff88, transparent: true, opacity: 0.13, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, depthWrite: false });
  const beam = new THREE.Mesh(pkBeamGeo, beamMat);
  beam.position.y = 0.75;
  m.add(beam);

  let badge = null;
  if (typeof THREE.Sprite === 'function' && pkBadgeMats.heal) {
    badge = new THREE.Sprite(pkBadgeMats.heal);
    badge.scale.set(1.28, 0.64, 1);
    badge.position.y = 1.48;
    badge.renderOrder = 6;
    m.add(badge);
  }

  // === MÔ HÌNH 1: NANO HEAL — HỘP Y TẾ TITANIUM XÁM-TRẮNG DỊU + CHỮ THẬP XANH NGỌC PBR + QUAI ĐEN + ỐNG SERUM ===
  const medCaseMat = new THREE.MeshStandardMaterial({ color: 0xbfc9c6, emissive: 0x162622, emissiveIntensity: 0.24, metalness: 0.28, roughness: 0.48 });
  const medMetalMat = new THREE.MeshStandardMaterial({ color: 0x223036, emissive: 0x0a1216, emissiveIntensity: 0.22, metalness: 0.72, roughness: 0.36 });
  const medCrossMat = new THREE.MeshStandardMaterial({ color: 0x14b866, emissive: 0x14cc6e, emissiveIntensity: 0.42, metalness: 0.15, roughness: 0.38 });
  const meshHeal = new THREE.Group();
  const medBox = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.64, 0.48), medCaseMat);
  const medTrim = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.15, 0.52), medMetalMat);
  const medHandle = new THREE.Mesh(new THREE.TorusGeometry(0.20, 0.048, 8, 14, Math.PI), medMetalMat);
  medHandle.position.y = 0.32;
  // Khung viền tối bọc chữ thập để chữ thập xanh nổi bật sắc cạnh ở cả mức Thấp lẫn Cao!
  const crossBgH = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.21, 0.52), medMetalMat);
  const crossBgV = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.52, 0.52), medMetalMat);
  const crossH = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.15, 0.58), medCrossMat);
  const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.46, 0.58), medCrossMat);
  for (const sx of [-0.52, 0.52]) {
    const capT = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.08, 10), medMetalMat);
    capT.position.set(sx, 0.22, 0);
    const capB = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.08, 10), medMetalMat);
    capB.position.set(sx, -0.22, 0);
    const vial = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.40, 10), medCrossMat);
    vial.position.set(sx, 0, 0);
    meshHeal.add(capT, capB, vial);
  }
  meshHeal.add(medBox, medTrim, medHandle, crossBgH, crossBgV, crossH, crossV);
  inner.add(meshHeal);

  // === MÔ HÌNH 2: MAGNET — NAM CHÂM CHỮ U XANH COBALT + 2 ĐẦU CỰC BẠC + CUỘN ĐỒNG + VÒNG TỪ TRƯỜNG DỊU ===
  const magBodyMat = new THREE.MeshStandardMaterial({ color: 0x1068c4, emissive: 0x0a3875, emissiveIntensity: 0.34, metalness: 0.52, roughness: 0.34 });
  const magTipMat = new THREE.MeshStandardMaterial({ color: 0xc8d8e6, emissive: 0x2a5470, emissiveIntensity: 0.30, metalness: 0.72, roughness: 0.28 });
  const magCoilMat = new THREE.MeshStandardMaterial({ color: 0xd48c24, emissive: 0x4d2c08, emissiveIntensity: 0.28, metalness: 0.78, roughness: 0.30 });
  const magFluxMat = new THREE.MeshStandardMaterial({ color: 0x20b8e6, emissive: 0x18a8d9, emissiveIntensity: 0.40, roughness: 0.35 });
  const meshMag = new THREE.Group();
  const uArch = new THREE.Mesh(pkUArchGeo, magBodyMat);
  uArch.rotation.z = Math.PI;
  uArch.position.y = -0.06;
  meshMag.add(uArch);
  for (const sx of [-0.36, 0.36]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.135, 0.42, 10), magBodyMat);
    leg.position.set(sx, 0.14, 0);
    const coil = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.16, 10), magCoilMat);
    coil.position.set(sx, 0.06, 0);
    const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.148, 0.148, 0.19, 10), magTipMat);
    tip.position.set(sx, 0.42, 0);
    meshMag.add(leg, coil, tip);
  }
  const magRingA = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.035, 8, 22), magFluxMat);
  magRingA.rotation.x = 1.05;
  const magRingB = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.03, 8, 20), magFluxMat);
  magRingB.rotation.y = 0.85; magRingB.rotation.x = 0.4;
  meshMag.add(magRingA, magRingB);
  inner.add(meshMag);

  // === MÔ HÌNH 3: EMP NUKE — ĐẦU ĐẠN HẠT NHÂN THÉP ĐEN + MŨI ĐỎ THẪM + ĐAI CẢNH BÁO VÀNG + 4 CÁNH ĐUÔI ===
  const nukeMetalMat = new THREE.MeshStandardMaterial({ color: 0x2e303c, emissive: 0x12080c, emissiveIntensity: 0.25, metalness: 0.72, roughness: 0.36 });
  const nukeHotMat = new THREE.MeshStandardMaterial({ color: 0xcc2218, emissive: 0xb82416, emissiveIntensity: 0.42, metalness: 0.25, roughness: 0.38 });
  const nukeWarnMat = new THREE.MeshStandardMaterial({ color: 0xd49420, emissive: 0x70480c, emissiveIntensity: 0.35, metalness: 0.45, roughness: 0.35 });
  const meshNuke = new THREE.Group();
  const bombTilt = new THREE.Group();
  bombTilt.rotation.z = -0.52;
  const bombHull = new THREE.Mesh(pkNukeBodyGeo, nukeMetalMat);
  const noseCap = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.34, 12), nukeHotMat);
  noseCap.position.y = 0.56;
  const coreBand = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.16, 14), nukeHotMat);
  coreBand.position.y = 0.05;
  const warnBand = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.09, 14), nukeWarnMat);
  warnBand.position.y = -0.14;
  const finGeo = new THREE.BoxGeometry(0.06, 0.36, 0.34);
  for (let k = 0; k < 4; k++) {
    const fin = new THREE.Mesh(finGeo, nukeMetalMat);
    const fa = (k / 4) * TAU;
    fin.position.set(Math.cos(fa) * 0.28, -0.44, Math.sin(fa) * 0.28);
    fin.rotation.y = -fa;
    bombTilt.add(fin);
  }
  const tailShroud = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.045, 8, 16), nukeWarnMat);
  tailShroud.rotation.x = Math.PI / 2;
  tailShroud.position.y = -0.52;
  bombTilt.add(bombHull, noseCap, coreBand, warnBand, tailShroud);
  const nukeRing = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.04, 8, 22), nukeHotMat);
  nukeRing.rotation.x = Math.PI / 2;
  meshNuke.add(bombTilt, nukeRing);
  inner.add(meshNuke);

  // === MÔ HÌNH 4: SUPERCHARGE BOOST — TIA SÉT 3D VÀNG HỔ PHÁCH SẮC CẠNH (⚡) TRONG LỒNG ĐỒNG XOAY ===
  const boltGoldMat = new THREE.MeshStandardMaterial({ color: 0xe6a820, emissive: 0xc27c10, emissiveIntensity: 0.42, metalness: 0.42, roughness: 0.32 });
  const boltRimMat = new THREE.MeshStandardMaterial({ color: 0x38240c, emissive: 0x1a0e04, emissiveIntensity: 0.2, metalness: 0.65, roughness: 0.4 });
  const cageBrassMat = new THREE.MeshStandardMaterial({ color: 0xc48820, emissive: 0x523206, emissiveIntensity: 0.32, metalness: 0.78, roughness: 0.28 });
  const meshBoost = new THREE.Group();
  // Tia sét 3D sắc khối (vỏ đồng tối ôm lõi vàng hổ phách giúp rõ từng góc cạnh kể cả khi bật Bloom mức Cao!)
  const boltTop = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.48, 0.16), boltGoldMat);
  boltTop.position.set(0.08, 0.26, 0); boltTop.rotation.z = -0.42;
  const boltMid = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.16, 0.18), boltGoldMat);
  boltMid.position.set(0, 0.02, 0); boltMid.rotation.z = 0.15;
  const boltBot = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.48, 0.16), boltGoldMat);
  boltBot.position.set(-0.08, -0.24, 0); boltBot.rotation.z = -0.42;
  const boltCoreBack = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), boltRimMat);
  boltCoreBack.position.set(0, 0, -0.06);
  const boostCageA = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.045, 8, 22), cageBrassMat);
  boostCageA.rotation.x = 0.55;
  const boostCageB = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.038, 8, 22), boltGoldMat);
  boostCageB.rotation.y = Math.PI / 2; boostCageB.rotation.x = -0.55;
  meshBoost.add(boltCoreBack, boltTop, boltMid, boltBot, boostCageA, boostCageB);
  inner.add(meshBoost);

  // === MÔ HÌNH 5: VÉ GACHA ĐỊNH MỆNH — TẤM VÉ PHA LÊ TÍM VIỀN HOÀNG KIM (🎟️) CỰC HIẾM ===
  const tktBodyMat = new THREE.MeshStandardMaterial({ color: 0x9b3dff, emissive: 0x5c18a8, emissiveIntensity: 0.45, metalness: 0.5, roughness: 0.28 });
  const tktGoldMat = new THREE.MeshStandardMaterial({ color: 0xf0be42, emissive: 0x8c620a, emissiveIntensity: 0.35, metalness: 0.8, roughness: 0.24 });
  const meshTicket = new THREE.Group();
  const tktPlate = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.46, 0.08), tktBodyMat);
  const tktTopRim = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.06, 0.11), tktGoldMat); tktTopRim.position.y = 0.23;
  const tktBotRim = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.06, 0.11), tktGoldMat); tktBotRim.position.y = -0.23;
  const tktGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), tktGoldMat); tktGem.position.z = 0.06;
  const tktRing = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.036, 8, 20), tktGoldMat);
  tktRing.rotation.x = 0.45;
  meshTicket.add(tktPlate, tktTopRim, tktBotRim, tktGem, tktRing);
  inner.add(meshTicket);

  scene.add(m);
  return new PickupItem(m, inner, gl, floorRing, {
    heal: meshHeal,
    magnet: meshMag,
    nuke: meshNuke,
    boost: meshBoost,
    ticket: meshTicket
  }, {
    outerRing,
    beam,
    badge,
    badgeMats: pkBadgeMats,
    animParts: { magRingA, magRingB, nukeRing, boostCageA, boostCageB }
  });
});

function spawnPickup(type, x, z) {
  const p = PK.get();
  p.spawn(type, x, z);
  return p;
}

function collectPickup(p, s) {
  p.collect(s);
  PK.free(p);
}

function updPickups(dt) {
  for (const p of PK.items) {
    if (!p.on) continue;
    if (!p.update(dt)) {
      PK.free(p);
      continue;
    }
    const pos = p.pos;
    for (const s of ships.values()) {
      if (s.dead || s.downed) continue;
      const dx = s.pos.x - pos.x, dz = s.pos.z - pos.z;
      if (dx * dx + dz * dz < 1.65 * 1.65) {
        collectPickup(p, s);
        break;
      }
    }
  }
}

let bSeq = 0, ebSeq = 0, eSeq = 0;
const netPB = new Map(), netEB = new Map();
const enemies = [];
const netEn = new Map();

/* ---------- Mô Hình Quái Thường Theo 5 Khu Vực Map Touhou (Trừ Boss) ---------- */
const BIOME_MOB_COLS = [
  { chaser: 0xff4769, mini: 0xff9ec4, shooter: 0xffb84d, splitter: 0xff5a7a, tank: 0xd93848, lancer: 0xff3b5c, sniper: 0xffc857, bomber: 0xff6b2b, shielder: 0xe64560, healer: 0x62f5a8 }, // 0: Hakurei
  { chaser: 0xe61e4a, mini: 0xff5277, shooter: 0xd8dce8, splitter: 0xff294d, tank: 0x8f1232, lancer: 0xff1e4d, sniper: 0xffd275, bomber: 0xff3855, shielder: 0xb81a3d, healer: 0x7cf5c4 }, // 1: Scarlet
  { chaser: 0x45d9ff, mini: 0x9cebff, shooter: 0x70c8ff, splitter: 0x9a82ff, tank: 0x2c88cc, lancer: 0x38e8ff, sniper: 0x8cf4ff, bomber: 0x68b8ff, shielder: 0x4da6ff, healer: 0x72ffd4 }, // 2: Hồ Sương Tuyết
  { chaser: 0x52f0a8, mini: 0xb8ff7a, shooter: 0xffd65a, splitter: 0x38d996, tank: 0x2e8a5c, lancer: 0x3de89c, sniper: 0xffe485, bomber: 0xffa62b, shielder: 0x35c985, healer: 0x68ffb8 }, // 3: Rừng Trúc
  { chaser: 0xd946ef, mini: 0xff6bd6, shooter: 0x9a7bff, splitter: 0xff4fa4, tank: 0x6b2fd9, lancer: 0xf43fff, sniper: 0x6ce8ff, bomber: 0xff5c9a, shielder: 0x7d6bff, healer: 0x52ffa8 }  // 4: Kết Giới
];

function getBiomeMobColor(type) {
  const idx = typeof currentThemeIdx !== 'undefined' ? currentThemeIdx : 4;
  const pal = BIOME_MOB_COLS[idx];
  return (pal && pal[type]) ? pal[type] : (T[type] ? T[type].col : 0xff4f6d);
}

function buildBiomeMob(type, styleIdx, add, mats, P, inner) {
  const s = type === 'mini' ? 0.58 : 1.0;
  const col = getBiomeMobColor(type);
  const G = _EA ? _EA.geo : null;
  const TX = _EA ? _EA.tex : null;
  let mainMat = stdMat(col, 0.38, 0.42, 0.42, 0.72);
  mats.push(mainMat);

  if (type === 'chaser' || type === 'mini') {
    if (styleIdx === 0) {
      // Đền Hakurei: Yêu Quạ Tengu cánh lông vũ vẽ tay & giáp áo đỏ trắng
      const bodyM = paintedMat(TX ? TX.furSoftTex : null, 0x301620, { emissive: 0x3b0c18, emissiveIntensity: 0.25, roughness: 0.65 });
      const robeM = paintedMat(TX ? TX.goldFiligree : null, 0xe8324a, { emissive: 0x6b0c1e, emissiveIntensity: 0.3, roughness: 0.42 });
      const wM = wingMat(TX ? TX.featherWingTex : null, 0xffe4e8, { emissive: 0x521022, emissiveIntensity: 0.28 });
      const eyeM = basicGlow(0xffe066);
      mats.push(bodyM, robeM, wM, eyeM);

      const torso = add(G ? G.organicBody : EG.beeBody, bodyM); torso.scale.set(0.95 * s, 0.85 * s, 1.15 * s);
      const crest = add(G ? G.pauldron : EG.armorPlate, robeM, 0, 0.14 * s, 0.1 * s); crest.scale.set(0.75 * s, 0.55 * s, 0.9 * s);
      const beak = add(EG.horn, eyeM, 0, 0.02 * s, 0.76 * s); beak.rotation.x = Math.PI / 2; beak.scale.set(0.65 * s, 0.45 * s, 0.65 * s);
      for (const sx of [-1, 1]) add(EG.eye, eyeM, sx * 0.16 * s, 0.14 * s, 0.52 * s).scale.setScalar(0.68 * s);
      P.wings = [];
      for (const sx of [-1, 1]) {
        const w = add(G ? (sx > 0 ? G.wingCardR : G.wingCardL) : EG.wingMain, wM, sx * 0.22 * s, 0.08 * s, 0.02 * s);
        w.scale.set(0.95 * s, 0.85 * s, 1);
        w.rotation.x = -0.35;
        P.wings.push(w);
      }
      inner.add(glow(col, 1.55 * s, 0.38));
    } else if (styleIdx === 1) {
      // Hồng Ma Quán: Dơi Huyết Nguyệt hữu cơ với đôi cánh màng có xương & gân vẽ tay
      const furM = paintedMat(TX ? TX.furSoftTex : null, 0x2c0a16, { emissive: 0x3b0616, emissiveIntensity: 0.24, roughness: 0.72 });
      const wM = wingMat(TX ? TX.batWingTex : null, 0xffd0dc, { emissive: 0x6b081e, emissiveIntensity: 0.32 });
      const eyeM = basicGlow(0xff294d);
      mats.push(furM, wM, eyeM);

      const body = add(G ? G.organicBody : EG.beeBody, furM); body.scale.set(0.95 * s, 0.85 * s, 1.15 * s);
      const head = add(EG.beeBody, furM, 0, 0.08 * s, 0.48 * s); head.scale.set(0.75 * s, 0.72 * s, 0.78 * s);
      for (const sx of [-1, 1]) {
        const ear = add(G ? G.rabbitEar : EG.spike, furM, sx * 0.14 * s, 0.32 * s, 0.42 * s);
        ear.scale.set(0.7 * s, 0.42 * s, 0.7 * s); ear.rotation.z = sx * -0.32;
        add(EG.eye, eyeM, sx * 0.12 * s, 0.12 * s, 0.68 * s).scale.setScalar(0.68 * s);
      }
      P.wings = [];
      for (const sx of [-1, 1]) {
        const w = add(G ? (sx > 0 ? G.wingCardR : G.wingCardL) : EG.shipWedge, wM, sx * 0.2 * s, 0.06 * s, 0.05 * s);
        w.scale.set(1.05 * s, 0.9 * s, 1);
        w.rotation.x = -0.25;
        P.wings.push(w);
      }
      inner.add(glow(col, 1.6 * s, 0.42));
    } else if (styleIdx === 2) {
      // Hồ Sương Tuyết: Tiên Băng với thân váy thuôn mượt & 4 cánh bướm pha lê trong suốt
      const dressM = paintedMat(TX ? TX.iceWingTex : null, 0x68cfff, { emissive: 0x165e8c, emissiveIntensity: 0.38, roughness: 0.25, metalness: 0.2 });
      const headM = basicGlow(0xe6faff);
      const wM = wingMat(TX ? TX.iceWingTex : null, 0xd8f6ff, { transparent: true, opacity: 0.86, emissive: 0x38a8e6, emissiveIntensity: 0.42 });
      mats.push(dressM, headM, wM);

      const torso = add(G ? G.sculptedTorso : EG.crystal, dressM); torso.scale.set(0.45 * s, 0.65 * s, 0.45 * s);
      add(EG.core, headM, 0, 0.58 * s, 0.08 * s).scale.setScalar(0.72 * s);
      P.wings = [];
      for (const sx of [-1, 1]) {
        const w = add(G ? (sx > 0 ? G.wingCardR : G.wingCardL) : EG.wingP, wM, sx * 0.16 * s, 0.22 * s, -0.1 * s);
        w.scale.set(0.95 * s, 0.92 * s, 1);
        w.rotation.x = -0.22;
        P.wings.push(w);
      }
      inner.add(glow(col, 1.55 * s, 0.36));
    } else if (styleIdx === 3) {
      // Rừng Trúc: Thỏ Ngọc Xung Kích phủ lông mềm, giáp ngực ngọc & đôi tai thuôn mượt
      const furM = paintedMat(TX ? TX.furSoftTex : null, 0xf2fff8, { emissive: 0x1a543c, emissiveIntensity: 0.22, roughness: 0.72 });
      const jadeM = paintedMat(TX ? TX.goldFiligree : null, 0x45e09a, { emissive: 0x146b42, emissiveIntensity: 0.35, roughness: 0.32 });
      const eyeM = basicGlow(0xff4268);
      mats.push(furM, jadeM, eyeM);

      const body = add(G ? G.organicBody : EG.beeBody, furM); body.scale.set(0.95 * s, 0.9 * s, 1.15 * s);
      const chest = add(G ? G.pauldron : EG.armorPlate, jadeM, 0, 0.12 * s, 0.22 * s); chest.scale.set(0.65 * s, 0.5 * s, 0.65 * s);
      add(EG.beeBody, furM, 0, 0.14 * s, -0.58 * s).scale.setScalar(0.55 * s); // Đuôi bông tròn
      for (const sx of [-1, 1]) add(EG.eye, eyeM, sx * 0.15 * s, 0.16 * s, 0.58 * s).scale.setScalar(0.62 * s);
      P.wings = [];
      for (const sx of [-1, 1]) {
        const ear = add(G ? G.rabbitEar : EG.spike, furM, sx * 0.18 * s, 0.24 * s, 0.22 * s);
        ear.scale.set(1.0 * s, 0.95 * s, 0.85 * s);
        ear.rotation.z = sx * -0.22; ear.rotation.x = -0.35;
        P.wings.push(ear);
      }
      inner.add(glow(col, 1.5 * s, 0.38));
    } else {
      // Kết Giới Hư Không: Mắt Hư Không hữu cơ có mống mắt chi tiết & mi mắt sừng cong
      const eyeBallM = paintedMat(TX ? TX.voidEyeTex : null, 0xffffff, { emissive: 0x6b189a, emissiveIntensity: 0.32, roughness: 0.2, metalness: 0.15 });
      const lidM = paintedMat(TX ? TX.hullMetal : null, 0x3b125c, { emissive: 0x701694, emissiveIntensity: 0.35, roughness: 0.35 });
      mats.push(eyeBallM, lidM);

      const eyeball = add(EG.coreLarge, eyeBallM); eyeball.scale.setScalar(0.75 * s); eyeball.rotation.y = -Math.PI / 2;
      for (const sx of [-1, 1]) {
        const tendril = add(G ? G.curvedHorn : EG.spike, lidM, sx * 0.32 * s, 0, -0.1 * s);
        tendril.scale.set(0.58 * s, 0.58 * s, 0.58 * s);
        tendril.rotation.z = sx * -1.25;
      }
      inner.add(glow(col, 1.65 * s, 0.44));
    }
    return mainMat;
  }

  if (type === 'shooter') {
    const glowM = basicGlow(lighten(col, 0.35), 0.92); mats.push(glowM);
    if (styleIdx === 0) {
      // Hakurei: Yêu Quái Đèn Lồng Chochin-obake (Thân bầu có gân & con mắt vẽ tay!)
      const lanM = paintedMat(TX ? TX.demonLanternTex : null, 0xffe4b8, { emissive: 0xb83814, emissiveIntensity: 0.42, roughness: 0.55 });
      const capM = paintedMat(TX ? TX.goldFiligree : null, 0x3d1c22, { roughness: 0.45, metalness: 0.45 });
      mats.push(lanM, capM);
      const lan = add(G ? G.lanternBody : EG.hex, lanM); lan.scale.setScalar(1.05); lan.rotation.y = -Math.PI / 2;
      add(EG.disc, capM, 0, 0.62, 0).scale.set(0.14, 0.45, 0.14);
      add(EG.disc, capM, 0, -0.62, 0).scale.set(0.14, 0.45, 0.14);
      P.ring = add(EG.ring, glowM, 0, 0.08, 0); P.ring.rotation.x = Math.PI / 2; P.ring.scale.setScalar(0.95);
    } else if (styleIdx === 1) {
      // Scarlet: Pháp Sư Phi Đao Bạc (4 lưỡi dao bạc uốn cong Extrude sắc bén quay quanh lõi huyết ngọc!)
      const rubyM = paintedMat(TX ? TX.goldFiligree : null, 0xd61a40, { emissive: 0x8a0d28, emissiveIntensity: 0.55, roughness: 0.18, metalness: 0.65 });
      const bladeM = paintedMat(TX ? TX.hullMetal : null, 0xeef6ff, { emissive: 0x6ea8ff, emissiveIntensity: 0.35, roughness: 0.16, metalness: 0.92 });
      mats.push(rubyM, bladeM);
      add(G ? G.sculptedTorso : EG.crystal, rubyM).scale.set(0.55, 0.65, 0.55);
      P.sp = new THREE.Group(); inner.add(P.sp);
      for (let k = 0; k < 4; k++) {
        const a = (k / 4) * TAU;
        const kn = add(G ? G.silverKnife : EG.shipNose, bladeM, Math.cos(a) * 0.95, 0, Math.sin(a) * 0.95, P.sp);
        kn.rotation.x = Math.PI / 2; kn.rotation.z = -a + Math.PI / 2; kn.scale.setScalar(0.85);
      }
      P.ring = add(EG.ring, stdMat(0xff3055, 0.55), 0, 0, 0); P.ring.rotation.x = Math.PI / 2; P.ring.scale.setScalar(0.85);
    } else if (styleIdx === 2) {
      // Hồ Sương Tuyết: Hoa Tuyết Pha Lê với 6 cánh tiên trong suốt xòe tròn
      const wM = wingMat(TX ? TX.iceWingTex : null, 0xd8f8ff, { transparent: true, opacity: 0.88, emissive: 0x3298d8, emissiveIntensity: 0.45 });
      mats.push(wM);
      add(EG.core, basicGlow(0xe8fbff)).scale.setScalar(0.95);
      P.sp = new THREE.Group(); inner.add(P.sp);
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * TAU;
        const pet = add(G ? G.wingCardR : EG.spike, wM, 0, 0, 0, P.sp);
        pet.rotation.x = -Math.PI / 2; pet.rotation.z = a; pet.scale.set(0.75, 0.55, 1);
      }
      P.ring = add(EG.ring, glowM); P.ring.rotation.x = Math.PI / 2; P.ring.scale.setScalar(0.72);
    } else if (styleIdx === 3) {
      // Rừng Trúc: Hồ Ly Tinh Lửa (Kitsunebi) có 5 đuôi lông mềm uốn lượn
      const furM = paintedMat(TX ? TX.furSoftTex : null, 0xffe8a0, { emissive: 0xc97a18, emissiveIntensity: 0.42, roughness: 0.55 });
      mats.push(furM);
      add(G ? G.organicBody : EG.core, furM).scale.set(0.85, 0.85, 0.85);
      P.sp = new THREE.Group(); inner.add(P.sp);
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * TAU;
        const tail = add(G ? G.foxTail : EG.flame, furM, Math.cos(a) * 0.45, 0.08, Math.sin(a) * 0.45, P.sp);
        tail.rotation.y = -a + Math.PI / 2; tail.scale.setScalar(0.88);
      }
      P.ring = add(EG.ring, glowM); P.ring.rotation.x = Math.PI / 2; P.ring.scale.setScalar(0.82);
    } else {
      // Kết Giới: Quả Cầu Thiên Văn Mắt Hư Không xoay trong 2 vòng đồng cổ
      const eyeM = paintedMat(TX ? TX.voidEyeTex : null, 0xffffff, { emissive: 0x6b28b8, emissiveIntensity: 0.35, roughness: 0.25 });
      const brassM = paintedMat(TX ? TX.goldFiligree : null, 0xffd070, { emissive: 0x704210, emissiveIntensity: 0.3, metalness: 0.85, roughness: 0.24 });
      mats.push(eyeM, brassM);
      add(EG.coreLarge, eyeM).scale.setScalar(0.85);
      P.ring = add(EG.ring, brassM); P.ring.rotation.x = Math.PI / 2.4; P.ring.scale.setScalar(0.98);
      P.sp = add(EG.ring, stdMat(0xff4fa8, 0.6)); P.sp.rotation.z = Math.PI / 3; P.sp.scale.setScalar(0.8);
    }
    inner.add(glow(col, 2.0, 0.42));
    return mainMat;
  }

  if (type === 'splitter') {
    const glowM = basicGlow(lighten(col, 0.38), 0.9); mats.push(glowM);
    const orbTex = styleIdx === 0 ? (TX && TX.yinyangTex) : styleIdx === 4 ? (TX && TX.voidEyeTex) : (TX && TX.goldFiligree);
    const orbM = paintedMat(orbTex || null, styleIdx === 0 ? 0xffffff : col, { emissive: col, emissiveIntensity: 0.32, roughness: 0.28, metalness: styleIdx === 1 ? 0.65 : 0.25 });
    mats.push(orbM);
    P.blobs = [];
    for (let k = 0; k < 3; k++) {
      const a = (k / 3) * TAU;
      const b = add(EG.coreLarge, orbM, Math.cos(a) * 0.56, 0, Math.sin(a) * 0.56);
      b.scale.setScalar(k === 0 ? 0.68 : 0.55);
      b.rotation.y = a;
      P.blobs.push(b);
    }
    add(EG.core, glowM, 0, 0.12, 0).scale.setScalar(0.75);
    P.sp = new THREE.Group(); inner.add(P.sp);
    const lk = add(EG.ring, glowM, 0, 0, 0, P.sp); lk.rotation.x = Math.PI / 2; lk.scale.setScalar(0.84);
    inner.add(glow(col, 2.2, 0.42));
    return mainMat;
  }

  if (type === 'tank') {
    const stoneCol = styleIdx === 0 ? 0xa86068 : styleIdx === 1 ? 0x5c3040 : styleIdx === 2 ? 0x6eaed4 : styleIdx === 3 ? 0x5c8568 : 0x5c428a;
    const stoneM = paintedMat(TX ? (styleIdx === 4 ? TX.hullMetal : TX.golemStone) : null, stoneCol, {
      bumpMap: TX ? TX.hullBump : null, bumpScale: 0.08, emissive: col, emissiveIntensity: 0.16, roughness: 0.72, metalness: styleIdx === 4 ? 0.72 : 0.25
    });
    const trimM = paintedMat(TX ? TX.goldFiligree : null, col, { emissive: col, emissiveIntensity: 0.32, roughness: 0.32, metalness: 0.72 });
    const glowM = basicGlow(lighten(col, 0.35), 0.92);
    mats.push(stoneM, trimM, glowM);

    // Thân vệ thần điêu khắc hữu cơ + 2 bờ vai giáp cong mượt (KHÔNG còn khối hộp!)
    const body = add(G ? (styleIdx === 2 ? G.moltenRock : G.sculptedTorso) : EG.tankBody, stoneM);
    body.scale.set(styleIdx === 2 ? 0.85 : 0.98, styleIdx === 2 ? 0.92 : 1.05, styleIdx === 2 ? 0.85 : 0.95);
    for (const sx of [-1, 1]) {
      const sh = add(G ? G.pauldron : EG.armorPlate, trimM, sx * 0.82, 0.45, 0);
      sh.scale.set(0.95, 0.85, 0.95); sh.rotation.z = sx * -0.42;
    }
    // Mặt nạ chiến binh + khe mắt phát sáng
    const helm = add(G ? G.pauldron : EG.armorPlate, trimM, 0, 0.85, 0.12); helm.scale.set(0.75, 0.82, 0.78);
    add(EG.visor, glowM, 0, 0.78, 0.62).scale.set(0.78, 0.85, 0.9);

    if (styleIdx === 0) {
      // Hakurei: 2 Trống Taiko Thần Sấm & sừng Oni trên vai
      for (const sx of [-0.88, 0.88]) {
        const drum = add(EG.disc, trimM, sx, 0.95, -0.25); drum.rotation.x = Math.PI / 2; drum.scale.set(0.14, 0.7, 0.14);
      }
    } else if (styleIdx === 1) {
      // Scarlet: Đôi cánh dơi Gargoyle vẽ tay rộng lớn vỗ sau lưng
      const wM = wingMat(TX ? TX.batWingTex : null, 0xffc8d8, { emissive: 0x6b081e, emissiveIntensity: 0.32 });
      mats.push(wM);
      P.wings = [];
      for (const sx of [-1, 1]) {
        const w = add(G ? (sx > 0 ? G.wingCardR : G.wingCardL) : EG.bossWing, wM, sx * 0.48, 0.42, -0.32);
        w.scale.set(1.45, 1.3, 1); w.rotation.x = -0.2;
        P.wings.push(w);
      }
    } else if (styleIdx === 2) {
      // Hồ Sương Tuyết: 2 tinh thể băng uốn cong mọc từ vai
      for (const sx of [-1, 1]) {
        const hn = add(G ? G.curvedHorn : EG.crystal, glowM, sx * 0.62, 0.72, -0.1);
        hn.scale.set(0.85, 0.85, 0.85); hn.rotation.y = sx < 0 ? Math.PI : 0;
      }
    } else if (styleIdx === 3) {
      // Rừng Trúc: 2 Đèn lồng hộ mệnh vàng treo hai bên vai
      for (const sx of [-0.95, 0.95]) {
        const ln = add(G ? G.lanternBody : EG.core, glowM, sx, 0.72, 0.1); ln.scale.setScalar(0.52);
      }
    } else {
      // Kết Giới: Vòng hào quang chiêm tinh vàng xoay sau lưng
      P.ring = add(EG.ring, trimM, 0, 0.45, -0.68); P.ring.scale.setScalar(1.22);
    }
    inner.add(glow(col, 2.6, 0.42));
    return mainMat;
  }

  /* ---------- 5 QUÁI THƯỜNG MỚI — ĐIÊU KHẮC HỮU CƠ & VẼ TAY THEO TỪNG ĐỊA HÌNH (25 MẪU) ---------- */
  if (type === 'lancer') {
    // KỴ SĨ XUNG KÍCH: Sinh vật có cánh/lông + mũi thương điêu khắc hướng +Z + vòng tụ lực
    const tipM = basicGlow(lighten(col, 0.48), 1.0);
    mats.push(tipM);
    if (styleIdx === 0) {
      // Hakurei: Tengu Thương Thủ — giáp đỏ vàng + cánh lông vũ vẽ tay + giáo bạc dài
      const robeM = paintedMat(TX ? TX.goldFiligree : null, 0xd82844, { emissive: 0x6b0c1e, emissiveIntensity: 0.32, roughness: 0.4 });
      const wM = wingMat(TX ? TX.featherWingTex : null, 0xffe8ec, { emissive: 0x5c1222, emissiveIntensity: 0.28 });
      const spearM = paintedMat(TX ? TX.hullMetal : null, 0xfff0d8, { emissive: 0xffaa44, emissiveIntensity: 0.4, metalness: 0.85, roughness: 0.18 });
      mats.push(robeM, wM, spearM);
      add(G ? G.organicBody : EG.beeBody, robeM).scale.set(0.92, 0.82, 1.32);
      add(G ? G.pauldron : EG.armorPlate, spearM, 0, 0.24, 0.12).scale.set(0.7, 0.55, 0.82);
      const lance = add(G ? G.silverKnife : EG.shipNose, spearM, 0, 0, 1.15);
      lance.rotation.x = Math.PI / 2; lance.scale.set(1.25, 1.65, 1.25);
      P.wings = [];
      for (const sx of [-1, 1]) {
        const w = add(G ? (sx > 0 ? G.wingCardR : G.wingCardL) : EG.wingMain, wM, sx * 0.22, 0.1, -0.08);
        w.scale.set(1.12, 0.92, 1); w.rotation.x = -0.32; P.wings.push(w);
      }
    } else if (styleIdx === 1) {
      // Scarlet: Huyết Kỵ Sĩ Lưỡi Hái — áo choàng Gothic + cánh dơi vẽ tay + thương huyết ngọc
      const cloakM = paintedMat(TX ? TX.ghostCloth : null, 0x3b0818, { emissive: 0x700c24, emissiveIntensity: 0.35, roughness: 0.55 });
      const wM = wingMat(TX ? TX.batWingTex : null, 0xffcad8, { emissive: 0x780c22, emissiveIntensity: 0.34 });
      const bladeM = paintedMat(TX ? TX.hullMetal : null, 0xff3b5c, { emissive: 0xb81030, emissiveIntensity: 0.55, metalness: 0.82, roughness: 0.16 });
      mats.push(cloakM, wM, bladeM);
      const cl = add(G ? G.wraithCloak : EG.beeBody, cloakM, 0, -0.08, -0.15); cl.rotation.x = Math.PI / 2.2; cl.scale.set(0.55, 0.72, 0.55);
      const lance = add(G ? G.silverKnife : EG.shipNose, bladeM, 0, 0, 1.2);
      lance.rotation.x = Math.PI / 2; lance.scale.set(1.3, 1.75, 1.3);
      P.wings = [];
      for (const sx of [-1, 1]) {
        const w = add(G ? (sx > 0 ? G.wingCardR : G.wingCardL) : EG.wingMain, wM, sx * 0.24, 0.08, -0.1);
        w.scale.set(1.18, 0.95, 1); w.rotation.x = -0.24; P.wings.push(w);
      }
    } else if (styleIdx === 2) {
      // Hồ Sương Tuyết: Kỵ Sĩ Băng Tiễn — thân pha lê thuôn + 2 sừng băng + mũi băng tiễn + cánh băng
      const iceM = paintedMat(TX ? TX.iceWingTex : null, 0x72e2ff, { emissive: 0x1668a8, emissiveIntensity: 0.42, roughness: 0.2, metalness: 0.25 });
      const wM = wingMat(TX ? TX.iceWingTex : null, 0xdcf8ff, { transparent: true, opacity: 0.88, emissive: 0x32a8e8, emissiveIntensity: 0.44 });
      mats.push(iceM, wM);
      add(G ? G.sleekHull : EG.beeBody, iceM).scale.set(0.48, 0.42, 0.72);
      const lance = add(G ? G.silverKnife : EG.shipNose, tipM, 0, 0, 1.22);
      lance.rotation.x = Math.PI / 2; lance.scale.set(1.15, 1.65, 1.15);
      P.wings = [];
      for (const sx of [-1, 1]) {
        const w = add(G ? (sx > 0 ? G.wingCardR : G.wingCardL) : EG.wingP, wM, sx * 0.2, 0.14, -0.15);
        w.scale.set(1.08, 0.9, 1); w.rotation.x = -0.22; P.wings.push(w);
      }
    } else if (styleIdx === 3) {
      // Rừng Trúc: Thỏ Kiếm Sĩ Nguyệt Trúc — lông trắng mượt + tai thỏ cụp lao gió + thương ngọc bích
      const furM = paintedMat(TX ? TX.furSoftTex : null, 0xf2fff8, { emissive: 0x185c3e, emissiveIntensity: 0.24, roughness: 0.7 });
      const jadeM = paintedMat(TX ? TX.goldFiligree : null, 0x35e096, { emissive: 0x127848, emissiveIntensity: 0.42, roughness: 0.28, metalness: 0.45 });
      mats.push(furM, jadeM);
      add(G ? G.organicBody : EG.beeBody, furM).scale.set(0.95, 0.85, 1.3);
      add(G ? G.pauldron : EG.armorPlate, jadeM, 0, 0.16, 0.18).scale.set(0.7, 0.52, 0.72);
      const lance = add(G ? G.silverKnife : EG.shipNose, jadeM, 0, 0, 1.18);
      lance.rotation.x = Math.PI / 2; lance.scale.set(1.2, 1.7, 1.2);
      P.wings = [];
      for (const sx of [-1, 1]) {
        const ear = add(G ? G.rabbitEar : EG.spike, furM, sx * 0.2, 0.22, 0.1);
        ear.scale.set(1.05, 1.1, 0.9); ear.rotation.x = -0.68; ear.rotation.z = sx * -0.25; P.wings.push(ear);
      }
    } else {
      // Kết Giới: Thương Thủ Ma Nhãn — thân vảy rồng tím + con mắt hư không + 2 sừng cong + thương năng lượng
      const scaleM = paintedMat(TX ? TX.dragonScales : null, 0x7a2cd6, { bumpMap: TX ? TX.scaleBump : null, bumpScale: 0.06, emissive: 0x521296, emissiveIntensity: 0.36, roughness: 0.3 });
      const eyeM = paintedMat(TX ? TX.voidEyeTex : null, 0xffffff, { emissive: 0x8a2be2, emissiveIntensity: 0.35, roughness: 0.2 });
      mats.push(scaleM, eyeM);
      add(G ? G.dragonHead : EG.beeBody, scaleM).scale.set(0.58, 0.52, 0.75);
      add(EG.coreLarge, eyeM, 0, 0.22, 0.18).scale.setScalar(0.38);
      const lance = add(G ? G.silverKnife : EG.shipNose, tipM, 0, 0, 1.22);
      lance.rotation.x = Math.PI / 2; lance.scale.set(1.25, 1.65, 1.25);
      for (const sx of [-1, 1]) {
        const hn = add(G ? G.curvedHorn : EG.spike, scaleM, sx * 0.28, 0.1, -0.15);
        hn.scale.set(0.62, 0.62, 0.62); hn.rotation.y = sx < 0 ? Math.PI : 0;
      }
    }
    P.chargeRing = add(EG.ring, tipM, 0, 0, 0.92); P.chargeRing.scale.setScalar(0.58);
    inner.add(glow(col, 2.2, 0.48));
    return mainMat;
  }

  if (type === 'sniper') {
    // XẠ THỦ QUANG TUYẾN: Pháp sư / sinh vật tầm xa kèm vòng ngắm quang học vẽ tay phía trước (+Z)
    const lensM = basicGlow(lighten(col, 0.48), 1.0);
    mats.push(lensM);
    if (styleIdx === 0) {
      // Hakurei: Pháp Sư Cung Bùa — áo choàng đỏ trắng + 2 cánh cung uốn cong + ngọc Âm Dương xoay ngắm
      const robeM = paintedMat(TX ? TX.goldFiligree : null, 0xe0324c, { emissive: 0x6b1020, emissiveIntensity: 0.3, roughness: 0.45 });
      const yyM = paintedMat(TX ? TX.yinyangTex : null, 0xffffff, { emissive: 0xffaa40, emissiveIntensity: 0.35, roughness: 0.25 });
      mats.push(robeM, yyM);
      add(G ? G.wraithCloak : EG.crystal, robeM, 0, -0.1, -0.15).scale.set(0.55, 0.65, 0.55);
      for (const sx of [-1, 1]) {
        const bow = add(G ? G.curvedHorn : EG.spike, robeM, sx * 0.25, 0.05, 0.35);
        bow.scale.set(0.75, 0.8, 0.75); bow.rotation.z = sx * -1.25; bow.rotation.x = 0.35;
      }
      P.sp = add(EG.coreLarge, yyM, 0, 0.1, 0.85); P.sp.scale.setScalar(0.36);
    } else if (styleIdx === 1) {
      // Scarlet: Ma Đạo Sư Đồng Hồ — áo choàng Gothic + bánh răng đồng hồ răng cưa xoay làm kính ngắm + 2 phi đao kẹp tia
      const cloakM = paintedMat(TX ? TX.ghostCloth : null, 0x2c0a18, { emissive: 0x5c0c20, emissiveIntensity: 0.3, roughness: 0.55 });
      const gearM = paintedMat(TX ? TX.clockworkDial : null, 0xffd270, { emissive: 0x8f5a10, emissiveIntensity: 0.35, metalness: 0.82, roughness: 0.24 });
      const knM = paintedMat(TX ? TX.hullMetal : null, 0xeef6ff, { emissive: 0x70b0ff, emissiveIntensity: 0.35, metalness: 0.9, roughness: 0.15 });
      mats.push(cloakM, gearM, knM);
      add(G ? G.wraithCloak : EG.crystal, cloakM, 0, -0.08, -0.12).scale.set(0.55, 0.68, 0.55);
      P.sp = add(G ? G.clockGear : EG.disc, gearM, 0, 0.05, 0.78);
      P.sp.rotation.x = Math.PI / 2; P.sp.scale.setScalar(0.58);
      for (const sx of [-0.24, 0.24]) {
        const kn = add(G ? G.silverKnife : EG.shipNose, knM, sx, 0, 0.98);
        kn.rotation.x = Math.PI / 2; kn.scale.setScalar(0.85);
      }
    } else if (styleIdx === 2) {
      // Hồ Sương Tuyết: Tinh Linh Lăng Kính Băng — thân váy pha lê + cánh băng + lăng kính dài hội tụ tia
      const iceM = paintedMat(TX ? TX.iceWingTex : null, 0x78e6ff, { emissive: 0x1e7ab8, emissiveIntensity: 0.44, roughness: 0.18, metalness: 0.25 });
      const wM = wingMat(TX ? TX.iceWingTex : null, 0xe2faff, { transparent: true, opacity: 0.88, emissive: 0x38b2f0, emissiveIntensity: 0.46 });
      mats.push(iceM, wM);
      add(G ? G.sculptedTorso : EG.crystal, iceM).scale.set(0.46, 0.62, 0.46);
      const prism = add(G ? G.lotusPetal : EG.crystal, lensM, 0, 0.05, 0.95);
      prism.rotation.x = Math.PI / 2; prism.scale.set(0.75, 1.1, 0.75);
      P.wings = [];
      for (const sx of [-1, 1]) {
        const w = add(G ? (sx > 0 ? G.wingCardR : G.wingCardL) : EG.wingP, wM, sx * 0.18, 0.18, -0.1);
        w.scale.set(1.02, 0.9, 1); w.rotation.x = -0.22; P.wings.push(w);
      }
    } else if (styleIdx === 3) {
      // Rừng Trúc: Hồ Ly Nguyệt Xạ — thân lông bạc-ngọc + 3 đuôi hồ ly uốn lượn + vành trăng ngắm bắn
      const furM = paintedMat(TX ? TX.furSoftTex : null, 0xfff5d6, { emissive: 0x8f6e18, emissiveIntensity: 0.32, roughness: 0.62 });
      const goldM = paintedMat(TX ? TX.goldFiligree : null, 0xffe070, { emissive: 0x996b14, emissiveIntensity: 0.42, metalness: 0.65, roughness: 0.28 });
      mats.push(furM, goldM);
      add(G ? G.organicBody : EG.core, furM).scale.set(0.82, 0.78, 1.05);
      P.sp = new THREE.Group(); inner.add(P.sp);
      for (let k = -1; k <= 1; k++) {
        const tail = add(G ? G.foxTail : EG.flame, furM, k * 0.32, 0.12, -0.58, P.sp);
        tail.rotation.y = k * 0.38; tail.scale.setScalar(0.88);
      }
      add(EG.ring, goldM, 0, 0.05, 0.88).scale.setScalar(0.52);
    } else {
      // Kết Giới: Con Mắt Thiên Văn Xạ Kích — nhãn cầu Hư Không + 2 vòng đồng chiêm tinh + lăng kính ngắm
      const eyeM = paintedMat(TX ? TX.voidEyeTex : null, 0xffffff, { emissive: 0x6b28c8, emissiveIntensity: 0.38, roughness: 0.22 });
      const brassM = paintedMat(TX ? TX.goldFiligree : null, 0xffd278, { emissive: 0x704210, emissiveIntensity: 0.32, metalness: 0.85, roughness: 0.22 });
      mats.push(eyeM, brassM);
      const eb = add(EG.coreLarge, eyeM); eb.scale.setScalar(0.68); eb.rotation.y = -Math.PI / 2;
      P.sp = add(EG.ring, brassM, 0, 0, 0.65); P.sp.scale.setScalar(0.76);
      const lens = add(G ? G.silverKnife : EG.shipNose, lensM, 0, 0, 1.08);
      lens.rotation.x = Math.PI / 2; lens.scale.set(0.7, 1.15, 0.7);
    }
    P.ring = add(EG.ring, lensM, 0, 0.04, 0.78); P.ring.scale.setScalar(0.68);
    inner.add(glow(col, 2.3, 0.48));
    return mainMat;
  }

  if (type === 'bomber') {
    // CẢM TỬ HƯ KHÔNG: Quả cầu/đèn lồng/tinh thể rực cháy phập phồng theo nhịp tim — sẵn sàng nổ tung!
    const warnM = basicGlow(0xffe066, 0.98);
    mats.push(warnM);
    if (styleIdx === 0) {
      // Hakurei: Hỏa Đèn Chochin Cảm Tử — đèn lồng yêu quái rực lửa + 4 lá bùa cháy quay quanh
      const lanM = paintedMat(TX ? TX.demonLanternTex : null, 0xffc880, { emissive: 0xe64514, emissiveIntensity: 0.62, roughness: 0.48 });
      const petM = paintedMat(TX ? TX.goldFiligree : null, 0xff5a2b, { emissive: 0xb82010, emissiveIntensity: 0.5, roughness: 0.35 });
      mats.push(lanM, petM);
      P.bombCore = add(G ? G.lanternBody : EG.coreLarge, lanM); P.bombCore.scale.setScalar(0.95); P.bombCore.rotation.y = -Math.PI / 2; P.bombCore.userData = { baseS: 0.95 };
      P.sp = new THREE.Group(); inner.add(P.sp);
      for (let k = 0; k < 4; k++) {
        const a = (k / 4) * TAU;
        const p = add(G ? G.lotusPetal : EG.spike, petM, Math.cos(a) * 0.72, 0, Math.sin(a) * 0.72, P.sp);
        p.rotation.y = -a; p.scale.setScalar(0.55);
      }
    } else if (styleIdx === 1) {
      // Scarlet: Huyết Bộc Dơi Điên — lõi nham thạch huyết quang + đôi cánh dơi vỗ cuồng loạn
      const magM = paintedMat(TX ? TX.moltenMagma : null, 0xff3b52, { bumpMap: TX ? TX.moltenBump : null, bumpScale: 0.08, emissive: 0xcc1430, emissiveIntensity: 0.72, roughness: 0.35 });
      const wM = wingMat(TX ? TX.batWingTex : null, 0xffb8c8, { emissive: 0x8f0c24, emissiveIntensity: 0.42 });
      mats.push(magM, wM);
      P.bombCore = add(G ? G.moltenRock : EG.coreLarge, magM); P.bombCore.scale.setScalar(0.52);
      P.wings = [];
      for (const sx of [-1, 1]) {
        const w = add(G ? (sx > 0 ? G.wingCardR : G.wingCardL) : EG.wingMain, wM, sx * 0.25, 0.06, 0);
        w.scale.set(0.92, 0.8, 1); P.wings.push(w);
      }
    } else if (styleIdx === 2) {
      // Hồ Sương Tuyết: Tinh Cầu Băng Bạo Liệt — lõi băng nứt sáng rực + 6 cánh băng nhọn xoay tít
      const coreM = paintedMat(TX ? TX.iceWingTex : null, 0xa8f4ff, { emissive: 0x38b8ff, emissiveIntensity: 0.7, roughness: 0.16 });
      const petM = wingMat(TX ? TX.iceWingTex : null, 0xdcfaff, { transparent: true, opacity: 0.88, emissive: 0x2890e0, emissiveIntensity: 0.5 });
      mats.push(coreM, petM);
      P.bombCore = add(G ? G.moltenRock : EG.coreLarge, coreM); P.bombCore.scale.setScalar(0.48);
      P.sp = new THREE.Group(); inner.add(P.sp);
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * TAU;
        const p = add(G ? G.lotusPetal : EG.spike, petM, Math.cos(a) * 0.48, 0, Math.sin(a) * 0.48, P.sp);
        p.rotation.z = -Math.PI / 2; p.rotation.y = -a; p.scale.setScalar(0.58);
      }
    } else if (styleIdx === 3) {
      // Rừng Trúc: Cầu Lửa Ma Trơi (Kitsunebi Bomb) — khối lửa vàng cam + 4 đuôi lửa quấn quanh
      const fireM = paintedMat(TX ? TX.moltenMagma : null, 0xffae2b, { emissive: 0xe66510, emissiveIntensity: 0.72, roughness: 0.35 });
      const tailM = paintedMat(TX ? TX.furSoftTex : null, 0xffe480, { emissive: 0xd97a12, emissiveIntensity: 0.55, roughness: 0.45 });
      mats.push(fireM, tailM);
      P.bombCore = add(G ? G.moltenRock : EG.coreLarge, fireM); P.bombCore.scale.setScalar(0.5);
      P.sp = new THREE.Group(); inner.add(P.sp);
      for (let k = 0; k < 4; k++) {
        const a = (k / 4) * TAU;
        const t = add(G ? G.foxTail : EG.flame, tailM, Math.cos(a) * 0.38, 0.05, Math.sin(a) * 0.38, P.sp);
        t.rotation.y = -a + Math.PI / 2; t.scale.setScalar(0.75);
      }
    } else {
      // Kết Giới: Hạt Nhân Hư Không Bất Ổn — đá vũ trụ rạn nứt sáng + bánh răng hư không xoay ngược
      const coreM = paintedMat(TX ? TX.voidEyeTex : null, 0xff80c8, { emissive: 0xb820a8, emissiveIntensity: 0.65, roughness: 0.25 });
      const gearM = paintedMat(TX ? TX.goldFiligree : null, 0xff62b8, { emissive: 0x991878, emissiveIntensity: 0.45, metalness: 0.75, roughness: 0.25 });
      mats.push(coreM, gearM);
      P.bombCore = add(G ? G.moltenRock : EG.coreLarge, coreM); P.bombCore.scale.setScalar(0.52);
      P.sp = add(G ? G.clockGear : EG.ring, gearM); P.sp.scale.setScalar(0.88);
    }
    P.ring = add(EG.ring, warnM, 0, -0.1, 0); P.ring.rotation.x = Math.PI / 2; P.ring.scale.setScalar(0.92);
    inner.add(glow(col, 2.5, 0.58));
    return mainMat;
  }

  if (type === 'shielder') {
    // VỆ BINH KHIÊN NĂNG LƯỢNG: Thân vệ thần điêu khắc + Vòm Khiên Cong vẽ tay ấn bùa/kết giới che phía trước (+Z)!
    const stoneCol = styleIdx === 0 ? 0xa83848 : styleIdx === 1 ? 0x4a1628 : styleIdx === 2 ? 0x4ea8e0 : styleIdx === 3 ? 0x2e855c : 0x4e2d8a;
    const bodyTex = styleIdx === 1 ? (TX && TX.hullMetal) : styleIdx === 2 ? (TX && TX.iceWingTex) : styleIdx === 4 ? (TX && TX.dragonScales) : (TX && TX.golemStone);
    const bodyM = paintedMat(bodyTex || null, stoneCol, { bumpMap: TX ? TX.hullBump : null, bumpScale: 0.06, emissive: col, emissiveIntensity: 0.2, roughness: 0.52, metalness: styleIdx === 1 ? 0.72 : 0.35 });
    const trimM = paintedMat(TX ? TX.goldFiligree : null, lighten(col, 0.2), { emissive: col, emissiveIntensity: 0.34, roughness: 0.3, metalness: 0.68 });
    const shieldTex = styleIdx === 1 ? (TX && TX.goldFiligree) : styleIdx === 2 ? (TX && TX.iceWingTex) : styleIdx === 4 ? (TX && TX.voidEyeTex) : (TX && TX.ofudaShieldTex);
    const shieldM = new THREE.MeshStandardMaterial({
      map: shieldTex || null, color: lighten(col, 0.35), emissive: col, emissiveIntensity: 0.75,
      transparent: true, opacity: 0.74, side: THREE.DoubleSide, roughness: 0.16, metalness: 0.25
    });
    mats.push(bodyM, trimM, shieldM);

    const body = add(G ? (styleIdx === 2 ? G.moltenRock : G.sculptedTorso) : EG.tankBody, bodyM);
    body.scale.set(0.72, 0.82, 0.72);
    for (const sx of [-1, 1]) {
      const sh = add(G ? G.pauldron : EG.armorPlate, trimM, sx * 0.62, 0.28, -0.05);
      sh.scale.set(0.75, 0.68, 0.75); sh.rotation.z = sx * -0.4;
    }
    if (styleIdx === 1) {
      const wM = wingMat(TX ? TX.batWingTex : null, 0xffc0d0, { emissive: 0x6b081e, emissiveIntensity: 0.3 });
      mats.push(wM); P.wings = [];
      for (const sx of [-1, 1]) {
        const w = add(G ? (sx > 0 ? G.wingCardR : G.wingCardL) : EG.wingMain, wM, sx * 0.32, 0.25, -0.28);
        w.scale.set(0.95, 0.85, 1); P.wings.push(w);
      }
    } else if (styleIdx === 2) {
      for (const sx of [-1, 1]) {
        const hn = add(G ? G.curvedHorn : EG.crystal, trimM, sx * 0.42, 0.52, -0.1);
        hn.scale.set(0.68, 0.68, 0.68); hn.rotation.y = sx < 0 ? Math.PI : 0;
      }
    } else if (styleIdx === 3) {
      for (const sx of [-0.72, 0.72]) {
        add(G ? G.lanternBody : EG.core, trimM, sx, 0.48, 0).scale.setScalar(0.36);
      }
    }
    // Vòm Khiên Cong hữu cơ bọc kín hướng +Z (KHÔNG phải khối hộp!)
    P.frontShield = add(G ? G.curvedShield : EG.armorPlate, shieldM, 0, 0.05, 0.12);
    P.frontShield.rotation.y = Math.PI / 2;
    P.frontShield.scale.set(1.05, 1.02, 1.08);
    inner.add(glow(col, 2.6, 0.48));
    return mainMat;
  }

  if (type === 'healer') {
    // TU SĨ HỒI PHỤC: Hình hài Tinh Linh Vu Nữ / Dược Sư hữu cơ có đầu phát sáng, vai áo choàng,
    // chữ thập hồi máu trước ngực, vòng hào quang đứng sau lưng & đóa hoa sen nở rộ theo từng địa hình!
    const cloakCol = styleIdx === 0 ? 0xfff0f4 : styleIdx === 1 ? 0x6b1436 : styleIdx === 2 ? 0x9cf0ff : styleIdx === 3 ? 0xe8fff5 : 0x562ca8;
    const mantleCol = styleIdx === 0 ? 0xe02848 : styleIdx === 1 ? 0xc92248 : styleIdx === 2 ? 0x45c8ff : styleIdx === 3 ? 0x26b87a : 0x9a5cff;
    const cloakTex = styleIdx === 1 || styleIdx === 4 ? (TX && TX.ghostCloth) : (TX && TX.furSoftTex);
    const cloakM = paintedMat(cloakTex || null, cloakCol, { emissive: mantleCol, emissiveIntensity: 0.24, roughness: 0.48 });
    const mantleM = paintedMat(TX ? TX.goldFiligree : null, mantleCol, { emissive: mantleCol, emissiveIntensity: 0.34, roughness: 0.35, metalness: 0.35 });
    const headM = new THREE.MeshStandardMaterial({ color: 0xf4fff9, emissive: 0x72ffd0, emissiveIntensity: 0.62, roughness: 0.18, metalness: 0.1 });
    const lotusM = paintedMat(TX ? TX.medicLotusTex : null, 0x9effcf, { emissive: 0x20d678, emissiveIntensity: 0.68, roughness: 0.2, side: THREE.DoubleSide });
    const haloM = basicGlow(0x7affbe, 0.98);
    const crossM = basicGlow(0xffffff, 1.0);
    mats.push(cloakM, mantleM, headM, lotusM, haloM, crossM);

    // 1. Thân áo choàng thuôn mềm + áo khoác vai (Mantle)
    const cloak = add(G ? G.wraithCloak : EG.crystal, cloakM, 0, -0.14, 0);
    cloak.scale.set(0.56, 0.66, 0.56);
    const mantle = add(G ? G.pauldron : EG.armorPlate, mantleM, 0, 0.24, 0);
    mantle.scale.set(0.76, 0.52, 0.72);

    // 2. Đầu tinh linh phát sáng thanh thoát + vương miện lá sen
    const head = add(EG.coreLarge, headM, 0, 0.62, 0.04);
    head.scale.setScalar(0.36);

    // 3. Biểu tượng chữ thập Hồi Máu (+) phát sáng nổi bật trước ngực để nhận diện ngay trong trận!
    const crossG = new THREE.Group(); crossG.position.set(0, 0.16, 0.52); inner.add(crossG);
    const cH = add(EG.armorPlate, haloM, 0, 0, 0, crossG); cH.scale.set(0.56, 0.16, 0.14);
    const cV = add(EG.armorPlate, haloM, 0, 0, 0, crossG); cV.scale.set(0.16, 0.56, 0.14);
    const cC = add(EG.core, crossM, 0, 0, 0.06, crossG); cC.scale.setScalar(0.24);

    // 4. Đóa Hoa Sen 6 cánh nở hướng lên ôm quanh chân áo + Vòng Hào Quang xoay
    P.sp = new THREE.Group(); P.sp.position.y = -0.34; inner.add(P.sp);
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * TAU;
      const piv = new THREE.Group(); piv.rotation.y = a; P.sp.add(piv);
      const pet = add(G ? G.lotusPetal : EG.spike, lotusM, 0, 0, 0.42, piv);
      pet.rotation.x = 0.68; pet.scale.set(0.68, 0.65, 0.68);
    }

    // 5. Phụ kiện đặc trưng riêng của từng địa hình
    if (styleIdx === 0) {
      // Hakurei: Quả cầu Âm Dương + vầng hào quang bùa đỏ-vàng sau lưng
      const yyM = paintedMat(TX ? TX.yinyangTex : null, 0xffffff, { emissive: 0xff94b2, emissiveIntensity: 0.35, roughness: 0.22 });
      mats.push(yyM);
      add(EG.coreLarge, yyM, 0, 1.08, 0).scale.setScalar(0.28);
      const backH = add(EG.ring, mantleM, 0, 0.58, -0.32); backH.scale.setScalar(0.76);
    } else if (styleIdx === 1) {
      // Hồng Ma Quán: Bánh răng đồng hồ vàng-ngọc dựng đứng sau lưng + đôi cánh dơi nhỏ
      const gearM = paintedMat(TX ? TX.clockworkDial : null, 0xa8ffd6, { emissive: 0x22b870, emissiveIntensity: 0.45, metalness: 0.78, roughness: 0.22 });
      const wM = wingMat(TX ? TX.batWingTex : null, 0xffc8dc, { emissive: 0x700c28, emissiveIntensity: 0.34 });
      mats.push(gearM, wM);
      const gear = add(G ? G.clockGear : EG.ring, gearM, 0, 0.56, -0.36);
      gear.rotation.x = Math.PI / 2; gear.scale.setScalar(0.74);
      P.wings = [];
      for (const sx of [-1, 1]) {
        const w = add(G ? (sx > 0 ? G.wingCardR : G.wingCardL) : EG.wingMain, wM, sx * 0.24, 0.34, -0.22);
        w.scale.set(0.82, 0.72, 1); P.wings.push(w);
      }
    } else if (styleIdx === 2) {
      // Hồ Sương Tuyết: Đôi cánh tiên pha lê trong suốt + vương miện băng
      const wM = wingMat(TX ? TX.iceWingTex : null, 0xd8fff6, { transparent: true, opacity: 0.9, emissive: 0x35d6c8, emissiveIntensity: 0.48 });
      mats.push(wM); P.wings = [];
      for (const sx of [-1, 1]) {
        const w = add(G ? (sx > 0 ? G.wingCardR : G.wingCardL) : EG.wingP, wM, sx * 0.22, 0.42, -0.18);
        w.scale.set(1.08, 0.95, 1); P.wings.push(w);
      }
      add(EG.ring, haloM, 0, 0.98, 0).rotation.x = Math.PI / 2;
    } else if (styleIdx === 3) {
      // Rừng Trúc: Đôi tai thỏ ngọc vươn từ đầu + 2 đèn lồng dược liệu vàng bay hai bên
      const lanM = paintedMat(TX ? TX.goldFiligree : null, 0xffe488, { emissive: 0xd99218, emissiveIntensity: 0.55, roughness: 0.3 });
      mats.push(lanM);
      for (const sx of [-1, 1]) {
        const ear = add(G ? G.rabbitEar : EG.spike, cloakM, sx * 0.14, 0.78, 0.02);
        ear.scale.set(0.82, 0.85, 0.82); ear.rotation.z = sx * -0.2;
        add(G ? G.lanternBody : EG.core, lanM, sx * 0.72, 0.36, 0.08).scale.setScalar(0.32);
      }
    } else {
      // Kết Giới: Vòng hào quang chiêm tinh dựng đứng sau lưng + viên mắt hư không xanh ngọc
      const eyeM = paintedMat(TX ? TX.voidEyeTex : null, 0xb8ffe2, { emissive: 0x45d6a8, emissiveIntensity: 0.45, roughness: 0.2 });
      mats.push(eyeM);
      add(EG.ring, mantleM, 0, 0.58, -0.34).scale.setScalar(0.84);
      add(EG.coreLarge, eyeM, 0, 1.06, 0).scale.setScalar(0.26);
    }
    P.ring = add(EG.ring, haloM, 0, -0.36, 0); P.ring.rotation.x = Math.PI / 2; P.ring.scale.setScalar(0.95);
    inner.add(glow(col, 2.5, 0.48));
    return mainMat;
  }

  return mainMat;
}

function buildEnemy(type) {
  const t = T[type], col = t.col;
  const m = new THREE.Group(), inner = new THREE.Group(); m.add(inner);
  const mats = [], P = {}, fade = [];
  let mat = stdMat(col); mats.push(mat);
  const add = (geo, material, x = 0, y = 0, z = 0, parent = inner) => {
    const o = new THREE.Mesh(geo, material);
    o.position.set(x, y, z);
    parent.add(o);
    return o;
  };

  if (
    type === 'chaser' || type === 'mini' || type === 'shooter' || type === 'splitter' || type === 'tank' ||
    type === 'lancer' || type === 'sniper' || type === 'bomber' || type === 'shielder' || type === 'healer'
  ) {
    const stIdx = typeof currentThemeIdx !== 'undefined' ? currentThemeIdx : 4;
    mat = buildBiomeMob(type, stIdx, add, mats, P, inner);
    m.scale.setScalar(0.01);
    scene.add(m);
    return { m, inner, mat, mats, baseEI: mat.emissiveIntensity || 0.55, P, fade };
  }

  switch (type) {
    case 'chaser': case 'mini': {
      // CHIẾN CƠ TIÊM KÍCH CẬN CHIẾN (Dart Raider)
      const s = type === 'mini' ? 0.55 : 1, c = type === 'mini' ? 0x2fe0b5 : col;
      const hullM = stdMat(0x1a1622, 0.12, 0.85, 0.25); mats.push(hullM);
      const armorM = stdMat(c, 0.65, 0.75, 0.2); mats.push(armorM);
      const cockM = basicGlow(0x7af7ff); mats.push(cockM);
      const flameM = basicGlow(lighten(c, 0.55), 0.95); mats.push(flameM);

      // Thân máy bay chính (Fuselage)
      const b = add(EG.shipHull, hullM); b.scale.set(0.7 * s, 0.45 * s, 1.2 * s);
      b.add(edgeLines(EG.shipHull, lighten(c, 0.5), 0.85));

      // Mũi tiêm kích sắc nhọn hướng về phía trước (+Z)
      const nose = add(EG.shipNose, armorM, 0, 0, 0.9 * s);
      nose.rotation.x = Math.PI / 2; nose.scale.set(0.7 * s, 0.85 * s, 0.7 * s);

      // Buồng lái kính năng lượng
      const cock = add(EG.cockpit, cockM, 0, 0.15 * s, 0.2 * s); cock.scale.setScalar(s);

      // Cánh ngược vát nhọn Forward-Swept Wings 2 bên
      for (const sx of [-1, 1]) {
        const w = add(EG.wingMain, armorM, sx * 0.65 * s, 0, 0.1 * s);
        w.rotation.y = sx * -0.3; w.rotation.z = sx * 0.1;
        w.scale.set(0.8 * s, 1, 0.8 * s);
        w.add(edgeLines(EG.wingMain, lighten(c, 0.7), 0.9));

        // Nòng súng ở đầu cánh
        const gun = add(EG.cannon, hullM, sx * 0.95 * s, -0.02 * s, 0.4 * s);
        gun.rotation.x = Math.PI / 2; gun.scale.set(0.6 * s, 0.65 * s, 0.6 * s);

        // Ống xả phản lực phía sau (-Z)
        const nz = add(EG.nozzle, hullM, sx * 0.28 * s, 0, -0.65 * s);
        nz.rotation.x = -Math.PI / 2; nz.scale.setScalar(s);

        // Luồng lửa phản lực phụt ra phía sau (-Z)
        const fl = add(EG.flame, flameM, sx * 0.28 * s, 0, -0.85 * s);
        fl.rotation.x = -Math.PI / 2; fl.scale.setScalar(s);
        if (!P.flames) P.flames = [];
        P.flames.push(fl);
      }

      // Cánh đuôi đứng
      const tail = add(EG.finVert, armorM, 0, 0.28 * s, -0.45 * s);
      tail.scale.setScalar(s);

      inner.add(glow(c, 2.5 * s, 0.45)); break;
    }
    case 'shooter': {
      // TUẦN DƯƠNG PHÁO KÍCH (Corsair Artillery Gunboat)
      const hullM = stdMat(0x181228, 0.15, 0.85, 0.25); mats.push(hullM);
      const armorM = stdMat(col, 0.7, 0.7, 0.2); mats.push(armorM);
      const glowM = basicGlow(lighten(col, 0.5), 0.95); mats.push(glowM);

      // Thân tàu góc cạnh dạng tam giác Delta
      const b = add(EG.shipHull, hullM); b.scale.set(1.1, 0.5, 1.4);
      b.add(edgeLines(EG.shipHull, lighten(col, 0.6), 0.9));

      // Buồng lái kính năng lượng
      add(EG.cockpit, basicGlow(0xffffff), 0, 0.2, 0.3).scale.set(1.1, 0.8, 1);

      // Vòng năng lượng gia tốc nạp đạn xoay trên lưng
      P.ring = add(EG.ring, glowM, 0, 0.25, -0.1);
      P.ring.rotation.x = Math.PI / 2.3; P.ring.scale.setScalar(0.75);

      // 2 Tháp pháo đại bác vươn dài phía trước (+Z)
      P.sp = new THREE.Group(); inner.add(P.sp);
      for (const sx of [-0.65, 0.65]) {
        const pod = add(EG.armorPlate, armorM, sx, 0, 0.2); pod.scale.set(0.8, 1.2, 0.9);
        const barrel = add(EG.heavyCannon, glowM, sx, 0.05, 0.95);
        barrel.rotation.x = Math.PI / 2; barrel.scale.set(0.85, 1.1, 0.85);

        // Động cơ phản lực phía sau
        const nz = add(EG.nozzle, hullM, sx * 0.7, 0, -0.75);
        nz.rotation.x = -Math.PI / 2;
        const fl = add(EG.flame, glowM, sx * 0.7, 0, -1.05);
        fl.rotation.x = -Math.PI / 2;
        if (!P.flames) P.flames = [];
        P.flames.push(fl);
      }

      // Lõi năng lượng trung tâm
      const core = add(EG.core, basicGlow(0xffffff), 0, 0, 0); core.scale.setScalar(0.65);
      inner.add(glow(col, 3.2, 0.5)); break;
    }
    case 'splitter': {
      // CHIẾN HẠM PHÂN TÁCH (Trident Carrier)
      const hullM = stdMat(0x102528, 0.15, 0.85, 0.22); mats.push(hullM);
      const armorM = stdMat(col, 0.7, 0.7, 0.2); mats.push(armorM);
      const glowM = basicGlow(lighten(col, 0.4), 0.95); mats.push(glowM);

      P.blobs = [];
      // Module trung tâm
      const mid = add(EG.shipHull, hullM, 0, 0, 0.2); mid.scale.set(0.65, 0.5, 1.5);
      mid.add(edgeLines(EG.shipHull, lighten(col, 0.6), 0.9));
      const midNose = add(EG.shipNose, armorM, 0, 0, 1.1);
      midNose.rotation.x = Math.PI / 2; midNose.scale.set(0.6, 0.7, 0.6);
      P.blobs.push(mid);

      // 2 Module hộ tống 2 bên sườn
      for (const sx of [-0.75, 0.75]) {
        const wingPod = add(EG.shipHull, armorM, sx, 0, -0.15);
        wingPod.scale.set(0.55, 0.4, 1.2);
        wingPod.add(edgeLines(EG.shipHull, 0xffffff, 0.75));

        const pNose = add(EG.shipNose, glowM, sx, 0, 0.55);
        pNose.rotation.x = Math.PI / 2; pNose.scale.set(0.45, 0.55, 0.45);

        // Cầu năng lượng liên kết với thân chính
        const pylon = add(EG.finHoriz, glowM, sx * 0.5, 0, 0);
        pylon.scale.set(0.7, 1, 0.7);

        // Động cơ
        const fl = add(EG.flame, glowM, sx, 0, -0.85);
        fl.rotation.x = -Math.PI / 2; fl.scale.setScalar(0.75);
        if (!P.flames) P.flames = [];
        P.flames.push(fl);
        P.blobs.push(wingPod);
      }

      // Động cơ thân chính
      const mainFl = add(EG.flame, glowM, 0, 0, -0.65);
      mainFl.rotation.x = -Math.PI / 2;
      if (!P.flames) P.flames = [];
      P.flames.push(mainFl);

      const core = add(EG.core, basicGlow(0xd8fff6), 0, 0.15, 0.1);
      core.scale.setScalar(0.7);
      inner.add(glow(col, 3.5, 0.55)); break;
    }
    case 'tank': {
      // THIẾT GIÁP HẠM PHÒNG TUYẾN (Titan Dreadnought)
      const hullM = stdMat(0x281a0e, 0.2, 0.9, 0.22); mats.push(hullM);
      const armorM = stdMat(col, 0.65, 0.8, 0.25); mats.push(armorM);
      const glowM = basicGlow(0xffc247, 1.0); mats.push(glowM);
      const flameM = basicGlow(0xff6622, 0.95); mats.push(flameM);

      // Thân thiết giáp bọc thép đa giác nặng (Heavy Armored Hull)
      const b = add(EG.heavyHull, hullM); b.scale.set(0.85, 0.75, 0.85);
      b.add(edgeLines(EG.heavyHull, lighten(col, 0.5), 0.9));

      // Khiên giáp mũi phía trước (+Z)
      const ram = add(EG.armorPlate, armorM, 0, 0, 1.25);
      ram.scale.set(2.4, 1.5, 0.6); ram.add(edgeLines(EG.armorPlate, 0xffe27a, 0.95));

      // Kính buồng lái bọc giáp viền hẹp
      add(EG.cockpit, glowM, 0, 0.32, 0.5).scale.set(1.4, 0.45, 0.7);

      // 2 Tháp pháo đại bác nòng đôi hạng nặng 2 bên sườn
      for (const sx of [-0.85, 0.85]) {
        const pod = add(EG.armorPlate, armorM, sx, 0.1, 0.1); pod.scale.set(0.9, 1.2, 1.2);
        pod.add(edgeLines(EG.armorPlate, lighten(col, 0.4), 0.8));

        // Nòng pháo đôi
        for (const offY of [-0.08, 0.12]) {
          const gun = add(EG.heavyCannon, hullM, sx, offY, 0.95);
          gun.rotation.x = Math.PI / 2; gun.scale.set(0.8, 1.2, 0.8);
          gun.add(edgeLines(EG.heavyCannon, glowM.color, 0.6));
        }

        // 4 Cụm ống xả phản lực đuôi
        for (const offX of [-0.15, 0.15]) {
          const nz = add(EG.nozzle, hullM, sx + offX * 0.5, 0, -1.25);
          nz.rotation.x = -Math.PI / 2;
          const fl = add(EG.flame, flameM, sx + offX * 0.5, 0, -1.55);
          fl.rotation.x = -Math.PI / 2;
          if (!P.flames) P.flames = [];
          P.flames.push(fl);
        }
      }

      inner.add(glow(col, 4.2, 0.5)); break;
    }
    case 'boss': {
      // LÕI HỘ VỆ KHU VỰC (Đợt 5/15/25) — 5 HÌNH DẠNG CỔ VẬT / THẦN LÕI 3D KHÁC BIỆT HOÀN TOÀN THEO TỪNG MAP (TUYỆT ĐỐI KHÔNG CÒN HÌNH CON TÀU!)
      const G = _EA ? _EA.geo : null, TX = _EA ? _EA.tex : null;
      const ART = typeof ARENA_ART !== 'undefined' ? ARENA_ART : null;
      const form = getUltimateForm();
      const st = form.style;
      const colBase = form.auraCol;
      P.ultForm = form;
      P.wings = [];
      P.tails = [];
      P.extraSpin = null;

      const bodyM = paintedMat(st === 3 ? (TX ? TX.dragonScales : null) : (TX ? TX.hullMetal : null), form.bodyCol, {
        bumpMap: TX ? (st === 3 ? TX.scaleBump : TX.hullBump) : null,
        bumpScale: 0.08,
        emissive: form.bodyEm,
        emissiveIntensity: 0.30,
        metalness: st === 2 ? 0.45 : 0.72,
        roughness: st === 2 ? 0.16 : 0.30
      });
      const trimM = paintedMat(TX ? TX.goldFiligree : null, form.trimCol, {
        emissive: form.trimEm,
        emissiveIntensity: 0.32,
        metalness: 0.88,
        roughness: 0.22
      });
      const accentGlow = basicGlow(form.accentCol, 0.95);
      const ringGlow = basicGlow(form.ringCol, 0.82);
      mats.push(bodyM, trimM, accentGlow, ringGlow);

      P.sats = new THREE.Group();
      inner.add(P.sats);

      if (st === 0) {
        // === MAP 0 (ĐỀN HAKUREI): LÕI NGỌC ÂM DƯƠNG TRONG KHUNG CỔNG TORII THIÊNG + ĐÔI CÁNH HẠC + 6 LÁ BÙA OFUDA ===
        const yyM = paintedMat(TX ? TX.yinyangTex : null, 0xffffff, { emissive: 0xff3b68, emissiveIntensity: 0.42, roughness: 0.22 });
        const redLacM = paintedMat(ART ? ART.woodRed : null, 0xd4223a, { emissive: 0x5c0a18, emissiveIntensity: 0.28, roughness: 0.42 });
        const craneWingM = wingMat(TX ? TX.featherWingTex : null, 0xfff2f6, { emissive: 0xff4278, emissiveIntensity: 0.34, roughness: 0.38 });
        const ofudaM = (ART && ART.ofuda) ? new THREE.MeshBasicMaterial({ map: ART.ofuda, side: THREE.DoubleSide, transparent: true }) : accentGlow;
        mats.push(yyM, redLacM, craneWingM);
        if (ofudaM !== accentGlow) mats.push(ofudaM);

        // Ngọc Âm Dương lớn xoay giữa trung tâm
        P.core = add(EG.coreLarge, yyM, 0, 0.15, 0); P.core.scale.setScalar(2.35);
        // Khung Cổng Torii linh thiêng bao quanh Ngọc Âm Dương
        add(new THREE.BoxGeometry(4.4, 0.34, 0.42), redLacM, 0, 1.95, 0);
        add(new THREE.BoxGeometry(4.7, 0.18, 0.50), trimM, 0, 2.20, 0);
        add(new THREE.BoxGeometry(3.4, 0.24, 0.30), redLacM, 0, 1.38, 0);
        for (const sx of [-1.45, 1.45]) {
          add(new THREE.CylinderGeometry(0.18, 0.22, 3.6, 10), redLacM, sx, 0.25, 0);
          add(new THREE.CylinderGeometry(0.28, 0.32, 0.42, 10), trimM, sx, -1.55, 0);
          // Đôi cánh hạc trắng-hồng vươn rộng từ 2 cột Torii
          const wp = new THREE.Group(); wp.position.set(sx * 1.1, 0.55, -0.2); inner.add(wp);
          const wc = add(G ? (sx > 0 ? G.wingCardR : G.wingCardL) : EG.bossWing, craneWingM, 0, 0, 0, wp);
          wc.scale.set(2.85, 2.25, 1); wc.rotation.x = -0.18;
          P.wings.push(wp);
        }
        // 6 Lá Bùa Ofuda lớn bay xoay ngang quanh Lõi Đền
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * TAU;
          const tf = add(new THREE.PlaneGeometry(0.95, 1.85), ofudaM, Math.sin(a) * 3.8, 0.15, Math.cos(a) * 3.8, P.sats);
          tf.rotation.y = a;
        }
      } else if (st === 1) {
        // === MAP 1 (HỒNG MA QUÁN): TRÁI TIM HỒNG NGỌC GOTHIC TRONG LỒNG CỬA HOA HỒNG + 4 CÁNH DƠI + BÁNH RĂNG ĐỒNG + 6 PHI ĐAO ===
        const rubyM = paintedMat(null, 0xe6183c, { emissive: 0xb80e30, emissiveIntensity: 0.55, metalness: 0.35, roughness: 0.14 });
        const ironM = paintedMat(TX ? TX.hullMetal : null, 0x240a12, { emissive: 0x3b0614, emissiveIntensity: 0.25, metalness: 0.85, roughness: 0.28 });
        const batWingM = wingMat(TX ? TX.batWingTex : null, 0x6b0b20, { emissive: 0xd91840, emissiveIntensity: 0.36, roughness: 0.36 });
        mats.push(rubyM, ironM, batWingM);

        // Trái tim pha lê Hồng Ngọc sắc cạnh đập nhịp ở tâm
        P.core = add(EG.crystal, rubyM, 0, 0.15, 0); P.core.scale.set(1.35, 1.85, 1.35);
        // Lồng sắt Gothic hình vòm nhọn bao quanh
        for (let k = 0; k < 4; k++) {
          const arch = add(new THREE.TorusGeometry(2.05, 0.10, 8, 24), k % 2 ? ironM : trimM, 0, 0.15, 0);
          arch.rotation.y = (k / 4) * Math.PI;
        }
        // Bánh răng đồng hồ lớn xoay liên tục sau lưng Lõi Hồng Ma
        P.extraSpin = new THREE.Group(); P.extraSpin.position.set(0, 0.25, -0.55); inner.add(P.extraSpin);
        add(new THREE.TorusGeometry(2.35, 0.18, 8, 24), trimM, 0, 0, 0, P.extraSpin);
        for (let k = 0; k < 8; k++) {
          const ga = (k / 8) * TAU;
          const th = add(new THREE.BoxGeometry(0.28, 0.55, 0.18), trimM, Math.cos(ga) * 2.6, Math.sin(ga) * 2.6, 0, P.extraSpin);
          th.rotation.z = ga - Math.PI / 2;
        }
        // 4 Cánh dơi ma cà rồng xếp tầng vỗ mạnh hai bên
        for (const sx of [-1, 1]) {
          for (let tier = 0; tier < 2; tier++) {
            const wp = new THREE.Group(); wp.position.set(sx * 1.15, 0.55 - tier * 0.65, -0.25); inner.add(wp);
            const wc = add(G ? (sx > 0 ? G.wingCardR : G.wingCardL) : EG.bossWing, batWingM, 0, 0, 0, wp);
            const sc = 3.1 - tier * 0.65;
            wc.scale.set(sc, sc * 0.85, 1); wc.rotation.x = -0.22;
            P.wings.push(wp);
          }
        }
        // 6 Thanh Phi Đao Bạc Sakuya bay xoay quanh
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * TAU;
          const kn = add(G ? G.silverKnife : EG.shipNose, i % 2 ? trimM : accentGlow, Math.sin(a) * 3.8, 0.2, Math.cos(a) * 3.8, P.sats);
          kn.rotation.x = Math.PI / 2; kn.rotation.z = -a; kn.scale.setScalar(1.75);
        }
      } else if (st === 2) {
        // === MAP 2 (HỒ SƯƠNG TUYẾT): TINH THỂ BÔNG TUYẾT 6 CÁNH KHỔNG LỒ XOAY + LÕI KIM CƯƠNG BĂNG + 4 CÁNH BĂNG TRONG SUỐT ===
        const iceM = paintedMat(null, 0x8ce8ff, { emissive: 0x2498d4, emissiveIntensity: 0.45, metalness: 0.35, roughness: 0.12, transparent: true, opacity: 0.90 });
        const frostWingM = wingMat(TX ? TX.iceWingTex : null, 0xd8f8ff, { transparent: true, opacity: 0.82, emissive: 0x45c8ff, emissiveIntensity: 0.38 });
        mats.push(iceM, frostWingM);

        // Khối kim cương băng đa diện cao đứng ở tâm
        P.core = add(EG.crystal, iceM, 0, 0.2, 0); P.core.scale.set(1.45, 2.25, 1.45);
        // Bông tuyết pha lê 6 cánh đối xứng xoay quanh tâm
        P.extraSpin = new THREE.Group(); P.extraSpin.position.set(0, 0.2, 0); inner.add(P.extraSpin);
        for (let k = 0; k < 6; k++) {
          const ka = (k / 6) * TAU;
          const arm = new THREE.Group(); arm.rotation.y = ka; P.extraSpin.add(arm);
          add(new THREE.BoxGeometry(0.24, 0.24, 3.2), k % 2 ? iceM : trimM, 0, 0, 1.85, arm);
          for (const sg of [-1, 1]) {
            const br = add(new THREE.BoxGeometry(0.16, 0.16, 1.25), accentGlow, sg * 0.55, 0, 2.35, arm);
            br.rotation.y = sg * 0.72;
          }
        }
        // 4 Cánh bướm pha lê băng trong suốt vỗ nhẹ
        for (const sx of [-1, 1]) {
          for (let tier = 0; tier < 2; tier++) {
            const wp = new THREE.Group(); wp.position.set(sx * 0.95, 0.65 - tier * 0.55, -0.2); inner.add(wp);
            const wc = add(G ? (sx > 0 ? G.wingCardR : G.wingCardL) : EG.bossWing, frostWingM, 0, 0, 0, wp);
            wc.scale.set(2.8 - tier * 0.55, 2.2 - tier * 0.4, 1); wc.rotation.x = -0.2;
            P.wings.push(wp);
          }
        }
        // 6 Ngọn giáo pha lê băng bay vòng quanh
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * TAU;
          const sp = add(EB_GEO.crysShell, i % 2 ? accentGlow : iceM, Math.sin(a) * 4.0, 0.2, Math.cos(a) * 4.0, P.sats);
          sp.scale.set(1.6, 1.3, 3.2); sp.rotation.y = a;
        }
      } else if (st === 3) {
        // === MAP 3 (RỪNG TRÚC LẠC LỐI): ĐÈN LỒNG NGỌC BÍCH MÁI CHÙA VÀNG + TRĂNG RẰM + 6 ĐUÔI HỒ LY HOÀNG KIM + 6 HỒN LỬA ===
        const jadeM = paintedMat(TX ? TX.dragonScales : null, 0x188556, { emissive: 0x0b482e, emissiveIntensity: 0.36, metalness: 0.42, roughness: 0.28 });
        const moonM = paintedMat(ART ? ART.moonHarvest : null, 0xfff0b0, { emissive: 0xd99c28, emissiveIntensity: 0.52, roughness: 0.3 });
        const tailM = paintedMat(TX ? TX.furSoftTex : null, 0xffe080, { emissive: 0xc96814, emissiveIntensity: 0.42, roughness: 0.52 });
        mats.push(jadeM, moonM, tailM);

        // Thân Lồng Đèn Ngọc Bích chạm trổ kiểu cổ điển + Mái ngói cong vàng ở đỉnh + Vầng Trăng Rằm sáng bên trong
        P.core = add(G ? G.lanternBody : EG.coreLarge, moonM, 0, 0.25, 0); P.core.scale.set(2.2, 2.4, 2.2);
        const cap = add(new THREE.ConeGeometry(2.4, 1.15, 6), jadeM, 0, 1.95, 0);
        cap.rotation.y = Math.PI / 6;
        add(new THREE.TorusGeometry(1.55, 0.14, 8, 18), trimM, 0, 1.40, 0).rotation.x = Math.PI / 2;
        add(new THREE.TorusGeometry(1.45, 0.14, 8, 18), trimM, 0, -0.95, 0).rotation.x = Math.PI / 2;
        add(new THREE.SphereGeometry(0.36, 12, 10), trimM, 0, 2.65, 0);
        // 6 Đuôi Hồ Ly Vàng óng xòe vòng phía sau uốn lượn uyển chuyển theo nhịp uốn chữ S!
        for (let i = 0; i < 6; i++) {
          const frac = (i / 5) - 0.5;
          const tp = new THREE.Group();
          tp.position.set(frac * 1.6, -0.45, -0.55);
          tp.rotation.z = -frac * 1.65;
          tp.rotation.x = 0.22;
          inner.add(tp);
          const tl = add(G ? G.foxTail : EG.flameLarge, tailM, 0, 0, -0.55, tp);
          tl.scale.set(1.75, 1.75, 2.75);
          P.tails.push(tp);
        }
        // 6 Quả Cầu Hồn Lửa Hồ Ly Vàng-Cam bay xoay quanh
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * TAU;
          const fb = add(EG.coreLarge, i % 2 ? accentGlow : trimM, Math.sin(a) * 3.9, 0.25, Math.cos(a) * 3.9, P.sats);
          fb.scale.setScalar(0.78);
        }
      } else {
        // === MAP 4 (KẾT GIỚI HƯ KHÔNG): MẮT THẦN HƯ VÔ KHỔNG LỒ TRONG 3 VÒNG THIÊN CẦU OPHANIM + 6 KHE NỨT YUKARI ===
        const eyeM = paintedMat(TX ? TX.voidEyeTex : null, 0xffffff, { emissive: 0xa832e6, emissiveIntensity: 0.52, roughness: 0.18 });
        const gapM = (ART && ART.yukariGap) ? new THREE.MeshBasicMaterial({ map: ART.yukariGap, side: THREE.DoubleSide, transparent: true, alphaTest: 0.15 }) : accentGlow;
        mats.push(eyeM);
        if (gapM !== accentGlow) mats.push(gapM);

        // Con Mắt Thần Hư Không khổng lồ nhìn chằm chằm vào người chơi!
        P.core = add(EG.coreLarge, eyeM, 0, 0.25, 0); P.core.scale.setScalar(2.45);
        // 3 Vòng Thiên Cầu Astrolabe lồng nhau xoay 3 trục không gian
        P.ring2 = add(new THREE.TorusGeometry(2.35, 0.13, 10, 36), trimM, 0, 0.25, 0);
        P.ophanim = add(new THREE.TorusGeometry(2.85, 0.11, 10, 36), ringGlow, 0, 0.25, 0);
        P.ophanim.rotation.x = Math.PI / 3;
        P.extraSpin = add(new THREE.TorusGeometry(1.95, 0.10, 8, 28), accentGlow, 0, 0.25, 0);
        P.extraSpin.rotation.y = Math.PI / 3;
        // 6 Khe Nứt Không Gian Yukari mở mắt bay vòng quanh
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * TAU;
          const gp = add(new THREE.PlaneGeometry(2.3, 1.2), gapM, Math.sin(a) * 4.2, 0.3, Math.cos(a) * 4.2, P.sats);
          gp.rotation.y = a;
        }
      }

      // Vòng năng lượng & hào quang nền chung cho cả 5 Lõi
      P.shell = add(EG.bossRing, new THREE.MeshBasicMaterial({ color: form.accentCol, transparent: true, opacity: 0.36, blending: THREE.AdditiveBlending, depthWrite: false }));
      P.shell.rotation.x = Math.PI / 2; P.shell.scale.setScalar(0.82); mats.push(P.shell.material);
      P.ringM = new THREE.Mesh(EG.bossRing, basicGlow(form.ringCol, 0.76));
      P.ringM.rotation.x = Math.PI / 2; scene.add(P.ringM);
      inner.add(glow(colBase, 7.6, 0.42)); break;
    }
    case 'ultimate': {
      // ĐỢT 100 — THẦN CHỦ TỐI THƯỢNG BIẾN HÌNH THEO ĐÚNG 5 THẾ GIỚI ĐẤU TRƯỜNG!
      const G = _EA ? _EA.geo : null, TX = _EA ? _EA.tex : null;
      const ART = typeof ARENA_ART !== 'undefined' ? ARENA_ART : null;
      const form = getUltimateForm();
      const st = form.style;
      P.ultForm = form;

      const bodyTex = st === 3 ? (TX ? TX.dragonScales : null) : (TX ? TX.hullMetal : null);
      const bodyM = paintedMat(bodyTex, form.bodyCol, {
        bumpMap: TX ? (st === 3 ? TX.scaleBump : TX.hullBump) : null,
        bumpScale: 0.08,
        emissive: form.bodyEm,
        emissiveIntensity: 0.32,
        metalness: st === 2 ? 0.52 : 0.84,
        roughness: st === 2 ? 0.16 : 0.24
      });
      const trimM = paintedMat(TX ? TX.goldFiligree : null, form.trimCol, {
        emissive: form.trimEm,
        emissiveIntensity: 0.36,
        metalness: 0.88,
        roughness: 0.20
      });
      const accentGlow = basicGlow(form.accentCol, 0.92);
      const coreGlow = basicGlow(0xfff8ea, 1.0);
      mats.push(bodyM, trimM, accentGlow, coreGlow);

      // 1. Thân giáp Thần Chủ điêu khắc mượt + Giáp vai chạm khắc theo từng thế giới
      const torso = add(G ? G.sculptedTorso : EG.dodeca, bodyM); torso.scale.set(1.45, 1.65, 1.4);
      for (const sx of [-1, 1]) {
        const sh = add(G ? G.pauldron : EG.armorPlate, trimM, sx * 1.28, 0.88, 0);
        sh.scale.set(1.38, 1.15, 1.38); sh.rotation.z = sx * -0.45;
      }

      // 2. Lõi Trung Tâm + Vương Miện / Hào Quang đặc trưng của từng Map!
      P.extraSpin = null;
      P.tails = [];
      if (st === 0) {
        // MAP 0 (ĐỀN HAKUREI): Lõi Ngọc Âm Dương + Hào Quang Cổng Torii Vàng-Đỏ + 6 Cánh Hạc Trắng-Hồng + 6 Lá Bùa Ofuda!
        const yyM = paintedMat(TX ? TX.yinyangTex : null, 0xffffff, { emissive: 0xff3b68, emissiveIntensity: 0.45, roughness: 0.22 });
        mats.push(yyM);
        P.core = add(EG.coreLarge, yyM, 0, 0.35, 0.55); P.core.scale.setScalar(1.55);
        // Cổng Torii linh thiêng thu nhỏ làm vầng hào quang sau lưng
        const toriiHalo = new THREE.Group(); toriiHalo.position.set(0, 1.65, -0.35); inner.add(toriiHalo);
        add(new THREE.BoxGeometry(3.8, 0.28, 0.28), trimM, 0, 0.85, 0, toriiHalo);
        add(new THREE.BoxGeometry(3.1, 0.20, 0.22), bodyM, 0, 0.35, 0, toriiHalo);
        for (const sx of [-1.2, 1.2]) add(new THREE.CylinderGeometry(0.14, 0.16, 1.65, 8), bodyM, sx, 0.1, 0, toriiHalo);
      } else if (st === 1) {
        // MAP 1 (HỒNG MA QUÁN): Lõi Hồng Ngọc Trăng Máu + Vương Miện Gai Gothic + 2 Bánh Răng Đồng sau lưng + 6 Cánh Dơi Đỏ-Đen!
        const rubyM = basicGlow(0xff294d, 1.0); mats.push(rubyM);
        P.core = add(EG.crystal, rubyM, 0, 0.35, 0.55); P.core.scale.set(0.95, 1.25, 0.85);
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * TAU;
          const sp = add(G ? G.curvedHorn : EG.crown, i % 2 ? trimM : rubyM, Math.cos(a) * 0.98, 1.62, Math.sin(a) * 0.98);
          sp.scale.set(0.75, 1.15, 0.75); sp.rotation.y = -a;
        }
        // Bánh răng đồng hồ ma quái xoay sau lưng Chúa Tể Hồng Ma
        P.extraSpin = new THREE.Group(); P.extraSpin.position.set(0, 0.65, -0.75); inner.add(P.extraSpin);
        add(new THREE.TorusGeometry(2.2, 0.16, 8, 24), trimM, 0, 0, 0, P.extraSpin);
        for (let k = 0; k < 8; k++) {
          const ga = (k / 8) * TAU;
          const tooth = add(new THREE.BoxGeometry(0.28, 0.52, 0.18), trimM, Math.cos(ga) * 2.45, Math.sin(ga) * 2.45, 0, P.extraSpin);
          tooth.rotation.z = ga - Math.PI / 2;
        }
      } else if (st === 2) {
        // MAP 2 (HỒ SƯƠNG TUYẾT): Lõi Kim Cương Cực Quang + Bông Tuyết Pha Lê 6 Cánh Khổng Lồ Xoay + 6 Cánh Băng Trong Suốt!
        const iceGemM = basicGlow(0xe8fbff, 1.0); mats.push(iceGemM);
        P.core = add(EG.crystal, iceGemM, 0, 0.35, 0.55); P.core.scale.set(1.1, 1.45, 1.1);
        P.extraSpin = new THREE.Group(); P.extraSpin.position.set(0, 0.8, -0.72); inner.add(P.extraSpin);
        for (let k = 0; k < 6; k++) {
          const ka = (k / 6) * TAU;
          const ray = add(new THREE.BoxGeometry(0.18, 2.8, 0.12), k % 2 ? accentGlow : trimM, Math.cos(ka) * 1.45, Math.sin(ka) * 1.45, 0, P.extraSpin);
          ray.rotation.z = ka - Math.PI / 2;
        }
      } else if (st === 3) {
        // MAP 3 (RỪNG TRÚC LẠC LỐI): Vầng Trăng Rằm Vàng Rực sau lưng + 6 Đuôi Hồ Ly Vàng-Ngọc xòe quạt + Cánh Hạc Ngọc!
        const moonM = paintedMat(ART ? ART.moonHarvest : null, 0xfff0b0, { emissive: 0xd99c28, emissiveIntensity: 0.55, roughness: 0.3 });
        mats.push(moonM);
        P.core = add(EG.coreLarge, coreGlow, 0, 0.35, 0.55); P.core.scale.setScalar(1.3);
        const moonBack = add(new THREE.CircleGeometry(2.55, 28), moonM, 0, 1.35, -0.85);
        moonBack.material.side = THREE.DoubleSide;
        // 6 Đuôi Hồ Ly Hoàng Kim xòe quạt phía sau uốn lượn uyển chuyển!
        const tailM = paintedMat(TX ? TX.furSoftTex : null, 0xffe080, { emissive: 0xc96814, emissiveIntensity: 0.42, roughness: 0.55 });
        mats.push(tailM);
        for (let i = 0; i < 6; i++) {
          const frac = (i / 5) - 0.5;
          const tp = new THREE.Group();
          tp.position.set(frac * 1.4, -0.35, -0.55);
          tp.rotation.z = -frac * 1.55;
          tp.rotation.x = 0.25;
          inner.add(tp);
          const tl = add(G ? G.foxTail : EG.flameLarge, tailM, 0, 0, -0.6, tp);
          tl.scale.set(1.8, 1.8, 2.8);
          P.tails.push(tp);
        }
      } else {
        // MAP 4 (KẾT GIỚI HƯ KHÔNG): Mắt Thần Hư Vô khổng lồ + Vương miện 8 Gai Vàng + 6 Cánh Seraphim Tím-Vàng + 6 Khe Nứt Yukari!
        const eyeM = paintedMat(TX ? TX.voidEyeTex : null, 0xffffff, { emissive: 0xa832e6, emissiveIntensity: 0.55, roughness: 0.2 });
        mats.push(eyeM);
        P.core = add(EG.coreLarge, eyeM, 0, 0.35, 0.55); P.core.scale.setScalar(1.55);
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * TAU;
          const sp = add(G ? G.curvedHorn : EG.crown, trimM, Math.cos(a) * 0.95, 1.58, Math.sin(a) * 0.95);
          sp.scale.set(0.75, 0.98, 0.75); sp.rotation.y = -a;
        }
      }

      // 3. Hệ Thống Cánh Vẽ Tay Khác Biệt Hoàn Toàn Theo Từng Map!
      const wTex = st === 1 ? (TX ? TX.batWingTex : null)
        : st === 2 ? (TX ? TX.iceWingTex : null)
        : (TX ? TX.featherWingTex : null);
      const wColA = st === 0 ? 0xfff2f6 : st === 1 ? 0x5c0a1c : st === 2 ? 0xc2f2ff : st === 3 ? 0x52e0a8 : 0xffeef8;
      const wEmA  = st === 0 ? 0xff4278 : st === 1 ? 0xd91a42 : st === 2 ? 0x45c8ff : st === 3 ? 0x22a66b : 0xb832e6;
      const wColB = st === 0 ? 0xffe4a0 : st === 1 ? 0xffc852 : st === 2 ? 0xff7ae0 : st === 3 ? 0xffe478 : 0xfff0b8;
      const wEmB  = st === 0 ? 0xd98c24 : st === 1 ? 0xb86814 : st === 2 ? 0xd9308a : st === 3 ? 0xd98818 : 0xc98218;
      const wMainM = wingMat(wTex, wColA, { transparent: st === 2, opacity: st === 2 ? 0.84 : 1, emissive: wEmA, emissiveIntensity: 0.38, roughness: 0.38 });
      const wSecM  = wingMat(wTex, wColB, { transparent: st === 2, opacity: st === 2 ? 0.86 : 1, emissive: wEmB, emissiveIntensity: 0.40, roughness: 0.35 });
      mats.push(wMainM, wSecM);

      P.wings = [];
      const wingTiers = st === 3 ? 2 : 3; // Rừng Trúc dùng 4 cánh hạc + 6 đuôi hồ ly; các map khác 6 cánh uy nghi!
      for (const sx of [-1, 1]) {
        for (let tier = 0; tier < wingTiers; tier++) {
          const wPivot = new THREE.Group();
          wPivot.position.set(sx * 0.95, 0.72 - tier * 0.54, -0.35 - tier * 0.2);
          inner.add(wPivot);
          const sc = (st === 1 ? 3.5 : 3.2) - tier * 0.55;
          const card = add(G ? (sx > 0 ? G.wingCardR : G.wingCardL) : EG.bossWing, tier === 1 ? wSecM : wMainM, 0, 0, 0, wPivot);
          card.scale.set(sc, sc * 0.82, 1);
          card.rotation.x = -0.22; card.rotation.y = sx * (-0.18 - tier * 0.14);
          P.wings.push(wPivot);
        }
      }

      // 4. 3 Vòng Hào Quang Xoay 3 Trục Theo Sắc Thái Map
      P.shell = add(EG.bossRing, new THREE.MeshBasicMaterial({ color: form.accentCol, transparent: true, opacity: 0.48, blending: THREE.AdditiveBlending, depthWrite: false }));
      P.shell.scale.setScalar(0.95); mats.push(P.shell.material);
      P.ring2 = add(EG.bossRing, trimM); P.ring2.scale.setScalar(1.12);
      P.ophanim = add(EG.bossRing, basicGlow(form.ringCol, 0.78)); P.ophanim.scale.setScalar(0.84); P.ophanim.rotation.x = Math.PI / 3;

      // 5. 6 Vệ Tinh Pháp Khí Bay Quanh Độc Quyền Của Từng Map!
      P.sats = new THREE.Group(); inner.add(P.sats);
      const ofudaSatMat = (st === 0 && ART && ART.ofuda) ? new THREE.MeshBasicMaterial({ map: ART.ofuda, side: THREE.DoubleSide, transparent: true }) : null;
      const gapSatMat = (st === 4 && ART && ART.yukariGap) ? new THREE.MeshBasicMaterial({ map: ART.yukariGap, side: THREE.DoubleSide, transparent: true, alphaTest: 0.15 }) : null;
      if (ofudaSatMat) mats.push(ofudaSatMat);
      if (gapSatMat) mats.push(gapSatMat);

      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * TAU;
        const sx = Math.sin(a) * 4.5, sz = Math.cos(a) * 4.5;
        if (st === 0 && ofudaSatMat) {
          // Hakurei: 6 Lá Bùa Ofuda lớn bay quanh
          const tf = add(new THREE.PlaneGeometry(1.1, 2.2), ofudaSatMat, sx, 0.3, sz, P.sats);
          tf.rotation.y = a;
        } else if (st === 2) {
          // Hồ Sương Tuyết: 6 Ngọn Giáo Tinh Thể Pha Lê
          const sp = add(EB_GEO.crysShell, i % 2 ? accentGlow : trimM, sx, 0.3, sz, P.sats);
          sp.scale.set(1.8, 1.4, 3.8); sp.rotation.y = a;
        } else if (st === 3) {
          // Rừng Trúc: 6 Quả Cầu Hồn Lửa Hồ Ly Vàng-Cam
          const orb = add(EG.coreLarge, i % 2 ? accentGlow : trimM, sx, 0.35, sz, P.sats);
          orb.scale.setScalar(0.85);
        } else if (st === 4 && gapSatMat) {
          // Kết Giới Hư Không: 6 Khe Nứt Yukari Mini dõi mắt bay quanh!
          const gp = add(new THREE.PlaneGeometry(2.6, 1.35), gapSatMat, sx, 0.35, sz, P.sats);
          gp.rotation.y = a;
        } else {
          // Hồng Ma Quán (hoặc fallback): 6 Thanh Phi Đao Bạc Sakuya / Kiếm Hoàng Kim
          const sw = add(G ? G.silverKnife : EG.shipNose, i % 2 ? trimM : accentGlow, sx, 0.28, sz, P.sats);
          sw.rotation.x = Math.PI / 2; sw.rotation.z = -a; sw.scale.setScalar(1.95);
        }
      }

      P.ringM = new THREE.Mesh(EG.bossRing, basicGlow(form.ringCol, 0.78));
      P.ringM.rotation.x = Math.PI / 2; P.ringM.scale.setScalar(1.38); scene.add(P.ringM);
      inner.add(glow(form.auraCol, 9.2, 0.45)); break;
    }
    case 'queen': {
      // ĐỢT 10 — NỮ HOÀNG TỔ ONG (Imperial Hive Empress — Vỏ Kitin Sọc Vàng Óng & 4 Cánh Ong Gân Trong Suốt)
      const G = _EA ? _EA.geo : null, TX = _EA ? _EA.tex : null;
      const chitinM = paintedMat(TX ? TX.chitinGold : null, 0xffe4a8, { emissive: 0x804408, emissiveIntensity: 0.26, metalness: 0.65, roughness: 0.24 });
      const goldM = paintedMat(TX ? TX.goldFiligree : null, 0xffd268, { emissive: 0x7a4208, emissiveIntensity: 0.28, metalness: 0.88, roughness: 0.2 });
      const wingM = wingMat(TX ? TX.iceWingTex : null, 0xfff0b8, { transparent: true, opacity: 0.72, emissive: 0xd99020, emissiveIntensity: 0.35 });
      mats.push(chitinM, goldM, wingM);

      // Thân ong chúa hữu cơ sọc vàng-đen & đuôi chích cong mượt
      const torso = add(G ? G.sculptedTorso : EG.hex, chitinM); torso.scale.set(1.15, 1.35, 1.15);
      const stinger = add(G ? G.organicBody : EG.shipNose, chitinM, 0, -1.5, 0); stinger.rotation.x = Math.PI / 2; stinger.scale.set(1.35, 1.35, 1.45);
      // 2 Râu cong Nữ Hoàng trên đầu
      for (const sx of [-1, 1]) {
        const ant = add(G ? G.curvedHorn : EG.crown, goldM, sx * 0.42, 1.32, 0.35);
        ant.scale.set(0.65, 0.85, 0.65); ant.rotation.y = sx < 0 ? Math.PI : 0;
      }

      // 6 Cánh Giáp Kitin Cong Đóng/Mở như Hoa Sen (P.plates)
      P.plates = [];
      for (let i = 0; i < 6; i++) {
        const g = new THREE.Group(); g.rotation.y = i * TAU / 6; inner.add(g);
        const p = new THREE.Group(); p.position.set(0, 0, 1.35); g.add(p);
        const petal = add(G ? G.chitinPetal : EG.hplate, i % 2 ? goldM : chitinM, 0, 0, 0, p);
        petal.scale.set(1.15, 1.18, 0.42);
        P.plates.push(p);
      }

      // 4 Cánh Ong có gân vẽ tay trong suốt vỗ siêu nhanh
      P.wings = [];
      for (const sx of [-1, 1]) {
        for (const [oy, oz, sc] of [[0.65, -0.75, 2.25], [0.15, -0.95, 1.65]]) {
          const w = add(G ? (sx > 0 ? G.wingCardR : G.wingCardL) : EG.wingP, wingM, sx * 0.72, oy, oz);
          w.scale.set(sc, sc * 0.82, 1); w.rotation.x = -0.25; w.rotation.y = sx * 0.25;
          P.wings.push(w);
        }
      }

      P.core = add(EG.core, basicGlow(0xfff8dc), 0, 0.1, 0); P.core.scale.setScalar(1.6); P.core.add(glow(0xffb020, 4.0, 0.78));
      inner.add(glow(col, 6.2, 0.32)); break;
    }
    case 'bee': {
      // ONG THỢ HỘ VỆ HỮU CƠ (Thân kitin sọc vàng + đôi cánh có gân trong suốt)
      const G = _EA ? _EA.geo : null, TX = _EA ? _EA.tex : null;
      const bodyM = paintedMat(TX ? TX.chitinGold : null, 0xffe49e, { emissive: 0x804208, emissiveIntensity: 0.32, metalness: 0.55, roughness: 0.28 });
      const wM = wingMat(TX ? TX.iceWingTex : null, 0xfff4cc, { transparent: true, opacity: 0.78, emissive: 0xd9a030, emissiveIntensity: 0.35 });
      const eyeM = basicGlow(0xff3b30);
      mats.push(bodyM, wM, eyeM);

      const b = add(G ? G.organicBody : EG.beeBody, bodyM); b.scale.set(0.95, 0.88, 1.25);
      for (const sx of [-1, 1]) add(EG.eye, eyeM, sx * 0.16, 0.1, 0.55).scale.setScalar(0.75);
      P.wings = [];
      for (const sx of [-1, 1]) {
        const w = add(G ? (sx > 0 ? G.wingCardR : G.wingCardL) : EG.wingMain, wM, sx * 0.22, 0.16, 0);
        w.scale.set(0.78, 0.65, 1); w.rotation.x = -0.25;
        P.wings.push(w);
      }
      inner.add(glow(col, 1.8, 0.52)); break;
    }
    case 'egg': {
      mat.dispose(); mats.length = 0;
      mat = new THREE.MeshStandardMaterial({ color: 0xfff2c8, emissive: 0xffc860, emissiveIntensity: 0.5, roughness: 0.35, metalness: 0.1, transparent: true, opacity: 0.92 });
      mats.push(mat);
      const e = add(EG.egg, mat); e.scale.set(1, 1.2, 1);
      P.glow = glow(0xffb020, 1.6, 0.9, true); inner.add(P.glow); mats.push(P.glow.material); break;
    }
    case 'golem': {
      // ĐỢT 20 — CỰ THẠCH PHÂN RÃ (Molten Titan Colossus — Đá Núi Lửa Điêu Khắc Hữu Cơ Nứt Dung Nham)
      const G = _EA ? _EA.geo : null, TX = _EA ? _EA.tex : null;
      mat.dispose(); mats.length = 0;
      mat = paintedMat(TX ? TX.moltenMagma : null, 0xffffff, {
        bumpMap: TX ? TX.moltenBump : null, bumpScale: 0.14,
        emissive: 0xd94414, emissiveIntensity: 0.34, roughness: 0.84, metalness: 0.16
      });
      mats.push(mat);
      const lavaM = basicGlow(0xff9238, 1.0); mats.push(lavaM);

      // Thân cự nhân điêu khắc hữu cơ (moltenRock mịn, KHÔNG còn khối 12 mặt!)
      const torso = add(G ? G.moltenRock : EG.rock, mat); torso.scale.set(1.22, 1.15, 1.05);
      const head = add(G ? G.moltenFist : EG.rock, mat, 0, 1.38, 0.32); head.scale.set(0.88, 0.82, 0.88);
      add(EG.visor, lavaM, 0, 1.4, 0.88).scale.set(0.78, 0.8, 0.9);
      for (const sx of [-1, 1]) {
        const hn = add(G ? G.curvedHorn : EG.horn, lavaM, sx * 0.42, 1.65, 0.18);
        hn.scale.set(0.75, 0.78, 0.75); hn.rotation.y = sx < 0 ? Math.PI : 0;
      }

      // 2 Bờ vai đá núi lửa + 2 Thiết Quyền Nham Thạch bay 2 bên (P.fists)
      P.fists = [];
      for (const sx of [-1, 1]) {
        const sh = add(G ? G.moltenFist : EG.rock, mat, sx * 1.48, 0.72, -0.08); sh.scale.set(1.18, 1.02, 1.12);
        const fist = add(G ? G.moltenFist : EG.rock, mat, sx * 2.15, -0.15, 0.85); fist.scale.set(1.05, 0.92, 1.25);
        P.fists.push(fist);
      }

      P.core = add(EG.core, lavaM, 0, 0.2, 0.72); P.core.scale.setScalar(1.45); P.core.add(glow(0xff6a1a, 3.8, 0.72));
      P.chunks = new THREE.Group(); inner.add(P.chunks);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * TAU;
        const c = add(G ? G.moltenChunk : EG.chunk, mat, Math.sin(a) * 2.35, rnd(-0.35, 0.65), Math.cos(a) * 2.35, P.chunks);
        c.scale.setScalar(1.22);
      }
      break;
    }
    case 'hole': {
      // ĐỢT 30 — HỐ ĐEN (Singularity Devourer — Quái Vật Trọng Lực Có 6 Xúc Tu Vuốt Cong & Mắt Hư Không)
      const G = _EA ? _EA.geo : null, TX = _EA ? _EA.tex : null;
      add(EG.holeCore, new THREE.MeshBasicMaterial({ color: 0x000000 }));
      P.diskMat = new THREE.ShaderMaterial({
        uniforms: { uT: { value: 0 }, uS: { value: 0 } },
        vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
        fragmentShader: `varying vec2 vUv;uniform float uT,uS;void main(){vec2 p=vUv-.5;float r=length(p)*2.;float a=atan(p.y,p.x);float sw=.5+.5*sin(a*3.+r*12.-uT*(3.+uS*7.));float fall=smoothstep(1.,.45,r)*smoothstep(.37,.43,r);vec3 c=mix(vec3(.62,.28,1.),vec3(1.,.38,.18),uS);gl_FragColor=vec4(c*(.35+sw*.9)*fall*1.35,fall);}`,
        transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
      });
      mats.push(P.diskMat);
      P.disk = add(EG.disk, P.diskMat); P.disk.rotation.x = -Math.PI / 2 + 0.25;
      P.photon = add(EG.photon, basicGlow(0xdcbaff, 0.85)); P.photon.rotation.x = Math.PI / 2;
      const lensRing = add(EG.photon, basicGlow(0x7a4dff, 0.65)); lensRing.scale.setScalar(1.22); lensRing.rotation.y = Math.PI / 3;
      const jetM = basicGlow(0xa86bff, 0.42); mats.push(jetM);
      for (const sy of [-1, 1]) {
        const jet = add(EG.flameLarge, jetM, 0, sy * 2.6, 0);
        jet.scale.set(0.65, 1.8, 0.65); if (sy < 0) jet.rotation.x = Math.PI;
      }
      // 6 Móng Vuốt Trọng Lực uốn cong hữu cơ (TubeGeometry curvedClaw) + 3 Mắt Hư Không
      const clawM = paintedMat(TX ? TX.hullMetal : null, 0x451a72, { bumpMap: TX ? TX.hullBump : null, bumpScale: 0.08, emissive: 0x621ea8, emissiveIntensity: 0.35, metalness: 0.8, roughness: 0.26 });
      const eyeM = paintedMat(TX ? TX.voidEyeTex : null, 0xffffff, { emissive: 0x8028c8, emissiveIntensity: 0.35, roughness: 0.22 });
      mats.push(clawM, eyeM);
      P.claws = new THREE.Group(); inner.add(P.claws);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * TAU;
        const cg = new THREE.Group(); cg.rotation.y = a; P.claws.add(cg);
        const cl = add(G ? G.curvedClaw : EG.mandible, clawM, 0, 0.25, 1.55, cg);
        cl.scale.set(1.1, 1.1, 1.1);
        if (i % 2 === 0) add(EG.coreLarge, eyeM, 0, 0.65, 2.05, cg).scale.setScalar(0.45);
      }
      P.glow = glow(0x9a4dff, 7.0, 0.48, true); inner.add(P.glow); mats.push(P.glow.material); break;
    }
    case 'twinA': case 'twinB': {
      // ĐỢT 40 — GƯƠNG SONG SINH (Solar & Eclipse Valkyries — Nữ Chiến Thần Giáp Điêu Khắc & Cánh Lông Vũ)
      const G = _EA ? _EA.geo : null, TX = _EA ? _EA.tex : null;
      const a = type === 'twinA';
      mat.dispose(); mats.length = 0;
      mat = paintedMat(TX ? TX.hullMetal : null, a ? 0xd8e8ff : 0x4e288c, {
        bumpMap: TX ? TX.hullBump : null, bumpScale: 0.06,
        emissive: a ? 0x5aa0ff : 0x7a42ff, emissiveIntensity: 0.34, metalness: 0.86, roughness: 0.2, transparent: true, opacity: 1
      });
      const trimM = paintedMat(TX ? TX.goldFiligree : null, a ? 0xffe49e : 0xff6bb5, {
        emissive: a ? 0x997020 : 0x8a1858, emissiveIntensity: 0.38, metalness: 0.9, roughness: 0.2, transparent: true, opacity: 1
      });
      const wM = wingMat(TX ? TX.featherWingTex : null, a ? 0xf2f8ff : 0xd8a8ff, {
        transparent: true, opacity: 1, emissive: a ? 0x6ea8ff : 0x7a32d9, emissiveIntensity: 0.35
      });
      mats.push(mat, trimM, wM); fade.push([mat, 1], [trimM, 1], [wM, 1]);

      // Thân Valkyrie điêu khắc mượt + Vai giáp cong + Vương miện
      const c = add(G ? G.sculptedTorso : EG.crystal, mat); c.scale.set(0.95, 1.55, 0.92);
      for (const sx of [-1, 1]) {
        const sh = add(G ? G.pauldron : EG.armorPlate, trimM, sx * 0.82, 0.72, 0);
        sh.scale.set(0.95, 0.85, 0.95); sh.rotation.z = sx * -0.42;
      }
      add(EG.visor, basicGlow(a ? 0xffffff : 0xff6bd6), 0, 1.05, 0.58).scale.set(0.75, 0.8, 0.95);

      // Đôi cánh lông vũ vẽ tay sau lưng
      P.wings = [];
      for (const sx of [-1, 1]) {
        const w = add(G ? (sx > 0 ? G.wingCardR : G.wingCardL) : EG.bossWing, wM, sx * 0.52, 0.55, -0.45);
        w.scale.set(1.85, 1.65, 1); w.rotation.x = -0.22; w.rotation.y = sx * 0.35;
        P.wings.push(w);
      }

      // Khiên Gương Phản Đạn bóng loáng viền vàng chạm khắc
      P.mirror = add(EG.mirror, new THREE.MeshStandardMaterial({ color: 0xeef6ff, emissive: a ? 0x80d0ff : 0xb88eff, emissiveIntensity: 0.38, metalness: 0.98, roughness: 0.06, transparent: true, opacity: 0.78, side: THREE.DoubleSide }));
      mats.push(P.mirror.material);
      const frameTop = add(EG.ring, trimM, 0, 1.35, 0, P.mirror); frameTop.rotation.x = Math.PI / 2; frameTop.scale.setScalar(2.05);
      const frameBot = add(EG.ring, trimM, 0, -1.35, 0, P.mirror); frameBot.rotation.x = Math.PI / 2; frameBot.scale.setScalar(2.05);

      P.mglow = glow(0xffffff, 2.2, 0.65); P.mglow.position.set(0, 0, 1.8); inner.add(P.mglow);
      inner.add(glow(a ? 0x8cc8ff : 0x8a5cff, 4.8, 0.35)); break;
    }
    case 'maestro': {
      // ĐỢT 50 — NHẠC TRƯỞNG HƯ KHÔNG (Grand Symphony Automaton — Vàng Chạm Khắc Filigree & Đại Phong Cầm)
      const G = _EA ? _EA.geo : null, TX = _EA ? _EA.tex : null;
      mat.dispose(); mats.length = 0;
      mat = paintedMat(TX ? TX.goldFiligree : null, 0xffd268, { emissive: 0xffb020, emissiveIntensity: 0.42, metalness: 0.84, roughness: 0.2 });
      const pipeM = paintedMat(TX ? TX.goldFiligree : null, 0xfff0b8, { emissive: 0x8a5612, emissiveIntensity: 0.28, metalness: 0.92, roughness: 0.16 });
      mats.push(mat, pipeM);

      P.clef = add(EG.clef, mat); P.clef.scale.setScalar(1.3);
      for (const sx of [-1, 1]) {
        const sh = add(G ? G.pauldron : EG.armorPlate, pipeM, sx * 1.1, 0.25, -0.45); sh.scale.set(1.1, 0.9, 1.1);
        for (let i = 0; i < 5; i++) {
          const h = 1.4 + i * 0.55;
          const pipe = add(EG.cannon, pipeM, sx * (1.25 + i * 0.32), 0.35 + i * 0.22, -0.55);
          pipe.scale.set(1.5, h, 1.5);
        }
      }
      P.batons = [];
      for (const sx of [-1, 1]) {
        const bg = new THREE.Group(); bg.position.set(sx * 1.85, 0.2, 0.65); inner.add(bg);
        const st = add(EG.stem, basicGlow(0xfff0b8), 0, 0.65, 0, bg); st.rotation.x = Math.PI / 2; st.scale.set(1.1, 1.1, 1.35);
        add(EG.eye, basicGlow(0x6ef0ff), 0, 1.55, 0, bg).scale.setScalar(1.4);
        P.batons.push(bg);
      }
      P.staffs = [];
      for (let i = 0; i < 3; i++) {
        const s = add(EG.staff, basicGlow(0xffe6a8, 0.38)); s.rotation.x = Math.PI / 2; s.scale.setScalar(1 + i * 0.14); P.staffs.push(s);
      }
      P.glow = glow(0xffc040, 6.0, 0.22, true); inner.add(P.glow); mats.push(P.glow.material); break;
    }
    case 'note': {
      mat.dispose(); mats.length = 0;
      mat = new THREE.MeshStandardMaterial({ color: 0x103040, emissive: 0x6ef0ff, emissiveIntensity: 1.3, metalness: 0.5, roughness: 0.2 });
      mats.push(mat);
      const h = add(EG.noteHead, mat, 0, 0, 0.5); h.scale.set(1.3, 0.55, 1); h.rotation.y = 0.4;
      add(EG.stem, mat, 0.5, 0, -0.15); const f = add(EG.flag, mat, 0.72, 0, -0.78); f.rotation.y = -0.5;
      P.glow = glow(0x6ef0ff, 3.0, 0.6, true); inner.add(P.glow); mats.push(P.glow.material); inner.scale.setScalar(1.35); break;
    }
    case 'ghost': case 'decoy': {
      // ĐỢT 60 — BÓNG MA SĂN MỒI (Abyssal Reaper Wraith — Áo Choàng Vải Rách Tưa & Lưỡi Hái Lưỡi Liềm Thật!)
      const G = _EA ? _EA.geo : null, TX = _EA ? _EA.tex : null;
      mat.dispose(); mats.length = 0;
      mat = paintedMat(TX ? TX.ghostCloth : null, 0xffffff, {
        emissive: 0x7c3ae6, emissiveIntensity: 0.45, metalness: 0.15, roughness: 0.68,
        transparent: true, opacity: 1, side: THREE.DoubleSide, depthWrite: false
      });
      const armorM = paintedMat(TX ? TX.hullMetal : null, 0x3b1866, {
        emissive: 0x451880, emissiveIntensity: 0.32, metalness: 0.78, roughness: 0.28, transparent: true, opacity: 1
      });
      const bladeM = basicGlow(0xff52c8, 0.95);
      const em = basicGlow(0xff6bd6, 1);
      mats.push(mat, armorM, bladeM, em);
      fade.push([mat, 0.92], [armorM, 0.94], [bladeM, 0.95], [em, 1]);

      // Mũ trùm + Áo choàng vải có nếp gấp & gấu áo rách tưa thật (wraithCloak + ghostCloth!)
      const hd = add(EG.hood, mat, 0, 0.62, 0); hd.scale.set(1.05, 1.2, 1.15);
      const cl = add(G ? G.wraithCloak : EG.cloak, mat, 0, -0.35, 0); cl.scale.set(1.15, 1.15, 1.15);
      for (const sx of [-1, 1]) {
        const sh = add(G ? G.pauldron : EG.shipWedge, armorM, sx * 0.92, 0.32, 0);
        sh.scale.set(0.95, 0.85, 0.95); sh.rotation.z = sx * -0.45;
        add(EG.eye, em, sx * 0.32, 0.7, 0.82).scale.set(1.5, 0.65, 0.65);
      }

      // Lưỡi Hái Tử Thần lưỡi liềm cong Extrude sắc lẹm (P.scythe)
      P.scythe = new THREE.Group(); P.scythe.position.set(1.35, -0.1, 0.35); inner.add(P.scythe);
      const shaft = add(EG.heavyCannon, armorM, 0, 0.25, 0, P.scythe); shaft.scale.set(0.55, 2.55, 0.55); shaft.rotation.x = 0.25;
      const blade = add(G ? G.scytheBlade : EG.bossWing, bladeM, 0.05, 2.25, 0.52, P.scythe);
      blade.scale.set(1.15, 1.2, 1.2); blade.rotation.y = 0.2;

      P.aura = glow(0xb07bff, 5.0, 0.42, true); inner.add(P.aura); mats.push(P.aura.material); fade.push([P.aura.material, 0.42]); break;
    }
    case 'thief': {
      // ĐỢT 70 — KẺ ĐÁNH CẮP (Greed Sovereign Gauntlet — Thiết Thủ Hoàng Kim Chạm Khắc & Vuốt Rồng Cong)
      const G = _EA ? _EA.geo : null, TX = _EA ? _EA.tex : null;
      mat.dispose(); mats.length = 0;
      mat = paintedMat(TX ? TX.hullMetal : null, 0x2c6e4c, {
        bumpMap: TX ? TX.hullBump : null, bumpScale: 0.08,
        emissive: 0x1ea858, emissiveIntensity: 0.28, metalness: 0.86, roughness: 0.24
      });
      const goldM = paintedMat(TX ? TX.goldFiligree : null, 0xffd668, { emissive: 0x704810, emissiveIntensity: 0.32, metalness: 0.92, roughness: 0.18 });
      const jm = basicGlow(0x7dffb0);
      mats.push(mat, goldM, jm);

      // Lòng bàn tay thiết giáp điêu khắc mượt + Ngọc lục bảo trung tâm
      const palm = add(G ? G.pauldron : EG.palm, mat, 0, -0.15, 0); palm.scale.set(1.65, 1.05, 1.45);
      add(EG.gem, jm, 0, 0.45, 0).scale.set(0.85, 0.55, 1.15);
      const wrist = add(EG.wrist, mat, 0, 0, -0.95); wrist.rotation.x = Math.PI / 2; wrist.scale.set(1.2, 1.3, 1.2);
      const cuff = add(EG.ring, goldM, 0, 0, -0.75); cuff.scale.setScalar(0.85);

      P.fingers = [];
      for (let i = 0; i < 4; i++) {
        const g = new THREE.Group(); g.position.set(-0.56 + i * 0.37, 0, 0.65); inner.add(g);
        add(EG.knuckle, goldM, 0, 0, 0, g).scale.setScalar(1.2);
        add(G ? G.fingerSeg : EG.seg, mat, 0, 0, 0.08, g).scale.set(1.05, 1.05, 1.15);
        const g2 = new THREE.Group(); g2.position.z = 0.65; g.add(g2);
        add(EG.knuckle, jm, 0, 0, 0, g2).scale.setScalar(0.88);
        add(G ? G.fingerSeg : EG.seg, mat, 0, 0, 0.06, g2).scale.set(0.92, 0.92, 0.95);
        const claw = add(G ? G.curvedHorn : EG.spike, goldM, 0, 0.04, 0.55, g2); claw.rotation.x = Math.PI * 0.72; claw.scale.set(0.42, 0.45, 0.42);
        P.fingers.push([g, g2]);
      }
      const th = new THREE.Group(); th.position.set(0.88, 0, 0.12); th.rotation.y = -1.05; inner.add(th);
      add(EG.knuckle, goldM, 0, 0, 0, th).scale.setScalar(1.2);
      add(G ? G.fingerSeg : EG.seg, mat, 0, 0, 0.08, th);
      const tClaw = add(G ? G.curvedHorn : EG.spike, goldM, 0, 0.04, 0.62, th); tClaw.rotation.x = Math.PI * 0.72; tClaw.scale.set(0.42, 0.45, 0.42);
      P.thumb = th;

      P.lootRing = new THREE.Group(); P.lootRing.position.set(0, 0.2, -0.95); inner.add(P.lootRing);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * TAU;
        add(EG.coreLarge, i % 2 ? goldM : jm, Math.cos(a) * 1.55, Math.sin(a) * 1.55, 0, P.lootRing).scale.setScalar(0.45);
      }
      inner.add(glow(0x3dff8a, 5.0, 0.38)); break;
    }
    case 'clock': {
      // ĐỢT 80 — ĐỒNG HỒ THỜI GIAN (Chronos Grand Astrolabe — Mặt Thiên Văn 512px & 3 Bánh Răng Răng Cưa Thật!)
      const G = _EA ? _EA.geo : null, TX = _EA ? _EA.tex : null;
      mat.dispose(); mats.length = 0;
      mat = paintedMat(TX ? TX.clockworkDial : null, 0xd8ecff, { emissive: 0x1a5cb8, emissiveIntensity: 0.3, metalness: 0.72, roughness: 0.24 });
      const brassM = paintedMat(TX ? TX.goldFiligree : null, 0xffd270, { emissive: 0x704210, emissiveIntensity: 0.26, metalness: 0.92, roughness: 0.2 });
      mats.push(mat, brassM);

      add(EG.disc, mat);
      add(EG.rim, brassM, 0, 0.2, 0).rotation.x = Math.PI / 2;
      const innerRim = add(EG.rim, basicGlow(0x7ad7ff, 0.85), 0, 0.24, 0); innerRim.rotation.x = Math.PI / 2; innerRim.scale.setScalar(0.72);

      // 3 Bánh Răng Răng Cưa Extrude ăn khớp thật trên mặt đồng hồ (P.gears)
      P.gears = [];
      for (const [gx, gz, sc, spd] of [[0, 0, 1.55, 0.8], [-1.35, 0.9, 1.02, -1.4], [1.35, -0.9, 1.02, -1.4]]) {
        const gg = new THREE.Group(); gg.position.set(gx, 0.26, gz); inner.add(gg);
        const gearMesh = add(G ? G.clockGear : EG.rim, brassM, 0, 0, 0, gg);
        gearMesh.scale.set(sc, 1.0, sc);
        P.gears.push({ m: gg, spd });
      }

      // 2 Vòng Chiêm Tinh Vàng vòm lên trên đỉnh đồng hồ (P.arcs)
      P.arcs = [];
      for (let k = 0; k < 2; k++) {
        const arc = add(EG.bossRing, brassM, 0, 0.9, 0);
        arc.scale.setScalar(0.68 + k * 0.14); arc.rotation.set(k ? 0.5 : -0.5, k * 1.1, 0);
        P.arcs.push(arc);
      }

      P.gem = add(EG.coreLarge, basicGlow(0xe8fbff), 0, 0.95, 0); P.gem.scale.setScalar(0.95); P.gem.add(glow(0x7ad7ff, 3.2, 0.8));
      P.hour = new THREE.Mesh(handGeo, beamMat(0xffc04d)); P.hour.position.y = 0.5; P.hour.scale.set(2, 1, R); m.add(P.hour); mats.push(P.hour.material);
      P.min = new THREE.Mesh(handGeo, beamMat(0x6ef0ff)); P.min.position.y = 0.55; P.min.scale.set(0.75, 1, R); m.add(P.min); mats.push(P.min.material);
      P.hour.material.uniforms.uFire.value = 0.85; P.min.material.uniforms.uFire.value = 0.9;
      inner.add(glow(0x7ad7ff, 7.2, 0.28)); break;
    }
    case 'bubble': {
      mat.dispose(); mats.length = 0; mat = fresnelMat(0x8fd8ff, 2.0, 0.75); mats.push(mat);
      P.b = add(EG.bubble, mat);
      const fill = new THREE.MeshBasicMaterial({ color: 0x6fb8ff, transparent: true, opacity: 0.07, depthWrite: false });
      mats.push(fill); add(EG.bubble, fill).scale.setScalar(0.98); break;
    }
    case 'dhead': {
      // ĐỢT 90 — RỒNG PLASMA (Celestial Void Wyrm — Đầu Rồng Vảy Óng Ánh, Sừng Hươu Cong & Râu Rồng Mượt!)
      const G = _EA ? _EA.geo : null, TX = _EA ? _EA.tex : null;
      const scaleM = paintedMat(TX ? TX.dragonScales : null, 0xffb8f5, {
        bumpMap: TX ? TX.scaleBump : null, bumpScale: 0.1,
        emissive: 0x991882, emissiveIntensity: 0.34, metalness: 0.55, roughness: 0.26
      });
      const hornM = paintedMat(TX ? TX.goldFiligree : null, 0xfff0c8, { emissive: 0x805514, emissiveIntensity: 0.32, metalness: 0.75, roughness: 0.24 });
      const em = basicGlow(0xfff4c8);
      const maneM = basicGlow(0xff4fd8, 0.9);
      mats.push(scaleM, hornM, em, maneM);

      // Đầu Rồng thuôn mượt phủ vảy (dragonHead) + Hàm dưới cử động (P.jaw)
      const h = add(G ? G.dragonHead : EG.dhead, scaleM); h.scale.set(1.08, 0.78, 1.15);
      const brow = add(G ? G.pauldron : EG.armorPlate, scaleM, 0, 0.42, 0.1); brow.scale.set(1.25, 0.65, 1.35);
      P.jaw = new THREE.Group(); P.jaw.position.set(0, -0.25, 0.2); inner.add(P.jaw);
      const jawMesh = add(G ? G.dragonHead : EG.dhead, scaleM, 0, -0.08, 0.42, P.jaw); jawMesh.scale.set(0.72, 0.38, 0.78);

      // 4 Sừng Rồng uốn cong hữu cơ (curvedHorn) + Đôi mắt rồng phát sáng
      for (const sx of [-1, 1]) {
        const hn1 = add(G ? G.curvedHorn : EG.horn, hornM, sx * 0.42, 0.42, -0.45);
        hn1.scale.set(1.25, 1.35, 1.25); hn1.rotation.y = sx < 0 ? Math.PI : 0;
        const hn2 = add(G ? G.curvedHorn : EG.horn, maneM, sx * 0.65, 0.18, -0.68);
        hn2.scale.set(0.85, 0.95, 0.85); hn2.rotation.y = sx < 0 ? Math.PI : 0;
        const eye = add(EG.eye, em, sx * 0.46, 0.24, 0.82); eye.scale.set(1.4, 0.85, 1.4); eye.add(glow(0xff3fd0, 1.4, 0.85));
      }
      // Đôi Râu Rồng uốn lượn mềm mại (TubeGeometry whisker)
      P.whiskers = [];
      for (const sx of [-1, 1]) {
        const wg = new THREE.Group(); wg.position.set(sx * 0.48, 0.02, 1.15); inner.add(wg);
        const w1 = add(G ? G.whisker : EG.stem, maneM, 0, 0, 0, wg);
        if (sx < 0) w1.scale.x = -1;
        P.whiskers.push(wg);
      }
      P.glow = glow(0xff3fd0, 4.8, 0.45, true); inner.add(P.glow); mats.push(P.glow.material); break;
    }
    case 'dseg': {
      // Đốt thân Rồng thuôn mượt phủ vảy óng ánh + Vây lưng uốn cong
      const G = _EA ? _EA.geo : null, TX = _EA ? _EA.tex : null;
      mat.dispose(); mats.length = 0;
      mat = paintedMat(TX ? TX.dragonScales : null, 0xd89eff, {
        bumpMap: TX ? TX.scaleBump : null, bumpScale: 0.1,
        emissive: 0x6b22b8, emissiveIntensity: 0.36, metalness: 0.55, roughness: 0.28
      });
      const finM = basicGlow(0xff6bd6, 0.92);
      mats.push(mat, finM);
      add(G ? G.dragonSeg : EG.dseg, mat).scale.set(1.12, 0.95, 1.15);
      const dorsal = add(G ? G.curvedHorn : EG.dspike, finM, 0, 0.58, 0.15);
      dorsal.scale.set(0.65, 0.72, 0.65); dorsal.rotation.y = Math.PI / 2;
      for (const sx of [-1, 1]) {
        const sp = add(G ? G.pauldron : EG.dspike, mat, sx * 0.52, 0.25, 0);
        sp.scale.set(0.75, 0.55, 0.85); sp.rotation.z = sx * -0.85;
      }
      inner.add(glow(0xb07bff, 2.3, 0.38)); break;
    }
    case 'mine': {
      const b = add(EG.mine, mat); b.add(edgeLines(EG.mine, 0xff8899));
      for (let i = 0; i < 8; i++) {
        const sp = add(EG.mspike, mat); const a = i * TAU / 8;
        sp.position.set(Math.sin(a) * 0.42, i % 2 ? 0.15 : -0.1, Math.cos(a) * 0.42);
        sp.lookAt(sp.position.x * 3, sp.position.y * 3, sp.position.z * 3); sp.rotateX(Math.PI / 2);
      }
      P.glow = glow(0xff3355, 2.2, 0.9, true); inner.add(P.glow); mats.push(P.glow.material); break;
    }
  }
  m.scale.setScalar(0.01);
  scene.add(m);
  return { m, inner, mat, mats, P, fade, baseEI: mat.emissiveIntensity || 0 };
}

function disposeEnemy(e) {
  scene.remove(e.m);
  if (e.P && e.P.ringM) scene.remove(e.P.ringM);
  for (const m of e.mats) m.dispose();
}

function animEnemy(e, dt) {
  const P = e.P, t = tAll + (e.id % 17);
  if (e.punch > 0) { e.punch = Math.max(0, e.punch - dt * 7); }
  const pk = (1 + (e.punch || 0) * 0.14) * (e.type === 'note' ? 1.35 : 1);
  e.inner.scale.setScalar(pk);
  if (e.mat && e.mat.emissiveIntensity !== undefined && e.type !== 'bubble') {
    const f = (e.flashV || 0);
    e.mat.emissiveIntensity = e.baseEI + f * 2.6;
  }

  // Hiệu ứng luồng lửa động cơ phản lực phụt nhấp nháy theo thời gian thực
  if (P && P.flames && P.flames.length > 0) {
    const fPulse = 1 + 0.28 * Math.sin(t * 32);
    for (let i = 0; i < P.flames.length; i++) {
      P.flames[i].scale.y = fPulse * (1 + 0.14 * Math.sin(t * 45 + i * 2));
    }
  }

  // Vỗ cánh đặc trưng theo ngoại hình từng Boss & từng Map (Dơi vỗ mạnh, Hạc uy nghiêm, Băng rung nhẹ, Quái thường...)
  if (P && P.wings && P.wings.length > 0 && e.type !== 'bee') {
    const isCoreBoss = (e.type === 'ultimate' || e.type === 'boss');
    const st = (P.ultForm && P.ultForm.style !== undefined) ? P.ultForm.style : 4;
    const charging = (e.mode === 'charge' || e.charge > 0);
    const flapSpd = isCoreBoss
      ? ((st === 1 ? 8.8 : st === 2 ? 10.5 : st === 3 ? 5.6 : st === 0 ? 4.4 : 3.8) * (charging ? 1.85 : 1.0))
      : (e.type === 'queen' ? 28 : e.type === 'twinA' || e.type === 'twinB' ? 6 : e.type === 'tank' ? 8 : 22);
    const amp = isCoreBoss
      ? ((st === 1 ? 0.34 : st === 2 ? 0.18 : st === 3 ? 0.24 : st === 0 ? 0.22 : 0.16) * (charging ? 1.35 : 1.0))
      : (e.type === 'twinA' || e.type === 'twinB' ? 0.14 : e.type === 'tank' ? 0.22 : 0.45);
    for (let i = 0; i < P.wings.length; i++) {
      const sideSign = isCoreBoss ? (i < P.wings.length / 2 ? -1 : 1) : (i % 2 === 0 ? 1 : -1);
      P.wings[i].rotation.z = sideSign * (0.14 + Math.sin(t * flapSpd + (i % 3) * 0.45) * amp);
      if (isCoreBoss && charging) {
        // Cụm cánh ép ngược nhẹ ra sau khi lao tới tạo cảm giác lướt gió thật!
        P.wings[i].rotation.y = sideSign * 0.28;
      } else if (isCoreBoss) {
        P.wings[i].rotation.y *= 0.88;
      }
    }
  }

  switch (e.type) {
    case 'shooter':
      if (P.ring) P.ring.rotation.z += dt * 3;
      if (P.sp) P.sp.rotation.y += dt * 3.2;
      break;
    case 'splitter':
      if (P.blobs) P.blobs.forEach((b, i) => b.scale.setScalar(0.85 + 0.1 * Math.sin(t * 5 + i * 2)));
      if (P.sp) P.sp.rotation.y += dt * 2.4;
      break;
    case 'tank':
      if (P.ring) P.ring.rotation.z += dt * 1.8;
      break;
    case 'lancer':
      if (P.chargeRing) {
        P.chargeRing.rotation.z += dt * (e.st === 1 ? 14 : 3.5);
        P.chargeRing.scale.setScalar(e.st === 1 ? (0.78 + 0.22 * Math.sin(t * 28)) : 0.55);
      }
      break;
    case 'sniper':
      if (P.ring) P.ring.rotation.z += dt * (e.st === 1 ? 10 : 2.5);
      if (P.sp) P.sp.rotation.z -= dt * (e.st === 1 ? 7 : 2.2);
      break;
    case 'bomber':
      if (P.bombCore) P.bombCore.scale.setScalar((P.bombCore.userData && P.bombCore.userData.baseS ? P.bombCore.userData.baseS : 0.58) * (1 + 0.16 * Math.sin(t * 14)));
      if (P.sp) P.sp.rotation.y += dt * 4.2;
      if (P.ring) P.ring.scale.setScalar(0.88 + 0.22 * Math.sin(t * 12));
      break;
    case 'shielder':
      if (P.frontShield && P.frontShield.material) {
        P.frontShield.material.opacity = 0.54 + 0.14 * Math.sin(t * 6);
      }
      break;
    case 'healer':
      if (P.sp) P.sp.rotation.y += dt * 2.8;
      if (P.ring) { P.ring.rotation.z -= dt * 2.2; P.ring.scale.setScalar(1.0 + 0.12 * Math.sin(t * 5)); }
      break;
    case 'boss': case 'ultimate': {
      const st = (P.ultForm && P.ultForm.style !== undefined) ? P.ultForm.style : 4;
      const rush = (e.mode === 'charge' || e.charge > 0) ? 2.4 : (e.mode === 'spiral' ? 1.8 : 1.0);
      P.shell.rotation.y += dt * 0.7 * rush; P.shell.rotation.x += dt * 0.3 * rush;
      P.sats.rotation.y += dt * (st === 1 ? 2.2 : st === 2 ? -1.8 : 1.5) * rush;
      if (P.core) P.core.rotation.y += dt * (st === 0 ? 1.6 : 0.9) * rush;
      if (P.ringM) { P.ringM.position.set(e.m.position.x, 0.3, e.m.position.z); P.ringM.rotation.z += dt * 1.5 * rush; P.ringM.visible = e.m.visible; }
      if (P.ring2) P.ring2.rotation.y -= dt * 2.0 * rush;
      if (P.ophanim) { P.ophanim.rotation.x += dt * 1.1 * rush; P.ophanim.rotation.y += dt * 0.85 * rush; }
      if (P.extraSpin) {
        if (st === 2) P.extraSpin.rotation.y += dt * 1.45 * rush; // Bông tuyết 6 cánh xoay ngang mặt hồ!
        else P.extraSpin.rotation.z += dt * (e.type === 'ultimate' && (e.st || 1) === 3 ? 2.2 : 1.15) * rush;
      }
      if (P.tails && P.tails.length) {
        for (let i = 0; i < P.tails.length; i++) {
          P.tails[i].rotation.x = 0.24 + Math.sin(t * (4.2 * rush) + i * 0.7) * 0.26;
        }
      }
      if (e.type === 'ultimate') {
        const ph = e.st || 1;
        const pCols = (P.ultForm && P.ultForm.phaseCols) ? P.ultForm.phaseCols : [0xff2a7a, 0xffc04d, 0xff2020];
        e.mat.emissive.setHex(pCols[Math.min(2, ph - 1)]);
        P.shell.material.opacity = e.inv ? 0.72 : 0.38;
      }
      break;
    }
    case 'queen': {
      const op = e.stV = (e.stV || 0) + ((e.st ? 1 : 0) - (e.stV || 0)) * Math.min(1, dt * 6);
      P.plates.forEach(p => { p.position.z = 1.35 + op * 0.95; p.rotation.x = -op * 0.55; });
      P.core.scale.setScalar(1.3 + op * 0.8 + Math.sin(t * 8) * 0.1 * op); e.inner.rotation.y += dt * 0.3; break;
    }
    case 'bee': P.wings.forEach((w, i) => w.rotation.z = Math.sin(t * 40 + i * Math.PI) * 0.6); break;
    case 'egg': {
      const a = e.a || 0;
      P.glow.scale.setScalar(1.4 + a * 1.8 + Math.sin(t * (6 + a * 20)) * 0.3 * a);
      P.glow.material.opacity = 0.5 + a * 0.5;
      e.inner.rotation.z = Math.sin(t * (4 + a * 30)) * 0.08 * a; break;
    }
    case 'golem':
      P.chunks.rotation.y += dt * 0.8;
      P.core.scale.setScalar(1.25 + Math.sin(t * 3.5) * 0.18);
      if (P.fists) P.fists.forEach((f, i) => { f.position.y = -0.15 + Math.sin(t * 3.2 + i * Math.PI) * 0.38; });
      e.inner.rotation.y += dt * 0.25; break;
    case 'hole': {
      P.diskMat.uniforms.uT.value = tAll;
      const s = e.stV = (e.stV || 0) + ((e.st ? 1 : 0) - (e.stV || 0)) * Math.min(1, dt * 4);
      P.diskMat.uniforms.uS.value = s; P.disk.rotation.z += dt * (1 + s * 3);
      if (P.claws) { P.claws.rotation.y -= dt * (0.5 + s * 1.4); P.claws.scale.setScalar(1 + s * 0.22); }
      P.glow.material.color.setHex(e.st ? 0xff5a3a : 0x9a4dff);
      P.glow.scale.setScalar(6.5 + Math.sin(t * 3) * 0.7 + s * 2.5); break;
    }
    case 'twinA': case 'twinB': {
      const down = e.st === 1; const op = down ? 0.25 + 0.15 * Math.sin(t * 20) : 1;
      for (const [m, b] of e.fade) m.opacity = b * op;
      P.mirror.visible = !down; P.mglow.visible = !down; e.inner.rotation.y = 0; break;
    }
    case 'maestro': {
      P.staffs.forEach((s, i) => { s.rotation.z += dt * (0.4 + i * 0.3) * (i % 2 ? -1 : 1); s.scale.setScalar((1 + i * 0.14) * (1 + Math.sin(t * 6.1) * 0.03)); });
      if (P.batons) P.batons.forEach((b, i) => { b.rotation.z = (i ? -1 : 1) * (0.4 + Math.sin(t * 6.1 + i) * 0.55); });
      const v = e.st === 1;
      e.mat.emissive.setHex(v ? (Math.sin(t * 14) > 0 ? 0xff5a5a : 0xffffff) : 0xffc040);
      P.glow.material.color.setHex(v ? 0xff5a5a : 0xffc040);
      P.clef.position.y = Math.sin(t * 2) * 0.15; break;
    }
    case 'note': {
      const c = NOTE_COLS[(e.a | 0) % 4];
      e.mat.emissive.setHex(c); P.glow.material.color.setHex(c);
      e.inner.rotation.y = Math.sin(t * 2) * 0.4; e.inner.position.y = Math.sin(t * 3) * 0.25; break;
    }
    case 'ghost': case 'decoy': {
      const vis = e.type === 'decoy' ? 0.42 : (e.a === undefined ? 1 : e.a);
      for (const [m, b] of e.fade) m.opacity = b * vis;
      if (P.scythe) P.scythe.rotation.z = Math.sin(t * 2.8) * 0.22;
      e.inner.position.y = Math.sin(t * 2.5) * 0.25; e.inner.rotation.z = Math.sin(t * 1.7) * 0.08; break;
    }
    case 'thief':
      P.fingers.forEach(([g, g2], i) => { const c = 0.25 + 0.25 * Math.sin(t * 4 + i * 0.6); g.rotation.x = c; g2.rotation.x = c * 1.2; });
      P.thumb.rotation.x = 0.3 + 0.2 * Math.sin(t * 4);
      if (P.lootRing) P.lootRing.rotation.z += dt * 2.2; break;
    case 'clock':
      P.hour.rotation.y = e.a || 0; P.min.rotation.y = e.b || 0;
      P.hour.material.uniforms.uT.value = tAll; P.min.material.uniforms.uT.value = tAll;
      if (P.gears) P.gears.forEach(gr => { gr.m.rotation.y += dt * gr.spd; });
      if (P.arcs) P.arcs.forEach((ar, i) => { ar.rotation.y += dt * (i ? -0.6 : 0.75); ar.rotation.z += dt * 0.3; });
      P.gem.rotation.y += dt * 2; P.hour.scale.z = P.min.scale.z = RA;
      e.mat.emissiveIntensity = e.st === 1 ? 1.6 : 0.28; break;
    case 'bubble': P.b.scale.setScalar(1 + Math.sin(t * 2) * 0.03); break;
    case 'dhead':
      if (P.jaw) P.jaw.rotation.x = 0.14 + Math.max(0, Math.sin(t * 5)) * 0.22;
      if (P.whiskers) P.whiskers.forEach((w, i) => { w.rotation.y = (i ? -1 : 1) * (0.2 + Math.sin(t * 4.5 + i) * 0.25); });
      break;
    case 'dseg': e.inner.rotation.y += dt * 1.2; break;
    case 'mine':
      P.glow.material.opacity = e.st ? (Math.sin(t * 16) > 0 ? 1 : 0.25) : 0.4;
      P.glow.scale.setScalar(e.st ? 2.6 : 1.8); e.inner.rotation.y += dt * 2; break;
  }
}

function spawnEnemy(type, x, z, spawnT = 0.45, o = {}) {
  const vis = buildEnemy(type);
  vis.m.position.set(x, T[type].y, z);
  const e = new Enemy(type, vis, Object.assign({
    id: ++eSeq,
    ti: TYPES.indexOf(type),
    spawnT,
    spawn0: spawnT
  }, o));

  if (type === 'boss') { e.atkT = 2.5; e.mode = null; e.ang = 0; }
  enemies.push(e);
  const fxCol = T[type].boss ? T[type].col : getBiomeMobColor(type);
  spawnFx(x, z, fxCol, !!T[type].boss);
  return e;
}

function fireE(x, z, a, spd, size = 1, kind = null, col = null) {
  const b = EB.get();
  b.id = ++ebSeq;
  b.m.position.set(x, 0.96, z);
  const realSpd = spd * (typeof diffCfg === 'function' ? diffCfg().spdMul : 1);
  b.v.set(Math.sin(a) * realSpd, 0, Math.cos(a) * realSpd);
  b.life = 6;
  b.m.rotation.y = a;

  const th = typeof getCurrentTheme === 'function' ? getCurrentTheme() : null;
  const useKind = kind || (th && th.mobBulletKind) || 'orb';
  const useCol = (col !== null && col !== undefined) ? col : ((th && th.mobBulletCol) || 0xff3fa4);
  if (typeof b.setStyle === 'function') {
    b.setStyle(useKind, useCol, size);
  } else {
    b.r = 0.32 * size;
    b.core.scale.set(1.3 * size, 1.3 * size, 2.2 * size);
    b.gl.scale.setScalar(1.7 * size);
  }

  const kindIdx = Math.max(0, EB_KINDS.indexOf(useKind));
  if (typeof q === 'function') q(['eb', b.id, r2(x), r2(z), r2(b.v.x), r2(b.v.z), r2(size), kindIdx, useCol]);
}
