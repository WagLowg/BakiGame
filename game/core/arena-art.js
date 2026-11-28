/* ==========================================================================
   ReChoice - js/core/arena-art.js
   Bộ sinh tranh vẽ thủ công Procedural cho 5 Bối Cảnh Touhou 3D:
   - 5 Tranh Toàn Cảnh 360° (Panoramic Horizon Artworks)
   - 5 Vật liệu Địa hình (Cỏ núi, Đá Gothic, Đồi tuyết, Rừng rêu, Đá Basalt)
   - 15 Texture Kiến trúc & Thiên nhiên chi tiết (Mái ngói Kawara, Cửa Shoji,
     Tường gạch Gothic, Kính màu nhà thờ, Đồng hồ La Mã, Tán hoa Anh Đào,
     Vỏ cây, Thân & Lá Trúc, Bùa thư pháp Ofuda, Đèn lồng có nan, Mặt trăng có
     hố thiên thạch, Khe nứt Yukari có mắt & nơ đỏ)
   ========================================================================== */
'use strict';

const ARENA_ART = (() => {
  function prng(seed) {
    let s = seed | 0;
    return () => {
      s = (s * 1664525 + 1013904223) | 0;
      return ((s >>> 0) % 10000) / 10000;
    };
  }

  function makeCanvasTex(w, h, drawFn, repeatX = 1, repeatY = 1) {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const g = c.getContext('2d');
    drawFn(g, w, h);
    const tex = new THREE.CanvasTexture(c);
    if (repeatX !== 1 || repeatY !== 1) {
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      if (tex.repeat && typeof tex.repeat.set === 'function') tex.repeat.set(repeatX, repeatY);
    }
    return tex;
  }

  function wrap9(s, fn) {
    for (let ox = -s; ox <= s; ox += s) {
      for (let oy = -s; oy <= s; oy += s) fn(ox, oy);
    }
  }

  /* ---------- 1. TRANH TOÀN CẢNH 360° (PANORAMIC HORIZON BACKDROPS: 1024x256) ---------- */
  function buildPanoramaTex(styleIdx) {
    return makeCanvasTex(1024, 256, (g, w, h) => {
      const rr = prng(801 + styleIdx * 173);
      g.clearRect(0, 0, w, h);

      // Hàm vẽ dãy núi/rừng lượn sóng khép kín chu kỳ 360° (liền mạch đầu-cuối x=0 và x=w!)
      const drawRidge = (baseY, amp, freq1, freq2, ph, fillStyle, strokeStyle) => {
        g.beginPath();
        g.moveTo(0, h);
        for (let x = 0; x <= w; x += 4) {
          const t = (x / w) * TAU;
          const y = baseY
            - Math.sin(t * freq1 + ph) * amp
            - Math.sin(t * freq2 - ph * 1.7) * (amp * 0.45)
            - Math.cos(t * (freq1 + freq2) + ph * 0.6) * (amp * 0.22);
          g.lineTo(x, y);
        }
        g.lineTo(w, h);
        g.closePath();
        g.fillStyle = fillStyle;
        g.fill();
        if (strokeStyle) {
          g.strokeStyle = strokeStyle;
          g.lineWidth = 1.5;
          g.stroke();
        }
      };

      // Mây bầu trời mềm mại theo từng khu vực
      for (let i = 0; i < 24; i++) {
        const cx = rr() * w, cy = 22 + rr() * 95, rx = 38 + rr() * 75, ry = 8 + rr() * 16;
        const cCol = styleIdx === 0 ? 'rgba(255,145,120,0.14)'
          : styleIdx === 1 ? 'rgba(195,28,62,0.16)'
          : styleIdx === 2 ? 'rgba(105,195,245,0.13)'
          : styleIdx === 3 ? 'rgba(65,175,130,0.12)'
          : 'rgba(165,95,255,0.16)';
        for (const ox of [-w, 0, w]) {
          g.fillStyle = cCol;
          g.beginPath(); g.ellipse(cx + ox, cy, rx, ry, 0, 0, TAU); g.fill();
        }
      }

      if (styleIdx === 0) {
        // ĐỀN HAKUREI: Dãy núi Youkai 4 lớp hoàng hôn đỏ tía & sương hồng tự nhiên (tuyệt đối KHÔNG vẽ tòa nhà 2D dẹt lên nền trời!)
        drawRidge(146, 48, 3, 6, 0.3, '#471a31', 'rgba(255,175,135,0.22)');
        drawRidge(168, 38, 4, 9, 1.4, '#361226', 'rgba(255,140,120,0.16)');
        drawRidge(192, 26, 6, 13, 2.5, '#250c1b');
        drawRidge(214, 16, 9, 19, 3.6, '#180812');
        // Vệt sương hoàng hôn ấm áp dưới chân núi
        const mist = g.createLinearGradient(0, 172, 0, h);
        mist.addColorStop(0, 'rgba(255,115,130,0)');
        mist.addColorStop(0.55, 'rgba(255,120,145,0.16)');
        mist.addColorStop(1, 'rgba(28,10,20,0.92)');
        g.fillStyle = mist; g.fillRect(0, 172, w, h - 172);
      } else if (styleIdx === 1) {
        // HỒNG MA QUÁN: Dãy núi đá tối nhấp nhô tự nhiên dưới màn mây đỏ thẫm (toàn bộ lâu đài đều là công trình 3D thật, không vẽ 2D lên trời!)
        drawRidge(154, 44, 3, 7, 0.7, '#300816', 'rgba(255,65,98,0.24)');
        drawRidge(182, 32, 5, 11, 1.9, '#210610', 'rgba(220,42,78,0.14)');
        drawRidge(212, 16, 8, 17, 3.1, '#140308');
        const mist = g.createLinearGradient(0, 180, 0, h);
        mist.addColorStop(0, 'rgba(190,22,55,0)');
        mist.addColorStop(1, 'rgba(18,3,9,0.92)');
        g.fillStyle = mist; g.fillRect(0, 180, w, h - 180);
      } else if (styleIdx === 2) {
        // HỒ SƯƠNG TUYẾT: Đỉnh núi tuyết răng cưa sắc nét + rừng thông phủ tuyết dọc bờ hồ xa
        drawRidge(148, 52, 4, 11, 1.1, '#16304f', 'rgba(155,220,255,0.32)');
        drawRidge(178, 34, 6, 15, 2.7, '#0f2540', 'rgba(110,195,240,0.22)');
        // Hàng cây thông băng tạo viền rừng tự nhiên
        g.fillStyle = '#09182c';
        for (let x = 0; x < w; x += 11) {
          const ph = 18 + rr() * 28;
          const by = 206 + Math.sin((x / w) * TAU * 5) * 8;
          g.beginPath(); g.moveTo(x, by - ph); g.lineTo(x - 7, by + 20); g.lineTo(x + 7, by + 20); g.fill();
        }
        const mist = g.createLinearGradient(0, 185, 0, h);
        mist.addColorStop(0, 'rgba(95,180,235,0)');
        mist.addColorStop(1, 'rgba(8,20,38,0.94)');
        g.fillStyle = mist; g.fillRect(0, 185, w, h - 185);
      } else if (styleIdx === 3) {
        // RỪNG TRÚC LẠC LỐI: Đồi rừng trúc nhiều tầng sương đêm + hàng trăm bóng thân trúc mảnh & đèn lồng xa
        drawRidge(162, 34, 3, 8, 0.4, '#0c291d', 'rgba(95,215,155,0.2)');
        drawRidge(190, 22, 6, 13, 2.1, '#082016');
        // Lớp thân trúc dày đặc tạo chiều sâu rừng trúc vô tận
        for (let i = 0; i < 110; i++) {
          const bx = rr() * w;
          const bw = 2 + rr() * 3.5;
          const tilt = (rr() - 0.5) * 14;
          g.strokeStyle = i % 3 === 0 ? 'rgba(42,118,80,0.45)' : 'rgba(14,48,32,0.78)';
          g.lineWidth = bw;
          g.beginPath(); g.moveTo(bx, h); g.lineTo(bx + tilt, 70 + rr() * 75); g.stroke();
        }
        // Đốm đèn lồng ấm & đom đóm xa trong rừng
        for (let i = 0; i < 36; i++) {
          g.fillStyle = i % 2 ? 'rgba(255,225,115,0.55)' : 'rgba(115,255,185,0.45)';
          g.beginPath(); g.arc(rr() * w, 130 + rr() * 85, 1.8 + rr() * 2.5, 0, TAU); g.fill();
        }
      } else {
        // KẾT GIỚI HƯ KHÔNG: Dải tinh vân tím-hồng + đảo nổi cổ đại & khe nứt chân trời
        for (let i = 0; i < 16; i++) {
          const x = rr() * w, y = 45 + rr() * 95, r = 45 + rr() * 65;
          const rg = g.createRadialGradient(x, y, 4, x, y, r);
          rg.addColorStop(0, i % 2 ? 'rgba(160,65,255,0.22)' : 'rgba(255,55,155,0.18)');
          rg.addColorStop(1, 'rgba(0,0,0,0)');
          g.fillStyle = rg;
          g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
        }
        drawRidge(178, 38, 5, 13, 1.5, '#190b33', 'rgba(185,115,255,0.32)');
        // Đảo đá nổi & cổng đền đổ nát lơ lửng trên chân trời
        for (let i = 0; i < 10; i++) {
          const ix = (i / 10) * w + 35, iy = 88 + (i % 3) * 24;
          g.fillStyle = '#15082a';
          g.beginPath(); g.moveTo(ix - 22, iy); g.lineTo(ix + 22, iy); g.lineTo(ix, iy + 26); g.closePath(); g.fill();
          g.fillStyle = 'rgba(255,185,95,0.5)';
          g.fillRect(ix - 8, iy - 10, 3, 10); g.fillRect(ix + 5, iy - 10, 3, 10); g.fillRect(ix - 10, iy - 12, 20, 3);
        }
      }
    }, 1, 1);
  }

  /* ---------- 2. TEXTURE ĐỊA HÌNH 3D BÊN NGOÀI SÀN ĐẤU (512x512 SEAMLESS) ---------- */
  function buildTerrainTex(styleIdx) {
    return makeCanvasTex(512, 512, (g, s) => {
      const rr = prng(1200 + styleIdx * 89);
      const base = ['#24161e', '#1e0c14', '#162b44', '#11291d', '#190e2e'][styleIdx] || '#1a1224';
      g.fillStyle = base;
      g.fillRect(0, 0, s, s);

      for (let i = 0; i < 110; i++) {
        const px = rr() * s, py = rr() * s, rad = 12 + rr() * 34;
        let col = 'rgba(255,255,255,0.04)';
        if (styleIdx === 0) col = rr() > 0.5 ? 'rgba(65,38,48,0.42)' : 'rgba(52,74,46,0.28)';
        else if (styleIdx === 1) col = rr() > 0.5 ? 'rgba(55,16,30,0.45)' : 'rgba(18,5,10,0.5)';
        else if (styleIdx === 2) col = rr() > 0.5 ? 'rgba(62,102,142,0.32)' : 'rgba(12,26,46,0.42)';
        else if (styleIdx === 3) col = rr() > 0.5 ? 'rgba(32,82,52,0.38)' : 'rgba(12,30,20,0.45)';
        else col = rr() > 0.5 ? 'rgba(62,32,105,0.35)' : 'rgba(14,6,28,0.48)';
        wrap9(s, (ox, oy) => {
          const x = px + ox, y = py + oy;
          if (x < -rad || x > s + rad || y < -rad || y > s + rad) return;
          g.fillStyle = col;
          g.beginPath(); g.arc(x, y, rad, 0, TAU); g.fill();
        });
      }
      // Chi tiết nhỏ mặt đất (lá rụng / vết nứt đá / ngọn cỏ)
      for (let i = 0; i < 85; i++) {
        const x = rr() * s, y = rr() * s;
        g.save(); g.translate(x, y); g.rotate(rr() * TAU);
        if (styleIdx === 0) {
          g.fillStyle = rr() > 0.4 ? 'rgba(255,155,190,0.45)' : 'rgba(210,75,65,0.45)';
          g.beginPath(); g.ellipse(0, 0, 5.5, 2.5, 0, 0, TAU); g.fill();
        } else if (styleIdx === 3) {
          g.fillStyle = 'rgba(78,165,105,0.42)';
          g.beginPath(); g.ellipse(0, 0, 9, 2.0, 0, 0, TAU); g.fill();
        } else if (styleIdx === 4) {
          g.strokeStyle = 'rgba(175,115,255,0.22)'; g.lineWidth = 1.5;
          g.beginPath(); g.moveTo(-12, 0); g.lineTo(12, 4); g.stroke();
        } else if (styleIdx === 2) {
          g.fillStyle = 'rgba(165,215,245,0.22)';
          g.fillRect(-8, -1.5, 16, 3);
        } else {
          g.strokeStyle = 'rgba(165,30,58,0.26)'; g.lineWidth = 1.4;
          g.beginPath(); g.moveTo(-10, -2); g.lineTo(10, 3); g.stroke();
        }
        g.restore();
      }
    }, 8, 8);
  }

  /* ---------- 3. TEXTURE KIẾN TRÚC & THIÊN NHIÊN CHI TIẾT ---------- */
  // Gỗ sơn son đỏ đền Nhật (có vân gỗ + nẹp vàng)
  const woodRed = makeCanvasTex(256, 256, (g, s) => {
    const rr = prng(201);
    g.fillStyle = '#b82032'; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 90; i++) {
      g.fillStyle = rr() > 0.5 ? 'rgba(65,6,14,0.25)' : 'rgba(255,120,110,0.12)';
      g.fillRect(rr() * s, 0, 2 + rr() * 4, s);
    }
    // Dải viền đồng vàng cổ
    g.fillStyle = '#c9973b'; g.fillRect(0, 12, s, 10); g.fillRect(0, s - 22, s, 10);
  }, 1, 1);

  // Mái ngói Nhật Bản (Kawara Tiles) xếp vảy cá (tông trung tính để nhuộm màu theo từng map!)
  const roofTile = makeCanvasTex(256, 256, (g, s) => {
    g.fillStyle = '#302c36'; g.fillRect(0, 0, s, s);
    const rows = 8, cols = 8, cw = s / cols, ch = s / rows;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = c * cw + (r % 2 ? cw * 0.5 : 0), y = r * ch;
        g.fillStyle = (r + c) % 2 ? '#6e6878' : '#5a5464';
        g.beginPath(); g.arc(x, y + ch * 0.5, cw * 0.52, 0, Math.PI); g.fill();
        g.strokeStyle = 'rgba(255,245,240,0.28)'; g.lineWidth = 1.8;
        g.stroke();
      }
    }
  }, 2, 2);

  // Cửa giấy Nhật Bản (Shoji Lattice Screen) phát sáng ấm áp
  const shoji = makeCanvasTex(256, 256, (g, s) => {
    const rg = g.createRadialGradient(s / 2, s / 2, 16, s / 2, s / 2, s * 0.65);
    rg.addColorStop(0, '#ffe39e');
    rg.addColorStop(1, '#c9853b');
    g.fillStyle = rg; g.fillRect(0, 0, s, s);
    g.strokeStyle = '#3b1c18'; g.lineWidth = 6;
    for (let i = 0; i <= 4; i++) {
      const p = (i / 4) * s;
      g.beginPath(); g.moveTo(p, 0); g.lineTo(p, s); g.stroke();
      g.beginPath(); g.moveTo(0, p); g.lineTo(s, p); g.stroke();
    }
  }, 1, 1);

  // Tường đá gạch chạm nổi (tông trung tính có mạch vữa tối & cạnh đá sáng để nhuộm màu từng map!)
  const gothicStone = makeCanvasTex(256, 256, (g, s) => {
    const rr = prng(302);
    g.fillStyle = '#262228'; g.fillRect(0, 0, s, s);
    const rows = 8, cols = 4, cw = s / cols, ch = s / rows;
    for (let r = 0; r < rows; r++) {
      const off = (r % 2) * (cw * 0.5);
      for (let c = -1; c <= cols; c++) {
        const v = 128 + Math.floor(rr() * 44);
        const bx = c * cw + off + 2, by = r * ch + 2, bw = cw - 4, bh = ch - 4;
        g.fillStyle = `rgb(${v + 8},${v},${v + 4})`;
        g.fillRect(bx, by, bw, bh);
        g.fillStyle = 'rgba(255,255,255,0.14)';
        g.fillRect(bx, by, bw, 3);
        g.fillStyle = 'rgba(0,0,0,0.22)';
        g.fillRect(bx, by + bh - 3, bw, 3);
      }
    }
  }, 2, 3);

  // Kính màu Gothic (Stained Glass Cathedral Window)
  const stainedGlass = makeCanvasTex(256, 256, (g, s) => {
    g.fillStyle = '#14050a'; g.fillRect(0, 0, s, s);
    const rg = g.createLinearGradient(0, 0, 0, s);
    rg.addColorStop(0, '#ff8855'); rg.addColorStop(0.45, '#d91a45'); rg.addColorStop(1, '#5c081f');
    g.fillStyle = rg;
    g.beginPath();
    g.moveTo(34, s - 14); g.lineTo(34, 96); g.quadraticCurveTo(s / 2, 6, s - 34, 96); g.lineTo(s - 34, s - 14);
    g.closePath(); g.fill();
    // Hoa hồng kính màu & khung chì đen Gothic
    g.strokeStyle = '#14040a'; g.lineWidth = 7; g.stroke();
    g.beginPath(); g.arc(s / 2, 86, 32, 0, TAU); g.stroke();
    g.beginPath(); g.moveTo(s / 2, 24); g.lineTo(s / 2, s - 14); g.stroke();
    g.beginPath(); g.moveTo(34, 150); g.lineTo(s - 34, 150); g.stroke();
    g.beginPath(); g.moveTo(34, 200); g.lineTo(s - 34, 200); g.stroke();
  }, 1, 1);

  // Mặt Đồng Hồ La Mã Cổ Điển (Scarlet Clock Tower)
  const clockFace = makeCanvasTex(256, 256, (g, s) => {
    const cx = s / 2, cy = s / 2;
    const rg = g.createRadialGradient(cx, cy, 10, cx, cy, s * 0.48);
    rg.addColorStop(0, '#f5d9a4'); rg.addColorStop(0.85, '#c49658'); rg.addColorStop(1, '#4a2614');
    g.fillStyle = rg; g.beginPath(); g.arc(cx, cy, s * 0.48, 0, TAU); g.fill();
    g.strokeStyle = '#2b1014'; g.lineWidth = 6; g.stroke();
    g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, s * 0.34, 0, TAU); g.stroke();
    const nums = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
    g.fillStyle = '#24080e'; g.font = 'bold 18px serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU - Math.PI / 2;
      g.fillText(nums[i], cx + Math.cos(a) * s * 0.40, cy + Math.sin(a) * s * 0.40);
    }
  }, 1, 1);

  // Vỏ cây anh đào & gỗ tối tự nhiên
  const bark = makeCanvasTex(256, 256, (g, s) => {
    const rr = prng(404);
    g.fillStyle = '#2b161c'; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 120; i++) {
      g.fillStyle = rr() > 0.5 ? 'rgba(12,4,8,0.45)' : 'rgba(96,52,60,0.28)';
      g.fillRect(rr() * s, rr() * s, 3 + rr() * 6, 18 + rr() * 44);
    }
    for (let i = 0; i < 30; i++) {
      g.fillStyle = 'rgba(255,190,210,0.12)';
      g.fillRect(rr() * s, rr() * s, 14 + rr() * 18, 2);
    }
  }, 1, 2);

  // Tán hoa Anh Đào vẽ từng cánh hoa có alpha (thay vì khối cầu trơn!)
  function buildBlossomCanopyTex(c1, c2, c3, seed) {
    return makeCanvasTex(256, 256, (g, s) => {
      const rr = prng(seed);
      g.clearRect(0, 0, s, s);
      // Cành nhỏ phía trong
      g.strokeStyle = 'rgba(42,16,26,0.65)'; g.lineWidth = 4;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU;
        g.beginPath(); g.moveTo(s / 2, s / 2); g.lineTo(s / 2 + Math.cos(a) * 85, s / 2 + Math.sin(a) * 85); g.stroke();
      }
      // 160 cụm cánh hoa vẽ chồng lớp tạo độ phồng hội họa anime
      for (let i = 0; i < 160; i++) {
        const a = rr() * TAU, r = Math.sqrt(rr()) * (s * 0.43);
        const x = s / 2 + Math.cos(a) * r, y = s / 2 + Math.sin(a) * r;
        const pCol = rr() < 0.35 ? c1 : rr() < 0.72 ? c2 : c3;
        g.fillStyle = pCol;
        g.save(); g.translate(x, y); g.rotate(rr() * TAU);
        for (let k = 0; k < 5; k++) {
          g.rotate(TAU / 5);
          g.beginPath(); g.ellipse(5, 0, 5.5, 3.2, 0, 0, TAU); g.fill();
        }
        g.restore();
      }
    }, 1, 1);
  }
  const sakuraCanopy = buildBlossomCanopyTex('#c94078', '#ff8ab8', '#ffd6e8', 501);
  const spiritCanopy = buildBlossomCanopyTex('#2c6b9e', '#62b8e8', '#b8e8ff', 502);

  // Bề mặt khối tán hoa Anh Đào 3D liền mạch (hàng trăm bông 5 cánh chồng lớp có chiều sâu bóng tối – ánh hoàng hôn, KHÔNG hở viền tấm phẳng!)
  const sakuraFoliage = makeCanvasTex(256, 256, (g, s) => {
    const rr = prng(509);
    // Nền bóng râm hồng trầm sâu bên trong tán cây
    g.fillStyle = '#8f3058'; g.fillRect(0, 0, s, s);
    // Cụm bóng tối & cành mảnh ẩn bên dưới
    for (let i = 0; i < 42; i++) {
      g.fillStyle = rr() > 0.45 ? 'rgba(112,32,68,0.55)' : 'rgba(66,22,40,0.42)';
      g.beginPath(); g.arc(rr() * s, rr() * s, 14 + rr() * 24, 0, TAU); g.fill();
    }
    // 280 Bông hoa 5 cánh vẽ chồng 3 lớp màu (hồng đậm -> hồng đào -> trắng hồng phấn) tạo bề mặt bông xốp tự nhiên!
    const cols = ['#c94d80', '#e87ca8', '#f7acc9', '#ffd9e8', '#fff0f6'];
    for (let i = 0; i < 280; i++) {
      const bx = rr() * s, by = rr() * s;
      const col = cols[Math.min(cols.length - 1, Math.floor(Math.pow(rr(), 0.78) * cols.length))];
      const pr = 4.2 + rr() * 4.5;
      const rot = rr() * TAU;
      for (const ox of [-s, 0, s]) {
        for (const oy of [-s, 0, s]) {
          const px = bx + ox, py = by + oy;
          if (px < -18 || px > s + 18 || py < -18 || py > s + 18) continue;
          g.save(); g.translate(px, py); g.rotate(rot);
          g.fillStyle = col;
          for (let k = 0; k < 5; k++) {
            g.rotate(TAU / 5);
            g.beginPath(); g.ellipse(pr * 0.72, 0, pr * 0.78, pr * 0.48, 0, 0, TAU); g.fill();
          }
          g.fillStyle = 'rgba(255,215,140,0.75)';
          g.beginPath(); g.arc(0, 0, pr * 0.24, 0, TAU); g.fill();
          g.restore();
        }
      }
    }
  }, 2, 2);

  // Cánh hoa Anh Đào đơn lẻ có khía chữ V ở đầu cánh (cho hiệu ứng cánh hoa rơi tự nhiên dưới mỗi cây!)
  const sakuraPetal = makeCanvasTex(64, 64, (g, s) => {
    g.clearRect(0, 0, s, s);
    const lg = g.createLinearGradient(s * 0.5, s * 0.9, s * 0.5, s * 0.08);
    lg.addColorStop(0, '#e8689c'); lg.addColorStop(0.45, '#ffb5d2'); lg.addColorStop(1, '#fff2f7');
    g.fillStyle = lg;
    g.beginPath();
    g.moveTo(s * 0.5, s * 0.90);
    g.bezierCurveTo(s * 0.14, s * 0.72, s * 0.12, s * 0.22, s * 0.36, s * 0.12);
    g.lineTo(s * 0.5, s * 0.24); // Khía chữ V đặc trưng cánh hoa anh đào thật!
    g.lineTo(s * 0.64, s * 0.12);
    g.bezierCurveTo(s * 0.88, s * 0.22, s * 0.86, s * 0.72, s * 0.5, s * 0.90);
    g.closePath();
    g.fill();
  }, 1, 1);

  // Thảm cánh hoa rơi rải rác mềm mại quanh gốc cây (viền mờ tự nhiên, không còn hình tròn cứng!)
  const sakuraCarpet = makeCanvasTex(256, 256, (g, s) => {
    const rr = prng(517);
    g.clearRect(0, 0, s, s);
    const rg = g.createRadialGradient(s / 2, s / 2, 8, s / 2, s / 2, s * 0.48);
    rg.addColorStop(0, 'rgba(255,155,195,0.42)');
    rg.addColorStop(0.55, 'rgba(245,135,180,0.18)');
    rg.addColorStop(1, 'rgba(245,135,180,0)');
    g.fillStyle = rg; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 165; i++) {
      const a = rr() * TAU, rad = Math.pow(rr(), 0.62) * (s * 0.45);
      const x = s / 2 + Math.cos(a) * rad, y = s / 2 + Math.sin(a) * rad;
      g.save(); g.translate(x, y); g.rotate(rr() * TAU);
      g.fillStyle = rr() < 0.3 ? '#ffe8f2' : rr() < 0.75 ? '#ffa8cc' : '#e66c9e';
      g.globalAlpha = (1 - rad / (s * 0.48)) * (0.55 + rr() * 0.45);
      g.beginPath(); g.ellipse(0, 0, 4.2 + rr() * 2.8, 2.4 + rr() * 1.4, 0, 0, TAU); g.fill();
      g.restore();
    }
    g.globalAlpha = 1;
  }, 1, 1);

  // Thân trúc có đốt & sọc sợi thực tế + Chùm lá trúc vẽ tay có alpha!
  const bambooStalk = makeCanvasTex(128, 256, (g, s, h) => {
    const rr = prng(601);
    const lg = g.createLinearGradient(0, 0, s, 0);
    lg.addColorStop(0, '#12422c'); lg.addColorStop(0.5, '#2b8a5c'); lg.addColorStop(1, '#103b26');
    g.fillStyle = lg; g.fillRect(0, 0, s, h);
    for (let i = 0; i < 45; i++) {
      g.fillStyle = 'rgba(130,240,175,0.12)';
      g.fillRect(rr() * s, 0, 1.5, h);
    }
    // 4 đốt trúc ngang sáng màu
    for (let k = 1; k <= 4; k++) {
      const y = (k / 4) * h - 10;
      g.fillStyle = '#0a2619'; g.fillRect(0, y, s, 4);
      g.fillStyle = '#7ce6a8'; g.fillRect(0, y + 4, s, 3);
    }
  }, 1, 2);

  const bambooLeaves = makeCanvasTex(256, 256, (g, s) => {
    const rr = prng(602);
    g.clearRect(0, 0, s, s);
    for (let i = 0; i < 42; i++) {
      const a = rr() * TAU, r = 18 + rr() * 68;
      const x = s / 2 + Math.cos(a) * r, y = s / 2 + Math.sin(a) * r;
      g.save(); g.translate(x, y); g.rotate(a + (rr() - 0.5) * 0.7);
      g.fillStyle = rr() > 0.4 ? '#238252' : '#45b878';
      g.beginPath(); g.ellipse(0, 0, 26 + rr() * 14, 4.5 + rr() * 2, 0, 0, TAU); g.fill();
      g.restore();
    }
  }, 1, 1);

  // Bùa chú Ofuda thư pháp đỏ-vàng thật
  const ofuda = makeCanvasTex(128, 256, (g, w, h) => {
    g.fillStyle = '#f5e6cc'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#c92238'; g.lineWidth = 8; g.strokeRect(8, 8, w - 16, h - 16);
    g.strokeStyle = '#d93048'; g.lineWidth = 5;
    // Nét thư pháp phù chú cách điệu
    g.beginPath();
    g.moveTo(32, 46); g.lineTo(96, 46);
    g.moveTo(64, 34); g.lineTo(64, 212);
    g.moveTo(36, 92); g.lineTo(92, 86);
    g.moveTo(42, 134); g.lineTo(88, 138);
    g.moveTo(34, 178); g.lineTo(94, 172);
    g.stroke();
    g.beginPath(); g.arc(64, 112, 18, 0, TAU); g.stroke();
  }, 1, 1);

  // Đèn lồng giấy Chochin có nan tre ngang & nét chữ
  const lantern = makeCanvasTex(256, 256, (g, s) => {
    const lg = g.createLinearGradient(0, 0, 0, s);
    lg.addColorStop(0, '#c92838'); lg.addColorStop(0.2, '#f5c26b'); lg.addColorStop(0.8, '#f0a64d'); lg.addColorStop(1, '#c92838');
    g.fillStyle = lg; g.fillRect(0, 0, s, s);
    g.strokeStyle = 'rgba(72,18,14,0.45)'; g.lineWidth = 3;
    for (let y = 24; y < s; y += 22) {
      g.beginPath(); g.moveTo(0, y); g.lineTo(s, y); g.stroke();
    }
  }, 1, 1);

  // Mặt trăng có hố thiên thạch & biển trăng thật (Máu & Vàng Rằm)
  function buildMoonTex(baseHex, craterHex, rimHex, seed) {
    return makeCanvasTex(256, 256, (g, s) => {
      const rr = prng(seed);
      const rg = g.createRadialGradient(s * 0.45, s * 0.45, 10, s / 2, s / 2, s * 0.5);
      rg.addColorStop(0, rimHex); rg.addColorStop(0.8, baseHex); rg.addColorStop(1, craterHex);
      g.fillStyle = rg; g.fillRect(0, 0, s, s);
      for (let i = 0; i < 38; i++) {
        g.fillStyle = craterHex;
        g.globalAlpha = 0.14 + rr() * 0.22;
        g.beginPath(); g.arc(rr() * s, rr() * s, 8 + rr() * 26, 0, TAU); g.fill();
      }
      g.globalAlpha = 1;
    }, 1, 1);
  }
  const moonCrimson = buildMoonTex('#d92244', '#6b081b', '#ff6e82', 701);
  const moonHarvest = buildMoonTex('#e6cb7a', '#8c6d2c', '#fff3c4', 702);

  // Khe nứt Yukari vẽ tay chuẩn Touhou (Miệng khe đen rách, viền tím đỏ, con mắt vàng & 2 nơ đỏ!)
  const yukariGap = makeCanvasTex(256, 128, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const cx = w / 2, cy = h / 2;
    // Hào quang viền tím đỏ
    g.fillStyle = '#b82578';
    g.beginPath(); g.ellipse(cx, cy, w * 0.44, h * 0.36, 0, 0, TAU); g.fill();
    // Khe tối trung tâm
    g.fillStyle = '#090212';
    g.beginPath(); g.ellipse(cx, cy, w * 0.38, h * 0.27, 0, 0, TAU); g.fill();
    // Con mắt huyền bí bên trong khe nứt
    g.fillStyle = '#f5d27a';
    g.beginPath(); g.ellipse(cx, cy, 24, 15, 0, 0, TAU); g.fill();
    g.fillStyle = '#9e1038';
    g.beginPath(); g.ellipse(cx, cy, 8, 13, 0, 0, TAU); g.fill();
    g.fillStyle = '#ffffff';
    g.beginPath(); g.arc(cx - 5, cy - 4, 3.5, 0, TAU); g.fill();
    // 2 Dải nơ đỏ đặc trưng của Yukari ở 2 đầu khe nứt
    g.fillStyle = '#e62448';
    for (const sx of [-1, 1]) {
      const rx = cx + sx * w * 0.39;
      g.beginPath(); g.moveTo(rx, cy); g.lineTo(rx + sx * 18, cy - 14); g.lineTo(rx + sx * 18, cy + 14); g.closePath(); g.fill();
      g.beginPath(); g.arc(rx, cy, 6, 0, TAU); g.fill();
    }
  }, 1, 1);

  // Cây Thông Tuyết vẽ tay nhiều tầng lá phủ tuyết trắng (Alpha-cutout cho Hồ Sương Tuyết!)
  const snowPine = makeCanvasTex(256, 256, (g, s) => {
    const rr = prng(751);
    g.clearRect(0, 0, s, s);
    // Thân gỗ tối ở gốc
    g.fillStyle = '#241b26';
    g.fillRect(s * 0.46, s * 0.72, s * 0.08, s * 0.26);
    // 5 Tầng tán thông kim chồng lớp từ dưới lên trên có tuyết đọng trên mép
    for (let tier = 0; tier < 5; tier++) {
      const yTop = 26 + tier * 38;
      const yBot = yTop + 56;
      const halfW = 24 + tier * 20;
      g.fillStyle = tier % 2 ? '#12314a' : '#183d59';
      g.beginPath();
      g.moveTo(s * 0.5, yTop);
      g.quadraticCurveTo(s * 0.5 - halfW * 0.65, yBot - 16, s * 0.5 - halfW, yBot);
      for (let k = -3; k <= 3; k++) {
        const bx = s * 0.5 + (k / 3) * halfW;
        const by = yBot + (Math.abs(k) % 2 === 0 ? 6 : -5);
        g.lineTo(bx, by);
      }
      g.quadraticCurveTo(s * 0.5 + halfW * 0.65, yBot - 16, s * 0.5, yTop);
      g.closePath();
      g.fill();
      // Lớp tuyết đọng mềm ở mặt trên mỗi tầng cành
      g.fillStyle = 'rgba(185,225,248,0.68)';
      g.beginPath();
      g.moveTo(s * 0.5, yTop + 2);
      g.quadraticCurveTo(s * 0.5 - halfW * 0.45, yTop + 22, s * 0.5 - halfW * 0.72, yTop + 28);
      g.quadraticCurveTo(s * 0.5, yTop + 18, s * 0.5 + halfW * 0.72, yTop + 28);
      g.quadraticCurveTo(s * 0.5 + halfW * 0.45, yTop + 22, s * 0.5, yTop + 2);
      g.closePath();
      g.fill();
    }
    // Chấm tuyết lấm tấm trên tán lá
    g.fillStyle = 'rgba(215,240,255,0.45)';
    for (let i = 0; i < 36; i++) {
      const ty = 40 + rr() * 165;
      const maxX = ((ty - 20) / 180) * 85;
      g.beginPath(); g.arc(s * 0.5 + (rr() - 0.5) * maxX * 1.4, ty, 2 + rr() * 3, 0, TAU); g.fill();
    }
  }, 1, 1);

  // Cờ hiệu nhung đỏ viền vàng Gothic treo tường thành Hồng Ma Quán (Alpha-cutout!)
  const gothicBanner = makeCanvasTex(128, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    // Thanh treo ngang bằng đồng vàng
    g.fillStyle = '#c9973b'; g.fillRect(6, 8, w - 12, 10);
    // Thân cờ đuôi én nhung đỏ thẫm
    const lg = g.createLinearGradient(0, 16, 0, h);
    lg.addColorStop(0, '#8f1028'); lg.addColorStop(0.6, '#5c0819'); lg.addColorStop(1, '#36040e');
    g.fillStyle = lg;
    g.beginPath();
    g.moveTo(16, 18); g.lineTo(w - 16, 18); g.lineTo(w - 16, h - 18);
    g.lineTo(w * 0.5, h - 54); g.lineTo(16, h - 18); g.closePath(); g.fill();
    // Viền chỉ vàng & gia huy trăng lưỡi liềm
    g.strokeStyle = '#e0b050'; g.lineWidth = 4; g.stroke();
    g.strokeStyle = '#ffd270'; g.lineWidth = 3;
    g.beginPath(); g.arc(w * 0.5, h * 0.42, 22, 0.4, TAU - 0.4); g.stroke();
    g.beginPath(); g.moveTo(w * 0.5, h * 0.28); g.lineTo(w * 0.5, h * 0.56); g.stroke();
  }, 1, 1);

  // Cánh dơi vỗ cho đàn dơi bay quanh Hồng Ma Quán (Alpha-cutout!)
  const batSilhouette = makeCanvasTex(128, 96, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.fillStyle = '#1c040c';
    g.beginPath();
    g.moveTo(4, h * 0.45);
    g.quadraticCurveTo(w * 0.4, h * 0.05, w * 0.96, h * 0.16);
    g.quadraticCurveTo(w * 0.72, h * 0.55, w * 0.82, h * 0.88);
    g.quadraticCurveTo(w * 0.55, h * 0.62, w * 0.42, h * 0.88);
    g.quadraticCurveTo(w * 0.22, h * 0.65, 4, h * 0.7);
    g.closePath(); g.fill();
    g.strokeStyle = '#6b0c22'; g.lineWidth = 2.5; g.stroke();
  }, 1, 1);

  // Cánh Sếu Trắng Nhật Bản vẽ tay có chóp lông đen (Đền Hakurei — Alpha-cutout!)
  const craneWing = makeCanvasTex(128, 96, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const lg = g.createLinearGradient(0, 0, w, h);
    lg.addColorStop(0, '#fff7f2'); lg.addColorStop(0.68, '#ffe2e8'); lg.addColorStop(1, '#261420');
    g.fillStyle = lg;
    g.beginPath();
    g.moveTo(4, h * 0.48);
    g.quadraticCurveTo(w * 0.42, h * 0.12, w * 0.96, h * 0.28);
    g.quadraticCurveTo(w * 0.78, h * 0.68, w * 0.42, h * 0.76);
    g.quadraticCurveTo(w * 0.18, h * 0.72, 4, h * 0.62);
    g.closePath(); g.fill();
    g.strokeStyle = 'rgba(210,70,100,0.35)'; g.lineWidth = 1.6;
    for (let i = 1; i <= 5; i++) {
      g.beginPath(); g.moveTo(12, h * 0.52); g.lineTo(w * (0.35 + i * 0.11), h * (0.68 - i * 0.05)); g.stroke();
    }
  }, 1, 1);

  // Cánh Bướm Linh Hồn vẽ tay có viền hoa văn pha lê (Hồ Sương Tuyết — Alpha-cutout!)
  const butterflyTex = makeCanvasTex(128, 128, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const rg = g.createRadialGradient(w * 0.3, h * 0.45, 6, w * 0.5, h * 0.5, w * 0.55);
    rg.addColorStop(0, 'rgba(235,252,255,0.96)');
    rg.addColorStop(0.5, 'rgba(105,215,255,0.85)');
    rg.addColorStop(1, 'rgba(130,90,235,0.68)');
    g.fillStyle = rg;
    // Cánh trên uốn lượn
    g.beginPath();
    g.moveTo(6, h * 0.48);
    g.bezierCurveTo(w * 0.28, h * 0.04, w * 0.96, h * 0.06, w * 0.92, h * 0.42);
    g.bezierCurveTo(w * 0.86, h * 0.62, w * 0.4, h * 0.58, 6, h * 0.52);
    g.closePath(); g.fill();
    // Cánh dưới có đuôi én
    g.beginPath();
    g.moveTo(6, h * 0.52);
    g.bezierCurveTo(w * 0.45, h * 0.56, w * 0.84, h * 0.72, w * 0.66, h * 0.94);
    g.bezierCurveTo(w * 0.42, h * 0.96, w * 0.16, h * 0.78, 6, h * 0.56);
    g.closePath(); g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.85)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(10, h * 0.5); g.lineTo(w * 0.82, h * 0.28); g.moveTo(10, h * 0.52); g.lineTo(w * 0.6, h * 0.82); g.stroke();
  }, 1, 1);

  // Cá Koi Nhật Bản đỏ-trắng nhìn từ trên xuống có vây & đuôi uốn mềm (Rừng Trúc — Alpha-cutout!)
  const koiTex = makeCanvasTex(128, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const cx = w * 0.5;
    // Vây ngực hai bên
    g.fillStyle = 'rgba(255,235,220,0.78)';
    for (const sx of [-1, 1]) {
      g.beginPath(); g.ellipse(cx + sx * 26, h * 0.36, 18, 9, sx * 0.45, 0, TAU); g.fill();
    }
    // Đuôi cá xòe mềm
    g.beginPath();
    g.moveTo(cx, h * 0.72);
    g.quadraticCurveTo(cx - 28, h * 0.88, cx - 18, h * 0.96);
    g.quadraticCurveTo(cx, h * 0.86, cx + 18, h * 0.96);
    g.quadraticCurveTo(cx + 28, h * 0.88, cx, h * 0.72);
    g.fill();
    // Thân cá thuôn mượt
    g.fillStyle = '#fff5ee';
    g.beginPath();
    g.moveTo(cx, h * 0.08);
    g.bezierCurveTo(cx + 28, h * 0.14, cx + 24, h * 0.55, cx, h * 0.78);
    g.bezierCurveTo(cx - 24, h * 0.55, cx - 28, h * 0.14, cx, h * 0.08);
    g.closePath(); g.fill();
    // Đốm đỏ Kohaku đặc trưng trên lưng cá Koi
    g.fillStyle = '#e83228';
    g.beginPath(); g.ellipse(cx, h * 0.22, 13, 18, 0.1, 0, TAU); g.fill();
    g.beginPath(); g.ellipse(cx - 4, h * 0.46, 12, 16, -0.2, 0, TAU); g.fill();
    g.beginPath(); g.ellipse(cx + 3, h * 0.64, 7, 10, 0.15, 0, TAU); g.fill();
  }, 1, 1);

  // Hàng rào bụi hoa hồng nhung đỏ kiểu vườn quý tộc châu Âu (Hồng Ma Quán!)
  const crimsonRoseHedge = makeCanvasTex(256, 256, (g, s) => {
    const rr = prng(812);
    g.fillStyle = '#0d2118'; g.fillRect(0, 0, s, s);
    // Lớp lá xanh đậm & bóng râm dày đặc
    for (let i = 0; i < 220; i++) {
      const lx = rr() * s, ly = rr() * s, lr = 5 + rr() * 9;
      g.fillStyle = rr() < 0.35 ? '#122e21' : rr() < 0.72 ? '#1a422f' : '#26593f';
      for (const ox of [-s, 0, s]) {
        for (const oy of [-s, 0, s]) {
          const px = lx + ox, py = ly + oy;
          if (px < -15 || px > s + 15 || py < -15 || py > s + 15) continue;
          g.beginPath(); g.ellipse(px, py, lr, lr * 0.62, rr() * TAU, 0, TAU); g.fill();
        }
      }
    }
    // 55 Bông hồng nhung đỏ thẫm & đỏ ruby nở xen kẽ trên tán bụi
    for (let i = 0; i < 55; i++) {
      const rx = rr() * s, ry = rr() * s, rSz = 4.5 + rr() * 4.5;
      for (const ox of [-s, 0, s]) {
        for (const oy of [-s, 0, s]) {
          const px = rx + ox, py = ry + oy;
          if (px < -14 || px > s + 14 || py < -14 || py > s + 14) continue;
          g.fillStyle = '#750920';
          g.beginPath(); g.arc(px, py, rSz, 0, TAU); g.fill();
          g.fillStyle = '#cc143c';
          g.beginPath(); g.arc(px - 0.8, py - 0.8, rSz * 0.74, 0, TAU); g.fill();
          g.fillStyle = '#ff4a6e';
          g.beginPath(); g.arc(px - 1.3, py - 1.3, rSz * 0.36, 0, TAU); g.fill();
        }
      }
    }
  }, 2, 2);

  // Cánh hoa hồng nhung đỏ thẫm cho hiệu ứng cánh hoa bay quanh sân vườn Hồng Ma Quán
  const rosePetal = makeCanvasTex(64, 64, (g, s) => {
    g.clearRect(0, 0, s, s);
    const lg = g.createRadialGradient(s * 0.45, s * 0.38, 4, s * 0.5, s * 0.5, s * 0.45);
    lg.addColorStop(0, '#ff4d72'); lg.addColorStop(0.55, '#c71238'); lg.addColorStop(1, '#5e0518');
    g.fillStyle = lg;
    g.beginPath();
    g.moveTo(s * 0.5, s * 0.90);
    g.bezierCurveTo(s * 0.12, s * 0.72, s * 0.08, s * 0.24, s * 0.34, s * 0.12);
    g.quadraticCurveTo(s * 0.5, s * 0.06, s * 0.66, s * 0.12);
    g.bezierCurveTo(s * 0.92, s * 0.24, s * 0.88, s * 0.72, s * 0.5, s * 0.90);
    g.closePath();
    g.fill();
  }, 1, 1);

  // Thảm nhung đỏ hoàng gia viền hoa văn vàng Baroque trải trên sàn sân Hồng Ma Quán
  const gothicCarpet = makeCanvasTex(128, 256, (g, w, h) => {
    g.fillStyle = '#6b081d'; g.fillRect(0, 0, w, h);
    // Dải nhung đậm ở giữa
    g.fillStyle = '#850d26'; g.fillRect(18, 0, w - 36, h);
    // Viền chỉ vàng đôi 2 bên mép thảm
    g.fillStyle = '#d4a242';
    g.fillRect(6, 0, 5, h); g.fillRect(w - 11, 0, 5, h);
    g.fillStyle = '#f2cc70';
    g.fillRect(15, 0, 2.5, h); g.fillRect(w - 17.5, 0, 2.5, h);
    // Hoa văn hình thoi cổ điển chạy dọc giữa thảm
    g.strokeStyle = 'rgba(235,190,95,0.42)'; g.lineWidth = 2.5;
    for (let y = 32; y < h; y += 64) {
      g.beginPath();
      g.moveTo(w / 2, y - 22); g.lineTo(w / 2 + 24, y);
      g.lineTo(w / 2, y + 22); g.lineTo(w / 2 - 24, y);
      g.closePath(); g.stroke();
      g.fillStyle = 'rgba(245,205,115,0.35)';
      g.beginPath(); g.arc(w / 2, y, 5, 0, TAU); g.fill();
    }
  }, 1, 8);

  // Thân Toa Tàu Ma Cổ Điển (Kết Giới Hư Không — cửa sổ vòm vàng phát sáng + viền sắt tối)
  const trainSide = makeCanvasTex(256, 128, (g, w, h) => {
    g.fillStyle = '#24123b'; g.fillRect(0, 0, w, h);
    // Dải viền đồng vàng chạy dọc thân tàu
    g.fillStyle = '#c9963a'; g.fillRect(0, 14, w, 6); g.fillRect(0, h - 22, w, 6);
    // 5 Ô cửa sổ vòm sáng ấm áp bên trong toa tàu
    for (let i = 0; i < 5; i++) {
      const wx = 18 + i * 46;
      const lg = g.createLinearGradient(0, 28, 0, 82);
      lg.addColorStop(0, '#fff2ba'); lg.addColorStop(1, '#e89e3c');
      g.fillStyle = lg;
      g.beginPath();
      g.moveTo(wx, 82); g.lineTo(wx, 42); g.quadraticCurveTo(wx + 16, 24, wx + 32, 42); g.lineTo(wx + 32, 82);
      g.closePath(); g.fill();
      g.strokeStyle = '#140824'; g.lineWidth = 3; g.stroke();
    }
    // Bánh xe & khung gầm bên dưới
    g.fillStyle = '#12081c'; g.fillRect(0, h - 16, w, 16);
  }, 1, 1);

  return {
    panoramas: [0, 1, 2, 3, 4].map(buildPanoramaTex),
    terrains: [0, 1, 2, 3, 4].map(buildTerrainTex),
    woodRed,
    roofTile,
    shoji,
    gothicStone,
    stainedGlass,
    clockFace,
    bark,
    sakuraCanopy,
    sakuraFoliage,
    sakuraPetal,
    sakuraCarpet,
    spiritCanopy,
    bambooStalk,
    bambooLeaves,
    ofuda,
    lantern,
    moonCrimson,
    moonHarvest,
    yukariGap,
    snowPine,
    gothicBanner,
    crimsonRoseHedge,
    rosePetal,
    gothicCarpet,
    batSilhouette,
    craneWing,
    butterflyTex,
    koiTex,
    trainSide
  };
})();
