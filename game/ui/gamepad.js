/* ==========================================================================
   ReChoice - js/ui/gamepad.js
   Hỗ trợ Tay cầm Xbox (HTML5 Gamepad API):
   - Twin-Stick 360° (Cần trái di chuyển, Cần phải ngắm & bắn)
   - Rung phản hồi Dual-Rumble (Haptic Feedback)
   - Điều hướng toàn bộ Menu, Cài đặt, Lên cấp, Tạm dừng, BXH bằng tay cầm
   - Tự động chuyển đổi mượt giữa Chuột/Bàn phím và Tay cầm
   ========================================================================== */
'use strict';

const XB = {
  A: 0,
  B: 1,
  X: 2,
  Y: 3,
  LB: 4,
  RB: 5,
  LT: 6,
  RT: 7,
  VIEW: 8,
  MENU: 9,
  L3: 10,
  R3: 11,
  UP: 12,
  DOWN: 13,
  LEFT: 14,
  RIGHT: 15,
  HOME: 16
};

const GamepadCtrl = {
  index: null,
  connected: false,
  active: false,         // true khi tay cầm là thiết bị điều khiển chính gần nhất
  name: '',
  prevBtn: new Array(18).fill(false),
  currBtn: new Array(18).fill(false),
  ltVal: 0,
  rtVal: 0,
  ls: { x: 0, y: 0, mag: 0 },
  rs: { x: 0, y: 0, mag: 0 },
  lastRsTime: -10,       // Thời điểm gần nhất người chơi chạm cần phải
  lastKbMouseTime: -1e9, // Thời điểm gần nhất người dùng dùng chuột/bàn phím
  _lastMouseX: null,
  _lastMouseY: null,
  _lastMouseMoveT: 0,
  _mouseAccum: 0,
  rumblePriority: 0,
  rumbleUntil: -1000,

  // Trạng thái điều hướng UI bằng tay cầm
  uiScreenId: null,
  focusedEl: null,
  uiLockT: 0,
  navDir: null,
  navRepeatT: 0,

  LS_DEAD: 0.16,
  RS_DEAD: 0.22,
  REENTER_STICK: 0.45,   // Ngưỡng đẩy cần chủ đích để chuyển từ Chuột/Phím sang Tay cầm (chống trôi cần!)
  TRIGGER_THRESH: 0.25,

  init() {
    window.addEventListener('gamepadconnected', e => {
      this._onConnect(e.gamepad);
    });
    window.addEventListener('gamepaddisconnected', e => {
      if (this.index === e.gamepad.index) {
        this._onDisconnect();
      }
    });

    // Chuyển ngay sang chế độ Chuột & Bàn phím khi rê chuột mượt (tích lũy khoảng cách thật) hoặc bấm chuột/phím!
    window.addEventListener('mousemove', e => {
      const now = performance.now();
      const cx = typeof e.clientX === 'number' ? e.clientX : null;
      const cy = typeof e.clientY === 'number' ? e.clientY : null;
      let step = Math.hypot(e.movementX || 0, e.movementY || 0);
      if (cx !== null && cy !== null) {
        if (this._lastMouseX !== null && this._lastMouseY !== null) {
          step = Math.max(step, Math.hypot(cx - this._lastMouseX, cy - this._lastMouseY));
        }
        this._lastMouseX = cx;
        this._lastMouseY = cy;
      }
      // Reset bộ đếm nếu ngưng di chuột quá 350ms (tránh tích lũy rung vặt rải rác)
      if (now - this._lastMouseMoveT > 350) this._mouseAccum = 0;
      this._lastMouseMoveT = now;
      // Khi tay cầm đang rung, bỏ qua chấn động bàn nhẹ (< 14px đơn lẻ), chỉ nhận rê chuột thật liên tục (>= 24px)
      const rumbling = this.rumbleUntil > 0 && now < this.rumbleUntil + 80;
      if (rumbling && step < 14) return;
      this._mouseAccum += step;
      if (this._mouseAccum >= (rumbling ? 24 : 16)) {
        this._mouseAccum = 0;
        this.lastKbMouseTime = now;
        this.setActive(false);
      }
    }, { passive: true });
    window.addEventListener('mousedown', () => {
      this._mouseAccum = 0;
      this.lastKbMouseTime = performance.now();
      this.setActive(false);
    }, { passive: true });
    window.addEventListener('wheel', () => {
      this.lastKbMouseTime = performance.now();
      this.setActive(false);
    }, { passive: true });
    window.addEventListener('keydown', () => {
      this._mouseAccum = 0;
      this.lastKbMouseTime = performance.now();
      this.setActive(false);
    }, { passive: true });

    // Kiểm tra ngay nếu tay cầm đã cắm sẵn trước khi mở trang
    this._scanInitial();
    this._syncUIStatus();
  },

  _formatName(id) {
    const raw = String(id || 'Gamepad');
    if (/xbox|xinput|045e/i.test(raw)) return 'Tay cầm Xbox';
    if (/dualsense|dualshock|playstation|054c/i.test(raw)) return 'Tay cầm PlayStation';
    if (/pro controller|nintendo|057e/i.test(raw)) return 'Tay cầm Nintendo';
    return raw.replace(/\s*\(.*?\)\s*/g, '').trim().slice(0, 24) || 'Tay cầm Gamepad';
  },

  _scanInitial() {
    if (!navigator.getGamepads) return;
    const pads = navigator.getGamepads();
    if (!pads) return;
    for (let i = 0; i < pads.length; i++) {
      if (pads[i] && pads[i].connected) {
        this._onConnect(pads[i], true);
        break;
      }
    }
  },

  _onConnect(gp, silent = false) {
    if (!gp) return;
    const wasConnected = this.connected && this.index === gp.index;
    this.index = gp.index;
    this.connected = true;
    this.name = this._formatName(gp.id);
    this.prevBtn.fill(false);
    this.currBtn.fill(false);

    this._syncUIStatus();
    if (!wasConnected) {
      this.setActive(true);
      // Tự chuyển tab hướng dẫn sang Xbox trên Menu nếu đang mở Menu
      if (typeof window.setControlsTab === 'function') window.setControlsTab('xbox');
      if (!silent && typeof rawToast === 'function') {
        rawToast(`🎮 Đã kết nối ${this.name}!`);
      }
      this.rumble(110, 0.35, 0.15, 2);
    }
  },

  _onDisconnect() {
    const oldName = this.name || 'Tay cầm';
    this.index = null;
    this.connected = false;
    this.name = '';
    this.ls = { x: 0, y: 0, mag: 0 };
    this.rs = { x: 0, y: 0, mag: 0 };
    this.ltVal = 0;
    this.rtVal = 0;
    this.prevBtn.fill(false);
    this.currBtn.fill(false);
    this.setActive(false);
    this._syncUIStatus();

    if (typeof rawToast === 'function') {
      rawToast(`🎮 ${oldName} đã ngắt kết nối!`);
    }
    // Tự động tạm dừng nếu đang chơi solo để tránh mất máu oan
    if (typeof state !== 'undefined' && state === 'play' && typeof online === 'function' && !online() && typeof pause === 'function') {
      pause();
    }
  },

  setActive(on) {
    const next = !!on && this.connected;
    if (this.active === next) return;
    this.active = next;
    document.body.classList.toggle('gp-active', next);

    if (next) {
      if (typeof canvas !== 'undefined' && canvas) canvas.classList.remove('aiming');
    } else {
      this._clearFocus();
      if (typeof state !== 'undefined' && state === 'play' && !isTouch && typeof canvas !== 'undefined' && canvas) {
        canvas.classList.add('aiming');
      }
    }
    this._syncUIStatus();
  },

  _syncUIStatus() {
    const badge = typeof $ === 'function' ? $('gpStatusBadge') : null;
    if (badge) {
      badge.classList.toggle('connected', this.connected);
      badge.textContent = this.connected ? `🎮 ${this.name.toUpperCase()} · ĐÃ KẾT NỐI` : '🎮 CHƯA KẾT NỐI TAY CẦM';
    }
    const ultLabel = typeof $ === 'function' ? $('ultLabel') : null;
    if (ultLabel) {
      ultLabel.textContent = `Chiêu cuối ${getUltKeyHint()}`;
    }
    const lvlHint = typeof $ === 'function' ? $('lvlGpHint') : null;
    if (lvlHint) {
      lvlHint.hidden = !this.active;
    }
  },

  _getPad() {
    if (!navigator.getGamepads) return null;
    const pads = navigator.getGamepads();
    if (!pads) return null;

    if (this.index !== null && pads[this.index] && pads[this.index].connected) {
      return pads[this.index];
    }
    // Tìm tay cầm đang kết nối (ưu tiên tay cầm có nút bấm hoặc tay cầm đầu tiên)
    for (let i = 0; i < pads.length; i++) {
      if (pads[i] && pads[i].connected) {
        this._onConnect(pads[i]);
        return pads[i];
      }
    }
    if (this.connected) this._onDisconnect();
    return null;
  },

  _readStick(ax, ay, deadzone, curve) {
    const x = ax || 0;
    const y = ay || 0;
    const mag = Math.hypot(x, y);
    if (mag <= deadzone) return { x: 0, y: 0, mag: 0 };
    const norm = Math.min(1, (mag - deadzone) / (1 - deadzone));
    const scaled = Math.pow(norm, curve);
    return { x: (x / mag) * scaled, y: (y / mag) * scaled, mag: norm };
  },

  isPressed(btnIdx) {
    return !!this.currBtn[btnIdx];
  },

  justPressed(btnIdx) {
    return !!this.currBtn[btnIdx] && !this.prevBtn[btnIdx];
  },

  /**
   * Rung tay cầm Xbox (Dual-Rumble Haptic Feedback)
   * @param {number} duration - Thời lượng (ms)
   * @param {number} weak - Mô-tơ rung nhẹ tần số cao (0..1)
   * @param {number} strong - Mô-tơ rung mạnh tần số thấp (0..1)
   * @param {number} priority - Mức ưu tiên (cao hơn sẽ ghi đè rung nhẹ đang chạy)
   */
  rumble(duration = 80, weak = 0.3, strong = 0.2, priority = 1) {
    if (!this.connected || !this.active) return;
    if (typeof SET !== 'undefined' && SET.rumble === 0) return;

    const now = performance.now();
    if (now < this.rumbleUntil && priority < this.rumblePriority) return;

    const gp = this._getPad();
    if (!gp) return;

    this.rumblePriority = priority;
    this.rumbleUntil = now + duration * 0.75;

    try {
      const act = gp.vibrationActuator;
      if (act && typeof act.playEffect === 'function') {
        act.playEffect(act.type || 'dual-rumble', {
          startDelay: 0,
          duration: Math.max(15, Math.round(duration)),
          weakMagnitude: Math.max(0, Math.min(1, weak)),
          strongMagnitude: Math.max(0, Math.min(1, strong))
        }).catch(() => {});
      } else if (gp.hapticActuators && gp.hapticActuators[0] && typeof gp.hapticActuators[0].pulse === 'function') {
        gp.hapticActuators[0].pulse(Math.max(weak, strong), duration);
      }
    } catch (e) {}
  },

  getMove() {
    if (!this.connected) return { x: 0, z: 0 };
    let x = this.ls.x;
    let z = this.ls.y;
    // D-Pad Trái/Phải/Xuống giữ dự phòng khi cần trái ở tâm; D-Pad Lên (↑) dành riêng cho giữ để xem bảng nâng cấp!
    if (x === 0 && z === 0) {
      x = (this.currBtn[XB.RIGHT] ? 1 : 0) - (this.currBtn[XB.LEFT] ? 1 : 0);
      z = (this.currBtn[XB.DOWN] ? 1 : 0);
      const l = Math.hypot(x, z);
      if (l > 1) { x /= l; z /= l; }
    }
    return { x, z };
  },

  getAim() {
    return {
      x: this.rs.x,
      z: this.rs.y,
      mag: this.rs.mag,
      active: this.connected && this.rs.mag > 0
    };
  },

  isFiring() {
    if (!this.connected) return false;
    return this.rtVal > this.TRIGGER_THRESH || this.rs.mag > 0.30;
  },

  /**
   * Cập nhật mỗi khung hình (gọi từ GameEngine.tick)
   */
  update(rdt) {
    const gp = this._getPad();
    if (!gp) return;

    // Lưu trạng thái nút frame trước
    for (let i = 0; i < 18; i++) this.prevBtn[i] = this.currBtn[i];

    const btns = gp.buttons || [];
    let anyNewButton = false;

    for (let i = 0; i < 18; i++) {
      const b = btns[i];
      let down = false;
      if (b) {
        if (i === XB.LT || i === XB.RT) {
          const v = typeof b.value === 'number' ? b.value : (b.pressed ? 1 : 0);
          if (i === XB.LT) this.ltVal = v;
          if (i === XB.RT) this.rtVal = v;
          down = v > this.TRIGGER_THRESH || !!b.pressed;
        } else {
          down = !!b.pressed || (typeof b.value === 'number' && b.value > 0.5);
        }
      }
      this.currBtn[i] = down;
      if (down && !this.prevBtn[i]) anyNewButton = true;
    }

    const axes = gp.axes || [];
    this.ls = this._readStick(axes[0], axes[1], this.LS_DEAD, 1.18);
    this.rs = this._readStick(axes[2], axes[3], this.RS_DEAD, 1.05);

    if (this.rs.mag > 0 && this.active) this.lastRsTime = typeof tAll !== 'undefined' ? tAll : performance.now() / 1000;

    // Khi đang dùng Chuột & Bàn phím (active === false): CHỈ kích hoạt lại tay cầm khi bấm nút mới hoặc đẩy cần chủ đích (> 0.45) sau 250ms!
    // Tuyệt đối không để trôi cần nhẹ (stick drift) cướp lại chế độ tay cầm & bật nhầm tự động ngắm khi người chơi dùng chuột!
    if (!this.active) {
      const nowMs = performance.now();
      const deliberateStick = this.ls.mag >= this.REENTER_STICK || this.rs.mag >= this.REENTER_STICK;
      if (anyNewButton || (deliberateStick && (nowMs - this.lastKbMouseTime > 250))) {
        this.setActive(true);
        if (this.rs.mag > 0) this.lastRsTime = typeof tAll !== 'undefined' ? tAll : performance.now() / 1000;
      }
    }

    if (this.active && anyNewButton) {
      // Mở khóa Web Audio khi người chơi bấm nút tay cầm lần đầu
      if (typeof audio === 'function' && (this.justPressed(XB.A) || this.justPressed(XB.MENU) || this.justPressed(XB.RT) || this.justPressed(XB.LB))) {
        audio();
        if (typeof AC !== 'undefined' && AC && AC.state === 'suspended') AC.resume();
      }
    }

    if (this.uiLockT > 0) this.uiLockT = Math.max(0, this.uiLockT - rdt);

    // Xác định màn hình UI đang hiển thị (nếu có)
    const screenId = this._detectActiveScreen();
    if (screenId !== this.uiScreenId) {
      this.uiScreenId = screenId;
      this._clearFocus();
      // Khóa ngắn 0.30s khi màn hình Lên cấp / Game Over vừa bật để tránh bấm nhầm khi đang giao tranh
      if (screenId === 'lvl' || screenId === 'over') {
        this.uiLockT = 0.32;
      } else if (screenId) {
        this.uiLockT = 0.14;
      }
    }

    // Phân luồng: Điều hướng UI hay Chiến đấu
    if (screenId) {
      if (typeof setUpgradeOverlay === 'function') setUpgradeOverlay('pad', false);
      this._updateUI(rdt, screenId);
    } else if (typeof state !== 'undefined' && state === 'play' && !ovl) {
      this._updateCombat();
    } else if (typeof setUpgradeOverlay === 'function') {
      setUpgradeOverlay('pad', false);
    }
  },

  _detectActiveScreen() {
    // Thứ tự ưu tiên từ màn hình modal trên cùng xuống dưới
    const order = ['settings', 'musicScreen', 'board', 'shopScreen', 'victoryScreen', 'lvl', 'pause', 'over', 'online', 'lobby', 'menu'];
    for (const id of order) {
      const el = typeof $ === 'function' ? $(id) : document.getElementById(id);
      if (el && !el.hidden) return id;
    }
    return null;
  },

  /* ---------- Điều khiển Chiến đấu (Combat Controls) ---------- */
  _updateCombat() {
    // Giữ D-Pad Lên (↑) để mở nhanh bảng xem Nâng Cấp & Chỉ Số (nhả ra tự tắt)
    if (typeof setUpgradeOverlay === 'function') {
      setUpgradeOverlay('pad', this.isPressed(XB.UP));
    }

    // Tạm dừng: Nút Menu (Start)
    if (this.justPressed(XB.MENU)) {
      if (typeof pause === 'function') pause();
      return;
    }

    // Lướt né (Dash): LB, LT, A hoặc B
    if (this.justPressed(XB.LB) || this.justPressed(XB.LT) || this.justPressed(XB.A) || this.justPressed(XB.B)) {
      if (typeof dash === 'function') dash();
    }

    // Chiêu cuối (Ultimate): RB hoặc Y
    if (this.justPressed(XB.RB) || this.justPressed(XB.Y)) {
      if (typeof useUltimate === 'function') useUltimate();
    }

    // Bật/tắt Tự bắn (Auto-Fire): X
    if (this.justPressed(XB.X)) {
      autoFire = !autoFire;
      if (typeof rawBanner === 'function') rawBanner(autoFire ? 'TỰ BẮN: BẬT' : 'TỰ BẮN: TẮT', 'Nút X trên tay cầm');
      this.rumble(45, 0.25, 0.05, 1);
    }

    // Đổi bài nhạc tiếp theo: View (Back)
    if (this.justPressed(XB.VIEW)) {
      if (typeof bgmNext === 'function') bgmNext(false);
      this.rumble(35, 0.2, 0, 1);
    }

    // Tắt / Bật âm thanh: Nhấn cần phải (R3)
    if (this.justPressed(XB.R3)) {
      if (typeof toggleMute === 'function') toggleMute();
      this.rumble(35, 0.2, 0, 1);
    }
  },

  /* ---------- Điều hướng Menu & Giao diện (UI Navigation) ---------- */
  _getFocusables(screenId) {
    const root = $(screenId);
    if (!root) return [];
    const sel = 'button:not(:disabled), input[type="range"]:not(:disabled), input[type="checkbox"]:not(:disabled), label.file-upload-btn';
    return Array.from(root.querySelectorAll(sel)).filter(el => {
      if (el.hidden) return false;
      const rect = el.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0;
    });
  },

  _defaultFocusable(screenId, list) {
    if (!list.length) return null;
    const preferred = {
      menu: 'startBtn',
      pause: 'resumeBtn',
      over: 'againBtn',
      settings: 'volMusic',
      board: 'boardBack',
      online: 'createBtn',
      lobby: 'goBtn',
      musicScreen: 'musicBack'
    }[screenId];
    if (preferred) {
      const el = $(preferred);
      if (el && list.includes(el)) return el;
    }
    return list[0];
  },

  _setFocus(el) {
    if (this.focusedEl === el) return;
    if (this.focusedEl) this.focusedEl.classList.remove('gp-focus');
    this.focusedEl = el;
    if (el) {
      el.classList.add('gp-focus');
      try {
        el.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
      } catch (e) {}
    }
  },

  _clearFocus() {
    if (this.focusedEl) {
      this.focusedEl.classList.remove('gp-focus');
      this.focusedEl = null;
    }
  },

  _updateUI(rdt, screenId) {
    const list = this._getFocusables(screenId);

    // Tự chọn phần tử mặc định khi đang dùng tay cầm
    if (this.active && (!this.focusedEl || !list.includes(this.focusedEl))) {
      this._setFocus(this._defaultFocusable(screenId, list));
    }

    // Cần phải (Right Stick) dùng để cuộn danh sách dài (BXH / Playlist / Menu)
    if (Math.abs(this.rs.y) > 0.15) {
      const scrollTarget =
        (screenId === 'board' && $('rankList')) ||
        (screenId === 'musicScreen' && $('playlistBox')) ||
        $(screenId);
      if (scrollTarget) scrollTarget.scrollTop += this.rs.y * rdt * 520;
    }

    // Đọc hướng điều hướng từ D-Pad hoặc Cần trái
    let dir = null;
    if (this.currBtn[XB.UP] || this.ls.y < -0.55) dir = 'up';
    else if (this.currBtn[XB.DOWN] || this.ls.y > 0.55) dir = 'down';
    else if (this.currBtn[XB.LEFT] || this.ls.x < -0.55) dir = 'left';
    else if (this.currBtn[XB.RIGHT] || this.ls.x > 0.55) dir = 'right';

    if (dir) {
      if (dir !== this.navDir) {
        this.navDir = dir;
        this.navRepeatT = 0.34;
        this._navigate(dir, screenId, list);
      } else {
        this.navRepeatT -= rdt;
        if (this.navRepeatT <= 0) {
          this.navRepeatT = 0.12;
          this._navigate(dir, screenId, list);
        }
      }
    } else {
      this.navDir = null;
      this.navRepeatT = 0;
    }

    // Khóa bấm nhầm khi vừa chuyển màn hình
    if (this.uiLockT > 0) return;

    // Nút A: Xác nhận / Chọn mục đang highlight
    if (this.justPressed(XB.A)) {
      const el = this.focusedEl && list.includes(this.focusedEl)
        ? this.focusedEl
        : this._defaultFocusable(screenId, list);
      if (el) {
        this._setFocus(el);
        this.rumble(35, 0.22, 0.05, 1);
        if (el.tagName === 'INPUT' && el.type === 'checkbox') {
          el.checked = !el.checked;
          el.dispatchEvent(new Event('change', { bubbles: true }));
        } else if (el.tagName === 'INPUT' && el.type === 'range') {
          // Bấm A trên slider chỉ phát âm thanh xác nhận
          if (typeof sfx !== 'undefined' && sfx.pick) sfx.pick();
        } else {
          el.click();
        }
      }
      return;
    }

    // Nút B: Quay lại / Tiếp tục
    if (this.justPressed(XB.B)) {
      this._handleBack(screenId);
      return;
    }

    // Nút Menu (Start): Bắt đầu nhanh / Tiếp tục / Đóng Pause
    if (this.justPressed(XB.MENU)) {
      if (screenId === 'pause') {
        if (typeof resume === 'function') resume();
      } else if (screenId === 'settings') {
        if (typeof closeSettings === 'function') closeSettings();
      } else if (screenId === 'menu') {
        if (typeof start === 'function') start();
      } else if (screenId === 'over' && typeof isHost === 'function' && isHost() && !$('againBtn').hidden) {
        $('againBtn').click();
      } else if (screenId === 'lobby' && NET.mode === 'host' && !$('goBtn').hidden) {
        $('goBtn').click();
      }
      return;
    }

    // Đổi nhạc nhanh ngay cả khi ở Menu hoặc Lên cấp bằng nút View
    if (this.justPressed(XB.VIEW) && (screenId === 'menu' || screenId === 'lvl')) {
      if (typeof bgmNext === 'function') bgmNext(false);
    }
  },

  _handleBack(screenId) {
    this.rumble(30, 0.18, 0, 1);
    switch (screenId) {
      case 'settings':
        if (typeof closeSettings === 'function') closeSettings();
        break;
      case 'musicScreen':
        if (typeof closeMusicScreen === 'function') closeMusicScreen();
        break;
      case 'board':
        if ($('boardBack')) $('boardBack').click();
        break;
      case 'online':
        if ($('onBack')) $('onBack').click();
        break;
      case 'lobby':
        if ($('lobLeave')) $('lobLeave').click();
        break;
      case 'pause':
        if (typeof resume === 'function') resume();
        break;
      case 'over':
        if (typeof toMenu === 'function') toMenu();
        break;
      default:
        break;
    }
  },

  _navigate(dir, screenId, list) {
    if (!list.length) return;
    if (!this.focusedEl || !list.includes(this.focusedEl)) {
      this._setFocus(this._defaultFocusable(screenId, list));
      return;
    }

    const cur = this.focusedEl;

    // Xử lý đặc biệt cho thanh trượt âm lượng (input[type="range"])
    if (cur.tagName === 'INPUT' && cur.type === 'range' && (dir === 'left' || dir === 'right')) {
      const step = dir === 'right' ? 5 : -5;
      const nextVal = clamp((+cur.value || 0) + step, +cur.min || 0, +cur.max || 100);
      if (nextVal !== +cur.value) {
        cur.value = nextVal;
        cur.dispatchEvent(new Event('input', { bubbles: true }));
        this.rumble(20, 0.12, 0, 0);
      }
      return;
    }

    // Xử lý đặc biệt cho màn hình Lên cấp (3 thẻ nằm ngang)
    if (screenId === 'lvl') {
      const idx = list.indexOf(cur);
      const delta = (dir === 'right' || dir === 'down') ? 1 : -1;
      const next = list[(idx + delta + list.length) % list.length];
      this._setFocus(next);
      this._playNavFeedback();
      return;
    }

    // Điều hướng không gian 2D theo tọa độ thực của nút trên màn hình
    const cr = cur.getBoundingClientRect();
    const cx = cr.left + cr.width * 0.5;
    const cy = cr.top + cr.height * 0.5;

    let best = null;
    let bestScore = Infinity;

    for (const el of list) {
      if (el === cur) continue;
      const r = el.getBoundingClientRect();
      const ex = r.left + r.width * 0.5;
      const ey = r.top + r.height * 0.5;
      const dx = ex - cx;
      const dy = ey - cy;

      let primary = 0;
      let cross = 0;
      if (dir === 'right') { if (dx <= 6) continue; primary = dx; cross = Math.abs(dy); }
      else if (dir === 'left') { if (dx >= -6) continue; primary = -dx; cross = Math.abs(dy); }
      else if (dir === 'down') { if (dy <= 6) continue; primary = dy; cross = Math.abs(dx); }
      else if (dir === 'up') { if (dy >= -6) continue; primary = -dy; cross = Math.abs(dx); }

      // Ưu tiên phần tử thẳng hàng hơn, phạt mạnh độ lệch trục vuông góc
      const score = primary + cross * 2.6;
      if (score < bestScore) {
        bestScore = score;
        best = el;
      }
    }

    // Fallback: di chuyển tuyến tính nếu không tìm thấy hàng/cột kế cận
    if (!best) {
      const idx = list.indexOf(cur);
      const delta = (dir === 'right' || dir === 'down') ? 1 : -1;
      best = list[(idx + delta + list.length) % list.length];
    }

    if (best && best !== cur) {
      this._setFocus(best);
      this._playNavFeedback();
    }
  },

  _playNavFeedback() {
    if (typeof sfx !== 'undefined' && sfx.click) {
      try { sfx.click(); } catch (e) {}
    }
    this.rumble(22, 0.12, 0, 0);
  }
};

// Hàm tiện ích toàn cục để các module khác kích rung & lấy gợi ý phím theo thiết bị đang dùng
function gpRumble(duration, weak, strong, priority) {
  if (typeof GamepadCtrl !== 'undefined' && GamepadCtrl.connected) {
    GamepadCtrl.rumble(duration, weak, strong, priority);
  }
}

function getUltKeyHint() {
  if (typeof GamepadCtrl !== 'undefined' && GamepadCtrl.active) return '[RB/Y]';
  if (typeof isTouch !== 'undefined' && isTouch) return '[ULTI]';
  return '[Q/E]';
}
