/* ==========================================================================
   ReChoice - js/entities/Projectile.js
   Projectile Classes - Đóng gói Đạn người chơi & Đạn kẻ địch
   ========================================================================== */
'use strict';

class Projectile extends Entity {
  constructor(mesh) {
    super(mesh);
    this.v = new V3();
    this.spd = 30;
    this.life = 0;
    this.pierce = 0;
    this.hit = new Set();
    this.owner = null;
    this.id = 0;
    this.r = 0.22;
  }

  reset(x, y, z, vx, vz, life, spd) {
    this.pos.set(x, y, z);
    this.v.set(vx, 0, vz);
    this.life = life;
    this.spd = spd;
    this.hit.clear();
    this.on = true;
    this.m.visible = true;
  }

  update(dt) {
    this.life -= dt;
    this.pos.addScaledVector(this.v, dt);
    return this.life > 0;
  }
}

class PlayerBullet extends Projectile {
  constructor(group, core, gl, shell, halo) {
    super(group);
    this.core = core;
    this.gl = gl;
    this.shell = shell || null;
    this.halo = halo || null;
  }
}

class EnemyBullet extends Projectile {
  constructor(group, core, gl, shapes, outerMats, halo) {
    super(group);
    this.core = core;
    this.gl = gl;
    this.halo = halo || null;
    this.shapes = shapes || null;
    this.outerMats = outerMats || [];
    this.activeShape = null;
    this.spin = 0;
    this.kind = 'orb';
    this.r = 0.32;
  }

  setStyle(kind, col, size = 1) {
    this.kind = kind || 'orb';
    const visSize = size * 1.24;
    if (this.shapes) {
      for (const k in this.shapes) this.shapes[k].visible = (k === this.kind);
      this.activeShape = this.shapes[this.kind] || this.shapes.orb;
      if (this.activeShape) {
        this.activeShape.scale.setScalar(visSize);
        this.activeShape.rotation.set(0, 0, 0);
      }
    }
    if (col !== undefined && col !== null) {
      for (let i = 0; i < this.outerMats.length; i++) {
        this.outerMats[i].color.setHex(col);
      }
      if (this.gl && this.gl.material && this.gl.material.color) {
        this.gl.material.color.setHex(col);
      }
    }
    this.spin = (this.kind === 'star' || this.kind === 'scythe') ? 9.5
      : (this.kind === 'gear' || this.kind === 'coin') ? 6.8
      : (this.kind === 'magma' || this.kind === 'singularity') ? 4.8
      : (this.kind === 'ring') ? 4.2
      : (this.kind === 'talisman' || this.kind === 'musicnote') ? 2.6 : 0;
    // Giữ hitbox công bằng y như cũ trong khi hình khối nổi rõ hơn để người chơi né đạn dễ quan sát!
    this.r = (this.kind === 'ring' || this.kind === 'singularity' || this.kind === 'gear' ? 0.38
      : (this.kind === 'needle' || this.kind === 'stinger' || this.kind === 'missile') ? 0.28
      : 0.33) * size;
    const isHeavyKind = (this.kind === 'ring' || this.kind === 'singularity' || this.kind === 'gear' || this.kind === 'scythe' || this.kind === 'magma');
    if (this.core) {
      this.core.visible = !this.shapes;
      this.core.scale.set(1.35 * size, 1.35 * size, 2.0 * size);
    }
    if (this.halo) {
      this.halo.scale.setScalar((isHeavyKind ? 2.25 : 1.78) * size);
    }
    if (this.gl) {
      this.gl.scale.setScalar((isHeavyKind ? 2.75 : 2.2) * size);
    }
  }
}
