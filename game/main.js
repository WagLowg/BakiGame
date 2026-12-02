/* ==========================================================================
   ReChoice - js/main.js
   Vòng lặp Trò chơi Chính (Game Loop), Cập nhật Vật lý & Điều phối Hệ thống
   ========================================================================== */
'use strict';

let G = null;
const clock = new THREE.Clock();

function clearWorld() {
  for (const e of enemies) disposeEnemy(e);
  enemies.length = 0;
  for (const e of netEn.values()) disposeEnemy(e);
  netEn.clear();

  PB.clear(); EB.clear(); GM.clear(); RG.clear(); DB.clear();
  if (typeof PK !== 'undefined') PK.clear();
  pendingBoom.length = 0; netPB.clear(); netEB.clear();

  for (const b of bolts) { scene.remove(b.l); b.l.geometry.dispose(); b.l.material.dispose(); }
  bolts.length = 0;
  for (const b of beams) { scene.remove(b.m); b.m.material.dispose(); }
  beams.length = 0;
  shocks.length = 0;
  for (const k of marks) { scene.remove(k.m); k.m.material.dispose(); }
  marks.length = 0;
  for (let k = 0; k < PMAX; k++) pLife[k] = 0;

  fxq = [];
  RA = R;
}

function menuShip() {
  clearWorld();
  clearShips();
  NET.myId = 'me';
  const s = addShip('me', '', 0, true, typeof selectedClass !== 'undefined' ? selectedClass : 'striker');
  s.pos.set(0, 0, 0);
}

function newRun(list) {
  clearWorld();
  clearShips();
  for (const [id, name, slot, shipClass] of list) {
    const isLocal = (id === NET.myId);
    const cls = shipClass || (isLocal ? (typeof selectedClass !== 'undefined' ? selectedClass : 'striker') : 'striker');
    const s = addShip(id, name, slot, isLocal, cls);
    const [x, z] = spawnPoint(slot, list.length);
    s.pos.set(x, 0, z); s.tx = x; s.tz = z; s.lx = x; s.lz = z; s.inv = 1.2;
  }
  if (engine && engine.cameraCtrl && me) engine.cameraCtrl.setTarget(me);
  G = {
    wave: 0, toSpawn: 0, spawnT: 0, spawnEvery: 1, breakT: 0, bossPending: 0, bossQueue: -1,
    score: 0, kills: 0, shake: 0, slow: 0, boss: null, bossR: 0, bossMax: 1, bossKind: -1,
    bossInfo: '', bossInv: 0, fight: null, combo: 0, comboT: 0, vacuum: false, deadT: 0, time: 0,
    level: 1, xp: 0, xpNext: 8, pendingLv: 0, lvlT: 0, practice: false, wins: 0, twinAng: 0, shrink: false,
    mode: (typeof selectedGameMode !== 'undefined' && !online()) ? selectedGameMode : 'endless',
    gold: 0, gachaTickets: 0, campaignEndless: false,
    shopPending: false, shopIsBoss: false, pendingVictory: false, waveHadBoss: false,
    mods: typeof createDefaultMods === 'function' ? createDefaultMods() : null
  };

  if (isHost()) {
    // Random bối cảnh đấu trường Touhou mỗi lần vào trận (hoặc theo bối cảnh đã chọn)
    if (typeof pickRandomArenaTheme === 'function' && typeof applyArenaTheme === 'function') {
      applyArenaTheme(pickRandomArenaTheme(true), false);
    }
    let w = 1;
    if (PRACTICE > 1) {
      G.practice = true; w = PRACTICE;
      const picks = Math.floor(PRACTICE * 0.6);
      for (const s of ships.values()) for (let i = 0; i < picks; i++) {
        const o = makeOffer(s); const id = o[Math.floor(Math.random() * o.length)];
        s.upg[id] = (s.upg[id] || 0) + 1; UMAP[id].f(s.S, s);
      }
      for (const s of ships.values()) { s.S.hp = s.S.maxHp; syncStats(s); }
      G.level = 1 + picks;
    }
    startWave(w);
    if (G.practice) setTimeout(() => rawToast('CHẾ ĐỘ LUYỆN TẬP · KHÔNG GHI ĐIỂM'), 2400);
  }
  chips();
}

function lerpAngle(a, b, k) {
  let d = b - a;
  d = Math.atan2(Math.sin(d), Math.cos(d));
  return a + d * k;
}

function easeBack(t) {
  const c = 1.70158;
  return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);
}

function controlLocal(dt) {
  const s = me;
  if (!s || s.dead || s.downed) return;
  const pp = s.pos, S = s.S;
  const mv = ovl ? { x: 0, z: 0 } : moveInput();
  const slow = slowAt(pp.x, pp.z);

  if (s.dashT > 0) {
    s.dashT -= dt; s.vx = s.dashDir.x * 38; s.vz = s.dashDir.z * 38;
  } else {
    const k = Math.min(1, dt * 12);
    let spdBoost = 1;
    if (s.ultActive > 0 && s.shipClass === 'striker') spdBoost *= 1.28;
    if (s.critSpdT > 0 && S.critSpdLv > 0) spdBoost += 0.12 * S.critSpdLv;
    if (S.comboSpdLv > 0 && G && G.combo >= 10) spdBoost += Math.min(0.18 * S.comboSpdLv, Math.floor(G.combo / 10) * 0.03 * S.comboSpdLv);
    s.vx += (mv.x * S.speed * spdBoost * slow - s.vx) * k;
    s.vz += (mv.z * S.speed * spdBoost * slow - s.vz) * k;
  }

  const pl0 = pullAt(pp.x, pp.z);
  pp.x += (s.vx + pl0.x) * dt;
  pp.z += (s.vz + pl0.z) * dt;
  const pl = Math.hypot(pp.x, pp.z);
  if (pl > RA - 0.8) { pp.x *= (RA - 0.8) / pl; pp.z *= (RA - 0.8) / pl; }

  const gpActive = typeof GamepadCtrl !== 'undefined' && GamepadCtrl.active && !mouse.down;
  let firing = (autoFire || mouse.down || (gpActive && GamepadCtrl.isFiring())) && !ovl;

  if (gpActive) {
    const ga = GamepadCtrl.getAim();
    const assistOn = typeof SET === 'undefined' || SET.aimAssist !== 0;

    if (ga.active) {
      let ax = ga.x, az = ga.z;
      const al = Math.hypot(ax, az) || 1;
      ax /= al; az /= al;

      // Hỗ trợ ngắm nhẹ (Magnetic Aim Assist trong góc nón ±14°) khi dùng cần phải
      if (assistOn) {
        let bestDot = Math.cos(0.245); // ~14 độ
        let bestVec = null;
        for (const e of enemyList()) {
          if (e.dead || (e.spawn && e.spawn > 0) || (e.t && e.t.ghost)) continue;
          const ex = (e.m ? e.m.position.x : e.pos.x) - pp.x;
          const ez = (e.m ? e.m.position.z : e.pos.z) - pp.z;
          const d = Math.hypot(ex, ez);
          if (d < 0.5 || d > 28) continue;
          const dot = (ex * ax + ez * az) / d;
          if (dot > bestDot) {
            bestDot = dot;
            bestVec = { x: ex / d, z: ez / d };
          }
        }
        if (bestVec) {
          ax = ax * 0.45 + bestVec.x * 0.55;
          az = az * 0.45 + bestVec.z * 0.55;
        }
      }
      s.aim.set(ax, 0, az).normalize();
    } else if (assistOn && firing) {
      // Nếu đang giữ cò RT / Tự bắn mà thả cần phải: tự khóa nhẹ mục tiêu gần nhất
      let nearestDist = 24;
      let targetPos = null;
      for (const e of enemyList()) {
        if (e.dead || (e.spawn && e.spawn > 0) || (e.t && e.t.ghost)) continue;
        const ex = e.m ? e.m.position.x : e.pos.x;
        const ez = e.m ? e.m.position.z : e.pos.z;
        const d = Math.hypot(ex - pp.x, ez - pp.z);
        if (d < nearestDist) {
          nearestDist = d;
          targetPos = { x: ex, z: ez };
        }
      }
      if (targetPos) {
        s.aim.set(targetPos.x - pp.x, 0, targetPos.z - pp.z).normalize();
      } else if ((tAll - GamepadCtrl.lastRsTime > 0.55) && (mv.x || mv.z)) {
        s.aim.set(mv.x, 0, mv.z).normalize();
      }
    } else if ((tAll - GamepadCtrl.lastRsTime > 0.55) && (mv.x || mv.z)) {
      s.aim.set(mv.x, 0, mv.z).normalize();
    }

    let rx = pp.x + s.aim.x * 7;
    let rz = pp.z + s.aim.z * 7;
    const rl = Math.hypot(rx, rz);
    if (rl > RA - 0.6) { rx *= (RA - 0.6) / rl; rz *= (RA - 0.6) / rl; }
    const ry = Math.max(0.45, (typeof getFloorRelief === 'function' ? getFloorRelief(rx, rz) : 0) + 0.36);
    reticle.position.set(rx, ry, rz);
  } else if (isTouch) {
    const t = sticks.R;
    if (t.id !== null && Math.hypot(t.x, t.y) > 0.14) {
      // Kéo cần phải -> Ưu tiên ngắm thủ công 360° & bắn ngay lập tức
      s.aim.set(t.x, 0, t.y).normalize();
      firing = !ovl;
    } else if (autoFire) {
      // Smart Auto-Aim (khi bật AUTO): Tự động ngắm & bắn quái gần nhất khi không kéo cần phải
      let nearestDist = 26;
      let targetPos = null;
      for (const e of enemyList()) {
        if (e.dead || (e.spawn && e.spawn > 0) || (e.t && e.t.ghost)) continue;
        const ex = e.m ? e.m.position.x : e.pos.x;
        const ez = e.m ? e.m.position.z : e.pos.z;
        const d = Math.hypot(ex - pp.x, ez - pp.z);
        if (d < nearestDist) {
          nearestDist = d;
          targetPos = { x: ex, z: ez };
        }
      }

      if (targetPos) {
        s.aim.set(targetPos.x - pp.x, 0, targetPos.z - pp.z).normalize();
        firing = !ovl;
      } else if (mv.x || mv.z) {
        s.aim.set(mv.x, 0, mv.z).normalize();
        firing = !ovl;
      } else {
        firing = !ovl;
      }
    } else {
      // Chế độ 2 cần thủ công (AUTO tắt): chỉ bắn khi kéo cần phải, di chuyển xoay nhẹ mũi tàu theo hướng bay
      if (mv.x || mv.z) s.aim.set(mv.x, 0, mv.z).normalize();
      firing = false;
    }
    const tx = pp.x + s.aim.x * 6, tz = pp.z + s.aim.z * 6;
    const ty = Math.max(0.45, (typeof getFloorRelief === 'function' ? getFloorRelief(tx, tz) : 0) + 0.36);
    reticle.position.set(tx, ty, tz);
  } else {
    ndc.set(mouse.x / innerWidth * 2 - 1, -(mouse.y / innerHeight) * 2 + 1);
    ray.setFromCamera(ndc, cam);
    if (ray.ray.intersectPlane(aimPlane, aimPt)) {
      tmp.set(aimPt.x - pp.x, 0, aimPt.z - pp.z);
      if (tmp.lengthSq() > 0.04) s.aim.copy(tmp.normalize());
      const ay = Math.max(0.45, (typeof getFloorRelief === 'function' ? getFloorRelief(aimPt.x, aimPt.z) : 0) + 0.36);
      reticle.position.set(aimPt.x, ay, aimPt.z);
    }
  }

  const target = Math.atan2(-s.aim.x, -s.aim.z);
  let dr = target - s.g.rotation.y;
  dr = Math.atan2(Math.sin(dr), Math.cos(dr));
  s.g.rotation.y += dr * Math.min(1, dt * 20);
  s.g.rotation.z = -s.vx * 0.014 * Math.cos(s.g.rotation.y) + s.vz * 0.014 * Math.sin(s.g.rotation.y);
  s.firing = firing;
  s.dashCool -= dt;

  if (NET.mode === 'guest') {
    s.fireCd -= dt * slow;
    if (firing && s.fireCd <= 0) { s.fireCd = 1 / S.rate; s.shoot(true); }
  }
}

function update(dt) {
  G.time += dt;

  /* Đợt & Boss Spawning */
  if (state === 'play') {
    if (G.breakT > 0) {
      G.breakT -= dt;
      if (G.breakT <= 0) {
        if (G.pendingVictory && typeof openCampaignVictory === 'function') {
          G.pendingVictory = false;
          openCampaignVictory();
        } else if (G.shopPending && typeof openCampaignIntermission === 'function') {
          G.shopPending = false;
          const isBoss = !!G.shopIsBoss;
          G.shopIsBoss = false;
          G.waveHadBoss = false;
          openCampaignIntermission(isBoss);
        } else {
          startWave(G.wave + 1);
        }
      }
    } else {
      if (G.bossPending > 0) {
        G.bossPending -= dt;
        if (G.bossPending <= 0) {
          if (G.bossQueue >= 0) startFight(G.bossQueue);
          else {
            const [x, z] = edgePos();
            const b = spawnEnemy('boss', x * 0.7, z * 0.7, 1.2);
            G.fight = { kind: -1, main: b }; G.boss = b; G.bossKind = -1; G.bossMax = b.max;
          }
          G.shake = 1;
        }
      }
      if (G.toSpawn > 0) {
        G.spawnT -= dt;
        if (G.spawnT <= 0) {
          G.spawnT = G.spawnEvery * rnd(0.6, 1.4);
          const grp = Math.min(G.toSpawn, 1 + Math.floor(Math.random() * Math.min(5, 1 + G.wave / 3)));
          const [, , a] = edgePos();
          const type = pickType();
          for (let i = 0; i < grp; i++) {
            const aa = a + (i - (grp - 1) / 2) * 0.12;
            spawnEnemy(type, Math.cos(aa) * (RA - 1.5), Math.sin(aa) * (RA - 1.5));
          }
          G.toSpawn -= grp;
        }
      } else if (enemies.length === 0 && G.bossPending <= 0) {
        G.vacuum = true;
        const isCamp = typeof isCampaignRun === 'function' && isCampaignRun();
        const df = typeof diffCfg === 'function' ? diffCfg() : { waveHeal: 10 };
        const healAmt = df.waveHeal !== undefined ? df.waveHeal : 10;
        for (const s of ships.values()) if (!s.dead) s.S.hp = Math.min(s.S.maxHp, s.S.hp + healAmt);
        if (isCamp) {
          if (G.wave === CAMPAIGN_MAX_WAVE && !G.campaignEndless) {
            G.breakT = 1.6;
            G.pendingVictory = true;
            banner('PHÁ ĐẢO 100 MÀN!', 'Đang tổng kết chiến thắng…');
            snd('win');
          } else {
            G.breakT = 1.15;
            G.shopPending = true;
            G.shopIsBoss = (G.wave % 5 === 0) || !!G.waveHadBoss;
            banner(
              'MÀN ' + G.wave + ' HOÀN THÀNH!',
              G.shopIsBoss ? 'Đang mở Trạm Nghỉ Hậu Boss & Gacha…' : 'Đang mở Trạm Nâng Cấp Tàu…'
            );
            snd('lvl');
          }
        } else {
          G.breakT = 2.8;
          banner('ĐỢT ' + G.wave + ' SẠCH', (healAmt > 0 ? `+${healAmt} giáp · ` : '') + 'chuẩn bị đợt ' + (G.wave + 1)); snd('lvl');
        }
      }
    }
  }

  if (G.fight && !enemies.some(e => !e.dead && e.t.boss)) endFight();
  RA += ((G.shrink ? 17 : R) - RA) * Math.min(1, dt * 0.25);

  /* Cập nhật các tàu */
  if (state === 'play' && me && !me.dead && !me.downed) controlLocal(dt);
  for (const s of ships.values()) {
    if (!s.local) {
      s.dashT -= dt;
      if (!s.dead) {
        const k = Math.min(1, dt * 14);
        s.pos.x += (s.tx - s.pos.x) * k; s.pos.z += (s.tz - s.pos.z) * k;
        const pl = Math.hypot(s.pos.x, s.pos.z);
        if (pl > RA - 0.8) { s.pos.x *= (RA - 0.8) / pl; s.pos.z *= (RA - 0.8) / pl; }
        s.g.rotation.y = lerpAngle(s.g.rotation.y, s.tRy, k); s.g.rotation.z += (s.tRz - s.g.rotation.z) * k;
      }
    }
    if (s.dead || s.downed) {
      if (s.drones && s.drones.length) for (let i = 0; i < s.drones.length; i++) s.drones[i].m.visible = false;
      continue;
    }
    // Cập nhật toàn bộ Vệ Tinh Hộ Vệ / Tạo Tác (DroneMaster & Lõi KKI)
    if (s.drones && s.drones.length) {
      for (let i = 0; i < s.drones.length; i++) s.drones[i].update(dt, false);
    }
    s.inv -= dt;
    if (s.boostT > 0) s.boostT -= dt;
    if (s.ultCooldown > 0) s.ultCooldown -= dt;
    if (s.dashBuffT > 0) s.dashBuffT -= dt;
    if (s.critSpdT > 0) s.critSpdT -= dt;
    if (s.zeusCd > 0) s.zeusCd -= dt;
    if (s.frenzyT > 0) { s.frenzyT -= dt; if (s.frenzyT <= 0) s.frenzyStacks = 0; }
    // Lõi S-OVR (Xung Nhịp Siêu Âm — Độc quyền Đột Kích): Tích tụ điện tích khi giữ cò bắn liên tục
    if (s.S.strOverLv > 0) {
      if (state === 'play' && s.firing) s.overcharge = Math.min(1, (s.overcharge || 0) + dt * 0.45);
      else s.overcharge = Math.max(0, (s.overcharge || 0) - dt * 0.8);
    } else {
      s.overcharge = 0;
    }
    // Lõi GRL (Vòng Tỏi Thánh Quang — Vampire Survivors): Hào quang gây sát thương, đẩy lùi quái & đốt đạn sát tàu
    if (state === 'play' && s.S.garlicLv > 0) {
      s.garlicCd = (s.garlicCd || 0) - dt;
      if (s.garlicCd <= 0) {
        s.garlicCd = 0.45;
        const lv = s.S.garlicLv;
        const gr = 5.5 + lv * 0.5;
        const gdmg = s.S.dmg * (0.65 * lv);
        for (const e of enemies) {
          if (e.dead || e.spawn > 0 || e.t.ghost) continue;
          const dx = e.m.position.x - s.pos.x, dz = e.m.position.z - s.pos.z;
          const dist = Math.hypot(dx, dz) || 1;
          if (dist < gr + e.r) {
            hitBy(e, s, gdmg, false);
            if (!e.t.heavy) { e.kx += (dx / dist) * 3.2; e.kz += (dz / dist) * 3.2; }
          }
        }
        let burned = 0;
        if (typeof EB !== 'undefined') {
          for (const eb of EB.items) {
            if (!eb.on) continue;
            if (Math.hypot(eb.m.position.x - s.pos.x, eb.m.position.z - s.pos.z) < 3.4) {
              EB.free(eb); if (typeof q === 'function') q(['ef', eb.id]);
              if (++burned >= lv) break;
            }
          }
        }
        rawRing(s.pos.x, s.pos.z, 0xd8ff7a, gr * 0.88, 0.25);
      }
    }
    // Lõi ZNT (Thần Kiếm Zenith — Terraria): Định kỳ chém xuyên tới kẻ địch gần nhất & xoay về tàu (2 lượt DMG)
    if (state === 'play' && s.S.zenithLv > 0) {
      s.zenithCd = (s.zenithCd || 0) - dt;
      if (s.zenithCd <= 0) {
        const lv = s.S.zenithLv;
        let target = null, bestD = 22;
        for (const e of enemies) {
          if (e.dead || e.spawn > 0 || e.t.ghost) continue;
          const d = Math.hypot(e.m.position.x - s.pos.x, e.m.position.z - s.pos.z);
          if (d < bestD) { bestD = d; target = e; }
        }
        if (target) {
          s.zenithCd = Math.max(0.85, 1.85 - lv * 0.24);
          const tp = target.m.position;
          const zdmg = s.S.dmg * (1.6 * lv);
          playerBeam(s, s.pos.x, s.pos.z, tp.x, tp.z, 0.95, 0.22, 0x42f5ff, zdmg);
          playerBeam(s, tp.x, tp.z, s.pos.x, s.pos.z, 0.75, 0.22, 0xff7ae6, zdmg);
          rawRing(tp.x, tp.z, 0x42f5ff, 3.2, 0.26);
        }
      }
    }
    let regenRate = s.S.regen || 0;
    if (s.S.lastStandLv > 0 && s.S.hp < s.S.maxHp * 0.35) regenRate += 3.0 * s.S.lastStandLv;
    if (regenRate) s.S.hp = Math.min(s.S.maxHp, s.S.hp + regenRate * dt);

    // Lõi PSN (Độc Tố Linh Lan): Trường độc bán kính 5.5m ăn mòn quái quanh tàu mỗi 0.5s
    if (state === 'play' && s.S.poisonLv > 0) {
      s.poisonCd = (s.poisonCd || 0) - dt;
      if (s.poisonCd <= 0) {
        s.poisonCd = 0.5;
        const pr = 5.5 + s.S.poisonLv * 0.6;
        const pdmg = s.S.dmg * (0.45 * s.S.poisonLv);
        for (const e of enemies) {
          if (e.dead || e.spawn > 0 || e.t.ghost) continue;
          if (Math.hypot(e.m.position.x - s.pos.x, e.m.position.z - s.pos.z) < pr + e.r) {
            hitBy(e, s, pdmg, false);
          }
        }
      }
    }

    // Lõi Meiling (MLG): Tự hồi Khiên Thất Sắc định kỳ
    if (s.S.mlgShield > 0 && !s.mlgReady) {
      s.mlgCd = (s.mlgCd || 0) - dt;
      if (s.mlgCd <= 0) {
        s.mlgReady = true;
        rawRing(s.pos.x, s.pos.z, 0x3be8ff, 2.2, 0.35);
      }
    }

    // Lõi Reimu (RMU): Tự động phóng Bùa Trấn Yêu dẫn đường tìm kẻ địch gần nhất
    if (state === 'play' && s.S.rmuAmulet > 0) {
      s.rmuCd = (s.rmuCd || 0) - dt;
      if (s.rmuCd <= 0) {
        s.rmuCd = Math.max(0.65, 1.25 - s.S.rmuAmulet * 0.12);
        const targets = enemies.filter(e => !e.dead && e.spawn <= 0 && !e.t.ghost)
          .sort((a, b) => Math.hypot(a.m.position.x - s.pos.x, a.m.position.z - s.pos.z) - Math.hypot(b.m.position.x - s.pos.x, b.m.position.z - s.pos.z));
        const count = Math.min(s.S.rmuAmulet, targets.length);
        for (let k = 0; k < count; k++) {
          const tgtE = targets[k];
          const ang = Math.atan2(tgtE.m.position.x - s.pos.x, tgtE.m.position.z - s.pos.z);
          const b = PB.get();
          const bspd = s.S.bspd * 0.92;
          b.m.position.set(s.pos.x + Math.sin(ang) * 0.8, 0.9, s.pos.z + Math.cos(ang) * 0.8);
          b.v.set(Math.sin(ang) * bspd, 0, Math.cos(ang) * bspd); b.spd = bspd;
          b.life = 1.4; b.pierce = Math.max(0, s.S.pierce); b.hit.clear(); b.r = 0.28; b.owner = s.id; b.id = ++bSeq;
          b.homing = true;
          b.core.scale.set(0.95, 0.95, 2.6);
          if (b.shell) { b.shell.scale.set(1.15, 1.15, 2.8); b.shell.material.color.setHex(0xff527a); }
          if (b.halo) b.halo.scale.setScalar(1.3);
          b.m.rotation.y = ang;
          b.gl.material.color.setHex(0xff527a); b.gl.scale.setScalar(1.35);
          b.core.material.color.setHex(0xfff0f5);
        }
      }
    }

    // Xử lý hiệu ứng & cơ chế Chiêu Tất Sát Diện Rộng độc quyền
    if (s.ultActive > 0) {
      s.ultActive -= dt;
      s.ultTimer = (s.ultTimer || 0) - dt;
      if (s.ultTimer <= 0) {
        s.ultTimer = 0.24;
        const baseAng = Math.atan2(s.aim.x, s.aim.z);
        const rx = Math.cos(baseAng), rz = -Math.sin(baseAng);
        if (s.local) rawEmit(s.pos.x + rnd(-0.8, 0.8), 0.7, s.pos.z + rnd(-0.8, 0.8), s.colorHex, 3, 3, 0.3);

        const uDmg = s.S.dmg * (s.S.ultDmgMul || 1);
        if (s.shipClass === 'striker') {
          // Bão Tố Lôi Đình: 2 cột Lôi Quang song song (+2×cấp cột chéo cánh từ Lõi S-STM!) + Sóng đạn lông vũ điện từ
          const bmDmg = Math.max(95, uDmg * 5.8);
          for (const sOff of [-0.52, 0.52]) {
            const sx = s.pos.x + rx * sOff, sz = s.pos.z + rz * sOff;
            playerBeam(s, sx, sz, sx + s.aim.x * 34, sz + s.aim.z * 34, 0.95, 0.22, s.colorHex, bmDmg);
          }
          if (s.S.strUltStorm > 0) {
            const sideDmg = Math.max(80, uDmg * 4.8);
            for (let k = 1; k <= s.S.strUltStorm; k++) {
              for (const side of [-1, 1]) {
                const ang = baseAng + side * (0.24 * k);
                playerBeam(s, s.pos.x, s.pos.z, s.pos.x + Math.sin(ang) * 32, s.pos.z + Math.cos(ang) * 32, 0.72, 0.20, 0x38e8ff, sideDmg);
              }
            }
          }
          spawnFeatherBarrage(s, 8, 1.2 + Math.sin(tAll * 10) * 0.3, 33, s.colorHex, 4, 1.45, baseAng);
        } else if (s.shipClass === 'colossus') {
          // Tận Thế Nhiệt Hạch: Sóng xung kích diện rộng + Bão đạn pháo 360 độ
          playerShockwave(s, s.pos.x, s.pos.z, 19, Math.max(135, uDmg * 7.8), 0xff5522);
          spawnFeatherBarrage(s, 10, TAU * 0.9, 25, 0xff6622, 3, 1.85, tAll * 2.5);
        } else if (s.shipClass === 'phantom') {
          // Băng Phong Tuyệt Kỹ: 2 cột Laser Băng Tuyết + Dải đạn lông vũ pha lê uốn lượn + Làm chậm quái trực tiếp (không slow-motion đồng hồ)
          for (const e of enemies) if (e && !e.dead && e.hp > 0) e.chillT = Math.max(e.chillT || 0, 2.5);
          const bmDmg = Math.max(110, uDmg * 6.5);
          for (const sOff of [-0.5, 0.5]) {
            const sx = s.pos.x + rx * sOff, sz = s.pos.z + rz * sOff;
            playerBeam(s, sx, sz, sx + s.aim.x * 36, sz + s.aim.z * 36, 1.1, 0.22, 0xb88cff, bmDmg);
          }
          const waveAng = baseAng + Math.sin(tAll * 9) * 0.38;
          spawnFeatherBarrage(s, 10, 1.45, 35, 0x55f0ff, 5, 1.55, waveAng);
        } else if (s.shipClass === 'dronemaster') {
          // Ma Trận Hủy Diệt: 4 Cột Laser Vệ Tinh xoay tròn 360 độ + Xoáy đạn lượng tử
          const bmDmg = Math.max(115, uDmg * 6.8);
          for (let i = 0; i < 4; i++) {
            const ang = tAll * 2.6 + (i / 4) * TAU;
            const ex = s.pos.x + Math.cos(ang) * 26;
            const ez = s.pos.z + Math.sin(ang) * 26;
            playerBeam(s, s.pos.x, s.pos.z, ex, ez, 0.85, 0.22, 0x2fe0d0, bmDmg);
          }
          spawnFeatherBarrage(s, 6, TAU * 0.84, 28, 0x2fe0d0, 4, 1.4, tAll * 4);
        }
      }
    }

    s.fireCd -= dt * slowAt(s.pos.x, s.pos.z);
    if (state === 'play' && s.firing && s.fireCd <= 0) {
      let rateMul = 1;
      if (s.ultActive > 0 && s.shipClass === 'striker') rateMul *= 2.4;
      if (s.dashBuffT > 0 && s.S.dashBuffLv > 0) rateMul += 0.25 * s.S.dashBuffLv;
      if (s.S.moveBuffLv > 0 && Math.hypot(s.vx, s.vz) > 2.5) rateMul += 0.08 * s.S.moveBuffLv;
      if (s.S.comboDmgLv > 0 && G && G.combo >= 20) rateMul += 0.10 * s.S.comboDmgLv;
      if (s.S.frenzyLv > 0 && s.frenzyStacks > 0) rateMul += 0.04 * s.frenzyStacks;
      if (s.S.strOverLv > 0 && s.overcharge > 0) rateMul += 0.28 * s.S.strOverLv * s.overcharge;
      s.fireCd = 1 / (s.S.rate * rateMul);
      shoot(s, false);
    }
  }
  if (G.comboT > 0) { G.comboT -= dt; if (G.comboT <= 0) G.combo = 0; }
  if (typeof updRevive === 'function') updRevive(dt);
  if (typeof updPickups === 'function') updPickups(dt);

  /* Đạn người chơi */
  for (const b of PB.items) {
    if (!b.on) continue;
    const pv = pullAt(b.m.position.x, b.m.position.z);
    if (pv.x || pv.z) {
      b.v.x += pv.x * dt * 3; b.v.z += pv.z * dt * 3;
      const l = Math.hypot(b.v.x, b.v.z) || 1;
      b.v.x *= b.spd / l; b.v.z *= b.spd / l;
      b.m.rotation.y = Math.atan2(b.v.x, b.v.z);
    }
    if (b.homing) {
      let bestE = null, bestD = 26;
      for (const e of enemies) {
        if (e.dead || e.spawn > 0 || e.t.ghost || b.hit.has(e)) continue;
        const dd = Math.hypot(e.m.position.x - b.m.position.x, e.m.position.z - b.m.position.z);
        if (dd < bestD) { bestD = dd; bestE = e; }
      }
      if (bestE) {
        const tx = bestE.m.position.x - b.m.position.x, tz = bestE.m.position.z - b.m.position.z;
        const tl = Math.hypot(tx, tz) || 1;
        b.v.x += (tx / tl * b.spd - b.v.x) * Math.min(1, dt * 10);
        b.v.z += (tz / tl * b.spd - b.v.z) * Math.min(1, dt * 10);
        const l = Math.hypot(b.v.x, b.v.z) || 1;
        b.v.x *= b.spd / l; b.v.z *= b.spd / l;
        b.m.rotation.y = Math.atan2(b.v.x, b.v.z);
      }
    }
    b.life -= dt; b.m.position.addScaledVector(b.v, dt);
    if (b.life <= 0 || Math.hypot(b.m.position.x, b.m.position.z) > RA + 5) { b.homing = false; PB.free(b); continue; }
    const owner = ships.get(b.owner); if (!owner) { PB.free(b); continue; }
    const S = owner.S;

    for (const e of enemies) {
      if (e.dead || e.spawn > 0 || b.hit.has(e) || e.t.ghost) continue;
      const dx = e.m.position.x - b.m.position.x, dz = e.m.position.z - b.m.position.z, rr = e.r + b.r;
      if (dx * dx + dz * dz < rr * rr) {
        b.hit.add(e);
        if ((e.type === 'twinA' || e.type === 'twinB') && !e.inv) {
          const fx = Math.sin(e.face), fz = Math.cos(e.face);
          if (-dx * fx - dz * fz > 0) {
            PB.free(b); q(['pf', b.id]); const bp = b.m.position;
            fireE(bp.x, bp.z, Math.atan2(owner.pos.x - bp.x, owner.pos.z - bp.z), 15, 0.95, 'crystal', 0xd8f4ff);
            rawBlockFx(bp.x, 1.2, bp.z); q(['bl', r2(bp.x), 1.2, r2(bp.z)]); break;
          }
        }
        if (e.inv) { hitBy(e, owner, 0, false); PB.free(b); q(['pf', b.id]); break; }
        const critChance = Math.min(0.98, S.crit + (b.bonusCrit || 0));
        const crit = !!b.forceCrit || (owner.ultActive > 0 && owner.shipClass === 'phantom') || (Math.random() < critChance);
        if (!e.t.heavy) { const kb = (e.type === 'tank' ? 1 : 3.5) * (S.kbMul || 1); e.kx += b.v.x / S.bspd * kb; e.kz += b.v.z / S.bspd * kb; }
        const critMult = 2.5 + (S.critMulAdd || 0);
        let hitDmg = S.dmg * (b.bonusDmgMul || 1) * (crit ? critMult : 1);
        if (b.isDrone && S.droneDmgMul) hitDmg *= S.droneDmgMul;
        if (S.strPierceAmp > 0 && b.hit.size > 1) hitDmg *= (1 + (b.hit.size - 1) * S.strPierceAmp);
        if (S.colHpDmgLv > 0) hitDmg *= (1 + Math.floor(S.maxHp / 100) * 0.12 * S.colHpDmgLv);
        if (S.frenzyLv > 0 && owner.frenzyStacks > 0) hitDmg *= (1 + 0.03 * owner.frenzyStacks);
        if (crit && S.phaFrostCrit > 0 && e.chillT > 0) hitDmg *= (1 + S.phaFrostCrit);

        // Các Lõi Nhỏ cộng hưởng Sát thương theo khoảng cách / máu mục tiêu / Boss / Combo / Vàng / Trạng thái
        const distToOwner = Math.hypot(e.m.position.x - owner.pos.x, e.m.position.z - owner.pos.z);
        if (S.farBonus > 0 && distToOwner > 11) hitDmg *= (1 + S.farBonus);
        if (S.closeBonus > 0 && distToOwner < 7.5) hitDmg *= (1 + S.closeBonus);
        if (S.firstHitBonus > 0 && e.hp > e.max * 0.9) hitDmg *= (1 + S.firstHitBonus);
        if (S.execBonus > 0 && e.hp < e.max * 0.35) hitDmg *= (1 + S.execBonus);
        if (S.bossBonus > 0 && e.t.boss) hitDmg *= (1 + S.bossBonus);
        if (S.dashBuffLv > 0 && owner.dashBuffT > 0) hitDmg *= (1 + 0.15 * S.dashBuffLv);
        if (S.moveBuffLv > 0 && Math.hypot(owner.vx, owner.vz) > 2.5) hitDmg *= (1 + 0.12 * S.moveBuffLv);
        if (S.ultDmgMul > 1 && owner.ultActive > 0) hitDmg *= S.ultDmgMul;
        if (S.comboDmgLv > 0 && G && G.combo >= 20) hitDmg *= (1 + 0.16 * S.comboDmgLv);
        if (S.greedLv > 0 && G && G.gold > 0) hitDmg *= (1 + Math.min(0.30 * S.greedLv, Math.floor(G.gold / 100) * 0.02 * S.greedLv));
        if (S.frostLv > 0 && e.chillT > 0) hitDmg *= (1 + 0.10 * S.frostLv);
        if (e.bleedStacks > 0) hitDmg *= (1 + Math.min(0.30, e.bleedStacks * 0.06));

        // Hiệu ứng khi bắn trúng từ Lõi Nhỏ: Băng (FRS), Lửa (IGN), Huyết Ấn (BLD), Nổ mảnh (SPL), Chí mạng (CRH/CRU/CRS)
        if (S.frostLv > 0) e.chillT = Math.max(e.chillT || 0, 2.0);
        if (S.igniteLv > 0 && Math.random() < 0.20 * S.igniteLv) {
          e.burnT = Math.max(e.burnT || 0, 2.5);
          e.burnDps = Math.max(e.burnDps || 0, S.dmg * 0.35 * S.igniteLv);
          e.burnOwner = owner;
        }
        if (S.bleedLv > 0) e.bleedStacks = Math.min(5, (e.bleedStacks || 0) + S.bleedLv);
        if (S.splashChance > 0 && Math.random() < S.splashChance) {
          pendingBoom.push({ x: e.m.position.x, z: e.m.position.z, r: 2.3, dmg: S.dmg * 0.5, boom: 0, src: S.dmg });
        }
        if (crit) {
          if (S.critHealLv > 0) {
            owner.critHealCnt = (owner.critHealCnt || 0) + 1;
            if (owner.critHealCnt >= 12) { owner.critHealCnt = 0; owner.S.hp = Math.min(owner.S.maxHp, owner.S.hp + 3 * S.critHealLv); }
          }
          if (S.critUltAdd > 0 && typeof owner.chargeUlt === 'function') owner.chargeUlt(S.critUltAdd * (S.ultGainMul || 1));
          if (S.critSpdLv > 0) owner.critSpdT = 1.8;
        }

        // Lõi Mokou (MKO): +18% DMG/cấp khi giáp dưới 50%
        if (S.mkoRevive > 0 && owner.S.hp < owner.S.maxHp * 0.5) hitDmg *= (1 + 0.18 * S.mkoRevive);
        // Lõi Flandre (FLN): +25% DMG lên Boss/mục tiêu trên 60% máu + nổ bồi Huyết Quang Laevateinn
        if (S.flanBurst > 0) {
          if (e.t.boss || e.hp > e.max * 0.6) hitDmg *= 1.25;
          if (Math.random() < 0.16 * S.flanBurst) {
            pendingBoom.push({ x: e.m.position.x, z: e.m.position.z, r: 2.6 + S.flanBurst * 0.5, dmg: S.dmg * (0.75 * S.flanBurst), boom: 0, src: S.dmg });
            rawRing(e.m.position.x, e.m.position.z, 0xff2855, 2.2, 0.22);
          }
        }
        // Lõi Marisa (MRS): Gắn Thiêu Đốt (Burn DoT)
        if (S.mrsBurn > 0) {
          e.burnT = 3.5;
          e.burnDps = Math.max(e.burnDps || 0, S.dmg * 0.42 * S.mrsBurn);
          e.burnOwner = owner;
        }
        // Lõi Reisen (RSN): Đòn Chí Mạng làm chậm quái 25% & tỏa tia Ảo Ảnh Tím sang quái gần
        if (crit && S.rsnEcho > 0) {
          e.chillT = 2.5;
          const echoes = 2 + Math.floor(S.rsnEcho / 2);
          let firedE = 0;
          for (const other of enemies) {
            if (other === e || other.dead || other.spawn > 0 || other.t.ghost) continue;
            const od = Math.hypot(other.m.position.x - e.m.position.x, other.m.position.z - e.m.position.z);
            if (od < 9.5) {
              hitBy(other, owner, S.dmg * (0.6 + S.rsnEcho * 0.15), false);
              bolt(e.m.position.clone(), other.m.position.clone());
              if (++firedE >= echoes) break;
            }
          }
        }
        // Lõi ZEU (Thiên Lôi Zeus — Hades): Đòn Chí Mạng gọi sét Thiên Lôi xuống mục tiêu (CD 0.45s)
        if (crit && S.zeusLv > 0 && (owner.zeusCd || 0) <= 0 && typeof strikeZeusBolt === 'function') {
          owner.zeusCd = 0.45;
          strikeZeusBolt(owner);
        }
        // Lõi UKL (Đàn Ukulele Sấm Sét — Risk of Rain 2): 24% giật sét liên hoàn sang 3 + cấp kẻ địch
        if (S.ukuleleLv > 0 && Math.random() < 0.24) {
          const maxJumps = 3 + S.ukuleleLv;
          const uDmg = S.dmg * (0.80 + 0.18 * S.ukuleleLv);
          let jumps = 0;
          for (const other of enemies) {
            if (other === e || other.dead || other.spawn > 0 || other.t.ghost) continue;
            if (Math.hypot(other.m.position.x - e.m.position.x, other.m.position.z - e.m.position.z) < 12) {
              hitBy(other, owner, uDmg, false);
              bolt(e.m.position.clone(), other.m.position.clone());
              if (++jumps >= maxJumps) break;
            }
          }
        }
        // Lõi UKR (Đồng Xu Phản Xạ — Ultrakill): Đòn Chí Mạng bật tia Đạn Vàng Ricochet khóa kẻ địch máu cao nhất
        if (crit && S.coinLv > 0) {
          let bestTarget = null, bestHp = -1;
          for (const other of enemies) {
            if (other === e || other.dead || other.spawn > 0 || other.t.ghost) continue;
            if (Math.hypot(other.m.position.x - e.m.position.x, other.m.position.z - e.m.position.z) < 18 && other.hp > bestHp) {
              bestHp = other.hp;
              bestTarget = other;
            }
          }
          if (bestTarget) {
            const cDmg = S.dmg * (1.35 + 0.25 * S.coinLv);
            hitBy(bestTarget, owner, cDmg, true);
            bolt(e.m.position.clone(), bestTarget.m.position.clone());
            rawRing(bestTarget.m.position.x, bestTarget.m.position.z, 0xffd700, 2.0, 0.2);
          }
        }
        // Vệ Binh Khiên (shielder): Tấm khiên mặt trước (+Z) giảm -75% sát thương đạn trực diện!
        if (e.type === 'shielder') {
          const fx = Math.sin(e.m.rotation.y), fz = Math.cos(e.m.rotation.y);
          const inX = b.m.position.x - e.m.position.x, inZ = b.m.position.z - e.m.position.z;
          const inL = Math.hypot(inX, inZ) || 1;
          if ((inX * fx + inZ * fz) / inL > 0.32) {
            hitDmg *= 0.25;
            rawBlockFx(b.m.position.x, 1.0, b.m.position.z);
          }
        }
        hitBy(e, owner, hitDmg, crit);
        const effChain = S.chain + ((S.strOverLv > 0 && owner.overcharge > 0) ? 0.10 * S.strOverLv * owner.overcharge : 0);
        if ((effChain > 0 && Math.random() < effChain) || (owner.ultActive > 0 && owner.shipClass === 'striker')) chain(e, owner);
        if (b.pierce-- <= 0) { b.homing = false; b.isDrone = false; b.forceCrit = false; b.bonusCrit = 0; b.bonusDmgMul = 1; PB.free(b); q(['pf', b.id]); break; }
      }
    }
  }

  /* Đạn kẻ địch */
  for (const b of EB.items) {
    if (!b.on) continue;
    b.life -= dt; b.m.position.addScaledVector(b.v, dt);
    if (b.spin && b.activeShape) b.activeShape.rotation.y += dt * b.spin;
    const p = b.m.position;
    if (b.life <= 0 || Math.hypot(p.x, p.z) > RA + 4) { EB.free(b); continue; }
    if (state !== 'play') continue;
    for (const s of ships.values()) {
      if (s.dead) continue;
      const dx = p.x - s.pos.x, dz = p.z - s.pos.z, rr = 0.45 + b.r;
      if (dx * dx + dz * dz < rr * rr) {
        if (s.inv > 0 || s.dashT > 0) continue;
        EB.free(b); q(['ef', b.id]); hurt(s, enemyDmg(12 + G.wave * 0.8)); break;
      }
    }
  }

  /* Laser Beams */
  for (const bm of beams) {
    if (!bm.dmg || bm.t < bm.warn || bm.t > bm.warn + bm.fire) continue;
    for (const s of ships.values()) {
      if (s.dead || bm.hit.has(s.id)) continue;
      if (segDist(s.pos.x, s.pos.z, bm.x1, bm.z1, bm.x2, bm.z2) < bm.w * 0.5 + 0.45 && s.dashT <= 0 && s.inv <= 0) {
        bm.hit.add(s.id); hurt(s, bm.dmg);
      }
    }
  }

  /* Sóng chấn động */
  for (let i = shocks.length - 1; i >= 0; i--) {
    const w = shocks[i]; w.r += w.spd * dt;
    if (w.r > w.maxR) { shocks.splice(i, 1); continue; }
    for (const s of ships.values()) {
      if (s.dead || w.hit.has(s.id)) continue;
      const d = Math.hypot(s.pos.x - w.x, s.pos.z - w.z);
      if (Math.abs(d - w.r) < 0.9 && s.dashT <= 0) { w.hit.add(s.id); hurt(s, w.dmg); }
    }
  }

  /* Kẻ địch */
  for (let i = 0; i < enemies.length; i++) {
    const e = enemies[i]; if (e.dead) continue;
    const m = e.m;
    if (e.spawn > 0) {
      e.spawn -= dt; const s = 1 - Math.max(e.spawn, 0) / (e.spawn0 || 0.45);
      m.scale.setScalar(Math.max(0.01, easeBack(Math.min(1, s))) * e.size);
      m.rotation.y += dt * 6; continue;
    }
    m.scale.setScalar(e.size);
    const tgt = nearestShip(m.position.x, m.position.z);
    const tx = tgt ? tgt.pos.x : 0, tz = tgt ? tgt.pos.z : 0;
    const dx = tx - m.position.x, dz = tz - m.position.z, d = Math.hypot(dx, dz) || 1;
    let ax = dx / d, az = dz / d, spd = e.spd, custom = false;
    // Hiệu ứng làm chậm từ Lõi Reisen (RSN) & sát thương Thiêu Đốt từ Lõi Marisa (MRS)
    if (e.chillT > 0) { e.chillT -= dt; spd *= 0.75; }
    if (e.burnT > 0) {
      e.burnT -= dt;
      e.burnTick = (e.burnTick || 0) - dt;
      if (e.burnTick <= 0) {
        e.burnTick = 0.35;
        if (e.burnOwner) hitBy(e, e.burnOwner, (e.burnDps || 4) * 0.35, false);
        else damage(e, (e.burnDps || 4) * 0.35, false);
        rawEmit(m.position.x, m.position.y + 0.3, m.position.z, 0xff9a3d, 2, 2.5, 0.25);
        if (e.dead) continue;
      }
    }

    if (e.ai) {
      const r = e.ai(e, dt, tgt, dx, dz, d);
      if (r === false) custom = true; else { ax = r[0]; az = r[1]; spd = r[2]; }
    } else if (e.type === 'shooter') {
      const rg = e.t.range;
      if (d < rg * 0.55) { ax = -ax; az = -az; }
      else if (d < rg) { const sx = -az * e.dir, sz = ax * e.dir; ax = sx; az = sz; spd *= 0.7; }
      e.cd -= dt;
      if (tgt && e.cd <= 0 && d < rg + 4 && state === 'play') {
        const frMul = typeof diffCfg === 'function' ? (diffCfg().fireRateMul || 1) : 1;
        e.cd = (e.t.fire / frMul) * rnd(0.8, 1.2); fireE(m.position.x, m.position.z, Math.atan2(dx, dz), 11);
        e.flash = 0.12; snd('enemyShot');
      }
    } else if (e.type === 'lancer') {
      // Kỵ Sĩ Xung Kích: Áp sát 12m -> dừng tụ lực 0.65s (st=1) -> lao siêu tốc 0.5s (st=2)!
      const frMul = typeof diffCfg === 'function' ? (diffCfg().fireRateMul || 1) : 1;
      e.cd -= dt;
      if (e.st === 1) {
        spd = 0.4;
        e.chargeT -= dt;
        m.rotation.y = Math.atan2(e.cAx || ax, e.cAz || az);
        if (e.chargeT <= 0) {
          e.st = 2; e.dashT = 0.48;
          rawEmit(m.position.x, 0.9, m.position.z, 0xff3b7f, 10, 6, 0.3);
          snd('dash');
        }
      } else if (e.st === 2) {
        ax = e.cAx || ax; az = e.cAz || az; spd = 19.5;
        e.dashT -= dt;
        if (Math.random() < 0.45) rawEmit(m.position.x, 0.85, m.position.z, 0xff70a6, 2, 2.5, 0.2);
        if (e.dashT <= 0) { e.st = 0; e.cd = (2.8 / frMul) * rnd(0.85, 1.15); }
      } else if (tgt && e.cd <= 0 && d < 12.5 && d > 3.2 && state === 'play') {
        e.st = 1; e.chargeT = 0.65; e.cAx = ax; e.cAz = az;
        rawRing(m.position.x, m.position.z, 0xff3b7f, 2.6, 0.45);
        e.flash = 0.2;
      }
    } else if (e.type === 'sniper') {
      // Xạ Thủ Quang Tuyến: Giữ khoảng cách xa -> khóa ngắm & bắn Tia Laser Quang Tuyến (rawBeam) có cảnh báo 0.85s!
      const rg = e.t.range;
      if (d < rg * 0.65) { ax = -ax; az = -az; }
      else if (d < rg) { const sx = -az * e.dir, sz = ax * e.dir; ax = sx; az = sz; spd *= 0.55; }
      e.cd -= dt;
      if (e.st === 1) {
        spd = 0.25;
        e.aimT -= dt;
        if (e.aimT <= 0) e.st = 0;
      } else if (tgt && e.cd <= 0 && d < rg + 6 && state === 'play') {
        const frMul = typeof diffCfg === 'function' ? (diffCfg().fireRateMul || 1) : 1;
        e.cd = (e.t.fire / frMul) * rnd(0.9, 1.15);
        e.st = 1; e.aimT = 0.95;
        const ang = Math.atan2(dx, dz);
        const ex = m.position.x + Math.sin(ang) * 28, ez = m.position.z + Math.cos(ang) * 28;
        if (typeof rawBeam === 'function') {
          rawBeam(m.position.x, m.position.z, ex, ez, 0.68, 0.85, 0.26, 0x38f0ff, enemyDmg(18 + G.wave * 0.7));
        }
        e.flash = 0.25;
      }
    } else if (e.type === 'bomber') {
      // Cảm Tử Hư Không: Lao nhanh về phía tàu; áp sát < 3.2m sẽ tự phát nổ tung vòng đạn lửa (không tính là tàu giết!)
      if (tgt && d < 3.2 && state === 'play') {
        e.killedByShip = false;
        kill(e);
        continue;
      }
    } else if (e.type === 'shielder') {
      // Vệ Binh Khiên: Luôn xoay mặt khiên về phía tàu & bắn chùm 3 viên đạn hình quạt!
      if (d < 6.5) spd *= 0.4;
      e.cd -= dt;
      if (tgt && e.cd <= 0 && d < e.t.range + 4 && state === 'play') {
        const frMul = typeof diffCfg === 'function' ? (diffCfg().fireRateMul || 1) : 1;
        e.cd = (e.t.fire / frMul) * rnd(0.85, 1.15);
        const baseA = Math.atan2(dx, dz);
        for (const off of [-0.22, 0, 0.22]) fireE(m.position.x, m.position.z, baseA + off, 10.2, 0.95, 'crystal', 0x63c8ff);
        e.flash = 0.14; snd('enemyShot');
      }
    } else if (e.type === 'healer') {
      // Tu Sĩ Hồi Phục: Giữ khoảng cách hỗ trợ & cứ mỗi 3.2s phát Sóng Hồi Máu +22% cho quái thường trong bán kính 9m!
      const rg = e.t.range;
      if (d < rg * 0.75) { ax = -ax; az = -az; }
      else if (d < rg) { const sx = -az * e.dir, sz = ax * e.dir; ax = sx; az = sz; spd *= 0.65; }
      e.cd -= dt;
      if (e.cd <= 0 && state === 'play') {
        const frMul = typeof diffCfg === 'function' ? (diffCfg().fireRateMul || 1) : 1;
        e.cd = (e.t.fire / frMul) * rnd(0.9, 1.1);
        let healedAny = false;
        for (const ally of enemies) {
          if (ally === e || ally.dead || ally.spawn > 0 || ally.t.boss || ally.t.part) continue;
          if (ally.hp < ally.max && Math.hypot(ally.m.position.x - m.position.x, ally.m.position.z - m.position.z) < 9.0) {
            ally.hp = Math.min(ally.max, ally.hp + ally.max * 0.22);
            rawEmit(ally.m.position.x, ally.m.position.y + 0.4, ally.m.position.z, 0x4dff9b, 4, 3, 0.35);
            healedAny = true;
          }
        }
        rawRing(m.position.x, m.position.z, 0x4dff9b, healedAny ? 9.0 : 5.2, 0.45);
        if (tgt && d < rg + 5) {
          const baseA = Math.atan2(dx, dz);
          for (const off of [-0.18, 0.18]) fireE(m.position.x, m.position.z, baseA + off, 9.5, 0.9, 'orb', 0x4dff9b);
        }
        e.flash = 0.15;
      }
    } else if (e.type === 'boss') {
      const r = bossAI(e, dt, dx, dz, d); ax = r[0]; az = r[1]; spd = r[2];
    }
    if (e.dead) continue;

    if (!custom) {
      if (!e.t.heavy || e.type === 'golem' || e.type === 'boss') for (let j = i + 1; j < enemies.length; j++) {
        const o = enemies[j]; if (o.dead || o.t.ghost || (o.t.heavy && o.type !== 'golem' && o.type !== 'boss')) continue;
        const sx = o.m.position.x - m.position.x, sz = o.m.position.z - m.position.z, rr = (e.r + o.r) * 0.95, d2 = sx * sx + sz * sz;
        if (d2 < rr * rr && d2 > 1e-4) {
          const dd = Math.sqrt(d2), push = (rr - dd) * 0.5 / dd;
          const we = e.type === 'boss' ? 0.1 : 1, wo = o.type === 'boss' ? 0.1 : 1;
          m.position.x -= sx * push * we; m.position.z -= sz * push * we;
          o.m.position.x += sx * push * wo; o.m.position.z += sz * push * wo;
        }
      }
      const k = Math.min(1, dt * 5);
      e.vx += (ax * spd - e.vx) * k; e.vz += (az * spd - e.vz) * k;
      m.position.x += (e.vx + e.kx) * dt; m.position.z += (e.vz + e.kz) * dt;
      const kd = Math.pow(0.02, dt); e.kx *= kd; e.kz *= kd;
      const el = Math.hypot(m.position.x, m.position.z);
      if (el > RA - 0.5) { m.position.x *= (RA - 0.5) / el; m.position.z *= (RA - 0.5) / el; }
      e.ph += dt;
      if (!e.ai) {
        m.position.y = e.t.y + Math.sin(e.ph * 3) * 0.15;
        if (e.t.face) {
          const want = ((e.type === 'shooter' || e.type === 'sniper' || e.type === 'shielder' || e.type === 'healer') && tgt)
            ? Math.atan2(dx, dz)
            : Math.atan2(e.vx, e.vz);
          m.rotation.y = lerpAngle(m.rotation.y, want, Math.min(1, dt * 8));
          m.rotation.z = Math.sin(e.ph * 6) * 0.12;
        } else {
          m.rotation.y += dt * (e.type === 'tank' ? 0.8 : 2.2);
          m.rotation.x += dt * (e.type === 'boss' ? 0.4 : 1.1);
        }
      }
    }
    e.flash -= dt; e.flashV = e.flash > 0 ? 1 : 0;

    if (e.t.ghost) continue;
    for (const s of ships.values()) {
      if (s.dead || e.dead) continue;
      const sx = s.pos.x - m.position.x, sz = s.pos.z - m.position.z, sd = Math.hypot(sx, sz) || 1;
      const airborne = e.type === 'golem' && e.st === 1;
      if (state === 'play' && sd < e.r + 0.55 && s.dashT <= 0 && !airborne && e.t.dmg > 0) {
        if (e.type === 'thief') thiefTouch(e, s);
        hurt(s, enemyDmg(e.t.dmg));
        if (!e.t.heavy) { e.kx -= sx / sd * 10; e.kz -= sz / sd * 10; }
      }
      if (s.dashT > 0 && s.upg.dash && sd < e.r + 1 && e.dashHit[s.id] !== s.dashId) {
        e.dashHit[s.id] = s.dashId; hitBy(e, s, s.S.dmg * 3, true);
      }
      if (s.blades.length && e.orbitCd <= 0 && !e.dead) {
        for (const b of s.blades) {
          const bx = b.position.x - m.position.x, bz = b.position.z - m.position.z;
          if (bx * bx + bz * bz < (e.r + 0.6) * (e.r + 0.6)) {
            hitBy(e, s, s.S.dmg * 0.9 * (s.S.orbDmgMul || 1), false); e.orbitCd = 0.3 / (s.S.orbSpdMul || 1);
            if (!e.t.heavy) { e.kx -= ax * 5; e.kz -= az * 5; }
            break;
          }
        }
      }
    }
    e.orbitCd -= dt;
  }

  /* Nổ dây chuyền */
  const booms = pendingBoom.splice(0, 30);
  for (const bm of booms) {
    ring(bm.x, bm.z, 0xff9a3d, bm.r, 0.35);
    emit(bm.x, 0.5, bm.z, 0xff9a3d, 14, bm.r * 3, 0.45);
    for (const e of enemies) {
      if (e.dead || e.spawn > 0 || e.t.ghost) continue;
      const dx = e.m.position.x - bm.x, dz = e.m.position.z - bm.z;
      if (dx * dx + dz * dz < (bm.r + e.r) * (bm.r + e.r)) {
        e.lastBoom = bm.boom; e.lastDmg = bm.src; e.killedByShip = true; damage(e, bm.dmg, false);
      }
    }
  }

  /* Dọn quái chết */
  for (let i = enemies.length - 1; i >= 0; i--) {
    const e = enemies[i];
    if (e.dead) { disposeEnemy(e); enemies.splice(i, 1); }
  }

  /* Thanh máu Boss */
  if (G.fight) {
    let hp = 0; let inv = false;
    for (const e of enemies) {
      if (e.dead) continue;
      if (e.t.boss || e.t.bar) { hp += Math.max(0, e.hp); if (e.t.boss && e.inv) inv = true; }
    }
    G.bossR = clamp(hp / G.bossMax, 0, 1); G.bossInv = inv;
    if (G.fight.kind === -1) G.bossInfo = '';
  } else {
    G.bossR = 0; G.bossInv = false;
  }

  /* Tinh thể EXP bay */
  const thief = enemies.find(e => !e.dead && e.type === 'thief' && e.spawn <= 0);
  const hole = enemies.find(e => !e.dead && e.type === 'hole' && e.st === 0 && e.spawn <= 0);
  for (const g of GM.items) {
    if (!g.on) continue;
    g.t += dt;
    const p = g.m.position, s = nearestShip(p.x, p.z);
    let thf = null;
    for (const sink of [thief, hole]) {
      if (!sink) continue;
      const qd = Math.hypot(sink.m.position.x - p.x, sink.m.position.z - p.z);
      if (qd < (sink === hole ? 9 : 12) && (!s || qd < Math.hypot(s.pos.x - p.x, s.pos.z - p.z))) { thf = sink; break; }
    }
    if (thf) {
      const dx = thf.m.position.x - p.x, dz = thf.m.position.z - p.z, d = Math.hypot(dx, dz) || 1;
      g.v.x += (dx / d * 16 - g.v.x) * Math.min(1, dt * 6);
      g.v.z += (dz / d * 16 - g.v.z) * Math.min(1, dt * 6);
      p.x += g.v.x * dt; p.z += g.v.z * dt; g.m.rotation.y += dt * 3;
      if (d < thf.r) {
        GM.free(g); emit(p.x, 0.6, p.z, thf.t.col, 4, 3, 0.3);
        if (thf === thief) { thief.xpStore += g.val; thief.grow += 0.015; thief.hp = Math.min(thief.max, thief.hp + thief.max * 0.004); }
        else { hole.hp = Math.min(hole.max, hole.hp + hole.max * 0.012); }
      }
      continue;
    }
    if (!s) {
      const f = Math.pow(0.05, dt); g.v.x *= f; g.v.z *= f; p.x += g.v.x * dt; p.z += g.v.z * dt; continue;
    }
    const dx = s.pos.x - p.x, dz = s.pos.z - p.z, d = Math.hypot(dx, dz) || 1;
    if (state === 'play' && (d < s.S.magnet || G.vacuum)) {
      const sp = Math.max(10, 28 - d) * (G.vacuum ? 1.6 : 1);
      g.v.x += (dx / d * sp - g.v.x) * Math.min(1, dt * 8); g.v.z += (dz / d * sp - g.v.z) * Math.min(1, dt * 8);
    } else {
      const f = Math.pow(0.05, dt); g.v.x *= f; g.v.z *= f;
    }
    p.x += g.v.x * dt; p.z += g.v.z * dt;
    p.y = 0.24 + Math.sin(g.t * 3.2) * 0.05; g.m.rotation.y += dt * 2.2;
    if (state === 'play' && d < 0.95) {
      const pickCol = (typeof isCampaignRun === 'function' && isCampaignRun()) ? 0xffd24a : 0x3ec4a4;
      GM.free(g); gainXp(g.val); snd('pick'); emit(p.x, p.y, p.z, pickCol, 2, 2.0, 0.2);
    }
  }
}

function guestUpdate(dt) {
  G.time += dt;
  if (state === 'play' && me && !me.dead && !me.downed) controlLocal(dt);
  const k = Math.min(1, dt * 14);
  for (const s of ships.values()) {
    if (s.local || s.dead || s.downed) continue;
    s.pos.x += (s.tx - s.pos.x) * k; s.pos.z += (s.tz - s.pos.z) * k;
    s.g.rotation.y = lerpAngle(s.g.rotation.y, s.tRy, k); s.g.rotation.z += (s.tRz - s.g.rotation.z) * k;
    if (s.boostT > 0) s.boostT -= dt;
    if (s.ultCooldown > 0) s.ultCooldown -= dt;
    if (s.ultActive > 0) s.ultActive -= dt;
  }
  for (const s of ships.values()) {
    if (s.drones && s.drones.length) {
      for (let i = 0; i < s.drones.length; i++) s.drones[i].update(dt, true);
    }
  }
  if (typeof updRevive === 'function') updRevive(dt);
  if (typeof updPickups === 'function') updPickups(dt);
  for (const b of PB.items) {
    if (!b.on) continue;
    const pv = pullAt(b.m.position.x, b.m.position.z);
    if (pv.x || pv.z) {
      b.v.x += pv.x * dt * 3; b.v.z += pv.z * dt * 3;
      const l = Math.hypot(b.v.x, b.v.z) || 1; b.v.x *= b.spd / l; b.v.z *= b.spd / l;
    }
    b.life -= dt; b.m.position.addScaledVector(b.v, dt);
    if (b.life <= 0) { PB.free(b); if (b.id) netPB.delete(b.id); continue; }
    if (b.id) continue;
    for (const e of netEn.values()) {
      if (b.hit.has(e) || e.m.scale.x < 0.3 || e.t.ghost) continue;
      const dx = e.m.position.x - b.m.position.x, dz = e.m.position.z - b.m.position.z, rr = e.t.r * Math.max(0.5, e.m.scale.x) + b.r;
      if (dx * dx + dz * dz < rr * rr) {
        b.hit.add(e); if (e.inv || b.pierce-- <= 0) { PB.free(b); break; }
      }
    }
  }
  for (const b of EB.items) {
    if (!b.on) continue;
    b.life -= dt; b.m.position.addScaledVector(b.v, dt);
    if (b.spin && b.activeShape) b.activeShape.rotation.y += dt * b.spin;
    if (b.life <= 0) { EB.free(b); netEB.delete(b.id); }
  }
  for (const e of netEn.values()) {
    if (e.tx === undefined) continue;
    e.m.position.x += (e.tx - e.m.position.x) * k; e.m.position.y += (e.ty - e.m.position.y) * k; e.m.position.z += (e.tz - e.m.position.z) * k;
    e.m.rotation.y = lerpAngle(e.m.rotation.y, e.tRy, k); e.m.rotation.x = lerpAngle(e.m.rotation.x, e.tRx, k);
  }
  for (const g of GM.items) {
    if (!g.on) continue;
    g.t += dt; g.m.position.y = 0.24 + Math.sin(g.t * 3.2) * 0.05; g.m.rotation.y += dt * 2.2;
  }
}

/* ---------- Khởi chạy Trò chơi (Bootstrap Game Engine) ---------- */
let engine = null;

function initGame() {
  if (typeof applyQuality === 'function') applyQuality();
  resize();
  menuShip();
  showBest();
  loadKing();

  engine = new GameEngine();
  engine.init();
}

initGame();
