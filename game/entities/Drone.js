/* ==========================================================================
   ReChoice - js/entities/Drone.js
   Autonomous Support Drone Class - Drone Hộ Vệ Tự Hành
   ========================================================================== */
'use strict';

class Drone extends Entity {
  constructor(owner, index = 0) {
    const group = new THREE.Group();
    super(group);

    this.owner = owner;
    this.index = index;
    this.orbitRadius = 2.05;
    this.orbitSpeed = 2.35;
    this.angle = index * 2.094;
    this.fireCd = 0.25 + index * 0.22;
    this.target = null;

    // Dựng hình Vệ Tinh Tạo Tác (Idol Drone) 3D nổi bật rõ nét
    const droneMat = new THREE.MeshStandardMaterial({
      color: 0x3ef5d8,
      emissive: 0x16e0b8,
      emissiveIntensity: 1.45,
      metalness: 0.55,
      roughness: 0.18,
      flatShading: true
    });
    const ringMat = new THREE.MeshStandardMaterial({
      color: 0xffa6e2,
      emissive: 0xff52b8,
      emissiveIntensity: 1.15,
      metalness: 0.45,
      roughness: 0.2
    });
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.30, 0), droneMat);
    this.ring = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.048, 6, 18), ringMat);
    this.ring.rotation.x = Math.PI / 2;

    this.glow = glow(0x3ef5d8, 1.65, 0.72);
    this.m.add(core, this.ring, this.glow);
    if (owner && owner.pos) {
      this.pos.set(
        owner.pos.x + Math.cos(this.angle) * this.orbitRadius,
        0.85,
        owner.pos.z + Math.sin(this.angle) * this.orbitRadius
      );
    }
    scene.add(this.m);
  }

  update(dt, visualOnly = false) {
    if (!this.owner || this.owner.dead || this.owner.downed) {
      this.m.visible = false;
      return;
    }
    this.m.visible = true;

    // Quỹ đạo chia đều quanh tàu cho mọi số lượng Drone (1, 2, 3, 4, 5...)
    const total = Math.max(1, (this.owner.drones && this.owner.drones.length) ? this.owner.drones.length : 1);
    const baseT = (typeof tAll !== 'undefined' ? tAll : 0) * this.orbitSpeed;
    this.angle = baseT + (this.index / total) * Math.PI * 2;
    const ox = this.owner.pos.x;
    const oz = this.owner.pos.z;
    const tx = ox + Math.cos(this.angle) * this.orbitRadius;
    const tz = oz + Math.sin(this.angle) * this.orbitRadius;

    this.pos.x += (tx - this.pos.x) * Math.min(1, dt * 14);
    this.pos.z += (tz - this.pos.z) * Math.min(1, dt * 14);
    this.pos.y = 0.85 + Math.sin(this.angle * 2) * 0.14;

    this.ring.rotation.z += dt * 3.8;
    this.m.rotation.y += dt * 2.2;

    if (visualOnly) return;

    // Lõi D-AGS (Ma Trận Phòng Thủ Vệ Tinh — Độc quyền Chỉ Huy Drone): Tự bắn hạ đạn địch bay sát tàu!
    if (this.owner && this.owner.S && this.owner.S.drnAegisLv > 0 && state === 'play' && typeof EB !== 'undefined') {
      this.aegisCd = (this.aegisCd || 0) - dt;
      if (this.aegisCd <= 0) {
        const lv = this.owner.S.drnAegisLv;
        for (const eb of EB.items) {
          if (!eb.on) continue;
          const dist = Math.hypot(eb.m.position.x - this.pos.x, eb.m.position.z - this.pos.z);
          if (dist < 3.6 + lv * 0.5) {
            EB.free(eb);
            if (typeof q === 'function') q(['ef', eb.id]);
            if (typeof rawEmit === 'function') rawEmit(eb.m.position.x, 0.7, eb.m.position.z, 0x2fe0d0, 4, 3, 0.2);
            this.aegisCd = Math.max(0.28, 0.95 / lv);
            break;
          }
        }
      }
    }

    // Logic Tự động Tìm quái và Bắn tỉa (tầm 22m)
    this.fireCd -= dt;
    if (this.fireCd <= 0 && state === 'play') {
      const target = this.findNearestEnemy(22);
      if (target) {
        const rMul = (this.owner && this.owner.S && this.owner.S.droneRateMul) ? this.owner.S.droneRateMul : 1;
        this.fireCd = Math.max(0.20, 0.72 / rMul);
        this.shootAt(target);
      }
    }
  }

  findNearestEnemy(maxRange) {
    let nearest = null;
    let minD2 = maxRange * maxRange;
    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      if (e.dead || e.spawn > 0 || (e.t && e.t.ghost)) continue;
      const d2 = this.distSqTo(e.m.position.x, e.m.position.z);
      if (d2 < minD2) {
        minD2 = d2;
        nearest = e;
      }
    }
    return nearest;
  }

  shootAt(enemy) {
    const dx = enemy.m.position.x - this.pos.x;
    const dz = enemy.m.position.z - this.pos.z;
    const ang = Math.atan2(dx, dz);
    const spd = 28;
    const S = this.owner ? this.owner.S : null;

    // Lõi D-LZR (Đồng Bộ Laser Vệ Tinh — Độc quyền Chỉ Huy Drone): Mỗi phát thứ 4 bắn tia Laser Lượng Tử xuyên thẳng!
    if (S && S.drnBeamLv > 0 && typeof playerBeam === 'function') {
      this.shotCount = (this.shotCount || 0) + 1;
      if (this.shotCount >= 4) {
        this.shotCount = 0;
        const beamDmg = S.dmg * (1.35 + S.drnBeamLv * 0.55) * (S.droneDmgMul || 1);
        playerBeam(this.owner, this.pos.x, this.pos.z, this.pos.x + Math.sin(ang) * 24, this.pos.z + Math.cos(ang) * 24, 0.48, 0.16, 0x2fe0d0, beamDmg);
      }
    }

    const b = PB.get();
    b.m.position.set(this.pos.x, 0.7, this.pos.z);
    b.v.set(Math.sin(ang) * spd, 0, Math.cos(ang) * spd);
    b.spd = spd;
    b.life = 0.85;
    b.pierce = (S && S.drnBeamLv > 0) ? S.drnBeamLv : 0;
    b.hit.clear();
    b.r = 0.18;
    b.owner = this.owner.id;
    b.isDrone = true;
    b.homing = false;
    b.bonusCrit = 0;
    b.forceCrit = false;
    b.bonusDmgMul = 1;
    b.id = ++bSeq;

    b.core.scale.set(0.75, 0.75, 2.0);
    if (b.shell) { b.shell.scale.set(0.85, 0.85, 2.1); b.shell.material.color.setHex(0x2fe0b5); }
    if (b.halo) { b.halo.scale.setScalar(0.9); b.halo.material.color.setHex(0x3ef5d8); }
    b.m.rotation.y = ang;
    b.gl.material.color.setHex(0x2fe0b5);
    b.gl.scale.setScalar(1.05);
    b.core.material.color.setHex(0xd0fff4);

    rawEmit(this.pos.x, 0.7, this.pos.z, 0x2fe0b5, 2, 1.8, 0.12);
  }

  destroy() {
    super.destroy();
    if (this.glow && this.glow.material) this.glow.material.dispose();
  }
}
