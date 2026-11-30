/* ==========================================================================
   ReChoice - js/core/audio.js
   Hệ thống âm thanh Web Audio API & Quản lý Nhạc nền (BGM)
   ========================================================================== */
'use strict';

let AC = null;
let master = null;
let sfxBus = null;
let reverbSend = null;
let noiseBuf = null;
let pinkBuf = null;
let muted = false;

// Hệ thống âm thanh động cơ phi thuyền chạy liên tục (Dynamic Ion Thruster)
let engOsc1 = null, engOsc2 = null, engNoise = null;
let engFilter = null, engNoiseFilter = null, engGain = null, engNoiseGain = null;
let engRunning = false;

function makeSoftClipCurve(drive = 1.85) {
  const n = 1024, curve = new Float32Array(n);
  const norm = Math.tanh(drive) || 1;
  for (let i = 0; i < n; i++) {
    const x = (i * 2) / n - 1;
    curve[i] = Math.tanh(x * drive) / norm;
  }
  return curve;
}

function createSpaceIR(ctx, dur = 0.45, decay = 3.2) {
  const len = Math.floor(ctx.sampleRate * dur);
  const ir = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = ir.getChannelData(ch);
    for (let i = 0; i < len; i++) {
      const env = Math.pow(1 - i / len, decay);
      d[i] = (Math.random() * 2 - 1) * env * (i < 400 ? 0.55 : 0.35);
    }
  }
  return ir;
}

function audio() {
  if (AC) {
    if (AC.state === 'suspended') { try { AC.resume(); } catch (_) {} }
    return AC;
  }
  try {
    AC = new (window.AudioContext || window.webkitAudioContext)();

    // Mastering Chain chuẩn: sfxBus -> Warm Tanh Saturator + Stereo Space Reverb -> Compressor -> Master
    sfxBus = AC.createGain();
    sfxBus.gain.value = 1.0;

    const comp = AC.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.knee.value = 18;
    comp.ratio.value = 4.5;
    comp.attack.value = 0.003;
    comp.release.value = 0.12;

    const sat = AC.createWaveShaper();
    sat.curve = makeSoftClipCurve(1.45);
    sat.oversample = '2x';

    master = AC.createGain();
    master.gain.value = 0.42 * (typeof SET !== 'undefined' ? SET.sfx : 80) / 100;

    sfxBus.connect(sat);
    sat.connect(comp);

    // Reverb không gian ngắn cho chiều sâu 3D
    try {
      const conv = AC.createConvolver();
      conv.buffer = createSpaceIR(AC, 0.42, 3.4);
      reverbSend = AC.createGain();
      reverbSend.gain.value = 0.22;
      const revFilter = AC.createBiquadFilter();
      revFilter.type = 'bandpass';
      revFilter.frequency.value = 1100;
      revFilter.Q.value = 0.6;
      reverbSend.connect(conv);
      conv.connect(revFilter);
      revFilter.connect(comp);
    } catch (e) {
      reverbSend = null;
    }

    comp.connect(master);
    master.connect(AC.destination);

    // Tạo White Noise & Pink Noise Buffer (cho tiếng nổ sâu & động cơ phản lực mượt)
    noiseBuf = AC.createBuffer(1, AC.sampleRate * 1.5, AC.sampleRate);
    pinkBuf = AC.createBuffer(1, AC.sampleRate * 1.5, AC.sampleRate);
    const wd = noiseBuf.getChannelData(0);
    const pd = pinkBuf.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < wd.length; i++) {
      const w = Math.random() * 2 - 1;
      wd[i] = w;
      b0 = 0.99886 * b0 + w * 0.0555179;
      b1 = 0.99332 * b1 + w * 0.0750759;
      b2 = 0.96900 * b2 + w * 0.1538520;
      b3 = 0.86650 * b3 + w * 0.3104856;
      b4 = 0.55000 * b4 + w * 0.5329522;
      b5 = -0.7616 * b5 - w * 0.0168980;
      pd[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11;
      b6 = w * 0.115926;
    }

    initShipEngine();
  } catch (e) {
    AC = null;
  }
  return AC;
}

/* ---------- Tiếng Động Cơ Phi Thuyền: Đã tắt hoàn toàn theo yêu cầu (không phát tiếng bay nền) ---------- */
function initShipEngine() {
  engRunning = false;
}

function updateShipEngine() {
  // Đã tắt hẳn âm thanh động cơ nền để tránh tiếng ù/rè khi bay
}

/* ---------- Nguyên Thủy Tổng Hợp Âm Thanh AAA (Layered FM / Sub / Sweep / Space) ---------- */
function routeOut(node, wet = 0.25) {
  const dest = sfxBus || master;
  if (!dest) return;
  node.connect(dest);
  if (reverbSend && wet > 0) {
    const wg = AC.createGain();
    wg.gain.value = wet;
    node.connect(wg);
    wg.connect(reverbSend);
  }
}

function tone(f, d, type = 'sine', v = 0.12, slide = 0.5, at = 0, filt = 0, wet = 0.15, qVal = 1.0) {
  if (!AC || muted) return;
  const t = at || AC.currentTime;
  const o = AC.createOscillator();
  const g = AC.createGain();
  o.type = type;
  o.frequency.setValueAtTime(Math.max(20, f), t);
  o.frequency.exponentialRampToValueAtTime(Math.max(22, f * slide), t + d);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(v, t + Math.min(0.006, d * 0.12));
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);

  let n = o;
  if (filt) {
    const bq = AC.createBiquadFilter();
    bq.type = 'lowpass';
    bq.frequency.setValueAtTime(filt, t);
    bq.frequency.exponentialRampToValueAtTime(Math.max(120, filt * 0.28), t + d);
    bq.Q.value = qVal;
    o.connect(bq);
    n = bq;
  }
  n.connect(g);
  routeOut(g, wet);
  o.start(t);
  o.stop(t + d + 0.03);
}

function fmTone(carrierF, carrierEnd, modRatio, modDepth, d, v = 0.12, at = 0, wet = 0.22) {
  if (!AC || muted) return;
  const t = at || AC.currentTime;
  const car = AC.createOscillator();
  const mod = AC.createOscillator();
  const modG = AC.createGain();
  const g = AC.createGain();

  car.type = 'sine';
  mod.type = 'triangle';
  car.frequency.setValueAtTime(carrierF, t);
  car.frequency.exponentialRampToValueAtTime(Math.max(25, carrierEnd), t + d);
  mod.frequency.setValueAtTime(carrierF * modRatio, t);
  mod.frequency.exponentialRampToValueAtTime(Math.max(25, carrierEnd * modRatio), t + d);

  modG.gain.setValueAtTime(modDepth, t);
  modG.gain.exponentialRampToValueAtTime(1, t + d);

  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(v, t + 0.004);
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);

  mod.connect(modG);
  modG.connect(car.frequency);
  car.connect(g);
  routeOut(g, wet);

  car.start(t);
  mod.start(t);
  car.stop(t + d + 0.03);
  mod.stop(t + d + 0.03);
}

function noise(d, v = 0.2, freq = 800, type = 'lowpass', at = 0, endFreq = 0, pink = true, wet = 0.2, qVal = 1.2) {
  if (!AC || muted || !noiseBuf) return;
  const t = at || AC.currentTime;
  const s = AC.createBufferSource();
  const f = AC.createBiquadFilter();
  const g = AC.createGain();
  s.buffer = (pink && pinkBuf) ? pinkBuf : noiseBuf;
  f.type = type;
  f.Q.value = qVal;
  f.frequency.setValueAtTime(Math.max(40, freq), t);
  if (endFreq > 0) f.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), t + d);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(v, t + Math.min(0.008, d * 0.15));
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  s.connect(f);
  f.connect(g);
  routeOut(g, wet);
  s.start(t, Math.random() * 0.4);
  s.stop(t + d + 0.04);
}

let lastShot = 0, lastPick = 0, lastHit = 0, lastLaser = 0, pickCombo = 0;

const sfx = {
  /* ---------- Âm Thanh Súng Đầy Uy Lực & Bám Sát Tốc Độ Bắn (Kể Cả Max ROF + Ult!) ---------- */
  shoot(shipClass, fireRate) {
    if (!AC || muted) return;
    const n = performance.now();
    // Ngưỡng chống trùng siêu nhỏ 24ms (~41 phát/giây): tuyệt đối KHÔNG bị rớt nhịp/tụt về tốc độ cũ khi max tốc độ bắn!
    if (n - lastShot < 24) return;
    lastShot = n;

    const cls = shipClass || (typeof me !== 'undefined' && me && me.shipClass) || 'striker';
    const rate = Math.max(1, Number(fireRate) || (typeof me !== 'undefined' && me && me.S && me.S.rate) || 6.5);
    // Khi bắn cực nhanh (max ROF / Ult), tự động rút gọn đuôi âm & cân bằng âm lượng để tiếng súng giòn rền rõ từng viên mà không bị ù hay chói!
    const durSc = Math.max(0.42, Math.min(1.0, 9.5 / rate));
    const volSc = Math.max(0.52, Math.min(1.0, Math.sqrt(7.5 / rate)));
    const rofPitch = 1 + Math.min(0.18, Math.max(0, rate - 8) * 0.009);
    const t = AC.currentTime;
    const pitch = rnd(0.95, 1.05) * rofPitch;

    const kick = (fStart, fEnd, dur, vol) => {
      const d = Math.max(0.022, dur * durSc);
      const v = vol * volSc;
      const o = AC.createOscillator(), g = AC.createGain();
      o.type = 'sine';
      o.frequency.setValueAtTime(fStart, t);
      o.frequency.exponentialRampToValueAtTime(Math.max(28, fEnd), t + d * 0.65);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(v, t + 0.0018);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g);
      routeOut(g, 0.05);
      o.start(t); o.stop(t + d + 0.015);
    };

    const crack = (dur, vol, fStart, fEnd, filtType = 'bandpass', qVal = 1.1, usePink = false) => {
      if (!noiseBuf) return;
      const d = Math.max(0.016, dur * durSc);
      const v = vol * volSc;
      const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
      s.buffer = (usePink && pinkBuf) ? pinkBuf : noiseBuf;
      f.type = filtType; f.Q.value = qVal;
      f.frequency.setValueAtTime(fStart, t);
      f.frequency.exponentialRampToValueAtTime(Math.max(100, fEnd), t + d);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(v, t + 0.0012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      s.connect(f); f.connect(g);
      routeOut(g, 0.08);
      s.start(t, Math.random() * 0.4); s.stop(t + d + 0.02);
    };

    if (cls === 'colossus') {
      // Thiết Giáp: Pháo nặng chắc gọn, bass sâu vừa tai
      kick(175 * pitch, 38 * pitch, 0.115, 0.22);
      tone(260 * pitch, Math.max(0.028, 0.095 * durSc), 'sawtooth', 0.095 * volSc, 0.24, t, 1500, 0.10, 1.5);
      crack(0.075, 0.14, 1500, 260, 'lowpass', 1.0, true);
      crack(0.032, 0.10, 3000, 950, 'bandpass', 1.2, false);
    } else if (cls === 'phantom') {
      // Bóng Ma: Súng Gauss sắc gọn, đanh nhẹ không chói
      kick(230 * pitch, 50 * pitch, 0.07, 0.17);
      tone(480 * pitch, Math.max(0.022, 0.065 * durSc), 'triangle', 0.085 * volSc, 0.22, t, 2600, 0.12, 1.4);
      crack(0.04, 0.13, 4200, 1250, 'highpass', 1.0, false);
      fmTone(1050 * pitch, 260 * pitch, 2.0, 280, Math.max(0.02, 0.055 * durSc), 0.055 * volSc, t, 0.12);
    } else if (cls === 'dronemaster') {
      // Chỉ Huy: Pháo xung gọn chắc, hài hòa
      kick(205 * pitch, 48 * pitch, 0.08, 0.18);
      tone(330 * pitch, Math.max(0.024, 0.07 * durSc), 'triangle', 0.085 * volSc, 0.25, t, 2000, 0.10, 1.4);
      crack(0.045, 0.11, 2400, 680, 'bandpass', 1.1, false);
      fmTone(720 * pitch, 210 * pitch, 1.6, 220, Math.max(0.02, 0.055 * durSc), 0.05 * volSc, t, 0.12);
    } else {
      // Tiên Phong (Striker): Súng trường Rail-Cannon chắc nịch, gọn tai
      kick(215 * pitch, 46 * pitch, 0.085, 0.19);
      tone(360 * pitch, Math.max(0.024, 0.072 * durSc), 'sawtooth', 0.082 * volSc, 0.22, t, 2000, 0.10, 1.5);
      crack(0.048, 0.13, 2000, 420, 'lowpass', 1.0, true);
      crack(0.028, 0.10, 3800, 1150, 'bandpass', 1.1, false);
    }
  },

  /* ---------- Lướt Né Phản Lực Hyper-Thruster (Destiny / Returnal Phase Dash) ---------- */
  dash() {
    if (!AC || muted) return;
    const t = AC.currentTime;
    // Cú đánh tụ áp phản lực ở dải trầm
    tone(155, 0.16, 'sine', 0.24, 0.28, t, 0, 0.18);
    // Tiếng xé gió phản lực quét dải tần mạnh
    noise(0.24, 0.28, 480, 'bandpass', t, 3800, true, 0.32, 2.2);
    noise(0.18, 0.14, 3400, 'bandpass', t + 0.05, 850, false, 0.28, 1.6);
    // Âm pha dịch chuyển không gian (Phase Shimmer)
    fmTone(240, 820, 1.5, 240, 0.20, 0.09, t, 0.35);
  },

  /* ---------- Va Chạm Giáp Năng Lượng (Halo / Mass Effect Shield Impact) ---------- */
  hurt() {
    if (!AC || muted) return;
    const t = AC.currentTime;
    tone(115, 0.26, 'sine', 0.30, 0.25, t, 0, 0.2);
    fmTone(340, 72, 2.3, 420, 0.24, 0.16, t, 0.3);
    noise(0.26, 0.32, 1600, 'lowpass', t, 220, true, 0.25, 1.4);
    tone(1320, 0.12, 'sawtooth', 0.06, 0.65, t + 0.02, 2400, 0.35, 3.0);
  },

  /* ---------- Chiêu Cuối Sẵn Sàng (Tactical Capacitor Chime) ---------- */
  ultReady() {
    if (!AC || muted) return;
    const t = AC.currentTime;
    noise(0.22, 0.09, 600, 'bandpass', t, 3200, true, 0.4, 2.5);
    tone(587.3, 0.22, 'triangle', 0.11, 1.0, t, 3600, 0.45);
    tone(880.0, 0.28, 'sine', 0.12, 1.0, t + 0.08, 0, 0.5);
    tone(1174.6, 0.42, 'triangle', 0.13, 1.01, t + 0.16, 4800, 0.6);
  },

  /* ---------- Kích Hoạt Chiêu Cuối (Cinematic Bass Drop + Class Signature Roar) ---------- */
  ult(shipClass) {
    if (!AC || muted) return;
    const cls = shipClass || (typeof me !== 'undefined' && me && me.shipClass) || 'striker';
    const t = AC.currentTime;

    // 1. Cú Drop Bass chấn động kiểu điện ảnh AAA (Sub-Drop 95Hz -> 24Hz)
    tone(98, 1.05, 'sine', 0.36, 0.24, t, 0, 0.35);
    noise(0.85, 0.34, 1800, 'lowpass', t, 140, true, 0.4, 1.4);

    // 2. Lớp âm thanh đặc trưng riêng của từng lớp tàu
    if (cls === 'colossus') {
      // Tận Thế Nhiệt Hạch: Sóng nổ Supernova siêu trầm + rung kim loại
      tone(68, 1.2, 'sawtooth', 0.20, 0.32, t, 620, 0.4, 3.0);
      fmTone(220, 48, 1.41, 520, 0.75, 0.18, t, 0.45);
      noise(0.95, 0.38, 700, 'lowpass', t + 0.04, 120, true, 0.45);
    } else if (cls === 'phantom') {
      // Băng Phong Tuyệt Kỹ: Hiệu ứng bẻ cong thời gian (Time-Warp Drop) + băng vỡ
      fmTone(960, 68, 2.5, 680, 0.72, 0.16, t, 0.5);
      tone(1760, 0.45, 'triangle', 0.10, 0.28, t + 0.05, 4200, 0.55);
      noise(0.5, 0.22, 5200, 'highpass', t, 1200, false, 0.45);
    } else if (cls === 'dronemaster') {
      // Ma Trận Hủy Diệt: Chùm Laser Quỹ Đạo nạp & quét 360°
      tone(160, 0.85, 'sawtooth', 0.16, 3.2, t, 2800, 0.45, 3.5);
      fmTone(440, 880, 2.0, 360, 0.65, 0.14, t + 0.04, 0.5);
    } else {
      // Bão Tố Lôi Đình (Striker): Sấm sét + Lôi quang rạch trời
      fmTone(680, 120, 3.1, 950, 0.55, 0.18, t, 0.45);
      tone(210, 0.75, 'sawtooth', 0.15, 2.4, t, 2600, 0.4, 2.5);
      noise(0.45, 0.30, 4200, 'bandpass', t, 600, false, 0.4, 1.8);
    }
  },

  /* ---------- Hitmarker & Block Chuẩn Game Bắn Súng AAA ---------- */
  hit() {
    if (!AC || muted) return;
    const n = performance.now();
    if (n - lastHit < 36) return;
    lastHit = n;
    const t = AC.currentTime;
    // Tiếng hit-marker dứt khoát + lực chạm nhẹ
    tone(rnd(2100, 2450), 0.028, 'triangle', 0.065, 0.45, t, 0, 0.08);
    tone(rnd(260, 320), 0.045, 'sine', 0.085, 0.42, t, 0, 0.06);
  },
  block() {
    if (!AC || muted) return;
    const n = performance.now();
    if (n - lastHit < 55) return;
    lastHit = n;
    const t = AC.currentTime;
    // Tiếng đạn bật khiên kim loại (Ricochet Metallic Ping)
    fmTone(rnd(1750, 2100), 1150, 2.76, 620, 0.11, 0.075, t, 0.32);
    noise(0.05, 0.09, 5500, 'highpass', t, 2500, false, 0.2);
  },

  /* ---------- Cháy Nổ Quái & Boss (Multi-Stage Cinematic Explosions) ---------- */
  kill() {
    if (!AC || muted) return;
    const t = AC.currentTime;
    tone(rnd(145, 185), 0.16, 'sine', 0.17, 0.25, t, 0, 0.18);
    tone(rnd(240, 310), 0.14, 'sawtooth', 0.075, 0.24, t, 1100, 0.22, 1.8);
    noise(0.22, 0.20, 2200, 'lowpass', t, 260, true, 0.24);
  },
  big() {
    if (!AC || muted) return;
    const t = AC.currentTime;
    // Vụ nổ lớn 3 tầng: Crack đầu -> Sub-Bass 25Hz -> Sóng chấn động kéo dài
    noise(0.06, 0.28, 3200, 'bandpass', t, 900, false, 0.25);
    tone(88, 0.95, 'sine', 0.34, 0.24, t, 0, 0.3);
    tone(120, 0.65, 'sawtooth', 0.15, 0.22, t, 750, 0.35, 2.2);
    noise(0.88, 0.36, 950, 'lowpass', t + 0.02, 110, true, 0.42);
  },

  /* ---------- Nhặt Tinh Thể & UI ---------- */
  pick() {
    if (!AC || muted) return;
    const n = performance.now();
    if (n - lastPick < 35) return;
    pickCombo = (n - lastPick < 350) ? Math.min(10, pickCombo + 1) : 0;
    lastPick = n;
    const base = 980 * Math.pow(1.05946, pickCombo);
    tone(base, 0.065, 'sine', 0.065, 1.18, 0, 0, 0.28);
    tone(base * 1.5, 0.045, 'triangle', 0.03, 1.1, 0, 0, 0.25);
  },
  click() {
    if (!AC || muted) return;
    const t = AC.currentTime;
    // Tiếng bấm UI Sci-Fi gọn, chắc tay
    tone(1180, 0.028, 'sine', 0.07, 0.65, t, 0, 0.12);
    tone(2400, 0.016, 'triangle', 0.04, 0.8, t, 0, 0.1);
  },
  lvl() {
    if (!AC || muted) return;
    const t = AC.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      tone(f, 0.28, 'triangle', 0.10, 1.0, t + i * 0.065, 4200, 0.45);
      tone(f * 0.5, 0.24, 'sine', 0.06, 1.0, t + i * 0.065, 0, 0.3);
    });
  },
  zap() {
    if (!AC || muted) return;
    fmTone(rnd(1600, 2100), 420, 3.2, 850, 0.09, 0.065, 0, 0.28);
  },
  enemyShot() {
    if (!AC || muted) return;
    tone(rnd(460, 540), 0.075, 'triangle', 0.045, 0.45, 0, 1400, 0.14);
  },
  laser() {
    if (!AC || muted) return;
    const n = performance.now();
    if (n - lastLaser < 80) return;
    lastLaser = n;
    const t = AC.currentTime;
    tone(190, 0.42, 'sawtooth', 0.095, 2.4, t, 2800, 0.35, 3.0);
    fmTone(520, 260, 2.0, 420, 0.36, 0.07, t, 0.35);
    noise(0.32, 0.12, 3200, 'bandpass', t, 900, false, 0.3, 2.0);
  },
  warn() {
    if (!AC || muted) return;
    const t = AC.currentTime;
    tone(920, 0.11, 'sawtooth', 0.06, 1.0, t, 2200, 0.25);
    tone(920, 0.11, 'sawtooth', 0.06, 1.0, t + 0.17, 2200, 0.25);
  },
  boss() {
    if (!AC || muted) return;
    const t = AC.currentTime;
    // Tiếng Kèn Đồng Điện Ảnh Boss Xuất Hiện (Cinematic Sci-Fi Brass Braaam)
    [65.4, 65.8, 98.0, 130.8].forEach((f, idx) => {
      tone(f, 1.25, 'sawtooth', idx < 2 ? 0.14 : 0.08, 0.96, t, 680, 0.5, 2.4);
    });
    tone(48, 1.4, 'sine', 0.24, 0.72, t, 0, 0.35);
    noise(1.3, 0.16, 420, 'lowpass', t, 120, true, 0.4);
  },
  win() {
    if (!AC || muted) return;
    const t = AC.currentTime;
    [523.25, 659.25, 783.99, 1046.5, 1318.5, 1568.0].forEach((f, i) => {
      tone(f, 0.42, 'triangle', 0.11, 1.0, t + i * 0.1, 4800, 0.55);
      tone(f * 0.5, 0.38, 'sine', 0.065, 1.0, t + i * 0.1, 0, 0.4);
    });
  },
  steal() {
    if (!AC || muted) return;
    fmTone(960, 210, 2.4, 480, 0.28, 0.09, 0, 0.3);
    noise(0.22, 0.12, 2400, 'highpass', 0, 700, false, 0.25);
  },
  rewind() {
    if (!AC || muted) return;
    const t = AC.currentTime;
    for (let i = 0; i < 6; i++) fmTone(1250 - i * 145, 1650 - i * 110, 1.5, 220, 0.085, 0.065, t + i * 0.05, 0.35);
  },
  pickupHeal() {
    if (!AC || muted) return;
    const t = AC.currentTime;
    tone(440, 0.16, 'sine', 0.09, 1.4, t, 0, 0.4);
    tone(659.25, 0.22, 'triangle', 0.10, 1.15, t + 0.06, 3600, 0.45);
    tone(880, 0.30, 'sine', 0.11, 1.0, t + 0.12, 0, 0.5);
  },
  pickupNuke() {
    if (!AC || muted) return;
    const t = AC.currentTime;
    tone(82, 0.95, 'sine', 0.34, 0.22, t, 0, 0.35);
    tone(140, 0.72, 'sawtooth', 0.18, 0.2, t, 850, 0.4, 2.5);
    noise(0.88, 0.38, 1200, 'lowpass', t, 120, true, 0.45);
  },
  pickupMagnet() {
    if (!AC || muted) return;
    const t = AC.currentTime;
    fmTone(420, 1680, 1.5, 320, 0.32, 0.11, t, 0.4);
    noise(0.24, 0.12, 3200, 'bandpass', t, 6200, false, 0.35, 2.5);
  },
  pickupBuff() {
    if (!AC || muted) return;
    const t = AC.currentTime;
    [440, 659.25, 880, 1318.5].forEach((f, i) => tone(f, 0.18, 'triangle', 0.095, 1.08, t + i * 0.05, 4200, 0.42));
  },
  reviveTick() {
    if (!AC || muted) return;
    tone(880, 0.055, 'sine', 0.045, 1.05, 0, 0, 0.25);
  },
  reviveDone() {
    if (!AC || muted) return;
    const t = AC.currentTime;
    [329.63, 440, 659.25, 880].forEach((f, i) => tone(f, 0.32, 'triangle', 0.11, 1.0, t + i * 0.075, 4200, 0.48));
    noise(0.32, 0.14, 1400, 'bandpass', t, 3200, true, 0.4);
  }
};

function snd(name) {
  if (sfx[name]) sfx[name]();
  if (typeof q === 'function') q(['s', name]);
}

/* ---------- Hệ Thống Thư Viện Nhạc Nền Trong /music & Quản Lý Playlist Tùy Chọn ---------- */
const BGM_MAX = 0.8;

// Helper xây dựng đường dẫn âm thanh tương thích cả 3 môi trường:
// 1. file:/// (mở trực tiếp index.html)
// 2. VS Code Live Server (localhost:5500)
// 3. Node.js Production Server (localhost:3000 hoặc host online)
function getTrackSrc(item) {
  if (item && item.src && item.src.startsWith('blob:')) return item.src;
  const f = typeof item === 'string' ? item : (item.file || '');
  return encodeURI('../music/' + f);
}

function getAltTrackSrc(item) {
  if (item && item.src && item.src.startsWith('blob:')) return item.src;
  const f = typeof item === 'string' ? item : (item.file || '');
  return '/music/' + encodeURIComponent(f);
}

// Danh sách các file nhạc mặc định (đồng bộ từ thư mục music/ của dự án)
const DEFAULT_MUSIC_FILES = [
  { file: 'nhac-nen.mp3', title: 'Nhạc Nền Không Gian', style: 'Nhạc Không Gian /music' },
  { file: 'JACK J97 LIỄU THANH YÊN LYRIC VIDEO Thương má em hồng mình không trong bóng đêm.mp3', title: 'JACK J97 - Liễu Thanh Yên', style: 'Nhạc Trẻ /music' },
  { file: 'Mixtape 3In1 X Parado ( Thái Hoàng X Slex )  Full Set Nhạc Style TH Hot Tiktok Hay Nhất 2025 - Nam D.mp3', title: 'Mixtape 3In1 X Parado (Thái Hoàng x Slex)', style: 'Nhạc Sôi Động /music' },
  { file: 'Mixtape Bình Gold ADAMN x BCDBL x OBGTLH x Trăng Hoa Mây Mưa Thanh Phong Remix.mp3', title: 'Mixtape Bình Gold - Trăng Hoa Mây Mưa Remix', style: 'Vinahouse /music' }
];

let MUSIC_TRACKS = DEFAULT_MUSIC_FILES.map((item, idx) => ({
  id: 'track_' + encodeURIComponent(item.file),
  title: item.title || item.file.replace(/\.[^/.]+$/, ''),
  file: item.file,
  style: item.style || 'Nhạc /music',
  src: getTrackSrc(item),
  isFile: true
}));

const KEY_PLAYLIST = 'rechoice_user_playlist';
const KEY_SEEN = 'rechoice_seen_music_tracks';
let userPlaylist = [];

function getSeenTracks() {
  try {
    const raw = localStorage.getItem(KEY_SEEN);
    return raw ? new Set(JSON.parse(raw)) : new Set();
  } catch (e) {
    return new Set();
  }
}

function saveSeenTracks(seenSet) {
  try {
    localStorage.setItem(KEY_SEEN, JSON.stringify(Array.from(seenSet)));
  } catch (e) {}
}

function initUserPlaylist() {
  const saved = localStorage.getItem(KEY_PLAYLIST);
  let parsed = null;
  try { if (saved) parsed = JSON.parse(saved); } catch (e) {}
  if (Array.isArray(parsed) && parsed.length > 0) {
    userPlaylist = parsed.filter(id => MUSIC_TRACKS.some(t => t.id === id));
  }
  if (!userPlaylist || userPlaylist.length === 0) {
    userPlaylist = MUSIC_TRACKS.map(t => t.id);
  }
}
initUserPlaylist();

function saveUserPlaylist(list) {
  userPlaylist = list && list.length ? list : (MUSIC_TRACKS.length ? [MUSIC_TRACKS[0].id] : []);
  try { localStorage.setItem(KEY_PLAYLIST, JSON.stringify(userPlaylist)); } catch (e) {}
}

/**
 * Tự động đồng bộ toàn bộ file nhạc từ thư mục /music theo thời gian thực.
 * Khi Dev merge bài mới vào folder music/ và deploy, tất cả người chơi
 * đều tự động nhận và phát các bài mới mà không cần thao tác gì!
 */
async function syncMusicTracks(showToast = false) {
  try {
    let list = null;
    // 1. Thử lấy danh sách động từ API của máy chủ
    try {
      const res = await fetch('/api/tracks?t=' + Date.now());
      if (res.ok) {
        const data = await res.json();
        if (data && Array.isArray(data.tracks) && data.tracks.length > 0) {
          list = data.tracks;
        }
      }
    } catch (e) {}

    // 2. Nếu không có API (mở file tĩnh), đọc file music-list.json được tự động sinh
    if (!list) {
      try {
        const res2 = await fetch('music-list.json?t=' + Date.now());
        if (res2.ok) {
          const data2 = await res2.json();
          if (Array.isArray(data2) && data2.length > 0) list = data2;
        }
      } catch (e) {}
    }

    if (list && list.length > 0) {
      MUSIC_TRACKS = list.map((item, idx) => ({
        id: 'track_' + encodeURIComponent(item.file || ('idx_' + idx)),
        title: item.title || (item.file ? item.file.replace(/\.[^/.]+$/, '') : ('Bài hát ' + (idx + 1))),
        file: item.file,
        style: item.style || 'Nhạc /music',
        src: item.src ? item.src : getTrackSrc(item),
        isFile: true
      }));

      const seenSet = getSeenTracks();
      const isFirstSession = !localStorage.getItem(KEY_PLAYLIST);

      if (isFirstSession) {
        // Lần đầu vào game: Kích hoạt toàn bộ tất cả bài hát từ thư mục music/
        userPlaylist = MUSIC_TRACKS.map(t => t.id);
        MUSIC_TRACKS.forEach(t => seenSet.add(t.id));
      } else {
        // Người chơi cũ: Bất kỳ bài mới nào vừa được merge/deploy lên server
        // sẽ tự động được thêm vào Playlist chơi ngay lập tức!
        for (const t of MUSIC_TRACKS) {
          if (!seenSet.has(t.id)) {
            if (!userPlaylist.includes(t.id)) {
              userPlaylist.push(t.id);
            }
            seenSet.add(t.id);
          }
        }
      }

      saveSeenTracks(seenSet);
      saveUserPlaylist(userPlaylist);

      if (!currentTrack || !MUSIC_TRACKS.some(t => t.id === currentTrack.id)) {
        currentTrack = MUSIC_TRACKS[0];
      }

      if (typeof updatePlaylistUI === 'function') updatePlaylistUI();

      if (showToast && typeof rawToast === 'function') {
        rawToast(`🎵 Đã cập nhật ${MUSIC_TRACKS.length} bài hát từ folder music/!`);
      }
    }
  } catch (err) {
    console.warn('Lỗi khi đồng bộ nhạc:', err);
  }
}
syncMusicTracks();

const bgm = new Audio();
bgm.loop = false;
bgm.preload = 'auto';
let bgmOk = true;

bgm.addEventListener('error', (e) => {
  bgmOk = false;
  console.warn('Không tải được bài nhạc:', bgm.src, e);
  if (currentTrack && bgm.dataset.triedAlt !== '1') {
    bgm.dataset.triedAlt = '1';
    const alt = getAltTrackSrc(currentTrack);
    console.log('Thử đường dẫn nhạc dự phòng:', alt);
    bgm.src = alt;
    bgm.load();
    bgm.play().catch(() => {});
  }
});

// Tự động chuyển sang bài tiếp theo trong Playlist khi bài phát hết
bgm.addEventListener('ended', () => {
  bgmNext(true);
});

let currentPlaylistIdx = 0;
let currentTrack = MUSIC_TRACKS[0];
let isBgmPlaying = false;
let previewAudio = null;
let previewingTrackId = null;

function applyVolume() {
  const vol = clamp(BGM_MAX * (typeof SET !== 'undefined' ? SET.music : 60) / 100, 0, 1);
  bgm.volume = vol;
  if (previewAudio) previewAudio.volume = vol;
  if (master && typeof SET !== 'undefined') master.gain.value = 0.42 * SET.sfx / 100;
}
applyVolume();

function getActivePlaylistTracks() {
  const valid = MUSIC_TRACKS.filter(t => userPlaylist.includes(t.id));
  return valid.length ? valid : (MUSIC_TRACKS.length ? MUSIC_TRACKS : [MUSIC_TRACKS[0]]);
}

function bgmPlay() {
  if (muted || (typeof SET !== 'undefined' && SET.music <= 0)) return;
  const list = getActivePlaylistTracks();
  if (currentPlaylistIdx >= list.length) currentPlaylistIdx = 0;
  currentTrack = list[currentPlaylistIdx];

  isBgmPlaying = true;
  stopPreview();

  if (currentTrack) {
    const primarySrc = currentTrack.src || getTrackSrc(currentTrack);
    const fallbackSrc = getAltTrackSrc(currentTrack);

    if (bgm.dataset.trackId !== currentTrack.id) {
      bgm.src = primarySrc;
      bgm.dataset.trackId = currentTrack.id;
      bgm.dataset.triedAlt = '0';
      bgm.load();
    }
    const p = bgm.play();
    if (p && p.catch) {
      p.catch(err => {
        console.warn('bgm.play error, thử fallback:', err);
        if (bgm.dataset.triedAlt !== '1') {
          bgm.dataset.triedAlt = '1';
          bgm.src = fallbackSrc;
          bgm.play().catch(() => {});
        }
      });
    }
  }
}

function bgmPause() {
  isBgmPlaying = false;
  bgm.pause();
}

function bgmNext(auto = false) {
  const list = getActivePlaylistTracks();
  currentPlaylistIdx++;
  // Khi hết danh sách -> Tự động quay lại bài đầu tiên (Looping playlist tuần hoàn)
  if (currentPlaylistIdx >= list.length) {
    currentPlaylistIdx = 0;
  }

  const trk = list[currentPlaylistIdx];
  currentTrack = trk;
  isBgmPlaying = true;
  stopPreview();

  // Nếu bài kế tiếp là bài hiện tại (ví dụ người chơi chỉ chọn đúng 1 bài trong playlist)
  if (bgm.dataset.trackId === currentTrack.id) {
    bgm.currentTime = 0;
    const p = bgm.play();
    if (p && p.catch) p.catch(() => {});
  } else {
    bgm.src = currentTrack.src || getTrackSrc(currentTrack);
    bgm.dataset.trackId = currentTrack.id;
    bgm.dataset.triedAlt = '0';
    bgm.load();
    const p = bgm.play();
    if (p && p.catch) {
      p.catch(() => {
        bgm.src = getAltTrackSrc(currentTrack);
        bgm.play().catch(() => {});
      });
    }
  }

  const info = `${trk.title} (${currentPlaylistIdx + 1}/${list.length})`;
  if (typeof rawToast === 'function') {
    rawToast(`🎵 ${auto ? 'Bài tiếp theo' : 'Đổi bài'}: ${info}`);
  }
}

function bgmPrev() {
  const list = getActivePlaylistTracks();
  currentPlaylistIdx--;
  if (currentPlaylistIdx < 0) {
    currentPlaylistIdx = list.length - 1;
  }

  const trk = list[currentPlaylistIdx];
  currentTrack = trk;
  isBgmPlaying = true;
  stopPreview();

  if (bgm.dataset.trackId === currentTrack.id) {
    bgm.currentTime = 0;
    const p = bgm.play();
    if (p && p.catch) p.catch(() => {});
  } else {
    bgm.src = currentTrack.src || getTrackSrc(currentTrack);
    bgm.dataset.trackId = currentTrack.id;
    bgm.dataset.triedAlt = '0';
    bgm.load();
    const p = bgm.play();
    if (p && p.catch) {
      p.catch(() => {
        bgm.src = getAltTrackSrc(currentTrack);
        bgm.play().catch(() => {});
      });
    }
  }

  const info = `${trk.title} (${currentPlaylistIdx + 1}/${list.length})`;
  if (typeof rawToast === 'function') {
    rawToast(`🎵 Bài trước: ${info}`);
  }
}

function stopPreview() {
  if (previewAudio) {
    previewAudio.pause();
    previewAudio = null;
  }
  previewingTrackId = null;
  if (typeof updatePlaylistUI === 'function') updatePlaylistUI();
}

function previewTrack(id) {
  audio();
  if (AC && AC.state === 'suspended') AC.resume();
  if (previewingTrackId === id) {
    stopPreview();
    return;
  }
  stopPreview();
  bgmPause();

  const trk = MUSIC_TRACKS.find(t => t.id === id);
  if (!trk) return;

  previewingTrackId = id;
  const primarySrc = trk.src || getTrackSrc(trk);
  const fallbackSrc = getAltTrackSrc(trk);

  previewAudio = new Audio(primarySrc);
  previewAudio.volume = clamp(BGM_MAX * (typeof SET !== 'undefined' ? SET.music : 60) / 100, 0, 1);

  let triedAlt = false;
  previewAudio.addEventListener('error', (e) => {
    if (!triedAlt && primarySrc !== fallbackSrc) {
      triedAlt = true;
      console.warn('Preview fallback URL:', fallbackSrc);
      previewAudio.src = fallbackSrc;
      previewAudio.load();
      previewAudio.play().catch(err => console.warn('Cả 2 đường dẫn nhạc đều lỗi:', err));
    }
  });

  const p = previewAudio.play();
  if (p && p.catch) {
    p.catch(err => {
      console.warn('Không thể tự phát preview:', err);
      if (!triedAlt) {
        triedAlt = true;
        previewAudio.src = fallbackSrc;
        previewAudio.play().catch(() => {});
      }
    });
  }
  previewAudio.onended = () => stopPreview();

  if (typeof updatePlaylistUI === 'function') updatePlaylistUI();
}

function music(dt = 0.016) {
  // Nhạc nền hiện được phát 100% bằng file audio thực tế trong /music
}
