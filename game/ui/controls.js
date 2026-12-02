/* ==========================================================================
   ReChoice - js/ui/controls.js
   Xử lý Đầu vào Điều khiển: Bàn phím, Chuột, Cần ảo cảm ứng (Virtual Sticks)
   ========================================================================== */
'use strict';

const keys = {};
const mouse = { x: 0, y: 0, down: false };
const sticks = {
  L: { id: null, ox: 0, oy: 0, x: 0, y: 0, el: $('ls') },
  R: { id: null, ox: 0, oy: 0, x: 0, y: 0, el: $('rs') }
};

function moveInput() {
  let x = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);
  let z = (keys.KeyS || keys.ArrowDown ? 1 : 0) - (keys.KeyW || keys.ArrowUp ? 1 : 0);
  if (sticks.L.id !== null) { x += sticks.L.x; z += sticks.L.y; }
  if (typeof GamepadCtrl !== 'undefined' && GamepadCtrl.connected && GamepadCtrl.active) {
    const gm = GamepadCtrl.getMove();
    x += gm.x;
    z += gm.z;
  }
  const l = Math.hypot(x, z);
  if (l > 1) { x /= l; z /= l; }
  return { x, z };
}

const typing = e => e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA');

addEventListener('keydown', e => {
  if (typing(e)) {
    if (e.code === 'Enter') {
      if (e.target.id === 'codeIn') $('joinBtn').click();
      else if (e.target.id === 'nameIn') $('createBtn').click();
      else if (e.target.id === 'saveName') $('saveBtn').click();
    }
    return;
  }
  keys[e.code] = true;
  if (e.code === 'Tab' && state === 'play' && !ovl) {
    e.preventDefault();
    if (typeof setUpgradeOverlay === 'function') setUpgradeOverlay('tab', true);
    return;
  }
  if (e.code === 'Space') { e.preventDefault(); dash(); }
  if (e.code === 'KeyQ' || e.code === 'KeyE') { e.preventDefault(); useUltimate(); }
  if (e.code === 'KeyF' && state === 'play' && !ovl) {
    autoFire = !autoFire;
    rawBanner(autoFire ? 'TỰ BẮN: BẬT' : 'TỰ BẮN: TẮT', 'Phím F trên bàn phím');
  }
  if (e.code === 'KeyM') toggleMute();
  if (e.code === 'KeyN' && ['play', 'levelup', 'menu'].includes(state)) {
    if (typeof bgmNext === 'function') bgmNext(false);
  }
  if (e.code === 'Escape' || e.code === 'KeyP') {
    if (!$('settings').hidden) { closeSettings(); return; }
    if (online()) { if (['play', 'levelup', 'dying'].includes(state)) ovl ? resume() : pause(); }
    else if (state === 'play') pause(); else if (state === 'pause') resume();
  }
  if (state === 'levelup' && !ovl && /^Digit[1-3]$/.test(e.code)) choose(+e.code.slice(5) - 1);
  if (state === 'shop' && !ovl && /^Digit[1-3]$/.test(e.code) && typeof pickShopUpgrade === 'function') pickShopUpgrade(+e.code.slice(5) - 1);
  if (e.code === 'Enter') {
    if (state === 'menu' && !$('menu').hidden) start();
    else if (state === 'over' && isHost() && !$('againBtn').hidden) $('againBtn').click();
  }
});

function clearTouchSticks() {
  for (const k of ['L', 'R']) {
    const s = sticks[k];
    if (!s) continue;
    s.id = null;
    s.x = 0;
    s.y = 0;
    if (s.el) {
      s.el.hidden = true;
      if (s.el.firstElementChild) s.el.firstElementChild.style.transform = '';
    }
  }
}

addEventListener('keyup', e => {
  keys[e.code] = false;
  if (e.code === 'Tab' && typeof setUpgradeOverlay === 'function') setUpgradeOverlay('tab', false);
});
addEventListener('blur', () => {
  for (const k in keys) keys[k] = false;
  mouse.down = false;
  clearTouchSticks();
  if (typeof setUpgradeOverlay === 'function') setUpgradeOverlay('all', false);
  if (state === 'play' && !online()) pause();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    clearTouchSticks();
    if (state === 'play' && !online()) pause();
  }
});

canvas.addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; });
canvas.addEventListener('mousedown', e => {
  audio();
  if (e.button === 2) { dash(); return; }
  mouse.down = true;
});
addEventListener('mouseup', () => mouse.down = false);
canvas.addEventListener('contextmenu', e => e.preventDefault());

/* ---------- Cảm ứng Mobile (Twin-Stick nổi + Rung phản hồi + Toàn màn hình) ---------- */
let touchAutoInit = false;

function mobileVibe(pattern) {
  try {
    if (typeof SET !== 'undefined' && SET.rumble === 0) return;
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(pattern);
    }
  } catch (_) {}
}

function syncAutoBtnUI() {
  const ab = $('autoBtn');
  if (!ab) return;
  const on = typeof autoFire !== 'undefined' && !!autoFire;
  ab.classList.toggle('active', on);
  ab.textContent = on ? 'AUTO' : 'TAY';
}

function enableTouchControls() {
  isTouch = true;
  if (document.body && document.body.classList) document.body.classList.add('is-touch');
  if (!touchAutoInit && typeof autoFire !== 'undefined') {
    autoFire = true; // Trên điện thoại mặc định bật Tự Ngắm/Bắn thông minh để dễ chơi 1 tay, vẫn có thể bấm nút AUTO để chuyển sang Twin-Stick thủ công
    touchAutoInit = true;
  }
  const d = $('dashBtn'); if (d) { d.classList.add('on'); if (d.style && d.style.setProperty && !d.style.getPropertyValue('--p')) d.style.setProperty('--p', '100%'); }
  const u = $('ultBtn'); if (u) { u.classList.add('on'); if (u.style && u.style.setProperty && !u.style.getPropertyValue('--p')) u.style.setProperty('--p', '0%'); }
  const a = $('autoBtn'); if (a) a.classList.add('on');
  syncAutoBtnUI();
  if (typeof syncMuteBtnUI === 'function') syncMuteBtnUI();
  if (typeof syncMobileViewportVars === 'function') syncMobileViewportVars();
  if (typeof applyQuality === 'function' && typeof getTargetPixelRatio === 'function' && typeof renderer !== 'undefined' && typeof Q !== 'undefined') {
    if (Math.abs(renderer.getPixelRatio() - getTargetPixelRatio(Q)) > 0.05) applyQuality();
  }
  canvas.classList.remove('aiming');
}
if (isTouch) enableTouchControls();

// Kích hoạt chế độ cảm ứng & mở khóa Web Audio ngay cú chạm đầu tiên ở bất kỳ đâu (hữu ích cho Facebook/Messenger WebView & iOS Safari)
document.addEventListener('touchstart', () => {
  if (typeof audio === 'function') audio();
  if (!isTouch || ($('dashBtn') && !$('dashBtn').classList.contains('on'))) {
    enableTouchControls();
  }
}, { passive: true, once: true });

function positionStickBase(s) {
  if (s.el) s.el.style.transform = `translate3d(${s.ox.toFixed(1)}px,${s.oy.toFixed(1)}px,0)`;
}
function positionStickKnob(s, kx, ky) {
  if (s.el && s.el.firstElementChild) {
    s.el.firstElementChild.style.transform = `translate3d(${kx.toFixed(1)}px,${ky.toFixed(1)}px,0)`;
  }
}

canvas.addEventListener('touchstart', e => {
  e.preventDefault();
  audio();
  if (typeof closeMobUpgPop === 'function') closeMobUpgPop();
  if (typeof GamepadCtrl !== 'undefined' && GamepadCtrl.active) {
    GamepadCtrl.active = false;
    document.body.classList.remove('gp-active');
  }
  if (!isTouch || ($('dashBtn') && !$('dashBtn').classList.contains('on'))) {
    enableTouchControls();
  }
  if (state !== 'play' || ovl) return;

  // Khi bật AUTO, ưu tiên vùng nửa trái rộng rãi (58%) cho cần di chuyển để tránh bấm hụt đứng khựng
  const splitX = innerWidth * ((typeof autoFire !== 'undefined' && autoFire) ? 0.58 : 0.50);
  for (const t of e.changedTouches) {
    const s = t.clientX < splitX ? sticks.L : sticks.R;
    if (s.id !== null) continue;
    s.id = t.identifier;
    // Giữ tâm cần nằm gọn trong vùng an toàn của màn hình ngay từ cú chạm đầu
    const minX = s === sticks.L ? 48 : innerWidth * 0.45;
    const maxX = s === sticks.L ? innerWidth * 0.56 : innerWidth - 48;
    s.ox = Math.max(minX, Math.min(maxX, t.clientX));
    s.oy = Math.max(72, Math.min(innerHeight - 54, t.clientY));
    s.x = 0;
    s.y = 0;
    positionStickBase(s);
    positionStickKnob(s, 0, 0);
    s.el.hidden = false;
  }
}, { passive: false });

addEventListener('touchmove', e => {
  if (sticks.L.id === null && sticks.R.id === null) return;
  if (state === 'play' && !ovl && e.cancelable) e.preventDefault();

  for (const t of e.changedTouches) {
    for (const k of ['L', 'R']) {
      const s = sticks[k];
      if (s.id !== t.identifier) continue;

      // Cần di chuyển trái: hành trình đạt 100% tốc độ ngắn (36px) & đều, tâm vững chắc tới 82px mới trượt nhẹ theo ngón tay
      const fullR = k === 'L' ? 36 : 42;
      const knobR = k === 'L' ? 44 : 44;
      const deadPx = k === 'L' ? 5.5 : 6.0;
      const leashR = k === 'L' ? 82 : 84;

      let dx = t.clientX - s.ox;
      let dy = t.clientY - s.oy;
      let d = Math.hypot(dx, dy);

      // Soft leash: chỉ trượt nhẹ tâm khi ngón tay đi rất xa (> 82px) -> quay vòng 360° tốc độ đều 100%, không bị khựng giật!
      if (d > leashR && d > 0) {
        const shift = (d - leashR) * 0.55;
        s.ox += (dx / d) * shift;
        s.oy += (dy / d) * shift;
        const minX = k === 'L' ? 48 : innerWidth * 0.45;
        const maxX = k === 'L' ? innerWidth * 0.56 : innerWidth - 48;
        s.ox = Math.max(minX, Math.min(maxX, s.ox));
        s.oy = Math.max(72, Math.min(innerHeight - 54, s.oy));
        positionStickBase(s);
        dx = t.clientX - s.ox;
        dy = t.clientY - s.oy;
        d = Math.hypot(dx, dy);
      }

      const km = Math.min(d, knobR);
      const kx = d > 0 ? (dx / d) * km : 0;
      const ky = d > 0 ? (dy / d) * km : 0;
      positionStickKnob(s, kx, ky);

      if (d <= deadPx || d === 0) {
        s.x = 0;
        s.y = 0;
      } else {
        // Đường cong mượt nhanh đạt tốc độ đều (tránh cảm giác kéo non bị rề rà không đều)
        const lin = Math.min(1, (d - deadPx) / (fullR - deadPx));
        const mag = k === 'L' ? Math.pow(lin, 0.72) : lin;
        s.x = (dx / d) * mag;
        s.y = (dy / d) * mag;
      }
    }
  }
}, { passive: false });

function endTouch(e) {
  for (const t of e.changedTouches) {
    for (const k of ['L', 'R']) {
      const s = sticks[k];
      if (s.id === t.identifier) {
        s.id = null;
        s.x = 0;
        s.y = 0;
        s.el.hidden = true;
        if (s.el.firstElementChild) s.el.firstElementChild.style.transform = '';
      }
    }
  }
}
addEventListener('touchend', endTouch);
addEventListener('touchcancel', endTouch);

if ($('dashBtn')) {
  $('dashBtn').addEventListener('touchstart', e => {
    e.preventDefault();
    e.stopPropagation();
    audio();
    dash();
    mobileVibe(16);
  }, { passive: false });
  $('dashBtn').addEventListener('click', e => {
    e.stopPropagation();
    dash();
  });
}

if ($('ultBtn')) {
  $('ultBtn').addEventListener('touchstart', e => {
    e.preventDefault();
    e.stopPropagation();
    audio();
    useUltimate();
    mobileVibe([24, 30, 36]);
  }, { passive: false });
  $('ultBtn').addEventListener('click', e => {
    e.stopPropagation();
    useUltimate();
  });
}

function toggleTouchAuto() {
  if (typeof autoFire === 'undefined') return;
  autoFire = !autoFire;
  syncAutoBtnUI();
  mobileVibe(12);
  if (typeof rawToast === 'function') {
    rawToast(autoFire ? '🎯 Tự ngắm & bắn: BẬT (kéo cần phải để ngắm tay)' : '🕹️ Chế độ 2 cần thủ công: Kéo cần phải để ngắm & bắn');
  }
}
if ($('autoBtn')) {
  $('autoBtn').addEventListener('touchstart', e => {
    e.preventDefault();
    e.stopPropagation();
    audio();
    toggleTouchAuto();
  }, { passive: false });
  $('autoBtn').addEventListener('click', e => {
    e.stopPropagation();
    toggleTouchAuto();
  });
}

/* ---------- Nút Xem Nâng Cấp Gọn cho Mobile (tự đóng khi chạm lại canvas) ---------- */
function closeMobUpgPop() {
  const pop = $('mobUpgPop'), btn = $('mobUpgBtn');
  if (!pop || pop.hidden) return;
  pop.hidden = true;
  if (btn) {
    btn.setAttribute('aria-expanded', 'false');
    btn.textContent = btn.textContent.replace('▴', '▾');
  }
}
if ($('mobUpgBtn')) {
  const toggleMobUpg = e => {
    e.preventDefault();
    e.stopPropagation();
    const pop = $('mobUpgPop'), btn = $('mobUpgBtn');
    if (!pop || !btn) return;
    const willOpen = pop.hidden;
    pop.hidden = !willOpen;
    btn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
    btn.textContent = btn.textContent.replace(/[▾▴]/, willOpen ? '▴' : '▾');
    mobileVibe(10);
  };
  $('mobUpgBtn').addEventListener('touchstart', toggleMobUpg, { passive: false });
  $('mobUpgBtn').addEventListener('click', e => { e.stopPropagation(); toggleMobUpg(e); });
}
if ($('mobUpgPop')) {
  $('mobUpgPop').addEventListener('touchstart', e => e.stopPropagation(), { passive: true });
}

/* ---------- Nút Đổi nhạc & Toàn màn hình trên HUD ---------- */
if ($('bgmNextBtn')) {
  $('bgmNextBtn').addEventListener('click', e => {
    e.stopPropagation();
    audio();
    if (typeof bgmNext === 'function') bgmNext(false);
    mobileVibe(10);
  });
}

(function initFullscreenBtn() {
  const fsBtn = $('fsBtn');
  if (!fsBtn) return;
  const docEl = document.documentElement;
  const canFs = !!(document.fullscreenEnabled || document.webkitFullscreenEnabled || docEl.requestFullscreen || docEl.webkitRequestFullscreen);
  if (!canFs) {
    fsBtn.hidden = true;
    return;
  }
  const isFs = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  const resyncAfterFs = () => {
    // Khóa lại scroll & ép trình duyệt mobile tính lại đúng hit-test rect của toàn bộ nút fixed sau khi ẩn/hiện thanh địa chỉ
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') window.scrollTo(0, 0);
    if (typeof syncMobileViewportVars === 'function') syncMobileViewportVars();
    if (typeof clearTouchSticks === 'function') clearTouchSticks();
    // Ép compositor đồng bộ lại vị trí hit-test cho các nút fixed trên Android Chrome / WebView
    for (const id of ['dashBtn', 'ultBtn', 'autoBtn', 'tr', 'tl', 'bl', 'boss']) {
      const el = $(id);
      if (el) void el.getBoundingClientRect();
    }
    if (typeof scheduleViewportSync === 'function') scheduleViewportSync();
    else if (typeof resize === 'function') { resize(); setTimeout(resize, 150); setTimeout(resize, 350); }
  };
  const syncFsIcon = () => {
    const active = isFs();
    fsBtn.textContent = active ? '⤢' : '⛶';
    fsBtn.title = active ? 'Thoát toàn màn hình' : 'Toàn màn hình';
    resyncAfterFs();
  };
  const onFsToggle = e => {
    e.stopPropagation();
    audio();
    try {
      if (!isFs()) {
        const req = docEl.requestFullscreen || docEl.webkitRequestFullscreen;
        if (req) {
          const p = req.call(docEl, { navigationUI: 'hide' });
          if (p && typeof p.then === 'function') p.then(resyncAfterFs).catch(() => {});
        }
      } else {
        const ex = document.exitFullscreen || document.webkitExitFullscreen;
        if (ex) {
          const p = ex.call(document);
          if (p && typeof p.then === 'function') p.then(resyncAfterFs).catch(() => {});
        }
      }
    } catch (_) {}
  };
  fsBtn.addEventListener('click', onFsToggle);
  document.addEventListener('fullscreenchange', syncFsIcon);
  document.addEventListener('webkitfullscreenchange', syncFsIcon);
})();
