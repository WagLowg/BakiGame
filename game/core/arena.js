/* ==========================================================================
   ReChoice - js/core/arena.js
   5 Bối Cảnh Đấu Trường 3D Thực Tế Phong Cách Touhou:
   - Mặt sàn PBR thật (Color Map + Bump Map + Roughness Map) phản chiếu ánh sáng tàu & trăng/nắng
   - Địa hình đồi núi / thung lũng / hồ băng 3D đắp nổi thật xung quanh đấu trường
   - Bệ đá, 4 lối cầu thang đá cổ, tảng đá rêu, bóng tiếp xúc & kiến trúc 3D đồ sộ
   ========================================================================== */
'use strict';

const ARENA_THEMES = [
  {
    id: 'hakurei',
    style: 0,
    icon: '🌸',
    name: 'Đền Hakurei',
    sub: 'Sân đá đền cổ, núi anh đào & cổng Torii hoàng hôn',
    badge: '🌸 ĐỀN HAKUREI',
    bg: 0x1e0b19,
    fog: 0x240e1f,
    fogDensity: 0.0068,
    hemiSky: 0xffcfb8,
    hemiGround: 0x3b1824,
    sunCol: 0xffcfa0,
    rimCol: 0xff7aa8,
    accent: 0xff5a7a,
    grid: 0xffb85c,
    ring: 0xff4769,
    wallCol: 0xff5577,
    bossWallCol: 0xff1e3c,
    rimStone: 0x5c474d,
    rimTrim: 0xd93048,
    terrainCol: 0x2b1d26,
    terrainEm: 0x12060d,
    dustCol: 0xffa8cc,
    dustCol2: 0xffe4ef,
    dustMode: 0,
    circleCol: '#ff82a4',
    circleCol2: '#ffd480',
    floorRough: 0.84,
    floorMetal: 0.08,
    bumpScale: 0.32,
    skyTop: 0x16071c,
    skyHor: 0x5c2032,
    skyBot: 0x1c0814,
    starAmt: 0.25,
    sunPos: [16, 16, -28],
    sunInt: 0.88,
    hemiInt: 0.58,
    rimPos: [-20, 12, 18],
    rimInt: 0.36,
    mobBulletKind: 'talisman',
    mobBulletCol: 0xff2b8a
  },
  {
    id: 'scarlet',
    style: 1,
    icon: '🩸',
    name: 'Hồng Ma Quán',
    sub: 'Sân đá cẩm thạch Gothic, pháo đài đỏ & trăng máu',
    badge: '🩸 HỒNG MA QUÁN',
    bg: 0x15040a,
    fog: 0x1c060e,
    fogDensity: 0.0072,
    hemiSky: 0xffa4a8,
    hemiGround: 0x2b0a12,
    sunCol: 0xff6e7a,
    rimCol: 0xd9945a,
    accent: 0xe61e4a,
    grid: 0xd94162,
    ring: 0xff294d,
    wallCol: 0xe62045,
    bossWallCol: 0xff0033,
    rimStone: 0x3d242c,
    rimTrim: 0xc91a3c,
    terrainCol: 0x231018,
    terrainEm: 0x100308,
    dustCol: 0xff4d6d,
    dustCol2: 0xffb84d,
    dustMode: 1,
    circleCol: '#ff385c',
    circleCol2: '#ffc478',
    floorRough: 0.58,
    floorMetal: 0.16,
    bumpScale: 0.26,
    skyTop: 0x0b0206,
    skyHor: 0x420818,
    skyBot: 0x120308,
    starAmt: 0.35,
    sunPos: [4, 24, -30],
    sunInt: 0.82,
    hemiInt: 0.48,
    rimPos: [-18, 10, 22],
    rimInt: 0.32,
    mobBulletKind: 'needle',
    mobBulletCol: 0xffcf33
  },
  {
    id: 'hakugyokurou',
    style: 2,
    icon: '❄️',
    name: 'Hồ Sương Tuyết',
    sub: 'Mặt hồ băng rạn nứt, đồi tuyết & Bạch Ngọc Lâu',
    badge: '❄️ HỒ SƯƠNG TUYẾT',
    bg: 0x061020,
    fog: 0x09182e,
    fogDensity: 0.0068,
    hemiSky: 0x8cc6e8,
    hemiGround: 0x10243d,
    sunCol: 0x9fd2f0,
    rimCol: 0x3b9ec9,
    accent: 0x38b6e6,
    grid: 0x5cc4e8,
    ring: 0x38c9eb,
    wallCol: 0x2ba8d9,
    bossWallCol: 0xff3b7f,
    rimStone: 0x233a52,
    rimTrim: 0x38b8e0,
    terrainCol: 0x152840,
    terrainEm: 0x061224,
    dustCol: 0x9cd8f5,
    dustCol2: 0x5cbbe6,
    dustMode: 2,
    circleCol: '#48b8e0',
    circleCol2: '#98d8f0',
    floorRough: 0.58,
    floorMetal: 0.12,
    bumpScale: 0.28,
    skyTop: 0x040b18,
    skyHor: 0x112e4c,
    skyBot: 0x071224,
    starAmt: 0.55,
    sunPos: [-14, 26, -24],
    sunInt: 0.72,
    hemiInt: 0.52,
    rimPos: [20, 12, 18],
    rimInt: 0.30,
    mobBulletKind: 'crystal',
    mobBulletCol: 0xff3d9e
  },
  {
    id: 'bamboo',
    style: 3,
    icon: '🎋',
    name: 'Rừng Trúc Lạc Lối',
    sub: 'Sân đá rêu đọng sương, đồi trúc & trăng rằm vàng',
    badge: '🎋 RỪNG TRÚC LẠC LỐI',
    bg: 0x061912,
    fog: 0x09241b,
    fogDensity: 0.0068,
    hemiSky: 0xbbe8cc,
    hemiGround: 0x102c20,
    sunCol: 0xf5e29a,
    rimCol: 0x3ac98f,
    accent: 0x35d694,
    grid: 0x70eba8,
    ring: 0xffda6b,
    wallCol: 0x3ae09e,
    bossWallCol: 0xff4f6d,
    rimStone: 0x3a4f44,
    rimTrim: 0xe6c35c,
    terrainCol: 0x173828,
    terrainEm: 0x06170f,
    dustCol: 0xd8ff78,
    dustCol2: 0x62ffb8,
    dustMode: 3,
    circleCol: '#ffe280',
    circleCol2: '#52f0b8',
    floorRough: 0.72,
    floorMetal: 0.10,
    bumpScale: 0.36,
    skyTop: 0x030e0a,
    skyHor: 0x123828,
    skyBot: 0x05140e,
    starAmt: 0.45,
    sunPos: [8, 25, -28],
    sunInt: 0.80,
    hemiInt: 0.52,
    rimPos: [-18, 12, 20],
    rimInt: 0.32,
    mobBulletKind: 'flame',
    mobBulletCol: 0xff9422
  },
  {
    id: 'boundary',
    style: 4,
    icon: '🌌',
    name: 'Kết Giới Hư Không',
    sub: 'Đền đá hắc diện thạch, vách đá tím & khe nứt Yukari',
    badge: '🌌 KẾT GIỚI HƯ KHÔNG',
    bg: 0x0b051c,
    fog: 0x100826,
    fogDensity: 0.0066,
    hemiSky: 0xc2aef0,
    hemiGround: 0x1f0e3d,
    sunCol: 0xe6c8ff,
    rimCol: 0x5cc4f0,
    accent: 0xa845ff,
    grid: 0x8a6eff,
    ring: 0xff3fa4,
    wallCol: 0xd946ef,
    bossWallCol: 0xff2a5a,
    rimStone: 0x362454,
    rimTrim: 0xb36bff,
    terrainCol: 0x1f1238,
    terrainEm: 0x0c051c,
    dustCol: 0xc2b0ff,
    dustCol2: 0xff7ae0,
    dustMode: 4,
    circleCol: '#c682ff',
    circleCol2: '#ff5ec0',
    floorRough: 0.62,
    floorMetal: 0.24,
    bumpScale: 0.32,
    skyTop: 0x050212,
    skyHor: 0x2d0e52,
    skyBot: 0x080318,
    starAmt: 0.90,
    sunPos: [14, 26, -20],
    sunInt: 0.78,
    hemiInt: 0.50,
    rimPos: [-20, 14, -18],
    rimInt: 0.40,
    mobBulletKind: 'star',
    mobBulletCol: 0xffe445
  }
];

let selectedArenaMode = 'random';
try {
  const savedArena = localStorage.getItem('rechoice-arena-mode');
  if (savedArena && (savedArena === 'random' || ARENA_THEMES.some(t => t.id === savedArena))) {
    selectedArenaMode = savedArena;
  }
} catch (e) {}

let currentThemeIdx = Math.floor(Math.random() * ARENA_THEMES.length);
function getCurrentTheme() {
  return ARENA_THEMES[currentThemeIdx] || ARENA_THEMES[0];
}

/* ==========================================================================
   HỆ THỐNG SINH VẬT LIỆU PBR THỰC TẾ (Color Map + Bump Map + Roughness Map)
   Mỗi bối cảnh có mặt sân đá / băng / đất rêu thật, phản chiếu ánh đèn tàu 3D!
   ========================================================================== */
function seedRnd(seed) {
  let s = seed | 0;
  return () => {
    s = (s * 1664525 + 1013904223) | 0;
    return ((s >>> 0) % 10000) / 10000;
  };
}

function makeTiledTex(size, repeat, drawFn) {
  const tex = canvasTex(size, drawFn);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  if (tex.repeat && typeof tex.repeat.set === 'function') tex.repeat.set(repeat, repeat);
  return tex;
}

function buildThemePBRMaps(styleIdx) {
  const S = 512;
  const rep = styleIdx === 2 ? 4 : 6;

  // 1. Color Map (Albedos giàu chi tiết, độ sáng vừa phải để đạn luôn nổi bật)
  const map = makeTiledTex(S, rep, (g, s) => {
    const rr = seedRnd(101 + styleIdx * 97);
    if (styleIdx === 0) {
      // Đền Hakurei: Đá lát sân đền Nhật Bản xen rêu mềm & cánh hoa anh đào rơi
      g.fillStyle = '#1b1117';
      g.fillRect(0, 0, s, s);
      const rows = 4, cols = 4, cw = s / cols, ch = s / rows;
      for (let r = 0; r < rows; r++) {
        const off = (r % 2) * (cw * 0.5);
        for (let c = -1; c <= cols; c++) {
          const x = c * cw + off, y = r * ch;
          const v = 34 + Math.floor(rr() * 22);
          g.fillStyle = `rgb(${v + 12},${v + 2},${v + 7})`;
          g.fillRect(x + 4, y + 4, cw - 8, ch - 8);
          // Viền vát sáng cạnh viên đá
          g.strokeStyle = 'rgba(255,205,190,0.08)';
          g.lineWidth = 2;
          g.strokeRect(x + 5, y + 5, cw - 10, ch - 10);
          // Vệt hạt đá tự nhiên
          for (let k = 0; k < 28; k++) {
            g.fillStyle = rr() > 0.5 ? 'rgba(255,230,220,0.04)' : 'rgba(0,0,0,0.16)';
            g.fillRect(x + 6 + rr() * (cw - 14), y + 6 + rr() * (ch - 14), 3 + rr() * 6, 3 + rr() * 6);
          }
        }
      }
      // Rêu xanh ấm bám khe đá
      for (let i = 0; i < 45; i++) {
        g.fillStyle = 'rgba(65, 95, 58, 0.28)';
        g.beginPath();
        g.arc(rr() * s, Math.floor(rr() * 4) * ch + (rr() - 0.5) * 10, 4 + rr() * 10, 0, TAU);
        g.fill();
      }
      // Cánh hoa anh đào rơi rải rác trên nền đá
      for (let i = 0; i < 38; i++) {
        g.save();
        g.translate(rr() * s, rr() * s);
        g.rotate(rr() * TAU);
        g.fillStyle = rr() > 0.35 ? 'rgba(255, 165, 200, 0.65)' : 'rgba(255, 215, 232, 0.72)';
        g.beginPath();
        g.ellipse(0, 0, 4.5, 2.3, 0, 0, TAU);
        g.fill();
        g.restore();
      }
    } else if (styleIdx === 1) {
      // Hồng Ma Quán: Đá cẩm thạch bàn cờ Gothic đen-đỏ mận có vân đá tự nhiên
      g.fillStyle = '#14070c';
      g.fillRect(0, 0, s, s);
      const n = 4, cell = s / n;
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          const x = c * cell, y = r * cell;
          const dark = (r + c) % 2 === 0;
          g.fillStyle = dark ? '#1f0d14' : '#3a1421';
          g.fillRect(x + 3, y + 3, cell - 6, cell - 6);
          // Viền chỉ đồng tinh xảo trên gạch
          g.strokeStyle = dark ? 'rgba(180,95,80,0.14)' : 'rgba(255,130,145,0.18)';
          g.lineWidth = 2;
          g.strokeRect(x + 7, y + 7, cell - 14, cell - 14);
          // Vân đá cẩm thạch
          g.strokeStyle = dark ? 'rgba(255,90,120,0.09)' : 'rgba(255,195,180,0.10)';
          g.lineWidth = 1.5;
          g.beginPath();
          g.moveTo(x + rr() * cell, y + rr() * cell);
          g.quadraticCurveTo(x + rr() * cell, y + rr() * cell, x + rr() * cell, y + rr() * cell);
          g.stroke();
        }
      }
    } else if (styleIdx === 2) {
      // Hồ Sương Tuyết: Mặt băng đêm sâu, nối liền mạch không có đường ghép ô vuông!
      g.fillStyle = '#0a1b30';
      g.fillRect(0, 0, s, s);
      const wrapDraw = (fn) => {
        for (let ox = -s; ox <= s; ox += s) {
          for (let oy = -s; oy <= s; oy += s) fn(ox, oy);
        }
      };
      // Mảng sương tuyết & độ sâu băng nối liền 9 hướng (100% seamless)
      for (let i = 0; i < 42; i++) {
        const px = rr() * s, py = rr() * s, rad = 22 + rr() * 44;
        const bright = rr() > 0.45;
        wrapDraw((ox, oy) => {
          const x = px + ox, y = py + oy;
          if (x < -rad || x > s + rad || y < -rad || y > s + rad) return;
          const rg = g.createRadialGradient(x, y, 2, x, y, rad);
          rg.addColorStop(0, bright ? 'rgba(70, 145, 200, 0.11)' : 'rgba(4, 12, 24, 0.24)');
          rg.addColorStop(1, 'rgba(0, 0, 0, 0)');
          g.fillStyle = rg;
          g.beginPath(); g.arc(x, y, rad, 0, TAU); g.fill();
        });
      }
      // Đường rạn nứt mảnh tự nhiên trong lớp băng (wrapped seamless)
      for (let i = 0; i < 18; i++) {
        const x0 = rr() * s, y0 = rr() * s;
        const pts = [[0, 0]];
        let dx = 0, dy = 0;
        for (let seg = 0; seg < 4; seg++) {
          dx += (rr() - 0.5) * 64;
          dy += (rr() - 0.5) * 64;
          pts.push([dx, dy]);
        }
        const stCol = i % 2 ? 'rgba(115, 195, 235, 0.22)' : 'rgba(3, 10, 22, 0.48)';
        const lw = 0.9 + rr() * 1.2;
        wrapDraw((ox, oy) => {
          g.strokeStyle = stCol;
          g.lineWidth = lw;
          g.beginPath();
          g.moveTo(x0 + ox, y0 + oy);
          for (let p = 1; p < pts.length; p++) g.lineTo(x0 + ox + pts[p][0], y0 + oy + pts[p][1]);
          g.stroke();
        });
      }
    } else if (styleIdx === 3) {
      // Rừng Trúc Lạc Lối: Nền đất rêu rừng trúc, phiến đá bước tự nhiên & lá trúc rơi (100% seamless)
      g.fillStyle = '#0d1f16';
      g.fillRect(0, 0, s, s);
      const wrapDraw = (fn) => {
        for (let ox = -s; ox <= s; ox += s) {
          for (let oy = -s; oy <= s; oy += s) fn(ox, oy);
        }
      };
      for (let i = 0; i < 65; i++) {
        const px = rr() * s, py = rr() * s, rad = 14 + rr() * 32;
        const col = rr() > 0.45 ? 'rgba(28, 66, 42, 0.30)' : 'rgba(10, 24, 16, 0.40)';
        wrapDraw((ox, oy) => {
          const x = px + ox, y = py + oy;
          if (x < -rad || x > s + rad || y < -rad || y > s + rad) return;
          g.fillStyle = col;
          g.beginPath(); g.arc(x, y, rad, 0, TAU); g.fill();
        });
      }
      for (let i = 0; i < 16; i++) {
        const px = rr() * s, py = rr() * s, rx = 20 + rr() * 20, ry = 16 + rr() * 16, rot = rr() * TAU;
        wrapDraw((ox, oy) => {
          const x = px + ox, y = py + oy;
          if (x < -50 || x > s + 50 || y < -50 || y > s + 50) return;
          g.save(); g.translate(x, y); g.rotate(rot);
          g.fillStyle = 'rgba(48, 66, 56, 0.72)';
          g.beginPath(); g.ellipse(0, 0, rx, ry, 0, 0, TAU); g.fill();
          g.strokeStyle = 'rgba(10, 22, 15, 0.7)'; g.lineWidth = 2.5; g.stroke();
          g.restore();
        });
      }
      for (let i = 0; i < 55; i++) {
        const px = rr() * s, py = rr() * s, rot = rr() * TAU;
        const col = rr() > 0.3 ? 'rgba(72, 145, 95, 0.48)' : 'rgba(190, 180, 95, 0.42)';
        g.save(); g.translate(px, py); g.rotate(rot);
        g.fillStyle = col;
        g.beginPath(); g.ellipse(0, 0, 9, 2.0, 0, 0, TAU); g.fill();
        g.restore();
      }
    } else {
      // Kết Giới Hư Không: Đá hắc diện thạch cổ chạm khắc đường chỉ vàng đồng
      g.fillStyle = '#130b24';
      g.fillRect(0, 0, s, s);
      const n = 4, cell = s / n;
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          const x = c * cell, y = r * cell;
          const v = 26 + Math.floor(rr() * 16);
          g.fillStyle = `rgb(${v + 4},${v - 8},${v + 24})`;
          g.fillRect(x + 4, y + 4, cell - 8, cell - 8);
          g.strokeStyle = 'rgba(190, 140, 255, 0.16)';
          g.lineWidth = 2;
          g.strokeRect(x + 6, y + 6, cell - 12, cell - 12);
          g.strokeStyle = 'rgba(255, 195, 95, 0.14)';
          g.strokeRect(x + 16, y + 16, cell - 32, cell - 32);
        }
      }
    }
  });

  // 2. Bump Map (Tạo độ gồ ghề lồi lõm thật, nối liền seamless)
  const bumpMap = makeTiledTex(S, rep, (g, s) => {
    const rr = seedRnd(303 + styleIdx * 71);
    const wrapDraw = (fn) => {
      for (let ox = -s; ox <= s; ox += s) {
        for (let oy = -s; oy <= s; oy += s) fn(ox, oy);
      }
    };
    g.fillStyle = '#808080';
    g.fillRect(0, 0, s, s);
    if (styleIdx === 0 || styleIdx === 1 || styleIdx === 4) {
      const n = 4, cell = s / n;
      g.fillStyle = '#262626';
      g.fillRect(0, 0, s, s);
      for (let r = 0; r < n; r++) {
        const off = styleIdx === 0 ? (r % 2) * (cell * 0.5) : 0;
        for (let c = -1; c <= n; c++) {
          const x = c * cell + off, y = r * cell;
          const tone = 160 + Math.floor(rr() * 40);
          g.fillStyle = `rgb(${tone},${tone},${tone})`;
          g.fillRect(x + 5, y + 5, cell - 10, cell - 10);
          for (let k = 0; k < 32; k++) {
            const g2 = 120 + Math.floor(rr() * 85);
            g.fillStyle = `rgba(${g2},${g2},${g2},0.32)`;
            g.fillRect(x + 6 + rr() * (cell - 14), y + 6 + rr() * (cell - 14), 4 + rr() * 8, 4 + rr() * 8);
          }
        }
      }
    } else if (styleIdx === 2) {
      for (let i = 0; i < 45; i++) {
        const px = rr() * s, py = rr() * s, rad = 14 + rr() * 34;
        const g2 = 105 + Math.floor(rr() * 85);
        wrapDraw((ox, oy) => {
          const x = px + ox, y = py + oy;
          if (x < -rad || x > s + rad || y < -rad || y > s + rad) return;
          g.fillStyle = `rgba(${g2},${g2},${g2},0.22)`;
          g.beginPath(); g.arc(x, y, rad, 0, TAU); g.fill();
        });
      }
      for (let i = 0; i < 18; i++) {
        const x0 = rr() * s, y0 = rr() * s;
        const pts = [[0, 0]];
        let dx = 0, dy = 0;
        for (let seg = 0; seg < 4; seg++) { dx += (rr() - 0.5) * 64; dy += (rr() - 0.5) * 64; pts.push([dx, dy]); }
        wrapDraw((ox, oy) => {
          g.strokeStyle = '#282828'; g.lineWidth = 2.2;
          g.beginPath(); g.moveTo(x0 + ox, y0 + oy);
          for (let p = 1; p < pts.length; p++) g.lineTo(x0 + ox + pts[p][0], y0 + oy + pts[p][1]);
          g.stroke();
        });
      }
    } else {
      for (let i = 0; i < 70; i++) {
        const px = rr() * s, py = rr() * s, rad = 10 + rr() * 24;
        const g2 = 80 + Math.floor(rr() * 80);
        wrapDraw((ox, oy) => {
          const x = px + ox, y = py + oy;
          if (x < -rad || x > s + rad || y < -rad || y > s + rad) return;
          g.fillStyle = `rgba(${g2},${g2},${g2},0.3)`;
          g.beginPath(); g.arc(x, y, rad, 0, TAU); g.fill();
        });
      }
      for (let i = 0; i < 16; i++) {
        const px = rr() * s, py = rr() * s, rx = 20 + rr() * 20, ry = 16 + rr() * 16, rot = rr() * TAU;
        wrapDraw((ox, oy) => {
          const x = px + ox, y = py + oy;
          if (x < -50 || x > s + 50 || y < -50 || y > s + 50) return;
          g.fillStyle = '#cfcfcf';
          g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, TAU); g.fill();
        });
      }
    }
  });

  // 3. Roughness Map (Cân bằng, seamless, tránh tạo điểm chói trắng lóa mắt!)
  const roughnessMap = makeTiledTex(S, rep, (g, s) => {
    const rr = seedRnd(505 + styleIdx * 53);
    const wrapDraw = (fn) => {
      for (let ox = -s; ox <= s; ox += s) {
        for (let oy = -s; oy <= s; oy += s) fn(ox, oy);
      }
    };
    g.fillStyle = styleIdx === 2 ? '#a8a8a8' : styleIdx === 1 ? '#b2b2b2' : '#cfcfcf';
    g.fillRect(0, 0, s, s);
    for (let i = 0; i < 40; i++) {
      const px = rr() * s, py = rr() * s, rad = 18 + rr() * 40;
      const val = (styleIdx === 2 || styleIdx === 3) ? (rr() > 0.5 ? 115 : 225) : (125 + Math.floor(rr() * 95));
      wrapDraw((ox, oy) => {
        const x = px + ox, y = py + oy;
        if (x < -rad || x > s + rad || y < -rad || y > s + rad) return;
        g.fillStyle = `rgba(${val},${val},${val},0.38)`;
        g.beginPath(); g.arc(x, y, rad, 0, TAU); g.fill();
      });
    }
  });

  return { map, bumpMap, roughnessMap };
}

const themePBRMaps = ARENA_THEMES.map(th => buildThemePBRMaps(th.style));

// Bóng tiếp xúc (Ambient Occlusion decal) dưới chân cây, cổng Torii, tháp, đá để mọi vật bám chắc xuống đất!
const contactShadowTex = canvasTex(128, (g, s) => {
  const rg = g.createRadialGradient(s / 2, s / 2, s * 0.08, s / 2, s / 2, s * 0.48);
  rg.addColorStop(0, 'rgba(0,0,0,0.68)');
  rg.addColorStop(0.55, 'rgba(0,0,0,0.32)');
  rg.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = rg;
  g.fillRect(0, 0, s, s);
});
const contactShadowMat = new THREE.MeshBasicMaterial({
  map: contactShadowTex,
  transparent: true,
  depthWrite: false
});
const contactShadowGeo = new THREE.PlaneGeometry(1, 1);
function addGroundShadow(parent, x, y, z, sx, sz = sx) {
  const sh = new THREE.Mesh(contactShadowGeo, contactShadowMat);
  sh.rotation.x = -Math.PI / 2;
  sh.scale.set(sx, sz, 1);
  sh.position.set(x, y + 0.04, z);
  parent.add(sh);
  return sh;
}

/* ==========================================================================
   MẶT SÀN ĐẤU TRƯỜNG PBR GỒ GHỀ HỮU CƠ + ĐƯỜNG VIỀN TỰ NHIÊN KHÔNG ĐÓNG KHUNG TRÒN
   (Vòng tròn R chỉ là kết giới năng lượng giới hạn di chuyển — mặt đất & địa hình
    trải rộng gồ ghề tự nhiên nối liền núi đồi xung quanh!)
   ========================================================================== */
function getOrganicClearingRadius(ang) {
  // LUÔN >= R + 3.2 (33.2 .. 38.8) — TUYỆT ĐỐI KHÔNG bao giờ lấn vào trong vòng chiến đấu R = 30!
  return R + 6.0
    + Math.sin(ang * 3 + 0.4) * 1.4
    + Math.cos(ang * 5 - 0.7) * 0.9
    + Math.sin(ang * 7 + 1.2) * 0.5;
}

function getFloorRelief(x, z) {
  const d = Math.hypot(x, z);
  const ang = Math.atan2(z, x);
  const edgeR = getOrganicClearingRadius(ang);
  // Độ gồ ghề tự nhiên nhẹ trên mặt sàn chiến đấu (không bao giờ che tàu/đạn)
  const micro = Math.sin(x * 0.21) * Math.cos(z * 0.23) * 0.12
    + Math.sin(x * 0.52 + z * 0.46) * 0.045
    + Math.cos(x * 0.13 - z * 0.15) * 0.06;
  const centerFlatten = Math.min(1, d / 9.0);
  let y = micro * (0.35 + 0.65 * centerFlatten);
  // Mép ngoài rìa hữu cơ (d > edgeR - 1.5, luôn nằm ngoài R + 1.7!) ăn chìm mượt vào địa hình
  if (d > edgeR - 1.5) {
    const t = Math.min(1, (d - (edgeR - 1.5)) / 8.5);
    y -= t * t * 3.4;
  }
  return y;
}

const solidFloorMat = new THREE.MeshStandardMaterial({
  color: 0xc2c2cc,
  map: themePBRMaps[0].map,
  bumpMap: themePBRMaps[0].bumpMap,
  bumpScale: 0.36,
  roughnessMap: themePBRMaps[0].roughnessMap,
  roughness: 0.82,
  metalness: 0.08
});
const solidFloorGeo = new THREE.PlaneGeometry(88, 88, 56, 56);
solidFloorGeo.rotateX(-Math.PI / 2);
{
  const pos = solidFloorGeo.attributes && solidFloorGeo.attributes.position;
  if (pos && pos.array) {
    const arr = pos.array;
    for (let i = 0; i < arr.length; i += 3) {
      arr[i + 1] = getFloorRelief(arr[i], arr[i + 2]);
    }
    pos.needsUpdate = true;
    if (typeof solidFloorGeo.computeVertexNormals === 'function') solidFloorGeo.computeVertexNormals();
  }
}
const solidFloor = new THREE.Mesh(solidFloorGeo, solidFloorMat);
solidFloor.position.y = 0;
solidFloor.receiveShadow = true;
scene.add(solidFloor);

/* ---------- Vòm Bầu Trời Khí Quyển 3D (Sky Dome + Chân Trời + Sao Đêm) ---------- */
const skyMat = new THREE.ShaderMaterial({
  uniforms: {
    uT: { value: 0 },
    uTop: { value: new THREE.Color(0x16071c) },
    uHor: { value: new THREE.Color(0x5c2032) },
    uBot: { value: new THREE.Color(0x1c0814) },
    uStar: { value: 0.3 }
  },
  vertexShader: `varying vec3 vDir;void main(){vDir=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
  fragmentShader: `uniform float uT,uStar;uniform vec3 uTop,uHor,uBot;varying vec3 vDir;
  float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  void main(){
    float h = vDir.y;
    vec3 col = mix(uHor, uTop, smoothstep(0.02, 0.58, max(0.0, h)));
    col = mix(col, uBot, smoothstep(0.02, -0.25, h));
    // Dải mây chân trời mềm theo sắc thái khu vực
    float band = exp(-abs(h - 0.12) * 9.0) * (0.5 + 0.5 * sin(atan(vDir.z, vDir.x) * 5.0 + uT * 0.08));
    col += uHor * band * 0.25;
    // Bầu trời sao tinh tế ở vùng cao
    if(h > 0.10 && uStar > 0.05){
      vec2 suv = floor(vDir.xz / (h + 0.35) * 42.0);
      float sh = hash(suv);
      float st = step(0.985, sh) * (0.45 + 0.55 * sin(uT * 2.2 + sh * 80.0)) * smoothstep(0.10, 0.35, h);
      col += vec3(0.85, 0.9, 1.0) * st * uStar * 0.65;
    }
    gl_FragColor = vec4(col, 1.0);
  }`,
  side: THREE.BackSide,
  depthWrite: false,
  fog: false
});
const skyDome = new THREE.Mesh(new THREE.SphereGeometry(185, 24, 16), skyMat);
scene.add(skyDome);

// Tranh Toàn Cảnh 360° Vẽ Tay Cho Từng Thế Giới Touhou (Núi thiêng, Lâu đài, Rừng tuyết, Rừng trúc, Hư không)
const _art = typeof ARENA_ART !== 'undefined' ? ARENA_ART : null;
const panoramaMat = new THREE.MeshBasicMaterial({
  map: _art ? _art.panoramas[0] : null,
  side: THREE.BackSide,
  transparent: true,
  depthWrite: false,
  fog: false
});
const panoramaMesh = new THREE.Mesh(new THREE.CylinderGeometry(132, 132, 66, 48, 1, true), panoramaMat);
panoramaMesh.position.y = 14;
panoramaMesh.visible = !!_art;
scene.add(panoramaMesh);

// Lớp phủ shader cộng sáng nhẹ trên mặt sàn thật: chỉ vẽ gợn sóng va chạm, vùng sáng quanh tàu & vòng biên kết giới
const RIPN = 8;
const floorMat = new THREE.ShaderMaterial({
  uniforms: {
    uT: { value: 0 },
    uR: { value: R },
    uPl: { value: [0, 1, 2, 3].map(() => new THREE.Vector2(999, 999)) },
    uRip: { value: [...Array(RIPN)].map(() => new THREE.Vector4(0, 0, -99, 0)) },
    uBoss: { value: 0 },
    uSimple: { value: (typeof Q !== 'undefined' && Q.simpleFloor) ? 1.0 : 0.0 },
    uStyle: { value: 0.0 },
    uAccent: { value: new THREE.Color(0xff5a7a) },
    uGrid: { value: new THREE.Color(0xffb85c) },
    uRing: { value: new THREE.Color(0xff4769) }
  },
  transparent: true,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
  vertexShader: `varying vec2 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fragmentShader: `uniform float uT,uR,uBoss,uSimple,uStyle;
  uniform vec3 uAccent,uGrid,uRing;
  uniform vec2 uPl[4];uniform vec4 uRip[${RIPN}];varying vec2 vP;
  void main(){
    float d=length(vP);
    if(d > uR + 1.5) discard;
    float inside=1.-smoothstep(uR-.2,uR+.4,d);
    float near=0.;
    for(int i=0;i<4;i++){near=max(near,exp(-length(vP-uPl[i])*.15));}
    float rip=0.;
    if(uSimple < 0.5){
      for(int i=0;i<${RIPN};i++){
        vec4 r=uRip[i]; float age=uT-r.z;
        if(age>0.&&age<2.4){
          float rr=age*24.;
          float dd=length(vP-r.xy);
          rip+=exp(-abs(dd-rr)*1.1)*exp(-age*1.7)*r.w;
        }
      }
    }
    // Vòng kết giới rìa đấu trường + vòng khắc tinh tế trên mặt đá
    float ring=exp(-abs(d-uR)*2.5);
    float innerRing=exp(-abs(d-11.5)*4.0)*.22 + exp(-abs(d-22.0)*3.5)*.16;
    vec3 col = mix(uGrid, uAccent, .5) * innerRing * inside;
    col += uAccent * near * .08 * inside;
    col += mix(uGrid, vec3(.6,.95,1.), .4) * min(rip, 1.5) * .32 * inside;
    col += mix(uRing, vec3(1.,.18,.38), uBoss*.65) * ring * (.68 + .15*sin(uT*3.));
    col += vec3(.28, .04, .10) * uBoss * smoothstep(uR*.5, uR, d) * .22 * inside;
    float a = clamp(max(max(col.r, col.g), col.b), 0., 1.);
    gl_FragColor = vec4(col, a);
  }`
});
const floor = new THREE.Mesh(new THREE.CircleGeometry(R + 1.4, 72), floorMat);
floor.rotation.x = -Math.PI / 2;
floor.position.y = 0.22;
scene.add(floor);

let ripI = 0;
function addRipple(x, z, amp) {
  const r = floorMat.uniforms.uRip.value[ripI];
  r.set(x, z, tAll, amp);
  ripI = (ripI + 1) % RIPN;
}

function makeNaturalRockGeo(radius = 1, seed = 1.7) {
  const geo = new THREE.SphereGeometry(radius, 16, 12);
  const pos = geo.attributes && geo.attributes.position;
  if (pos && pos.array) {
    const a = pos.array;
    for (let i = 0; i < a.length; i += 3) {
      const x = a[i], y = a[i + 1], z = a[i + 2];
      const n = Math.sin(x * 2.3 + seed) * Math.cos(y * 2.6 - seed) * Math.sin(z * 2.1 + seed)
        + 0.42 * Math.sin(x * 4.9 - z * 4.2 + seed * 1.3);
      const k = 1 + n * 0.24;
      a[i] *= k; a[i + 1] *= k * (y < 0 ? 0.68 : 1.0); a[i + 2] *= k;
    }
    pos.needsUpdate = true;
    if (typeof geo.computeVertexNormals === 'function') geo.computeVertexNormals();
  }
  return geo;
}
const boulderGeo = makeNaturalRockGeo(1.0, 2.3);
const cragGeoA = makeNaturalRockGeo(1.0, 5.1);
const cragGeoB = makeNaturalRockGeo(1.0, 8.7);

/* ==========================================================================
   KHÔNG DÙNG CHUNG VIỀN ĐÁ GIỮA 5 MAP!
   Mỗi bối cảnh tự xây dựng cảnh quan & ranh giới gồ ghề riêng biệt 100% ở ngoài r >= R + 3.2
   ========================================================================== */
const arenaRimGroup = new THREE.Group();
const rimStoneMat = new THREE.MeshStandardMaterial({
  color: 0x8a747c,
  map: _art ? _art.gothicStone : null,
  roughness: 0.84,
  metalness: 0.1,
  flatShading: false
});
const rimTrimMat = new THREE.MeshStandardMaterial({ color: 0xd93048, emissive: 0xa82038, emissiveIntensity: 0.55, roughness: 0.35, metalness: 0.35 });
scene.add(arenaRimGroup);

/* ==========================================================================
   ĐỊA HÌNH 3D ĐẮP NỔI GỒ GHỀ THẬT XUNG QUANH ĐẤU TRƯỜNG (5 HEIGHTMAP BẤT ĐỐI XỨNG)
   Cam kết vùng chiến đấu (d <= R + 2.0) luôn thoáng sạch, chỉ dâng gồ ghề ở ngoài rìa!
   ========================================================================== */
function getTerrainHeight(styleIdx, x, z) {
  const d = Math.hypot(x, z);
  const ang = Math.atan2(z, x);
  const edgeR = getOrganicClearingRadius(ang);

  // Vùng chiến đấu (d <= R + 2.0) tuyệt đối không có địa hình nhô lấn vào!
  if (d <= edgeR - 1.2) return -1.8;
  const blend = Math.min(1, (d - (edgeR - 1.2)) / 8.0);
  const smoothB = blend * blend * (3 - 2 * blend);

  // Lớp nhiễu gồ ghề đa tần tạo địa hình lồi lõm tự nhiên ngoài rìa
  const crag = Math.sin(x * 0.16 + 0.5) * Math.cos(z * 0.15 - 0.3) * 1.7
    + Math.sin(x * 0.36 - z * 0.32) * 0.6;

  let h = -0.4;
  if (styleIdx === 0) {
    // Đền Hakurei: Triền núi gồ ghề, phía Bắc dâng cao làm nền Điện Chính, mở lối hành hương trục Bắc–Nam
    const axisDip = Math.abs(x) < 6.5 ? 2.2 : 0;
    const northSlope = Math.max(0, -z / 56) * 11.5;
    const hills = Math.sin(x * 0.065) * Math.cos(z * 0.06) * 3.6 + Math.sin(d * 0.12 + ang * 3) * 1.8;
    h = -0.6 + hills + crag * 0.8 + northSlope - axisDip + Math.max(0, (d - 48) * 0.17);
  } else if (styleIdx === 1) {
    // Hồng Ma Quán: Hào nước sâu bao ngoài (r = 35..47) rồi dựng vách đá pháo đài
    const moatCenter = edgeR + 5.5;
    const moat = -4.8 * Math.exp(-Math.pow((d - moatCenter) / 5.0, 2));
    const crags = Math.abs(Math.sin(x * 0.09) * Math.cos(z * 0.085)) * 6.5;
    h = -0.8 + moat + crags + crag * 0.85 + Math.max(0, (d - 48) * 0.22);
  } else if (styleIdx === 2) {
    // Hồ Sương Tuyết: Bờ hồ băng mở rộng tự nhiên dâng thành đồi tuyết cao dần quanh hồ
    const snowDunes = Math.sin(x * 0.055 + 1.2) * Math.cos(z * 0.055) * 4.4 + Math.cos(ang * 5) * 2.2;
    h = -0.9 + snowDunes + crag * 0.72 + Math.max(0, (d - 44) * 0.2);
  } else if (styleIdx === 3) {
    // Rừng Trúc: Khe suối trũng bao quanh bãi rêu (r = 34.5..41.5) rồi dâng thành đồi trúc
    const stream = -2.4 * Math.exp(-Math.pow((d - (edgeR + 2.2)) / 3.2, 2));
    const groveHills = Math.sin(x * 0.075) * Math.sin(z * 0.07) * 4.0 + Math.cos(d * 0.11) * 1.8;
    h = -0.5 + stream + groveHills + crag * 0.8 + Math.max(0, (d - 46) * 0.18);
  } else {
    // Kết Giới Hư Không: Vách đá basalt gãy khúc bậc thang bao quanh hố không gian
    const raw = Math.sin(x * 0.08) * Math.cos(z * 0.08) * 5.0 + Math.sin(ang * 6) * 2.4 + crag;
    const stepped = Math.round(raw * 0.55) / 0.55;
    h = -1.2 + stepped + Math.max(0, (d - 48) * 0.2);
  }

  return -1.8 + (h + 1.8) * smoothB;
}

function buildTerrainMesh(styleIdx, colHex, emHex) {
  const geo = new THREE.PlaneGeometry(220, 220, 88, 88);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes && geo.attributes.position;
  if (pos && pos.array) {
    const arr = pos.array;
    for (let i = 0; i < arr.length; i += 3) {
      arr[i + 1] = getTerrainHeight(styleIdx, arr[i], arr[i + 2]);
    }
    pos.needsUpdate = true;
    if (typeof geo.computeVertexNormals === 'function') geo.computeVertexNormals();
  }
  const terrainTex = _art && _art.terrains ? _art.terrains[styleIdx] : null;
  const mat = new THREE.MeshStandardMaterial({
    color: terrainTex ? 0xd4d4d4 : colHex,
    map: terrainTex,
    emissive: emHex,
    emissiveIntensity: terrainTex ? 0.16 : 0.38,
    roughness: styleIdx === 2 ? 0.62 : 0.88,
    metalness: styleIdx === 4 ? 0.22 : 0.05,
    flatShading: !terrainTex
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = 0;
  mesh.receiveShadow = true;
  return mesh;
}

/* ---------- Ma Pháp Trận Khắc Chìm Tinh Tế Giữa Sân ---------- */
function makeSpellCircleTex(styleIdx, c1, c2) {
  return canvasTex(512, (g, s) => {
    const cx = s / 2, cy = s / 2;
    g.clearRect(0, 0, s, s);
    g.save();
    g.translate(cx, cy);
    g.strokeStyle = c1;
    g.fillStyle = c2;

    g.lineWidth = 4;
    g.beginPath(); g.arc(0, 0, s * 0.46, 0, TAU); g.stroke();
    g.lineWidth = 2;
    g.beginPath(); g.arc(0, 0, s * 0.42, 0, TAU); g.stroke();
    g.beginPath(); g.arc(0, 0, s * 0.28, 0, TAU); g.stroke();

    const ticks = styleIdx === 1 ? 12 : styleIdx === 2 ? 6 : 16;
    for (let i = 0; i < ticks; i++) {
      const a = (i / ticks) * TAU;
      g.save();
      g.rotate(a);
      g.strokeStyle = i % 2 === 0 ? c2 : c1;
      g.lineWidth = styleIdx === 1 ? 4 : 2.5;
      g.beginPath();
      g.moveTo(0, -s * 0.42);
      g.lineTo(0, -s * 0.46);
      g.stroke();
      g.beginPath();
      g.arc(0, -s * 0.35, styleIdx === 1 ? 4 : 3, 0, TAU);
      g.fill();
      g.restore();
    }

    if (styleIdx === 0) {
      g.strokeStyle = c2; g.lineWidth = 2.5;
      for (let i = 0; i < 8; i++) {
        g.save(); g.rotate((i / 8) * TAU);
        g.strokeRect(-14, -s * 0.39, 28, 10);
        g.restore();
      }
      const r = s * 0.14;
      g.strokeStyle = c1; g.lineWidth = 3;
      g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke();
      g.beginPath(); g.arc(0, -r / 2, r / 2, -Math.PI / 2, Math.PI / 2); g.stroke();
      g.beginPath(); g.arc(0, r / 2, r / 2, Math.PI / 2, Math.PI * 1.5); g.stroke();
      g.beginPath(); g.arc(0, -r / 2, 5, 0, TAU); g.fill();
      g.beginPath(); g.arc(0, r / 2, 5, 0, TAU); g.stroke();
    } else if (styleIdx === 1) {
      g.strokeStyle = c2; g.lineWidth = 2.5;
      for (let k = 0; k < 2; k++) {
        g.save(); g.rotate((k * Math.PI) / 4);
        const r = s * 0.36;
        g.strokeRect(-r * 0.7, -r * 0.7, r * 1.4, r * 1.4);
        g.restore();
      }
      g.strokeStyle = c1; g.lineWidth = 5;
      g.beginPath(); g.moveTo(0, 12); g.lineTo(0, -s * 0.34); g.stroke();
      g.lineWidth = 4;
      g.beginPath(); g.moveTo(-10, 0); g.lineTo(s * 0.22, -s * 0.12); g.stroke();
    } else if (styleIdx === 2) {
      g.strokeStyle = c2; g.lineWidth = 3;
      for (let i = 0; i < 6; i++) {
        g.save(); g.rotate((i / 6) * TAU);
        g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -s * 0.42); g.stroke();
        g.beginPath(); g.moveTo(-18, -s * 0.24); g.lineTo(0, -s * 0.32); g.lineTo(18, -s * 0.24); g.stroke();
        g.beginPath(); g.moveTo(-12, -s * 0.14); g.lineTo(0, -s * 0.20); g.lineTo(12, -s * 0.14); g.stroke();
        g.restore();
      }
    } else if (styleIdx === 3) {
      g.strokeStyle = c1; g.lineWidth = 3;
      g.beginPath(); g.arc(0, 0, s * 0.18, 0, TAU); g.stroke();
      g.fillStyle = c1;
      g.beginPath(); g.arc(0, 0, s * 0.12, 0, TAU); g.fill();
      g.globalCompositeOperation = 'destination-out';
      g.beginPath(); g.arc(s * 0.045, -s * 0.02, s * 0.105, 0, TAU); g.fill();
      g.globalCompositeOperation = 'source-over';
      g.strokeStyle = c2; g.lineWidth = 2;
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * TAU;
        g.beginPath(); g.arc(Math.cos(a) * s * 0.35, Math.sin(a) * s * 0.35, 16, 0, TAU); g.stroke();
      }
    } else {
      g.strokeStyle = c1; g.lineWidth = 3;
      for (let k = 0; k < 2; k++) {
        g.beginPath();
        for (let i = 0; i <= 3; i++) {
          const a = (i / 3) * TAU + (k * Math.PI) / 3 - Math.PI / 2;
          const x = Math.cos(a) * s * 0.41, y = Math.sin(a) * s * 0.41;
          if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
        }
        g.stroke();
      }
      g.strokeStyle = c2; g.lineWidth = 2.5;
      g.beginPath(); g.ellipse(0, 0, s * 0.16, s * 0.08, 0, 0, TAU); g.stroke();
      g.fillStyle = c2;
      g.beginPath(); g.arc(0, 0, s * 0.045, 0, TAU); g.fill();
    }
    g.restore();
  });
}

const spellTextures = ARENA_THEMES.map(th => makeSpellCircleTex(th.style, th.circleCol, th.circleCol2));
const spellCircleMat = new THREE.MeshBasicMaterial({
  map: spellTextures[0],
  transparent: true,
  opacity: 0.20,
  blending: THREE.AdditiveBlending,
  depthWrite: false
});
const spellCircle = new THREE.Mesh(new THREE.PlaneGeometry(23, 23), spellCircleMat);
spellCircle.rotation.x = -Math.PI / 2;
spellCircle.position.y = 0.24;
scene.add(spellCircle);

/* ---------- Tường Kết Giới Năng Lượng ---------- */
const wallMat = new THREE.ShaderMaterial({
  uniforms: { uT: { value: 0 }, uC: { value: new THREE.Color(0xff5577) } },
  vertexShader: `varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader: `varying vec2 vUv;uniform float uT;uniform vec3 uC;void main(){float a=pow(1.-vUv.y,2.8);float s=.5+.5*sin(vUv.x*300.-uT*5.);float s2=.5+.5*sin(vUv.x*60.+uT*1.3);gl_FragColor=vec4(uC*a*(.25+.22*s+.18*s2)*.78,a*.52);}`,
  transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
});
const wall = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 2.8, 128, 1, true), wallMat);
wall.position.y = 1.4;
scene.add(wall);

/* ==========================================================================
   TIỆN ÍCH DỰNG KHỐI KIẾN TRÚC & TẢNG ĐÁ TỰ NHIÊN BÁM ĐỊA HÌNH 3D
   ========================================================================== */
const curvedEaveGeo = (typeof THREE.LatheGeometry === 'function')
  ? new THREE.LatheGeometry([
      [0.01, 1.35], [0.55, 0.95], [1.65, 0.42], [3.15, 0.08], [4.15, 0.0], [4.55, 0.24]
    ].map(([x, y]) => new THREE.Vector2(x, y)), 4)
  : new THREE.ConeGeometry(4.5, 1.6, 4);
const gourdLanternGeo = (typeof THREE.LatheGeometry === 'function')
  ? new THREE.LatheGeometry([
      [0.01, -0.62], [0.28, -0.60], [0.48, -0.38], [0.58, 0.0], [0.48, 0.38], [0.28, 0.60], [0.01, 0.62]
    ].map(([x, y]) => new THREE.Vector2(x, y)), 16)
  : new THREE.CylinderGeometry(0.52, 0.48, 1.15, 12);
const lanternCapGeo = (typeof THREE.LatheGeometry === 'function')
  ? new THREE.LatheGeometry([
      [0.01, 0.65], [0.22, 0.48], [0.68, 0.16], [1.18, 0.0], [1.32, 0.12]
    ].map(([x, y]) => new THREE.Vector2(x, y)), 6)
  : new THREE.ConeGeometry(1.22, 0.72, 6);
const lanternPedestalGeo = (typeof THREE.LatheGeometry === 'function')
  ? new THREE.LatheGeometry([
      [0.82, 0.0], [0.76, 0.28], [0.48, 0.52], [0.28, 0.75], [0.24, 1.85], [0.48, 2.15], [0.62, 2.32]
    ].map(([x, y]) => new THREE.Vector2(x, y)), 8)
  : new THREE.CylinderGeometry(0.32, 0.75, 2.3, 8);

function scatterBoulders(parent, styleIdx, mat, count, rMin, rMax, seedBase) {
  const rr = seedRnd(seedBase);
  for (let i = 0; i < count; i++) {
    const a = rr() * TAU;
    const rad = rMin + rr() * (rMax - rMin);
    const x = Math.cos(a) * rad, z = Math.sin(a) * rad;
    const y = getTerrainHeight(styleIdx, x, z);
    const m = new THREE.Mesh(boulderGeo, mat);
    const sx = 1.2 + rr() * 2.4, sy = 0.65 + rr() * 1.35, sz = 1.2 + rr() * 2.2;
    m.scale.set(sx, sy, sz);
    m.position.set(x, y + sy * 0.35, z);
    m.rotation.set(rr() * 0.4, rr() * TAU, rr() * 0.4);
    parent.add(m);
  }
}

function makeStoneLantern(stoneMat, glowMat) {
  const g = new THREE.Group();
  const ped = new THREE.Mesh(lanternPedestalGeo, stoneMat);
  const box = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.85, 6), glowMat); box.position.y = 2.74;
  const roof = new THREE.Mesh(lanternCapGeo, stoneMat); roof.position.y = 3.16;
  const orb = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), stoneMat); orb.position.y = 3.88;
  g.add(ped, box, roof, orb);
  return g;
}

function makeSnowPineTree(pineMat, scale = 1) {
  const tree = new THREE.Group();
  const cardGeo = new THREE.PlaneGeometry(7.2, 10.5);
  for (let k = 0; k < 3; k++) {
    const c = new THREE.Mesh(cardGeo, pineMat);
    c.position.y = 4.9;
    c.rotation.y = (k / 3) * Math.PI;
    tree.add(c);
  }
  tree.scale.setScalar(scale);
  return tree;
}

function makeFlutedPillar(stoneMat, height = 7.5, broken = false) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.15, 0.75, 12), stoneMat); base.position.y = 0.38;
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.78, height, 12), stoneMat); shaft.position.y = 0.75 + height * 0.5;
  g.add(base, shaft);
  if (!broken) {
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 0.76, 0.65, 12), stoneMat); cap.position.y = 0.75 + height + 0.32;
    g.add(cap);
  } else {
    const topRubble = new THREE.Mesh(boulderGeo, stoneMat);
    topRubble.scale.set(0.72, 0.45, 0.72);
    topRubble.position.y = 0.75 + height;
    g.add(topRubble);
  }
  return g;
}

// Cành cây uốn cong tự nhiên thuôn nhỏ dần (dùng CatmullRomCurve3 + TubeGeometry có taper bán kính mượt)
function makeTaperedLimb(pts, r0, r1, tubSegs, radSegs, mat) {
  if (typeof THREE.CatmullRomCurve3 === 'function' && typeof THREE.TubeGeometry === 'function') {
    const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], p[1], p[2])));
    const geo = new THREE.TubeGeometry(curve, tubSegs, 1, radSegs, false);
    const pos = geo.attributes && geo.attributes.position;
    if (pos && pos.array && typeof curve.getPointAt === 'function') {
      const ringStride = radSegs + 1;
      for (let i = 0; i <= tubSegs; i++) {
        const u = i / tubSegs;
        const c = curve.getPointAt(u);
        const r = r0 + (r1 - r0) * u;
        for (let j = 0; j <= radSegs; j++) {
          const idx = (i * ringStride + j) * 3;
          if (idx + 2 < pos.array.length) {
            pos.array[idx]     = c.x + (pos.array[idx]     - c.x) * r;
            pos.array[idx + 1] = c.y + (pos.array[idx + 1] - c.y) * r;
            pos.array[idx + 2] = c.z + (pos.array[idx + 2] - c.z) * r;
          }
        }
      }
      pos.needsUpdate = true;
      if (typeof geo.computeVertexNormals === 'function') geo.computeVertexNormals();
    }
    return new THREE.Mesh(geo, mat);
  }
  const a = pts[0], b = pts[pts.length - 1];
  const len = Math.max(0.25, Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]));
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, len, radSegs), mat);
  m.position.set((a[0] + b[0]) * 0.5, (a[1] + b[1]) * 0.5, (a[2] + b[2]) * 0.5);
  return m;
}

// Khối tán hoa Anh Đào phồng bồng bềnh tự nhiên (KHÔNG dùng tấm phẳng đan chéo lộ đường cắt X!)
const sakuraCloudGeo = (() => {
  const g = new THREE.SphereGeometry(1, 14, 10);
  const pos = g.attributes && g.attributes.position;
  if (pos && pos.array) {
    for (let i = 0; i < pos.array.length; i += 3) {
      const vx = pos.array[i], vy = pos.array[i + 1], vz = pos.array[i + 2];
      const bump = 1
        + 0.16 * Math.sin(vx * 3.4 + vz * 2.2) * Math.cos(vy * 3.0)
        + 0.10 * Math.cos(vx * 5.2 - vy * 4.1 + vz * 3.7);
      pos.array[i]     = vx * bump;
      pos.array[i + 1] = vy * bump * 0.64; // Dáng tán anh đào Nhật Bản xòe ngang mềm mại
      pos.array[i + 2] = vz * bump;
    }
    pos.needsUpdate = true;
    if (typeof g.computeVertexNormals === 'function') g.computeVertexNormals();
  }
  return g;
})();

// Cánh hoa Anh Đào 3D uốn cong nhẹ để chao lượn & bắt sáng tự nhiên khi rơi khỏi tán cây
const sakuraPetalGeo = (() => {
  const g = new THREE.PlaneGeometry(0.34, 0.30, 2, 2);
  const pos = g.attributes && g.attributes.position;
  if (pos && pos.array) {
    for (let i = 0; i < pos.array.length; i += 3) {
      const vx = pos.array[i], vy = pos.array[i + 1];
      pos.array[i + 2] = vx * vx * 2.2 + vy * vy * 1.4;
    }
    pos.needsUpdate = true;
    if (typeof g.computeVertexNormals === 'function') g.computeVertexNormals();
  }
  return g;
})();

let _sakuraToneMats = null;
function getSakuraToneMats(foliageTex) {
  if (_sakuraToneMats) return _sakuraToneMats;
  const baseOpts = { map: foliageTex || null, roughness: 0.86, metalness: 0.02, flatShading: false };
  _sakuraToneMats = [
    // Tầng bóng râm hồng trầm phía dưới tán cây
    new THREE.MeshStandardMaterial(Object.assign({}, baseOpts, { color: foliageTex ? 0xd980a8 : 0xc95284, emissive: 0x320b1e, emissiveIntensity: 0.14 })),
    // Tầng tán hoa anh đào hồng phấn chủ đạo
    new THREE.MeshStandardMaterial(Object.assign({}, baseOpts, { color: foliageTex ? 0xffc8df : 0xf59ec4, emissive: 0x421126, emissiveIntensity: 0.16 })),
    // Đỉnh tán đón ánh hoàng hôn trắng hồng nhẹ (kiểm soát độ sáng không chói Bloom!)
    new THREE.MeshStandardMaterial(Object.assign({}, baseOpts, { color: foliageTex ? 0xffeef5 : 0xffd6e8, emissive: 0x4a1a30, emissiveIntensity: 0.13 }))
  ];
  return _sakuraToneMats;
}

function makeSakuraTree(trunkMat, blossomMat, scale = 1, canopyTex = null, seed = 0) {
  const tree = new THREE.Group();
  const sgn = (seed % 2 === 0) ? 1 : -1;
  const leanX = sgn * (0.28 + (seed % 3) * 0.12);
  const leanZ = ((seed % 5) - 2) * 0.11;

  // 1. Thân cổ thụ uốn lượn tự nhiên thuôn nhỏ từ gốc lên chạc cành
  const trunkPts = [
    [0, -0.35, 0],
    [leanX * 0.55, 1.35, leanZ * 0.45],
    [-leanX * 0.25, 2.95, leanZ * 0.9],
    [leanX * 0.35, 4.45, -leanZ * 0.3]
  ];
  tree.add(makeTaperedLimb(trunkPts, 0.72, 0.28, 10, 8, trunkMat));

  // 2. 4 Rễ nổi uốn cong bám chặt vào mặt đất sườn đồi
  for (let r = 0; r < 4; r++) {
    const ra = (r / 4) * TAU + (seed * 0.43) + 0.35;
    const rc = Math.cos(ra), rs = Math.sin(ra);
    const rootPts = [
      [rc * 0.22, 0.65, rs * 0.22],
      [rc * 0.85, 0.22, rs * 0.85],
      [rc * 1.48, -0.28, rs * 1.48]
    ];
    tree.add(makeTaperedLimb(rootPts, 0.34, 0.08, 6, 6, trunkMat));
  }

  // 3. 5 Cành chính cong vươn rộng bất đối xứng kiểu cổ thụ Somei Yoshino + 4 cành nhánh nhỏ
  const limbDefs = [
    { ang: 0.25 + seed * 0.11, reach: 3.7, startY: 3.65, endY: 5.75, arch: 0.65, r0: 0.26, r1: 0.07 },
    { ang: 1.55 + seed * 0.13, reach: 3.3, startY: 3.85, endY: 6.10, arch: 0.55, r0: 0.24, r1: 0.07 },
    { ang: 2.75 + seed * 0.09, reach: 3.9, startY: 3.55, endY: 5.55, arch: 0.72, r0: 0.27, r1: 0.08 },
    { ang: 4.10 + seed * 0.12, reach: 3.2, startY: 4.00, endY: 6.25, arch: 0.48, r0: 0.23, r1: 0.06 },
    { ang: 5.25 + seed * 0.10, reach: 2.8, startY: 4.25, endY: 6.55, arch: 0.42, r0: 0.20, r1: 0.06 }
  ];

  const foliageTex = (_art && _art.sakuraFoliage) ? _art.sakuraFoliage : null;
  const tones = getSakuraToneMats(foliageTex);
  const crownCenters = [];

  for (let i = 0; i < limbDefs.length; i++) {
    const ld = limbDefs[i];
    const ca = Math.cos(ld.ang), sa = Math.sin(ld.ang);
    const sx = leanX * 0.2, sz = leanZ * 0.15;
    const mx = sx + ca * ld.reach * 0.56, my = (ld.startY + ld.endY) * 0.52 + ld.arch, mz = sz + sa * ld.reach * 0.56;
    const ex = sx + ca * ld.reach, ey = ld.endY, ez = sz + sa * ld.reach;
    tree.add(makeTaperedLimb([[sx, ld.startY, sz], [mx, my, mz], [ex, ey, ez]], ld.r0, ld.r1, 8, 6, trunkMat));

    // Nhánh phụ rẽ ngang tạo thế cây tự nhiên
    if (i < 4) {
      const sa2 = ld.ang + (i % 2 === 0 ? 0.52 : -0.48);
      const tx = mx + Math.cos(sa2) * 1.55, ty = my + 0.85, tz = mz + Math.sin(sa2) * 1.55;
      tree.add(makeTaperedLimb([[mx, my, mz], [(mx + tx) * 0.5, my + 0.55, (mz + tz) * 0.5], [tx, ty, tz]], ld.r0 * 0.52, 0.045, 5, 5, trunkMat));
      crownCenters.push([tx, ty + 0.45, tz, 1.38 + (i % 2) * 0.22, 2]);
    }

    // Cụm tán dưới (hồng đậm có bóng râm) + Cụm tán chính rộng bồng bềnh tại đầu cành
    crownCenters.push([mx * 0.92, my + 0.35, mz * 0.92, 1.48, 0]);
    crownCenters.push([ex, ey + 0.48, ez, 1.85 + (i % 3) * 0.18, 1]);
    crownCenters.push([ex * 0.88, ey + 1.05, ez * 0.88, 1.28, 2]);
  }

  // Cụm vòm trung tâm & chóp tán xòe tròn hài hòa đón nắng hoàng hôn
  crownCenters.push([leanX * 0.2, 6.25, leanZ * 0.15, 2.25, 1]);
  crownCenters.push([leanX * 0.1 + 0.45, 7.15, leanZ * 0.1 - 0.35, 1.75, 2]);
  crownCenters.push([leanX * 0.1 - 0.55, 6.95, leanZ * 0.1 + 0.42, 1.58, 2]);

  for (let i = 0; i < crownCenters.length; i++) {
    const [cx, cy, cz, r, toneIdx] = crownCenters[i];
    const puff = new THREE.Mesh(sakuraCloudGeo, tones[toneIdx]);
    const sx = r * (1.06 + ((i + seed) % 3) * 0.08);
    const sy = r * (0.92 + ((i * 2 + seed) % 3) * 0.07);
    const sz = r * (1.02 + ((i + seed * 2) % 3) * 0.08);
    puff.scale.set(sx, sy, sz);
    puff.position.set(cx, cy, cz);
    puff.rotation.set(((i + seed) % 5 - 2) * 0.08, (i * 1.37 + seed * 0.8) % TAU, (((i * 3) % 5) - 2) * 0.07);
    tree.add(puff);
  }

  // 6 Chùm hoa rủ mềm mại ngoài rìa cành tạo dáng anh đào rủ nhẹ thanh thoát
  for (let i = 0; i < 6; i++) {
    const wa = (i / 6) * TAU + seed * 0.4 + 0.3;
    const wr = 3.15 + (i % 2) * 0.65;
    const wisp = new THREE.Mesh(sakuraCloudGeo, tones[i % 2 === 0 ? 1 : 0]);
    wisp.scale.set(0.68, 1.05, 0.68);
    wisp.position.set(Math.cos(wa) * wr, 4.95 + (i % 3) * 0.28, Math.sin(wa) * wr);
    wisp.rotation.y = wa;
    tree.add(wisp);
  }

  tree.scale.setScalar(scale);
  return tree;
}

function makeShrinePavilion(woodMat, roofMat, glowMat, tiers = 2) {
  const g = new THREE.Group();
  // Bệ đá tam cấp + Hiên gỗ Engawa truyền thống
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(8.2, 1.1, 8.2), woodMat);
  plinth.position.y = 0.55;
  const deck = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.65, 7.2), woodMat);
  deck.position.y = 1.42;
  g.add(plinth, deck);

  const pillarGeo = new THREE.CylinderGeometry(0.22, 0.26, 2.9, 8);
  let y = 1.75;
  for (let t = 0; t < tiers; t++) {
    const s = 1 - t * 0.22;
    const body = new THREE.Mesh(new THREE.BoxGeometry(5.1 * s, 2.7, 5.1 * s), woodMat);
    body.position.y = y + 1.35;
    const win = new THREE.Mesh(new THREE.BoxGeometry(5.26 * s, 1.55, 3.2 * s), glowMat);
    win.position.y = y + 1.42;
    const win2 = new THREE.Mesh(new THREE.BoxGeometry(3.2 * s, 1.55, 5.26 * s), glowMat);
    win2.position.y = y + 1.42;
    // 4 cột hiên gỗ 4 góc tạo chiều sâu kiến trúc thật
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const col = new THREE.Mesh(pillarGeo, woodMat);
        col.position.set(sx * 2.85 * s, y + 1.4, sz * 2.85 * s);
        g.add(col);
      }
    }
    // Mái ngói cong hếch kiểu đền chùa Nhật Bản (curvedEaveGeo!)
    const roof = new THREE.Mesh(curvedEaveGeo, roofMat);
    roof.scale.set(1.32 * s, 1.48 * s, 1.32 * s);
    roof.position.y = y + 2.65;
    roof.rotation.y = Math.PI / 4;
    g.add(body, win, win2, roof);
    y += 3.65;
  }
  const finial = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.24, 2.2, 8), glowMat);
  finial.position.y = y + 1.4;
  g.add(finial);
  return g;
}

/* ==========================================================================
   XÂY DỰNG 5 THẾ GIỚI 3D THỰC TẾ (ĐỊA HÌNH + CÔNG TRÌNH + ĐÈN + CÂY CỐI)
   ========================================================================== */
const themeGroups = [];
const themeAnims = [];

// 1. ĐỀN HAKUREI — KIẾN TRÚC THẦN ĐẠO NHẬT BẢN THUẦN TÚY (TRỤC CỔNG TORII BẮC–NAM + ĐIỆN CHÍNH + ANH ĐÀO)
function buildHakureiProps() {
  const g = new THREE.Group();
  const anim = { lanterns: [], talismans: [], treePetals: [] };
  const th = ARENA_THEMES[0];

  g.add(buildTerrainMesh(0, th.terrainCol, th.terrainEm));

  const redMat = new THREE.MeshStandardMaterial({ color: _art ? 0xffffff : 0xd62839, map: _art ? _art.woodRed : null, emissive: 0x3a0710, emissiveIntensity: 0.22, roughness: 0.52, metalness: 0.08 });
  const darkRoofMat = new THREE.MeshStandardMaterial({ color: _art ? 0x998090 : 0x261320, map: _art ? _art.roofTile : null, emissive: 0x140710, emissiveIntensity: 0.22, roughness: 0.65, flatShading: !_art });
  const stoneMat = new THREE.MeshStandardMaterial({ color: _art ? 0x9e8c92 : 0x5c474f, map: _art ? _art.gothicStone : null, roughness: 0.85, flatShading: !_art });
  const woodMat = new THREE.MeshStandardMaterial({ color: _art ? 0x8a484e : 0x4d2028, map: _art ? _art.woodRed : null, roughness: 0.72 });
  const shojiGlow = new THREE.MeshBasicMaterial({ color: 0xffe0a0, map: _art ? _art.shoji : null });
  const lanternMat = new THREE.MeshBasicMaterial({ color: 0xffe4aa, map: _art ? _art.lantern : null });
  const sakuraMat = new THREE.MeshStandardMaterial({ color: 0xff92bc, emissive: 0x9c2856, emissiveIntensity: 0.35, roughness: 0.62, flatShading: true });
  const trunkMat = new THREE.MeshStandardMaterial({ color: _art ? 0x947078 : 0x3b1c24, map: _art ? _art.bark : null, roughness: 0.88, flatShading: !_art });
  const ofudaMat = new THREE.MeshBasicMaterial({ color: 0xffffff, map: _art ? _art.ofuda : null, side: THREE.DoubleSide, transparent: true, opacity: 0.92, alphaTest: 0.1 });

  // Điện chính Đền Hakurei (ĐỘC QUYỀN Map 1) đứng uy nghi trên đỉnh đồi trục phía Bắc!
  const mainShrine = makeShrinePavilion(woodMat, darkRoofMat, shojiGlow, 2);
  const shY = getTerrainHeight(0, 0, -(R + 18));
  mainShrine.position.set(0, shY - 0.4, -(R + 18));
  mainShrine.scale.setScalar(1.9);
  g.add(mainShrine);

  // 6 Cổng Torii cong xếp CÓ QUY LUẬT dọc lối hành hương Bắc–Nam & 2 cổng phụ Đông–Tây (tuyệt đối ngoài r >= R + 6!)
  const postGeo = new THREE.CylinderGeometry(0.32, 0.42, 9.6, 10);
  const footGeo = new THREE.CylinderGeometry(0.52, 0.68, 1.1, 10);
  const topMidGeo = new THREE.BoxGeometry(5.8, 0.56, 0.78);
  const topWingGeo = new THREE.BoxGeometry(2.2, 0.48, 0.76);
  const capMidGeo = new THREE.BoxGeometry(6.1, 0.26, 0.92);
  const subGeo = new THREE.BoxGeometry(6.8, 0.38, 0.52);
  const plaqueGeo = new THREE.BoxGeometry(0.95, 1.35, 0.26);

  const toriiLayout = [
    [0, -(R + 7.5), 0],
    [0, -(R + 12.5), 0],
    [0, R + 7.5, Math.PI],
    [0, R + 13.0, Math.PI],
    [-(R + 8.0), 0, Math.PI / 2],
    [R + 8.0, 0, -Math.PI / 2]
  ];
  for (let i = 0; i < toriiLayout.length; i++) {
    const [tx, tz, ry] = toriiLayout[i];
    const ty = Math.max(-0.5, getTerrainHeight(0, tx, tz));
    const torii = new THREE.Group();
    const pL = new THREE.Mesh(postGeo, redMat); pL.position.set(-2.5, 4.8, 0);
    const pR = new THREE.Mesh(postGeo, redMat); pR.position.set(2.5, 4.8, 0);
    const fL = new THREE.Mesh(footGeo, darkRoofMat); fL.position.set(-2.5, 0.55, 0);
    const fR = new THREE.Mesh(footGeo, darkRoofMat); fR.position.set(2.5, 0.55, 0);
    const topMid = new THREE.Mesh(topMidGeo, redMat); topMid.position.set(0, 9.45, 0);
    const capMid = new THREE.Mesh(capMidGeo, darkRoofMat); capMid.position.set(0, 9.86, 0);
    const wingL = new THREE.Mesh(topWingGeo, redMat); wingL.position.set(-3.75, 9.72, 0); wingL.rotation.z = -0.24;
    const wingR = new THREE.Mesh(topWingGeo, redMat); wingR.position.set(3.75, 9.72, 0); wingR.rotation.z = 0.24;
    const capL = new THREE.Mesh(topWingGeo, darkRoofMat); capL.position.set(-3.82, 10.02, 0); capL.rotation.z = -0.24; capL.scale.set(1.06, 0.48, 1.15);
    const capR = new THREE.Mesh(topWingGeo, darkRoofMat); capR.position.set(3.82, 10.02, 0); capR.rotation.z = 0.24; capR.scale.set(1.06, 0.48, 1.15);
    const subBar = new THREE.Mesh(subGeo, redMat); subBar.position.set(0, 7.8, 0);
    const plaque = new THREE.Mesh(plaqueGeo, darkRoofMat); plaque.position.set(0, 8.62, 0);
    torii.add(pL, pR, fL, fR, topMid, capMid, wingL, wingR, capL, capR, subBar, plaque);
    torii.position.set(tx, ty - 0.6, tz);
    torii.rotation.y = ry;
    g.add(torii);
    addGroundShadow(g, tx, ty + 0.05, tz, 7.5, 4.0);

    const lan = new THREE.Mesh(gourdLanternGeo, lanternMat);
    lan.scale.setScalar(1.05);
    lan.position.set(tx, ty + 5.8, tz);
    const lg = glow(0xff9c4a, 3.8, 0.82);
    lg.position.copy(lan.position);
    g.add(lan, lg);
    anim.lanterns.push({ m: lan, g: lg, x: tx, z: tz, y: ty + 5.8, ph: i * 0.9 });
  }

  // 10 Đèn đá Toro (ĐỘC QUYỀN Map 1) xếp dọc rìa ngoài sân đền (r >= R + 5.2)
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU + 0.22;
    const rad = getOrganicClearingRadius(a) + 0.6;
    const lx = Math.cos(a) * rad, lz = Math.sin(a) * rad;
    const ly = Math.max(-0.4, getTerrainHeight(0, lx, lz));
    const stL = makeStoneLantern(stoneMat, shojiGlow);
    stL.position.set(lx, ly, lz);
    g.add(stL);
    const gl = glow(0xffb55a, 2.5, 0.72);
    gl.position.set(lx, ly + 2.9, lz);
    g.add(gl);
  }

  // 12 Đại thụ Anh Đào 3D tự nhiên (ĐỘC QUYỀN Map 1) + Mưa cánh hoa Anh Đào rơi trực tiếp từ từng tán cây!
  const petalTex = (_art && _art.sakuraPetal) ? _art.sakuraPetal : null;
  const petalMats = [
    new THREE.MeshStandardMaterial({ color: petalTex ? 0xffffff : 0xffd6e8, map: petalTex, emissive: 0x451228, emissiveIntensity: 0.24, roughness: 0.65, alphaTest: petalTex ? 0.16 : 0, side: THREE.DoubleSide }),
    new THREE.MeshStandardMaterial({ color: petalTex ? 0xffc2dc : 0xff9ec8, map: petalTex, emissive: 0x3b0e22, emissiveIntensity: 0.22, roughness: 0.68, alphaTest: petalTex ? 0.16 : 0, side: THREE.DoubleSide }),
    new THREE.MeshStandardMaterial({ color: petalTex ? 0xffeff6 : 0xffeef5, map: petalTex, emissive: 0x4a1a30, emissiveIntensity: 0.20, roughness: 0.62, alphaTest: petalTex ? 0.16 : 0, side: THREE.DoubleSide })
  ];
  const rrP = seedRnd(9011);

  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU + 0.12;
    if (Math.abs(Math.cos(a)) < 0.16) continue; // Chừa lối hành hương trục Bắc–Nam rõ ràng
    const rad = R + 10.8 + (i % 3) * 5.0;
    const x = Math.cos(a) * rad, z = Math.sin(a) * rad;
    const y = getTerrainHeight(0, x, z);
    const sc = 1.36 + (i % 3) * 0.26;
    const tree = makeSakuraTree(trunkMat, sakuraMat, sc, _art ? _art.sakuraFoliage : null, i);
    tree.position.set(x, y - 0.45, z);
    tree.rotation.y = i * 1.45;
    g.add(tree);
    addGroundShadow(g, x, y + 0.04, z, 6.2 * sc, 6.2 * sc);

    // 14 Cánh hoa Anh Đào rơi lả tả liên tục từ chính tán của từng cây xuống gốc!
    const petalsPerTree = 14;
    for (let k = 0; k < petalsPerTree; k++) {
      const pm = new THREE.Mesh(sakuraPetalGeo, petalMats[(i + k) % petalMats.length]);
      const pSc = 0.78 + rrP() * 0.62;
      pm.scale.setScalar(pSc);
      const pa = rrP() * TAU;
      const pr = (0.5 + Math.sqrt(rrP()) * 3.85) * sc;
      const topY = y + (4.9 + rrP() * 2.8) * sc;
      const groundY = y + 0.12;
      pm.position.set(x + Math.cos(pa) * pr, groundY + (topY - groundY) * (k / petalsPerTree), z + Math.sin(pa) * pr);
      g.add(pm);
      anim.treePetals.push({
        m: pm,
        tx: x, ty: y, tz: z,
        rx: Math.cos(pa) * pr, rz: Math.sin(pa) * pr,
        topY, groundY,
        baseSc: pSc,
        prog: k / petalsPerTree + rrP() * 0.07,
        fallSpd: 0.105 + rrP() * 0.065,
        swayAmp: 0.65 + rrP() * 0.85,
        swayFreq: 1.4 + rrP() * 1.2,
        driftX: (0.9 + rrP() * 1.4) * (rrP() > 0.35 ? 1 : -0.4),
        driftZ: (0.6 + rrP() * 1.2) * (rrP() > 0.4 ? 1 : -0.5),
        ph: rrP() * TAU,
        spinX: 1.5 + rrP() * 2.2,
        spinY: 1.1 + rrP() * 1.8,
        spinZ: 1.3 + rrP() * 2.0
      });
    }
  }

  scatterBoulders(g, 0, stoneMat, 18, R + 7.5, R + 24, 1101);

  const sunsetSun = new THREE.Mesh(new THREE.SphereGeometry(14, 24, 24), new THREE.MeshBasicMaterial({ color: 0xff8c5a }));
  sunsetSun.position.set(0, 19, -78);
  const sunHalo = glow(0xff4d7a, 54, 0.7);
  sunHalo.position.copy(sunsetSun.position);
  g.add(sunsetSun, sunHalo);

  // 16 Lá bùa Ofuda bay nhẹ vòng ngoài sân đền
  const ofudaGeo = new THREE.PlaneGeometry(0.6, 1.45);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * TAU;
    const r = R + 6.5 + (i % 3) * 3.0;
    const y = 3.5 + (i % 4) * 1.8;
    const m = new THREE.Mesh(ofudaGeo, ofudaMat);
    m.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
    g.add(m);
    anim.talismans.push({ m, a, r, y, spd: 0.08 + (i % 3) * 0.03, ph: i * 1.1 });
  }

  scene.add(g);
  return { group: g, anim };
}

// 2. HỒNG MA QUÁN — ĐIỀN TRANG LÂU ĐÀI GOTHIC QUÝ TỘC CHÂU ÂU (ĐẠI ĐIỆN + THÁP ĐỒNG HỒ + 2 NHÀ TRÀ GAZEBO + 4 VƯỜN HỒNG NHUNG + 2 ĐÀI PHUN NƯỚC + 14 ĐÈN ĐƯỜNG + SÁCH PHÉP & CÁNH HỒNG BAY!)
function buildScarletProps() {
  const g = new THREE.Group();
  const anim = { candles: [], crystals: [], moonRing: null, clockHands: [], fountainDrops: [], grimoires: [], rosePetals: [] };
  const th = ARENA_THEMES[1];

  g.add(buildTerrainMesh(1, th.terrainCol, th.terrainEm));

  const stoneMat = new THREE.MeshStandardMaterial({ color: _art ? 0x9e7482 : 0x3b1f29, map: _art ? _art.gothicStone : null, emissive: 0x16040b, emissiveIntensity: 0.24, roughness: 0.74, metalness: 0.18, flatShading: !_art });
  const darkStoneMat = new THREE.MeshStandardMaterial({ color: _art ? 0x6b4c58 : 0x26121a, map: _art ? _art.gothicStone : null, emissive: 0x100308, emissiveIntensity: 0.20, roughness: 0.82, metalness: 0.14 });
  const marbleMat = new THREE.MeshStandardMaterial({ color: 0xb89ea8, map: _art ? _art.gothicStone : null, emissive: 0x1c0812, emissiveIntensity: 0.16, roughness: 0.56, metalness: 0.12 });
  const roofMat = new THREE.MeshStandardMaterial({ color: _art ? 0xa63c58 : 0x5c1026, map: _art ? _art.roofTile : null, emissive: 0x24040e, emissiveIntensity: 0.26, roughness: 0.55, flatShading: !_art });
  const moatMat = new THREE.MeshStandardMaterial({ color: 0x360814, emissive: 0x59091d, emissiveIntensity: 0.38, roughness: 0.14, metalness: 0.72 });
  const windowGlow = new THREE.MeshBasicMaterial({ color: _art ? 0xffccd8 : 0xff3b5c, map: _art ? _art.stainedGlass : null });
  const lampGlassMat = new THREE.MeshBasicMaterial({ color: 0xffd28a });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x1a0e14, metalness: 0.78, roughness: 0.32 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xd4a446, metalness: 0.82, roughness: 0.28 });
  const velvetMat = new THREE.MeshStandardMaterial({ color: 0x8f0d28, roughness: 0.82, metalness: 0.06 });
  const hedgeMat = new THREE.MeshStandardMaterial({ color: _art && _art.crimsonRoseHedge ? 0xffffff : 0x183d28, map: _art ? _art.crimsonRoseHedge : null, emissive: 0x12060c, emissiveIntensity: 0.2, roughness: 0.88 });
  const cypressMat = new THREE.MeshStandardMaterial({ color: 0x162b26, emissive: 0x0a1414, emissiveIntensity: 0.18, roughness: 0.9, flatShading: false });
  const trunkDarkMat = new THREE.MeshStandardMaterial({ color: 0x24141a, map: _art ? _art.bark : null, roughness: 0.9 });
  const bannerMat = _art && _art.gothicBanner
    ? new THREE.MeshStandardMaterial({ map: _art.gothicBanner, alphaTest: 0.25, side: THREE.DoubleSide, roughness: 0.72 })
    : roofMat;

  // === 1. HÀO NƯỚC ĐỎ & BỜ KÈ ĐÁ GOTHIC BAO QUANH SÂN ĐẤU (r = R + 4.5 .. R + 21) ===
  const moat = new THREE.Mesh(new THREE.RingGeometry(R + 4.5, R + 21.5, 56), moatMat);
  moat.rotation.x = -Math.PI / 2;
  moat.position.y = -3.2;
  g.add(moat);

  // Vòng kè đá chạm khắc viền ngoài mặt hào
  const outerQuay = new THREE.Mesh(new THREE.RingGeometry(R + 18.8, R + 22.8, 48), darkStoneMat);
  outerQuay.rotation.x = -Math.PI / 2;
  outerQuay.position.y = -0.75;
  g.add(outerQuay);

  // === 2. 4 CÂY CẦU ĐÁ VÒM GOTHIC (Bắc–Nam chính rộng + Đông–Tây nối sang 2 Lầu Trà Gazebo!) ===
  const bridgeDeckGeo = new THREE.BoxGeometry(7.6, 1.0, 15.5);
  const bridgeRailGeo = new THREE.BoxGeometry(0.45, 1.25, 15.5);
  const bridgePierGeo = new THREE.BoxGeometry(7.0, 4.2, 1.5);
  const brazierGeo = new THREE.CylinderGeometry(0.72, 0.36, 1.35, 10);
  const bridgeCarpetMat = _art && _art.gothicCarpet
    ? new THREE.MeshStandardMaterial({ map: _art.gothicCarpet, roughness: 0.85 })
    : velvetMat;

  for (const sz of [-1, 1]) {
    const br = new THREE.Group();
    const deck = new THREE.Mesh(bridgeDeckGeo, stoneMat); deck.position.y = -0.5;
    const carpet = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 15.0), bridgeCarpetMat);
    carpet.rotation.x = -Math.PI / 2; carpet.position.y = 0.04;
    const rL = new THREE.Mesh(bridgeRailGeo, stoneMat); rL.position.set(-3.6, 0.55, 0);
    const rR = new THREE.Mesh(bridgeRailGeo, stoneMat); rR.position.set(3.6, 0.55, 0);
    // Trụ cầu đá cắm sâu xuống đáy hào nước tạo dáng cầu vòm có chiều sâu thật
    for (const pz of [-5.2, 0, 5.2]) {
      const pier = new THREE.Mesh(bridgePierGeo, darkStoneMat); pier.position.set(0, -2.5, pz); br.add(pier);
    }
    br.add(deck, carpet, rL, rR);
    for (const bx of [-3.6, 3.6]) {
      for (const bz of [-4.6, 4.2]) {
        const bwl = new THREE.Mesh(brazierGeo, ironMat); bwl.position.set(bx, 1.55, bz);
        br.add(bwl);
        const wx = bx, wz = sz * (R + 10.6) + bz;
        const fl = glow(0xff4228, 3.4, 0.85);
        fl.position.set(wx, 2.55, wz);
        g.add(fl);
        anim.candles.push({ g: fl, x: wx, z: wz, ph: bx + bz });
      }
    }
    br.position.set(0, 0, sz * (R + 10.6));
    g.add(br);
  }

  // 2 Cầu đi bộ Đông–Tây nối từ sân đấu ra 2 Lầu Trà Gazebo giữa hào nước!
  const sideBridgeDeck = new THREE.BoxGeometry(10.5, 0.85, 5.0);
  const sideBridgeRail = new THREE.BoxGeometry(10.5, 1.05, 0.38);
  for (const sx of [-1, 1]) {
    const sbr = new THREE.Group();
    const dk = new THREE.Mesh(sideBridgeDeck, stoneMat); dk.position.y = -0.45;
    const cp = new THREE.Mesh(new THREE.PlaneGeometry(10.0, 2.6), bridgeCarpetMat);
    cp.rotation.x = -Math.PI / 2; cp.rotation.z = Math.PI / 2; cp.position.y = 0.02;
    const rF = new THREE.Mesh(sideBridgeRail, stoneMat); rF.position.set(0, 0.48, 2.35);
    const rB = new THREE.Mesh(sideBridgeRail, stoneMat); rB.position.set(0, 0.48, -2.35);
    sbr.add(dk, cp, rF, rB);
    sbr.position.set(sx * (R + 8.6), 0, 0);
    g.add(sbr);
  }

  // === 3. MẶT TRĂNG ĐỎ KHỔNG LỒ PHÍA BẮC ===
  const moonGroup = new THREE.Group();
  const moonMesh = new THREE.Mesh(new THREE.SphereGeometry(15, 24, 24), new THREE.MeshBasicMaterial({ color: _art ? 0xffd0d8 : 0xff2644, map: _art ? _art.moonCrimson : null }));
  const moonHalo = glow(0xff1e42, 52, 0.78);
  const moonRing = new THREE.Mesh(new THREE.RingGeometry(16.8, 17.8, 48), basicGlow(0xff7090, 0.6));
  moonGroup.add(moonMesh, moonHalo, moonRing);
  moonGroup.position.set(0, 23, -76);
  g.add(moonGroup);
  anim.moonRing = moonRing;

  // === 4. ĐẠI ĐIỆN HỒNG MA QUÁN PHÍA BẮC (THÁP ĐỒNG HỒ + 2 CÁNH CUNG ĐIỆN + 2 THÁP CHUÔNG + 2 CÁNH THƯ VIỆN ÔM GÓC ĐÔNG-BẮC & TÂY-BẮC!) ===
  // 4A. Tháp Đồng Hồ Trung Tâm (mặt đồng hồ La Mã thoáng 100%, thêm ban công hoàng gia + 2 chóp nhọn đôi!)
  const clockTower = new THREE.Group();
  const ctBody = new THREE.Mesh(new THREE.BoxGeometry(10.2, 23.5, 9.8), stoneMat); ctBody.position.y = 10.2;
  const ctButtGeo = new THREE.BoxGeometry(1.75, 22.5, 1.75);
  for (const sx of [-5.1, 5.1]) {
    for (const sz of [-4.9, 4.9]) {
      const bt = new THREE.Mesh(ctButtGeo, stoneMat); bt.position.set(sx, 9.6, sz); clockTower.add(bt);
    }
    // 2 Chóp nhọn nhỏ hai bên mái Tháp Đồng Hồ kiểu Gothic châu Âu
    const pinnShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.85, 5.2, 8), stoneMat);
    pinnShaft.position.set(sx * 0.92, 23.5, 3.8);
    const pinnTip = new THREE.Mesh(new THREE.ConeGeometry(0.95, 3.6, 8), roofMat);
    pinnTip.position.set(sx * 0.92, 27.6, 3.8);
    clockTower.add(pinnShaft, pinnTip);
  }
  const ctRoof = new THREE.Mesh(new THREE.ConeGeometry(8.6, 12.0, 8), roofMat); ctRoof.position.y = 27.6;
  const ctBezel = new THREE.Mesh(new THREE.TorusGeometry(3.88, 0.30, 10, 32), brassMat); ctBezel.position.set(0, 16.0, 5.02);
  const ctFace = new THREE.Mesh(new THREE.CircleGeometry(3.72, 28), new THREE.MeshBasicMaterial({ color: 0xffe8c2, map: _art ? _art.clockFace : null }));
  ctFace.position.set(0, 16.0, 5.06);
  const handBig = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.9, 0.15), new THREE.MeshBasicMaterial({ color: 0x1a0408 }));
  handBig.position.set(0, 16.0, 5.16);
  const handSmall = new THREE.Mesh(new THREE.BoxGeometry(0.36, 2.0, 0.15), new THREE.MeshBasicMaterial({ color: 0x8f0d22 }));
  handSmall.position.set(0, 16.0, 5.20);
  // Cổng chính kính màu đỏ + Ban công & bậc thềm nhung đỏ dẫn ra Cầu Bắc
  const ctDoor = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 7.0), windowGlow); ctDoor.position.set(0, 4.6, 5.02);
  const ctPorch = new THREE.Mesh(new THREE.BoxGeometry(8.2, 1.4, 3.4), stoneMat); ctPorch.position.set(0, 0.5, 6.2);
  const ctBalcony = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.6, 2.2), marbleMat); ctBalcony.position.set(0, 9.6, 5.8);
  clockTower.add(ctBody, ctRoof, ctBezel, ctFace, handBig, handSmall, ctDoor, ctPorch, ctBalcony);
  clockTower.position.set(0, -1.6, -(R + 18.8));
  g.add(clockTower);
  anim.clockHands.push({ big: handBig, small: handSmall });

  // 4B. Hai Cánh Cung Điện Chính + Hai Tháp Chuông Góc + Hai Cánh Thư Viện / Nhà Kính Ôm Góc NE & NW!
  const wingBodyGeo = new THREE.BoxGeometry(20, 13.8, 8.4);
  const wingRoofGeo = new THREE.CylinderGeometry(0.1, 6.3, 21.0, 4);
  wingRoofGeo.rotateZ(Math.PI / 2); wingRoofGeo.rotateX(Math.PI / 4);
  const annexBodyGeo = new THREE.BoxGeometry(15.5, 10.6, 7.2);
  const annexRoofGeo = new THREE.CylinderGeometry(0.1, 5.2, 16.2, 4);
  annexRoofGeo.rotateZ(Math.PI / 2); annexRoofGeo.rotateX(Math.PI / 4);
  const winGeo = new THREE.PlaneGeometry(2.3, 4.8);
  const roseWinGeo = new THREE.CircleGeometry(2.1, 18);
  const merlonGeo = new THREE.BoxGeometry(1.6, 1.35, 1.8);
  const wallBannerGeo = new THREE.PlaneGeometry(2.6, 5.2);
  const cornerShaftGeo = new THREE.CylinderGeometry(2.7, 3.1, 19.0, 12);
  const cornerSpireGeo = new THREE.ConeGeometry(3.6, 9.8, 12);

  for (const sx of [-1, 1]) {
    // Cánh cung điện nối liền Tháp Đồng Hồ
    const wing = new THREE.Group();
    const wb = new THREE.Mesh(wingBodyGeo, stoneMat); wb.position.y = 5.6;
    const wr = new THREE.Mesh(wingRoofGeo, roofMat); wr.position.y = 14.8; wr.scale.set(1, 0.84, 0.96);
    wing.add(wb, wr);
    for (let k = -1; k <= 1; k++) {
      const wn = new THREE.Mesh(winGeo, windowGlow); wn.position.set(k * 5.6, 6.8, 4.32); wing.add(wn);
      const butt = new THREE.Mesh(new THREE.BoxGeometry(1.1, 12.5, 1.2), darkStoneMat); butt.position.set(k * 5.6 + 2.8, 5.5, 4.35); wing.add(butt);
    }
    const bn = new THREE.Mesh(wallBannerGeo, bannerMat); bn.position.set(sx * 2.8, 5.2, 4.45); wing.add(bn);
    wing.position.set(sx * 15.2, -1.5, -(R + 17.8));
    wing.rotation.y = sx * -0.14;
    g.add(wing);

    // Tháp Chuông Góc Cung Điện
    const cTower = new THREE.Group();
    const sh = new THREE.Mesh(cornerShaftGeo, stoneMat); sh.position.y = 7.8;
    const colC = new THREE.Mesh(new THREE.CylinderGeometry(3.3, 2.8, 1.5, 12), stoneMat); colC.position.y = 17.2;
    const sp = new THREE.Mesh(cornerSpireGeo, roofMat); sp.position.y = 22.6;
    const cw = new THREE.Mesh(winGeo, windowGlow); cw.position.set(0, 10.6, 2.95);
    cTower.add(sh, colC, sp, cw);
    const cx = sx * 27.4, cz = -(R + 15.2);
    cTower.position.set(cx, -1.6, cz);
    cTower.rotation.y = sx * -0.35;
    g.add(cTower);
    const cFl = glow(0xff3858, 4.0, 0.85); cFl.position.set(cx, 25.6, cz); g.add(cFl);
    anim.candles.push({ g: cFl, x: cx, z: cz, ph: sx * 1.4 });

    // Cánh Thư Viện & Nhà Kính Vòm Hồng (ôm trọn góc Đông-Bắc & Tây-Bắc, lấp hoàn toàn khoảng trống chéo!)
    const annex = new THREE.Group();
    const ab = new THREE.Mesh(annexBodyGeo, stoneMat); ab.position.y = 4.2;
    const ar = new THREE.Mesh(annexRoofGeo, roofMat); ar.position.y = 11.4; ar.scale.set(1, 0.8, 0.95);
    const rWin = new THREE.Mesh(roseWinGeo, windowGlow); rWin.position.set(0, 6.2, 3.72);
    const rRing = new THREE.Mesh(new THREE.TorusGeometry(2.15, 0.18, 8, 20), brassMat); rRing.position.set(0, 6.2, 3.76);
    annex.add(ab, ar, rWin, rRing);
    for (const kx of [-4.8, 4.8]) {
      const aw = new THREE.Mesh(winGeo, windowGlow); aw.scale.set(0.85, 0.85, 1); aw.position.set(kx, 5.0, 3.72); annex.add(aw);
    }
    const ax = sx * 36.8, az = -(R + 5.8);
    annex.position.set(ax, -1.4, az);
    annex.rotation.y = sx * -0.82;
    g.add(annex);
    addGroundShadow(g, ax, -0.4, az, 14, 9);
  }

  // === 5. HAI LẦU TRÀ GOTHIC (WROUGHT-IRON TEA GAZEBOS) NỔI TRÊN MẶT HÀO Ở MẠN ĐÔNG & TÂY! ===
  const gazBaseGeo = new THREE.CylinderGeometry(5.2, 5.8, 4.0, 8);
  const gazColGeo = new THREE.CylinderGeometry(0.18, 0.22, 5.6, 8);
  const gazDomeGeo = new THREE.SphereGeometry(4.4, 14, 10, 0, TAU, 0, Math.PI * 0.5);
  for (const sx of [-1, 1]) {
    const gx = sx * (R + 15.8), gz = 0;
    const gaz = new THREE.Group();
    const base = new THREE.Mesh(gazBaseGeo, stoneMat); base.position.y = -2.0;
    const floorDisk = new THREE.Mesh(new THREE.CylinderGeometry(4.8, 4.8, 0.35, 8), marbleMat); floorDisk.position.y = 0.15;
    gaz.add(base, floorDisk);
    // 6 Cột sắt rèn mảnh + Vòm mái sắt rèn Gothic thoáng đẹp + Bàn trà phủ khăn nhung đỏ giữa lầu
    for (let k = 0; k < 6; k++) {
      const ka = (k / 6) * TAU;
      const col = new THREE.Mesh(gazColGeo, ironMat); col.position.set(Math.cos(ka) * 4.0, 3.0, Math.sin(ka) * 4.0); gaz.add(col);
      // Lan can thấp quanh lầu trà (chừa lối vào cầu)
      const isEntrance = (sx > 0 && k === 3) || (sx < 0 && k === 0);
      if (!isEntrance) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.75, 0.18), ironMat);
        const ra = ka + Math.PI / 6;
        rail.position.set(Math.cos(ra) * 3.85, 0.72, Math.sin(ra) * 3.85);
        rail.rotation.y = -ra + Math.PI / 2;
        gaz.add(rail);
      }
    }
    const cornice = new THREE.Mesh(new THREE.TorusGeometry(4.15, 0.22, 8, 24), brassMat);
    cornice.rotation.x = Math.PI / 2; cornice.position.y = 5.8;
    const dome = new THREE.Mesh(gazDomeGeo, roofMat); dome.position.y = 5.8; dome.scale.set(1, 0.78, 1);
    const finial = new THREE.Mesh(new THREE.ConeGeometry(0.45, 2.4, 8), brassMat); finial.position.y = 10.2;
    // Bàn trà quý tộc & bình trà vàng bên trong Lầu Trà
    const tableBase = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.65, 1.35, 10), marbleMat); tableBase.position.y = 0.9;
    const tableTop = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.45, 0.28, 14), velvetMat); tableTop.position.y = 1.65;
    const teaPot = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 8), brassMat); teaPot.position.set(0, 1.98, 0);
    // Đèn chùm ấm áp treo dưới vòm lầu trà
    const gLan = new THREE.Mesh(new THREE.SphereGeometry(0.52, 10, 8), lampGlassMat); gLan.position.y = 4.6;
    const gGlow = glow(0xff9a44, 4.6, 0.85); gGlow.position.set(gx, 4.6, gz);
    gaz.add(cornice, dome, finial, tableBase, tableTop, teaPot, gLan);
    gaz.position.set(gx, 0, gz);
    g.add(gaz, gGlow);
    anim.candles.push({ g: gGlow, x: gx, z: gz, ph: sx * 2.2 });
  }

  // === 6. TƯỜNG THÀNH RĂNG CƯA & THÁP CANH MẠN ĐÔNG–TÂY + HÀNG RÀO ĐÁ THẤP PHÍA NAM (KHÔNG CHE CAMERA!) ===
  const sideWallGeo = new THREE.BoxGeometry(1.9, 5.4, 16.5);
  const watchShaftGeo = new THREE.CylinderGeometry(2.1, 2.5, 11.2, 12);
  const watchSpireGeo = new THREE.ConeGeometry(2.8, 5.8, 12);
  for (const sx of [-1, 1]) {
    // 2 Đoạn tường thành phía Bắc & Nam kẹp 2 bên Lầu Trà Đông–Tây
    for (const wz of [-14.2, 14.2]) {
      const sw = new THREE.Group();
      sw.add(new THREE.Mesh(sideWallGeo, stoneMat));
      for (let m = -3; m <= 3; m++) {
        const merl = new THREE.Mesh(merlonGeo, stoneMat); merl.position.set(0, 3.2, m * 2.4); sw.add(merl);
      }
      const bn = new THREE.Mesh(wallBannerGeo, bannerMat);
      bn.position.set(-sx * 1.08, 0.1, 0);
      bn.rotation.y = sx > 0 ? -Math.PI / 2 : Math.PI / 2;
      sw.add(bn);
      sw.position.set(sx * (R + 19.2), 0.1, wz);
      g.add(sw);
    }
    // 2 Tháp Canh tầm trung gọn gàng ở rìa Đông–Tây
    for (const wz of [-22.5, 22.5]) {
      const wt = new THREE.Group();
      const ws = new THREE.Mesh(watchShaftGeo, stoneMat); ws.position.y = 4.4;
      const wsp = new THREE.Mesh(watchSpireGeo, roofMat); wsp.position.y = 12.6;
      const ww = new THREE.Mesh(winGeo, windowGlow); ww.position.set(-sx * 2.32, 6.0, 0); ww.rotation.y = sx > 0 ? -Math.PI / 2 : Math.PI / 2; ww.scale.set(0.72, 0.70, 1);
      wt.add(ws, wsp, ww);
      const tx = sx * (R + 19.2);
      wt.position.set(tx, -1.2, wz);
      g.add(wt);
      const fl = glow(0xff9840, 3.2, 0.8); fl.position.set(tx, 14.8, wz); g.add(fl);
      anim.candles.push({ g: fl, x: tx, z: wz, ph: sx + wz * 0.1 });
    }
  }

  // === 7. 4 VƯỜN HOA HỒNG NHUNG QUÝ TỘC (NE, NW, SE, SW) + 2 ĐÀI PHUN NƯỚC ĐỎ (SE, SW) + 2 TƯỢNG ĐÀI THÁNH ĐÁ (NE, NW)! ===
  const gardenTerraceGeo = new THREE.CylinderGeometry(6.8, 7.6, 3.6, 8);
  const hedgeBlockGeo = new THREE.BoxGeometry(3.4, 1.45, 1.35);
  const roseBushGeo = sakuraCloudGeo;
  const fountDropGeo = new THREE.SphereGeometry(0.18, 8, 6);
  const fountDropMat = new THREE.MeshBasicMaterial({ color: 0xff4a72 });
  const rrS = seedRnd(2408);

  const gardenSpecs = [
    { ang: -Math.PI * 0.25, rad: R + 11.4, type: 'statue' },   // Đông-Bắc
    { ang: -Math.PI * 0.75, rad: R + 11.4, type: 'statue' },   // Tây-Bắc
    { ang:  Math.PI * 0.24, rad: R + 11.8, type: 'fountain' }, // Đông-Nam (thấp <= 4.2, thoáng camera!)
    { ang:  Math.PI * 0.76, rad: R + 11.8, type: 'fountain' }  // Tây-Nam (thấp <= 4.2, thoáng camera!)
  ];

  for (let gi = 0; gi < gardenSpecs.length; gi++) {
    const gs = gardenSpecs[gi];
    const gx = Math.cos(gs.ang) * gs.rad, gz = Math.sin(gs.ang) * gs.rad;
    const garden = new THREE.Group();
    const pad = new THREE.Mesh(gardenTerraceGeo, stoneMat); pad.position.y = -2.0;
    const rimPad = new THREE.Mesh(new THREE.CylinderGeometry(6.4, 6.6, 0.35, 8), marbleMat); rimPad.position.y = -0.1;
    garden.add(pad, rimPad);

    // 4 Hàng rào bụi hoa hồng nhung cắt tỉa vuông vức kiểu lâu đài Pháp + 6 Khóm hồng đỏ rực
    for (let k = 0; k < 4; k++) {
      const ha = (k / 4) * TAU + Math.PI / 4;
      const hb = new THREE.Mesh(hedgeBlockGeo, hedgeMat);
      hb.position.set(Math.cos(ha) * 4.5, 0.72, Math.sin(ha) * 4.5);
      hb.rotation.y = -ha + Math.PI / 2;
      garden.add(hb);
      const rb = new THREE.Mesh(roseBushGeo, hedgeMat);
      rb.scale.set(1.35, 1.45, 1.35);
      rb.position.set(Math.cos(ha + 0.45) * 4.8, 0.85, Math.sin(ha + 0.45) * 4.8);
      garden.add(rb);
    }

    if (gs.type === 'fountain') {
      // Đài Phun Nước Đá Cẩm Thạch 2 Tầng phun tia nước đỏ lấp lánh (thấp <= 4.0, tạo điểm nhấn cực sống động!)
      const basin = new THREE.Mesh(new THREE.CylinderGeometry(2.9, 2.5, 0.95, 12), marbleMat); basin.position.y = 0.52;
      const water = new THREE.Mesh(new THREE.CircleGeometry(2.65, 16), moatMat); water.rotation.x = -Math.PI / 2; water.position.y = 0.98;
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.72, 2.5, 10), marbleMat); stem.position.y = 1.8;
      const bowlMid = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 0.65, 0.55, 12), marbleMat); bowlMid.position.y = 2.65;
      const finialTop = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 8), brassMat); finialTop.position.y = 3.25;
      const fGlow = glow(0xff3864, 4.2, 0.72); fGlow.position.set(gx, 2.4, gz);
      garden.add(basin, water, stem, bowlMid, finialTop);
      g.add(fGlow);

      // 14 Giọt nước đỏ phun vồng liên tục từ đỉnh đài phun xuống hồ!
      for (let d = 0; d < 14; d++) {
        const dm = new THREE.Mesh(fountDropGeo, fountDropMat);
        g.add(dm);
        anim.fountainDrops.push({
          m: dm, fx: gx, fz: gz,
          ang: (d / 14) * TAU,
          prog: d / 14,
          spd: 0.72 + (d % 3) * 0.14,
          reach: 1.55 + (d % 2) * 0.75,
          peakH: 4.5 + (d % 3) * 0.45
        });
      }
    } else {
      // Tượng Đài Thiên Thần / Đỉnh Tháp Đá Cẩm Thạch cổ điển ở vườn NE & NW
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.5, 2.8), marbleMat); plinth.position.y = 0.78;
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.92, 3.6, 10), marbleMat); col.position.y = 3.2;
      const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.92, 1), windowGlow); orb.position.y = 5.6;
      const halo = new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.1, 8, 24), brassMat); halo.position.y = 5.6;
      const sGlow = glow(0xff3b68, 4.4, 0.8); sGlow.position.set(gx, 5.6, gz);
      garden.add(plinth, col, orb, halo);
      g.add(sGlow);
      anim.crystals.push({ m: halo, x: gx, z: gz, y: 5.6, ph: gi * 1.6 });
    }

    garden.position.set(gx, 0, gz);
    g.add(garden);

    // 15 Cánh hoa hồng nhung bay xoáy lên từ mỗi vườn hoa hồng (tổng 60 cánh!)
    const roseTex = (_art && _art.rosePetal) ? _art.rosePetal : null;
    const rosePetMat = new THREE.MeshStandardMaterial({
      color: roseTex ? 0xffffff : 0xe61c48, map: roseTex,
      emissive: 0x450516, emissiveIntensity: 0.25, roughness: 0.6,
      alphaTest: roseTex ? 0.16 : 0, side: THREE.DoubleSide
    });
    for (let k = 0; k < 15; k++) {
      const rp = new THREE.Mesh(sakuraPetalGeo, rosePetMat);
      const pSc = 0.85 + rrS() * 0.65;
      rp.scale.setScalar(pSc);
      g.add(rp);
      anim.rosePetals.push({
        m: rp, gx, gz,
        rad: 1.5 + rrS() * 5.2,
        ang: rrS() * TAU,
        spd: (0.28 + rrS() * 0.28) * (k % 2 ? 1 : -1),
        baseY: 0.9 + rrS() * 4.6,
        ampY: 0.45 + rrS() * 0.75,
        baseSc: pSc,
        ph: rrS() * TAU
      });
    }
  }

  // === 8. CỔNG SẮT RÈN MỞ RỘNG PHÍA NAM + LAN CAN ĐÁ THẤP BỜ NAM (100% THOÁNG TẦM NHÌN CAMERA!) ===
  const pierGeo = new THREE.BoxGeometry(2.2, 4.2, 2.2);
  const gateLeafGeo = new THREE.BoxGeometry(3.8, 3.2, 0.18);
  for (const sx of [-1, 1]) {
    const px = sx * 4.9, pz = R + 18.2;
    const pier = new THREE.Mesh(pierGeo, stoneMat); pier.position.set(px, 1.5, pz);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.45, 2.6), marbleMat); cap.position.set(px, 3.7, pz);
    const bwl = new THREE.Mesh(brazierGeo, ironMat); bwl.position.set(px, 4.4, pz);
    const fl = glow(0xff4228, 3.6, 0.88); fl.position.set(px, 5.4, pz);
    // Cánh cổng sắt rèn mở rộng sang hai bên chào đón vào sân lâu đài
    const leaf = new THREE.Mesh(gateLeafGeo, ironMat);
    leaf.position.set(px + sx * 1.4, 1.5, pz - 1.5);
    leaf.rotation.y = sx * -0.78;
    g.add(pier, cap, bwl, fl, leaf);
    anim.candles.push({ g: fl, x: px, z: pz, ph: sx * 2.1 });
  }
  // Hàng lan can đá thấp & bồn hoa hồng uốn cong dọc bờ Nam-Đông & Nam-Tây (cao <= 1.8, tuyệt đối không che màn hình!)
  for (let i = 0; i < 10; i++) {
    const a = (i < 5) ? (0.14 + i * 0.145) : (Math.PI - 0.14 - (i - 5) * 0.145);
    const rad = R + 19.6;
    const lx = Math.cos(a) * rad, lz = Math.sin(a) * rad;
    const bal = new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.35, 0.9), stoneMat);
    bal.position.set(lx, 0.25, lz);
    bal.rotation.y = -a + Math.PI / 2;
    const hb = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.95, 1.15), hedgeMat);
    hb.position.set(lx * 0.96, 0.1, lz * 0.96);
    hb.rotation.y = -a + Math.PI / 2;
    g.add(bal, hb);
  }

  // === 9. 14 CỘT ĐÈN ĐƯỜNG GOTHIC SẮT RÈN PHÁT SÁNG CHẠY ĐỀU 360° QUANH BỜ SÂN ĐẤU! ===
  const lampPostGeo = new THREE.CylinderGeometry(0.11, 0.18, 4.2, 8);
  const lampBaseGeo = new THREE.CylinderGeometry(0.32, 0.44, 0.85, 8);
  const lampHeadGeo = new THREE.CylinderGeometry(0.34, 0.22, 0.72, 6);
  const lampCapGeo = new THREE.ConeGeometry(0.45, 0.42, 6);
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * TAU + 0.11;
    // Chừa đúng lối lên 4 cây cầu
    if (Math.abs(Math.cos(a)) < 0.12 || Math.abs(Math.sin(a)) < 0.11) continue;
    const rad = getOrganicClearingRadius(a) + 0.85;
    const lx = Math.cos(a) * rad, lz = Math.sin(a) * rad;
    const ly = Math.max(-0.35, getTerrainHeight(1, lx, lz));
    const lp = new THREE.Group();
    const lb = new THREE.Mesh(lampBaseGeo, ironMat); lb.position.y = 0.42;
    const lShaft = new THREE.Mesh(lampPostGeo, ironMat); lShaft.position.y = 2.5;
    const lGlass = new THREE.Mesh(lampHeadGeo, lampGlassMat); lGlass.position.y = 4.7;
    const lCap = new THREE.Mesh(lampCapGeo, ironMat); lCap.position.y = 5.22;
    lp.add(lb, lShaft, lGlass, lCap);
    lp.position.set(lx, ly, lz);
    g.add(lp);
    const lGlow = glow(0xff9642, 3.0, 0.76);
    lGlow.position.set(lx, ly + 4.7, lz);
    g.add(lGlow);
    anim.candles.push({ g: lGlow, x: lx, z: lz, ph: i * 0.85 });
  }

  // === 10. 10 CÂY TRẮC BÁCH DIỆP & CỔ THỤ GOTHIC BAO NGOÀI TƯỜNG THÀNH (ĐÔNG / TÂY / BẮC — TẠO CHIỀU SÂU RỪNG LÂU ĐÀI!) ===
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI * 0.92 + (i / 9) * (Math.PI * 0.84) + (i % 2 === 0 ? 0.04 : -0.04);
    // Đan xen 2 bên sườn Đông–Tây & sau cánh cung điện (tuyệt đối không chắn phía Nam và Tháp Đồng Hồ!)
    const ang = (i < 5) ? (-Math.PI * 0.08 - i * 0.17) : (-Math.PI * 0.92 + (i - 5) * 0.17);
    if (Math.abs(Math.cos(ang)) < 0.28) continue;
    const rad = R + 24.5 + (i % 3) * 3.8;
    const tx = Math.cos(ang) * rad, tz = Math.sin(ang) * rad;
    const ty = getTerrainHeight(1, tx, tz);
    const cyp = new THREE.Group();
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.55, 4.5, 8), trunkDarkMat); tr.position.y = 2.2;
    cyp.add(tr);
    for (let lv = 0; lv < 3; lv++) {
      const puff = new THREE.Mesh(sakuraCloudGeo, cypressMat);
      const r = 2.4 - lv * 0.52;
      puff.scale.set(r * 0.78, r * 1.95, r * 0.78);
      puff.position.set(((lv + i) % 2 ? 0.18 : -0.18), 4.6 + lv * 2.8, 0);
      cyp.add(puff);
    }
    cyp.position.set(tx, ty - 0.5, tz);
    cyp.scale.setScalar(1.15 + (i % 3) * 0.25);
    g.add(cyp);
  }

  // === 11. 6 ĐÈN CHÙM NẾN ĐỒNG GOTHIC + 10 QUYỂN SÁCH MA PHÁP PATCHOULI BAY QUANH LẦU TRÀ & THƯ VIỆN! ===
  const chandRingGeo = new THREE.TorusGeometry(0.95, 0.08, 8, 20);
  const candleGeo = new THREE.CylinderGeometry(0.08, 0.09, 0.65, 8);
  const candleMat = new THREE.MeshBasicMaterial({ color: 0xffe4b8 });
  for (const sx of [-1, 1]) {
    for (const [cz, cy] of [[-24, 5.8], [-11, 5.4], [11, 5.4]]) {
      const cx = sx * (R + 9.8);
      const ch = new THREE.Group();
      const ringM = new THREE.Mesh(chandRingGeo, brassMat); ringM.rotation.x = Math.PI / 2; ch.add(ringM);
      for (let k = 0; k < 4; k++) {
        const ka = (k / 4) * TAU;
        const cd = new THREE.Mesh(candleGeo, candleMat); cd.position.set(Math.cos(ka) * 0.92, 0.35, Math.sin(ka) * 0.92); ch.add(cd);
      }
      ch.add(glow(0xff7838, 3.0, 0.7));
      ch.position.set(cx, cy, cz);
      g.add(ch);
      anim.crystals.push({ m: ch, x: cx, z: cz, y: cy, ph: cx * 0.1 + cz * 0.1 });
    }
  }

  // 10 Quyển sách ma pháp mở trang phát sáng bay lơ lửng quanh 2 cánh Thư Viện Đông–Tây
  const coverMat = new THREE.MeshStandardMaterial({ color: 0x6b0b28, roughness: 0.55, metalness: 0.35 });
  const pageMat = new THREE.MeshBasicMaterial({ color: 0xfff0c8, side: THREE.DoubleSide });
  const coverGeo = new THREE.BoxGeometry(0.65, 0.06, 0.92);
  for (let i = 0; i < 10; i++) {
    const bk = new THREE.Group();
    const pL = new THREE.Mesh(coverGeo, coverMat); pL.position.x = -0.32; pL.rotation.z = 0.32;
    const pR = new THREE.Mesh(coverGeo, coverMat); pR.position.x = 0.32; pR.rotation.z = -0.32;
    const pgL = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.84), pageMat); pgL.position.set(-0.31, 0.05, 0); pgL.rotation.x = -Math.PI / 2; pgL.rotation.y = 0.32;
    const pgR = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.84), pageMat); pgR.position.set(0.31, 0.05, 0); pgR.rotation.x = -Math.PI / 2; pgR.rotation.y = -0.32;
    bk.add(pL, pR, pgL, pgR, glow(i % 2 ? 0xff4a78 : 0xffcc66, 2.2, 0.62));
    const side = i < 5 ? -1 : 1;
    const idx = i % 5;
    const cx = side * (R + 12.5), cz = -14 + idx * 6.5;
    const cy = 4.6 + (idx % 3) * 1.4;
    bk.position.set(cx, cy, cz);
    g.add(bk);
    anim.grimoires.push({ m: bk, cx, cz, cy, orbR: 2.2 + (idx % 2) * 1.1, spd: (0.45 + idx * 0.08) * side, ph: i * 1.25 });
  }

  scene.add(g);
  return { group: g, anim };
}

// 3. HỒ SƯƠNG TUYẾT — THIÊN NHIÊN BẮC CỰC HOANG DÃ 100% (KHÔNG ĐỀN CHÙA, KHÔNG ĐÈN ĐÁ, KHÔNG ANH ĐÀO!)
function buildIceLakeProps() {
  const g = new THREE.Group();
  const anim = { phantoms: [], spires: [], iceFloes: [] };
  const th = ARENA_THEMES[2];

  g.add(buildTerrainMesh(2, th.terrainCol, th.terrainEm));

  const iceMat = new THREE.MeshStandardMaterial({ color: 0x52a6cc, map: _art ? _art.terrains[2] : null, emissive: 0x0c3452, emissiveIntensity: 0.24, roughness: 0.34, metalness: 0.28, flatShading: false });
  const snowRockMat = new THREE.MeshStandardMaterial({ color: 0x7ba4c4, map: _art ? _art.terrains[2] : null, emissive: 0x081a30, emissiveIntensity: 0.16, roughness: 0.86, flatShading: false });
  const snowPineMat = _art && _art.snowPine
    ? new THREE.MeshStandardMaterial({ map: _art.snowPine, color: 0xd8ecfa, alphaTest: 0.28, side: THREE.DoubleSide, roughness: 0.85 })
    : snowRockMat;
  const jadeGlow = new THREE.MeshBasicMaterial({ color: 0x6ad8f5 });

  // Vòm Băng Thiên Nhiên Khổng Lồ (ĐỘC QUYỀN Map 3!) vươn cong phía Bắc dưới Dải Cực Quang
  const archGrp = new THREE.Group();
  for (let i = 0; i <= 8; i++) {
    const t = (i / 8) * Math.PI;
    const blk = new THREE.Mesh(boulderGeo, i % 2 ? iceMat : snowRockMat);
    const sc = 2.6 + Math.sin(t) * 0.9;
    blk.scale.set(sc * 1.15, sc * 0.95, sc * 1.05);
    blk.position.set(Math.cos(t) * 14.5, Math.sin(t) * 11.5 - 1.5, 0);
    blk.rotation.set(i * 0.4, i * 0.7, t - Math.PI / 2);
    archGrp.add(blk);
  }
  archGrp.position.set(0, 0, -(R + 14.5));
  g.add(archGrp);

  // 26 Cây Thông Tuyết 3D (ĐỘC QUYỀN Map 3!) mọc thành từng cụm rừng tự nhiên quanh bờ hồ (r >= R + 8.5)
  for (let i = 0; i < 26; i++) {
    const cluster = Math.floor(i / 2);
    const a = (cluster / 13) * TAU + (i % 2 ? 0.08 : -0.08);
    if (Math.sin(a) < -0.88 && Math.abs(Math.cos(a)) < 0.35) continue; // Chừa tầm nhìn thoáng qua Vòm Băng phía Bắc
    const rad = R + 8.8 + (i % 3) * 5.2 + (cluster % 2) * 2.5;
    const sx = Math.cos(a) * rad, sz = Math.sin(a) * rad;
    const sy = getTerrainHeight(2, sx, sz);
    const pine = makeSnowPineTree(snowPineMat, 1.25 + (i % 3) * 0.38);
    pine.position.set(sx, sy - 0.5, sz);
    pine.rotation.y = i * 1.1;
    g.add(pine);
  }

  // 14 Tảng Băng Trôi (ĐỘC QUYỀN Map 3!) nhấp nhô nhẹ dọc bờ hồ băng (r >= R + 5.5)
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * TAU + 0.1;
    const rad = getOrganicClearingRadius(a) + 1.2 + (i % 2) * 2.4;
    const sx = Math.cos(a) * rad, sz = Math.sin(a) * rad;
    const sy = Math.max(-0.6, getTerrainHeight(2, sx, sz));
    const floe = new THREE.Mesh(boulderGeo, i % 2 ? iceMat : snowRockMat);
    floe.scale.set(2.4 + (i % 3) * 0.9, 0.75 + (i % 2) * 0.45, 2.0 + (i % 3) * 0.7);
    floe.position.set(sx, sy + 0.25, sz);
    floe.rotation.y = i * 0.9;
    g.add(floe);
    anim.iceFloes.push({ m: floe, y: sy + 0.25, ph: i * 0.8 });

    if (i % 2 === 0) {
      const cap = glow(0x52c8f0, 1.8, 0.42);
      cap.position.set(sx, sy + 1.4, sz);
      g.add(cap);
      anim.spires.push({ g: cap, ph: i * 0.7 });
    }
  }

  // 12 Tinh linh băng sáng bay nhẹ quanh hồ
  const orbGeo = new THREE.SphereGeometry(0.32, 10, 10);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU;
    const r = R + 7.5 + (i % 3) * 3.5;
    const y = 3.0 + (i % 4) * 1.6;
    const orb = new THREE.Mesh(orbGeo, jadeGlow);
    orb.add(glow(i % 2 ? 0x45bce6 : 0x9b7ed9, 2.0, 0.48));
    orb.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
    g.add(orb);
    anim.phantoms.push({ m: orb, a, r, y, spd: (i % 2 ? 1 : -1) * (0.06 + (i % 3) * 0.025), ph: i * 1.2 });
  }

  scene.add(g);
  return { group: g, anim };
}

// 4. RỪNG TRÚC LẠC LỐI — RỪNG TRÚC DÀY 360°, SUỐI CÁ KOI & NHÀ TRÀ ĐẠO MỘT TẦNG (KHÔNG ĐỀN 2 TẦNG, KHÔNG ĐÈN ĐÁ TORO!)
function buildBambooProps() {
  const g = new THREE.Group();
  const anim = { stalks: [], fireflies: [] };
  const th = ARENA_THEMES[3];

  g.add(buildTerrainMesh(3, th.terrainCol, th.terrainEm));

  const bambooMat = new THREE.MeshStandardMaterial({ color: _art ? 0x9ce0b6 : 0x227852, map: _art ? _art.bambooStalk : null, emissive: 0x0a301f, emissiveIntensity: 0.28, roughness: 0.44, metalness: 0.08 });
  const nodeMat = new THREE.MeshStandardMaterial({ color: 0x56d994, emissive: 0x186640, emissiveIntensity: 0.35, roughness: 0.35 });
  const leafMat = _art
    ? new THREE.MeshStandardMaterial({ color: 0xd8ffe6, map: _art.bambooLeaves, emissive: 0x0c4228, emissiveIntensity: 0.25, roughness: 0.65, alphaTest: 0.28, side: THREE.DoubleSide })
    : new THREE.MeshStandardMaterial({ color: 0x30ad72, emissive: 0x115235, emissiveIntensity: 0.45, roughness: 0.58, flatShading: true });
  const timberMat = new THREE.MeshStandardMaterial({ color: 0x5c4230, map: _art ? _art.bark : null, roughness: 0.78 });
  const thatchMat = new THREE.MeshStandardMaterial({ color: 0x5e7a62, map: _art ? _art.roofTile : null, roughness: 0.82 });
  const streamMat = new THREE.MeshStandardMaterial({ color: 0x10483c, emissive: 0x186b58, emissiveIntensity: 0.32, roughness: 0.12, metalness: 0.65 });
  const warmGlow = new THREE.MeshBasicMaterial({ color: 0xffe8a4, map: _art ? _art.shoji : null });

  // Con Suối Trong Xanh (ĐỘC QUYỀN Map 4!) uốn vòng quanh ngoài bãi rêu (r = R + 5.5 .. R + 12.5)
  const stream = new THREE.Mesh(new THREE.RingGeometry(R + 5.2, R + 12.8, 56), streamMat);
  stream.rotation.x = -Math.PI / 2;
  stream.position.y = -1.15;
  g.add(stream);

  // Trăng Rằm vàng khổng lồ phía Bắc
  const moonGroup = new THREE.Group();
  const moonMesh = new THREE.Mesh(new THREE.SphereGeometry(16, 24, 24), new THREE.MeshBasicMaterial({ color: _art ? 0xfff6d6 : 0xfff2a8, map: _art ? _art.moonHarvest : null }));
  moonGroup.add(moonMesh, glow(0xffd260, 56, 0.78));
  moonGroup.position.set(0, 23, -76);
  g.add(moonGroup);

  // 2 Nhà Trà Đạo Mái Thấp Một Tầng rộng kiểu vườn Thiền (ĐỘC QUYỀN Map 4 — khác hẳn đền 2 tầng của Map 1!)
  function makeTeaHouse() {
    const thG = new THREE.Group();
    const deck = new THREE.Mesh(new THREE.BoxGeometry(11.5, 0.8, 7.2), timberMat); deck.position.y = 0.4;
    const room = new THREE.Mesh(new THREE.BoxGeometry(8.8, 3.0, 5.4), warmGlow); room.position.y = 2.3;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(8.8, 2.8, 4), thatchMat); roof.position.y = 5.1; roof.rotation.y = Math.PI / 4; roof.scale.set(1.15, 0.85, 0.85);
    thG.add(deck, room, roof);
    for (const sx of [-4.8, 0, 4.8]) {
      for (const sz of [-3.1, 3.1]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 3.2, 8), timberMat);
        post.position.set(sx, 2.4, sz);
        thG.add(post);
      }
    }
    return thG;
  }
  for (const [px, pz, ry] of [[-26, -(R + 15), 0.48], [26, -(R + 15), -0.48]]) {
    const py = getTerrainHeight(3, px, pz);
    const house = makeTeaHouse();
    house.position.set(px, py - 0.3, pz);
    house.rotation.y = ry;
    g.add(house);
  }

  // 58 Thân Trúc dày đặc mọc ngoài bờ suối (r >= R + 11.5 — tuyệt đối không lấn sân!)
  const stalkGeo = new THREE.CylinderGeometry(0.28, 0.36, 17, 8);
  const ringGeo = new THREE.TorusGeometry(0.34, 0.06, 6, 10);
  const leafTuftGeo = _art ? new THREE.PlaneGeometry(4.4, 4.0) : new THREE.ConeGeometry(1.5, 2.4, 5);
  for (let i = 0; i < 58; i++) {
    const cluster = Math.floor(i / 3);
    const baseA = (cluster / 20) * TAU + 0.14;
    const a = baseA + ((i % 3) - 1) * 0.065;
    const rad = R + 11.8 + (i % 3) * 3.4 + ((cluster % 3) * 2.5);
    const sx = Math.cos(a) * rad, sz = Math.sin(a) * rad;
    const sy = getTerrainHeight(3, sx, sz);
    const hScale = 0.82 + (i % 4) * 0.22;

    const stalk = new THREE.Group();
    const body = new THREE.Mesh(stalkGeo, bambooMat); body.position.y = 8.2 * hScale; body.scale.y = hScale; stalk.add(body);
    for (let k = 1; k <= 3; k++) {
      const nd = new THREE.Mesh(ringGeo, nodeMat); nd.rotation.x = Math.PI / 2; nd.position.y = k * 3.9 * hScale; stalk.add(nd);
    }
    if (_art) {
      for (let k = 0; k < 3; k++) {
        const crown = new THREE.Mesh(leafTuftGeo, leafMat);
        crown.position.set((k - 1) * 0.28, (14.4 + (k % 2) * 1.4) * hScale, 0);
        crown.rotation.set(k === 2 ? -0.55 : 0.18, i * 0.9 + k * 1.05, (k - 1) * 0.22);
        stalk.add(crown);
      }
    }
    stalk.position.set(sx, sy - 0.8, sz);
    g.add(stalk);
    anim.stalks.push({ m: stalk, x: sx, z: sz, ph: i * 0.65, baseRotZ: ((i % 3) - 1) * 0.04 });
  }

  scene.add(g);
  return { group: g, anim };
}

// 5. KẾT GIỚI HƯ KHÔNG — DI TÍCH THIÊN VĂN CỔ, 10 KHE NỨT DÕI MẮT & ĐƯỜNG RAY TÀU MA (0% TRÙNG MAP KHÁC!)
function buildBoundaryProps() {
  const g = new THREE.Group();
  const anim = { gaps: [], caps: [], shards: [], rings: [] };
  const th = ARENA_THEMES[4];

  g.add(buildTerrainMesh(4, th.terrainCol, th.terrainEm));

  const basaltMat = new THREE.MeshStandardMaterial({ color: _art ? 0x7c64a8 : 0x32204d, map: _art ? _art.gothicStone : null, metalness: 0.35, roughness: 0.62, emissive: 0x200a40, emissiveIntensity: 0.35, flatShading: !_art });
  const yukariGapMat = _art ? new THREE.MeshBasicMaterial({ map: _art.yukariGap, transparent: true, alphaTest: 0.12, side: THREE.DoubleSide }) : new THREE.MeshBasicMaterial({ color: 0xff3b8d, side: THREE.DoubleSide });

  // 10 Khe Nứt Không Gian Yukari vẽ tay (sẽ xoay dõi mắt theo vị trí tàu người chơi!)
  const gapPlaneGeo = new THREE.PlaneGeometry(5.8, 2.9);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU;
    const rad = R + 7.5;
    const gap = new THREE.Group();
    const card = new THREE.Mesh(gapPlaneGeo, yukariGapMat);
    gap.add(card);
    const y = 4.6 + (i % 2) * 2.2;
    gap.position.set(Math.cos(a) * rad, y, Math.sin(a) * rad);
    gap.lookAt(0, y, 0);
    g.add(gap);
    anim.gaps.push({ m: gap, y, ph: i * 0.9 });
  }

  // 14 Cột Thiên Văn Trụ Tròn Gãy Đổ ngoài rìa đá basalt (r >= R + 6.8)
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * TAU + 0.12;
    const rad = R + 6.8 + (i % 2) * 3.2;
    const px = Math.cos(a) * rad, pz = Math.sin(a) * rad;
    const py = getTerrainHeight(4, px, pz);
    const h = 4.0 + (i % 4) * 1.6;
    const colMesh = makeFlutedPillar(basaltMat, h, i % 3 !== 0);
    colMesh.position.set(px, py - 0.6, pz);
    colMesh.rotation.set(((i % 3) - 1) * 0.08, i * 0.8, ((i % 2) - 0.5) * 0.1);
    g.add(colMesh);
    if (i % 2 === 0) {
      const cap = glow(i % 4 === 0 ? 0xffc04d : 0xb36bff, 2.2, 0.72);
      cap.position.set(px, py + h + 0.8, pz);
      g.add(cap);
      anim.caps.push({ g: cap, ph: i * 0.7 });
    }
  }

  // 6 Cổng Vòm Thiên Văn Đổ Nát (ĐỘC QUYỀN Map 5)
  const lintelGeo = new THREE.BoxGeometry(7.2, 1.05, 1.45);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU + Math.PI / 6;
    const rad = R + 14.0;
    const ax = Math.cos(a) * rad, az = Math.sin(a) * rad;
    const ay = getTerrainHeight(4, ax, az);
    const arch = new THREE.Group();
    const l = makeFlutedPillar(basaltMat, 6.8, false); l.position.set(-2.5, 0, 0);
    const r = makeFlutedPillar(basaltMat, 6.8, false); r.position.set(2.5, 0, 0);
    const t = new THREE.Mesh(lintelGeo, basaltMat); t.position.set(0, 8.2, 0);
    const tCap = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.45, 1.75), basaltMat); tCap.position.set(0, 8.85, 0);
    arch.add(l, r, t, tCap);
    arch.position.set(ax, ay - 0.8, az);
    arch.rotation.y = -a + Math.PI / 2;
    g.add(arch);
  }

  // Đường Ray Ánh Sáng Trên Không cho Đoàn Tàu Ma 5 Toa + 2 Vòng Thiên Cầu Chiêm Tinh
  const railTrack = new THREE.Mesh(new THREE.TorusGeometry(R + 14.5, 0.16, 8, 96), basicGlow(0xffc860, 0.45));
  railTrack.rotation.x = Math.PI / 2;
  railTrack.position.y = 8.0;
  g.add(railTrack);

  for (let k = 0; k < 2; k++) {
    const rg = new THREE.Mesh(
      new THREE.TorusGeometry(R + 10 + k * 6, 0.22, 8, 96),
      basicGlow(k === 0 ? 0x9a7bff : 0xff4fa8, 0.42)
    );
    rg.rotation.x = Math.PI / 2 + (k === 0 ? 0.18 : -0.2);
    rg.position.y = 10 + k * 4.0;
    g.add(rg);
    anim.rings.push({ m: rg, spd: k === 0 ? 0.08 : -0.06 });
  }

  // 10 Mảnh Đảo Đá Cổ Trôi Lơ Lửng ngoài rìa sâu (r >= R + 16)
  for (let i = 0; i < 10; i++) {
    const m = new THREE.Mesh(boulderGeo, basaltMat);
    const a = (i / 10) * TAU;
    const rad = R + 16.5 + (i % 3) * 4.5;
    const y = 5.0 + (i % 4) * 2.2;
    m.scale.set(1.5 + (i % 2) * 0.6, 0.85 + (i % 3) * 0.35, 1.3 + (i % 2) * 0.5);
    m.position.set(Math.cos(a) * rad, y, Math.sin(a) * rad);
    g.add(m);
    anim.shards.push({ m, y, s: 0.12 + (i % 3) * 0.08, ph: i * 1.1 });
  }

  scene.add(g);
  return { group: g, anim };
}

const builtThemes = [
  buildHakureiProps(),
  buildScarletProps(),
  buildIceLakeProps(),
  buildBambooProps(),
  buildBoundaryProps()
];

/* ==========================================================================
   CHI TIẾT NHỎ (MICRO-DETAILS LOD) & HIỆU ỨNG KHU VỰC (ZONE FX) CHO TỪNG MAP
   Tách thành 3 lớp: detailMid (Mức Vừa+), detailHigh (Mức Cao) & zoneFx (Hiệu ứng vùng)
   ========================================================================== */
const mistTex = canvasTex(128, (g, s) => {
  const rg = g.createRadialGradient(s / 2, s / 2, s * 0.05, s / 2, s / 2, s * 0.48);
  rg.addColorStop(0, 'rgba(255,255,255,0.42)');
  rg.addColorStop(0.5, 'rgba(255,255,255,0.16)');
  rg.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = rg;
  g.fillRect(0, 0, s, s);
});

const rayTex = canvasTex(128, (g, s) => {
  const lg = g.createLinearGradient(0, 0, 0, s);
  lg.addColorStop(0, 'rgba(255,255,255,0.0)');
  lg.addColorStop(0.25, 'rgba(255,255,255,0.34)');
  lg.addColorStop(0.85, 'rgba(255,255,255,0.08)');
  lg.addColorStop(1, 'rgba(255,255,255,0.0)');
  g.fillStyle = lg;
  g.fillRect(0, 0, s, s);
});

function makeMistSprite(colHex, sx, sy, op = 0.14) {
  const mat = new THREE.SpriteMaterial({
    map: mistTex,
    color: colHex,
    transparent: true,
    opacity: Math.min(0.14, op * 0.55),
    blending: THREE.NormalBlending,
    depthWrite: false
  });
  const sp = new THREE.Sprite(mat);
  sp.scale.set(sx, sy, 1);
  return sp;
}

function makeLightShaft(colHex, w, h, op = 0.08) {
  const mat = new THREE.MeshBasicMaterial({
    map: rayTex,
    color: colHex,
    transparent: true,
    opacity: Math.min(0.08, op * 0.6),
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide
  });
  return new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
}

function attachThemeDetailsAndFX(styleIdx, rootGroup, anim) {
  const detailMid = new THREE.Group();
  const detailHigh = new THREE.Group();
  const zoneFx = new THREE.Group();
  rootGroup.add(detailMid, detailHigh, zoneFx);

  anim.mists = [];
  anim.rays = [];
  anim.bats = [];
  anim.auroras = [];
  anim.stars = [];
  anim.runeRings = [];
  anim.lightningMat = null;
  anim.lightningT = 2.5;

  // Bật đổ bóng thật cho các khối kiến trúc chính (khi Chất lượng = Cao)
  if (typeof rootGroup.traverse === 'function') {
    rootGroup.traverse(obj => {
      if (obj && obj.geometry && obj.material && obj.material.roughness !== undefined && !obj.receiveShadow) {
        obj.castShadow = true;
      }
    });
  }

  const rr = seedRnd(900 + styleIdx * 131);

  /* --- KHUNG CẢNH CHÂN TRỜI XA (DISTANT HORIZON SILHOUETTES: r = 74..118) --- */
  const horGroup = new THREE.Group();
  rootGroup.add(horGroup);
  const horMat = new THREE.MeshStandardMaterial({
    color: ARENA_THEMES[styleIdx].terrainCol,
    map: _art ? _art.gothicStone : null,
    emissive: ARENA_THEMES[styleIdx].skyHor,
    emissiveIntensity: 0.14,
    roughness: 0.92,
    flatShading: !_art
  });
  // Khi đã có tranh toàn cảnh 360° vẽ tay (ARENA_ART), bỏ các khối chóp núi tam giác thô cứng để tranh nền chân trời tỏa sáng mượt mà!
  if (!_art) {
    const peakGeo = new THREE.ConeGeometry(1, 1, 5);
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * TAU + (rr() - 0.5) * 0.14;
      const rad = 84 + rr() * 28;
      const w = 16 + rr() * 18;
      const h = styleIdx === 2 ? (28 + rr() * 24) : styleIdx === 1 ? (24 + rr() * 22) : (18 + rr() * 20);
      const pk = new THREE.Mesh(peakGeo, horMat);
      pk.scale.set(w, h, w * (0.7 + rr() * 0.5));
      pk.position.set(Math.cos(a) * rad, h * 0.32 - 6, Math.sin(a) * rad);
      pk.rotation.y = rr() * TAU;
      horGroup.add(pk);
    }
  }
  if (styleIdx === 0) {
    // Đền Hakurei: 2 Bảo tháp 3 tầng 3D thật có vật liệu gỗ/ngói/cửa Shoji & móng đá dựng vững trên sườn núi phía Bắc (KHÔNG vẽ 2D dẹt, KHÔNG lơ lửng!)
    const pagWood = new THREE.MeshStandardMaterial({ color: _art ? 0x8a454d : 0x451a24, map: _art ? _art.woodRed : null, emissive: 0x1e0812, emissiveIntensity: 0.18, roughness: 0.72 });
    const pagRoof = new THREE.MeshStandardMaterial({ color: _art ? 0x6e5668 : 0x260d1c, map: _art ? _art.roofTile : null, emissive: 0x1c0a16, emissiveIntensity: 0.2, roughness: 0.68 });
    const pagStone = new THREE.MeshStandardMaterial({ color: _art ? 0x6d5a62 : 0x3b2c34, map: _art ? _art.gothicStone : null, roughness: 0.9 });
    const pagGlow = new THREE.MeshBasicMaterial({ color: 0xffd28a, map: _art ? _art.shoji : null });
    for (const ang of [-2.26, -0.88]) {
      const px = Math.cos(ang) * 66, pz = Math.sin(ang) * 66;
      const py = getTerrainHeight(0, px, pz);
      const pgGroup = new THREE.Group();
      // Móng đá cổ thụ cắm sâu xuống sườn núi để tòa tháp có khối 3D thật khi xoay góc nhìn
      const cliffBase = new THREE.Mesh(new THREE.CylinderGeometry(7.2, 10.4, 14, 10), pagStone);
      cliffBase.position.y = -4.2;
      pgGroup.add(cliffBase);
      const p = makeShrinePavilion(pagWood, pagRoof, pagGlow, 3);
      p.position.y = 2.6;
      p.scale.setScalar(1.38);
      pgGroup.add(p);
      pgGroup.position.set(px, py - 1.5, pz);
      pgGroup.rotation.y = -ang + Math.PI / 2;
      horGroup.add(pgGroup);
    }
  } else if (styleIdx === 1) {
    // Hồng Ma Quán: 4 Tháp Giáo Đường 3D thật có vật liệu đá Gothic, mái ngói đỏ thẫm & cửa kính màu phát sáng trên sườn núi phía Bắc!
    const distStone = new THREE.MeshStandardMaterial({ color: _art ? 0x694956 : 0x26111a, map: _art ? _art.gothicStone : null, emissive: 0x140309, emissiveIntensity: 0.22, roughness: 0.82 });
    const distRoof = new THREE.MeshStandardMaterial({ color: _art ? 0x852840 : 0x450c1c, map: _art ? _art.roofTile : null, emissive: 0x20040c, emissiveIntensity: 0.25, roughness: 0.6 });
    const distWin = new THREE.MeshBasicMaterial({ color: 0xffa6be, map: _art ? _art.stainedGlass : null });
    const spireG = new THREE.ConeGeometry(4.4, 17, 12);
    const bodyG = new THREE.CylinderGeometry(3.5, 4.2, 22, 12);
    const winG = new THREE.PlaneGeometry(2.0, 5.2);
    for (const a of [-2.58, -2.06, -1.08, -0.56]) {
      const rad = 70;
      const px = Math.cos(a) * rad, pz = Math.sin(a) * rad;
      const py = getTerrainHeight(1, px, pz);
      const tw = new THREE.Group();
      const cliff = new THREE.Mesh(new THREE.CylinderGeometry(5.5, 8.2, 12, 10), distStone); cliff.position.y = -3.5;
      const b = new THREE.Mesh(bodyG, distStone); b.position.y = 10;
      const col = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 3.6, 1.8, 12), distStone); col.position.y = 21.0;
      const sp = new THREE.Mesh(spireG, distRoof); sp.position.y = 30.0;
      const wn = new THREE.Mesh(winG, distWin); wn.position.set(0, 14.5, 3.72);
      tw.add(cliff, b, col, sp, wn);
      tw.position.set(px, py - 2.0, pz);
      tw.rotation.y = -a + Math.PI / 2;
      horGroup.add(tw);
    }
  } else if (styleIdx === 2) {
    // Hồ Sương Tuyết: Rừng thông tuyết vẽ tay xa dọc chân dãy núi (bỏ hình nón tam giác thô!)
    const distPineMat = _art && _art.snowPine
      ? new THREE.MeshStandardMaterial({ map: _art.snowPine, color: 0x6288a8, alphaTest: 0.28, side: THREE.DoubleSide, roughness: 0.9 })
      : new THREE.MeshStandardMaterial({ color: 0x0e2238, roughness: 0.9 });
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * TAU;
      const rad = 64 + (i % 3) * 9;
      const pn = makeSnowPineTree(distPineMat, 1.55 + (i % 3) * 0.35);
      pn.position.set(Math.cos(a) * rad, 1.5 + (i % 3) * 1.5, Math.sin(a) * rad);
      pn.rotation.y = i * 1.3;
      horGroup.add(pn);
    }
  } else if (styleIdx === 3) {
    // Rừng Trúc: Chóp rừng trúc dày xa chân trời (không trùng đền với Map 1!)
    const distLeafMat = _art ? new THREE.MeshStandardMaterial({ map: _art.bambooLeaves, color: 0x3b7858, alphaTest: 0.28, side: THREE.DoubleSide }) : horMat;
    const distLeafGeo = new THREE.PlaneGeometry(14, 16);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * TAU;
      const rad = 68 + (i % 3) * 8;
      const bm = new THREE.Mesh(distLeafGeo, distLeafMat);
      bm.position.set(Math.cos(a) * rad, 8 + (i % 3) * 2.5, Math.sin(a) * rad);
      bm.rotation.y = -a + Math.PI / 2;
      horGroup.add(bm);
    }
  } else {
    // Kết Giới Hư Không: Các trụ cột thiên văn gãy đổ trôi lơ lửng xa chân trời (không trùng đền Map 1!)
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + 0.25;
      const rad = 74 + (i % 2) * 10;
      const ru = makeFlutedPillar(horMat, 16, true);
      ru.position.set(Math.cos(a) * rad, 8 + (i % 3) * 5, Math.sin(a) * rad);
      ru.rotation.set((rr() - 0.5) * 0.32, -a, (rr() - 0.5) * 0.35);
      ru.scale.setScalar(1.65);
      horGroup.add(ru);
    }
  }

  if (styleIdx === 0) {
    /* --- 1. ĐỀN HAKUREI: Hòm công đức, rào gỗ đỏ, bụi cỏ, thảm cánh hoa & tia nắng hoàng hôn --- */
    const redWood = new THREE.MeshStandardMaterial({ color: _art ? 0xffffff : 0xc92638, map: _art ? _art.woodRed : null, roughness: 0.55 });
    const darkWood = new THREE.MeshStandardMaterial({ color: _art ? 0x804248 : 0x3b181f, map: _art ? _art.woodRed : null, roughness: 0.75 });
    const ropeMat = new THREE.MeshBasicMaterial({ color: 0xfff0d4 });
    const grassMat = _art
      ? new THREE.MeshStandardMaterial({ color: 0x7bc986, map: _art.bambooLeaves, roughness: 0.85, alphaTest: 0.28, side: THREE.DoubleSide })
      : new THREE.MeshStandardMaterial({ color: 0x356940, roughness: 0.85, flatShading: true });
    const petalCarpetMat = new THREE.MeshBasicMaterial({ color: 0xff9ec4, map: _art ? _art.sakuraCanopy : null, transparent: true, opacity: _art ? 0.72 : 0.55, alphaTest: _art ? 0.15 : 0, depthWrite: false });

    // Hòm công đức (Saisen-bako) + dây chuông ở đầu cầu thang Bắc
    const saisen = new THREE.Group();
    const box = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.4, 1.8), darkWood); box.position.y = 0.7;
    const slats = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.12, 1.4), redWood); slats.position.y = 1.44;
    const bell = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 10), new THREE.MeshStandardMaterial({ color: 0xffcc55, metalness: 0.8, roughness: 0.25 }));
    bell.position.set(0, 4.2, 0);
    const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 2.5, 6), ropeMat); rope.position.set(0, 2.8, 0);
    saisen.add(box, slats, bell, rope);
    saisen.position.set(0, -0.2, -(R + 10.2));
    detailMid.add(saisen);

    // Hàng rào gỗ đỏ có nan thanh bám theo đường bờ tự nhiên gồ ghề (không đóng khung tròn cứng!)
    const railHGeo = new THREE.BoxGeometry(4.4, 0.16, 0.18);
    const picketGeo = new THREE.BoxGeometry(0.18, 1.25, 0.18);
    for (let i = 0; i < 16; i++) {
      if (i % 4 === 0 || i % 7 === 0) continue;
      const a = (i / 16) * TAU + 0.12;
      const rad = getOrganicClearingRadius(a) + 0.6;
      const fx = Math.cos(a) * rad, fz = Math.sin(a) * rad;
      const fy = Math.max(-0.2, getTerrainHeight(0, fx, fz));
      const fn = new THREE.Group();
      const topR = new THREE.Mesh(railHGeo, redWood); topR.position.y = 1.05;
      const botR = new THREE.Mesh(railHGeo, redWood); botR.position.y = 0.35;
      fn.add(topR, botR);
      for (let p = -2; p <= 2; p++) {
        const pk = new THREE.Mesh(picketGeo, redWood); pk.position.set(p * 0.95, 0.62, 0);
        fn.add(pk);
      }
      fn.position.set(fx, fy, fz);
      fn.rotation.y = -a + Math.PI / 2;
      detailMid.add(fn);
    }

    // 28 Khóm cỏ núi & hoa nhỏ vẽ tay đan chéo (Mid)
    const tuftGeo = _art ? new THREE.PlaneGeometry(2.2, 1.8) : new THREE.ConeGeometry(0.65, 1.35, 5);
    for (let i = 0; i < 28; i++) {
      const a = rr() * TAU, rad = R + 3.0 + rr() * 18;
      const gx = Math.cos(a) * rad, gz = Math.sin(a) * rad;
      const gy = getTerrainHeight(0, gx, gz);
      const sx = 0.8 + rr() * 0.7, sy = 0.7 + rr() * 0.8;
      if (_art) {
        for (let k = 0; k < 2; k++) {
          const tf = new THREE.Mesh(tuftGeo, grassMat);
          tf.position.set(gx, gy + 0.65 * sy, gz);
          tf.scale.set(sx, sy, 1);
          tf.rotation.y = i * 0.9 + k * (Math.PI / 2);
          detailMid.add(tf);
        }
      } else {
        const tf = new THREE.Mesh(tuftGeo, grassMat);
        tf.position.set(gx, gy + 0.55, gz);
        tf.scale.set(sx, sy, sx);
        detailMid.add(tf);
      }
    }

    // Thảm cánh hoa anh đào rơi dày mềm mại ngay dưới gốc từng cây Anh Đào (High)
    const softCarpetMat = (_art && _art.sakuraCarpet)
      ? new THREE.MeshBasicMaterial({ map: _art.sakuraCarpet, transparent: true, opacity: 0.88, depthWrite: false, side: THREE.DoubleSide })
      : petalCarpetMat;
    const carpGeo = (_art && _art.sakuraCarpet) ? new THREE.PlaneGeometry(8.4, 8.4) : new THREE.CircleGeometry(3.4, 14);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU + 0.12;
      if (Math.abs(Math.cos(a)) < 0.16) continue;
      const rad = R + 10.8 + (i % 3) * 5.0;
      const cx = Math.cos(a) * rad, cz = Math.sin(a) * rad;
      const cy = getTerrainHeight(0, cx, cz);
      const cp = new THREE.Mesh(carpGeo, softCarpetMat);
      cp.rotation.x = -Math.PI / 2;
      cp.rotation.z = i * 0.85;
      cp.position.set(cx, cy + 0.12, cz);
      detailHigh.add(cp);
    }

    // Zone FX: 4 Tia nắng hoàng hôn nghiêng (Sunset God-Rays) + 5 Dải sương hồng ấm
    for (let i = 0; i < 4; i++) {
      const ray = makeLightShaft(0xffa06b, 7.5, 44, 0.14);
      ray.position.set(-22 + i * 15, 14, -(R + 12) + (i % 2) * 8);
      ray.rotation.z = -0.38;
      ray.rotation.y = 0.25;
      zoneFx.add(ray);
      anim.rays.push({ m: ray, baseOp: 0.14, ph: i * 1.4 });
    }
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU;
      const ms = makeMistSprite(0xff82a8, 28, 12, 0.22);
      ms.position.set(Math.cos(a) * (R + 12), 2.5, Math.sin(a) * (R + 12));
      zoneFx.add(ms);
      anim.mists.push({ m: ms, a, r: R + 12, y: 2.5, spd: 0.035, ph: i * 1.2 });
    }
  } else if (styleIdx === 1) {
    /* --- 2. HỒNG MA QUÁN: Thảm nhung đỏ hoàng gia 4 nhánh + Thảm tròn đại sảnh trung tâm (bám sàn mượt, 0% cắt xén/Z-fighting!) --- */
    const carpetMat = new THREE.MeshStandardMaterial({
      color: _art && _art.gothicCarpet ? 0xffffff : 0x7d0b22,
      map: _art ? _art.gothicCarpet : null,
      roughness: 0.86,
      metalness: 0.08,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2
    });
    const velvetMat = new THREE.MeshStandardMaterial({
      color: 0x6e081c,
      emissive: 0x260208,
      emissiveIntensity: 0.35,
      roughness: 0.88,
      metalness: 0.06,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -3
    });
    const trimMat = new THREE.MeshStandardMaterial({
      color: 0xd4a446,
      emissive: 0x3b2606,
      emissiveIntensity: 0.25,
      roughness: 0.38,
      metalness: 0.68,
      polygonOffset: true,
      polygonOffsetFactor: -4,
      polygonOffsetUnits: -4
    });
    const ironMat = new THREE.MeshStandardMaterial({ color: 0x160c10, metalness: 0.75, roughness: 0.35 });
    const batMat = new THREE.MeshBasicMaterial({ color: 0x1a0308, side: THREE.DoubleSide });

    const liftToFloor = (geo, liftY) => {
      const p = geo.attributes && geo.attributes.position;
      if (p && p.array) {
        for (let vi = 0; vi < p.array.length; vi += 3) {
          p.array[vi + 1] = getFloorRelief(p.array[vi], p.array[vi + 2]) + liftY;
        }
        p.needsUpdate = true;
        if (typeof geo.computeVertexNormals === 'function') geo.computeVertexNormals();
      }
      return geo;
    };

    // 4 nhánh thảm riêng biệt (Bắc / Nam / Đông / Tây) chạy từ rìa thảm tròn trung tâm (5.2m) ra tới 27.6m — không cắt nhau, không tràn rìa!
    const innerR = 5.2;
    const outerR = R - 2.4; // 27.6m — nằm gọn bên trong tường năng lượng R=30
    const armLen = outerR - innerR;
    const armMid = (innerR + outerR) * 0.5;
    const armW = 5.2;

    for (let dir = 0; dir < 4; dir++) {
      const ang = dir * (Math.PI / 2);
      const rGeo = new THREE.PlaneGeometry(armW, armLen, 8, 30);
      rGeo.rotateX(-Math.PI / 2);
      rGeo.translate(0, 0, armMid);
      if (ang) rGeo.rotateY(ang);
      liftToFloor(rGeo, 0.11);
      detailMid.add(new THREE.Mesh(rGeo, carpetMat));

      // Nẹp viền vàng đồng kết thúc gọn đẹp ở đầu ngoài mỗi nhánh thảm
      const capGeo = new THREE.PlaneGeometry(armW + 0.36, 0.52, 6, 2);
      capGeo.rotateX(-Math.PI / 2);
      capGeo.translate(0, 0, outerR + 0.12);
      if (ang) capGeo.rotateY(ang);
      liftToFloor(capGeo, 0.125);
      detailMid.add(new THREE.Mesh(capGeo, trimMat));
    }

    // Thảm tròn Hoàng Gia Đại Sảnh ngay tâm (0,0) kết nối liền mạch 4 nhánh thảm
    const centerDiskGeo = new THREE.CircleGeometry(5.65, 36);
    centerDiskGeo.rotateX(-Math.PI / 2);
    liftToFloor(centerDiskGeo, 0.13);
    detailMid.add(new THREE.Mesh(centerDiskGeo, velvetMat));

    for (const [rIn, rOut, lift] of [[5.32, 5.72, 0.142], [4.45, 4.68, 0.142], [1.95, 2.15, 0.142]]) {
      const ringGeo = new THREE.RingGeometry(rIn, rOut, 36);
      ringGeo.rotateX(-Math.PI / 2);
      liftToFloor(ringGeo, lift);
      detailMid.add(new THREE.Mesh(ringGeo, trimMat));
    }
    // Hoa văn 8 cánh Gothic bằng vàng đồng trên thảm trung tâm
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU;
      const spokeGeo = new THREE.PlaneGeometry(0.22, 2.3, 1, 4);
      spokeGeo.rotateX(-Math.PI / 2);
      spokeGeo.translate(0, 0, 3.28);
      spokeGeo.rotateY(a);
      liftToFloor(spokeGeo, 0.144);
      detailMid.add(new THREE.Mesh(spokeGeo, trimMat));
    }

    // Hàng rào sắt rèn Gothic bám theo đường bờ đá bất đối xứng
    const spearGeo = new THREE.CylinderGeometry(0.055, 0.075, 2.0, 6);
    const ironRailGeo = new THREE.BoxGeometry(5.2, 0.12, 0.12);
    for (let i = 0; i < 16; i++) {
      if (i % 4 === 0 || i % 5 === 0) continue;
      const a = (i / 16) * TAU + 0.12;
      const rad = getOrganicClearingRadius(a) + 0.4;
      const fx = Math.cos(a) * rad, fz = Math.sin(a) * rad;
      const fy = Math.max(-0.4, getTerrainHeight(1, fx, fz));
      const fg = new THREE.Group();
      const rTop = new THREE.Mesh(ironRailGeo, ironMat); rTop.position.y = 1.65;
      const rBot = new THREE.Mesh(ironRailGeo, ironMat); rBot.position.y = 0.45;
      fg.add(rTop, rBot);
      for (let k = -2; k <= 2; k++) {
        const sp = new THREE.Mesh(spearGeo, ironMat); sp.position.set(k * 1.15, 1.0, 0);
        fg.add(sp);
      }
      fg.position.set(fx, fy, fz);
      fg.rotation.y = -a + Math.PI / 2;
      detailMid.add(fg);
    }

    // 8 Vạc lửa Gothic cháy bập bùng quanh rìa hào nước (High)
    const bowlGeo = new THREE.CylinderGeometry(1.1, 0.5, 1.4, 12);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + Math.PI / 8;
      const bx = Math.cos(a) * (R + 3.2), bz = Math.sin(a) * (R + 3.2);
      const bwl = new THREE.Mesh(bowlGeo, ironMat);
      bwl.position.set(bx, 0.7, bz);
      const fire = glow(0xff4228, 3.6, 0.9);
      fire.position.set(bx, 2.1, bz);
      detailHigh.add(bwl, fire);
      anim.candles.push({ g: fire, ph: i * 1.7 });
    }

    // Zone FX: 10 Con dơi 3D có cánh màng vẽ tay (batSilhouette!) vỗ cánh bay lượn quanh trăng máu
    const batWingMat = _art && _art.batSilhouette
      ? new THREE.MeshBasicMaterial({ map: _art.batSilhouette, alphaTest: 0.2, side: THREE.DoubleSide })
      : batMat;
    const wingGeo = new THREE.PlaneGeometry(1.5, 1.05);
    const bodyGeo = new THREE.SphereGeometry(0.24, 10, 8);
    for (let i = 0; i < 10; i++) {
      const bat = new THREE.Group();
      const body = new THREE.Mesh(bodyGeo, batMat);
      const wL = new THREE.Mesh(wingGeo, batWingMat); wL.position.x = -0.72; wL.scale.x = -1;
      const wR = new THREE.Mesh(wingGeo, batWingMat); wR.position.x = 0.72;
      bat.add(body, wL, wR);
      const a = (i / 10) * TAU;
      const r = R + 4.5 + (i % 3) * 5.5;
      const y = 7.5 + (i % 4) * 2.6;
      bat.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
      zoneFx.add(bat);
      anim.bats.push({ m: bat, wL, wR, a, r, y, spd: 0.35 + (i % 3) * 0.12, ph: i * 1.5 });
    }
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU;
      const ms = makeMistSprite(0xd91a42, 32, 13, 0.25);
      ms.position.set(Math.cos(a) * (R + 8), 0.5, Math.sin(a) * (R + 8));
      zoneFx.add(ms);
      anim.mists.push({ m: ms, a, r: R + 8, y: 0.5, spd: -0.04, ph: i * 1.1 });
    }
    // Tia chớp đỏ xa bầu trời phía Bắc
    const flashPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(110, 48),
      new THREE.MeshBasicMaterial({ color: 0xff3b5c, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false })
    );
    flashPlane.position.set(0, 22, -70);
    zoneFx.add(flashPlane);
    anim.lightningMat = flashPlane.material;
  } else if (styleIdx === 2) {
    /* --- 3. HỒ SƯƠNG TUYẾT: Đụn tuyết mềm mượt, tảng đá phủ băng & Dải Cực Quang (Aurora Borealis) --- */
    const snowMat = new THREE.MeshStandardMaterial({ color: 0x5c7fa3, map: _art && _art.terrains ? _art.terrains[2] : null, emissive: 0x0b1e36, emissiveIntensity: 0.14, roughness: 0.9, flatShading: false });
    const crystalMat = new THREE.MeshStandardMaterial({ color: 0x45a4d0, map: _art ? _art.gothicStone : null, emissive: 0x104c6e, emissiveIntensity: 0.25, roughness: 0.35, metalness: 0.28, flatShading: false });

    // 20 Đụn tuyết mềm & tảng băng tự nhiên quanh mép hồ (Mid + High, bỏ khối đa giác & hình nón nhọn!)
    const driftGeo = new THREE.SphereGeometry(1, 14, 10);
    for (let i = 0; i < 20; i++) {
      const a = rr() * TAU, rad = R + 2.8 + rr() * 14;
      const x = Math.cos(a) * rad, z = Math.sin(a) * rad;
      const y = getTerrainHeight(2, x, z);
      const dr = new THREE.Mesh(driftGeo, snowMat);
      dr.scale.set(2.0 + rr() * 2.2, 0.55 + rr() * 0.45, 1.8 + rr() * 2.0);
      dr.position.set(x, y + 0.15, z);
      detailMid.add(dr);
      if (i % 3 === 0) {
        const sh = new THREE.Mesh(boulderGeo, crystalMat);
        sh.scale.set(0.85, 1.25, 0.75);
        sh.position.set(x + 0.9, y + 0.55, z - 0.6);
        sh.rotation.set((rr() - 0.5) * 0.3, rr() * TAU, (rr() - 0.5) * 0.3);
        detailHigh.add(sh);
      }
    }

    // Zone FX: 3 Dải Cực Quang Xanh Lam – Tím (Aurora Borealis) uốn lượn phía Bắc + Sương băng
    for (let k = 0; k < 3; k++) {
      const auGeo = new THREE.PlaneGeometry(88, 18, 24, 1);
      const auMat = new THREE.ShaderMaterial({
        uniforms: {
          uT: { value: 0 },
          uC1: { value: new THREE.Color(k === 1 ? 0x62ffb8 : 0x45e8ff) },
          uC2: { value: new THREE.Color(k === 2 ? 0xff70d9 : 0x9a6bff) },
          uPh: { value: k * 2.1 }
        },
        vertexShader: `uniform float uT,uPh;varying vec2 vUv;void main(){vUv=uv;vec3 p=position;p.z+=sin(uv.x*7.0+uT*0.7+uPh)*4.5;p.y+=cos(uv.x*5.0-uT*0.5+uPh)*2.2;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.0);}`,
        fragmentShader: `uniform float uT,uPh;uniform vec3 uC1,uC2;varying vec2 vUv;void main(){float vFade=sin(vUv.y*3.14159);float hFade=sin(vUv.x*3.14159);float wave=0.5+0.5*sin(vUv.x*16.0+uT*1.2+uPh);vec3 c=mix(uC1,uC2,vUv.y*0.7+wave*0.3);float a=vFade*hFade*(0.10+0.14*wave);gl_FragColor=vec4(c*0.85,a);}`,
        transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide
      });
      const au = new THREE.Mesh(auGeo, auMat);
      au.position.set((k - 1) * 14, 24 + k * 4.5, -62 - k * 8);
      au.rotation.y = (k - 1) * 0.22;
      zoneFx.add(au);
      anim.auroras.push(auMat);
    }
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU;
      const ms = makeMistSprite(0x88e6ff, 30, 11, 0.20);
      ms.position.set(Math.cos(a) * (R + 6), 1.0, Math.sin(a) * (R + 6));
      zoneFx.add(ms);
      anim.mists.push({ m: ms, a, r: R + 6, y: 1.0, spd: 0.03, ph: i * 1.4 });
    }
  } else if (styleIdx === 3) {
    /* --- 4. RỪNG TRÚC: Hàng rào tre Takegaki, bụi dương xỉ, măng non, chậu nước đá & tia ánh trăng --- */
    const bambooFenceMat = new THREE.MeshStandardMaterial({ color: _art ? 0x9ce0b6 : 0x458052, map: _art ? _art.bambooStalk : null, roughness: 0.65 });
    const fernMat = _art
      ? new THREE.MeshStandardMaterial({ color: 0xa8f5c4, map: _art.bambooLeaves, emissive: 0x0a301c, emissiveIntensity: 0.25, roughness: 0.75, alphaTest: 0.28, side: THREE.DoubleSide })
      : new THREE.MeshStandardMaterial({ color: 0x268552, emissive: 0x0b3620, emissiveIntensity: 0.35, roughness: 0.75, flatShading: true });
    const shootMat = new THREE.MeshStandardMaterial({ color: _art ? 0xaad472 : 0x6b8c42, map: _art ? _art.bambooStalk : null, roughness: 0.7 });
    const basinMat = new THREE.MeshStandardMaterial({ color: _art ? 0x708c7a : 0x3b4d45, map: _art ? _art.gothicStone : null, roughness: 0.85, flatShading: !_art });

    // Hàng rào tre Takegaki bám theo rìa đồi trúc bất đối xứng
    const bRailGeo = new THREE.CylinderGeometry(0.09, 0.09, 4.4, 8);
    const bPostGeo = new THREE.CylinderGeometry(0.11, 0.12, 1.35, 8);
    for (let i = 0; i < 16; i++) {
      if (i % 4 === 0 || i % 6 === 0) continue;
      const a = (i / 16) * TAU + 0.12;
      const rad = getOrganicClearingRadius(a) + 0.7;
      const fx = Math.cos(a) * rad, fz = Math.sin(a) * rad;
      const fy = Math.max(-0.3, getTerrainHeight(3, fx, fz));
      const fn = new THREE.Group();
      for (const ry of [0.42, 0.98]) {
        const rl = new THREE.Mesh(bRailGeo, bambooFenceMat);
        rl.rotation.z = Math.PI / 2; rl.position.y = ry;
        fn.add(rl);
      }
      for (const px of [-1.85, 0, 1.85]) {
        const ps = new THREE.Mesh(bPostGeo, bambooFenceMat); ps.position.set(px, 0.65, 0);
        fn.add(ps);
      }
      fn.position.set(fx, fy, fz);
      fn.rotation.y = -a + Math.PI / 2;
      detailMid.add(fn);
    }

    // 32 Bụi dương xỉ vẽ tay & măng trúc non mọc quanh sườn đồi (Mid + High)
    const fernGeo = _art ? new THREE.PlaneGeometry(2.8, 2.2) : new THREE.ConeGeometry(1.1, 1.5, 5);
    const shootGeo = new THREE.ConeGeometry(0.32, 1.65, 6);
    for (let i = 0; i < 32; i++) {
      const a = rr() * TAU, rad = R + 3.2 + rr() * 20;
      const x = Math.cos(a) * rad, z = Math.sin(a) * rad;
      const y = getTerrainHeight(3, x, z);
      const sx = 0.8 + rr() * 0.8, sy = 0.7 + rr() * 0.6;
      if (_art) {
        for (let k = 0; k < 2; k++) {
          const fn = new THREE.Mesh(fernGeo, fernMat);
          fn.position.set(x, y + 0.8 * sy, z);
          fn.scale.set(sx, sy, 1);
          fn.rotation.y = i * 1.1 + k * (Math.PI / 2);
          detailMid.add(fn);
        }
      } else {
        const fn = new THREE.Mesh(fernGeo, fernMat);
        fn.position.set(x, y + 0.6, z);
        fn.scale.set(sx, sy, sx);
        detailMid.add(fn);
      }
      if (i % 2 === 0) {
        const sh = new THREE.Mesh(shootGeo, shootMat);
        sh.position.set(x + 0.7, y + 0.75, z + 0.5);
        detailHigh.add(sh);
      }
    }

    // 8 Chậu đá nước (Tsukubai) đặt cạnh đèn đá (High)
    const basGeo = new THREE.CylinderGeometry(0.85, 0.7, 0.8, 8);
    const watGeo = new THREE.CircleGeometry(0.68, 12);
    const watMat = new THREE.MeshBasicMaterial({ color: 0x70f0c8 });
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + 0.26;
      const bx = Math.cos(a) * (R + 3.8), bz = Math.sin(a) * (R + 3.8);
      const by = getTerrainHeight(3, bx, bz);
      const b = new THREE.Mesh(basGeo, basinMat); b.position.set(bx, by + 0.4, bz);
      const w = new THREE.Mesh(watGeo, watMat); w.rotation.x = -Math.PI / 2; w.position.set(bx, by + 0.82, bz);
      detailHigh.add(b, w);
    }

    // Zone FX: 4 Vệt ánh trăng vàng xuyên rừng trúc + 6 Làn sương đêm xanh ngọc
    for (let i = 0; i < 4; i++) {
      const ray = makeLightShaft(0xfff0a0, 7.0, 46, 0.13);
      ray.position.set(-20 + i * 14, 15, -(R + 10) + (i % 2) * 10);
      ray.rotation.z = -0.3;
      zoneFx.add(ray);
      anim.rays.push({ m: ray, baseOp: 0.13, ph: i * 1.6 });
    }
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU;
      const ms = makeMistSprite(0x45e6a8, 30, 12, 0.20);
      ms.position.set(Math.cos(a) * (R + 9), 1.6, Math.sin(a) * (R + 9));
      zoneFx.add(ms);
      anim.mists.push({ m: ms, a, r: R + 9, y: 1.6, spd: 0.032, ph: i * 1.3 });
    }
  } else {
    /* --- 5. KẾT GIỚI HƯ KHÔNG: Khúc Cột Thiên Văn Gãy Đổ, Vòng Cổ Ngữ & Bão Sao Băng (KHÔNG trùng đèn đá Map 1!) --- */
    const ruinStoneMat = new THREE.MeshStandardMaterial({ color: _art ? 0x7c64a8 : 0x3b265c, map: _art ? _art.gothicStone : null, roughness: 0.72, metalness: 0.22, flatShading: !_art });
    const runeMat = basicGlow(0xffd26a, 0.55);

    // 12 Khúc cột thiên văn đổ rải rác tự nhiên trên sườn đá basalt ngoài rìa (r >= R + 6.5)
    for (let i = 0; i < 12; i++) {
      const a = rr() * TAU, rad = R + 6.8 + rr() * 14;
      const x = Math.cos(a) * rad, z = Math.sin(a) * rad;
      const y = getTerrainHeight(4, x, z);
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.62, 2.8 + rr() * 1.8, 12), ruinStoneMat);
      col.position.set(x, y + 0.45, z);
      col.rotation.set(Math.PI / 2 + (rr() - 0.5) * 0.3, rr() * TAU, (rr() - 0.5) * 0.4);
      detailMid.add(col);
    }

    // 6 Vòng cổ ngữ xoay nghiêng quanh 6 cổng đền đổ nát (High)
    const rRingGeo = new THREE.TorusGeometry(4.4, 0.09, 6, 36);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + Math.PI / 6;
      const rad = R + 12.5;
      const ax = Math.cos(a) * rad, az = Math.sin(a) * rad;
      const ay = getTerrainHeight(4, ax, az);
      const rrM = new THREE.Mesh(rRingGeo, runeMat);
      rrM.position.set(ax, ay + 4.5, az);
      rrM.rotation.set(0.4, -a, 0.2);
      detailHigh.add(rrM);
      anim.runeRings.push({ m: rrM, spd: i % 2 ? 0.55 : -0.55 });
    }

    // Zone FX: 6 Vệt sao băng / tia năng lượng xẹt trên bầu trời + 5 Sương tinh vân
    const starGeo = new THREE.PlaneGeometry(0.35, 9.5);
    const starMat = basicGlow(0xd8b4ff, 0.85);
    for (let i = 0; i < 6; i++) {
      const st = new THREE.Mesh(starGeo, starMat);
      st.rotation.z = 0.72;
      zoneFx.add(st);
      anim.stars.push({ m: st, sx: -55 + i * 22, sy: 26 + (i % 3) * 6, sz: -52 - (i % 3) * 10, spd: 28 + i * 5, ph: i * 1.9 });
    }
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * TAU;
      const ms = makeMistSprite(i % 2 ? 0xa855f7 : 0xff4fa8, 32, 14, 0.22);
      ms.position.set(Math.cos(a) * (R + 10), 2.2, Math.sin(a) * (R + 10));
      zoneFx.add(ms);
      anim.mists.push({ m: ms, a, r: R + 10, y: 2.2, spd: -0.035, ph: i * 1.4 });
    }
  }

  // Lớp Cảnh Động Vẽ Tay & Tương Tác Độc Quyền Cho Từng Map (r >= R + 5, không trùng nhau!)
  const livingFx = new THREE.Group();
  rootGroup.add(livingFx);
  anim.living = {
    flyers: [],       // Sếu trắng vẽ tay (Map 0) / Bướm băng vẽ tay (Map 2)
    risers: [],       // Đèn trời thả từ Đền Hakurei phía Bắc (Map 0)
    wheels: [],       // 2 Bánh răng đồng Tháp Đồng Hồ (Map 1)
    ripples: [],      // Vòng sóng hào đỏ (Map 1) / Hoa băng nở (Map 2)
    drifters: [],     // Cánh hoa đào xoáy (Map 0) / Ma trơi hào (Map 1) / Đèn hoa sen & Đom đóm (Map 3)
    kois: [],         // Đàn Cá Koi đỏ-trắng vẽ tay bơi trong suối (Map 3)
    trainCars: []     // Đoàn Tàu Ma Vintage vẽ cửa sổ sáng 5 toa (Map 4)
  };

  const makeWingPair = (wingGeo, wingMat, bodyGeo, bodyMat, offsetX) => {
    const grp = new THREE.Group();
    const bd = new THREE.Mesh(bodyGeo, bodyMat);
    const wL = new THREE.Mesh(wingGeo, wingMat); wL.position.x = -offsetX; wL.scale.x = -1;
    const wR = new THREE.Mesh(wingGeo, wingMat); wR.position.x = offsetX;
    grp.add(bd, wL, wR);
    return { grp, wL, wR };
  };

  if (styleIdx === 0) {
    // 1. ĐỀN HAKUREI: 8 Sếu Trắng vẽ tay (craneWing!) + 14 Đèn Trời thả từ hướng Đền Bắc + 20 Cánh hoa anh đào xoáy
    const craneBodyMat = new THREE.MeshBasicMaterial({ color: 0xfff6f2 });
    const craneWingMat = _art && _art.craneWing
      ? new THREE.MeshBasicMaterial({ map: _art.craneWing, alphaTest: 0.22, side: THREE.DoubleSide })
      : new THREE.MeshBasicMaterial({ color: 0xffd8e4, side: THREE.DoubleSide });
    const craneWingGeo = new THREE.PlaneGeometry(1.9, 1.35);
    const craneBodyGeo = new THREE.CylinderGeometry(0.1, 0.14, 1.5, 8);
    craneBodyGeo.rotateX(Math.PI / 2);
    for (let i = 0; i < 8; i++) {
      const { grp, wL, wR } = makeWingPair(craneWingGeo, craneWingMat, craneBodyGeo, craneBodyMat, 0.92);
      const a = (i / 8) * TAU;
      const r = R + 8.5 + (i % 3) * 4.5;
      const y = 7.2 + (i % 4) * 2.0;
      grp.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
      livingFx.add(grp);
      anim.living.flyers.push({ m: grp, wL, wR, a, r, y, spd: 0.17 + (i % 3) * 0.04, flapSpd: 6.5, flapAmp: 0.55, bobAmp: 0.65, ph: i * 1.3, dodge: false });
    }

    // 14 Đèn Trời thả lên từ sân Điện Chính phía Bắc theo chiều gió
    const skyLanMat = new THREE.MeshBasicMaterial({ color: 0xffdca0, map: _art ? _art.lantern : null });
    for (let i = 0; i < 14; i++) {
      const lan = new THREE.Mesh(gourdLanternGeo, skyLanMat);
      lan.scale.setScalar(0.78 + (i % 3) * 0.18);
      const a = -Math.PI * 0.5 + (i - 6.5) * 0.22;
      const r = R + 8.0 + (i % 3) * 4.0;
      livingFx.add(lan);
      anim.living.risers.push({ m: lan, a, r, spd: 1.25 + (i % 3) * 0.4, maxH: 22, ph: i * 1.7 });
    }

    // 20 Cánh hoa anh đào xoáy lượn ngoài rìa đền (phản ứng bùng mạnh khi tàu lướt gần!)
    const petGeo = new THREE.PlaneGeometry(0.68, 0.42);
    const petMat = new THREE.MeshBasicMaterial({ color: 0xffa8cc, side: THREE.DoubleSide, transparent: true, opacity: 0.85 });
    for (let i = 0; i < 20; i++) {
      const pt = new THREE.Mesh(petGeo, petMat);
      livingFx.add(pt);
      anim.living.drifters.push({ m: pt, a: (i / 20) * TAU, r: R + 5.5 + (i % 4) * 3.0, y: 2.2 + (i % 5) * 1.4, spd: 0.24 + (i % 3) * 0.06, wobble: 1.4, spin: true, ph: i * 0.9, react: true });
    }
  } else if (styleIdx === 1) {
    // 2. HỒNG MA QUÁN: Đàn 16 Dơi Ma Cà Rồng luôn vỗ cánh tuần tra + 12 Vòng sóng hào nước + 14 Ma trơi + 2 Bánh răng đồng Tháp Đồng Hồ
    const batWingMat = _art && _art.batSilhouette
      ? new THREE.MeshBasicMaterial({ map: _art.batSilhouette, alphaTest: 0.18, side: THREE.DoubleSide })
      : new THREE.MeshBasicMaterial({ color: 0x1a0308, side: THREE.DoubleSide });
    const batBodyMat = new THREE.MeshBasicMaterial({ color: 0x24040c });
    const batWingGeo = new THREE.PlaneGeometry(1.75, 1.25);
    const batBodyGeo = new THREE.SphereGeometry(0.28, 10, 8);
    for (let i = 0; i < 16; i++) {
      const { grp, wL, wR } = makeWingPair(batWingGeo, batWingMat, batBodyGeo, batBodyMat, 0.82);
      const a = (i / 16) * TAU;
      const r = R + 6.5 + (i % 4) * 4.2;
      const y = 5.5 + (i % 4) * 2.5;
      grp.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
      livingFx.add(grp);
      anim.living.flyers.push({ m: grp, wL, wR, a, r, y, spd: (i % 2 ? 0.24 : -0.21) * (1 + (i % 3) * 0.15), flapSpd: 14.5, flapAmp: 0.72, bobAmp: 0.95, ph: i * 1.15, dodge: true });
    }

    const ripGeo = new THREE.RingGeometry(1.0, 1.32, 24);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU + 0.25;
      const rad = R + 8.5 + (i % 3) * 3.2;
      const rMat = new THREE.MeshBasicMaterial({ color: 0xff4066, transparent: true, opacity: 0.40, side: THREE.DoubleSide, depthWrite: false });
      const rp = new THREE.Mesh(ripGeo, rMat);
      rp.rotation.x = -Math.PI / 2;
      rp.position.set(Math.cos(a) * rad, -3.05, Math.sin(a) * rad);
      livingFx.add(rp);
      anim.living.ripples.push({ m: rp, mat: rMat, spd: 0.42, ph: i * 0.09, maxS: 3.8 });
    }

    const wispGeo = new THREE.SphereGeometry(0.34, 10, 8);
    for (let i = 0; i < 14; i++) {
      const col = i % 2 ? 0xff4268 : 0xffb347;
      const wm = new THREE.Mesh(wispGeo, new THREE.MeshBasicMaterial({ color: col }));
      wm.add(glow(col, 2.6, 0.72));
      livingFx.add(wm);
      anim.living.drifters.push({ m: wm, a: (i / 14) * TAU, r: R + 7.5 + (i % 3) * 3.2, y: 2.4 + (i % 4) * 1.4, spd: (i % 2 ? 0.16 : -0.14), wobble: 1.3, spin: false, ph: i * 0.95, react: true });
    }

    const gearMat = new THREE.MeshStandardMaterial({ color: 0xc9963a, metalness: 0.85, roughness: 0.25 });
    const gRingGeo = new THREE.TorusGeometry(3.3, 0.28, 8, 24);
    const gSpokeGeo = new THREE.BoxGeometry(0.34, 6.6, 0.24);
    for (const sx of [-1, 1]) {
      const gg = new THREE.Group();
      gg.add(new THREE.Mesh(gRingGeo, gearMat));
      for (let k = 0; k < 4; k++) {
        const sp = new THREE.Mesh(gSpokeGeo, gearMat); sp.rotation.z = (k / 4) * Math.PI; gg.add(sp);
      }
      gg.position.set(sx * 7.2, 13.2, -(R + 18.8));
      livingFx.add(gg);
      anim.living.wheels.push({ m: gg, axis: 'z', spd: sx * 0.42 });
    }
  } else if (styleIdx === 2) {
    // 3. HỒ SƯƠNG TUYẾT: 18 Bướm Băng Pha Lê vẽ tay (butterflyTex!) biết bay tránh tàu + 6 Vòng hoa băng nở
    const bWingGeo = new THREE.PlaneGeometry(1.5, 1.5);
    const bBodyGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.7, 6);
    bBodyGeo.rotateX(Math.PI / 2);
    const bwMat = _art && _art.butterflyTex
      ? new THREE.MeshBasicMaterial({ map: _art.butterflyTex, alphaTest: 0.18, transparent: true, opacity: 0.92, side: THREE.DoubleSide })
      : new THREE.MeshBasicMaterial({ color: 0x72e6ff, side: THREE.DoubleSide });
    const bBodyMat = new THREE.MeshBasicMaterial({ color: 0xe8fbff });
    for (let i = 0; i < 18; i++) {
      const { grp, wL, wR } = makeWingPair(bWingGeo, bwMat, bBodyGeo, bBodyMat, 0.72);
      const a = (i / 18) * TAU;
      const r = R + 5.8 + (i % 4) * 3.8;
      const y = 3.0 + (i % 4) * 1.6;
      grp.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
      livingFx.add(grp);
      anim.living.flyers.push({ m: grp, wL, wR, a, r, y, spd: (i % 2 ? 0.13 : -0.11), flapSpd: 11.0, flapAmp: 0.72, bobAmp: 0.85, ph: i * 0.85, dodge: true });
    }

    const ripGeo = new THREE.RingGeometry(1.0, 1.25, 6);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + 0.25;
      const rad = R + 7.5 + (i % 2) * 3.0;
      const rMat = new THREE.MeshBasicMaterial({ color: 0x7ce8ff, transparent: true, opacity: 0.34, side: THREE.DoubleSide, depthWrite: false });
      const rp = new THREE.Mesh(ripGeo, rMat);
      rp.rotation.x = -Math.PI / 2;
      rp.position.set(Math.cos(a) * rad, Math.max(-0.5, getTerrainHeight(2, Math.cos(a) * rad, Math.sin(a) * rad)) + 0.35, Math.sin(a) * rad);
      livingFx.add(rp);
      anim.living.ripples.push({ m: rp, mat: rMat, spd: 0.32, ph: i * 0.17, maxS: 3.4 });
    }
  } else if (styleIdx === 3) {
    // 4. RỪNG TRÚC LẠC LỐI: 10 Cá Koi đỏ-trắng vẽ tay (koiTex!) bơi trong suối + 12 Đèn Hoa Đăng + 24 Đom đóm
    const koiMat = _art && _art.koiTex
      ? new THREE.MeshBasicMaterial({ map: _art.koiTex, alphaTest: 0.2, transparent: true, opacity: 0.94, side: THREE.DoubleSide })
      : new THREE.MeshBasicMaterial({ color: 0xff5a38, side: THREE.DoubleSide });
    const koiGeo = new THREE.PlaneGeometry(1.55, 3.1);
    koiGeo.rotateX(-Math.PI / 2);
    for (let i = 0; i < 10; i++) {
      const koi = new THREE.Mesh(koiGeo, koiMat);
      livingFx.add(koi);
      anim.living.kois.push({ m: koi, a: (i / 10) * TAU, r: R + 7.2 + (i % 3) * 1.8, spd: (i % 2 ? 0.11 : -0.095), ph: i * 1.1 });
    }

    const lotusMat = new THREE.MeshBasicMaterial({ color: 0xffe49e, map: _art ? _art.lantern : null });
    const padGeo = new THREE.CircleGeometry(0.95, 10);
    const padMat = new THREE.MeshStandardMaterial({ color: 0x2b7a52, roughness: 0.7 });
    for (let i = 0; i < 12; i++) {
      const fl = new THREE.Group();
      const pad = new THREE.Mesh(padGeo, padMat); pad.rotation.x = -Math.PI / 2;
      const lan = new THREE.Mesh(gourdLanternGeo, lotusMat); lan.scale.setScalar(0.55); lan.position.y = 0.42;
      fl.add(pad, lan, glow(0xffd268, 2.2, 0.65));
      livingFx.add(fl);
      anim.living.drifters.push({ m: fl, a: (i / 12) * TAU, r: R + 8.5 + (i % 2) * 2.0, y: -1.0, spd: 0.065, wobble: 0.25, spin: false, ph: i * 1.1, react: false });
    }

    const ffGeo = new THREE.SphereGeometry(0.2, 8, 6);
    for (let i = 0; i < 24; i++) {
      const col = i % 2 ? 0xd8ff70 : 0x55ffb8;
      const ff = new THREE.Mesh(ffGeo, new THREE.MeshBasicMaterial({ color: col }));
      livingFx.add(ff);
      anim.living.drifters.push({ m: ff, a: (i / 24) * TAU, r: R + 5.8 + (i % 5) * 3.0, y: 1.8 + (i % 4) * 1.4, spd: (i % 2 ? 0.18 : -0.14), wobble: 1.8, spin: false, ph: i * 0.7, react: true });
    }
  } else {
    // 5. KẾT GIỚI HƯ KHÔNG: Đoàn Tàu Ma Vintage 5 Toa vẽ cửa sổ vòm sáng (trainSide!) chạy trên đường ray ánh sáng!
    const trainSideMat = _art && _art.trainSide
      ? new THREE.MeshBasicMaterial({ map: _art.trainSide })
      : new THREE.MeshStandardMaterial({ color: 0x381e5c, emissive: 0x552299, emissiveIntensity: 0.4 });
    const trainRoofMat = new THREE.MeshStandardMaterial({ color: 0x261240, metalness: 0.55, roughness: 0.4 });
    const trainLampMat = new THREE.MeshBasicMaterial({ color: 0xfff0b0 });
    const carGeo = new THREE.BoxGeometry(2.3, 2.1, 5.4);
    const carRoofGeo = new THREE.CylinderGeometry(1.18, 1.18, 5.5, 10, 1, false, 0, Math.PI);
    carRoofGeo.rotateZ(Math.PI / 2); carRoofGeo.rotateY(Math.PI / 2);
    const carMats = [trainSideMat, trainSideMat, trainRoofMat, trainRoofMat, trainRoofMat, trainRoofMat];
    for (let i = 0; i < 5; i++) {
      const car = new THREE.Group();
      car.add(new THREE.Mesh(carGeo, carMats));
      const rf = new THREE.Mesh(carRoofGeo, trainRoofMat); rf.position.y = 1.02; car.add(rf);
      if (i === 0) {
        const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.48, 10, 8), trainLampMat);
        lamp.position.set(0, 0, 2.8);
        lamp.add(glow(0xffd268, 5.0, 0.85));
        car.add(lamp);
      }
      livingFx.add(car);
      anim.living.trainCars.push({ m: car, offset: -i * 0.14, r: R + 14.5, y: 9.2 });
    }
  }

  return { detailMid, detailHigh, zoneFx, livingFx };
}

const themeExtras = [];
builtThemes.forEach((b, idx) => {
  b.group.visible = false;
  themeGroups.push(b.group);
  themeAnims.push(b.anim);
  themeExtras.push(attachThemeDetailsAndFX(idx, b.group, b.anim));
});

// Cho phép các trụ viền bệ đá đổ bóng thật khi ở chất lượng Cao
if (typeof arenaRimGroup.traverse === 'function') {
  arenaRimGroup.traverse(obj => {
    if (obj && obj.geometry && obj.material && obj.material.roughness !== undefined) {
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });
}

const pillars = [];
const shards = [];

/* ---------- Hệ Thống Hạt Thời Tiết 3D 5 Chế Độ ---------- */
const DUST = 460, dustPos = new Float32Array(DUST * 3), dustPh = new Float32Array(DUST);
for (let i = 0; i < DUST; i++) {
  const a = Math.random() * TAU, r = Math.sqrt(Math.random()) * 54;
  dustPos[i * 3] = Math.cos(a) * r;
  dustPos[i * 3 + 1] = rnd(0.3, 16);
  dustPos[i * 3 + 2] = Math.sin(a) * r;
  dustPh[i] = Math.random() * 100;
}
const dustGeo = new THREE.BufferGeometry();
dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
dustGeo.setAttribute('aPh', new THREE.BufferAttribute(dustPh, 1));

const dustMat = new THREE.ShaderMaterial({
  uniforms: {
    uT: { value: 0 },
    uS: { value: 300 },
    uMode: { value: 0 },
    uCol1: { value: new THREE.Color(0xffa8cc) },
    uCol2: { value: new THREE.Color(0xffe4ef) }
  },
  vertexShader: `attribute float aPh;uniform float uT,uS,uMode;varying float vA;varying float vMix;
  void main(){
    vec3 p = position;
    vMix = fract(aPh * 0.37);
    if(uMode < 0.5){
      p.y = 16.0 - mod(p.y + uT * 1.15 + aPh, 15.8) + 0.2;
      p.x += sin(uT * 0.9 + aPh) * 2.4 + mod(uT * 0.8 + aPh, 8.0) - 4.0;
      p.z += cos(uT * 0.7 + aPh * 1.3) * 1.8;
      vA = 0.55 + 0.35 * sin(uT * 2.2 + aPh * 5.0);
    } else if(uMode < 1.5){
      p.y = mod(p.y + uT * 1.5 + aPh, 15.8) + 0.2;
      p.x += sin(uT * 1.4 + aPh) * 1.0;
      p.z += cos(uT * 1.1 + aPh) * 1.0;
      vA = (1.0 - p.y / 17.0) * (0.55 + 0.45 * sin(uT * 5.0 + aPh * 8.0));
    } else if(uMode < 2.5){
      p.y = 16.0 - mod(p.y + uT * 0.95 + aPh, 15.8) + 0.2;
      p.x += sin(uT * 0.55 + aPh) * 2.0;
      p.z += cos(uT * 0.48 + aPh) * 2.0;
      vA = 0.5 + 0.35 * sin(uT * 1.8 + aPh * 6.0);
    } else if(uMode < 3.5){
      p.y = 0.6 + mod(p.y, 9.0) + sin(uT * 0.9 + aPh) * 1.0;
      p.x += sin(uT * 0.5 + aPh * 1.7) * 2.6;
      p.z += cos(uT * 0.45 + aPh * 1.3) * 2.6;
      vA = pow(0.5 + 0.5 * sin(uT * 2.6 + aPh * 9.0), 1.8) * 0.95;
    } else {
      p.y = mod(p.y + uT * 0.45 + aPh, 15.8) + 0.2;
      p.x += sin(uT * 0.35 + aPh) * 0.9;
      vA = 0.38 + 0.38 * sin(uT * 2.2 + aPh * 7.0);
    }
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    float sz = (uMode < 0.5) ? 0.13 : (uMode > 2.5 && uMode < 3.5) ? 0.12 : 0.10;
    gl_PointSize = uS * sz / -mv.z;
    gl_Position = projectionMatrix * mv;
  }`,
  fragmentShader: `uniform vec3 uCol1,uCol2;uniform float uMode;varying float vA;varying float vMix;
  void main(){
    vec2 uv = gl_PointCoord - 0.5;
    float d = (uMode < 0.5) ? length(vec2(uv.x * 0.75, uv.y * 1.35)) : length(uv);
    float a = smoothstep(0.5, 0.0, d);
    vec3 c = mix(uCol1, uCol2, vMix);
    gl_FragColor = vec4(c * a, a * vA);
  }`,
  transparent: true, blending: THREE.AdditiveBlending, depthWrite: false
});
const dust = new THREE.Points(dustGeo, dustMat);
dust.frustumCulled = false;
scene.add(dust);

/* ---------- Áp Dụng & Chuyển Đổi Bối Cảnh Đấu Trường ---------- */
function applyArenaTheme(indexOrId, announce = false) {
  let idx = currentThemeIdx;
  if (typeof indexOrId === 'number') {
    idx = ((indexOrId | 0) % ARENA_THEMES.length + ARENA_THEMES.length) % ARENA_THEMES.length;
  } else if (typeof indexOrId === 'string') {
    const found = ARENA_THEMES.findIndex(t => t.id === indexOrId);
    if (found >= 0) idx = found;
  }
  currentThemeIdx = idx;
  const th = ARENA_THEMES[idx];
  const pbr = themePBRMaps[idx];

  scene.background.setHex(th.bg);
  if (scene.fog) {
    scene.fog.color.setHex(th.fog);
    scene.fog.density = th.fogDensity;
  }
  if (typeof skyMat !== 'undefined' && skyMat.uniforms) {
    skyMat.uniforms.uTop.value.setHex(th.skyTop || th.bg);
    skyMat.uniforms.uHor.value.setHex(th.skyHor || th.fog);
    skyMat.uniforms.uBot.value.setHex(th.skyBot || th.bg);
    skyMat.uniforms.uStar.value = th.starAmt !== undefined ? th.starAmt : 0.4;
  }
  if (_art && typeof panoramaMat !== 'undefined' && _art.panoramas && _art.panoramas[idx]) {
    panoramaMat.map = _art.panoramas[idx];
    panoramaMat.needsUpdate = true;
  }
  if (typeof hemiLight !== 'undefined') {
    hemiLight.color.setHex(th.hemiSky);
    hemiLight.groundColor.setHex(th.hemiGround);
    if (th.hemiInt !== undefined) hemiLight.intensity = th.hemiInt;
  }
  if (typeof sun !== 'undefined') {
    sun.color.setHex(th.sunCol);
    if (th.sunInt !== undefined) sun.intensity = th.sunInt;
    if (th.sunPos && sun.position && typeof sun.position.set === 'function') {
      sun.position.set(th.sunPos[0], th.sunPos[1], th.sunPos[2]);
    }
  }
  if (typeof rim !== 'undefined') {
    rim.color.setHex(th.rimCol);
    if (th.rimInt !== undefined) rim.intensity = th.rimInt;
    if (th.rimPos && rim.position && typeof rim.position.set === 'function') {
      rim.position.set(th.rimPos[0], th.rimPos[1], th.rimPos[2]);
    }
  }

  // Áp dụng mặt sàn PBR thật theo đúng mức Chất lượng hình ảnh (pbrLevel 0..3)
  applyArenaQuality();

  rimStoneMat.color.setHex(th.rimStone);
  rimTrimMat.color.setHex(th.rimTrim);
  rimTrimMat.emissive.setHex(th.rimTrim);

  floorMat.uniforms.uStyle.value = th.style;
  floorMat.uniforms.uAccent.value.setHex(th.accent);
  floorMat.uniforms.uGrid.value.setHex(th.grid);
  floorMat.uniforms.uRing.value.setHex(th.ring);

  spellCircleMat.map = spellTextures[idx];
  spellCircleMat.needsUpdate = true;

  wallMat.uniforms.uC.value.setHex(th.wallCol);
  dustMat.uniforms.uMode.value = th.dustMode;
  dustMat.uniforms.uCol1.value.setHex(th.dustCol);
  dustMat.uniforms.uCol2.value.setHex(th.dustCol2);

  for (let i = 0; i < themeGroups.length; i++) {
    themeGroups[i].visible = (i === idx);
  }

  const stageBadge = typeof $ === 'function' ? $('stageBadge') : null;
  if (stageBadge) stageBadge.textContent = th.badge;

  if (announce && typeof rawToast === 'function') {
    rawToast(`${th.icon} Bối cảnh: ${th.name} — ${th.sub}`);
  }
  return th;
}

/* ---------- Áp Dụng Mức Chi Tiết Đồ Họa Thật Cho Sàn, Bóng, LOD & Hiệu Ứng Vùng ---------- */
function applyArenaQuality() {
  const qCfg = typeof Q !== 'undefined' ? Q : { pbrLevel: 2, shadows: false, detailLevel: 2, zoneFx: true, dustRatio: 0.7, rimLight: true, plight: true };
  const th = getCurrentTheme();
  const pbr = themePBRMaps[currentThemeIdx];
  const pbrLv = qCfg.pbrLevel !== undefined ? qCfg.pbrLevel : 2;
  const detLv = qCfg.detailLevel !== undefined ? qCfg.detailLevel : 2;

  // 1. Chất liệu PBR mặt sàn (0: màu trơn siêu nhẹ, 1: Color, 2: +Bump nổi khối, 3: +Roughness phản xạ & lọc nét 4x)
  if (pbrLv <= 0) {
    solidFloorMat.color.setHex(th.terrainCol);
    solidFloorMat.map = null;
    solidFloorMat.bumpMap = null;
    solidFloorMat.roughnessMap = null;
    solidFloorMat.roughness = 0.9;
    solidFloorMat.metalness = 0.05;
  } else {
    solidFloorMat.color.setHex(0xffffff);
    solidFloorMat.map = pbr.map;
    solidFloorMat.bumpMap = pbrLv >= 2 ? pbr.bumpMap : null;
    solidFloorMat.bumpScale = pbrLv >= 2 ? th.bumpScale : 0;
    solidFloorMat.roughnessMap = pbrLv >= 3 ? pbr.roughnessMap : null;
    solidFloorMat.roughness = th.floorRough;
    solidFloorMat.metalness = th.floorMetal;
    const aniso = pbrLv >= 3 ? 4 : 1;
    if (pbr.map) pbr.map.anisotropy = aniso;
    if (pbr.bumpMap) pbr.bumpMap.anisotropy = aniso;
  }
  solidFloorMat.needsUpdate = true;

  // 2. Bóng đổ 3D thật (chỉ bật ở mức Cao)
  if (typeof renderer !== 'undefined' && renderer.shadowMap) {
    renderer.shadowMap.enabled = !!qCfg.shadows;
  }
  if (typeof sun !== 'undefined') sun.castShadow = !!qCfg.shadows;
  if (typeof rim !== 'undefined') rim.visible = qCfg.rimLight !== false;
  if (typeof plight !== 'undefined') plight.visible = qCfg.plight !== false;

  // 3. Phân tầng chi tiết nhỏ (LOD), Cảnh động ngoài rìa & Hiệu ứng môi trường khu vực
  for (const ex of themeExtras) {
    if (!ex) continue;
    ex.detailMid.visible = detLv >= 2;
    ex.detailHigh.visible = detLv >= 3;
    ex.zoneFx.visible = !!qCfg.zoneFx;
    if (ex.livingFx) ex.livingFx.visible = detLv >= 1;
  }

  // 4. Mật độ hạt thời tiết 3D theo mức chất lượng (0% / 35% / 70% / 100%)
  const ratio = qCfg.dustRatio !== undefined ? qCfg.dustRatio : 1;
  const count = Math.floor(DUST * ratio);
  if (typeof dustGeo.setDrawRange === 'function') dustGeo.setDrawRange(0, count);
  dust.visible = count > 0;
}

function pickRandomArenaTheme(avoidCurrent = true) {
  if (selectedArenaMode !== 'random') {
    const fixedIdx = ARENA_THEMES.findIndex(t => t.id === selectedArenaMode);
    if (fixedIdx >= 0) return fixedIdx;
  }
  if (ARENA_THEMES.length <= 1) return 0;
  let next = Math.floor(Math.random() * ARENA_THEMES.length);
  if (avoidCurrent && next === currentThemeIdx) {
    next = (next + 1 + Math.floor(Math.random() * (ARENA_THEMES.length - 1))) % ARENA_THEMES.length;
  }
  return next;
}

/* ---------- Cập Nhật Hiệu Ứng 3D Mỗi Khung Hình ---------- */
function updateArena(rdt, t, bossOn) {
  const th = getCurrentTheme();
  const sc = RA / R;

  floorMat.uniforms.uT.value = t;
  floorMat.uniforms.uR.value = RA;
  floorMat.uniforms.uBoss.value += (bossOn - floorMat.uniforms.uBoss.value) * Math.min(1, rdt * 2);
  if (typeof skyMat !== 'undefined' && skyMat.uniforms) skyMat.uniforms.uT.value = t;

  // Mặt đất & vách đá gồ ghề cố định tự nhiên — chỉ vòng kết giới năng lượng & ma pháp trận thu hẹp theo RA!
  wallMat.uniforms.uT.value = t;
  wallMat.uniforms.uC.value.setHex(bossOn ? th.bossWallCol : th.wallCol);
  wall.scale.set(sc, 1, sc);

  dustMat.uniforms.uT.value = t;

  spellCircle.rotation.z += rdt * (bossOn ? 0.2 : 0.07) * (th.style % 2 === 0 ? 1 : -1);
  spellCircleMat.opacity = (bossOn ? 0.30 : 0.18) + 0.03 * Math.sin(t * 2.0);
  spellCircle.scale.set(sc, sc, 1);

  const anim = themeAnims[currentThemeIdx];
  if (!anim) return;

  // Đọc vị trí tàu người chơi để cảnh quan xung quanh TƯƠNG TÁC CÓ LOGIC với trận đấu!
  const px = (typeof me !== 'undefined' && me && me.pos) ? me.pos.x : 0;
  const pz = (typeof me !== 'undefined' && me && me.pos) ? me.pos.z : 0;

  if (anim.lanterns) {
    // Map 0 (Hakurei): Đèn lồng gần tàu rung mạnh theo gió; Bùa Ofuda xoay nhanh gấp 2.4x khi có Boss!
    for (const l of anim.lanterns) {
      const dist = Math.hypot((l.x || 0) - px, (l.z || 0) - pz);
      const near = Math.max(0, 1 - dist / 18);
      const yy = l.y + Math.sin(t * (1.6 + near * 3.5) + l.ph) * (0.22 + near * 0.35);
      l.m.position.y = yy;
      l.m.rotation.z = Math.sin(t * 4.2 + l.ph) * near * 0.22;
      l.g.position.y = yy;
      l.g.scale.setScalar(3.6 + near * 1.5 + 0.55 * Math.sin(t * 3.0 + l.ph));
    }
    const bossBoost = bossOn ? 2.4 : 1.0;
    for (const tf of anim.talismans) {
      const aa = tf.a + t * tf.spd * bossBoost;
      tf.m.position.set(Math.cos(aa) * tf.r, tf.y + Math.sin(t * 1.4 + tf.ph) * 0.5, Math.sin(aa) * tf.r);
      tf.m.rotation.y = -aa;
      tf.m.rotation.z = Math.sin(t * 2.0 + tf.ph) * 0.25;
    }
    // Mưa cánh hoa Anh Đào rơi chao lượn trực tiếp từ từng tán cây (bay xoáy nhẹ khi tàu lướt gần!)
    if (anim.treePetals) {
      for (const pt of anim.treePetals) {
        const dist = Math.hypot(pt.tx - px, pt.tz - pz);
        const near = Math.max(0, 1 - dist / 22);
        pt.prog = (pt.prog + rdt * pt.fallSpd * (1 + near * 0.55 + (bossOn ? 0.35 : 0))) % 1;
        const p = pt.prog;
        const yPos = pt.topY - (pt.topY - pt.groundY) * p + near * Math.sin(p * Math.PI) * 1.1;
        const swayX = Math.sin(t * pt.swayFreq + pt.ph) * pt.swayAmp + pt.driftX * p + (near > 0 ? (pt.tx - px) * near * 0.14 : 0);
        const swayZ = Math.cos(t * pt.swayFreq * 0.85 + pt.ph) * pt.swayAmp + pt.driftZ * p + (near > 0 ? (pt.tz - pz) * near * 0.14 : 0);
        pt.m.position.set(pt.tx + pt.rx + swayX, yPos, pt.tz + pt.rz + swayZ);
        pt.m.rotation.set(
          t * pt.spinX + pt.ph,
          t * pt.spinY + pt.ph * 0.7,
          Math.sin(t * pt.spinZ + pt.ph) * 0.85
        );
        // Phóng mượt khi rời tán & thu nhỏ nhẹ khi chạm mặt đất
        const fade = p < 0.08 ? (p / 0.08) : (p > 0.88 ? (1 - p) / 0.12 : 1);
        pt.m.scale.setScalar(pt.baseSc * Math.max(0.05, fade));
      }
    }
  } else if (anim.candles) {
    // Map 1 (Scarlet): Vạc lửa & đèn chùm bùng sáng khi tàu bay gần!
    if (anim.moonRing) anim.moonRing.rotation.z = t * (bossOn ? 0.35 : 0.14);
    for (const ch of anim.clockHands) {
      ch.big.rotation.z = -t * (bossOn ? 0.9 : 0.35);
      ch.small.rotation.z = -t * 0.05;
    }
    for (const c of anim.candles) {
      const dist = Math.hypot((c.x || 0) - px, (c.z || 0) - pz);
      const near = Math.max(0, 1 - dist / 16);
      c.g.scale.setScalar(3.3 + near * 1.8 + 0.7 * Math.sin(t * 6.0 + c.ph));
    }
    for (const cr of anim.crystals) {
      const dist = Math.hypot((cr.x || 0) - px, (cr.z || 0) - pz);
      const near = Math.max(0, 1 - dist / 18);
      cr.m.rotation.y += rdt * (0.55 + near * 1.2);
      cr.m.position.y = cr.y + Math.sin(t * 0.9 + cr.ph) * (0.5 + near * 0.45);
    }
    // Tia nước đỏ phun vồng liên tục ở 2 Đài Phun Nước Đông-Nam & Tây-Nam
    if (anim.fountainDrops) {
      for (const fd of anim.fountainDrops) {
        fd.prog = (fd.prog + rdt * fd.spd * (bossOn ? 1.4 : 1.0)) % 1;
        const p = fd.prog;
        const r = p * fd.reach;
        const y = 3.15 + Math.sin(p * Math.PI) * (fd.peakH - 3.15) - p * p * 2.15;
        fd.m.position.set(fd.fx + Math.cos(fd.ang) * r, Math.max(0.95, y), fd.fz + Math.sin(fd.ang) * r);
        fd.m.scale.setScalar(0.65 + Math.sin(p * Math.PI) * 0.65);
      }
    }
    // 10 Quyển Sách Ma Pháp bay xoay quanh 2 cánh Thư Viện Đông–Tây
    if (anim.grimoires) {
      const gSpd = bossOn ? 2.0 : 1.0;
      for (const bk of anim.grimoires) {
        const aa = t * bk.spd * gSpd + bk.ph;
        bk.m.position.set(bk.cx + Math.cos(aa) * bk.orbR, bk.cy + Math.sin(t * 1.8 + bk.ph) * 0.65, bk.cz + Math.sin(aa) * bk.orbR);
        bk.m.rotation.set(Math.sin(t * 1.4 + bk.ph) * 0.22, -aa + Math.PI / 2, Math.cos(t * 1.2 + bk.ph) * 0.16);
      }
    }
    // 60 Cánh Hoa Hồng Nhung đỏ bay xoáy từ 4 khu vườn (xoáy mạnh hơn khi tàu bay gần!)
    if (anim.rosePetals) {
      for (const rp of anim.rosePetals) {
        const dist = Math.hypot(rp.gx - px, rp.gz - pz);
        const near = Math.max(0, 1 - dist / 20);
        const aa = rp.ang + t * rp.spd * (1 + near * 1.3 + (bossOn ? 0.5 : 0));
        const r = rp.rad + Math.sin(t * 1.2 + rp.ph) * 0.9 + near * 1.4;
        rp.m.position.set(rp.gx + Math.cos(aa) * r, rp.baseY + Math.sin(t * 1.5 + rp.ph) * rp.ampY + near * 1.2, rp.gz + Math.sin(aa) * r);
        rp.m.rotation.set(t * 1.8 + rp.ph, t * 1.4 + rp.ph, Math.sin(t * 2.1 + rp.ph) * 0.9);
      }
    }
  } else if (anim.phantoms) {
    // Map 2 (Hồ Sương Tuyết): Tảng băng trôi nhấp nhô nhịp sóng!
    if (anim.iceFloes) {
      for (const fl of anim.iceFloes) {
        fl.m.position.y = fl.y + Math.sin(t * 1.3 + fl.ph) * 0.24;
        fl.m.rotation.z = Math.sin(t * 0.9 + fl.ph) * 0.035;
      }
    }
    for (const sp of anim.spires) sp.g.scale.setScalar(2.2 + 0.55 * Math.max(0, Math.sin(t * 2.2 + sp.ph)));
    for (const ph of anim.phantoms) {
      const aa = ph.a + t * ph.spd;
      ph.m.position.set(Math.cos(aa) * ph.r, ph.y + Math.sin(t * 1.8 + ph.ph) * 0.55, Math.sin(aa) * ph.r);
    }
  } else if (anim.stalks) {
    // Map 3 (Rừng Trúc): Thân trúc gần tàu nghiêng rạp theo hướng luồng gió tàu lướt qua!
    for (const st of anim.stalks) {
      const dx = (st.x || 0) - px, dz = (st.z || 0) - pz;
      const dist = Math.hypot(dx, dz);
      const windPush = Math.max(0, 1 - dist / 19) * 0.16;
      st.m.rotation.z = st.baseRotZ + Math.sin(t * 0.9 + st.ph) * 0.035 + (dx >= 0 ? -windPush : windPush);
    }
  } else if (anim.gaps) {
    // Map 4 (Kết Giới): Cả 10 Khe Nứt Yukari tự xoay dõi mắt theo tàu người chơi & mở to khi Boss ra!
    const gScale = bossOn ? 1.35 : 1.05;
    for (const gp of anim.gaps) {
      gp.m.position.y = gp.y + Math.sin(t * 1.2 + gp.ph) * 0.45;
      gp.m.lookAt(px, gp.m.position.y, pz);
      gp.m.scale.setScalar(gScale + Math.sin(t * 2.4 + gp.ph) * 0.06);
    }
    for (const cp of anim.caps) cp.g.scale.setScalar(2.0 + 0.7 * Math.max(0, Math.sin(t * 2.2 + cp.ph)));
    for (const rg of anim.rings) rg.m.rotation.z += rdt * rg.spd * (bossOn ? 2.2 : 1.0);
    if (Q && !Q.simpleFloor) {
      for (const s of anim.shards) {
        s.m.rotation.y += rdt * s.s;
        s.m.rotation.x += rdt * s.s * 0.6;
        s.m.position.y = s.y + Math.sin(t * 0.6 + s.ph) * 0.6;
      }
    }
  }

  // Cập nhật các hiệu ứng khu vực đặc trưng (chỉ chạy khi zoneFx bật)
  if (Q && Q.zoneFx) {
    if (anim.mists) {
      for (const ms of anim.mists) {
        const aa = ms.a + t * ms.spd;
        ms.m.position.set(Math.cos(aa) * ms.r, ms.y + Math.sin(t * 0.7 + ms.ph) * 0.6, Math.sin(aa) * ms.r);
      }
    }
    if (anim.rays) {
      for (const ry of anim.rays) {
        ry.m.material.opacity = ry.baseOp * (0.7 + 0.3 * Math.sin(t * 0.8 + ry.ph));
      }
    }
    if (anim.bats) {
      const batBoost = bossOn || (anim.lightningMat && anim.lightningMat.opacity > 0.05) ? 1.85 : 1.0;
      for (const bt of anim.bats) {
        const aa = bt.a + t * bt.spd * batBoost;
        bt.m.position.set(Math.cos(aa) * bt.r, bt.y + Math.sin(t * 2.5 + bt.ph) * 0.9, Math.sin(aa) * bt.r);
        bt.m.rotation.y = -aa;
        const flap = Math.sin(t * (16 * batBoost) + bt.ph) * 0.75;
        bt.wL.rotation.z = flap;
        bt.wR.rotation.z = -flap;
      }
    }
    if (anim.lightningMat) {
      anim.lightningT -= rdt;
      if (anim.lightningT <= 0) {
        anim.lightningMat.opacity = 0.32;
        anim.lightningT = 5.5 + Math.random() * 6.5;
      } else if (anim.lightningMat.opacity > 0) {
        anim.lightningMat.opacity = Math.max(0, anim.lightningMat.opacity - rdt * 1.4);
      }
    }
    if (anim.auroras) {
      for (const auMat of anim.auroras) auMat.uniforms.uT.value = t * (bossOn ? 1.8 : 1.0);
    }
    if (anim.stars) {
      for (const st of anim.stars) {
        const prog = ((t * st.spd + st.ph * 18) % 90) / 90;
        st.m.position.set(st.sx + prog * 46, st.sy - prog * 28, st.sz);
        st.m.visible = prog < 0.35;
      }
    }
  }
  if (anim.runeRings && Q && (Q.detailLevel ?? 2) >= 3) {
    for (const rr of anim.runeRings) rr.m.rotation.z += rdt * rr.spd;
  }

  // Nền trời núi xa 360° cố định theo trục thế giới 3D (không xoay giả làm cảnh xa bị trôi!)

  // Cập nhật các cảnh sống động vẽ tay & tương tác ngoài rìa đấu trường
  if (anim.living && (!Q || (Q.detailLevel ?? 2) >= 1)) {
    const lv = anim.living;
    for (const fl of lv.flyers) {
      const aa = fl.a + t * fl.spd;
      const fx = Math.cos(aa) * fl.r, fz = Math.sin(aa) * fl.r;
      const near = fl.dodge ? Math.max(0, 1 - Math.hypot(fx - px, fz - pz) / 16) : 0;
      fl.m.position.set(fx, fl.y + near * 2.8 + Math.sin(t * 2.1 + fl.ph) * fl.bobAmp, fz);
      fl.m.rotation.y = -aa + (fl.spd >= 0 ? 0 : Math.PI);
      const flap = Math.sin(t * fl.flapSpd * (1 + near * 0.9) + fl.ph) * fl.flapAmp;
      fl.wL.rotation.z = flap;
      fl.wR.rotation.z = -flap;
    }
    for (const rs of lv.risers) {
      const hProg = ((t * rs.spd + rs.ph * 2.3) % rs.maxH);
      const aa = rs.a + Math.sin(t * 0.4 + rs.ph) * 0.06;
      rs.m.position.set(Math.cos(aa) * rs.r, 0.5 + hProg, Math.sin(aa) * rs.r);
      rs.m.rotation.y = t * 0.4 + rs.ph;
    }
    for (const wh of lv.wheels) {
      wh.m.rotation[wh.axis] += rdt * wh.spd * (bossOn ? 2.2 : 1.0);
    }
    for (const rp of lv.ripples) {
      const p = (t * rp.spd + rp.ph) % 1;
      rp.m.scale.setScalar(0.6 + p * rp.maxS);
      rp.mat.opacity = (1 - p) * 0.42;
    }
    for (const dr of lv.drifters) {
      const aa = dr.a + t * dr.spd;
      const rrD = dr.r + Math.sin(t * 1.1 + dr.ph) * dr.wobble;
      const dx = Math.cos(aa) * rrD, dz = Math.sin(aa) * rrD;
      const near = dr.react ? Math.max(0, 1 - Math.hypot(dx - px, dz - pz) / 16) : 0;
      dr.m.position.set(dx, dr.y + near * 1.8 + Math.sin(t * 1.8 + dr.ph) * (dr.wobble * 0.45), dz);
      if (dr.react) dr.m.scale.setScalar(1 + near * 0.65);
      if (dr.spin) {
        dr.m.rotation.x = t * (1.8 + near * 3.0) + dr.ph;
        dr.m.rotation.z = t * (1.2 + near * 2.5) + dr.ph;
      }
    }
    for (const ki of lv.kois) {
      const aa = ki.a + t * ki.spd;
      const kx = Math.cos(aa) * ki.r, kz = Math.sin(aa) * ki.r;
      ki.m.position.set(kx, -1.04, kz);
      ki.m.rotation.y = -aa + (ki.spd >= 0 ? Math.PI : 0) + Math.sin(t * 4.5 + ki.ph) * 0.14;
    }
    const trainSpd = bossOn ? 0.36 : 0.22;
    for (const tc of lv.trainCars) {
      const aa = t * trainSpd + tc.offset;
      tc.m.position.set(Math.cos(aa) * tc.r, tc.y + Math.sin(aa * 2.0) * 1.2, Math.sin(aa) * tc.r);
      tc.m.rotation.y = -aa;
      tc.m.rotation.z = Math.cos(aa * 2.0) * 0.08;
    }
  }
}

applyArenaTheme(selectedArenaMode === 'random' ? currentThemeIdx : selectedArenaMode, false);
