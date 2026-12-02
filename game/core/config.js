/* ==========================================================================
   ReChoice - js/core/config.js
   Cấu hình trò chơi, Hằng số, Lớp Phi thuyền, Tiện ích Toán học & LocalStorage
   ========================================================================== */
'use strict';

// Tiện ích DOM & Toán học
const $ = id => document.getElementById(id);
const V3 = THREE.Vector3;
const TAU = Math.PI * 2;
const rnd = (a, b) => a + Math.random() * (b - a);
const r2 = v => Math.round(v * 100) / 100;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lighten = (c, k) => new THREE.Color(c).lerp(new THREE.Color(0xffffff), k);
const darken = (c, k) => new THREE.Color(c).multiplyScalar(k);
const cleanText = (s, n) => String(s || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, n);
const cleanName = n => String(n || '').trim().slice(0, 14) || 'Phi công';
const fmt = n => Math.floor(n).toLocaleString('vi-VN');

// Đấu trường
const R = 30;               // Bán kính đấu trường mặc định
let RA = R;                 // Bán kính hiện tại (boss cuối có thể thu hẹp)
let tAll = 0;               // Tổng thời gian chạy

// Màu tàu phi thuyền người chơi
const SHIP_COLORS = [
  [0xffb547, 0xff7a1f],     // Vàng Cam
  [0x2fe0d0, 0x0fa8a0],     // Xanh Ngọc
  [0xa07bff, 0x6a3dff],     // Tím Laze
  [0xff6b9a, 0xe0306a]      // Hồng Neon
];
const CSS_COLORS = ['#ffb547', '#2fe0d0', '#a07bff', '#ff6b9a'];

/* ---------- Bảng Màu Tùy Chọn Phi Thuyền (Neon Sci-Fi Palettes) ---------- */
const CUSTOM_PALETTES = [
  { name: 'Cyber Gold',  c: 0xffb547, em: 0xff7a1f, css: '#ffb547' },
  { name: 'Neon Cyan',   c: 0x2fe0d0, em: 0x0fa8a0, css: '#2fe0d0' },
  { name: 'Hyper Pink',  c: 0xff3fa4, em: 0xe0207a, css: '#ff3fa4' },
  { name: 'Void Purple', c: 0x9a7bff, em: 0x6a3dff, css: '#9a7bff' },
  { name: 'Acid Lime',   c: 0x39ff14, em: 0x10cc00, css: '#39ff14' },
  { name: 'Inferno Red', c: 0xff3344, em: 0xcc1122, css: '#ff3344' },
  { name: 'Nova White',  c: 0xe8f4ff, em: 0x88bbff, css: '#e8f4ff' }
];

let selectedColorIdx = 0;
try {
  const savedCol = localStorage.getItem('rechoice_color');
  if (savedCol !== null && !isNaN(+savedCol)) selectedColorIdx = clamp(+savedCol, 0, CUSTOM_PALETTES.length - 1);
} catch (e) {}

function getShipColor(slot, isLocal = false) {
  if (isLocal && CUSTOM_PALETTES[selectedColorIdx]) {
    const pal = CUSTOM_PALETTES[selectedColorIdx];
    return [pal.c, pal.em];
  }
  return SHIP_COLORS[slot % 4];
}

/* ---------- Hệ thống Lớp Phi Thuyền (Ship Classes) ---------- */
const SHIP_CLASSES = {
  striker: {
    id: 'striker',
    name: 'Tiên Phong',
    badge: 'Xuyên giáp · Lôi thần',
    desc: 'Khí động học siêu âm, hỏa lực ổn định. Tích hợp sẵn đạn xuyên giáp (+1 xuyên địch).',
    ultName: 'BÃO TỐ LÔI ĐÌNH',
    ultBadge: 'Thunderstorm Judgment',
    ultDesc: 'Bung cánh thiên thần lôi quang. Phóng 2 cột Lôi Quang khổng lồ kèm bão đạn lông vũ điện từ và chuỗi sét diện rộng trong 6s.',
    stats: { hp: 100, maxHp: 100, speed: 9.0, dmg: 10, rate: 5.8, multi: 1, pierce: 1, dashCd: 1.5, crit: 0.05, boom: 0, bsize: 1.0, drones: 0 }
  },
  colossus: {
    id: 'colossus',
    name: 'Thiết Giáp',
    badge: 'Pháo đài · Nhiệt hạch',
    desc: 'Thân tàu bọc giáp Titan dày bản (+50 giáp). Đạn cỡ lớn gây nổ diện rộng, nhưng di chuyển đầm hơn.',
    ultName: 'TẬN THẾ NHIỆT HẠCH',
    ultBadge: 'Supernova Cataclysm',
    ultDesc: 'Bung cánh giáp Titan bất tử. Liên tục kích nổ sóng xung kích Supernova toàn bản đồ và phóng bão đạn đại bác nổ 360° trong 6s.',
    stats: { hp: 150, maxHp: 150, speed: 7.2, dmg: 14, rate: 4.2, multi: 1, pierce: 0, dashCd: 1.8, crit: 0.05, boom: 1, bsize: 1.35, drones: 0 }
  },
  phantom: {
    id: 'phantom',
    name: 'Bóng Ma',
    badge: 'Băng Phong · Chí mạng',
    desc: 'Tốc độ lướt cực nhanh (0.9s hồi). 25% tỉ lệ bạo kích gây x2.5 sát thương.',
    ultName: 'BĂNG PHONG TUYỆT KỸ',
    ultBadge: 'Glacial Mirage Storm',
    ultDesc: 'Bung cánh pha lê Băng Phong. Khai hỏa 2 cột Hàn Băng Laser cực đại cùng bão lông vũ pha lê uốn lượn, làm chậm kẻ địch và 100% chí mạng trong 6s.',
    stats: { hp: 75, maxHp: 75, speed: 11.5, dmg: 9, rate: 5.5, multi: 1, pierce: 0, dashCd: 0.9, crit: 0.25, boom: 0, bsize: 0.95, drones: 0 }
  },
  dronemaster: {
    id: 'dronemaster',
    name: 'Chỉ Huy Drone',
    badge: 'Dực thủ · Bão Laser',
    desc: 'Được hộ tống bởi 2 Vệ Tinh Trợ Chiến (Wingmen) thông minh tự động bay lượn và bắn tỉa kẻ địch gần nhất.',
    ultName: 'MA TRẬN HỦY DIỆT',
    ultBadge: 'Omega Orbital Matrix',
    ultDesc: 'Bung cánh thiên thần lượng tử. Triệu hồi 6 cột Laser Vệ Tinh khổng lồ xoay 360° quanh tàu, càn quét sạch toàn bộ sàn đấu trong 6s.',
    stats: { hp: 90, maxHp: 90, speed: 8.8, dmg: 10, rate: 5.0, multi: 1, pierce: 0, dashCd: 1.5, crit: 0.05, boom: 0, bsize: 1.0, drones: 2 }
  }
};

let selectedClass = 'striker';
try {
  const sc = localStorage.getItem('rechoice-ship-class');
  if (sc && SHIP_CLASSES[sc]) selectedClass = sc;
} catch (e) {}

/* ---------- Hệ Thống 4 Cấp Độ Khó (Difficulty System) ---------- */
const DIFFICULTIES = {
  easy: {
    id: 'easy',
    name: 'DỄ',
    badge: '🟢 DỄ',
    desc: 'Quái máu ít (-25%), sát thương thấp (-30%), đạn chậm, rơi buff dồi dào, diệt Boss nhận Lõi',
    hpMul: 0.75,
    dmgMul: 0.70,
    spdMul: 0.80,
    spawnMul: 0.80,
    fireRateMul: 0.85,
    scoreMul: 0.80,
    bossCore: true,
    normalDropRate: 0.045,
    tankDropRate: 0.30,
    bossDropRate: 0.80,
    bossHealRate: 0.55,
    waveHeal: 15,
    bossClearHeal: 50,
    color: '#2fe0d0'
  },
  normal: {
    id: 'normal',
    name: 'VỪA',
    badge: '🟡 TRUNG BÌNH',
    desc: 'Cân bằng chuẩn: Giảm tỷ lệ rơi buff hỗ trợ, quái arcade, diệt Boss nhận Lõi',
    hpMul: 1.0,
    dmgMul: 1.0,
    spdMul: 1.0,
    spawnMul: 1.0,
    fireRateMul: 1.0,
    scoreMul: 1.0,
    bossCore: true,
    normalDropRate: 0.010,
    tankDropRate: 0.10,
    bossDropRate: 0.65,
    bossHealRate: 0.25,
    waveHeal: 10,
    bossClearHeal: 35,
    color: '#ffb547'
  },
  hard: {
    id: 'hard',
    name: 'KHÓ',
    badge: '🟠 KHÓ',
    desc: 'Thử thách: Máu +65%, Dame +55%, quái nhanh & bão đạn, rơi ít buff, DIỆT BOSS KHÔNG NHẬN LÕI',
    hpMul: 1.65,
    dmgMul: 1.55,
    spdMul: 1.20,
    spawnMul: 1.35,
    fireRateMul: 1.25,
    scoreMul: 1.60,
    bossCore: false,
    normalDropRate: 0.0045,
    tankDropRate: 0.05,
    bossDropRate: 0.35,
    bossHealRate: 0.10,
    waveHeal: 5,
    bossClearHeal: 15,
    color: '#ff7a1f'
  },
  nightmare: {
    id: 'nightmare',
    name: 'SIÊU KHÓ',
    badge: '🔴 SIÊU KHÓ',
    desc: 'Ác mộng: Máu +150%, Dame +125%, bão đạn xé gió, rơi buff cực hiếm, DIỆT BOSS KHÔNG NHẬN LÕI',
    hpMul: 2.50,
    dmgMul: 2.25,
    spdMul: 1.40,
    spawnMul: 1.65,
    fireRateMul: 1.50,
    scoreMul: 2.50,
    bossCore: false,
    normalDropRate: 0.0015,
    tankDropRate: 0.02,
    bossDropRate: 0.20,
    bossHealRate: 0.0,
    waveHeal: 2,
    bossClearHeal: 5,
    color: '#ff3344'
  }
};

// Cấu hình độ khó cố định riêng cho Chế Độ Vô Tận (Endless): đúng trung điểm giữa VỪA và KHÓ
const ENDLESS_DIFF = {
  id: 'endless',
  name: 'VÔ TẬN',
  badge: '♾️ VÔ TẬN (VỪA–KHÓ)',
  desc: 'Độ khó chuẩn Vô Tận (nằm giữa Vừa và Khó): Máu +32%, Dame +28%, tốc độ & mật độ tăng nhẹ, diệt Boss nhận Lõi',
  hpMul: 1.32,
  dmgMul: 1.28,
  spdMul: 1.10,
  spawnMul: 1.18,
  fireRateMul: 1.12,
  scoreMul: 1.30,
  bossCore: true,
  normalDropRate: 0.0075,
  tankDropRate: 0.08,
  bossDropRate: 0.50,
  bossHealRate: 0.18,
  waveHeal: 8,
  bossClearHeal: 25,
  color: '#ff9a3d'
};

let currentDifficulty = 'normal';
try {
  const sd = localStorage.getItem('rechoice-difficulty');
  if (sd && DIFFICULTIES[sd]) currentDifficulty = sd;
} catch (e) {}

// Tách biệt hoàn toàn độ khó khỏi Vô Tận (Endless): chỉ Chế độ Chiến Dịch 100 màn mới dùng độ khó người chơi chọn;
// Endless luôn chạy theo mức cân bằng cố định giữa Vừa và Khó (ENDLESS_DIFF), vẫn áp dụng cơ chế tăng máu hậu Đợt 10.
const diffCfg = () => {
  const activeMode = (typeof G !== 'undefined' && G && G.mode)
    ? G.mode
    : (typeof selectedGameMode !== 'undefined' ? selectedGameMode : 'campaign');
  if (activeMode !== 'campaign') return ENDLESS_DIFF;
  return DIFFICULTIES[currentDifficulty] || DIFFICULTIES.normal;
};

// Trạng thái vòng đời game
const STATES = ['menu', 'lobby', 'play', 'levelup', 'shop', 'victory', 'dying', 'over', 'pause'];
let state = 'menu';
let ovl = false;            // Overlay menu khi đang chơi online

/* ---------- Chế Độ Chơi (Chiến Dịch 100 Màn vs Vô Tận Endless) & Mở Khóa Độ Khó ---------- */
const CAMPAIGN_MAX_WAVE = 100;
let selectedGameMode = 'campaign'; // 'campaign' (100 màn + tiền/shop/gacha) | 'endless' (lối chơi XP vô tận cũ)
try {
  const sm = localStorage.getItem('rechoice-game-mode');
  if (sm === 'campaign' || sm === 'endless') selectedGameMode = sm;
} catch (e) {}

const DIFF_ORDER = ['easy', 'normal', 'hard', 'nightmare'];
let unlockedCampaignDiffs = ['easy', 'normal'];
try {
  const rawU = localStorage.getItem('rechoice-unlocked-diffs');
  if (rawU) {
    const arr = JSON.parse(rawU);
    if (Array.isArray(arr)) {
      unlockedCampaignDiffs = Array.from(new Set(['easy', 'normal', ...arr.filter(d => DIFFICULTIES[d])]));
    }
  }
} catch (e) {}

function isDifficultyUnlocked(diffId, mode = selectedGameMode) {
  if (mode !== 'campaign') return false; // Chỉ Chiến Dịch 100 màn mới chọn độ khó
  return unlockedCampaignDiffs.includes(diffId);
}

function unlockNextCampaignDifficulty(clearedDiffId) {
  let unlockedNew = null;
  if ((clearedDiffId === 'easy' || clearedDiffId === 'normal') && !unlockedCampaignDiffs.includes('hard')) {
    unlockedCampaignDiffs.push('hard');
    unlockedNew = 'hard';
  } else if (clearedDiffId === 'hard' && !unlockedCampaignDiffs.includes('nightmare')) {
    unlockedCampaignDiffs.push('nightmare');
    unlockedNew = 'nightmare';
  }
  if (unlockedNew) {
    try { localStorage.setItem('rechoice-unlocked-diffs', JSON.stringify(unlockedCampaignDiffs)); } catch (e) {}
  }
  return unlockedNew;
}

function getDiffUnlockHint(diffId) {
  if (diffId === 'hard') return '🔒 Vượt Màn 100 ở DỄ hoặc VỪA trong Chiến Dịch để mở khóa KHÓ';
  if (diffId === 'nightmare') return '🔒 Vượt Màn 100 ở độ khó KHÓ trong Chiến Dịch để mở khóa SIÊU KHÓ';
  return '';
}

function createDefaultMods() {
  return {
    dmgMul: 1,
    spdMul: 1,
    rateMul: 1,
    critAdd: 0,
    maxHpAdd: 0,
    regenAdd: 0,
    dashCdMul: 1,
    goldMul: 1,
    itemDropMul: 1,
    rerollDisc: 0,
    enemyCountMul: 1,
    enemyDmgMul: 1,
    enemySpdMul: 1,
    enemyHpMul: 1,
    enemyFireMul: 1,
    gachaStreakKind: null,
    gachaStreak: 0,
    buffs: [],
    debuffs: []
  };
}

function isCampaignRun() {
  return !!(typeof G !== 'undefined' && G && G.mode === 'campaign');
}

// Thông tin phòng chơi & mạng
const NET = {
  mode: 'solo',             // 'solo' | 'host' | 'guest'
  running: false,
  roster: [],
  code: null,
  hostId: null,
  myId: 'me',
  sendT: 0
};
const isHost = () => NET.mode === 'solo' || NET.mode === 'host';
const online = () => NET.mode !== 'solo';

// Cài đặt & Lưu trữ cục bộ (LocalStorage)
const KEY = {
  best: 'rechoice-best',
  name: 'rechoice-name',
  set: 'rechoice-settings',
  board: 'rechoice-board',
  class: 'rechoice-ship-class'
};
const lsGet = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };

if (lsGet('voidcore-best') && !lsGet(KEY.best)) lsSet(KEY.best, lsGet('voidcore-best'));
if (lsGet('voidcore-name') && !lsGet(KEY.name)) lsSet(KEY.name, lsGet('voidcore-name'));

const isMobileUA = /Android|iPhone|iPad|iPod|Mobile|FBAN|FBAV|Messenger|Zalo/i.test((typeof navigator !== 'undefined' && navigator.userAgent) || '');
const coarse = (typeof matchMedia === 'function' && (matchMedia('(pointer:coarse)').matches || matchMedia('(hover:none)').matches))
  || (typeof window !== 'undefined' && 'ontouchstart' in window)
  || (typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0 && isMobileUA);
let isTouch = coarse;
let autoFire = false;

// Tự động nhận diện phần cứng đồ họa (iGPU / Card Onboard / Mobile GPU vs dGPU / Card rời)
function detectGPUHardware() {
  let isIGPU = isMobileUA;
  let gpuName = isMobileUA ? 'Mobile GPU' : 'Card tích hợp (iGPU)';
  try {
    const testCanvas = document.createElement('canvas');
    const gl = testCanvas.getContext('webgl') || testCanvas.getContext('experimental-webgl');
    if (gl) {
      const dbg = gl.getExtension('WEBGL_debug_renderer_info');
      if (dbg) {
        gpuName = gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || gpuName;
        const igpuKeywords = [
          /intel/i, /uhd/i, /hd graphics/i, /iris/i, /mali/i, /adreno/i, /apple\s*gpu/i,
          /powervr/i, /microsoft basic/i, /swiftshader/i, /llvmpipe/i,
          /radeon.*graphics/i, /radeon.*vega/i, /geforce.*m\b/i
        ];
        const isDiscrete = /rtx|gtx\s*(1[0-9]{3}|20[0-9]{2}|30[0-9]{2}|40[0-9]{2}|9[5-9]0)|radeon\s*rx/i.test(gpuName);
        if (!isDiscrete && (isMobileUA || igpuKeywords.some(rx => rx.test(gpuName)) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4))) {
          isIGPU = true;
        }
      }
    }
  } catch (e) {
    isIGPU = true;
  }
  return { isIGPU, gpuName };
}

const GPU_INFO = detectGPUHardware();
const isIGPU = GPU_INFO.isIGPU;

// Mặc định tự động chọn cấu hình phù hợp với phần cứng máy (Mobile/WebView ưu tiên 'low' mượt 60 FPS)
const defaultQuality = (isIGPU || coarse) ? 'low' : 'high';

const SET = Object.assign(
  { music: 60, sfx: 80, quality: defaultQuality, shake: 1, nums: 1, rumble: 1, aimAssist: 1 },
  (() => { try { return JSON.parse(lsGet(KEY.set) || '{}'); } catch (e) { return {}; } })()
);
const saveSet = () => lsSet(KEY.set, JSON.stringify(SET));

const QUAL = {
  potato: {
    label: 'Siêu mượt: 0.75x phân giải · Tắt bóng, Bump, chi tiết phụ & hậu kỳ',
    pr: 0.75,
    bloom: false,
    bloomStrength: 0,
    post: false,
    pMul: 0.3,
    trail: false,
    debris: 0.2,
    pMax: 900,
    simpleFloor: true,
    edgeLines: false,
    pbrLevel: 0,      // 0: màu nền tối ưu, 1: Color Map, 2: +Bump, 3: +Roughness + Anisotropy
    shadows: false,
    detailLevel: 0,   // 0: kiến trúc chính, 1: +đèn/đá, 2: +chi tiết nhỏ, 3: +toàn bộ chi tiết
    zoneFx: false,    // Tắt sương mù tầng, cực quang, dơi, tia sáng
    dustRatio: 0.0,   // Tắt hạt thời tiết
    rimLight: false,
    plight: false
  },
  low: {
    label: 'Thấp: 1.0x phân giải · Vân đá/băng cơ bản · Hạt thời tiết 35% · Tắt bóng & Bloom',
    pr: 1.0,
    bloom: false,
    bloomStrength: 0,
    post: false,
    pMul: 0.5,
    trail: false,
    debris: 0.4,
    pMax: 1600,
    simpleFloor: true,
    edgeLines: false,
    pbrLevel: 1,
    shadows: false,
    detailLevel: 1,
    zoneFx: false,
    dustRatio: 0.35,
    rimLight: false,
    plight: true
  },
  mid: {
    label: 'Vừa: 1.25x phân giải · Nổi khối Bump 3D · Chi tiết map & hiệu ứng khu vực · Bloom nhẹ',
    pr: Math.min(1.25, typeof devicePixelRatio !== 'undefined' ? devicePixelRatio : 1),
    bloom: true,
    bloomStrength: 0.24,
    bloomRadius: 0.30,
    bloomThreshold: 0.86,
    post: true,
    pMul: 0.78,
    trail: true,
    debris: 0.7,
    pMax: 3200,
    simpleFloor: false,
    edgeLines: true,
    pbrLevel: 2,
    shadows: false,
    detailLevel: 2,
    zoneFx: true,
    dustRatio: 0.7,
    rimLight: true,
    plight: true
  },
  high: {
    label: 'Cao: Full PBR + Phản xạ + Đổ bóng 3D thật · Đầy đủ chi tiết nhỏ, hiệu ứng khu vực & Bloom cân bằng',
    pr: Math.min(2.0, typeof devicePixelRatio !== 'undefined' ? devicePixelRatio : 1),
    bloom: true,
    bloomStrength: 0.34,
    bloomRadius: 0.34,
    bloomThreshold: 0.84,
    post: true,
    pMul: 1.0,
    trail: true,
    debris: 1.0,
    pMax: 5000,
    simpleFloor: false,
    edgeLines: true,
    pbrLevel: 3,
    shadows: true,
    detailLevel: 3,
    zoneFx: true,
    dustRatio: 1.0,
    rimLight: true,
    plight: true
  }
};
let Q = QUAL[SET.quality] || QUAL.low;

// Tỉ lệ điểm ảnh mục tiêu: giữ nguyên 100% cho PC; tối ưu cân bằng độ nét Retina & 60 FPS ổn định riêng cho Mobile
function isMobilePerf() {
  return (typeof isMobileUA !== 'undefined' && isMobileUA) || (typeof isTouch !== 'undefined' && isTouch);
}

function getTargetPixelRatio(qObj) {
  const dpr = typeof devicePixelRatio !== 'undefined' ? devicePixelRatio : 1;
  const q = qObj || Q || QUAL.low;
  if (isMobilePerf()) {
    const mobCap = q === QUAL.high ? 2.0 : (q === QUAL.mid ? 1.75 : (q === QUAL.low ? 1.45 : 1.1));
    return Math.min(dpr, mobCap);
  }
  return Math.min(dpr, q.pr);
}

const PRACTICE = Math.max(1, Math.min(500, parseInt(new URLSearchParams(location.search).get('dot')) || 1));

function getBest() { return parseInt(lsGet(KEY.best)) || 0; }
function setBest(v) { lsSet(KEY.best, Math.max(getBest(), Math.floor(v))); showBest(); }
function showBest() {
  const b = getBest();
  const t = b ? `KỶ LỤC CỦA BẠN <b>${b.toLocaleString('vi-VN')}</b>` : 'HÃY LẬP KỶ LỤC ĐẦU TIÊN';
  if ($('bestM')) $('bestM').innerHTML = t;
}
