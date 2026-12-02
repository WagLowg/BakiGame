/* ==========================================================================
   ReChoice - js/systems/combat.js
   Cơ chế Chiến đấu: Va chạm, Sát thương, Tiêu diệt quái, Bắn đạn & Lướt né
   ========================================================================== */
'use strict';

const mult = () => Math.min(4, 1 + Math.floor((G ? G.combo : 0) / 10) * 0.5);
const shipHex = slot => {
  if (typeof me !== 'undefined' && me && me.slot === slot && me.colorHex) return me.colorHex;
  return typeof getShipColor === 'function' ? getShipColor(slot, slot === 0)[0] : SHIP_COLORS[slot % 4][0];
};
const pendingBoom = [];

function damage(e, amt, crit, fromItem = false) {
  if (e.dead || e.spawn > 0) return;
  if (fromItem) e.killedByShip = false;
  const p = e.m.position;
  if (e.inv) {
    rawBlockFx(p.x, p.y, p.z);
    if (typeof q === 'function') q(['bl', r2(p.x), r2(p.y), r2(p.z)]);
    return;
  }
  amt *= e.dmgMul || 1;
  e.hp -= amt; e.flash = 0.08; e.punch = 1;
  rawHitFx(p.x, p.y, p.z, e.t.col, crit, amt);
  if (typeof q === 'function') q(['hx', r2(p.x), r2(p.y), r2(p.z), e.t.col, crit ? 1 : 0, Math.round(amt)]);
  snd('hit');
  if (e.type === 'golem' && e.lvl < 2 && e.hp <= e.max / 2) { splitGolem(e); return; }
  if (e.hp <= 0) { if (e.preventDeath && e.preventDeath(e)) return; kill(e); }
}

function hitBy(e, s, amt, crit) {
  e.lastBoom = s.S.boom;
  e.lastDmg = s.S.dmg;
  e.lastShip = s;
  e.lastCrit = !!crit;
  e.killedByShip = true;
  if (s.boostT > 0) amt *= 2;
  damage(e, amt, crit, false);
}

function kill(e) {
  if (e.dead) return;
  e.dead = true;
  const p = e.m.position, boss = !!e.t.boss;
  deathFx(p.x, p.y, p.z, e.t.col, boss ? 3 : e.type === 'tank' ? 1.6 : e.type === 'mini' ? 0.6 : 1);
  const killer = e.lastShip || me;
  G.combo++; G.comboT = 2.2 + ((killer && killer.S && killer.S.comboTimeAdd) ? killer.S.comboTimeAdd : 0); G.kills++;
  G.score += e.t.sc * (1 + G.wave * 0.1) * mult() * (typeof diffCfg === 'function' ? diffCfg().scoreMul : 1);

  // Nạp Ultimate cho tàu tiêu diệt (tự chuẩn hóa sau Đợt 10 + cộng hưởng từ Lõi ULT)
  if (killer && typeof killer.chargeUlt === 'function') {
    const w = G ? G.wave : 1;
    const waveChargeScale = w <= 10 ? 1 : (1 / (1 + (w - 10) * 0.045));
    const baseCharge = boss ? 20 : (e.type === 'tank' ? 4 : 0.6);
    const ultMul = (killer.S && killer.S.ultGainMul) ? killer.S.ultGainMul : 1;
    const charge = (boss
      ? Math.max(12, baseCharge * Math.max(0.6, waveChargeScale))
      : Math.max(0.18, baseCharge * waveChargeScale)) * ultMul;
    killer.chargeUlt(charge);
  }
  // Lõi VMP (Hút Huyết Hồng Ma): Mỗi 15 kẻ địch bị hạ (hoặc hạ Boss) hồi +4 Giáp/cấp
  if (killer && killer.S && killer.S.vampLv > 0 && !killer.dead) {
    killer.vampCnt = (killer.vampCnt || 0) + 1;
    if (boss || killer.vampCnt >= 15) {
      if (!boss) killer.vampCnt = 0;
      killer.S.hp = Math.min(killer.S.maxHp, killer.S.hp + 4 * killer.S.vampLv);
    }
  }
  // Lõi SHT (Nổ Vỡ Băng Hỏa): Hạ kẻ địch đang Chậm hoặc Thiêu Đốt sẽ kích nổ sóng năng lượng xung quanh
  if (killer && killer.S && killer.S.shatterLv > 0 && ((e.chillT && e.chillT > 0) || (e.burnT && e.burnT > 0))) {
    pendingBoom.push({
      x: p.x, z: p.z, r: 3.4 + killer.S.shatterLv * 0.6,
      dmg: killer.S.dmg * (1.1 * killer.S.shatterLv), boom: 0, src: killer.S.dmg
    });
  }
  // Lõi DCL (Huyết Mạch Tàn Sát — Dead Cells): Tích tầng tốc bắn & sát thương khi hạ địch
  if (killer && killer.S && killer.S.frenzyLv > 0 && !killer.dead) {
    killer.frenzyStacks = Math.min(10 * killer.S.frenzyLv, (killer.frenzyStacks || 0) + 1);
    killer.frenzyT = 4.0;
  }
  // Lõi P-BLK (Bước Nhảy Hư Không — Độc quyền Bóng Ma): Hạ địch bằng Chí Mạng hồi ngay 35% Lướt & +2% Ulti
  if (killer && killer.S && killer.S.phaBlinkLv > 0 && e.lastCrit && !killer.dead) {
    killer.dashCool = Math.max(0, (killer.dashCool || 0) - killer.S.dashCd * 0.35);
    if (typeof killer.chargeUlt === 'function') killer.chargeUlt(2 * killer.S.phaBlinkLv * (killer.S.ultGainMul || 1));
  }

  // Rơi Vật phẩm & Thưởng Boss — CHỈ rơi item buff/vé khi bị giết trực tiếp bởi TÀU (dùng Item như Bom EMP giết địch chỉ rơi Tiền/XP!)
  const killedByShip = !!e.killedByShip;
  if (typeof spawnPickup === 'function' && typeof PK_TYPES !== 'undefined') {
    const pkKeys = Object.keys(PK_TYPES).filter(k => k !== 'ticket');
    const rndPk = () => pkKeys[Math.floor(Math.random() * pkKeys.length)];
    const df = typeof diffCfg === 'function' ? diffCfg() : {
      name: 'VỪA',
      bossCore: true,
      bossDropRate: 0.65,
      bossHealRate: 0.25,
      tankDropRate: 0.10,
      normalDropRate: 0.010
    };

    const itemMul = typeof getItemDropMul === 'function' ? getItemDropMul() : 1;
    const isCamp = typeof isCampaignRun === 'function' && isCampaignRun();
    if (boss) {
      if (killedByShip) {
        const bDropRate = Math.min(1, (df.bossDropRate !== undefined ? df.bossDropRate : 0.65) * itemMul);
        if (Math.random() < bDropRate) {
          spawnPickup(rndPk(), p.x + rnd(-1.5, 1.5), p.z + rnd(-1.5, 1.5));
        }
        const bHealRate = Math.min(1, (df.bossHealRate !== undefined ? df.bossHealRate : 0.25) * itemMul);
        if (bHealRate > 0 && Math.random() < bHealRate) {
          spawnPickup('heal', p.x + rnd(-1.5, 1.5), p.z + rnd(-1.5, 1.5));
        }
      }
      if (!G.fight && !isCamp) {
        if (df.bossCore) {
          G.pendingLv++;
          setTimeout(() => {
            if (state === 'play' && typeof openLevel === 'function') openLevel();
          }, 450);
          rawBanner('CHIẾN LỢI PHẨM BOSS!', 'Hạ gục Boss · Thưởng 1 Lõi Nâng Cấp!');
        } else {
          rawBanner('HẠ GỤC TRÙM KHÔNG GIAN!', `Chế độ ${df.name} · Không cấp Lõi nâng cấp!`);
        }
      }
    } else if (killedByShip) {
      // Giới hạn tối đa 3 vật phẩm buff rớt từ quái thường mỗi màn để tránh tràn ngập màn hình ở các màn đông quái
      const wavePkCap = (G && G.wavePickups !== undefined) ? (G.wavePickups < 3) : true;
      if (wavePkCap) {
        if (e.type === 'tank') {
          const tDropRate = Math.min(0.45, (df.tankDropRate !== undefined ? df.tankDropRate : 0.10) * itemMul);
          if (Math.random() < tDropRate) { spawnPickup(rndPk(), p.x, p.z); if (G) G.wavePickups = (G.wavePickups || 0) + 1; }
        } else {
          const nDropRate = Math.min(0.12, (df.normalDropRate !== undefined ? df.normalDropRate : 0.010) * itemMul);
          if (Math.random() < nDropRate) {
            spawnPickup(rndPk(), p.x, p.z);
            if (G) G.wavePickups = (G.wavePickups || 0) + 1;
          }
        }
      }
    }

    // Rớt 🎟️ Vé Gacha Định Mệnh với tỉ lệ cực thấp (CHỈ khi bị tàu hạ gục trong Chế độ Chiến Dịch)
    if (isCamp && killedByShip) {
      const ticketChance = boss ? 0.025 : (e.type === 'tank' ? 0.0018 : 0.0003);
      const tktMul = 1 + Math.max(0, itemMul - 1) * 0.35;
      if (Math.random() < Math.min(0.08, ticketChance * tktMul)) {
        spawnPickup('ticket', p.x + rnd(-1.0, 1.0), p.z + rnd(-1.0, 1.0));
      }
    }
  }

  if (e.t.xp > 0) {
    const totalXp = e.t.xp * (1 + G.wave * 0.05);
    let activeGems = 0;
    for (let i = 0; i < GM.items.length; i++) if (GM.items[i].on) activeGems++;

    // Tự động gộp kinh nghiệm vào tinh thể gần nhất khi sàn đã đông (>= 48 viên) để tránh ngập màn hình ở các màn sau!
    if (!boss && activeGems >= 48) {
      let best = null, bestD2 = 16;
      for (let i = 0; i < GM.items.length; i++) {
        const it = GM.items[i];
        if (!it.on) continue;
        const dx = it.m.position.x - p.x, dz = it.m.position.z - p.z;
        const d2 = dx * dx + dz * dz;
        if (d2 < bestD2) { bestD2 = d2; best = it; }
      }
      if (best) {
        best.val += totalXp;
        const sc = Math.min(1.32, 0.95 + Math.log10(1 + best.val) * 0.18);
        best.m.scale.set(sc, sc * 0.76, sc);
      } else {
        const g = GM.get();
        g.m.position.set(p.x, 0.24, p.z);
        g.m.scale.set(1.08, 0.82, 1.08);
        g.v.set(rnd(-1, 1), 0, rnd(-1, 1)).normalize().multiplyScalar(rnd(2, 4.5));
        g.val = totalXp; g.t = Math.random() * 5;
      }
    } else {
      const maxDrop = boss ? 14 : (activeGems >= 28 ? 2 : 4);
      const n = Math.min(maxDrop, Math.max(1, Math.ceil(e.t.xp))), val = totalXp / n;
      for (let i = 0; i < n; i++) {
        const g = GM.get();
        g.m.position.set(p.x, 0.24, p.z);
        g.m.scale.set(0.95, 0.72, 0.95);
        g.v.set(rnd(-1, 1), 0, rnd(-1, 1)).normalize().multiplyScalar(rnd(2, boss ? 12 : 4.5));
        g.val = val; g.t = Math.random() * 5;
      }
    }
  }

  if (e.type === 'splitter') {
    for (let i = 0; i < 2; i++) {
      const s = spawnEnemy('mini', p.x + rnd(-0.6, 0.6), p.z + rnd(-0.6, 0.6), 0.12);
      s.kx = rnd(-6, 6); s.kz = rnd(-6, 6);
    }
  }
  if (e.type === 'decoy') spray(p.x, p.z, 8, 7.2, Math.random(), 1.05, 'scythe', [0xd966ff, 0xff52b8]);
  if (e.type === 'bomber' && typeof spray === 'function') {
    // Cảm Tử Hư Không phát nổ tỏa vòng 6 viên đạn lửa 360° khi chết!
    spray(p.x, p.z, 6, 9.2, Math.random() * TAU, 0.95, 'flame', [0xffae22, 0xff4f22]);
    rawRing(p.x, p.z, 0xff7a1f, 3.8, 0.32);
  }
  if (e.type === 'mine') { e.dead = false; mineBoom(e); }
  if (e.type === 'thief') thiefRestore(e);
  if (e.lastBoom > 0) {
    const novaMul = (killer && killer.S && killer.S.colNovaLv > 0) ? (1 + 0.35 * killer.S.colNovaLv) : 1;
    pendingBoom.push({ x: p.x, z: p.z, r: (2.2 + e.lastBoom * 0.8) * novaMul, dmg: e.lastDmg * (0.9 + 0.5 * e.lastBoom), boom: e.lastBoom, src: e.lastDmg });
  }

  if (boss) { G.shake = 1.4; G.slow = 0.9; snd('big'); if (typeof gpRumble === 'function') gpRumble(520, 0.75, 0.95, 5); }
  else {
    G.shake = Math.max(G.shake, e.type === 'tank' ? 0.4 : 0.15);
    snd('kill');
    if (typeof gpRumble === 'function' && (!e.lastShip || e.lastShip === me)) {
      if (e.type === 'tank') gpRumble(140, 0.4, 0.5, 3);
      else gpRumble(35, 0.14, 0.06, 1);
    }
  }
}

function hurt(s, d) {
  if (s.dead || s.downed || s.inv > 0 || s.dashT > 0 || state !== 'play') return;

  // Lõi GNJ (Đạn Blank Hộ Mệnh — Enter the Gungeon): Tự kích nổ Blank chặn sát thương & xóa TOÀN BỘ đạn địch!
  if (s.S.blankLv > 0 && (s.blanks || 0) > 0) {
    s.blanks--;
    s.inv = 1.25;
    if (typeof EB !== 'undefined') {
      for (const eb of EB.items) {
        if (!eb.on) continue;
        EB.free(eb);
        if (typeof q === 'function') q(['ef', eb.id]);
      }
    }
    playerShockwave(s, s.pos.x, s.pos.z, 22, s.S.dmg * (1.8 + s.S.blankLv), 0xffe052);
    rawRing(s.pos.x, s.pos.z, 0xffe052, 18, 0.45);
    snd('big');
    if (s.local) rawToast(`💥 KÍCH NỔ BLANK! (Còn ${s.blanks} Blank màn này)`);
    return;
  }

  // Lõi Meiling (MLG): Khiên Thất Sắc chặn hoàn toàn 1 đòn đánh & nổ Sóng Cầu Vồng đẩy lùi
  if (s.mlgReady && s.S.mlgShield > 0) {
    s.mlgReady = false;
    s.mlgCd = Math.max(4.5, 11.5 - s.S.mlgShield * 1.5);
    s.inv = 0.9;
    playerShockwave(s, s.pos.x, s.pos.z, 8.5 + s.S.mlgShield * 1.5, s.S.dmg * (2.6 + s.S.mlgShield * 0.9), 0x3be8ff);
    emit(s.pos.x, 0.8, s.pos.z, 0x3be8ff, 22, 8, 0.55);
    snd('dash');
    if (s.local) rawToast('🌈 KHIÊN THẤT SẮC CHẶN ĐÒN!');
    return;
  }

  // Lõi Koishi (KSH): Vô Thức U Ảnh — Né tránh hoàn toàn, hồi +3 giáp & nạp +4% Ulti
  if (s.S.kshEvade > 0 && Math.random() < s.S.kshEvade) {
    s.inv = 0.55;
    s.S.hp = Math.min(s.S.maxHp, s.S.hp + 3);
    if (typeof s.chargeUlt === 'function') s.chargeUlt(4);
    rawRing(s.pos.x, s.pos.z, 0x62f5a2, 2.8, 0.3);
    emit(s.pos.x, 0.8, s.pos.z, 0x62f5a2, 10, 5, 0.35);
    snd('pick');
    return;
  }

  // Giảm sát thương từ Lõi ARM (Giáp Phản Lực), LST (Ý Chí Sinh Tồn) & D-AGS (Ma Trận Phòng Thủ Vệ Tinh)
  let dmgTaken = d;
  if (s.S.dmgRed > 0) dmgTaken *= (1 - s.S.dmgRed);
  if (s.S.drnAegisLv > 0 && s.drones && s.drones.length > 0) {
    dmgTaken *= (1 - Math.min(0.40, s.drones.length * 0.08 * s.S.drnAegisLv));
  }
  if (s.S.lastStandLv > 0 && s.S.hp < s.S.maxHp * 0.35) dmgTaken *= Math.max(0.45, 1 - 0.20 * s.S.lastStandLv);

  s.S.hp -= dmgTaken; s.inv = 0.75 + (s.S.iframeAdd || 0); G.combo = 0;
  if (typeof s.chargeUlt === 'function') s.chargeUlt(1.5 * (s.S.ultGainMul || 1));
  emit(s.pos.x, 0.7, s.pos.z, 0xff4f6d, 16, 7, 0.5);
  if (s.local) flashHurt();
  else if (typeof q === 'function') q(['h', s.id]);

  // Lõi THN (Gai Phản Đòn) & BCL (Hào Quang Hộ Thể xóa đạn quanh tàu khi bị trúng đòn)
  if (s.S.thornsLv > 0) {
    playerShockwave(s, s.pos.x, s.pos.z, 7.0 + s.S.thornsLv * 0.8, s.S.dmg * (3.0 * s.S.thornsLv), 0xff9a3d);
  }
  if (s.S.clearOnHitLv > 0 && typeof EB !== 'undefined') {
    const cr = 6.5 + s.S.clearOnHitLv * 1.4;
    for (const eb of EB.items) {
      if (!eb.on) continue;
      if (Math.hypot(eb.m.position.x - s.pos.x, eb.m.position.z - s.pos.z) < cr) { EB.free(eb); if (typeof q === 'function') q(['ef', eb.id]); }
    }
    rawRing(s.pos.x, s.pos.z, 0x9cf7ff, cr, 0.3);
  }

  // Lõi Mokou (MKO): Bất Tử Phượng Hoàng — Chặn chết 1 lần, xóa đạn, hồi 45% giáp & bất tử 3.5s
  if (s.S.hp <= 0 && s.S.mkoRevive > 0 && (s.mkoCdWave || 0) <= (G ? G.wave : 1)) {
    const lv = s.S.mkoRevive;
    s.mkoCdWave = (G ? G.wave : 1) + Math.max(2, 6 - lv);
    s.S.hp = Math.max(15, Math.round(s.S.maxHp * (0.38 + lv * 0.08)));
    s.inv = 3.5;
    playerShockwave(s, s.pos.x, s.pos.z, 18, s.S.dmg * (5 + lv * 2), 0xff7b29);
    emit(s.pos.x, 0.9, s.pos.z, 0xff7b29, 44, 14, 0.8);
    snd('big');
    if (s.local) rawBanner('🔥 PHƯỢNG HOÀNG BẤT TỬ!', `Hồi sinh · Bất tử 3.5s (hồi lại ở Màn ${s.mkoCdWave})`);
    return;
  }

  if (s.S.hp <= 0) shipDownOrDie(s);
}

function shipDownOrDie(s) {
  s.S.hp = 0;
  const alliesStanding = Array.from(ships.values()).filter(o => o !== s && !o.dead && !o.downed);
  if (alliesStanding.length > 0) {
    s.downed = true;
    s.firing = false;
    s.reviveProgress = 0;
    s.reviveNear = false;
    if (s.revRing) s.revRing.visible = true;
    s.inv = 1.2;
    emit(s.pos.x, 0.7, s.pos.z, 0xffa500, 20, 6, 0.6);
    snd('hit');
    if (typeof rawBanner === 'function') rawBanner('ĐỒNG ĐỘI GỤC', 'Đến gần để cứu sống!');
    if (typeof q === 'function') q(['sdown', s.id]);
  } else {
    shipDie(s);
  }
}

function updRevive(dt) {
  for (const s of ships.values()) {
    if (s.dead || !s.downed) continue;
    let savior = null;
    for (const other of ships.values()) {
      if (other !== s && !other.dead && !other.downed) {
        const dx = other.pos.x - s.pos.x, dz = other.pos.z - s.pos.z;
        if (dx * dx + dz * dz < 3.2 * 3.2) {
          savior = other;
          break;
        }
      }
    }

    if (savior) {
      s.reviveNear = true;
      s.reviveProgress += dt / 2.5;
      s.revTick = (s.revTick || 0) + dt;
      if (s.revTick > 0.45) {
        s.revTick = 0;
        if (typeof sfx !== 'undefined' && sfx.reviveTick) sfx.reviveTick();
      }
      if (s.revRing) {
        s.revRing.scale.setScalar(1 + s.reviveProgress * 0.45);
        s.revRing.rotation.z += dt * 4;
      }
      if (s.reviveProgress >= 1) {
        s.downed = false;
        s.reviveProgress = 0;
        s.S.hp = Math.round(s.S.maxHp * 0.4);
        s.inv = 2.2;
        if (s.revRing) s.revRing.visible = false;
        if (typeof sfx !== 'undefined' && sfx.reviveDone) sfx.reviveDone();
        rawRing(s.pos.x, s.pos.z, 0x2fe0d0, 5, 0.4);
        emit(s.pos.x, 0.7, s.pos.z, 0x2fe0d0, 24, 8, 0.6);
        if (typeof rawBanner === 'function') rawBanner('HỒI SINH!', 'Đồng đội đã trở lại chiến trường');
        if (typeof q === 'function') q(['srev', s.id]);
      }
    } else {
      s.reviveNear = false;
      s.reviveProgress = Math.max(0, s.reviveProgress - dt * 0.35);
      if (s.revRing) {
        s.revRing.scale.setScalar(1);
        s.revRing.rotation.z += dt * 0.8;
      }
    }
  }

  const anyStanding = Array.from(ships.values()).some(s => !s.dead && !s.downed);
  if (!anyStanding && ships.size > 0 && state === 'play') {
    for (const s of ships.values()) if (s.downed) shipDie(s);
  }
}

function shipDie(s) {
  s.S.hp = 0; s.dead = true; s.g.visible = false; s.firing = false;
  if (s.revRing) s.revRing.visible = false;
  const p = s.pos;
  deathFx(p.x, 0.7, p.z, shipHex(s.slot), 3); snd('big'); G.shake = 1.2;
  if (s.local) {
    if (typeof gpRumble === 'function') gpRumble(480, 0.8, 1.0, 5);
    if (ships.size > 1) rawBanner('TÀU VỠ', 'Hồi sinh ở đợt sau');
  } else if (typeof q === 'function') {
    q(['dd', s.id]);
  }
  if (!aliveShips().length) { state = 'dying'; G.deadT = 1.8; G.slow = 1.4; G.shake = 1.5; }
}

function shoot(s, vis) {
  const S = s.S, n = S.multi, base = Math.atan2(s.aim.x, s.aim.z);
  const tight = S.focusTight > 0 ? Math.max(0.32, 1 - S.focusTight * 0.22) : 1;
  const step = n > 1 ? Math.min(0.15, 0.85 / (n - 1)) * tight : 0;
  const px = s.pos.x, pz = s.pos.z, col = shipHex(s.slot);
  const mirageBurst = !vis && s.mirageReady && S.phaMirageLv > 0;
  if (mirageBurst) s.mirageReady = false;
  for (let i = 0; i < n; i++) {
    const a = base + (i - (n - 1) / 2) * step + rnd(-0.025, 0.025);
    const b = PB.get();
    b.m.position.set(px + Math.sin(a) * 0.9, 0.88, pz + Math.cos(a) * 0.9);
    b.v.set(Math.sin(a) * S.bspd, 0, Math.cos(a) * S.bspd); b.spd = S.bspd;
    b.life = 1.1; b.pierce = S.pierce; b.hit.clear(); b.r = 0.22 * S.bsize; b.owner = s.id; b.id = vis ? 0 : ++bSeq;
    b.homing = false; b.isDrone = false; b.bonusCrit = 0; b.forceCrit = !!mirageBurst; b.bonusDmgMul = 1;
    const vs = Math.pow(S.bsize, 0.6);
    b.core.scale.set(vs * 0.95, vs * 0.95, vs * 3.0);
    if (b.shell) {
      b.shell.scale.set(vs * 1.15, vs * 1.15, vs * 3.3);
      b.shell.material.color.setHex(col);
    }
    if (b.halo) b.halo.scale.setScalar(1.38 * vs);
    b.m.rotation.y = a;
    if (typeof isMobilePerf === 'function' && isMobilePerf()) {
      // Trên Mobile khi bắn cực nhiều đạn (>45 viên cùng lúc), tạm tắt sprite glow phụ để giữ trọn 60 FPS!
      let activePB = 0;
      for (let k = 0; k < PB.items.length; k++) if (PB.items[k].on) activePB++;
      b.gl.visible = activePB <= 45;
    } else {
      b.gl.visible = true;
    }
    b.gl.material.color.setHex(col);
    b.gl.scale.setScalar(1.48 * vs);
    b.core.material.color.copy(lighten(col, 0.72));
    if (!vis && typeof q === 'function') q(['pb', b.id, s.id, r2(b.m.position.x), r2(b.m.position.z), r2(b.v.x), r2(b.v.z), r2(S.bsize)]);
  }
  if (s.local) {
    const isMob = typeof isMobilePerf === 'function' && isMobilePerf();
    if (!isMob || (tAll - (s._lastMuzFx || 0) >= 0.065)) {
      s._lastMuzFx = tAll;
      rawEmit(px + s.aim.x * 1.1, 0.88, pz + s.aim.z * 1.1, 0xffd28a, 3, 3, 0.15, 0.2, 0.35);
      rawGlow(px + s.aim.x * 1.1, 0.88, pz + s.aim.z * 1.1, col, 1.4, 0.06);
    }
    sfx.shoot(s.shipClass, S.rate);
  }
  // Lõi Marisa (MRS): Mỗi vài phát bắn tự phóng Tia Laze Sao Băng (Master Spark) xuyên thẳng
  if (!vis && S.mrsBurn > 0) {
    s.mrsShotCount = (s.mrsShotCount || 0) + 1;
    const every = Math.max(5, 9 - S.mrsBurn);
    if (s.mrsShotCount >= every) {
      s.mrsShotCount = 0;
      const beamW = 0.55 + S.mrsBurn * 0.14;
      const beamDmg = S.dmg * (1.8 + S.mrsBurn * 0.7);
      playerBeam(s, px, pz, px + s.aim.x * 30, pz + s.aim.z * 30, beamW, 0.18, 0xffd94a, beamDmg);
    }
  }
  // Lõi BRM (Huyết Quang Brimstone — Isaac): Chùm Laser Huyết Ma xuyên toàn tuyến
  if (!vis && S.brimLv > 0) {
    s.brimShotCount = (s.brimShotCount || 0) + 1;
    const every = Math.max(5, 10 - S.brimLv);
    if (s.brimShotCount >= every) {
      s.brimShotCount = 0;
      playerBeam(s, px, pz, px + s.aim.x * 34, pz + s.aim.z * 34, 0.85 + S.brimLv * 0.2, 0.24, 0xff2a4b, S.dmg * (2.6 * S.brimLv));
    }
  }
  // Lõi SPR (Thánh Tích Bão Kiếm — Slay the Spire): Mỗi 5 phát phóng kèm quạt Phi Đao nhạy Chí Mạng
  if (!vis && S.shivLv > 0) {
    s.shivShotCount = (s.shivShotCount || 0) + 1;
    if (s.shivShotCount >= 5) {
      s.shivShotCount = 0;
      const cnt = 2 + S.shivLv;
      for (let i = 0; i < cnt; i++) {
        const a = base + (i - (cnt - 1) / 2) * 0.13;
        const sb = PB.get();
        sb.m.position.set(px + Math.sin(a) * 0.9, 0.88, pz + Math.cos(a) * 0.9);
        sb.v.set(Math.sin(a) * 38, 0, Math.cos(a) * 38); sb.spd = 38;
        sb.life = 0.85; sb.pierce = S.pierce; sb.hit.clear(); sb.r = 0.20; sb.owner = s.id; sb.id = ++bSeq;
        sb.homing = false; sb.isDrone = false; sb.bonusCrit = 0.30; sb.forceCrit = false; sb.bonusDmgMul = 0.85;
        sb.core.scale.set(0.65, 0.65, 2.8);
        if (sb.shell) { sb.shell.scale.set(0.8, 0.8, 3.0); sb.shell.material.color.setHex(0xc084fc); }
        sb.m.rotation.y = a; sb.gl.material.color.setHex(0xc084fc); sb.core.material.color.setHex(0xf3e8ff);
      }
    }
  }
  // Lõi C-NVA (Lò Phản Ứng Supernova — Độc quyền Thiết Giáp): Mỗi 6 phát bắn kích nổ sóng xung kích đẩy lùi quái
  if (!vis && S.colNovaLv > 0) {
    s.colNovaCnt = (s.colNovaCnt || 0) + 1;
    if (s.colNovaCnt >= 6) {
      s.colNovaCnt = 0;
      playerShockwave(s, px, pz, 7.2 + S.colNovaLv * 1.1, S.dmg * (1.8 * S.colNovaLv), 0xff7b29);
    }
  }
  // Lõi P-MRG (Phân Thân Ảnh Chớp — Độc quyền Bóng Ma): Quạt phi tiêu pha lê 100% chí mạng sau khi Lướt!
  if (mirageBurst) {
    const fan = 2 * S.phaMirageLv;
    for (let i = 0; i < fan; i++) {
      const a = base + (i - (fan - 1) / 2) * 0.16;
      const mb = PB.get();
      mb.m.position.set(px + Math.sin(a) * 0.9, 0.88, pz + Math.cos(a) * 0.9);
      mb.v.set(Math.sin(a) * 36, 0, Math.cos(a) * 36); mb.spd = 36;
      mb.life = 0.9; mb.pierce = S.pierce + 1; mb.hit.clear(); mb.r = 0.22; mb.owner = s.id; mb.id = ++bSeq;
      mb.homing = false; mb.isDrone = false; mb.bonusCrit = 0; mb.forceCrit = true; mb.bonusDmgMul = 0.95;
      mb.core.scale.set(0.72, 0.72, 2.7);
      if (mb.shell) { mb.shell.scale.set(0.88, 0.88, 2.9); mb.shell.material.color.setHex(0x63e6ff); }
      mb.m.rotation.y = a; mb.gl.material.color.setHex(0xc084fc); mb.core.material.color.setHex(0xe0f8ff);
    }
  }
  s.recoil = 1;
}

function dash() {
  if (state !== 'play' || ovl || !me || me.dead || me.dashCool > 0 || me.dashT > 0) return;
  let dx = 0, dz = 0;
  const mv = typeof moveInput === 'function' ? moveInput() : { x: 0, z: 0 };
  if (mv.x || mv.z) { dx = mv.x; dz = mv.z; } else { dx = me.aim.x; dz = me.aim.z; }
  const l = Math.hypot(dx, dz) || 1;
  me.dashDir.set(dx / l, 0, dz / l); me.dashT = 0.18; me.dashCool = me.S.dashCd; me.dashId++;
  sfx.dash(); rawRing(me.pos.x, me.pos.z, 0x2fe0d0, 3, 0.3); caFx = Math.max(caFx, 0.5);
  rawEmit(me.pos.x, 0.6, me.pos.z, 0x9cf7ff, 14, 6, 0.4, 0.3, 0.4);
  if (typeof gpRumble === 'function') gpRumble(85, 0.35, 0.15, 2);

  // Lõi Youmu (YMU): Halo Dash Slash — chém vòng kiếm khí Bạch Ngọc xóa đạn & chém quái xung quanh
  if (me.S.ySlash > 0 && isHost()) {
    const lv = me.S.ySlash;
    const slashR = 5.2 + lv * 1.1;
    const slashDmg = me.S.dmg * (2.2 + lv * 0.9);
    playerShockwave(me, me.pos.x, me.pos.z, slashR, slashDmg, 0x7cf7e4);
    rawRing(me.pos.x, me.pos.z, 0xffffff, slashR * 0.85, 0.28);
  }
  // Lõi DSG (Lướt Tăng Tốc), DHL (Lướt Tái Tạo), DBM (Mìn Lướt), DUL (Lướt Tụ Nộ)
  if (me.S.dashBuffLv > 0) me.dashBuffT = 2.2 + me.S.dashBuffLv * 0.4;
  if (me.S.dashHealLv > 0) {
    me.dashHealCnt = (me.dashHealCnt || 0) + 1;
    if (me.dashHealCnt >= 3) {
      me.dashHealCnt = 0;
      me.S.hp = Math.min(me.S.maxHp, me.S.hp + 5 * me.S.dashHealLv);
    }
  }
  if (me.S.dashBombLv > 0 && isHost()) {
    pendingBoom.push({ x: me.pos.x, z: me.pos.z, r: 3.6 + me.S.dashBombLv * 0.6, dmg: me.S.dmg * (2.2 * me.S.dashBombLv), boom: 0, src: me.S.dmg });
  }
  if (me.S.dashUltAdd > 0 && typeof me.chargeUlt === 'function') {
    me.chargeUlt(me.S.dashUltAdd * (me.S.ultGainMul || 1));
  }
  // Lõi ZEU (Thiên Lôi Zeus — Hades): Giáng sét Thiên Lôi vào kẻ địch gần nhất khi Lướt!
  if (me.S.zeusLv > 0 && isHost() && typeof strikeZeusBolt === 'function') {
    strikeZeusBolt(me);
  }
  // Lõi SHC (Áo Choàng Hư Ảnh — Hollow Knight): Xóa đạn quanh đường lướt & phóng 2 Hồn Ma dẫn đường
  if (me.S.shadeLv > 0 && isHost()) {
    if (typeof EB !== 'undefined') {
      for (const eb of EB.items) {
        if (!eb.on) continue;
        if (Math.hypot(eb.m.position.x - me.pos.x, eb.m.position.z - me.pos.z) < 5.5) { EB.free(eb); if (typeof q === 'function') q(['ef', eb.id]); }
      }
    }
    rawRing(me.pos.x, me.pos.z, 0xb4a7ff, 5.5, 0.3);
    for (let i = 0; i < 2; i++) {
      const a = Math.atan2(me.aim.x, me.aim.z) + (i === 0 ? -0.45 : 0.45);
      const sb = PB.get();
      sb.m.position.set(me.pos.x, 0.85, me.pos.z);
      sb.v.set(Math.sin(a) * 25, 0, Math.cos(a) * 25); sb.spd = 25;
      sb.life = 1.8; sb.pierce = 0; sb.hit.clear(); sb.r = 0.28; sb.owner = me.id; sb.id = ++bSeq;
      sb.homing = true; sb.isDrone = false; sb.bonusCrit = 0; sb.forceCrit = false; sb.bonusDmgMul = 1.8 * me.S.shadeLv;
      sb.core.scale.set(0.95, 0.95, 2.4);
      if (sb.shell) { sb.shell.scale.set(1.15, 1.15, 2.6); sb.shell.material.color.setHex(0xb4a7ff); }
      sb.m.rotation.y = a; sb.gl.material.color.setHex(0x8b5cf6); sb.core.material.color.setHex(0xf5f3ff);
    }
  }
  // Lõi C-JUG (Húc Giáp Titan — Độc quyền Thiết Giáp): Hấp thụ đạn hồi giáp & húc nổ diện rộng
  if (me.S.colJuggLv > 0 && isHost()) {
    let absorbed = 0;
    if (typeof EB !== 'undefined') {
      for (const eb of EB.items) {
        if (!eb.on) continue;
        if (Math.hypot(eb.m.position.x - me.pos.x, eb.m.position.z - me.pos.z) < 4.8) {
          EB.free(eb); if (typeof q === 'function') q(['ef', eb.id]);
          absorbed++;
        }
      }
    }
    if (absorbed > 0) me.S.hp = Math.min(me.S.maxHp, me.S.hp + Math.min(24, absorbed * 4));
    playerShockwave(me, me.pos.x, me.pos.z, 5.8 + me.S.colJuggLv * 0.8, me.S.dmg * (3.8 * me.S.colJuggLv), 0xff8a3d);
  }
  // Lõi P-MRG (Phân Thân Ảnh Chớp — Độc quyền Bóng Ma): Chuẩn bị phát bắn 100% Chí Mạng
  if (me.S.phaMirageLv > 0) me.mirageReady = true;
}

/* ---------- Helper Thiên Lôi Zeus (Hades) ---------- */
function strikeZeusBolt(s) {
  if (!s || !s.S || s.S.zeusLv <= 0 || typeof enemies === 'undefined') return;
  let target = null, bestD = 24;
  for (const e of enemies) {
    if (e.dead || e.spawn > 0 || e.t.ghost) continue;
    const d = Math.hypot(e.m.position.x - s.pos.x, e.m.position.z - s.pos.z);
    if (d < bestD) { bestD = d; target = e; }
  }
  if (!target) return;
  const tp = target.m.position;
  const dmg = s.S.dmg * (1.4 * s.S.zeusLv);
  bolt(new THREE.Vector3(tp.x, 9.5, tp.z), tp.clone());
  rawRing(tp.x, tp.z, 0x63d2ff, 4.2, 0.32);
  emit(tp.x, 0.9, tp.z, 0x63d2ff, 14, 7, 0.4);
  pendingBoom.push({ x: tp.x, z: tp.z, r: 4.2, dmg, boom: 0, src: s.S.dmg });
}

function gainXp(v) {
  // Trong Chiến Dịch: tinh thể vàng rơi từ quái là Tiền (Vàng) — điều tiết nhẹ sau Màn 15 để tránh lạm phát thừa vàng cuối trận
  if (typeof isCampaignRun === 'function' && isCampaignRun()) {
    const w = G ? G.wave : 1;
    const damp = w <= 15 ? 2.1 : 2.1 / (1 + (w - 15) * 0.032);
    if (typeof gainGold === 'function') gainGold(Math.max(1, v * damp));
    return;
  }
  G.xp += v;
  while (G.xp >= G.xpNext) {
    G.xp -= G.xpNext;
    G.level++;
    G.xpNext = Math.round(G.xpNext * 1.22 + 5);
    G.pendingLv++;
  }
  if (G.pendingLv > 0 && state === 'play') openLevel();
}

function chain(src, s) {
  const sp = src.m.position, list = [];
  for (const e of enemies) {
    if (e === src || e.dead || e.spawn > 0 || e.t.ghost) continue;
    const d = e.m.position.distanceToSquared(sp);
    if (d < 49) list.push([d, e]);
  }
  list.sort((a, b) => a[0] - b[0]);
  for (const [, e] of list.slice(0, 2)) {
    bolt(sp.clone(), e.m.position.clone());
    hitBy(e, s, s.S.dmg * 0.65 * (s.S.chainDmgMul || 1), false);
  }
  if (list.length) snd('zap');
}

/* ---------- Chiêu Tất Sát Diện Rộng (Screen-wide AoE Ultimate Helpers) ---------- */
function playerBeam(s, x1, z1, x2, z2, w, dur, col, dmg) {
  rawBeam(x1, z1, x2, z2, w, 0, dur, col, 0);
  const dx = x2 - x1, dz = z2 - z1, l2 = dx * dx + dz * dz || 1;
  const distToLine = (px, pz) => {
    const t = clamp(((px - x1) * dx + (pz - z1) * dz) / l2, 0, 1);
    return Math.hypot(x1 + dx * t - px, z1 + dz * t - pz);
  };
  for (const e of enemies) {
    if (e.dead || e.spawn > 0) continue;
    if (distToLine(e.m.position.x, e.m.position.z) < w * 0.6 + e.r) {
      hitBy(e, s, dmg, true);
    }
  }
  for (const b of EB.items) {
    if (b.on && distToLine(b.m.position.x, b.m.position.z) < w * 0.7 + b.r) {
      EB.free(b);
    }
  }
}

function playerShockwave(s, x, z, maxR, dmg, col) {
  rawShock(x, z, 28, maxR, col);
  rawRing(x, z, col, maxR, 0.65);
  for (const e of enemies) {
    if (e.dead || e.spawn > 0) continue;
    const dx = e.m.position.x - x, dz = e.m.position.z - z;
    const d = Math.hypot(dx, dz);
    if (d < maxR) {
      const k = 1 - d / (maxR + 4);
      hitBy(e, s, dmg * k, true);
      if (!e.t.heavy && d > 0.1) {
        e.kx += (dx / d) * 14 * k;
        e.kz += (dz / d) * 14 * k;
      }
    }
  }
  for (const b of EB.items) {
    if (b.on && Math.hypot(b.m.position.x - x, b.m.position.z - z) < maxR) {
      EB.free(b);
    }
  }
}

function spawnFeatherBarrage(s, count, spread, spd, col, pierce = 4, bsize = 1.6, baseAngle = null) {
  if (!s || s.dead) return;
  const base = baseAngle !== null ? baseAngle : Math.atan2(s.aim.x, s.aim.z);
  const px = s.pos.x, pz = s.pos.z;
  const rx = Math.cos(base), rz = -Math.sin(base); // Vector vuông góc sang ngang cánh

  for (let i = 0; i < count; i++) {
    const frac = count > 1 ? (i / (count - 1) - 0.5) : 0;
    const a = base + frac * spread;
    const wingOffset = frac * 2.2;
    const b = PB.get();
    b.m.position.set(
      px + rx * wingOffset + Math.sin(a) * 0.8,
      0.90,
      pz + rz * wingOffset + Math.cos(a) * 0.8
    );
    b.v.set(Math.sin(a) * spd, 0, Math.cos(a) * spd);
    b.spd = spd;
    b.life = 1.45;
    b.pierce = pierce;
    b.hit.clear();
    b.r = 0.26 * bsize;
    b.owner = s.id;
    b.id = ++bSeq;

    const vs = Math.pow(bsize, 0.65);
    b.core.scale.set(vs * 1.22, vs * 1.05, vs * 3.5);
    if (b.shell) {
      b.shell.scale.set(vs * 1.42, vs * 1.25, vs * 3.8);
      b.shell.material.color.setHex(col);
    }
    if (b.halo) b.halo.scale.setScalar(1.65 * vs);
    b.m.rotation.y = a;
    b.gl.material.color.setHex(col);
    b.gl.scale.setScalar(1.65 * vs);
    b.core.material.color.copy(lighten(col, 0.78));
  }
}

// Aliases tương thích
function beam(x1, z1, x2, z2, w, dur, dmg, col = 0x2fe0d0) {
  playerBeam(me || { S: { dmg: 10, boom: 0 }, boostT: 0 }, x1, z1, x2, z2, w, dur, col, dmg);
}
function shockwave(x, z, r, maxR, dmg, col = 0xff7a1f) {
  playerShockwave(me || { S: { dmg: 10, boom: 0 }, boostT: 0 }, x, z, maxR || r, dmg, col);
}
