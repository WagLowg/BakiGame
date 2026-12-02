/* ==========================================================================
   ReChoice - js/entities/entity-art.js
   Hệ thống Vật liệu PBR & Khối Điêu Khắc Hữu Cơ 3D cho Quái & Boss
   Thay thế hình khối đơn giản bằng thân hữu cơ Lathe, cánh vẽ tay, giáp khắc
   chìm, vảy rồng, nham thạch nứt, đồng hồ thiên văn & vũ khí uốn cong thật!
   ========================================================================== */
'use strict';

const ENTITY_ART = (() => {
  function prng(seed) {
    let s = seed | 0;
    return () => {
      s = (s * 1664525 + 1013904223) | 0;
      return ((s >>> 0) % 10000) / 10000;
    };
  }

  function makeTex(w, h, drawFn, repX = 1, repY = 1) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const g = c.getContext('2d');
    drawFn(g, w, h);
    const tex = new THREE.CanvasTexture(c);
    if (repX !== 1 || repY !== 1) {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      if (tex.repeat && typeof tex.repeat.set === 'function') tex.repeat.set(repX, repY);
    }
    return tex;
  }

  /* ========================================================================
     1. TEXTURE PBR VẼ TAY CHO QUÁI & BOSS (COLOR + BUMP + ALPHA CUTOUT)
     ======================================================================== */

  // 1a. Giáp hợp kim phay xước có đường ghép tấm & đinh tán (Dreadnought / Archon / Valkyrie)
  const hullMetal = makeTex(256, 256, (g, s) => {
    const rr = prng(101);
    const lg = g.createLinearGradient(0, 0, s, s);
    lg.addColorStop(0, '#9a9fa8');
    lg.addColorStop(0.5, '#c2c8d4');
    lg.addColorStop(1, '#787e88');
    g.fillStyle = lg; g.fillRect(0, 0, s, s);
    // Vệt phay kim loại mảnh
    for (let i = 0; i < 160; i++) {
      g.fillStyle = rr() > 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)';
      g.fillRect(0, rr() * s, s, 1 + rr() * 2);
    }
    // Đường ghép tấm giáp & đinh tán
    g.strokeStyle = 'rgba(20,24,32,0.55)'; g.lineWidth = 3;
    g.strokeRect(10, 10, s - 20, s - 20);
    g.beginPath(); g.moveTo(0, s * 0.5); g.lineTo(s, s * 0.5); g.moveTo(s * 0.5, 0); g.lineTo(s * 0.5, s); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.28)'; g.lineWidth = 1.5;
    g.strokeRect(13, 13, s - 26, s - 26);
    g.fillStyle = 'rgba(255,255,255,0.45)';
    for (const px of [24, s - 24]) {
      for (const py of [24, s * 0.5 - 14, s * 0.5 + 14, s - 24]) {
        g.beginPath(); g.arc(px, py, 3.2, 0, TAU); g.fill();
      }
    }
  }, 2, 2);

  const hullBump = makeTex(256, 256, (g, s) => {
    g.fillStyle = '#808080'; g.fillRect(0, 0, s, s);
    g.strokeStyle = '#202020'; g.lineWidth = 4;
    g.strokeRect(10, 10, s - 20, s - 20);
    g.beginPath(); g.moveTo(0, s * 0.5); g.lineTo(s, s * 0.5); g.moveTo(s * 0.5, 0); g.lineTo(s * 0.5, s); g.stroke();
    g.fillStyle = '#dcdcdc';
    for (const px of [24, s - 24]) {
      for (const py of [24, s * 0.5 - 14, s * 0.5 + 14, s - 24]) {
        g.beginPath(); g.arc(px, py, 4, 0, TAU); g.fill();
      }
    }
  }, 2, 2);

  // 1b. Hoa văn chạm khắc vàng cổ điển (Imperial Gold Filigree: Queen / Maestro / Clock / Thief / Omega)
  const goldFiligree = makeTex(256, 256, (g, s) => {
    const lg = g.createLinearGradient(0, 0, s, s);
    lg.addColorStop(0, '#ffe49e'); lg.addColorStop(0.5, '#d99e3a'); lg.addColorStop(1, '#8c5a14');
    g.fillStyle = lg; g.fillRect(0, 0, s, s);
    g.strokeStyle = 'rgba(80,40,5,0.42)'; g.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      for (let j = 0; j < 4; j++) {
        const cx = (i + 0.5) * 64, cy = (j + 0.5) * 64;
        g.beginPath(); g.arc(cx, cy, 22, 0, TAU); g.stroke();
        g.beginPath(); g.arc(cx, cy, 10, 0, TAU); g.stroke();
      }
    }
    g.strokeStyle = 'rgba(255,248,215,0.45)'; g.lineWidth = 1.6;
    g.strokeRect(8, 8, s - 16, s - 16);
  }, 2, 2);

  // 1c. Da đá núi lửa nứt mạch dung nham nóng chảy (Molten Titan Golem)
  const moltenMagma = makeTex(256, 256, (g, s) => {
    const rr = prng(202);
    g.fillStyle = '#2d1c18'; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 140; i++) {
      const v = 28 + Math.floor(rr() * 38);
      g.fillStyle = `rgb(${v + 14},${v},${v - 4})`;
      g.beginPath(); g.arc(rr() * s, rr() * s, 5 + rr() * 18, 0, TAU); g.fill();
    }
    // Khe nứt dung nham phát sáng rực
    for (let i = 0; i < 16; i++) {
      let x = rr() * s, y = rr() * s;
      g.strokeStyle = 'rgba(255,95,20,0.85)'; g.lineWidth = 5;
      g.beginPath(); g.moveTo(x, y);
      for (let k = 0; k < 5; k++) { x += (rr() - 0.5) * 58; y += (rr() - 0.5) * 58; g.lineTo(x, y); }
      g.stroke();
      g.strokeStyle = 'rgba(255,220,115,0.9)'; g.lineWidth = 1.8;
      g.stroke();
    }
  }, 2, 2);

  const moltenBump = makeTex(256, 256, (g, s) => {
    const rr = prng(202);
    g.fillStyle = '#909090'; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 140; i++) {
      const v = 90 + Math.floor(rr() * 120);
      g.fillStyle = `rgb(${v},${v},${v})`;
      g.beginPath(); g.arc(rr() * s, rr() * s, 5 + rr() * 18, 0, TAU); g.fill();
    }
    for (let i = 0; i < 16; i++) {
      let x = rr() * s, y = rr() * s;
      g.strokeStyle = '#101010'; g.lineWidth = 6;
      g.beginPath(); g.moveTo(x, y);
      for (let k = 0; k < 5; k++) { x += (rr() - 0.5) * 58; y += (rr() - 0.5) * 58; g.lineTo(x, y); }
      g.stroke();
    }
  }, 2, 2);

  // 1d. Vảy Rồng xếp lớp óng ánh + Bump Map nổi khối (Plasma Dragon)
  const dragonScales = makeTex(256, 256, (g, s) => {
    g.fillStyle = '#1b0729'; g.fillRect(0, 0, s, s);
    const rows = 10, cols = 8, cw = s / cols, ch = s / rows;
    for (let r = -1; r <= rows; r++) {
      for (let c = -1; c <= cols; c++) {
        const x = c * cw + (r % 2 ? cw * 0.5 : 0), y = r * ch;
        const rg = g.createRadialGradient(x, y + ch * 0.25, 2, x, y + ch * 0.5, cw * 0.65);
        rg.addColorStop(0, '#c86bff');
        rg.addColorStop(0.55, '#6824a8');
        rg.addColorStop(1, '#1a0628');
        g.fillStyle = rg;
        g.beginPath(); g.arc(x, y + ch * 0.4, cw * 0.56, 0, Math.PI); g.closePath(); g.fill();
        g.strokeStyle = 'rgba(255,175,245,0.42)'; g.lineWidth = 1.4; g.stroke();
      }
    }
  }, 2, 2);

  const scaleBump = makeTex(256, 256, (g, s) => {
    g.fillStyle = '#202020'; g.fillRect(0, 0, s, s);
    const rows = 10, cols = 8, cw = s / cols, ch = s / rows;
    for (let r = -1; r <= rows; r++) {
      for (let c = -1; c <= cols; c++) {
        const x = c * cw + (r % 2 ? cw * 0.5 : 0), y = r * ch;
        const rg = g.createRadialGradient(x, y + ch * 0.2, 2, x, y + ch * 0.5, cw * 0.62);
        rg.addColorStop(0, '#f0f0f0'); rg.addColorStop(1, '#252525');
        g.fillStyle = rg;
        g.beginPath(); g.arc(x, y + ch * 0.4, cw * 0.56, 0, Math.PI); g.closePath(); g.fill();
      }
    }
  }, 2, 2);

  // 1e. Vỏ kitin sọc vàng-đen óng ánh & họa tiết lục giác tổ ong (Queen Bee & Bees)
  const chitinGold = makeTex(256, 256, (g, s) => {
    g.fillStyle = '#241405'; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 6; i++) {
      const y = i * (s / 6);
      const lg = g.createLinearGradient(0, y, 0, y + s / 6);
      if (i % 2 === 0) {
        lg.addColorStop(0, '#ffd452'); lg.addColorStop(0.5, '#e8961a'); lg.addColorStop(1, '#7a4208');
      } else {
        lg.addColorStop(0, '#3a220c'); lg.addColorStop(0.5, '#170d04'); lg.addColorStop(1, '#2c1908');
      }
      g.fillStyle = lg; g.fillRect(0, y, s, s / 6);
    }
    // Lưới lục giác mờ tinh tế trên vỏ kitin
    g.strokeStyle = 'rgba(255,230,145,0.22)'; g.lineWidth = 1.5;
    for (let x = 0; x < s; x += 32) {
      for (let y = 0; y < s; y += 32) {
        g.strokeRect(x + 4, y + 4, 24, 24);
      }
    }
  }, 1, 1);

  // 1f. Vải áo choàng u linh rách tưa & cổ ngữ phát sáng (Abyssal Reaper Wraith)
  const ghostCloth = makeTex(256, 256, (g, s) => {
    const rr = prng(404);
    const lg = g.createLinearGradient(0, 0, 0, s);
    lg.addColorStop(0, 'rgba(38,14,72,0.96)');
    lg.addColorStop(0.65, 'rgba(68,26,128,0.88)');
    lg.addColorStop(0.88, 'rgba(130,68,220,0.45)');
    lg.addColorStop(1, 'rgba(130,68,220,0)');
    g.fillStyle = lg; g.fillRect(0, 0, s, s);
    // Nếp vải dọc
    for (let x = 0; x < s; x += 14) {
      g.fillStyle = x % 28 === 0 ? 'rgba(15,4,32,0.38)' : 'rgba(195,140,255,0.16)';
      g.fillRect(x, 0, 7, s * 0.9);
    }
    // Cổ ngữ hồng-tím chạy dọc gấu áo
    g.strokeStyle = 'rgba(255,110,220,0.72)'; g.lineWidth = 2.4;
    for (let x = 16; x < s; x += 32) {
      g.beginPath(); g.arc(x, s * 0.64, 9, 0, TAU); g.stroke();
      g.beginPath(); g.moveTo(x, s * 0.55); g.lineTo(x, s * 0.74); g.stroke();
    }
    // Gấu áo rách tưa tự nhiên
    g.globalCompositeOperation = 'destination-out';
    for (let x = 0; x < s; x += 10) {
      const cutH = 26 + rr() * 42;
      g.beginPath(); g.moveTo(x, s); g.lineTo(x + 5, s - cutH); g.lineTo(x + 10, s); g.closePath(); g.fill();
    }
    g.globalCompositeOperation = 'source-over';
  }, 2, 1);

  // 1g. Mặt đồng hồ thiên văn Astrolabe cổ điển (Chronos Clock Boss)
  const clockworkDial = makeTex(512, 512, (g, s) => {
    const cx = s / 2, cy = s / 2;
    const rg = g.createRadialGradient(cx, cy, 18, cx, cy, s * 0.5);
    rg.addColorStop(0, '#18325c'); rg.addColorStop(0.58, '#0b1830'); rg.addColorStop(0.86, '#1a2c48'); rg.addColorStop(1, '#5c3c12');
    g.fillStyle = rg; g.beginPath(); g.arc(cx, cy, s * 0.49, 0, TAU); g.fill();
    // Vòng chiêm tinh & lưới sao
    g.strokeStyle = 'rgba(235,180,75,0.75)'; g.lineWidth = 4;
    for (const r of [0.46, 0.38, 0.28, 0.16]) {
      g.beginPath(); g.arc(cx, cy, s * r, 0, TAU); g.stroke();
    }
    // 12 cung giờ La Mã + vạch chia phút
    g.strokeStyle = 'rgba(130,220,255,0.65)';
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * TAU;
      const major = i % 5 === 0;
      g.lineWidth = major ? 4 : 1.5;
      g.beginPath();
      g.moveTo(cx + Math.cos(a) * s * (major ? 0.38 : 0.43), cy + Math.sin(a) * s * (major ? 0.38 : 0.43));
      g.lineTo(cx + Math.cos(a) * s * 0.46, cy + Math.sin(a) * s * 0.46);
      g.stroke();
    }
    // Ngôi sao 12 cánh giữa mặt đồng hồ
    g.strokeStyle = 'rgba(255,210,115,0.45)'; g.lineWidth = 2;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU;
      g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a) * s * 0.38, cy + Math.sin(a) * s * 0.38); g.stroke();
    }
  }, 1, 1);

  // 1h. Đá cổ chạm khắc cổ ngữ (Biome Tank Golems / Guardian Statues)
  const golemStone = makeTex(256, 256, (g, s) => {
    const rr = prng(505);
    g.fillStyle = '#6c7078'; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 180; i++) {
      const v = 78 + Math.floor(rr() * 64);
      g.fillStyle = `rgb(${v},${v},${v + 6})`;
      g.beginPath(); g.arc(rr() * s, rr() * s, 4 + rr() * 16, 0, TAU); g.fill();
    }
    // Vết nứt đá & đường chạm khắc cổ
    g.strokeStyle = 'rgba(25,28,34,0.55)'; g.lineWidth = 2.5;
    g.strokeRect(14, 14, s - 28, s - 28);
    for (let i = 0; i < 12; i++) {
      let x = rr() * s, y = rr() * s;
      g.beginPath(); g.moveTo(x, y);
      for (let k = 0; k < 4; k++) { x += (rr() - 0.5) * 44; y += (rr() - 0.5) * 44; g.lineTo(x, y); }
      g.stroke();
    }
  }, 2, 2);

  // 1i. Cánh Dơi vẽ tay có xương cánh & màng gân đỏ thẫm (Alpha-cutout)
  const batWingTex = makeTex(256, 192, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const lg = g.createLinearGradient(0, 0, w, h);
    lg.addColorStop(0, '#59081c'); lg.addColorStop(0.55, '#9e1232'); lg.addColorStop(1, '#3b0512');
    g.fillStyle = lg;
    g.beginPath();
    g.moveTo(8, h * 0.45);
    g.quadraticCurveTo(w * 0.35, h * 0.05, w * 0.96, h * 0.14);
    g.quadraticCurveTo(w * 0.78, h * 0.52, w * 0.86, h * 0.84);
    g.quadraticCurveTo(w * 0.65, h * 0.62, w * 0.54, h * 0.90);
    g.quadraticCurveTo(w * 0.36, h * 0.66, w * 0.24, h * 0.86);
    g.quadraticCurveTo(w * 0.14, h * 0.65, 8, h * 0.68);
    g.closePath();
    g.fill();
    // Xương cánh dơi & gân màng
    g.strokeStyle = '#1e040a'; g.lineWidth = 5;
    g.beginPath();
    g.moveTo(8, h * 0.45); g.quadraticCurveTo(w * 0.35, h * 0.05, w * 0.96, h * 0.14);
    g.moveTo(w * 0.38, h * 0.19); g.lineTo(w * 0.84, h * 0.80);
    g.moveTo(w * 0.36, h * 0.21); g.lineTo(w * 0.54, h * 0.86);
    g.moveTo(w * 0.32, h * 0.23); g.lineTo(w * 0.24, h * 0.82);
    g.stroke();
    g.strokeStyle = 'rgba(255,90,120,0.35)'; g.lineWidth = 2;
    g.stroke();
  }, 1, 1);

  // 1j. Cánh Lông Vũ vẽ tay từng chiếc lông xếp tầng (Tengu / Seraphim Omega / Valkyrie)
  const featherWingTex = makeTex(256, 192, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    // 2 lớp lông vũ cong tự nhiên từ gốc cánh tỏa ra
    for (let layer = 0; layer < 2; layer++) {
      const count = layer === 0 ? 11 : 8;
      for (let i = 0; i < count; i++) {
        const t = i / (count - 1);
        const fx = 14 + t * (w * 0.72);
        const fy = h * (0.24 + layer * 0.16) + Math.sin(t * Math.PI) * 10;
        const len = (layer === 0 ? 102 : 66) * (0.68 + 0.38 * Math.sin(t * Math.PI * 0.85 + 0.3));
        const wid = layer === 0 ? 15 : 13;
        g.save();
        g.translate(fx, fy);
        g.rotate(-0.35 + t * 0.55);
        const lg = g.createLinearGradient(0, 0, 0, len);
        lg.addColorStop(0, layer === 0 ? '#f5f0f8' : '#ffdca8');
        lg.addColorStop(0.65, layer === 0 ? '#d8d0e4' : '#e8b068');
        lg.addColorStop(1, 'rgba(255,255,255,0.92)');
        g.fillStyle = lg;
        g.beginPath(); g.ellipse(0, len * 0.5, wid * 0.5, len * 0.5, 0, 0, TAU); g.fill();
        g.strokeStyle = 'rgba(60,40,70,0.32)'; g.lineWidth = 1.4;
        g.beginPath(); g.moveTo(0, 2); g.lineTo(0, len * 0.92); g.stroke();
        g.restore();
      }
    }
  }, 1, 1);

  // 1k. Cánh Tiên Băng & Ong óng ánh có gân trong suốt (Ice Fairy / Queen Bee)
  const iceWingTex = makeTex(256, 192, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const rg = g.createRadialGradient(w * 0.25, h * 0.45, 10, w * 0.55, h * 0.45, w * 0.6);
    rg.addColorStop(0, 'rgba(255,255,255,0.95)');
    rg.addColorStop(0.45, 'rgba(175,238,255,0.78)');
    rg.addColorStop(1, 'rgba(110,205,255,0.32)');
    g.fillStyle = rg;
    // Cánh trên lớn
    g.beginPath();
    g.moveTo(12, h * 0.5);
    g.bezierCurveTo(w * 0.25, h * 0.02, w * 0.92, h * 0.04, w * 0.94, h * 0.36);
    g.bezierCurveTo(w * 0.92, h * 0.58, w * 0.48, h * 0.62, 12, h * 0.52);
    g.closePath(); g.fill();
    // Cánh dưới nhỏ
    g.beginPath();
    g.moveTo(12, h * 0.52);
    g.bezierCurveTo(w * 0.42, h * 0.56, w * 0.78, h * 0.72, w * 0.66, h * 0.92);
    g.bezierCurveTo(w * 0.45, h * 0.98, w * 0.16, h * 0.78, 12, h * 0.55);
    g.closePath(); g.fill();
    // Gân cánh pha lê tinh tế
    g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 2.4;
    for (const [tx, ty] of [[0.86, 0.24], [0.82, 0.42], [0.62, 0.52], [0.58, 0.82], [0.38, 0.84]]) {
      g.beginPath(); g.moveTo(14, h * 0.51); g.quadraticCurveTo(w * tx * 0.55, h * ty * 0.75, w * tx, h * ty); g.stroke();
    }
  }, 1, 1);

  // 1l. Đèn lồng Yêu Quái Chochin có nan tre + con mắt & ấn chú (Hakurei Shooter)
  const demonLanternTex = makeTex(256, 256, (g, s) => {
    const lg = g.createLinearGradient(0, 0, 0, s);
    lg.addColorStop(0, '#ff8e42'); lg.addColorStop(0.5, '#ffd478'); lg.addColorStop(1, '#d93829');
    g.fillStyle = lg; g.fillRect(0, 0, s, s);
    g.strokeStyle = 'rgba(55,14,10,0.52)'; g.lineWidth = 3;
    for (let y = 18; y < s; y += 24) {
      g.beginPath(); g.moveTo(0, y); g.lineTo(s, y); g.stroke();
    }
    // Con mắt yêu quái Chochin-obake ở mặt trước
    const cx = s * 0.5, cy = s * 0.44;
    g.fillStyle = '#fff9eb';
    g.beginPath(); g.ellipse(cx, cy, 38, 22, 0, 0, TAU); g.fill();
    g.strokeStyle = '#380a10'; g.lineWidth = 4; g.stroke();
    g.fillStyle = '#c8162e';
    g.beginPath(); g.arc(cx, cy, 14, 0, TAU); g.fill();
    g.fillStyle = '#140308';
    g.beginPath(); g.arc(cx, cy, 6, 0, TAU); g.fill();
    g.fillStyle = '#ffffff';
    g.beginPath(); g.arc(cx - 5, cy - 5, 3.5, 0, TAU); g.fill();
  }, 1, 1);

  // 1m. Ngọc Âm Dương vẽ tay (Hakurei Splitter)
  const yinyangTex = makeTex(256, 256, (g, s) => {
    const cx = s / 2, cy = s / 2, r = s * 0.48;
    g.fillStyle = '#fff4e6'; g.fillRect(0, 0, s, s);
    g.fillStyle = '#d6203a';
    g.beginPath(); g.arc(cx, cy, r, -Math.PI / 2, Math.PI / 2); g.fill();
    g.beginPath(); g.arc(cx, cy - r / 2, r / 2, 0, TAU); g.fill();
    g.fillStyle = '#fff4e6';
    g.beginPath(); g.arc(cx, cy + r / 2, r / 2, 0, TAU); g.fill();
    g.beginPath(); g.arc(cx, cy - r / 2, r * 0.16, 0, TAU); g.fill();
    g.fillStyle = '#d6203a';
    g.beginPath(); g.arc(cx, cy + r / 2, r * 0.16, 0, TAU); g.fill();
  }, 1, 1);

  // 1n. Mắt Hư Không hữu cơ (Boundary Chaser & Void Eyes)
  const voidEyeTex = makeTex(256, 256, (g, s) => {
    const cx = s / 2, cy = s / 2;
    const rg = g.createRadialGradient(cx, cy, 8, cx, cy, s * 0.5);
    rg.addColorStop(0, '#fff2b0'); rg.addColorStop(0.28, '#ffae34'); rg.addColorStop(0.55, '#b81a68'); rg.addColorStop(0.82, '#2c0848'); rg.addColorStop(1, '#10031c');
    g.fillStyle = rg; g.fillRect(0, 0, s, s);
    // Tia mống mắt
    g.strokeStyle = 'rgba(255,220,130,0.45)'; g.lineWidth = 2;
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * TAU;
      g.beginPath(); g.moveTo(cx + Math.cos(a) * 24, cy + Math.sin(a) * 24);
      g.lineTo(cx + Math.cos(a) * 78, cy + Math.sin(a) * 78); g.stroke();
    }
    // Con ngươi dọc sắc lẹm
    g.fillStyle = '#090112';
    g.beginPath(); g.ellipse(cx, cy, 14, 52, 0, 0, TAU); g.fill();
    g.fillStyle = '#ffffff';
    g.beginPath(); g.arc(cx - 16, cy - 18, 9, 0, TAU); g.fill();
  }, 1, 1);

  // 1o. Lông thú mềm mịn (Thỏ Ngọc & Hồ Ly Rừng Trúc)
  const furSoftTex = makeTex(256, 256, (g, s) => {
    const rr = prng(606);
    const lg = g.createLinearGradient(0, 0, 0, s);
    lg.addColorStop(0, '#ffffff'); lg.addColorStop(0.7, '#d8e8e0'); lg.addColorStop(1, '#9ab8aa');
    g.fillStyle = lg; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 260; i++) {
      g.strokeStyle = rr() > 0.5 ? 'rgba(255,255,255,0.35)' : 'rgba(60,95,80,0.14)';
      g.lineWidth = 1.4;
      const x = rr() * s, y = rr() * s;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + (rr() - 0.5) * 6, y + 10 + rr() * 12); g.stroke();
    }
  }, 1, 1);

  // 1p. Kết giới Bùa Chú / Khiên Thần Lực vẽ tay cho Vệ Binh Khiên (Shielder)
  const ofudaShieldTex = makeTex(256, 256, (g, s) => {
    const cx = s / 2, cy = s / 2;
    const rg = g.createRadialGradient(cx, cy, 12, cx, cy, s * 0.5);
    rg.addColorStop(0, 'rgba(255,250,230,0.95)');
    rg.addColorStop(0.55, 'rgba(140,210,255,0.78)');
    rg.addColorStop(1, 'rgba(40,95,210,0.42)');
    g.fillStyle = rg; g.fillRect(0, 0, s, s);
    // Vòng kết giới bát giác + hoa văn bùa cổ vẽ tay
    g.strokeStyle = 'rgba(255,245,190,0.95)';
    g.lineWidth = 5;
    g.beginPath(); g.arc(cx, cy, s * 0.43, 0, TAU); g.stroke();
    g.lineWidth = 2.5;
    g.beginPath(); g.arc(cx, cy, s * 0.34, 0, TAU); g.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * TAU;
      g.beginPath();
      g.moveTo(cx + Math.cos(a) * s * 0.22, cy + Math.sin(a) * s * 0.22);
      g.lineTo(cx + Math.cos(a) * s * 0.43, cy + Math.sin(a) * s * 0.43);
      g.stroke();
    }
    // Ấn ký trung tâm
    g.fillStyle = 'rgba(255,255,255,0.9)';
    g.beginPath();
    g.moveTo(cx, cy - 34); g.quadraticCurveTo(cx + 28, cy, cx, cy + 34);
    g.quadraticCurveTo(cx - 28, cy, cx, cy - 34); g.fill();
    g.strokeStyle = 'rgba(255,220,120,0.9)'; g.lineWidth = 3; g.stroke();
  }, 1, 1);

  // 1q. Cánh Sen Hồi Sinh vẽ tay cho Tu Sĩ Hồi Phục (Healer)
  const medicLotusTex = makeTex(256, 256, (g, s) => {
    const cx = s / 2, cy = s / 2;
    const rg = g.createRadialGradient(cx, cy, 8, cx, cy, s * 0.48);
    rg.addColorStop(0, '#f2fff8');
    rg.addColorStop(0.45, '#68ffb0');
    rg.addColorStop(1, '#128552');
    g.fillStyle = rg; g.fillRect(0, 0, s, s);
    // 8 cánh sen phát sáng dịu
    for (let i = 0; i < 8; i++) {
      g.save();
      g.translate(cx, cy);
      g.rotate((i / 8) * TAU);
      g.fillStyle = i % 2 === 0 ? 'rgba(240,255,248,0.82)' : 'rgba(130,255,195,0.68)';
      g.beginPath();
      g.moveTo(0, -14);
      g.quadraticCurveTo(22, -58, 0, -104);
      g.quadraticCurveTo(-22, -58, 0, -14);
      g.fill();
      g.strokeStyle = 'rgba(255,245,180,0.85)'; g.lineWidth = 2; g.stroke();
      g.restore();
    }
    // Ấn chữ thập hồi phục mảnh ở tâm
    g.fillStyle = '#ffffff';
    g.fillRect(cx - 24, cy - 6, 48, 12);
    g.fillRect(cx - 6, cy - 24, 12, 48);
  }, 1, 1);

  /* ========================================================================
     2. KHỐI ĐIÊU KHẮC HỮU CƠ 3D MƯỢT MÀ (LATHE / TUBE / EXTRUDE / DISPLACED)
     ======================================================================== */
  const geo = {};

  function makeLathe(pts, segs = 20) {
    if (typeof THREE.LatheGeometry !== 'function') return new THREE.SphereGeometry(0.6, 16, 12);
    return new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), segs);
  }

  function makeSculptedRock(radius, segW, segH, amp, seed) {
    const g = new THREE.SphereGeometry(radius, segW, segH);
    const pos = g.attributes && g.attributes.position;
    if (pos && pos.array) {
      const a = pos.array;
      for (let i = 0; i < a.length; i += 3) {
        const x = a[i], y = a[i + 1], z = a[i + 2];
        const n = Math.sin(x * 2.4 + seed) * Math.cos(y * 2.7 - seed) * Math.sin(z * 2.5 + seed * 0.7)
          + 0.45 * Math.sin(x * 5.2 - z * 4.8 + seed);
        const k = 1 + n * amp;
        a[i] *= k; a[i + 1] *= k; a[i + 2] *= k;
      }
      pos.needsUpdate = true;
      if (typeof g.computeVertexNormals === 'function') g.computeVertexNormals();
    }
    return g;
  }

  // Thân đèn lồng Chochin có gân phồng mượt
  geo.lanternBody = makeLathe([
    [0.01, -0.58], [0.28, -0.56], [0.46, -0.40], [0.56, -0.18],
    [0.60, 0.0], [0.56, 0.18], [0.46, 0.40], [0.28, 0.56], [0.01, 0.58]
  ], 22);

  // Thân sinh vật khí động học thuôn mượt (Chim / Dơi / Thỏ / Tiên / Ong)
  geo.organicBody = makeLathe([
    [0.01, -0.68], [0.16, -0.58], [0.34, -0.35], [0.44, -0.05],
    [0.42, 0.22], [0.32, 0.44], [0.16, 0.58], [0.01, 0.66]
  ], 20);
  if (typeof geo.organicBody.rotateX === 'function') geo.organicBody.rotateX(Math.PI / 2);

  // Thân giáp tròn hữu cơ cho Vệ Thần / Valkyrie / Chiến Hạm
  geo.sculptedTorso = makeLathe([
    [0.01, -0.95], [0.48, -0.85], [0.55, -0.35], [0.82, 0.25],
    [0.95, 0.65], [0.62, 0.92], [0.01, 1.02]
  ], 24);

  // Giáp ngực / Khiên cong hình cánh hoa cho Nữ Vương Ong
  geo.chitinPetal = makeLathe([
    [0.01, -0.88], [0.32, -0.78], [0.58, -0.35], [0.68, 0.15],
    [0.52, 0.68], [0.22, 0.92], [0.01, 0.98]
  ], 18);

  // Mũi chiến hạm / Lưỡi kiếm thuôn cong mượt
  geo.sleekHull = makeLathe([
    [0.01, -1.7], [0.52, -1.45], [0.92, -0.7], [1.05, 0.1],
    [0.82, 0.95], [0.42, 1.55], [0.01, 2.05]
  ], 22);
  if (typeof geo.sleekHull.rotateX === 'function') geo.sleekHull.rotateX(Math.PI / 2);

  // Áo choàng Tử Thần có nếp gấp tự nhiên (Wraith Cloak)
  geo.wraithCloak = makeLathe([
    [1.15, -1.35], [0.98, -0.85], [0.76, -0.25], [0.58, 0.35], [0.42, 0.72]
  ], 24);

  // Khối đá núi lửa điêu khắc hữu cơ (thay thế hoàn toàn Dodecahedron 12 mặt!)
  geo.moltenRock = makeSculptedRock(1.22, 20, 16, 0.24, 1.7);
  geo.moltenFist = makeSculptedRock(0.75, 16, 12, 0.22, 4.3);
  geo.moltenChunk = makeSculptedRock(0.32, 12, 10, 0.26, 7.1);

  // Đầu Rồng & Đốt thân Rồng thuôn mượt
  geo.dragonHead = makeLathe([
    [0.01, -1.2], [0.78, -0.95], [0.96, -0.35], [0.84, 0.35],
    [0.62, 0.95], [0.36, 1.48], [0.12, 1.72], [0.01, 1.78]
  ], 20);
  if (typeof geo.dragonHead.rotateX === 'function') geo.dragonHead.rotateX(Math.PI / 2);

  geo.dragonSeg = makeLathe([
    [0.01, -0.95], [0.62, -0.78], [0.84, -0.25], [0.88, 0.18],
    [0.74, 0.65], [0.42, 0.9], [0.01, 0.98]
  ], 20);
  if (typeof geo.dragonSeg.rotateX === 'function') geo.dragonSeg.rotateX(Math.PI / 2);

  // Sừng cong hữu cơ bằng TubeGeometry
  if (typeof THREE.CatmullRomCurve3 === 'function' && typeof THREE.TubeGeometry === 'function') {
    const hornCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.18, 0.42, -0.22),
      new THREE.Vector3(0.45, 0.85, -0.62),
      new THREE.Vector3(0.32, 1.25, -1.05)
    ]);
    geo.curvedHorn = new THREE.TubeGeometry(hornCurve, 18, 0.11, 10, false);

    const whiskerCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.55, 0.12, 0.22),
      new THREE.Vector3(1.15, -0.15, -0.18),
      new THREE.Vector3(1.75, 0.22, -0.58)
    ]);
    geo.whisker = new THREE.TubeGeometry(whiskerCurve, 18, 0.055, 8, false);

    const clawCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0, 0.22, 0.65),
      new THREE.Vector3(0, -0.05, 1.35),
      new THREE.Vector3(0, -0.48, 1.85)
    ]);
    geo.curvedClaw = new THREE.TubeGeometry(clawCurve, 16, 0.15, 10, false);
  } else {
    geo.curvedHorn = new THREE.ConeGeometry(0.14, 1.2, 10);
    geo.whisker = new THREE.CylinderGeometry(0.04, 0.06, 1.5, 8);
    geo.curvedClaw = new THREE.ConeGeometry(0.18, 1.6, 10);
  }

  // Lưỡi hái cong & Phi đao sắc nét bằng ExtrudeGeometry
  if (typeof THREE.Shape === 'function' && typeof THREE.ExtrudeGeometry === 'function') {
    const scShape = new THREE.Shape();
    scShape.moveTo(0, 0);
    scShape.quadraticCurveTo(-1.15, 0.55, -2.25, -0.35);
    scShape.quadraticCurveTo(-1.45, -0.05, -0.15, -0.36);
    scShape.closePath();
    geo.scytheBlade = new THREE.ExtrudeGeometry(scShape, { depth: 0.08, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 2 });

    const knifeShape = new THREE.Shape();
    knifeShape.moveTo(0, 0.65);
    knifeShape.quadraticCurveTo(0.16, 0.12, 0.11, -0.38);
    knifeShape.lineTo(0, -0.52);
    knifeShape.lineTo(-0.11, -0.38);
    knifeShape.quadraticCurveTo(-0.16, 0.12, 0, 0.65);
    geo.silverKnife = new THREE.ExtrudeGeometry(knifeShape, { depth: 0.04, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 1 });

    // Bánh răng đồng hồ có răng cưa thật!
    const gearShape = new THREE.Shape();
    const teeth = 12, rOut = 1.0, rIn = 0.82;
    for (let i = 0; i < teeth; i++) {
      const a0 = (i / teeth) * TAU;
      const a1 = ((i + 0.35) / teeth) * TAU;
      const a2 = ((i + 0.5) / teeth) * TAU;
      const a3 = ((i + 0.85) / teeth) * TAU;
      if (i === 0) gearShape.moveTo(Math.cos(a0) * rIn, Math.sin(a0) * rIn);
      else gearShape.lineTo(Math.cos(a0) * rIn, Math.sin(a0) * rIn);
      gearShape.lineTo(Math.cos(a1) * rOut, Math.sin(a1) * rOut);
      gearShape.lineTo(Math.cos(a2) * rOut, Math.sin(a2) * rOut);
      gearShape.lineTo(Math.cos(a3) * rIn, Math.sin(a3) * rIn);
    }
    gearShape.closePath();
    geo.clockGear = new THREE.ExtrudeGeometry(gearShape, { depth: 0.14, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.02, bevelSegments: 1 });
    if (typeof geo.clockGear.rotateX === 'function') geo.clockGear.rotateX(-Math.PI / 2);
  } else {
    geo.scytheBlade = new THREE.BoxGeometry(2.0, 0.35, 0.08);
    geo.silverKnife = new THREE.ConeGeometry(0.14, 1.0, 6);
    geo.clockGear = new THREE.CylinderGeometry(1.0, 1.0, 0.16, 16);
  }

  // Thẻ cánh 3D để dán texture cánh vẽ tay (gốc cánh tại x = 0 để vỗ cánh thật tự nhiên!)
  geo.wingCardR = new THREE.PlaneGeometry(1.35, 1.0);
  if (typeof geo.wingCardR.translate === 'function') geo.wingCardR.translate(0.675, 0, 0);
  geo.wingCardL = new THREE.PlaneGeometry(1.35, 1.0);
  if (typeof geo.wingCardL.scale === 'function') geo.wingCardL.scale(-1, 1, 1);
  if (typeof geo.wingCardL.translate === 'function') geo.wingCardL.translate(-0.675, 0, 0);

  // Tai thỏ hữu cơ mượt
  geo.rabbitEar = makeLathe([
    [0.01, 0], [0.11, 0.12], [0.13, 0.42], [0.10, 0.72], [0.04, 0.88], [0.01, 0.94]
  ], 12);

  // Đuôi hồ ly lửa uốn lượn
  geo.foxTail = makeLathe([
    [0.01, 0], [0.14, 0.16], [0.24, 0.45], [0.18, 0.76], [0.08, 0.98], [0.01, 1.12]
  ], 14);
  if (typeof geo.foxTail.rotateX === 'function') geo.foxTail.rotateX(-Math.PI / 2);

  // Giáp vai uốn cong mượt (Shoulder Pauldron)
  geo.pauldron = new THREE.SphereGeometry(0.62, 16, 12, 0, TAU, 0, Math.PI * 0.62);

  // Khiên cong năng lượng hữu cơ cho Vệ Binh Khiên (Shielder — vòm cong ôm phía trước, không phải hộp!)
  geo.curvedShield = new THREE.SphereGeometry(1.08, 20, 14, -Math.PI * 0.36, Math.PI * 0.72, Math.PI * 0.24, Math.PI * 0.52);

  // Cánh hoa sen / lá bùa điêu khắc uốn cong (Healer / Bomber / Lancer)
  if (typeof THREE.Shape === 'function' && typeof THREE.ExtrudeGeometry === 'function') {
    const petShape = new THREE.Shape();
    petShape.moveTo(0, 0);
    petShape.quadraticCurveTo(0.32, 0.35, 0.22, 0.85);
    petShape.quadraticCurveTo(0, 1.15, 0, 1.18);
    petShape.quadraticCurveTo(0, 1.15, -0.22, 0.85);
    petShape.quadraticCurveTo(-0.32, 0.35, 0, 0);
    geo.lotusPetal = new THREE.ExtrudeGeometry(petShape, { depth: 0.04, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 1 });
  } else {
    geo.lotusPetal = new THREE.ConeGeometry(0.24, 1.1, 8);
  }

  // Ngón tay thiết giáp thuôn mượt (Thief Gauntlet)
  geo.fingerSeg = makeLathe([
    [0.10, 0], [0.15, 0.12], [0.14, 0.44], [0.10, 0.56]
  ], 12);
  if (typeof geo.fingerSeg.rotateX === 'function') geo.fingerSeg.rotateX(Math.PI / 2);

  return {
    tex: {
      hullMetal,
      hullBump,
      goldFiligree,
      moltenMagma,
      moltenBump,
      dragonScales,
      scaleBump,
      chitinGold,
      ghostCloth,
      clockworkDial,
      golemStone,
      batWingTex,
      featherWingTex,
      iceWingTex,
      demonLanternTex,
      yinyangTex,
      voidEyeTex,
      furSoftTex,
      ofudaShieldTex,
      medicLotusTex
    },
    geo
  };
})();
