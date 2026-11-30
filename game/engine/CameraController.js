/* ==========================================================================
   ReChoice - js/engine/CameraController.js
   Camera Controller Class - Điều khiển Camera 3D, Lerp Mượt & Rung Chấn Động
   ========================================================================== */
'use strict';

class CameraController {
  constructor(camera) {
    this.cam = camera;
    this.camPos = new V3(0, 30, 24);
    this.target = null;
    this.shakeIntensity = 0;
  }

  setTarget(ship) {
    this.target = ship;
  }

  shake(amount) {
    this.shakeIntensity = Math.min(2.5, this.shakeIntensity + amount);
  }

  update(dt, isLive, bossActive = false) {
    const asp = this.cam.aspect || 1;
    const viewH = (typeof window !== 'undefined' && window.innerHeight) ? window.innerHeight : 800;
    const narrowPortrait = asp < 0.78;
    const portrait = asp < 0.92;
    const shortLandscape = asp > 1.5 && viewH < 520;

    // Tự động mở rộng góc nhìn (FOV) trên điện thoại dọc / ngang thấp để né đạn sớm hơn
    const targetFov = narrowPortrait ? 56 : (portrait ? 53 : (shortLandscape ? 52 : 50));
    if (Math.abs((this.cam.fov || 50) - targetFov) > 0.1) {
      this.cam.fov = targetFov;
      if (typeof this.cam.updateProjectionMatrix === 'function') {
        this.cam.updateProjectionMatrix();
      }
    }

    if (!isLive) {
      // Menu / Lobby Camera bay quanh đấu trường ở góc thấp hơn để khoe trọn kiến trúc 3D & trăng/núi phía sau
      const a = tAll * 0.11;
      const dist = narrowPortrait ? 45 : 39;
      this.cam.position.set(Math.sin(a) * dist, narrowPortrait ? 20.5 : 17.5, Math.cos(a) * dist);
      this.cam.lookAt(0, 1.2, 0);
      return;
    }

    let f = this.target;
    if (!f || f.dead) {
      const alive = aliveShips();
      f = alive.length > 0 ? alive[0] : me;
    }
    const pp = f ? f.pos : tmp.set(0, 0, 0);
    const baseK = narrowPortrait ? 1.56 : (portrait ? 1.38 : (shortLandscape ? 1.06 : 1.0));
    const k = baseK * (bossActive ? 1.15 : 1);

    // Góc nhìn 3D nghiêng ~51°: vừa thấy rõ chiều sâu cảnh quan 3D dưới sàn & công trình quanh rìa, vừa né đạn chuẩn xác
    this.camPos.set(pp.x, 22.0 * k, pp.z + 17.5 * k);
    this.cam.position.lerp(this.camPos, Math.min(1, dt * 5));

    // Xử lý Rung màn hình (Screen Shake)
    if (G && G.shake > 0) {
      G.shake = Math.max(0, G.shake - dt * 2.2);
      const s = G.shake * 0.6 * SET.shake;
      this.cam.position.x += rnd(-s, s);
      this.cam.position.y += rnd(-s, s) * 0.5;
      this.cam.position.z += rnd(-s, s);
    }

    this.cam.lookAt(pp.x, -0.5, pp.z - 2.2);
  }
}
