/* ==========================================================================
   ReChoice - js/entities/Pickup.js
   Battlefield Pickup Class - Đóng gói Vật phẩm Rơi Chiến Trường 3D
   ========================================================================== */
'use strict';

class PickupItem extends Entity {
  constructor(mesh, inner, gl, floorRing, meshes, extras) {
    super(mesh);
    this.inner = inner;
    this.gl = gl;
    this.floorRing = floorRing;
    this.meshes = meshes; // { heal, magnet, nuke, boost }
    this.outerRing = extras ? extras.outerRing : null;
    this.beam = extras ? extras.beam : null;
    this.badge = extras ? extras.badge : null;
    this.badgeMats = extras ? extras.badgeMats : null;
    this.animParts = extras ? extras.animParts : null;
    this.type = 'heal';
    this.life = 0;
    this.t = 0;
  }

  spawn(type, x, z) {
    const def = PK_TYPES[type];
    if (!def) return;
    this.type = type;
    this.life = 20;
    this.t = Math.random() * 6;
    this.pos.set(x, 0.92, z);
    this.m.visible = true;
    this.on = true;

    this.gl.material.color.setHex(def.col);
    this.floorRing.material.color.setHex(def.col);
    if (this.outerRing && this.outerRing.material) this.outerRing.material.color.setHex(def.col);
    if (this.beam && this.beam.material) this.beam.material.color.setHex(def.col);
    if (this.badge && this.badgeMats && this.badgeMats[type]) {
      this.badge.material = this.badgeMats[type];
      this.badge.visible = true;
    }

    this.meshes.heal.visible = (type === 'heal');
    this.meshes.magnet.visible = (type === 'magnet');
    this.meshes.nuke.visible = (type === 'nuke');
    this.meshes.boost.visible = (type === 'boost');
    if (this.meshes.ticket) this.meshes.ticket.visible = (type === 'ticket');

    spawnFx(x, z, def.col, false);
  }

  update(dt) {
    if (!this.on) return false;
    this.t += dt;
    this.life -= dt;

    if (this.life <= 0) {
      this.on = false;
      this.m.visible = false;
      return false;
    }

    // Nhấp nháy cảnh báo sắp hết hạn
    if (this.life < 4) {
      this.m.visible = (Math.sin(this.life * 16) > -0.2);
    } else {
      this.m.visible = true;
    }

    this.inner.rotation.y += dt * 1.9;
    this.pos.y = 0.92 + Math.sin(this.t * 3.2) * 0.16;
    this.floorRing.rotation.z += dt * 1.15;
    if (this.outerRing) {
      this.outerRing.rotation.z -= dt * 0.78;
      this.outerRing.scale.setScalar(1 + 0.08 * Math.sin(this.t * 4.2));
    }
    if (this.beam && this.beam.material) {
      // Tự động dịu hơn ở mức Vừa/Cao (có Bloom) để tuyệt đối không làm chói lóa mô hình 3D bên trong!
      const hasBloom = (typeof Q !== 'undefined' && Q && Q.bloom);
      this.beam.material.opacity = (hasBloom ? 0.10 : 0.16) + 0.05 * Math.sin(this.t * 4.5);
    }
    if (this.gl && this.gl.material) {
      const hasBloom = (typeof Q !== 'undefined' && Q && Q.bloom);
      this.gl.material.opacity = hasBloom ? 0.28 : 0.42;
    }
    if (this.badge) {
      this.badge.position.y = 1.48 + Math.sin(this.t * 3.6) * 0.07;
    }
    if (this.animParts) {
      if (this.type === 'magnet' && this.animParts.magRingA) {
        this.animParts.magRingA.rotation.z += dt * 4.2;
        this.animParts.magRingB.rotation.x -= dt * 3.6;
      } else if (this.type === 'boost' && this.animParts.boostCageA) {
        this.animParts.boostCageA.rotation.y += dt * 3.8;
        this.animParts.boostCageB.rotation.z -= dt * 3.2;
      } else if (this.type === 'nuke' && this.animParts.nukeRing) {
        this.animParts.nukeRing.rotation.z += dt * 3.5;
      }
    }
    return true;
  }

  collect(ship) {
    const def = PK_TYPES[this.type];
    const px = this.pos.x, pz = this.pos.z;
    rawEmit(px, 0.5, pz, def.col, 18, 5, 0.45);
    rawRing(px, pz, def.col, 2.8, 0.3);

    switch (this.type) {
      case 'heal':
        ship.heal(40);
        sfx.pickupHeal();
        rawBanner(def.label, def.msg);
        break;

      case 'magnet':
        sfx.pickupMagnet();
        if (G) {
          G.vacuum = true;
          setTimeout(() => { if (G) G.vacuum = false; }, 3500);
        }
        rawBanner(def.label, (typeof isCampaignRun === 'function' && isCampaignRun()) ? 'HÚT SẠCH TIỀN VÀNG' : def.msg);
        break;

      case 'nuke':
        sfx.pickupNuke();
        if (G) G.shake = 1.6;
        rawBanner(def.label, def.msg);
        for (const b of EB.items) if (b.on) EB.free(b);
        for (const e of enemies) {
          if (!e.dead && e.spawn <= 0) {
            e.killedByShip = false;
            e.lastBoom = 0;
            damage(e, e.t && e.t.boss ? 180 : 350, true, true);
          }
        }
        break;

      case 'boost':
        ship.boostT = Math.max(ship.boostT, 10 + ((ship.S && ship.S.boostDurAdd) ? ship.S.boostDurAdd : 0));
        sfx.pickupBuff();
        rawBanner(def.label, def.msg);
        break;

      case 'ticket':
        if (G) G.gachaTickets = (G.gachaTickets || 0) + 1;
        if (sfx.ultReady) sfx.ultReady(); else if (sfx.pickupBuff) sfx.pickupBuff();
        rawBanner(def.label, `+1 Vé Gacha Định Mệnh (Hiện có: ${G ? G.gachaTickets : 1} vé)`);
        break;
    }

    this.on = false;
    this.m.visible = false;
  }
}
