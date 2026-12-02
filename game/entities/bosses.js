/* ==========================================================================
   ReChoice - js/entities/bosses.js
   Hành vi Trí tuệ Nhân tạo (AI) và Cơ chế 10 Trùm Cuối (Bosses) Đặc biệt
   ========================================================================== */
'use strict';

const angTo = (x, z, s) => Math.atan2(s.pos.x - x, s.pos.z - z);
function spray(x, z, n, spd, off = 0, size = 1, kind = null, col = null) {
  for (let k = 0; k < n; k++) {
    const c = Array.isArray(col) ? col[k % col.length] : col;
    const kd = Array.isArray(kind) ? kind[k % kind.length] : kind;
    fireE(x, z, off + k * TAU / n, spd, size, kd, c);
  }
}
function fan(x, z, a, n, spread, spd, size = 1, kind = null, col = null) {
  for (let k = 0; k < n; k++) {
    const c = Array.isArray(col) ? col[k % col.length] : col;
    const kd = Array.isArray(kind) ? kind[k % kind.length] : kind;
    fireE(x, z, a + (n > 1 ? (k / (n - 1) - 0.5) * spread : 0), spd, size, kd, c);
  }
}
function laserAt(x, z, s, w, warn, fire, col, dmg) { const a = angTo(x, z, s); fireLaserRay(x, z, a, 70, w, warn, fire, col, dmg); }
function fireLaserRay(x, z, a, len, w, warn, fire, col, dmg) {
  const x2 = x + Math.sin(a) * len, z2 = z + Math.cos(a) * len;
  rawBeam(x, z, x2, z2, w, warn, fire, col, dmg);
  if (typeof q === 'function') q(['L', r2(x), r2(z), r2(x2), r2(z2), r2(w), r2(warn), r2(fire), col]);
  if (typeof isHost === 'function' && isHost()) sfx.warn();
}
function queueBossSkill(e, delay, fn) {
  if (!e.skillQ) e.skillQ = [];
  e.skillQ.push({ t: delay, fn });
}
function tickBossSkillQ(e, dt) {
  if (!e.skillQ || !e.skillQ.length) return;
  for (let i = e.skillQ.length - 1; i >= 0; i--) {
    e.skillQ[i].t -= dt;
    if (e.skillQ[i].t <= 0) {
      const item = e.skillQ.splice(i, 1)[0];
      if (!e.dead && state === 'play') item.fn();
    }
  }
}
function shock(x, z, spd, maxR, dmg, col) { shocks.push({ x, z, r: 0, spd, maxR, dmg, hit: new Set() }); rawShock(x, z, spd, maxR, col); if (typeof q === 'function') q(['W', r2(x), r2(z), r2(spd), r2(maxR), col]); }
function markShip(s, dur) { rawMark(s.id, dur); if (typeof q === 'function') q(['mk', s.id, r2(dur)]); }
function toast(s, txt) { if (s.local) rawToast(txt); else if (typeof q === 'function') q(['to', s.id, txt]); }
function segDist(px, pz, x1, z1, x2, z2) { const dx = x2 - x1, dz = z2 - z1, l2 = dx * dx + dz * dz || 1; let t = ((px - x1) * dx + (pz - z1) * dz) / l2; t = clamp(t, 0, 1); const ex = x1 + dx * t - px, ez = z1 + dz * t - pz; return Math.sqrt(ex * ex + ez * ez); }
function moveTo(e, x, z, k) { e.m.position.x += (x - e.m.position.x) * k; e.m.position.z += (z - e.m.position.z) * k; }
function enemyDmg(base) {
  const gDmgMul = (typeof G !== 'undefined' && G && G.mods && G.mods.enemyDmgMul) ? G.mods.enemyDmgMul : 1;
  return base * (1 + 0.04 * (G ? G.wave : 1)) * (typeof diffCfg === 'function' ? diffCfg().dmgMul : 1) * gDmgMul;
}
function silentKill(e, fx = true) { if (e.dead) return; e.dead = true; e.silent = true; if (fx) deathFx(e.m.position.x, e.m.position.y, e.m.position.z, e.t.col, 0.8); }

function spawnBee(q, slot) {
  const a = G.time * 1.5 + slot * TAU / 6;
  const b = spawnEnemy('bee', q.m.position.x + Math.cos(a) * 3.8, q.m.position.z + Math.sin(a) * 3.8, 0.5, { owner: q, slot });
  q.bees[slot] = b;
  return b;
}

function summonNotes(o) {
  const n = o.hp < o.max * 0.5 ? 4 : 3;
  o.notes = [];
  for (let i = 0; i < n; i++) {
    const a = i * TAU / n;
    o.notes.push(spawnEnemy('note', Math.cos(a) * 11, Math.sin(a) * 11, 0.7, { owner: o, idx: i, n, lzT: 2 + i * 0.9, a: i }));
  }
  o.summoned = true;
  o.vuln = 0;
  o.st = 0;
  banner('NỐT NHẠC XUẤT HIỆN', 'Phá hết nốt nhạc để gây sát thương');
}

function splitGolem(e) {
  const p = e.m.position.clone();
  e.dead = true; e.silent = true;
  deathFx(p.x, p.y, p.z, 0xff7a2a, 2.2); snd('big'); shake(0.8);
  banner('PHÂN RÃ!', 'Khối đá vỡ đôi');
  const ang = Math.random() * TAU;
  for (const k of [-1, 1]) {
    const lvl = e.lvl + 1, size = [1, 0.72, 0.52][lvl];
    const c = spawnEnemy('golem', p.x + Math.cos(ang) * k * 2, p.z + Math.sin(ang) * k * 2, 0.2, { lvl, size, hp: Math.max(e.max * 0.12, e.hp / 2), max: e.max / 4, stompT: 2 + Math.random() * 2, jump: 0 });
    c.r = e.t.r * size; c.spd = e.spd * 1.35; c.kx = Math.cos(ang) * k * 8; c.kz = Math.sin(ang) * k * 8;
  }
}

function getTwinReviveTime() {
  const id = typeof diffCfg === 'function' ? diffCfg().id : 'normal';
  if (id === 'nightmare') return 7;
  if (id === 'hard') return 5;
  if (id === 'endless') return 4;
  return 3;
}

function twinPrevent(e) {
  const p = e.partner;
  if (p && !p.dead && !(p.down > 0)) {
    const revSec = getTwinReviveTime();
    e.down = revSec; e.hp = 1; e.inv = true; e.st = 1;
    banner('MỘT NỬA ĐÃ VỠ', revSec + ' giây để hạ nửa còn lại!');
    deathFx(e.m.position.x, 2, e.m.position.z, e.t.col, 1.6);
    return true;
  }
  if (p && !p.dead) { p.down = 0; p.inv = false; kill(p); }
  return false;
}

function thiefRestore(e) {
  for (const [sid, id] of e.stolen) {
    const s = ships.get(sid); if (!s) continue;
    s.upg[id] = (s.upg[id] || 0) + 1;
    recalcStats(s); syncStats(s);
  }
  const isCamp = typeof isCampaignRun === 'function' && isCampaignRun();
  if (e.stolen.length) banner('LẤY LẠI NÂNG CẤP', '+' + e.stolen.length + (isCamp ? ' nâng cấp và toàn bộ vàng bị cướp' : ' nâng cấp và toàn bộ kinh nghiệm bị cướp'));
  if (e.xpStore > 0) gainXp(e.xpStore);
  e.stolen = [];
}

function thiefTouch(e, s) {
  if ((e.stealCd[s.id] || 0) > G.time) return;
  e.stealCd[s.id] = G.time + 2.5;
  const ids = Object.keys(s.upg).filter(k => s.upg[k] > 0 && k !== 'heal');
  if (!ids.length) return;
  const id = ids[Math.floor(Math.random() * ids.length)];
  s.upg[id]--; recalcStats(s); syncStats(s); e.stolen.push([s.id, id]);
  toast(s, 'BỊ CƯỚP: ' + UMAP[id].n.toUpperCase());
  snd('steal'); emit(s.pos.x, 1, s.pos.z, 0x3dff8a, 20, 7, 0.5);
}

function ghostStrike(e) {
  const s = e.markTgt; const from = e.m.position.clone();
  if (s && !s.dead) {
    const bx = s.pos.x - s.aim.x * 2.6, bz = s.pos.z - s.aim.z * 2.6;
    e.m.position.x = bx; e.m.position.z = bz;
    deathFx(from.x, 1.5, from.z, 0xb07bff, 1); deathFx(bx, 1.5, bz, 0xff6bd6, 1.4);
    // Bóng Ma tung vòng 6 lưỡi hái xoay khi hiện hình chém!
    spray(bx, bz, 6, 8.5, Math.atan2(s.pos.x - bx, s.pos.z - bz), 1.18, 'scythe', [0xd966ff, 0xff52b8]);
    for (const o of ships.values()) {
      if (o.dead) continue;
      if (Math.hypot(o.pos.x - bx, o.pos.z - bz) < 3.4) hurt(o, enemyDmg(28));
    }
    ring(bx, bz, 0xff2a4a, 7, 0.4); snd('big'); shake(0.8);
  }
  e.expose = 2.6; e.a = 1;
}

function mineBoom(e) {
  if (e.dead) return;
  const p = e.m.position; e.dead = true; e.silent = true;
  deathFx(p.x, 0.5, p.z, 0xff3355, 1.3);
  // Mìn đuôi Rồng Plasma nổ tung ra hỏa tiễn & lửa plasma rồng rực rỡ!
  spray(p.x, p.z, 8, 7.5, Math.random(), 1.05, ['missile', 'flame'], [0xff3fd0, 0xffb833]);
  shock(p.x, p.z, 9, 3.5, enemyDmg(14), 0xff3355);
  snd('kill');
}

const AI = {
  queen(e, dt) {
    const m = e.m.position; e.tq -= dt;
    if (e.open) { if (e.tq <= 0) { e.open = 0; e.st = 0; e.tq = e.hp < e.max * 0.5 ? 4 : 5.5; } }
    else if (e.tq <= 0) {
      e.open = 1; e.st = 1; e.tq = 3.2;
      for (let i = 0; i < (e.hp < e.max * 0.5 ? 6 : 4); i++) {
        const a = Math.random() * TAU, r = rnd(5, RA - 3);
        spawnEnemy('egg', Math.cos(a) * r, Math.sin(a) * r, 0.4, { hatch: 0, owner: e });
      }
      // Nữ Hoàng Tổ Ong bắn ngòi ong vàng-đen & giọt mật tổ ong đặc trưng!
      spray(m.x, m.z, 12, 8.5, Math.random(), 1.22, ['stinger', 'orb'], [0xffd22b, 0xff8c1a]); snd('big'); shake(0.4);
    }
    e.inv = !e.open;
    e.beeT -= dt;
    if (e.beeT <= 0) { e.beeT = 6; for (let i = 0; i < 6; i++) { const b = e.bees[i]; if (!b || b.dead) { spawnBee(e, i); break; } } }
    e.ph += dt; moveTo(e, Math.cos(e.ph * 0.22) * 7, Math.sin(e.ph * 0.22) * 7, Math.min(1, dt * 0.5));
    e.st = e.open ? 1 : 0;
    G.bossInfo = e.open ? 'VỎ MỞ · BẮN NGAY!' : 'VỎ ĐANG ĐÓNG';
    return false;
  },
  bee(e, dt) {
    const q = e.owner; if (!q || q.dead) { silentKill(e); return false; }
    const a = G.time * 1.5 + e.slot * TAU / 6;
    e.m.position.x = q.m.position.x + Math.cos(a) * 3.8;
    e.m.position.z = q.m.position.z + Math.sin(a) * 3.8;
    e.m.position.y = 1.4 + Math.sin(G.time * 4 + e.slot) * 0.3;
    e.m.rotation.y = -a;
    return false;
  },
  egg(e, dt) {
    e.hatch += dt / 4; e.a = e.hatch;
    if (e.hatch >= 1) {
      const p = e.m.position; silentKill(e, false); deathFx(p.x, 0.6, p.z, 0xffe08a, 0.8);
      for (let i = 0; i < 3; i++) {
        const s = spawnEnemy('mini', p.x + rnd(-0.7, 0.7), p.z + rnd(-0.7, 0.7), 0.15);
        s.kx = rnd(-6, 6); s.kz = rnd(-6, 6);
      }
    }
    return false;
  },
  golem(e, dt, tgt, dx, dz, d) {
    e.stompT -= dt;
    const base = e.t.y * e.size;
    if (e.jump > 0) {
      e.jump -= dt; const k = 1 - e.jump / 0.75;
      e.m.position.y = base + Math.sin(k * Math.PI) * 3.4 * e.size; e.st = 1;
      if (e.jump <= 0) {
        e.st = 0; e.m.position.y = base; const p = e.m.position;
        shock(p.x, p.z, 12 + e.lvl * 2, 15 - e.lvl * 3.5, enemyDmg(18), 0xff7a2a);
        // Cự Thạch giậm đất hất văng các khối đá dung nham rực lửa xoay tròn!
        spray(p.x, p.z, Math.max(6, 10 - e.lvl * 2), 7.5 + e.lvl, Math.random(), 1.2 * e.size, 'magma', [0xff7a1a, 0xffd23a]);
        shake(0.8); snd('big'); deathFx(p.x, 0.3, p.z, 0xff9a3d, 1.2 * e.size);
      }
      return [dx / d, dz / d, e.spd * 0.5];
    }
    if (e.stompT <= 0) { e.stompT = 4.2 - e.lvl * 0.9 + rnd(0, 1); e.jump = 0.75; }
    e.m.position.y = base;
    e.m.rotation.y = Math.atan2(dx, dz);
    G.bossInfo = 'KHỐI ĐÁ: ' + enemies.filter(x => !x.dead && x.type === 'golem').length;
    return [dx / d, dz / d, e.spd];
  },
  hole(e, dt, tgt, dx, dz, d) {
    e.cyc -= dt;
    if (e.st === 0 && e.cyc <= 0) { e.st = 1; e.cyc = 3.6; banner('HỐ ĐEN THỞ RA', 'Lõi đã lộ · bắn ngay!'); sfx.warn(); }
    else if (e.st === 1 && e.cyc <= 0) { e.st = 0; e.cyc = e.hp < e.max * 0.5 ? 5.5 : 7; }
    e.inv = e.st === 0;
    if (e.st === 0) {
      e.spitT -= dt;
      // Hố Đen phun ra các quả cầu Hố Đen Mini có đĩa bồi tụ tím–xanh lơ rực sáng!
      if (e.spitT <= 0) { e.spitT = e.hp < e.max * 0.5 ? 2 : 2.7; spray(e.m.position.x, e.m.position.z, 10, 6.2, Math.random(), 1.5, 'singularity', [0xc46bff, 0x4deeff]); snd('enemyShot'); }
    }
    e.m.rotation.y += dt * (e.st ? 3 : 1);
    G.bossInfo = e.st ? 'LÕI LỘ RA' : 'ĐANG HÚT';
    return [dx / d, dz / d, e.st ? 0.4 : 1.1];
  },
  twinA(e, dt, tgt) { return AI.twin(e, dt, tgt); },
  twinB(e, dt, tgt) { return AI.twin(e, dt, tgt); },
  twin(e, dt, tgt) {
    const p = e.partner;
    if (e.lead) G.twinAng += dt * 0.16 * ((p && p.dead) || e.hp < e.max * 0.5 ? 1.35 : 1);
    const a = G.twinAng + (e.type === 'twinB' ? Math.PI : 0);
    moveTo(e, Math.cos(a) * 10, Math.sin(a) * 10, Math.min(1, dt * 2));
    if (e.down > 0) {
      e.down -= dt; e.st = 1; e.inv = true;
      if (e.down <= 0) {
        if (p && !p.dead && !(p.down > 0)) {
          e.hp = e.max; e.st = 0; e.inv = false;
          banner('HỒI SINH', 'Nửa kia hồi lại đầy máu');
          spawnFx(e.m.position.x, e.m.position.z, e.t.col, true);
        } else { e.down = 0; }
      }
      G.bossInfo = 'MỘT NỬA ĐÃ VỠ · ' + Math.max(0, e.down).toFixed(1) + 's';
      return false;
    }
    e.st = 0; e.inv = false;
    if (tgt) {
      const want = Math.atan2(tgt.pos.x - e.m.position.x, tgt.pos.z - e.m.position.z);
      let df = want - e.face; df = Math.atan2(Math.sin(df), Math.cos(df)); e.face += clamp(df, -dt * 0.58, dt * 0.58);
    }
    e.m.rotation.y = e.face;
    e.fireT -= dt;
    if (e.fireT <= 0 && tgt) {
      e.fireT = e.hp < e.max * 0.5 ? 1.7 : 2.4;
      // Gương Song Sinh bắn mảnh gương pha lê sắc lẹm theo màu Băng Bạc (twinA) & Tím Thạch Anh (twinB)!
      fan(e.m.position.x, e.m.position.z, angTo(e.m.position.x, e.m.position.z, tgt), 3, 0.5, 11, 1.25, 'crystal', e.type === 'twinA' ? 0x9ef4ff : 0xe86bff);
      snd('enemyShot');
    }
    if (!(p && p.down > 0) && !(e.down > 0)) G.bossInfo = 'BẮN VÀO MẶT TỐI';
    return false;
  },
  maestro(e, dt) {
    moveTo(e, 0, 0, Math.min(1, dt * 0.5));
    e.m.position.y = e.t.y + Math.sin(G.time * 1.5) * 0.3;
    const alive = e.notes.filter(n => !n.dead).length;
    if (e.vuln > 0) { e.vuln -= dt; e.st = 1; e.inv = false; if (e.vuln <= 0) summonNotes(e); }
    else if (!alive && e.summoned) { e.vuln = 6; e.st = 1; banner('NHẠC TẮT!', 'Bắn Nhạc Trưởng ngay'); snd('big'); }
    else { e.st = 0; e.inv = true; e.hp = Math.min(e.max, e.hp + e.max * 0.012 * dt); }
    e.beatT -= dt;
    // Nhạc Trưởng Hư Không bắn từng chuỗi Nốt Nhạc 3D (♪) & vòng sóng âm đồng điệu!
    if (e.beatT <= 0) { e.beatT = 60 / 116 * 2; e.ang += 0.45; spray(e.m.position.x, e.m.position.z, 6, 6.2, e.ang, 1.18, ['musicnote', 'ring'], NOTE_COLS); e.punch = 1; }
    e.m.rotation.y += dt * 0.2;
    G.bossInfo = e.vuln > 0 ? 'BẮN NGAY · ' + e.vuln.toFixed(1) + 's' : 'NỐT NHẠC: ' + alive;
    return false;
  },
  note(e, dt) {
    const o = e.owner; if (!o || o.dead) { silentKill(e); return false; }
    const a = G.time * 0.35 + e.idx * TAU / e.n, r = 11 + Math.sin(G.time + e.idx) * 1.5;
    e.m.position.x = o.m.position.x + Math.cos(a) * r;
    e.m.position.z = o.m.position.z + Math.sin(a) * r;
    e.m.rotation.y = -a;
    e.lzT -= dt;
    if (e.lzT <= 0) {
      e.lzT = (o.hp < o.max * 0.5 ? 2.6 : 3.6) + rnd(0, 0.6);
      const s = nearestShip(e.m.position.x, e.m.position.z);
      if (s) laserAt(e.m.position.x, e.m.position.z, s, 1.15, 1, 0.4, NOTE_COLS[e.idx % 4], enemyDmg(20));
    }
    return false;
  },
  ghost(e, dt, tgt, dx, dz, d) {
    const near = tgt ? Math.hypot(dx, dz) < 7 : false;
    const want = e.expose > 0 || e.flash > 0 || e.punch > 0.2 ? 1 : near ? 0.75 : 0.1;
    e.a += (want - e.a) * Math.min(1, dt * (want > e.a ? 12 : 2.5)); e.vis = e.a;
    if (e.expose > 0) { e.expose -= dt; e.dmgMul = 1.6; G.bossInfo = 'LỘ HÌNH · x1.6 SÁT THƯƠNG'; return [0, 0, 0]; }
    e.dmgMul = 1;
    if (e.markT > 0) { e.markT -= dt; G.bossInfo = 'ĐANG SĂN MỒI…'; if (e.markT <= 0) ghostStrike(e); return [dx / d, dz / d, e.spd * 0.3]; }
    G.bossInfo = 'TÀNG HÌNH';
    e.decoyT -= dt;
    if (e.decoyT <= 0) {
      e.decoyT = 7.5;
      for (let i = 0; i < 3; i++) {
        const a = Math.random() * TAU; spawnEnemy('decoy', e.m.position.x + Math.cos(a) * 3, e.m.position.z + Math.sin(a) * 3, 0.3, { owner: e });
      }
    }
    e.mkCd -= dt;
    if (e.mkCd <= 0) {
      const al = aliveShips();
      if (al.length) { e.mkCd = e.hp < e.max * 0.5 ? 6 : 8; e.markTgt = al[Math.floor(Math.random() * al.length)]; e.markT = 2; markShip(e.markTgt, 2); snd('warn'); }
    }
    e.wan += dt * 0.6;
    const tx = (tgt ? tgt.pos.x : 0) + Math.cos(e.wan) * 9, tz = (tgt ? tgt.pos.z : 0) + Math.sin(e.wan) * 9;
    const wx = tx - e.m.position.x, wz = tz - e.m.position.z, wd = Math.hypot(wx, wz) || 1;
    e.m.rotation.y = Math.atan2(dx, dz);
    return [wx / wd, wz / wd, e.spd];
  },
  decoy(e, dt, tgt, dx, dz, d) { e.m.rotation.y = Math.atan2(dx, dz); return [dx / d, dz / d, e.spd]; },
  thief(e, dt, tgt, dx, dz, d) {
    e.size = 1 + Math.min(0.8, e.grow); e.r = e.t.r * e.size; e.a = e.grow;
    e.fireT -= dt;
    if (e.fireT <= 0 && tgt) {
      e.fireT = 2; const n = Math.min(7, 1 + e.stolen.length);
      // Kẻ Đánh Cắp ném đồng tiền/huy hiệu vàng-ngọc bích bị cướp xoay vù vù!
      fan(e.m.position.x, e.m.position.z, angTo(e.m.position.x, e.m.position.z, tgt), n, 0.18 * n, 11, 1.18, 'coin', [0x45ff9a, 0xffe042]); snd('enemyShot');
    }
    let best = null, bd = 14 * 14;
    for (const g of GM.items) {
      if (!g.on) continue;
      const qd = (g.m.position.x - e.m.position.x) ** 2 + (g.m.position.z - e.m.position.z) ** 2;
      if (qd < bd) { bd = qd; best = g; }
    }
    G.bossInfo = 'ĐÃ CƯỚP: ' + e.stolen.length + ' NÂNG CẤP';
    if (best) {
      const gx = best.m.position.x - e.m.position.x, gz = best.m.position.z - e.m.position.z, gd = Math.hypot(gx, gz) || 1;
      e.m.rotation.y = Math.atan2(gx, gz); return [gx / gd, gz / gd, e.spd * 1.15];
    }
    e.m.rotation.y = Math.atan2(dx, dz);
    return [dx / d, dz / d, e.spd];
  },
  clock(e, dt) {
    e.m.position.x = 0; e.m.position.z = 0;
    const sp = e.hp < e.max * 0.5 ? 1.35 : 1;
    e.a += dt * 0.33 * sp; e.b -= dt * 1.05 * sp;
    for (const s of ships.values()) {
      if (s.dead) continue;
      const hd = segDist(s.pos.x, s.pos.z, 0, 0, Math.sin(e.a) * RA, Math.cos(e.a) * RA);
      const md = segDist(s.pos.x, s.pos.z, 0, 0, Math.sin(e.b) * RA, Math.cos(e.b) * RA);
      if (hd < 1.0 + 0.45 || md < 0.38 + 0.45) hurt(s, enemyDmg(18));
    }
    e.bubT -= dt;
    if (e.bubT <= 0) {
      e.bubT = 6;
      if (enemies.filter(x => !x.dead && x.type === 'bubble').length < 3) {
        const a = Math.random() * TAU, r = rnd(8, RA - 6);
        spawnEnemy('bubble', Math.cos(a) * r, Math.sin(a) * r, 0.5, { life: 10, owner: e });
      }
    }
    e.rwT -= dt;
    e.gearT = (e.gearT || 2.8) - dt;
    if (e.gearT <= 0) {
      e.gearT = e.hp < e.max * 0.5 ? 2.6 : 3.6;
      // Đồng Hồ Thời Gian phóng vòng bánh răng cơ khí xanh-vàng đồng xoay tít!
      spray(0, 0, 8, 7.2, e.a, 1.22, 'gear', [0x6ef0ff, 0xffd24d]);
      snd('enemyShot');
    }
    if (e.stT > 0) { e.stT -= dt; if (e.stT <= 0) e.st = 0; }
    if (e.rwT <= 0) {
      e.rwT = 5;
      if (e.rwHp - e.hp < e.max * 0.06 && e.hp < e.rwHp) {
        e.hp = e.rwHp;
        banner('TUA NGƯỢC!', 'Sát thương chưa đủ · dồn bắn nhanh hơn');
        snd('rewind'); e.st = 1; e.stT = 0.6; ring(0, 0, 0x7ad7ff, 14, 0.8);
      }
      e.rwHp = e.hp;
    }
    const need = Math.ceil(e.hp - (e.rwHp - e.max * 0.06));
    G.bossInfo = 'TUA NGƯỢC SAU ' + Math.max(0, e.rwT).toFixed(1) + 's · ' + (need > 0 ? 'CẦN THÊM ' + need + ' SÁT THƯƠNG' : 'ĐỦ SÁT THƯƠNG');
    return false;
  },
  bubble(e, dt) { e.life -= dt; if (e.life <= 0) silentKill(e, false); return false; },
  dhead(e, dt, tgt) {
    const n = e.segs.filter(s => !s.dead).length; e.inv = n >= 5;
    let spd = e.spd;
    e.chT -= dt;
    if (e.chT <= 0 && tgt && e.wind <= 0 && e.charge <= 0) { e.wind = 0.8; e.chT = 9; e.st = 1; snd('warn'); }
    let want;
    if (e.wind > 0) {
      e.wind -= dt; spd = 2; want = tgt ? angTo(e.m.position.x, e.m.position.z, tgt) : e.dirA;
      if (e.wind <= 0) {
        e.charge = 1.1; snd('dash');
        // Rồng Plasma khạc 5 luồng cầu lửa & hỏa tiễn plasma rồng khi lao tới!
        fan(e.m.position.x, e.m.position.z, e.dirA, 5, 0.72, 11.5, 1.22, ['missile', 'flame'], [0xff3fd0, 0xffb833]);
      }
    }
    else if (e.charge > 0) { e.charge -= dt; spd = 24; want = e.dirA; if (e.charge <= 0) e.st = 0; }
    else { e.phi += dt * 0.45; const tx = Math.cos(e.phi) * 18, tz = Math.sin(e.phi * 2) * 12; want = Math.atan2(tx - e.m.position.x, tz - e.m.position.z); }
    let df = want - e.dirA; df = Math.atan2(Math.sin(df), Math.cos(df)); e.dirA += clamp(df, -dt * (e.wind > 0 ? 6 : 2.4), dt * (e.wind > 0 ? 6 : 2.4));
    const p = e.m.position; p.x += Math.sin(e.dirA) * spd * dt; p.z += Math.cos(e.dirA) * spd * dt;
    const pl = Math.hypot(p.x, p.z); if (pl > RA - 2) { p.x *= (RA - 2) / pl; p.z *= (RA - 2) / pl; e.dirA = Math.atan2(-p.x, -p.z) + rnd(-0.5, 0.5); }
    e.m.rotation.y = e.dirA; p.y = e.t.y + Math.sin(G.time * 3) * 0.2;
    const last = e.path[0]; if (!last || Math.hypot(last[0] - p.x, last[1] - p.z) > 0.25) { e.path.unshift([p.x, p.z]); if (e.path.length > 420) e.path.pop(); }

    let k = 0, acc = 0, i = 0; const alive = e.segs.filter(s => !s.dead);
    for (const sg of alive) {
      i++; const wantSeg = i * 1.25;
      while (k < e.path.length - 1) {
        const a = e.path[k], b = e.path[k + 1]; const l = Math.hypot(a[0] - b[0], a[1] - b[1]);
        if (acc + l >= wantSeg) {
          const f = (wantSeg - acc) / l;
          sg.m.position.x = a[0] + (b[0] - a[0]) * f; sg.m.position.z = a[1] + (b[1] - a[1]) * f;
          sg.m.rotation.y = Math.atan2(a[0] - b[0], a[1] - b[1]); break;
        }
        acc += l; k++;
      }
      sg.m.position.y = sg.t.y + Math.sin(G.time * 3 - i * 0.5) * 0.25;
      sg.a = 1 - i / 26; sg.size = 0.6 + 0.4 * (1 - i / 22);
    }
    e.mineT -= dt;
    if (e.mineT <= 0 && alive.length) {
      e.mineT = 2.2;
      if (enemies.filter(x => !x.dead && x.type === 'mine').length < 12) {
        const tl = alive[alive.length - 1].m.position; spawnEnemy('mine', tl.x, tl.z, 0.2, { age: 0 });
      }
    }
    G.bossInfo = e.inv ? 'ĐỐT THÂN: ' + n + ' · ĐẦU CÒN GIÁP' : 'ĐẦU RỒNG LỘ RA!';
    return false;
  },
  dseg(e, dt) { if (!e.owner || e.owner.dead) { silentKill(e); } return false; },
  mine(e, dt) {
    e.age += dt; e.st = e.age > 0.8 ? 1 : 0; const s = nearestShip(e.m.position.x, e.m.position.z);
    if (e.age > 8 || (e.st && s && Math.hypot(s.pos.x - e.m.position.x, s.pos.z - e.m.position.z) < 2.2)) mineBoom(e);
    return false;
  },
  ultimate(e, dt, tgt, dx, dz, d) {
    const uForm = typeof getUltimateForm === 'function' ? getUltimateForm() : null;
    const st = uForm ? uForm.style : 4;
    const r = e.hp / e.max, ph = r > 0.667 ? 1 : r > 0.333 ? 2 : 3;
    if (ph !== e.phase) {
      e.phase = ph; e.st = ph; e.atkT = 2.5;
      if (ph === 2) { banner('GIAI ĐOẠN 2', 'Nhạc · Bóng ma · Thời gian'); summonNotes(e); }
      if (ph === 3) { banner('GIAI ĐOẠN 3', 'Đấu trường đang thu nhỏ!'); G.shrink = true; for (const n of e.notes) if (!n.dead) silentKill(n); }
      snd('boss'); shake(1.2); deathFx(e.m.position.x, e.m.position.y, e.m.position.z, uForm ? uForm.accentCol : 0xffc04d, 2.5);
    }
    e.st = ph;
    if (e.pullT > 0) { e.pullT -= dt; e.a = 1; } else e.a = 0;
    const alive = e.notes.filter(n => !n.dead).length;
    if (ph === 2) {
      if (alive) { e.inv = true; e.hp = Math.min(e.max * 0.667, e.hp + e.max * 0.004 * dt); }
      else { e.inv = false; if (e.summoned && !e.vuln) { e.vuln = 7; } if (e.vuln > 0) { e.vuln -= dt; if (e.vuln <= 0 && e.phase === 2) summonNotes(e); } }
    } else e.inv = false;

    const p = e.m.position;
    tickBossSkillQ(e, dt);
    e.atkT -= dt;
    if (e.atkT <= 0 && tgt) {
      // Lõi Tối Thượng ưu tiên thi triển Bộ Skill Độc Quyền của Map đang diễn ra xen kẽ triệu hồi giai đoạn!
      if (Math.random() < 0.65) {
        e.skillIdx = ((e.skillIdx || 0) + 1) % 3;
        castBiomeCoreSkill(e, st, e.skillIdx, tgt, ph >= 2, uForm);
        e.atkT = ph === 3 ? 2.1 : 2.7;
      } else {
        const pick = ph === 1 ? ['eggs', 'pull', 'twin'][Math.floor(Math.random() * 3)]
          : ph === 2 ? ['decoy', 'bubble', 'twin'][Math.floor(Math.random() * 3)]
          : ['charge', 'mines', 'twin'][Math.floor(Math.random() * 3)];
        if (pick === 'eggs') { for (let i = 0; i < 4; i++) { const a = Math.random() * TAU, rr = rnd(6, RA - 3); spawnEnemy('egg', Math.cos(a) * rr, Math.sin(a) * rr, 0.4, { hatch: 0, owner: e }); } e.atkT = 3; }
        else if (pick === 'pull') { e.pullT = 3; banner('LỰC HÚT', 'Chạy ra xa!'); e.atkT = 4; }
        else if (pick === 'twin') {
          const tKind = uForm ? uForm.twinKind : 'scythe';
          const tCols = uForm ? uForm.twinCols : [0xffe445, 0x5ce6ff];
          for (let k = 0; k < 2; k++) fan(p.x, p.z, angTo(p.x, p.z, tgt) + (k ? 0.6 : -0.6), 5, 0.8, 12, 1.2, tKind, tCols[k % tCols.length]);
          e.atkT = 2.4;
        }
        else if (pick === 'decoy') { for (let i = 0; i < 3; i++) { const a = Math.random() * TAU; spawnEnemy('decoy', p.x + Math.cos(a) * 4, p.z + Math.sin(a) * 4, 0.3, { owner: e }); } e.atkT = 3.2; }
        else if (pick === 'bubble') { for (let i = 0; i < 2; i++) { const a = Math.random() * TAU, rr = rnd(6, RA - 6); spawnEnemy('bubble', Math.cos(a) * rr, Math.sin(a) * rr, 0.5, { life: 9, owner: e }); } e.atkT = 3; }
        else if (pick === 'charge') { e.charge = 1.1; e.chDir = angTo(p.x, p.z, tgt); snd('dash'); e.atkT = 2.8; }
        else if (pick === 'mines') { for (let i = 0; i < 4; i++) { const a = Math.random() * TAU, rr = rnd(3, RA - 2); spawnEnemy('mine', Math.cos(a) * rr, Math.sin(a) * rr, 0.3, { age: 0 }); } e.atkT = 2.5; }
      }
    }
    if (ph === 3) {
      e.spT -= dt;
      if (e.spT <= 0) {
        e.spT = 0.11; e.ang = (e.ang || 0) + 0.37;
        const sKinds = uForm ? uForm.spiralKinds : ['star', 'singularity'];
        const sCols = uForm ? uForm.spiralCols : [0xffe445, 0xff42b8];
        fireE(p.x, p.z, e.ang, 7.5, 1.18, sKinds[0], sCols[0]);
        fireE(p.x, p.z, e.ang + Math.PI, 7.5, 1.18, sKinds[1], sCols[1]);
      }
    }
    G.bossInfo = (e.skillName ? e.skillName + ' · ' : '') + 'GĐ ' + ph + (ph === 2 && alive ? ' · PHÁ NỐT NHẠC' : '');
    if (e.mode === 'wind') {
      e.modeT -= dt;
      if (e.modeT <= 0) { e.mode = null; e.charge = 0.85; e.chDir = Math.atan2(dx, dz); snd('dash'); }
      return [dx / (d || 1), dz / (d || 1), 0];
    }
    if (e.mode === 'spiral' || e.mode === 'foxwhip' || e.mode === 'wavepart') {
      e.modeT -= dt; e.scd -= dt;
      if (e.scd <= 0) {
        if (e.mode === 'foxwhip') {
          e.scd = 0.14; e.whipStep = (e.whipStep || 0) + 1;
          const a = (e.whipBase || Math.atan2(dx, dz)) + Math.sin(e.whipStep * 0.65) * 0.85;
          fireE(p.x, p.z, a, 11.2, 1.25, 'flame', 0xff9422);
          fireE(p.x, p.z, a + 0.14, 9.6, 1.15, 'coin', 0xffe445);
        } else if (e.mode === 'wavepart') {
          e.scd = 0.095; e.wpStep = (e.wpStep || 0) + 1;
          e.ang = (e.ang || 0) + 0.26 * Math.sin(e.wpStep * 0.28);
          for (let k = 0; k < 4; k++) fireE(p.x, p.z, e.ang + k * TAU / 4, 8.6, 1.18, k % 2 ? 'singularity' : 'star', k % 2 ? 0xff42b8 : 0xffe445);
        } else {
          e.scd = 0.08; e.ang = (e.ang || 0) + 0.32;
          const spK = uForm ? uForm.spiralKinds : ['talisman', 'orb'];
          const spC = uForm ? uForm.spiralCols : [0xff2b8a, 0xffd24d];
          for (let k = 0; k < 4; k++) fireE(p.x, p.z, e.ang + k * TAU / 4, 8.6, 1.18, spK[k % spK.length], spC[k % spC.length]);
        }
      }
      if (e.modeT <= 0) e.mode = null;
    }
    if (e.charge > 0) {
      e.charge -= dt;
      const wantY = e.chDir;
      e.m.rotation.y = lerpAngle(e.m.rotation.y, wantY, Math.min(1, dt * 12));
      e.m.rotation.x = lerpAngle(e.m.rotation.x || 0, 0.24, Math.min(1, dt * 8));
      e.m.rotation.z = lerpAngle(e.m.rotation.z || 0, 0, Math.min(1, dt * 8));
      emit(p.x, p.y - 0.5, p.z, uForm ? uForm.accentCol : 0xffc04d, 2, 4, 0.35);
      return [Math.sin(e.chDir), Math.cos(e.chDir), 20];
    }
    // Chuyển động thông minh khớp 100% với ngoại hình & thế giới của từng Map (KHÔNG xoay vòng tròn vô hồn nữa!)
    return computeCoreBiomeMove(e, dt, dx, dz, d, st, e.spd * (ph === 3 ? 1.3 : 1));
  }
};

// Quỹ đạo bay, nghiêng cánh & dáng chuyển động riêng khớp 100% với ngoại hình 5 Lõi Khu Vực!
function computeCoreBiomeMove(e, dt, dx, dz, d, style, baseSpd) {
  const m = e.m, p = m.position;
  e.mvT = (e.mvT || 0) + dt;
  const mt = e.mvT;
  const ax = dx / (d || 1), az = dz / (d || 1);
  // Vector tiếp tuyến vuông góc (bay lượn vòng quanh người chơi)
  const tx = -az, tz = ax;
  let vx = ax, vz = az, spd = baseSpd;
  let bank = 0, pitch = 0, bobY = 0;

  if (style === 0) {
    // MAP 0 (ĐỀN HAKUREI — Cánh Hạc & Âm Dương): Lượn cung bát quái uyển chuyển giữ tầm ~11m, nhấp nhô thanh thoát!
    const distErr = clamp((d - 11.5) / 6, -0.75, 0.95);
    const orbitDir = Math.sin(mt * 0.45) >= 0 ? 1 : -1;
    vx = ax * distErr + tx * orbitDir * 0.88;
    vz = az * distErr + tz * orbitDir * 0.88;
    spd = baseSpd * 1.15;
    bank = -orbitDir * 0.16;
    pitch = distErr * 0.08;
    bobY = Math.sin(mt * 2.2) * 0.48;
  } else if (style === 1) {
    // MAP 1 (HỒNG MA QUÁN — Cánh Dơi Ma Cà Rồng): Sà cánh lượn vòng săn mồi nghiêng gắt & dồn áp sát bất ngờ!
    const swoop = Math.sin(mt * 1.35);
    const distErr = clamp((d - (9.5 + swoop * 3.5)) / 5, -0.8, 1.0);
    const flank = Math.cos(mt * 0.72) >= 0 ? 1 : -1;
    vx = ax * distErr + tx * flank * 1.05;
    vz = az * distErr + tz * flank * 1.05;
    spd = baseSpd * (1.28 + Math.max(0, -swoop) * 0.35);
    bank = -flank * 0.32;
    pitch = 0.14 + Math.max(0, -swoop) * 0.12;
    bobY = Math.sin(mt * 3.6) * 0.42 - Math.max(0, -swoop) * 0.55;
  } else if (style === 2) {
    // MAP 2 (HỒ SƯƠNG TUYẾT — Cánh Băng & Bông Tuyết 6 Cánh): Trượt băng sắc nét theo 6 đỉnh lục giác rồi dừng trượt nhẹ!
    const seg = Math.floor(mt / 2.6) % 6;
    const wpA = seg * (TAU / 6) + 0.3;
    const wpR = Math.min(RA - 7, 13.5);
    const wx = Math.cos(wpA) * wpR - p.x, wz = Math.sin(wpA) * wpR - p.z;
    const wd = Math.hypot(wx, wz) || 1;
    const glide = Math.min(1, wd / 4.5);
    vx = wx / wd; vz = wz / wd;
    spd = baseSpd * (0.45 + glide * 1.35);
    const cross = ax * vz - az * vx;
    bank = clamp(cross * 0.24, -0.26, 0.26);
    pitch = glide * 0.12;
    bobY = Math.sin(mt * 2.8) * 0.22;
  } else if (style === 3) {
    // MAP 3 (RỪNG TRÚC LẠC LỐI — Cửu Vĩ Hồ Ly & Trăng Rằm): Uốn lượn hình chữ S mềm mại như hồ ly/rồng lướt gió trúc!
    const wave = Math.sin(mt * 2.1);
    const distErr = clamp((d - 10.5) / 6, -0.65, 0.95);
    vx = ax * distErr + tx * wave * 1.15;
    vz = az * distErr + tz * wave * 1.15;
    spd = baseSpd * 1.22;
    bank = -wave * 0.26;
    pitch = 0.08 + Math.abs(wave) * 0.08;
    bobY = Math.cos(mt * 2.1) * 0.38;
  } else {
    // MAP 4 (KẾT GIỚI HƯ KHÔNG — Thần Chủ Không Gian): Trôi lơ lửng không trọng lực đầy uy nghi giữ tầm 12.5m!
    const distErr = clamp((d - 12.5) / 6, -0.65, 0.85);
    const drift = Math.sin(mt * 0.55) * 0.9;
    vx = ax * distErr + tx * drift;
    vz = az * distErr + tz * drift;
    spd = baseSpd * 1.05;
    bank = -drift * 0.12;
    pitch = Math.sin(mt * 1.1) * 0.07;
    bobY = Math.sin(mt * 1.7) * 0.52;
  }

  const vl = Math.hypot(vx, vz) || 1;
  vx /= vl; vz /= vl;

  // Luôn hướng mặt/lõi uy nghi về phía người chơi, nghiêng cánh mượt theo hướng lượn!
  const faceAng = Math.atan2(dx, dz);
  m.rotation.y = lerpAngle(m.rotation.y, faceAng, Math.min(1, dt * 4.5));
  m.rotation.z = lerpAngle(m.rotation.z || 0, bank, Math.min(1, dt * 5.0));
  m.rotation.x = lerpAngle(m.rotation.x || 0, pitch, Math.min(1, dt * 5.0));
  m.position.y = e.t.y + bobY;
  return [vx, vz, spd];
}

/* ==========================================================================
   BỘ 15 CHIÊU THỨC ĐỘC QUYỀN CHO 5 LÕI KHU VỰC (3 SKILL RIÊNG MỖI MAP!)
   Lấy cảm hứng từ Touhou Project, Hades, Furi, Enter the Gungeon, Returnal!
   ========================================================================== */
function castBiomeCoreSkill(e, st, idx, tgt, enr, bForm) {
  const p = e.m.position;
  const tx = tgt ? tgt.pos.x : 0, tz = tgt ? tgt.pos.z : 0;
  const aimA = Math.atan2(tx - p.x, tz - p.z);

  if (st === 0) {
    // === MAP 0: ĐỀN HAKUREI (Reimu Fantasy Seal · Tứ Phương Phong Ấn · Kết Giới Bát Quái) ===
    if (idx === 0) {
      e.skillName = '✦ TỨ PHƯƠNG PHONG ẤN';
      const baseA = aimA + Math.PI / 4;
      for (let k = 0; k < 4; k++) {
        fireLaserRay(p.x, p.z, baseA + k * (Math.PI / 2), 48, 1.25, 1.0, 0.48, k % 2 ? 0xff2b8a : 0xffd24d, enemyDmg(18));
      }
      e.mode = 'spiral'; e.modeT = 1.75; e.scd = 0;
      snd('big');
    } else if (idx === 1) {
      e.skillName = '✦ MỘNG TƯỞNG PHONG ẤN';
      // 6 Ấn Ngọc Âm Dương tỏa vòng hoa quanh Boss -> dừng báo trước 0.72s -> đồng loạt nổ bùa Ofuda nhắm người chơi!
      const cnt = enr ? 8 : 6;
      const off = Math.random() * TAU;
      for (let k = 0; k < cnt; k++) {
        const a = off + (k / cnt) * TAU;
        const ox = clamp(p.x + Math.cos(a) * 6.2, -(RA - 2), RA - 2);
        const oz = clamp(p.z + Math.sin(a) * 6.2, -(RA - 2), RA - 2);
        ring(ox, oz, k % 2 ? 0xff2b8a : 0xffd24d, 3.0, 0.72);
        queueBossSkill(e, 0.72, () => {
          const curT = nearestShip(ox, oz);
          const aa = curT ? Math.atan2(curT.pos.x - ox, curT.pos.z - oz) : a;
          fan(ox, oz, aa, enr ? 3 : 2, 0.28, 10.8, 1.2, 'talisman', [0xff2b8a, 0xffd24d]);
          fireE(ox, oz, aa, 8.2, 1.35, 'orb', 0xfff0f6);
          snd('enemyShot');
        });
      }
      snd('warn');
    } else {
      e.skillName = '✦ KẾT GIỚI BÁT QUÁI';
      shock(p.x, p.z, 13, 18, enemyDmg(16), 0xffd24d);
      const n = enr ? 20 : 14, off = Math.random() * TAU;
      spray(p.x, p.z, n, 9.6, off, 1.2, ['talisman', 'orb'], [0xff2b8a, 0xffd24d]);
      queueBossSkill(e, 0.42, () => {
        spray(p.x, p.z, n, 7.6, off + Math.PI / n, 1.18, 'star', [0xffd24d, 0xfff0f6]);
        snd('enemyShot');
      });
      G.shake = 0.45; snd('big');
    }
  } else if (st === 1) {
    // === MAP 1: HỒNG MA QUÁN (Sakuya Thế Giới Ngưng Đọng · Remilia Lưỡi Hái Đôi · Bánh Răng Trăng Máu) ===
    if (idx === 0) {
      e.skillName = '✦ THẾ GIỚI NGƯNG ĐỌNG';
      // Chiêu thương hiệu Sakuya: Bao vây vòng phi đao cách người chơi 9.5m -> ngưng đọng 0.92s -> phóng ập vào tâm!
      const cx = clamp(tx, -(RA - 5), RA - 5), cz = clamp(tz, -(RA - 5), RA - 5);
      const n = enr ? 14 : 10, rad = 9.5, off = Math.random() * TAU;
      ring(cx, cz, 0xffcf33, rad * 2, 0.92);
      for (let k = 0; k < n; k++) {
        const a = off + (k / n) * TAU;
        const kx = clamp(cx + Math.cos(a) * rad, -(RA - 1.5), RA - 1.5);
        const kz = clamp(cz + Math.sin(a) * rad, -(RA - 1.5), RA - 1.5);
        ring(kx, kz, 0xff3b5c, 2.0, 0.92);
        queueBossSkill(e, 0.92, () => {
          const inA = Math.atan2(cx - kx, cz - kz);
          fireE(kx, kz, inA, 11.5, 1.22, 'needle', k % 2 ? 0xffcf33 : 0xffffff);
        });
      }
      queueBossSkill(e, 0.92, () => { snd('big'); G.shake = 0.35; });
      snd('warn');
    } else if (idx === 1) {
      e.skillName = '✦ HUYẾT NGUYỆT LƯỠI HÁI';
      // Ma cà rồng lao sà 2 nhịp liên tiếp, vung quạt lưỡi hái đỏ mỗi lần vồ!
      e.mode = 'wind'; e.modeT = 0.55; e.comboLeft = enr ? 2 : 1;
      fan(p.x, p.z, aimA, 5, 0.95, 9.8, 1.22, 'scythe', [0xff3858, 0xffcf33]);
      snd('warn');
    } else {
      e.skillName = '✦ BÁNH RĂNG TRĂNG MÁU';
      const n = enr ? 14 : 10, off = Math.random() * TAU;
      spray(p.x, p.z, n, 7.2, off, 1.26, 'gear', [0xffcf33, 0xff3b5c]);
      queueBossSkill(e, 0.38, () => {
        const curT = nearestShip(p.x, p.z);
        const a2 = curT ? Math.atan2(curT.pos.x - p.x, curT.pos.z - p.z) : aimA;
        fan(p.x, p.z, a2, 7, 1.05, 11.2, 1.18, 'needle', [0xffcf33, 0xffffff]);
        snd('enemyShot');
      });
      G.shake = 0.35; snd('big');
    }
  } else if (st === 2) {
    // === MAP 2: HỒ SƯƠNG TUYẾT (Bông Tuyết Vỡ 6 Cánh · Cực Quang Cắt Băng · Bão Tuyết Đóng Băng) ===
    if (idx === 0) {
      e.skillName = '✦ BÔNG TUYẾT LỤC GIÁC';
      // 6 Khối Băng Lớn tỏa 6 hướng lục giác -> sau 0.68s vỡ bung thành 6 bông tuyết pha lê con rực sáng!
      const off = Math.random() * TAU;
      for (let k = 0; k < 6; k++) {
        const a = off + (k / 6) * TAU;
        fireE(p.x, p.z, a, 9.5, 1.45, 'crystal', 0xb8f4ff);
        const sx = clamp(p.x + Math.sin(a) * 6.8, -(RA - 2), RA - 2);
        const sz = clamp(p.z + Math.cos(a) * 6.8, -(RA - 2), RA - 2);
        ring(sx, sz, 0xff3d9e, 2.8, 0.68);
        queueBossSkill(e, 0.68, () => {
          spray(sx, sz, 6, 8.2, a, 1.15, ['crystal', 'star'], [0xff3d9e, 0xffe44d]);
          snd('enemyShot');
        });
      }
      snd('big');
    } else if (idx === 1) {
      e.skillName = '✦ CỰC QUANG CẮT BĂNG';
      // 3 Tia Cực Quang chéo khóa góc (báo trước 1.05s rõ ràng để lách!) + trượt băng đổi vị trí
      for (const da of [-0.42, 0, 0.42]) {
        fireLaserRay(p.x, p.z, aimA + da, 52, 1.25, 1.05, 0.45, da === 0 ? 0xff3d9e : 0x5ce6ff, enemyDmg(19));
      }
      queueBossSkill(e, 0.6, () => {
        spray(p.x, p.z, 12, 8.6, aimA, 1.16, 'star', [0xff3d9e, 0xb8f4ff]);
      });
    } else {
      e.skillName = '✦ BÃO TUYẾT ĐÓNG BĂNG';
      // Thả 2 vùng băng làm chậm (tối đa 3 vùng) + 3 đợt sóng bông tuyết liên hoàn!
      if (enemies.filter(x => !x.dead && x.type === 'bubble').length < 3) {
        for (let i = 0; i < 2; i++) {
          const ba = aimA + (i ? 0.9 : -0.9);
          const bx = clamp(p.x + Math.sin(ba) * 10, -(RA - 5), RA - 5);
          const bz = clamp(p.z + Math.cos(ba) * 10, -(RA - 5), RA - 5);
          spawnEnemy('bubble', bx, bz, 0.5, { life: 7.5, owner: e });
        }
      }
      for (let w = 0; w < 3; w++) {
        queueBossSkill(e, w * 0.32, () => {
          spray(p.x, p.z, enr ? 16 : 12, 7.8 + w * 1.4, aimA + w * 0.28, 1.18, w === 2 ? 'ring' : 'crystal', [0xff3d9e, 0xffe44d, 0xb8f4ff]);
          snd('enemyShot');
        });
      }
      snd('big');
    }
  } else if (st === 3) {
    // === MAP 3: RỪNG TRÚC LẠC LỐI (Hồ Ly Cửu Vĩ Hỏa · Hỏa Ngục Trúc Lâm · Trăng Rằm Lạc Lối) ===
    if (idx === 0) {
      e.skillName = '✦ HỒ LY CỬU VĨ HỎA';
      // Quất dải roi lửa Hồ Ly uốn sóng 9 nhịp liên tiếp quét ngang màn hình!
      e.mode = 'foxwhip'; e.modeT = 1.65; e.scd = 0; e.whipBase = aimA; e.whipStep = 0;
      snd('big');
    } else if (idx === 1) {
      e.skillName = '✦ HỎA NGỤC TRÚC LÂM';
      // Đánh dấu 4–5 vòng lửa trên sàn quanh người chơi (0.95s báo trước) -> phun trào sóng xung kích + lửa hồ ly!
      const spots = enr ? 5 : 4;
      for (let k = 0; k < spots; k++) {
        const a = (k / spots) * TAU + Math.random() * 0.5;
        const rad = k === 0 ? 1.5 : rnd(5.5, 11.5);
        const mx = clamp(tx + Math.cos(a) * rad, -(RA - 3), RA - 3);
        const mz = clamp(tz + Math.sin(a) * rad, -(RA - 3), RA - 3);
        ring(mx, mz, 0xff9422, 4.4, 0.95);
        queueBossSkill(e, 0.95, () => {
          shock(mx, mz, 10, 4.6, enemyDmg(15), 0xff9422);
          spray(mx, mz, 6, 8.2, Math.random(), 1.16, ['flame', 'coin'], [0xff9422, 0xffe445]);
          snd('kill');
        });
      }
      snd('warn');
    } else {
      e.skillName = '✦ TRĂNG RẰM LẠC LỐI';
      // Triệu hồi 2–3 ảo ảnh Rừng Trúc + xả chuỗi đồng vàng & lửa rằm!
      const cnt = enr ? 3 : 2;
      for (let i = 0; i < cnt; i++) {
        const a = (i / cnt) * TAU + Math.random();
        spawnEnemy('decoy', clamp(p.x + Math.cos(a) * 5, -(RA - 3), RA - 3), clamp(p.z + Math.sin(a) * 5, -(RA - 3), RA - 3), 0.35, { owner: e });
      }
      spray(p.x, p.z, enr ? 18 : 14, 8.8, aimA, 1.2, ['coin', 'flame'], [0xffe445, 0xff9422]);
      snd('big');
    }
  } else {
    // === MAP 4: KẾT GIỚI HƯ KHÔNG (Khe Nứt Yukari · Lực Hút Hư Không · Biên Giới Sóng & Hạt!) ===
    if (idx === 0) {
      e.skillName = '✦ KHE NỨT YUKARI';
      // Xé 3–4 Khe Nứt Không Gian ở vòng ngoài (báo trước 0.88s) -> bắn lưỡi hái & sao vàng hội tụ xuyên đấu trường!
      const rifts = enr ? 4 : 3;
      const off = Math.random() * TAU;
      for (let k = 0; k < rifts; k++) {
        const a = off + (k / rifts) * TAU;
        const rx = Math.cos(a) * (RA - 4.5), rz = Math.sin(a) * (RA - 4.5);
        ring(rx, rz, 0xd946ef, 4.8, 0.88);
        queueBossSkill(e, 0.88, () => {
          const curT = nearestShip(rx, rz);
          const aa = curT ? Math.atan2(curT.pos.x - rx, curT.pos.z - rz) : Math.atan2(-rx, -rz);
          fan(rx, rz, aa, enr ? 5 : 4, 0.55, 11.2, 1.2, ['scythe', 'star'], [0xffe445, 0xff42b8]);
          snd('enemyShot');
        });
      }
      snd('warn');
    } else if (idx === 1) {
      e.skillName = '✦ LỰC HÚT HƯ KHÔNG';
      // Kéo trọng lực 2.5s + xả 2 đợt hố đen mini xoay ngược chiều!
      e.pullT = 2.5;
      ring(p.x, p.z, 0xd946ef, 12, 0.6);
      spray(p.x, p.z, enr ? 14 : 10, 6.8, Math.random(), 1.32, 'singularity', [0xffe445, 0xff42b8]);
      queueBossSkill(e, 0.75, () => {
        spray(p.x, p.z, enr ? 14 : 10, 7.6, Math.random(), 1.22, 'star', [0x5ce6ff, 0xffe445]);
        snd('enemyShot');
      });
      snd('big');
    } else {
      e.skillName = '✦ BIÊN GIỚI SÓNG & HẠT';
      // Dịch chuyển qua khe nứt sang góc thoáng rồi kích hoạt xoáy đạn Toán Học huyền thoại của Yukari!
      const ox = p.x, oz = p.z;
      const wa = Math.atan2(p.x - tx, p.z - tz) + Math.PI + rnd(-0.7, 0.7);
      const wr = Math.min(RA - 5, 13.5);
      p.x = clamp(tx + Math.sin(wa) * wr, -(RA - 4), RA - 4);
      p.z = clamp(tz + Math.cos(wa) * wr, -(RA - 4), RA - 4);
      ring(ox, oz, 0xd946ef, 6, 0.4); ring(p.x, p.z, 0xffe445, 6.5, 0.45);
      e.mode = 'wavepart'; e.modeT = 2.1; e.scd = 0; e.wpStep = 0; e.ang = Math.random() * TAU;
      snd('dash'); G.shake = 0.4;
    }
  }
}

function bossAI(e, dt, dx, dz, d) {
  const m = e.m, p = m.position, enr = e.hp < e.max * 0.5;
  const bForm = typeof getUltimateForm === 'function' ? getUltimateForm() : null;
  const st = bForm ? bForm.style : 4;
  const fxCol = bForm ? bForm.accentCol : 0xff3fa4;
  const ax = dx / (d || 1), az = dz / (d || 1), spd = e.spd * (enr ? 1.25 : 1);

  tickBossSkillQ(e, dt);
  if (e.pullT > 0) { e.pullT -= dt; e.a = 1; } else e.a = 0;
  if (e.skillName) G.bossInfo = e.skillName;

  if (e.mode === 'wind') {
    e.modeT -= dt; e.flash = 0.05;
    m.rotation.y = lerpAngle(m.rotation.y, Math.atan2(dx, dz), Math.min(1, dt * 8));
    m.rotation.x = lerpAngle(m.rotation.x || 0, -0.22, Math.min(1, dt * 7));
    m.position.y = e.t.y + 0.65;
    if (Math.random() < 0.6) emit(p.x, p.y - 0.3, p.z, fxCol, 2, 6, 0.4);
    if (e.modeT <= 0) {
      e.mode = 'charge'; e.modeT = st === 1 ? 0.62 : 0.75;
      e.cx = ax; e.cz = az; G.shake = 0.45; snd('dash');
    }
    return [ax, az, 0];
  }
  if (e.mode === 'charge') {
    e.modeT -= dt;
    const chSpd = st === 1 ? 26 : 23;
    e.vx = e.cx * chSpd; e.vz = e.cz * chSpd;
    if (e.modeT <= 0) {
      const finKind = st === 1 ? 'scythe' : (bForm ? bForm.twinKind : 'star');
      const finCols = bForm ? bForm.twinCols : [0xffe445, 0xff42b8];
      fan(p.x, p.z, Math.atan2(e.cx, e.cz), 5, 0.9, 10.5, 1.18, finKind, finCols);
      if (e.comboLeft > 0) {
        e.comboLeft--;
        e.mode = 'wind'; e.modeT = 0.38;
      } else {
        e.mode = null;
      }
    }
    m.rotation.y = lerpAngle(m.rotation.y, Math.atan2(e.cx, e.cz), Math.min(1, dt * 12));
    m.rotation.x = lerpAngle(m.rotation.x || 0, 0.28, Math.min(1, dt * 10));
    m.rotation.z = lerpAngle(m.rotation.z || 0, 0, Math.min(1, dt * 10));
    m.position.y = e.t.y - (st === 1 ? 0.65 : 0.25);
    emit(p.x, p.y - 0.5, p.z, fxCol, 3, 4, 0.38);
    return [e.cx, e.cz, chSpd];
  }
  if (e.mode === 'spiral') {
    e.modeT -= dt; e.scd -= dt;
    if (e.scd <= 0) {
      e.scd = enr ? 0.065 : 0.085; e.ang += 0.32;
      const arms = enr ? 4 : 3;
      const spK = bForm ? bForm.spiralKinds : ['talisman', 'orb'];
      const spC = bForm ? bForm.spiralCols : [0xff2b8a, 0xffd24d];
      for (let k = 0; k < arms; k++) fireE(p.x, p.z, e.ang + k * TAU / arms, 8.6, 1.18, spK[k % spK.length], spC[k % spC.length]);
    }
    if (e.modeT <= 0) e.mode = null;
    return computeCoreBiomeMove(e, dt, dx, dz, d, st, spd * 0.45);
  }
  if (e.mode === 'foxwhip') {
    // Map 3 (Rừng Trúc): Quất dải roi lửa Hồ Ly uốn sóng sin quét ngang sân!
    e.modeT -= dt; e.scd -= dt;
    if (e.scd <= 0) {
      e.scd = enr ? 0.13 : 0.16;
      e.whipStep = (e.whipStep || 0) + 1;
      const sweep = Math.sin(e.whipStep * 0.65) * 0.85;
      const a = (e.whipBase || Math.atan2(dx, dz)) + sweep;
      fireE(p.x, p.z, a, 11.2, 1.25, 'flame', 0xff9422);
      fireE(p.x, p.z, a + 0.14, 9.6, 1.15, 'coin', 0xffe445);
      fireE(p.x, p.z, a - 0.14, 9.6, 1.15, 'flame', 0xff4f9a);
      snd('enemyShot');
    }
    if (e.modeT <= 0) e.mode = null;
    return computeCoreBiomeMove(e, dt, dx, dz, d, st, spd * 0.6);
  }
  if (e.mode === 'wavepart') {
    // Map 4 (Kết Giới): Xoáy Danmaku "Biên Giới Sóng & Hạt" nổi tiếng của Yukari!
    e.modeT -= dt; e.scd -= dt;
    if (e.scd <= 0) {
      e.scd = enr ? 0.085 : 0.105;
      e.wpStep = (e.wpStep || 0) + 1;
      e.ang += 0.26 * Math.sin(e.wpStep * 0.28);
      const arms = enr ? 5 : 4;
      for (let k = 0; k < arms; k++) {
        fireE(p.x, p.z, e.ang + k * TAU / arms, 8.6, 1.18, k % 2 ? 'singularity' : 'star', k % 2 ? 0xff42b8 : 0xffe445);
      }
    }
    if (e.modeT <= 0) e.mode = null;
    return computeCoreBiomeMove(e, dt, dx, dz, d, st, spd * 0.35);
  }

  e.atkT -= dt;
  if (e.atkT <= 0 && state === 'play') {
    const tgt = nearestShip(p.x, p.z);
    // Luân phiên mượt giữa 3 chiêu thức độc quyền của Map hiện tại (không trùng lặp nhàm chán!)
    e.skillIdx = (e.skillIdx === undefined) ? Math.floor(Math.random() * 3) : ((e.skillIdx + 1) % 3);
    castBiomeCoreSkill(e, st, e.skillIdx, tgt, enr, bForm);
    e.atkT = enr ? 2.55 : 3.25;
  }
  return computeCoreBiomeMove(e, dt, dx, dz, d, st, spd);
}

function startFight(idx) {
  const [ex, ez] = edgePos(), bx = ex * 0.55, bz = ez * 0.55;
  const f = { kind: idx, parts: [] };
  G.fight = f; G.bossKind = idx;
  switch (BOSSES[idx].key) {
    case 'queen': {
      const q = spawnEnemy('queen', bx, bz, 1.4, { open: 0, tq: 4, beeT: 1, bees: [], eggT: 0 });
      f.main = q;
      for (let i = 0; i < 6; i++) spawnBee(q, i);
      break;
    }
    case 'golem': f.main = spawnEnemy('golem', bx, bz, 1.4, { lvl: 0, stompT: 3, jump: 0, size: 1 }); break;
    case 'hole': f.main = spawnEnemy('hole', 0, 0, 1.6, { cyc: 6, spitT: 2 }); break;
    case 'twins': {
      G.twinAng = Math.random() * TAU;
      const A = spawnEnemy('twinA', Math.cos(G.twinAng) * 10, Math.sin(G.twinAng) * 10, 1.4, { face: 0, fireT: 2, down: 0, preventDeath: twinPrevent });
      const B = spawnEnemy('twinB', -Math.cos(G.twinAng) * 10, -Math.sin(G.twinAng) * 10, 1.4, { face: 0, fireT: 3.1, down: 0, preventDeath: twinPrevent });
      A.partner = B; B.partner = A; A.lead = true; f.main = A; break;
    }
    case 'maestro': {
      const m = spawnEnemy('maestro', 0, 0, 1.6, { vuln: 0, beatT: 1, notes: [], summoned: false, ang: 0 });
      f.main = m; summonNotes(m); break;
    }
    case 'ghost': f.main = spawnEnemy('ghost', bx, bz, 1.4, { a: 1, expose: 0, markT: 0, mkCd: 4, decoyT: 3, wan: Math.random() * TAU }); break;
    case 'thief': f.main = spawnEnemy('thief', bx, bz, 1.4, { grow: 0, stolen: [], xpStore: 0, fireT: 2, stealCd: {} }); break;
    case 'clock': f.main = spawnEnemy('clock', 0, 0, 1.6, { a: 0, b: Math.PI, bubT: 3, rwT: 5, rwHp: 0, stT: 0 }); f.main.rwHp = f.main.hp; break;
    case 'dragon': {
      const h = spawnEnemy('dhead', ex * 0.8, ez * 0.8, 1.2, { segs: [], path: [], dirA: Math.atan2(-ex, -ez), phi: Math.random() * TAU, chT: 8, wind: 0, charge: 0, mineT: 3 });
      for (let i = 0; i < 20; i++) {
        const sg = spawnEnemy('dseg', ex * 0.8, ez * 0.8, 0.9 + i * 0.03, { owner: h, idx: i }); h.segs.push(sg);
      }
      f.main = h; break;
    }
    case 'ultimate': f.main = spawnEnemy('ultimate', 0, 0, 2, { phase: 1, atkT: 3, notes: [], summoned: false, pullT: 0, spT: 0, mineT: 3, chargeT: 6, charge: 0, a: 0 }); break;
  }
  G.boss = f.main;
  G.bossMax = enemies.filter(e => !e.dead && (e.t.boss || e.t.bar)).reduce((s, e) => s + e.max, 0) || 1;
  shake(1); addRipple(0, 0, 2);
}

function endFight() {
  const f = G.fight; G.fight = null;
  const df = typeof diffCfg === 'function' ? diffCfg() : { bossCore: true, bossClearHeal: 35, name: 'VỪA' };
  for (const e of enemies) if (!e.dead && e.t.part) silentKill(e);
  const healAmt = df.bossClearHeal !== undefined ? df.bossClearHeal : 35;
  for (const s of ships.values()) if (!s.dead) s.S.hp = Math.min(s.S.maxHp, s.S.hp + healAmt);
  G.bossKind = -1; G.boss = null; G.shrink = false;
  G.waveHadBoss = true;
  const isCamp = typeof isCampaignRun === 'function' && isCampaignRun();

  // Cơ chế Thưởng Lõi Boss: Ở Vô Tận nhận ngay nếu độ khó cho phép; ở Chiến Dịch sẽ nhận tại Trạm Nghỉ Hậu Boss!
  if (!isCamp && df.bossCore) {
    G.pendingLv++;
    setTimeout(() => {
      if (state === 'play' && typeof openLevel === 'function') openLevel();
    }, 450);
  }

  if (f && f.kind === 9) {
    G.wins++; G.score += 50000 * (typeof loopMul === 'function' ? loopMul() : 1);
    banner('CHIẾN THẮNG TUYỆT ĐỐI!', 'Lõi Hư Không Đã Vỡ · Thắng Toàn Diện!');
    snd('win');
    if (typeof q === 'function') q(['V']);
    victoryFx();
  } else if (f && f.kind >= 0) {
    const sub = isCamp
      ? 'Dọn nốt quái để vào Trạm Nghỉ Hậu Boss & Rút Gacha!'
      : (df.bossCore ? 'Chiến lợi phẩm: Chọn 1 Lõi Nâng Cấp!' : `Chế độ ${df.name}: Hạ Trùm Khủng · Không cấp Lõi!`);
    banner(BOSSES[f.kind].name.toUpperCase() + ' ĐÃ BỊ HẠ!', sub);
    snd('lvl');
  } else {
    const sub = isCamp
      ? 'Dọn nốt quái để vào Trạm Nghỉ Hậu Boss & Rút Gacha!'
      : (df.bossCore ? 'Chiến lợi phẩm: Chọn 1 Lõi Nâng Cấp!' : `Chế độ ${df.name}: Hạ Trùm Thành Công · Không cấp Lõi!`);
    banner('TRÙM ĐÃ BỊ TIÊU DIỆT!', sub);
    snd('lvl');
  }
}
