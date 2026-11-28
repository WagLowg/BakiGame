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
    mobBulletCol: 0xff5268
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
    mobBulletCol: 0xff2e58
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
    mobBulletCol: 0x45e0ff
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
    mobBulletCol: 0x48ffb8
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
    mobBulletCol: 0xc26bff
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
   MẶT SÀN ĐẤU TRƯỜNG PBR ĐẶC THỰC TẾ (y = 0) + LỚP PHỦ SÓNG NĂNG LƯỢNG NHẸ
   ========================================================================== */
const solidFloorMat = new THREE.MeshStandardMaterial({
  map: themePBRMaps[0].map,
  bumpMap: themePBRMaps[0].bumpMap,
  bumpScale: 0.32,
  roughnessMap: themePBRMaps[0].roughnessMap,
  roughness: 0.8,
  metalness: 0.1
});
const solidFloor = new THREE.Mesh(new THREE.CircleGeometry(R + 0.6, 72), solidFloorMat);
solidFloor.rotation.x = -Math.PI / 2;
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
floor.position.y = 0.025;
scene.add(floor);

let ripI = 0;
function addRipple(x, z, amp) {
  const r = floorMat.uniforms.uRip.value[ripI];
  r.set(x, z, tAll, amp);
  ripI = (ripI + 1) % RIPN;
}

/* ==========================================================================
   BỆ VIỀN ĐÁ 3D CÓ KHỐI + 4 LỐI CẦU THANG ĐÁ CỔ DẪN RA ĐỊA HÌNH XUNG QUANH
   ========================================================================== */
const arenaRimGroup = new THREE.Group();
const rimStoneMat = new THREE.MeshStandardMaterial({
  color: 0x8a747c,
  map: _art ? _art.gothicStone : null,
  roughness: 0.78,
  metalness: 0.14,
  flatShading: !_art
});
const rimTrimMat = new THREE.MeshStandardMaterial({ color: 0xd93048, emissive: 0xa82038, emissiveIntensity: 0.7, roughness: 0.3, metalness: 0.4 });
{
  // Gờ đá nổi 3D ghép từng khối xung quanh chu vi đấu trường (r = R + 0.55)
  const blockGeo = new THREE.BoxGeometry(3.4, 0.75, 1.45);
  const capGeo = new THREE.BoxGeometry(1.15, 1.35, 1.25);
  const segs = 48;
  for (let i = 0; i < segs; i++) {
    // Chừa lối rộng cho 4 cầu thang đá ở 4 hướng Bắc / Nam / Đông / Tây
    const mod12 = i % 12;
    if (mod12 === 0 || mod12 === 11) continue;
    const a = (i / segs) * TAU;
    const blk = new THREE.Mesh(blockGeo, rimStoneMat);
    blk.position.set(Math.cos(a) * (R + 0.75), 0.12, Math.sin(a) * (R + 0.75));
    blk.rotation.y = -a + Math.PI / 2;
    arenaRimGroup.add(blk);

    if (i % 4 === 2) {
      const post = new THREE.Mesh(capGeo, rimStoneMat);
      post.position.set(Math.cos(a) * (R + 0.9), 0.48, Math.sin(a) * (R + 0.9));
      post.rotation.y = -a;
      arenaRimGroup.add(post);

      const jewel = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), rimTrimMat);
      jewel.position.set(post.position.x, 1.35, post.position.z);
      arenaRimGroup.add(jewel);
    }
  }

  // Chân đế tường đá dốc xuống nối liền mặt đất địa hình bên ngoài
  const foundation = new THREE.Mesh(new THREE.CylinderGeometry(R + 1.2, R + 3.2, 4.2, 48, 1, true), rimStoneMat);
  foundation.position.y = -2.1;
  arenaRimGroup.add(foundation);

  // 4 Cầu Thang Đá Cổ 3D ở 4 hướng chính dẫn từ đấu trường xuống địa hình thiên nhiên
  const stairStepGeo = new THREE.BoxGeometry(7.2, 0.55, 1.35);
  const railGeo = new THREE.BoxGeometry(0.65, 1.1, 8.2);
  for (let k = 0; k < 4; k++) {
    const a = (k * Math.PI) / 2;
    const stair = new THREE.Group();
    for (let s = 0; s < 6; s++) {
      const st = new THREE.Mesh(stairStepGeo, rimStoneMat);
      st.position.set(0, -0.25 - s * 0.48, R + 1.1 + s * 1.22);
      stair.add(st);
    }
    const rL = new THREE.Mesh(railGeo, rimStoneMat); rL.position.set(-3.6, -1.0, R + 4.1); rL.rotation.x = 0.36;
    const rR = new THREE.Mesh(railGeo, rimStoneMat); rR.position.set(3.6, -1.0, R + 4.1); rR.rotation.x = 0.36;
    stair.add(rL, rR);
    stair.rotation.y = a;
    arenaRimGroup.add(stair);
  }
}
scene.add(arenaRimGroup);

/* ==========================================================================
   ĐỊA HÌNH 3D ĐẮP NỔI THẬT XUNG QUANH ĐẤU TRƯỜNG (5 HEIGHTMAP RIÊNG BIỆT)
   Tạo đồi núi, thung lũng, bờ hồ băng, hào lâu đài thực sự thay vì khoảng trống phẳng!
   ========================================================================== */
function getTerrainHeight(styleIdx, x, z) {
  const d = Math.hypot(x, z);
  // Sát dưới mặt sàn đấu trường giữ âm nhẹ để không bao giờ trồi lên mặt sân
  if (d <= R + 1.0) return -3.8;
  // Chuyển tiếp mượt từ chân bệ đấu trường ra địa hình tự nhiên
  const blend = Math.min(1, (d - (R + 1.0)) / 9.5);
  const ang = Math.atan2(z, x);

  // Giảm độ cao ngay trên 4 lối cầu thang đá
  const axisClear = Math.min(Math.abs(Math.sin(ang * 2)), 1);
  const pathDip = d < R + 12 ? (1 - axisClear) * 1.4 : 0;

  let h = -2.8;
  if (styleIdx === 0) {
    // Đền Hakurei: Sườn núi nhấp nhô, phía Bắc dâng cao thành triền núi thiêng, phía Nam thoai thoải
    const northSlope = Math.max(0, -z / 60) * 11.0;
    const hills = Math.sin(x * 0.065) * Math.cos(z * 0.06) * 3.8 + Math.sin(d * 0.12 + ang * 3) * 1.8;
    h = -2.6 + hills + northSlope + Math.max(0, (d - 48) * 0.16);
  } else if (styleIdx === 1) {
    // Hồng Ma Quán: Hào nước sâu quanh lâu đài (r=33..45) rồi dâng vách đá dựng đứng phía ngoài
    const moat = -5.5 * Math.exp(-Math.pow((d - 39) / 5.5, 2));
    const crags = Math.abs(Math.sin(x * 0.09) * Math.cos(z * 0.085)) * 6.5;
    h = -2.2 + moat + crags + Math.max(0, (d - 46) * 0.22);
  } else if (styleIdx === 2) {
    // Hồ Sương Tuyết: Bờ hồ băng thấp rồi dâng thành đồi tuyết nhấp nhô mềm mại
    const snowDunes = Math.sin(x * 0.055 + 1.2) * Math.cos(z * 0.055) * 4.5 + Math.cos(ang * 5) * 2.2;
    h = -2.5 + snowDunes + Math.max(0, (d - 42) * 0.2);
  } else if (styleIdx === 3) {
    // Rừng Trúc: Đồi đất rêu gợn sóng bao bọc thung lũng rừng trúc
    const groveHills = Math.sin(x * 0.075) * Math.sin(z * 0.07) * 4.2 + Math.cos(d * 0.11) * 1.9;
    h = -2.0 + groveHills + Math.max(0, (d - 44) * 0.18);
  } else {
    // Kết Giới Hư Không: Địa hình bậc đá basalt gãy khúc & hố thiên thạch
    const raw = Math.sin(x * 0.08) * Math.cos(z * 0.08) * 5.2 + Math.sin(ang * 6) * 2.5;
    const stepped = Math.round(raw * 0.6) / 0.6;
    h = -3.0 + stepped + Math.max(0, (d - 48) * 0.19);
  }

  return -3.8 + (h - pathDip + 3.8) * blend;
}

function buildTerrainMesh(styleIdx, colHex, emHex) {
  const geo = new THREE.PlaneGeometry(220, 220, 64, 64);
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
spellCircle.position.y = 0.035;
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
const boulderGeo = new THREE.DodecahedronGeometry(1, 0);
function scatterBoulders(parent, styleIdx, mat, count, rMin, rMax, seedBase) {
  const rr = seedRnd(seedBase);
  for (let i = 0; i < count; i++) {
    const a = rr() * TAU;
    const rad = rMin + rr() * (rMax - rMin);
    const x = Math.cos(a) * rad, z = Math.sin(a) * rad;
    const y = getTerrainHeight(styleIdx, x, z);
    const m = new THREE.Mesh(boulderGeo, mat);
    const sx = 1.1 + rr() * 2.4, sy = 0.7 + rr() * 1.6, sz = 1.1 + rr() * 2.2;
    m.scale.set(sx, sy, sz);
    m.position.set(x, y + sy * 0.45, z);
    m.rotation.set(rr() * 0.6, rr() * TAU, rr() * 0.6);
    parent.add(m);
  }
}

function makeStoneLantern(stoneMat, glowMat) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.85, 0.5, 6), stoneMat); base.position.y = 0.25;
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 2.1, 6), stoneMat); post.position.y = 1.5;
  const box = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.8, 0.78), glowMat); box.position.y = 2.85;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(1.18, 0.75, 6), stoneMat); roof.position.y = 3.55;
  g.add(base, post, box, roof);
  return g;
}

function makeSakuraTree(trunkMat, blossomMat, scale = 1, canopyTex = null) {
  const tree = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.72, 5.4, 8), trunkMat);
  trunk.position.y = 2.7;
  tree.add(trunk);

  const branch1 = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.34, 3.2, 6), trunkMat);
  branch1.position.set(1.2, 4.8, 0.4);
  branch1.rotation.z = -0.65;
  const branch2 = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.32, 3.0, 6), trunkMat);
  branch2.position.set(-1.1, 4.6, -0.5);
  branch2.rotation.z = 0.62;
  const branch3 = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.28, 2.8, 6), trunkMat);
  branch3.position.set(0.2, 4.9, -1.0);
  branch3.rotation.x = -0.58;
  tree.add(branch1, branch2, branch3);

  const puffs = [
    [0, 6.4, 0, 2.7], [2.1, 5.7, 0.7, 2.15], [-2.0, 5.6, -0.6, 2.05],
    [0.6, 5.5, -1.9, 1.95], [-0.7, 5.8, 1.8, 1.9], [0, 7.8, 0.2, 1.8]
  ];
  if (canopyTex) {
    const foliageMat = new THREE.MeshStandardMaterial({
      map: canopyTex,
      color: 0xffffff,
      emissive: blossomMat.emissive ? blossomMat.emissive.getHex ? blossomMat.emissive.getHex() : 0x2a1020 : 0x2a1020,
      emissiveIntensity: 0.22,
      roughness: 0.75,
      alphaTest: 0.28,
      side: THREE.DoubleSide
    });
    const cardGeo = new THREE.PlaneGeometry(1, 1);
    for (let idx = 0; idx < puffs.length; idx++) {
      const [x, y, z, r] = puffs[idx];
      const sz = r * 2.55;
      // 3 tấm tán lá vẽ tay đan chéo 3D (2 đứng + 1 nghiêng mái) nhìn cực kỳ tự nhiên từ mọi góc camera!
      for (let k = 0; k < 3; k++) {
        const card = new THREE.Mesh(cardGeo, foliageMat);
        card.scale.set(sz, sz * (k === 2 ? 0.92 : 0.82), 1);
        card.position.set(x, y, z);
        if (k === 0) {
          card.rotation.set(0.15, idx * 0.85, 0.08);
        } else if (k === 1) {
          card.rotation.set(-0.15, idx * 0.85 + Math.PI / 2, -0.08);
        } else {
          card.rotation.set(-Math.PI / 2 + 0.28, 0.12, idx * 0.6);
          card.position.y += r * 0.22;
        }
        tree.add(card);
      }
    }
  } else {
    for (const [x, y, z, r] of puffs) {
      const c = new THREE.Mesh(boulderGeo, blossomMat);
      c.scale.set(r, r * 0.72, r);
      c.position.set(x, y, z);
      c.rotation.set(x, y, z);
      tree.add(c);
    }
  }
  tree.scale.setScalar(scale);
  return tree;
}

function makeShrinePavilion(woodMat, roofMat, glowMat, tiers = 2) {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.BoxGeometry(7.2, 1.8, 7.2), woodMat);
  base.position.y = 0.9;
  g.add(base);

  let y = 1.8;
  for (let t = 0; t < tiers; t++) {
    const s = 1 - t * 0.24;
    const body = new THREE.Mesh(new THREE.BoxGeometry(5.5 * s, 2.8, 5.5 * s), woodMat);
    body.position.y = y + 1.4;
    const win = new THREE.Mesh(new THREE.BoxGeometry(5.65 * s, 1.4, 3.4 * s), glowMat);
    win.position.y = y + 1.45;
    const win2 = new THREE.Mesh(new THREE.BoxGeometry(3.4 * s, 1.4, 5.65 * s), glowMat);
    win2.position.y = y + 1.45;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(6.0 * s, 2.4, 4), roofMat);
    roof.position.y = y + 3.7;
    roof.rotation.y = Math.PI / 4;
    g.add(body, win, win2, roof);
    y += 3.8;
  }
  const finial = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.22, 2.4, 6), glowMat);
  finial.position.y = y + 1.7;
  g.add(finial);
  return g;
}

/* ==========================================================================
   XÂY DỰNG 5 THẾ GIỚI 3D THỰC TẾ (ĐỊA HÌNH + CÔNG TRÌNH + ĐÈN + CÂY CỐI)
   ========================================================================== */
const themeGroups = [];
const themeAnims = [];

// 1. ĐỀN HAKUREI — NÚI THIÊNG ANH ĐÀO, CỔNG TORII, ĐỀN CHÍNH & ĐÈN ĐÁ
function buildHakureiProps() {
  const g = new THREE.Group();
  const anim = { lanterns: [], talismans: [] };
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

  // Điện chính Đền Hakurei đứng uy nghi trên đỉnh đồi phía Bắc ngay sau cầu thang đá!
  const mainShrine = makeShrinePavilion(woodMat, darkRoofMat, shojiGlow, 2);
  const shY = getTerrainHeight(0, 0, -(R + 15));
  mainShrine.position.set(0, shY - 0.5, -(R + 15));
  mainShrine.scale.setScalar(1.85);
  g.add(mainShrine);

  // 8 Cổng Torii đặt vững trên địa hình thực tế quanh đấu trường
  const postGeo = new THREE.CylinderGeometry(0.32, 0.42, 9.8, 8);
  const topGeo = new THREE.BoxGeometry(8.4, 0.6, 0.8);
  const subGeo = new THREE.BoxGeometry(6.8, 0.4, 0.54);
  const capGeo = new THREE.BoxGeometry(9.0, 0.3, 0.92);
  const lanternGeo = new THREE.CylinderGeometry(0.55, 0.48, 1.15, 10);

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * TAU + Math.PI / 8;
    const rad = R + 5.2;
    const tx = Math.cos(a) * rad, tz = Math.sin(a) * rad;
    const ty = getTerrainHeight(0, tx, tz);
    const torii = new THREE.Group();
    const pL = new THREE.Mesh(postGeo, redMat); pL.position.set(-2.5, 4.9, 0);
    const pR = new THREE.Mesh(postGeo, redMat); pR.position.set(2.5, 4.9, 0);
    const topBar = new THREE.Mesh(topGeo, redMat); topBar.position.set(0, 9.5, 0);
    const topCap = new THREE.Mesh(capGeo, darkRoofMat); topCap.position.set(0, 9.95, 0);
    const subBar = new THREE.Mesh(subGeo, redMat); subBar.position.set(0, 7.8, 0);
    torii.add(pL, pR, topBar, topCap, subBar);
    torii.position.set(tx, ty - 0.8, tz);
    torii.rotation.y = -a + Math.PI / 2;
    g.add(torii);
    addGroundShadow(g, tx, ty + 0.05, tz, 7.5, 4.0);

    const lan = new THREE.Mesh(lanternGeo, lanternMat);
    lan.position.set(Math.cos(a) * (rad - 0.5), ty + 5.6, Math.sin(a) * (rad - 0.5));
    const lg = glow(0xff9c4a, 4.0, 0.88);
    lg.position.copy(lan.position);
    g.add(lan, lg);
    anim.lanterns.push({ m: lan, g: lg, y: ty + 5.6, ph: i * 0.9 });
  }

  // 12 Đèn đá Toro đặt dọc viền sân & bên 4 lối cầu thang đá
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU + 0.13;
    const rad = R + 2.6;
    const lx = Math.cos(a) * rad, lz = Math.sin(a) * rad;
    const ly = Math.max(-0.5, getTerrainHeight(0, lx, lz));
    const stL = makeStoneLantern(stoneMat, shojiGlow);
    stL.position.set(lx, ly, lz);
    g.add(stL);
    const gl = glow(0xffb55a, 2.6, 0.78);
    gl.position.set(lx, ly + 2.9, lz);
    g.add(gl);
  }

  // 12 Đại thụ Anh Đào 3D mọc tự nhiên trên sườn núi quanh sân đền (tán hoa vẽ tay đan lớp 3D)
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU + 0.06;
    const rad = R + 9.0 + (i % 3) * 5.2;
    const x = Math.cos(a) * rad, z = Math.sin(a) * rad;
    const y = getTerrainHeight(0, x, z);
    const tree = makeSakuraTree(trunkMat, sakuraMat, 1.35 + (i % 3) * 0.32, _art ? _art.sakuraCanopy : null);
    tree.position.set(x, y - 0.5, z);
    tree.rotation.y = i * 1.4;
    g.add(tree);
  }

  // Rải tảng đá tự nhiên dọc triền núi
  scatterBoulders(g, 0, stoneMat, 26, R + 3.2, R + 24, 1101);

  // Mặt trời hoàng hôn lặn sau dãy núi phía Bắc
  const sunsetSun = new THREE.Mesh(new THREE.SphereGeometry(14, 24, 24), new THREE.MeshBasicMaterial({ color: 0xff8c5a }));
  sunsetSun.position.set(0, 19, -78);
  const sunHalo = glow(0xff4d7a, 54, 0.7);
  sunHalo.position.copy(sunsetSun.position);
  g.add(sunsetSun, sunHalo);

  // 18 Lá bùa Ofuda bay nhẹ
  const ofudaGeo = new THREE.PlaneGeometry(0.6, 1.45);
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * TAU;
    const r = R + 6.0 + (i % 3) * 3.5;
    const y = 3.5 + (i % 4) * 2.0;
    const m = new THREE.Mesh(ofudaGeo, ofudaMat);
    m.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
    g.add(m);
    anim.talismans.push({ m, a, r, y, spd: 0.08 + (i % 3) * 0.03, ph: i * 1.1 });
  }

  scene.add(g);
  return { group: g, anim };
}

// 2. HỒNG MA QUÁN — SÂN ĐÁ LÂU ĐÀI GOTHIC, HÀO NƯỚC ĐỎ, THÁP CHUÔNG & TRĂNG MÁU
function buildScarletProps() {
  const g = new THREE.Group();
  const anim = { candles: [], crystals: [], moonRing: null, clockHands: [] };
  const th = ARENA_THEMES[1];

  g.add(buildTerrainMesh(1, th.terrainCol, th.terrainEm));

  const stoneMat = new THREE.MeshStandardMaterial({ color: _art ? 0x9e7482 : 0x3b1f29, map: _art ? _art.gothicStone : null, emissive: 0x16040b, emissiveIntensity: 0.25, roughness: 0.74, metalness: 0.18, flatShading: !_art });
  const roofMat = new THREE.MeshStandardMaterial({ color: _art ? 0xa63c58 : 0x5c1026, map: _art ? _art.roofTile : null, emissive: 0x24040e, emissiveIntensity: 0.28, roughness: 0.55, flatShading: !_art });
  const moatMat = new THREE.MeshStandardMaterial({ color: 0x360814, emissive: 0x59091d, emissiveIntensity: 0.38, roughness: 0.14, metalness: 0.72 });
  const windowGlow = new THREE.MeshBasicMaterial({ color: _art ? 0xffccd8 : 0xff3b5c, map: _art ? _art.stainedGlass : null });
  const rubyMat = new THREE.MeshStandardMaterial({ color: 0x990e30, emissive: 0xe61744, emissiveIntensity: 0.8, roughness: 0.2, metalness: 0.5, flatShading: true });

  // Mặt nước hào lâu đài đỏ thẫm phản chiếu ánh trăng bao quanh sân đá
  const moat = new THREE.Mesh(new THREE.RingGeometry(R + 2.0, R + 16, 48), moatMat);
  moat.rotation.x = -Math.PI / 2;
  moat.position.y = -3.4;
  g.add(moat);

  // Mặt Trăng Đỏ khổng lồ phía Bắc (có bề mặt hố thiên thạch thật!)
  const moonGroup = new THREE.Group();
  const moonMesh = new THREE.Mesh(new THREE.SphereGeometry(15, 24, 24), new THREE.MeshBasicMaterial({ color: _art ? 0xffd0d8 : 0xff2644, map: _art ? _art.moonCrimson : null }));
  const moonHalo = glow(0xff1e42, 52, 0.78);
  const moonRing = new THREE.Mesh(new THREE.RingGeometry(16.8, 17.8, 48), basicGlow(0xff7090, 0.6));
  moonGroup.add(moonMesh, moonHalo, moonRing);
  moonGroup.position.set(0, 22, -74);
  g.add(moonGroup);
  anim.moonRing = moonRing;

  // Tháp Đồng Hồ Chính Hồng Ma Quán ở phía Bắc (mặt đồng hồ cổ số La Mã vẽ tay quay kim thật!)
  const clockTower = new THREE.Group();
  const ctBody = new THREE.Mesh(new THREE.BoxGeometry(9.5, 24, 9.5), stoneMat); ctBody.position.y = 10;
  const ctRoof = new THREE.Mesh(new THREE.ConeGeometry(8.2, 10, 4), roofMat); ctRoof.position.y = 27; ctRoof.rotation.y = Math.PI / 4;
  const ctFace = new THREE.Mesh(new THREE.CircleGeometry(3.6, 28), new THREE.MeshBasicMaterial({ color: 0xffe8c2, map: _art ? _art.clockFace : null }));
  ctFace.position.set(0, 15.5, 4.82);
  const handBig = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.8, 0.15), new THREE.MeshBasicMaterial({ color: 0x1a0408 }));
  handBig.position.set(0, 15.5, 4.92);
  const handSmall = new THREE.Mesh(new THREE.BoxGeometry(0.36, 1.9, 0.15), new THREE.MeshBasicMaterial({ color: 0x8f0d22 }));
  handSmall.position.set(0, 15.5, 4.96);
  clockTower.add(ctBody, ctRoof, ctFace, handBig, handSmall);
  clockTower.position.set(0, -3.5, -(R + 18));
  g.add(clockTower);
  anim.clockHands.push({ big: handBig, small: handSmall });

  // 10 Tháp Gothic & Tường thành pháo đài bao quanh hào nước
  const towerGeo = new THREE.CylinderGeometry(1.85, 2.35, 18, 8);
  const spireGeo = new THREE.ConeGeometry(2.65, 7.5, 8);
  const winGeo = new THREE.BoxGeometry(0.95, 3.8, 4.2);
  const wallSegGeo = new THREE.BoxGeometry(17, 10, 2.0);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU + Math.PI / 10;
    const rad = R + 9.5;
    const tx = Math.cos(a) * rad, tz = Math.sin(a) * rad;
    const ty = getTerrainHeight(1, tx, tz);
    const tower = new THREE.Group();
    const shaft = new THREE.Mesh(towerGeo, stoneMat); shaft.position.y = 5.5;
    const spire = new THREE.Mesh(spireGeo, roofMat); spire.position.y = 18.0;
    const win1 = new THREE.Mesh(winGeo, windowGlow); win1.position.y = 9.5;
    const win2 = new THREE.Mesh(winGeo, windowGlow); win2.position.y = 9.5; win2.rotation.y = Math.PI / 2;
    tower.add(shaft, spire, win1, win2);
    tower.position.set(tx, ty - 2.0, tz);
    g.add(tower);

    const flame = glow(i % 2 ? 0xff3055 : 0xffb347, 4.0, 0.9);
    flame.position.set(tx, ty + 20.0, tz);
    g.add(flame);
    anim.candles.push({ g: flame, ph: i * 1.3 });

    const midA = a + Math.PI / 10;
    const seg = new THREE.Mesh(wallSegGeo, stoneMat);
    seg.position.set(Math.cos(midA) * (rad + 1.8), -0.5, Math.sin(midA) * (rad + 1.8));
    seg.rotation.y = -midA + Math.PI / 2;
    g.add(seg);
  }

  // 12 Chân đèn nến sắt Gothic đặt sát rìa sân đá
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU + 0.13;
    const rad = R + 2.4;
    const lx = Math.cos(a) * rad, lz = Math.sin(a) * rad;
    const st = makeStoneLantern(stoneMat, windowGlow);
    st.position.set(lx, -0.3, lz);
    g.add(st);
  }

  scatterBoulders(g, 1, stoneMat, 22, R + 12, R + 28, 2202);

  // 14 Tinh thể huyết ngọc lơ lửng
  const gemGeo = new THREE.OctahedronGeometry(1.1, 0);
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * TAU + 0.15;
    const rad = R + 12 + (i % 3) * 4.5;
    const m = new THREE.Mesh(gemGeo, rubyMat);
    const y = 4.0 + (i % 4) * 2.5;
    m.scale.set(0.75, 1.9, 0.75);
    m.position.set(Math.cos(a) * rad, y, Math.sin(a) * rad);
    g.add(m);
    anim.crystals.push({ m, y, ph: i * 0.8 });
  }

  scene.add(g);
  return { group: g, anim };
}

// 3. HỒ SƯƠNG TUYẾT (BẠCH NGỌC LÂU) — MẶT HỒ BĂNG RẠN, ĐỒI TUYẾT & ĐẠI THỤ U LINH
function buildIceLakeProps() {
  const g = new THREE.Group();
  const anim = { phantoms: [], spires: [] };
  const th = ARENA_THEMES[2];

  g.add(buildTerrainMesh(2, th.terrainCol, th.terrainEm));

  const iceMat = new THREE.MeshStandardMaterial({ color: _art ? 0x62a8cc : 0x2f6c96, map: _art ? _art.roofTile : null, emissive: 0x0a2b46, emissiveIntensity: 0.22, roughness: 0.42, metalness: 0.25, flatShading: !_art });
  const snowRockMat = new THREE.MeshStandardMaterial({ color: _art ? 0x86aac8 : 0x3b5875, map: _art ? _art.gothicStone : null, emissive: 0x08182c, emissiveIntensity: 0.16, roughness: 0.84, flatShading: !_art });
  const darkIceMat = new THREE.MeshStandardMaterial({ color: _art ? 0x456e94 : 0x15314f, map: _art ? _art.gothicStone : null, emissive: 0x061628, emissiveIntensity: 0.18, roughness: 0.52, metalness: 0.25, flatShading: !_art });
  const spiritTreeMat = new THREE.MeshStandardMaterial({ color: 0x5aa4c8, emissive: 0x1d5880, emissiveIntensity: 0.24, roughness: 0.6, flatShading: true });
  const ghostTrunkMat = new THREE.MeshStandardMaterial({ color: _art ? 0x6a6290 : 0x26203e, map: _art ? _art.bark : null, roughness: 0.85, flatShading: !_art });
  const jadeShoji = new THREE.MeshBasicMaterial({ color: 0x90ddf5, map: _art ? _art.shoji : null });
  const jadeGlow = new THREE.MeshBasicMaterial({ color: 0x52b6d9 });

  // Đại thụ Saigyou Ayakashi khổng lồ mọc trên đồi tuyết phía Bắc (tán hoa u linh vẽ tay 3D!)
  const grandTree = makeSakuraTree(ghostTrunkMat, spiritTreeMat, 2.75, _art ? _art.spiritCanopy : null);
  const gtY = getTerrainHeight(2, 0, -(R + 15));
  grandTree.position.set(0, gtY - 0.8, -(R + 15));
  g.add(grandTree);

  // 4 Lầu gác Bạch Ngọc Lâu 3D nằm trên 4 sườn đồi quanh hồ băng
  for (const angDeg of [35, 145, 215, 325]) {
    const a = (angDeg * Math.PI) / 180;
    const rad = R + 12.5;
    const px = Math.cos(a) * rad, pz = Math.sin(a) * rad;
    const py = getTerrainHeight(2, px, pz);
    const pav = makeShrinePavilion(darkIceMat, iceMat, jadeShoji, 2);
    pav.position.set(px, py - 0.8, pz);
    pav.rotation.y = -a;
    pav.scale.setScalar(1.3);
    g.add(pav);
  }

  // 22 Đỉnh băng pha lê nhô lên từ bờ hồ tuyết
  const spireGeo = new THREE.ConeGeometry(1.2, 1.0, 5);
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * TAU;
    const rad = R + 4.4 + (i % 3) * 2.4;
    const sx = Math.cos(a) * rad, sz = Math.sin(a) * rad;
    const sy = getTerrainHeight(2, sx, sz);
    const h = 4.5 + (i % 5) * 2.2;
    const m = new THREE.Mesh(spireGeo, i % 2 ? iceMat : darkIceMat);
    m.scale.set(0.85 + (i % 3) * 0.35, h, 0.85 + (i % 3) * 0.35);
    m.position.set(sx, sy + h * 0.42, sz);
    m.rotation.y = i * 0.7;
    g.add(m);

    const cap = glow(i % 2 ? 0x3eb8e0 : 0x9b7ed9, 1.8, 0.55);
    cap.position.set(sx, sy + h * 0.92, sz);
    g.add(cap);
    anim.spires.push({ g: cap, ph: i * 0.7 });
  }

  // 10 Đèn đá Yukimi phủ tuyết dọc bờ hồ
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU + 0.15;
    const rad = R + 2.6;
    const lx = Math.cos(a) * rad, lz = Math.sin(a) * rad;
    const ly = Math.max(-0.5, getTerrainHeight(2, lx, lz));
    const st = makeStoneLantern(snowRockMat, jadeGlow);
    st.position.set(lx, ly, lz);
    g.add(st);
  }

  scatterBoulders(g, 2, snowRockMat, 28, R + 3.2, R + 26, 3303);

  // 16 Linh hồn Hitodama bay vòng quanh hồ băng
  const orbGeo = new THREE.SphereGeometry(0.42, 10, 10);
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * TAU;
    const r = R + 6.0 + (i % 3) * 3.5;
    const y = 2.8 + (i % 4) * 1.8;
    const orb = new THREE.Mesh(orbGeo, jadeGlow);
    const halo = glow(i % 2 ? 0x45bce6 : 0x9b7ed9, 2.3, 0.55);
    orb.add(halo);
    orb.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
    g.add(orb);
    anim.phantoms.push({ m: orb, a, r, y, spd: (i % 2 ? 1 : -1) * (0.06 + (i % 3) * 0.025), ph: i * 1.2 });
  }

  scene.add(g);
  return { group: g, anim };
}

// 4. RỪNG TRÚC LẠC LỐI — ĐỒI RỪNG TRÚC THẬT, DINH THỰ EIENTEI & TRĂNG RẰM VÀNG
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
  const mossStoneMat = new THREE.MeshStandardMaterial({ color: _art ? 0x708c7a : 0x354d40, map: _art ? _art.gothicStone : null, emissive: 0x081810, emissiveIntensity: 0.18, roughness: 0.86, flatShading: !_art });
  const roofMat = new THREE.MeshStandardMaterial({ color: _art ? 0x587a6a : 0x182e26, map: _art ? _art.roofTile : null, emissive: 0x091a14, emissiveIntensity: 0.22, roughness: 0.6, flatShading: !_art });
  const warmGlow = new THREE.MeshBasicMaterial({ color: 0xffe8a4, map: _art ? _art.shoji : null });

  // Trăng Rằm vàng khổng lồ phía chân trời Bắc (vẽ bề mặt biển trăng thật!)
  const moonGroup = new THREE.Group();
  const moonMesh = new THREE.Mesh(new THREE.SphereGeometry(16, 24, 24), new THREE.MeshBasicMaterial({ color: _art ? 0xfff6d6 : 0xfff2a8, map: _art ? _art.moonHarvest : null }));
  const moonHalo = glow(0xffd260, 56, 0.78);
  moonGroup.add(moonMesh, moonHalo);
  moonGroup.position.set(0, 23, -76);
  g.add(moonGroup);

  // Dinh thự Vĩnh Hằng (Eientei) 3D đặt trên sườn đồi Đông Bắc & Tây Bắc
  for (const [px, pz, sc, ry] of [[-24, -(R + 10), 1.45, 0.45], [25, -(R + 9), 1.25, -0.5]]) {
    const py = getTerrainHeight(3, px, pz);
    const pav = makeShrinePavilion(mossStoneMat, roofMat, warmGlow, 2);
    pav.position.set(px, py - 0.6, pz);
    pav.scale.setScalar(sc);
    pav.rotation.y = ry;
    g.add(pav);
  }

  // 54 Thân Trúc mọc theo cụm trên sườn đồi đất rêu quanh đấu trường (tán lá trúc vẽ tay đan chéo!)
  const stalkGeo = new THREE.CylinderGeometry(0.28, 0.36, 17, 8);
  const ringGeo = new THREE.TorusGeometry(0.34, 0.06, 6, 10);
  const leafTuftGeo = _art ? new THREE.PlaneGeometry(4.4, 4.0) : new THREE.ConeGeometry(1.5, 2.4, 5);
  for (let i = 0; i < 54; i++) {
    const cluster = Math.floor(i / 3);
    const baseA = (cluster / 18) * TAU + 0.14;
    const a = baseA + ((i % 3) - 1) * 0.065;
    const rad = R + 4.2 + (i % 3) * 3.0 + ((cluster % 3) * 2.4);
    const sx = Math.cos(a) * rad, sz = Math.sin(a) * rad;
    const sy = getTerrainHeight(3, sx, sz);
    const hScale = 0.78 + (i % 4) * 0.22;

    const stalk = new THREE.Group();
    const body = new THREE.Mesh(stalkGeo, bambooMat);
    body.position.y = 8.2 * hScale;
    body.scale.y = hScale;
    stalk.add(body);

    for (let k = 1; k <= 3; k++) {
      const nd = new THREE.Mesh(ringGeo, nodeMat);
      nd.rotation.x = Math.PI / 2;
      nd.position.y = k * 3.9 * hScale;
      stalk.add(nd);
    }
    if (_art) {
      for (let k = 0; k < 3; k++) {
        const crown = new THREE.Mesh(leafTuftGeo, leafMat);
        crown.position.set((k - 1) * 0.28, (14.4 + (k % 2) * 1.4) * hScale, 0);
        crown.rotation.set(k === 2 ? -0.55 : 0.18, i * 0.9 + k * 1.05, (k - 1) * 0.22);
        stalk.add(crown);
      }
    } else {
      const crown = new THREE.Mesh(leafTuftGeo, leafMat);
      crown.scale.set(1.5, 1.8, 1.5);
      crown.position.set(0.3, 16.0 * hScale, 0);
      crown.rotation.z = -0.25;
      stalk.add(crown);
    }

    stalk.position.set(sx, sy - 0.8, sz);
    g.add(stalk);
    anim.stalks.push({ m: stalk, ph: i * 0.65, baseRotZ: ((i % 3) - 1) * 0.04 });
  }

  // 12 Đèn đá Toro & đom đóm quanh bìa rừng trúc
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * TAU + 0.13;
    const rad = R + 2.8;
    const lx = Math.cos(a) * rad, lz = Math.sin(a) * rad;
    const ly = Math.max(-0.5, getTerrainHeight(3, lx, lz));
    const st = makeStoneLantern(mossStoneMat, warmGlow);
    st.position.set(lx, ly, lz);
    g.add(st);
    const ff = glow(i % 2 ? 0xd8ff70 : 0x55ffb8, 2.8, 0.88);
    ff.position.set(lx, ly + 3.2, lz);
    g.add(ff);
    anim.fireflies.push({ g: ff, y: ly + 3.2, ph: i * 1.1 });
  }

  scatterBoulders(g, 3, mossStoneMat, 26, R + 3.5, R + 25, 4404);

  scene.add(g);
  return { group: g, anim };
}

// 5. KẾT GIỚI HƯ KHÔNG — ĐỀN ĐÁ HẮC DIỆN THẠCH, VÁCH ĐÁ BASALT & KHE NỨT YUKARI
function buildBoundaryProps() {
  const g = new THREE.Group();
  const anim = { gaps: [], caps: [], shards: [], rings: [] };
  const th = ARENA_THEMES[4];

  g.add(buildTerrainMesh(4, th.terrainCol, th.terrainEm));

  const crystalGeo = new THREE.OctahedronGeometry(1, 0);
  const basaltMat = new THREE.MeshStandardMaterial({ color: _art ? 0x7c64a8 : 0x32204d, map: _art ? _art.gothicStone : null, metalness: 0.35, roughness: 0.62, emissive: 0x200a40, emissiveIntensity: 0.35, flatShading: !_art });
  const crystalMat = new THREE.MeshStandardMaterial({ color: 0x45207a, metalness: 0.65, roughness: 0.22, emissive: 0x591ea8, emissiveIntensity: 0.72, flatShading: true });
  const gapBorderMat = new THREE.MeshBasicMaterial({ color: 0xff3b8d, side: THREE.DoubleSide });
  const gapCoreMat = new THREE.MeshBasicMaterial({ color: 0x0a0214, side: THREE.DoubleSide });
  const gapEyeMat = new THREE.MeshBasicMaterial({ color: 0xffd26a });
  const yukariGapMat = _art ? new THREE.MeshBasicMaterial({ map: _art.yukariGap, transparent: true, alphaTest: 0.12, side: THREE.DoubleSide }) : null;

  // 10 Khe Nứt Không Gian Yukari vẽ tay chuẩn Touhou (miệng khe đen, con mắt vàng & nơ đỏ)
  const gapPlaneGeo = new THREE.PlaneGeometry(5.6, 2.8);
  const gapOuterGeo = new THREE.RingGeometry(1.15, 1.65, 24);
  const gapInnerGeo = new THREE.CircleGeometry(1.15, 24);
  const eyeGeo = new THREE.SphereGeometry(0.36, 10, 10);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * TAU;
    const rad = R + 6.2;
    const gap = new THREE.Group();
    if (yukariGapMat) {
      const card = new THREE.Mesh(gapPlaneGeo, yukariGapMat);
      gap.add(card);
      gap.scale.set(1.15, 1.15, 1);
    } else {
      const border = new THREE.Mesh(gapOuterGeo, gapBorderMat);
      const core = new THREE.Mesh(gapInnerGeo, gapCoreMat);
      const eye = new THREE.Mesh(eyeGeo, gapEyeMat);
      gap.add(border, core, eye);
      gap.scale.set(2.1, 0.92, 1);
    }
    const y = 4.6 + (i % 2) * 2.2;
    gap.position.set(Math.cos(a) * rad, y, Math.sin(a) * rad);
    gap.lookAt(0, y, 0);
    g.add(gap);
    anim.gaps.push({ m: gap, y, ph: i * 0.9 });
  }

  // 20 Cột pha lê tinh không cắm thẳng trên nền đá basalt
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * TAU + 0.12;
    const rad = R + 4.0 + (i % 2) * 2.2;
    const px = Math.cos(a) * rad, pz = Math.sin(a) * rad;
    const py = getTerrainHeight(4, px, pz);
    const h = 4.2 + (i % 4) * 2.0;
    const p = new THREE.Mesh(crystalGeo, crystalMat);
    p.scale.set(0.75, h * 0.55, 0.75);
    p.position.set(px, py + h * 0.45, pz);
    p.rotation.y = i * 0.8;
    g.add(p);
    const cap = glow(i % 2 ? 0xffc04d : 0xb36bff, 2.4, 0.9);
    cap.position.set(px, py + h * 0.98, pz);
    g.add(cap);
    anim.caps.push({ g: cap, ph: i * 0.7 });
  }

  // 6 Cổng vòm đền đổ nát bao quanh trên triền đá
  const archPostGeo = new THREE.BoxGeometry(1.1, 7.5, 1.1);
  const archTopGeo = new THREE.BoxGeometry(6.8, 1.1, 1.3);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU + Math.PI / 6;
    const rad = R + 12.5;
    const ax = Math.cos(a) * rad, az = Math.sin(a) * rad;
    const ay = getTerrainHeight(4, ax, az);
    const arch = new THREE.Group();
    const l = new THREE.Mesh(archPostGeo, basaltMat); l.position.set(-2.4, 3.75, 0);
    const r = new THREE.Mesh(archPostGeo, basaltMat); r.position.set(2.4, 3.75, 0);
    const t = new THREE.Mesh(archTopGeo, basaltMat); t.position.set(0, 7.8, 0);
    arch.add(l, r, t);
    arch.position.set(ax, ay - 0.8, az);
    arch.rotation.y = -a + Math.PI / 2;
    g.add(arch);
  }

  // 2 Vòng Cung Chiêm Tinh lớn xoay trên bầu trời
  for (let k = 0; k < 2; k++) {
    const rg = new THREE.Mesh(
      new THREE.TorusGeometry(R + 9 + k * 6, 0.22, 8, 96),
      basicGlow(k === 0 ? 0x9a7bff : 0xff4fa8, 0.42)
    );
    rg.rotation.x = Math.PI / 2 + (k === 0 ? 0.18 : -0.2);
    rg.position.y = 9 + k * 4.0;
    g.add(rg);
    anim.rings.push({ m: rg, spd: k === 0 ? 0.08 : -0.06 });
  }

  scatterBoulders(g, 4, basaltMat, 26, R + 3.5, R + 26, 5505);

  const shardGeo = new THREE.IcosahedronGeometry(1.2, 0);
  for (let i = 0; i < 20; i++) {
    const m = new THREE.Mesh(shardGeo, crystalMat);
    const a = (i / 20) * TAU;
    const rad = R + 14 + (i % 4) * 5.5;
    const y = 4.0 + (i % 5) * 2.4;
    m.scale.setScalar(0.7 + (i % 3) * 0.45);
    m.position.set(Math.cos(a) * rad, y, Math.sin(a) * rad);
    g.add(m);
    anim.shards.push({ m, y, s: 0.15 + (i % 3) * 0.12, ph: i * 1.1 });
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
    // Đền Hakurei: Thêm 3 bảo tháp 3 tầng xa ẩn hiện trên đỉnh núi Youkai & dải mây hoàng hôn
    const pagRoof = new THREE.MeshStandardMaterial({ color: 0x260d1c, emissive: 0x3b1224, emissiveIntensity: 0.25, flatShading: true });
    const pagGlow = new THREE.MeshBasicMaterial({ color: 0xd99450 });
    for (const ang of [-2.2, -0.9, 0.8]) {
      const p = makeShrinePavilion(horMat, pagRoof, pagGlow, 3);
      p.position.set(Math.cos(ang) * 76, 8, Math.sin(ang) * 76);
      p.scale.setScalar(1.4);
      horGroup.add(p);
    }
  } else if (styleIdx === 1) {
    // Hồng Ma Quán: Bức tường thành ngoại vi & tháp chuông Gothic đôi xa chân trời
    const spireG = new THREE.ConeGeometry(4.5, 22, 6);
    const bodyG = new THREE.BoxGeometry(8, 22, 8);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU + 0.2;
      const rad = 76;
      const tw = new THREE.Group();
      const b = new THREE.Mesh(bodyG, horMat); b.position.y = 8;
      const sp = new THREE.Mesh(spireG, horMat); sp.position.y = 28;
      tw.add(b, sp);
      tw.position.set(Math.cos(a) * rad, -4, Math.sin(a) * rad);
      horGroup.add(tw);
    }
  } else if (styleIdx === 2) {
    // Hồ Sương Tuyết: Rừng thông băng tối mờ dọc chân dãy núi tuyết
    const pineGeo = new THREE.ConeGeometry(2.8, 12, 5);
    const pineMat = new THREE.MeshStandardMaterial({ color: 0x0e2238, roughness: 0.9, flatShading: true });
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * TAU;
      const rad = 62 + (i % 3) * 9;
      const pn = new THREE.Mesh(pineGeo, pineMat);
      pn.position.set(Math.cos(a) * rad, 4 + (i % 3) * 2, Math.sin(a) * rad);
      horGroup.add(pn);
    }
  } else if (styleIdx === 3) {
    // Rừng Trúc: Chòi canh Eientei xa mờ & lớp rừng trúc dày ngoài chân trời
    const watchGlow = new THREE.MeshBasicMaterial({ color: 0xd9be68 });
    for (const ang of [-2.4, -0.7, 1.5, 2.7]) {
      const p = makeShrinePavilion(horMat, horMat, watchGlow, 2);
      p.position.set(Math.cos(ang) * 74, 4, Math.sin(ang) * 74);
      p.scale.setScalar(1.35);
      horGroup.add(p);
    }
  } else {
    // Kết Giới Hư Không: Các khối cự thạch khổng lồ vỡ đôi trôi lơ lửng xa chân trời
    const monoGeo = new THREE.BoxGeometry(5.5, 26, 5.5);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU + 0.18;
      const rad = 76 + (i % 2) * 14;
      const mn = new THREE.Mesh(monoGeo, horMat);
      mn.position.set(Math.cos(a) * rad, 12 + (i % 3) * 7, Math.sin(a) * rad);
      mn.rotation.set((rr() - 0.5) * 0.4, rr() * TAU, (rr() - 0.5) * 0.4);
      horGroup.add(mn);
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

    // Hàng rào gỗ đỏ (Tamagaki) dọc rìa sân
    const fenceGeo = new THREE.BoxGeometry(4.2, 1.15, 0.22);
    for (let i = 0; i < 16; i++) {
      if (i % 4 === 0) continue;
      const a = (i / 16) * TAU + 0.12;
      const fx = Math.cos(a) * (R + 2.2), fz = Math.sin(a) * (R + 2.2);
      const fy = Math.max(-0.3, getTerrainHeight(0, fx, fz));
      const fn = new THREE.Mesh(fenceGeo, redWood);
      fn.position.set(fx, fy + 0.55, fz);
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

    // Thảm cánh hoa anh đào rơi dày quanh chân cây + dây giấy Shide (High)
    const carpGeo = new THREE.CircleGeometry(3.4, 14);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU + 0.06, rad = R + 9.0 + (i % 3) * 5.2;
      const cx = Math.cos(a) * rad, cz = Math.sin(a) * rad;
      const cy = getTerrainHeight(0, cx, cz);
      const cp = new THREE.Mesh(carpGeo, petalCarpetMat);
      cp.rotation.x = -Math.PI / 2;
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
    /* --- 2. HỒNG MA QUÁN: Thảm nhung đỏ chữ thập, rào sắt nhọn, vạc lửa, đàn dơi bay & sương đỏ --- */
    const carpetMat = new THREE.MeshStandardMaterial({ color: 0x7d0b22, roughness: 0.9, metalness: 0.05 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0xd4a446, roughness: 0.4, metalness: 0.65 });
    const ironMat = new THREE.MeshStandardMaterial({ color: 0x160c10, metalness: 0.75, roughness: 0.35 });
    const batMat = new THREE.MeshBasicMaterial({ color: 0x1a0308, side: THREE.DoubleSide });

    // Thảm nhung đỏ viền vàng trải chữ thập ngay trên mặt sàn đá
    for (let k = 0; k < 2; k++) {
      const runner = new THREE.Mesh(new THREE.PlaneGeometry(5.6, R * 1.94), carpetMat);
      runner.rotation.x = -Math.PI / 2;
      runner.rotation.z = (k * Math.PI) / 2;
      runner.position.y = 0.012;
      const border = new THREE.Mesh(new THREE.PlaneGeometry(6.1, R * 1.94), trimMat);
      border.rotation.x = -Math.PI / 2;
      border.rotation.z = (k * Math.PI) / 2;
      border.position.y = 0.008;
      detailMid.add(border, runner);
    }

    // Hàng rào sắt rèn mũi giáo đen dọc rìa sân đá
    const spearGeo = new THREE.CylinderGeometry(0.06, 0.08, 2.2, 5);
    for (let i = 0; i < 36; i++) {
      if (i % 9 === 0) continue;
      const a = (i / 36) * TAU;
      const sp = new THREE.Mesh(spearGeo, ironMat);
      sp.position.set(Math.cos(a) * (R + 1.5), 1.0, Math.sin(a) * (R + 1.5));
      detailMid.add(sp);
    }

    // 8 Vạc lửa Gothic cháy bập bùng quanh rìa hào nước (High)
    const bowlGeo = new THREE.CylinderGeometry(1.1, 0.5, 1.4, 8);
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

    // Zone FX: 10 Con dơi 3D vỗ cánh bay lượn quanh trăng máu & tháp đồng hồ + Sương mù đỏ
    const wingGeo = new THREE.PlaneGeometry(1.3, 0.65);
    const bodyGeo = new THREE.SphereGeometry(0.24, 6, 6);
    for (let i = 0; i < 10; i++) {
      const bat = new THREE.Group();
      const body = new THREE.Mesh(bodyGeo, batMat);
      const wL = new THREE.Mesh(wingGeo, batMat); wL.position.x = -0.65;
      const wR = new THREE.Mesh(wingGeo, batMat); wR.position.x = 0.65;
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
    /* --- 3. HỒ SƯƠNG TUYẾT: Đụn tuyết, cụm băng nhọn, mũ tuyết & Dải Cực Quang (Aurora Borealis) --- */
    const snowMat = new THREE.MeshStandardMaterial({ color: 0x4e7094, emissive: 0x0b1e36, emissiveIntensity: 0.18, roughness: 0.9, flatShading: true });
    const crystalMat = new THREE.MeshStandardMaterial({ color: 0x3b9ec9, emissive: 0x104c6e, emissiveIntensity: 0.35, roughness: 0.32, metalness: 0.35, flatShading: true });

    // 24 Đụn tuyết mềm & cụm băng nhỏ nhô lên quanh mép hồ (Mid)
    const driftGeo = new THREE.SphereGeometry(1, 7, 5);
    const shardGeo = new THREE.ConeGeometry(0.45, 2.2, 5);
    for (let i = 0; i < 24; i++) {
      const a = rr() * TAU, rad = R + 2.6 + rr() * 14;
      const x = Math.cos(a) * rad, z = Math.sin(a) * rad;
      const y = getTerrainHeight(2, x, z);
      const dr = new THREE.Mesh(driftGeo, snowMat);
      dr.scale.set(1.8 + rr() * 2.2, 0.65 + rr() * 0.65, 1.6 + rr() * 2.0);
      dr.position.set(x, y + 0.25, z);
      detailMid.add(dr);
      if (i % 2 === 0) {
        const sh = new THREE.Mesh(shardGeo, crystalMat);
        sh.position.set(x + 0.8, y + 1.0, z - 0.6);
        sh.rotation.set((rr() - 0.5) * 0.4, rr() * TAU, (rr() - 0.5) * 0.4);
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

    // Hàng rào tre đan dọc viền sân (Mid)
    const fGeo = new THREE.BoxGeometry(4.4, 1.25, 0.2);
    for (let i = 0; i < 16; i++) {
      if (i % 4 === 0) continue;
      const a = (i / 16) * TAU + 0.12;
      const fx = Math.cos(a) * (R + 2.3), fz = Math.sin(a) * (R + 2.3);
      const fy = Math.max(-0.3, getTerrainHeight(3, fx, fz));
      const fn = new THREE.Mesh(fGeo, bambooFenceMat);
      fn.position.set(fx, fy + 0.6, fz);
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
    /* --- 5. KẾT GIỚI HƯ KHÔNG: Ruy-băng Yukari, trụ cổ ngữ, cụm thạch anh tím & Bão sao băng --- */
    const ribbonMat = new THREE.MeshBasicMaterial({ color: 0xff2b5c, side: THREE.DoubleSide });
    const quartzMat = new THREE.MeshStandardMaterial({ color: 0xb066ff, emissive: 0x6b28d9, emissiveIntensity: 0.7, roughness: 0.2, metalness: 0.55, flatShading: true });
    const runeMat = basicGlow(0xffd26a, 0.55);

    // Ruy-băng đỏ đặc trưng của Yukari treo quanh các khe nứt không gian (Mid)
    const ribGeo = new THREE.PlaneGeometry(0.45, 2.2);
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * TAU, rad = R + 6.2;
      const rx = Math.cos(a) * rad, rz = Math.sin(a) * rad;
      const y = 4.6 + (i % 2) * 2.2;
      for (const side of [-1, 1]) {
        const rb = new THREE.Mesh(ribGeo, ribbonMat);
        rb.position.set(rx + Math.sin(a) * side * 1.6, y + 1.2, rz - Math.cos(a) * side * 1.6);
        rb.rotation.y = -a;
        rb.rotation.z = side * 0.42;
        detailMid.add(rb);
      }
    }

    // 22 Cụm thạch anh tím nhỏ nhô từ vách đá (Mid)
    const qGeo = new THREE.ConeGeometry(0.55, 2.4, 5);
    for (let i = 0; i < 22; i++) {
      const a = rr() * TAU, rad = R + 3.0 + rr() * 18;
      const x = Math.cos(a) * rad, z = Math.sin(a) * rad;
      const y = getTerrainHeight(4, x, z);
      const q = new THREE.Mesh(qGeo, quartzMat);
      q.position.set(x, y + 1.0, z);
      q.rotation.set((rr() - 0.5) * 0.5, rr() * TAU, (rr() - 0.5) * 0.5);
      detailMid.add(q);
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

  return { detailMid, detailHigh, zoneFx };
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

  // 3. Phân tầng chi tiết nhỏ (LOD) & Hiệu ứng môi trường khu vực
  for (const ex of themeExtras) {
    if (!ex) continue;
    ex.detailMid.visible = detLv >= 2;
    ex.detailHigh.visible = detLv >= 3;
    ex.zoneFx.visible = !!qCfg.zoneFx;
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

  solidFloor.scale.set(sc, sc, 1);
  wallMat.uniforms.uT.value = t;
  wallMat.uniforms.uC.value.setHex(bossOn ? th.bossWallCol : th.wallCol);
  wall.scale.set(sc, 1, sc);
  arenaRimGroup.scale.set(sc, 1, sc);

  dustMat.uniforms.uT.value = t;

  spellCircle.rotation.z += rdt * (bossOn ? 0.2 : 0.07) * (th.style % 2 === 0 ? 1 : -1);
  spellCircleMat.opacity = (bossOn ? 0.30 : 0.18) + 0.03 * Math.sin(t * 2.0);
  spellCircle.scale.set(sc, sc, 1);

  const anim = themeAnims[currentThemeIdx];
  if (!anim) return;

  if (anim.lanterns) {
    for (const l of anim.lanterns) {
      const yy = l.y + Math.sin(t * 1.6 + l.ph) * 0.22;
      l.m.position.y = yy;
      l.g.position.y = yy;
      l.g.scale.setScalar(3.6 + 0.6 * Math.sin(t * 3.0 + l.ph));
    }
    for (const tf of anim.talismans) {
      const aa = tf.a + t * tf.spd;
      tf.m.position.set(Math.cos(aa) * tf.r, tf.y + Math.sin(t * 1.4 + tf.ph) * 0.5, Math.sin(aa) * tf.r);
      tf.m.rotation.y = -aa;
      tf.m.rotation.z = Math.sin(t * 2.0 + tf.ph) * 0.25;
    }
  } else if (anim.candles) {
    if (anim.moonRing) anim.moonRing.rotation.z = t * 0.14;
    for (const ch of anim.clockHands) {
      ch.big.rotation.z = -t * 0.35;
      ch.small.rotation.z = -t * 0.05;
    }
    for (const c of anim.candles) c.g.scale.setScalar(3.4 + 0.8 * Math.sin(t * 6.0 + c.ph));
    for (const cr of anim.crystals) {
      cr.m.rotation.y += rdt * 0.55;
      cr.m.position.y = cr.y + Math.sin(t * 0.9 + cr.ph) * 0.55;
    }
  } else if (anim.phantoms) {
    for (const sp of anim.spires) sp.g.scale.setScalar(2.4 + 0.6 * Math.max(0, Math.sin(t * 2.2 + sp.ph)));
    for (const ph of anim.phantoms) {
      const aa = ph.a + t * ph.spd;
      ph.m.position.set(Math.cos(aa) * ph.r, ph.y + Math.sin(t * 1.8 + ph.ph) * 0.55, Math.sin(aa) * ph.r);
    }
  } else if (anim.stalks) {
    for (const st of anim.stalks) st.m.rotation.z = st.baseRotZ + Math.sin(t * 0.9 + st.ph) * 0.035;
    for (const ff of anim.fireflies) {
      ff.g.position.y = ff.y + Math.sin(t * 1.7 + ff.ph) * 0.45;
      ff.g.scale.setScalar(2.2 + 0.9 * Math.max(0, Math.sin(t * 2.8 + ff.ph)));
    }
  } else if (anim.gaps) {
    for (const gp of anim.gaps) gp.m.position.y = gp.y + Math.sin(t * 1.2 + gp.ph) * 0.45;
    for (const cp of anim.caps) cp.g.scale.setScalar(2.0 + 0.7 * Math.max(0, Math.sin(t * 2.2 + cp.ph)));
    for (const rg of anim.rings) rg.m.rotation.z += rdt * rg.spd;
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
      for (const bt of anim.bats) {
        const aa = bt.a + t * bt.spd;
        bt.m.position.set(Math.cos(aa) * bt.r, bt.y + Math.sin(t * 2.5 + bt.ph) * 0.9, Math.sin(aa) * bt.r);
        bt.m.rotation.y = -aa;
        const flap = Math.sin(t * 16 + bt.ph) * 0.75;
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
      for (const auMat of anim.auroras) auMat.uniforms.uT.value = t;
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
}

applyArenaTheme(selectedArenaMode === 'random' ? currentThemeIdx : selectedArenaMode, false);
