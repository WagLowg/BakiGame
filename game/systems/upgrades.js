/* ==========================================================================
   ReChoice - js/systems/upgrades.js
   Hệ thống Nâng cấp Kỹ năng Roguelite & Giao diện Chọn Thẻ Lên Cấp
   ========================================================================== */
'use strict';

const U = [
  { id: 'dmg',    g: 'DMG', n: 'Đạn Nặng',           d: '+25% sát thương mỗi viên đạn.', max: 6, f: S => S.dmg *= 1.25 },
  { id: 'rate',   g: 'ROF', n: 'Cò Siêu Tốc',         d: '+20% tốc độ bắn.', max: 6, f: S => S.rate *= 1.2 },
  { id: 'multi',  g: '×N',  n: 'Chùm Đạn',            d: 'Bắn thêm 1 tia đạn mỗi lần nhả cò.', max: 5, f: S => S.multi++ },
  { id: 'pierce', g: 'PRC', n: 'Xuyên Giáp',          d: 'Mỗi viên đạn xuyên thêm 1 kẻ địch.', max: 4, f: S => S.pierce++ },
  { id: 'speed',  g: 'SPD', n: 'Động Cơ Ion',         d: '+12% tốc độ di chuyển.', max: 4, f: S => S.speed *= 1.12 },
  { id: 'hp',     g: 'HP+', n: 'Vỏ Gia Cố',           d: '+25 giáp tối đa và hồi ngay 40 giáp.', max: 5, f: S => { S.maxHp += 25; S.hp = Math.min(S.maxHp, S.hp + 40); } },
  { id: 'regen',  g: 'REG', n: 'Nano Tự Sửa',         d: 'Tự hồi 1,5 giáp mỗi giây.', max: 4, f: S => S.regen += 1.5 },
  { id: 'orbit',  g: 'ORB', n: 'Lưỡi Quỹ Đạo',        d: 'Thêm 1 lưỡi năng lượng xoay quanh tàu, cắt mọi thứ chạm vào.', max: 6, f: (S, s) => syncBlades(s, s.upg.orbit || 0) },
  { id: 'chain',  g: 'ARC', n: 'Sét Dây Chuyền',      d: '+20% cơ hội đạn phóng sét sang 2 kẻ địch gần.', max: 4, f: S => S.chain += 0.2 },
  { id: 'boom',   g: 'EXP', n: 'Phản Ứng Dây Chuyền', d: 'Kẻ địch nổ tung khi chết, gây sát thương vùng. Nổ có thể kích nổ tiếp.', max: 3, f: S => S.boom++ },
  { id: 'crit',   g: 'CRT', n: 'Điểm Yếu',            d: '+12% tỉ lệ chí mạng, mỗi đòn chí mạng gây x2,5 sát thương.', max: 4, f: S => S.crit += 0.12 },
  { id: 'magnet', g: 'MAG', n: 'Từ Trường',           d: '+60% tầm hút tinh thể kinh nghiệm.', max: 3, f: S => S.magnet *= 1.6 },
  { id: 'dash',   g: 'DSH', n: 'Lướt Húc',            d: 'Lướt hồi nhanh hơn 25% và húc nát kẻ địch trên đường đi.', max: 3, f: S => S.dashCd *= 0.75 },
  { id: 'size',   g: 'PLS', n: 'Lõi Plasma',          d: 'Đạn to hơn 35% và mạnh hơn 10%.', max: 3, f: S => { S.bsize *= 1.35; S.dmg *= 1.1; } }
];

// 9 Lõi Xịn Độc Quyền Cửa Hàng Trạm Nghỉ Boss (shopOnly: true) — tách biệt hoàn toàn với lõi thường qua màn!
const U_DYSTOPIAN = [
  { id: 'youmu',   g: 'YMU', n: 'Kiếm Khí Lướt Né',      d: 'Lướt né chém vòng kiếm khí Bạch Ngọc, xóa sạch đạn địch & chém diện rộng quanh tàu.', max: 4, campaignOnly: true, shopOnly: true, endlessOk: true, tag: 'YOUMU · ĐỘC QUYỀN SHOP', accent: '#7cf7e4', f: S => { S.ySlash = (S.ySlash || 0) + 1; } },
  { id: 'flandre', g: 'FLN', n: 'Lửa Tàn Laevateinn',    d: '+25% sát thương lên Boss/mục tiêu trên 60% máu; đòn bắn có tỉ lệ nổ bồi Huyết Quang.', max: 4, campaignOnly: true, shopOnly: true, tag: 'FLANDRE · ĐỘC QUYỀN SHOP', accent: '#ff4268', f: S => { S.flanBurst = (S.flanBurst || 0) + 1; } },
  { id: 'marisa',  g: 'MRS', n: 'Lôi Tinh Master Spark', d: 'Đạn gây Thiêu Đốt theo giây; mỗi vài phát bắn tự phóng Tia Laze Sao Băng xuyên địch.', max: 4, campaignOnly: true, shopOnly: true, tag: 'MARISA · ĐỘC QUYỀN SHOP', accent: '#ffd94a', f: S => { S.mrsBurn = (S.mrsBurn || 0) + 1; } },
  { id: 'mokou',   g: 'MKO', n: 'Bất Tử Phượng Hoàng',   d: 'Chặn chết 1 lần (hồi 45% giáp, xóa đạn, bất tử 3.5s · hồi sau vài màn) & +18% DMG khi máu dưới 50%.', max: 3, campaignOnly: true, shopOnly: true, endlessOk: true, tag: 'MOKOU · ĐỘC QUYỀN SHOP', accent: '#ff7b29', f: S => { S.mkoRevive = (S.mkoRevive || 0) + 1; } },
  { id: 'reimu',   g: 'RMU', n: 'Bùa Trấn Yêu Hakurei',  d: 'Tự động phóng lá bùa dẫn đường khóa mục tiêu gần nhất mỗi 1.1 giây.', max: 4, campaignOnly: true, shopOnly: true, endlessOk: true, tag: 'REIMU · ĐỘC QUYỀN SHOP', accent: '#ff527a', f: S => { S.rmuAmulet = (S.rmuAmulet || 0) + 1; } },
  { id: 'koishi',  g: 'KSH', n: 'Vô Thức U Ảnh',         d: '+10% tỉ lệ né tránh hoàn toàn sát thương; mỗi lần né hồi +3 giáp & nạp +4% Chiêu cuối.', max: 4, campaignOnly: true, shopOnly: true, tag: 'KOISHI · ĐỘC QUYỀN SHOP', accent: '#62f5a2', f: S => { S.kshEvade = Math.min(0.45, (S.kshEvade || 0) + 0.10); } },
  { id: 'reisen',  g: 'RSN', n: 'Huyễn Ảnh Nguyệt Nhãn', d: 'Đòn Chí Mạng làm chậm quái 25% và tỏa mảnh đạn Ảo Ảnh Tím xuyên sang kẻ địch gần.', max: 4, campaignOnly: true, shopOnly: true, tag: 'REISEN · ĐỘC QUYỀN SHOP', accent: '#c07bff', f: S => { S.rsnEcho = (S.rsnEcho || 0) + 1; } },
  { id: 'meiling', g: 'MLG', n: 'Cực Quang Thất Sắc',    d: 'Định kỳ tạo Khiên Thất Sắc chặn hoàn toàn 1 đòn đánh và kích nổ Sóng Cầu Vồng đẩy lùi.', max: 4, campaignOnly: true, shopOnly: true, endlessOk: true, tag: 'MEILING · ĐỘC QUYỀN SHOP', accent: '#3be8ff', f: S => { S.mlgShield = (S.mlgShield || 0) + 1; } },
  { id: 'keiki',   g: 'KKI', n: 'Tạo Tác Linh Hồn',      d: 'Triệu hồi thêm +1 Vệ Tinh Tạo Tác (Idol Drone) tự động bay quanh tàu bắn tỉa kẻ địch.', max: 3, campaignOnly: true, shopOnly: true, tag: 'KEIKI · ĐỘC QUYỀN SHOP', accent: '#ffa6e2', f: S => { S.drones = (S.drones || 0) + 1; } }
];

const U_SHOP_RELICS = [
  ...U_DYSTOPIAN,
  ...(typeof U_SHOP_MULTIGAME !== 'undefined' ? U_SHOP_MULTIGAME : [])
];
const U_CLASS_LIST = typeof U_CLASS_EXCLUSIVE !== 'undefined' ? U_CLASS_EXCLUSIVE : [];
const U_ALL = [
  ...U,
  ...U_SHOP_RELICS,
  ...(typeof U_MINOR !== 'undefined' ? U_MINOR : []),
  ...U_CLASS_LIST
];
const HEAL = { id: 'heal', g: '+HP', n: 'Sửa Chữa Khẩn', d: 'Hồi đầy giáp.', max: 99, f: S => S.hp = S.maxHp };
const UMAP = { heal: HEAL };
for (const u of U_ALL) UMAP[u.id] = u;

function syncDrones(s, targetCount) {
  if (!s || !Array.isArray(s.drones) || typeof Drone !== 'function') return;
  const n = Math.max(0, targetCount | 0);
  while (s.drones.length < n) {
    s.drones.push(new Drone(s, s.drones.length));
  }
  while (s.drones.length > n) {
    const dr = s.drones.pop();
    if (dr && typeof dr.destroy === 'function') dr.destroy();
    else if (dr && dr.mesh && typeof scene !== 'undefined') scene.remove(dr.mesh);
  }
  for (let i = 0; i < s.drones.length; i++) s.drones[i].index = i;
}

function recalcStats(s) {
  const hp = s.S.hp, S = baseStats(s.shipClass || s.classId || (typeof selectedClass !== 'undefined' ? selectedClass : 'striker')); s.S = S;
  if (typeof initExtendedStats === 'function') {
    initExtendedStats(S);
  } else {
    S.ySlash = 0; S.flanBurst = 0; S.mrsBurn = 0; S.mkoRevive = 0;
    S.rmuAmulet = 0; S.kshEvade = 0; S.rsnEcho = 0; S.mlgShield = 0;
  }
  for (const id in s.upg) {
    const u = UMAP[id]; if (!u || id === 'heal') continue;
    for (let i = 0; i < (s.upg[id] || 0); i++) u.f(S, s);
  }
  if (typeof applyModsToShip === 'function') applyModsToShip(s);
  S.hp = Math.max(1, Math.min(hp, S.maxHp));
  syncBlades(s, s.upg.orbit || 0);
  syncDrones(s, S.drones || 0);
}

function syncStats(s) {
  if (s.local) chips();
  else if (typeof Net !== 'undefined' && Net.send) Net.send({ t: 'me', to: s.id, S: s.S, upg: s.upg });
}

/* ---------- Lên cấp ---------- */
const lvlWait = new Set();
let curOffer = null, picked = false;

function makeOffer(s) {
  const isCamp = typeof isCampaignRun === 'function' && isCampaignRun();
  const shipCls = (s && (s.shipClass || s.classId)) || (typeof selectedClass !== 'undefined' ? selectedClass : 'striker');
  const classPool = U_CLASS_LIST.filter(u => u.classOnly === shipCls && (s.upg[u.id] || 0) < u.max);

  if (!isCamp) {
    // Chế độ Vô Tận (Endless): Lõi gốc + Lõi tuyển chọn + 3 Lõi Độc Quyền của dòng tàu đang lái!
    const pool = U_ALL.filter(u =>
      (!u.campaignOnly || u.endlessOk) &&
      (!u.classOnly || u.classOnly === shipCls) &&
      (s.upg[u.id] || 0) < u.max
    );
    const o = [];
    if (classPool.length && Math.random() < 0.35) {
      const pick = classPool.splice(Math.floor(Math.random() * classPool.length), 1)[0];
      o.push(pick.id);
      const pi = pool.findIndex(x => x.id === pick.id);
      if (pi >= 0) pool.splice(pi, 1);
    }
    while (o.length < 3 && pool.length) o.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0].id);
    if (!o.length) o.push('heal');
    return o;
  }
  // Chế độ Chiến Dịch: CHỈ rút từ Lõi Cơ Bản (U) + 50 Lõi Nhỏ (U_MINOR) + 3 Lõi Độc Quyền Của Tàu — TUYỆT ĐỐI KHÔNG trộn Lõi Cửa Hàng (shopOnly)!
  const minorArr = typeof U_MINOR !== 'undefined' ? U_MINOR : [];
  const minorPool = minorArr.filter(u => !u.shopOnly && (s.upg[u.id] || 0) < u.max);
  const stdPool = U.filter(u => !u.shopOnly && (s.upg[u.id] || 0) < u.max);
  const o = [];
  // Ưu tiên xuất hiện 1 Lõi Độc Quyền của tàu đang lái (~38% mỗi lượt) để rõ bản sắc từng dòng tàu
  if (classPool.length && Math.random() < 0.38) {
    o.push(classPool.splice(Math.floor(Math.random() * classPool.length), 1)[0].id);
  }
  if (stdPool.length && o.length < 3) {
    o.push(stdPool.splice(Math.floor(Math.random() * stdPool.length), 1)[0].id);
  }
  if (minorPool.length && o.length < 3) {
    o.push(minorPool.splice(Math.floor(Math.random() * minorPool.length), 1)[0].id);
  }
  const rest = [...stdPool, ...minorPool, ...classPool];
  while (o.length < 3 && rest.length) {
    o.push(rest.splice(Math.floor(Math.random() * rest.length), 1)[0].id);
  }
  // Xáo trộn vị trí 3 thẻ cho tự nhiên
  for (let i = o.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [o[i], o[j]] = [o[j], o[i]];
  }
  if (!o.length) o.push('heal');
  return o;
}

function openLevel() {
  // Chỉ chế độ Endless mới lên cấp bằng XP; Chiến Dịch nâng cấp khi qua màn tại Trạm!
  if (typeof isCampaignRun === 'function' && isCampaignRun()) {
    if (typeof G !== 'undefined' && G) G.pendingLv = 0;
    return;
  }
  state = 'levelup'; snd('lvl'); mouse.down = false;
  G.lvlT = 25; lvlWait.clear();
  const lv = G.level - G.pendingLv + 1;
  for (const s of ships.values()) {
    s.offer = makeOffer(s); lvlWait.add(s.id);
    if (s.local) showCards(s.offer, lv, s.upg);
    else if (typeof Net !== 'undefined' && Net.send) Net.send({ t: 'lvl', to: s.id, ids: s.offer, lv, up: s.upg });
  }
  if (me) {
    rawEmit(me.pos.x, 0.8, me.pos.z, 0x2fe0d0, 40, 10, 0.8, 1, 0.5);
    rawGlow(me.pos.x, 1, me.pos.z, 0x2fe0d0, 6, 0.4);
    if (typeof gpRumble === 'function') gpRumble(95, 0.32, 0.15, 2);
  }
}

function showCards(ids, lv, upg) {
  state = 'levelup'; curOffer = ids; picked = false; mouse.down = false;
  $('lvlN').textContent = lv; $('lvlWait').textContent = '';
  const cards = $('cards'); cards.innerHTML = '';
  ids.forEach((id, i) => {
    const u = UMAP[id]; if (!u) return;
    const lvU = upg[id] || 0;
    const isClass = !!u.classOnly;
    const isMajor = !!u.shopOnly;
    const isMinor = !!u.minor;
    const b = document.createElement('button');
    b.className = 'up' + (isClass ? ' shop-up cls-core' : (isMajor ? ' shop-up dyst' : (isMinor ? ' shop-up minor' : '')));
    if (u.accent && b.style && b.style.setProperty) b.style.setProperty('--dyst', u.accent);
    b.type = 'button';
    let pips = '';
    if (u.max < 20) for (let j = 0; j < u.max; j++) pips += `<i class="${j < lvU ? 'on' : j === lvU ? 'nx' : ''}"></i>`;
    const topTag = isClass
      ? `<span class="shop-cls-badge">⭐ ${u.tag}</span>`
      : (isMajor
        ? `<span class="shop-dyst-badge">💎 ${u.tag}</span>`
        : (isMinor ? `<span class="shop-minor-badge">🔹 ${u.branch || 'CHIẾN THUẬT'}</span>` : ''));
    b.innerHTML = `${topTag}<span class="k">${i + 1}</span><span class="g">${u.g}</span><span class="n">${u.n}</span><span class="d">${u.d}</span><span class="pips">${pips}</span>`;
    b.addEventListener('click', () => choose(i));
    cards.appendChild(b);
  });
  $('lvl').hidden = false;
  setTimeout(() => { const f = cards.querySelector('button'); f && !isTouch && f.focus({ preventScroll: true }); }, 50);
}

function choose(i) {
  if (state !== 'levelup' || !curOffer || picked || i < 0 || i >= curOffer.length) return;
  picked = true;
  for (const b of $('cards').children) b.disabled = true;
  if (isHost()) applyPick(me, i);
  else {
    if (typeof Net !== 'undefined' && Net.send) Net.send({ t: 'pick', i });
    $('lvlWait').textContent = 'Đang chờ đồng đội chọn…';
  }
}

function applyPick(s, i) {
  if (!s || !lvlWait.has(s.id) || !s.offer) return;
  const id = s.offer[clamp(i | 0, 0, s.offer.length - 1)], u = UMAP[id];
  s.upg[id] = (s.upg[id] || 0) + 1;
  u.f(s.S, s);
  syncDrones(s, s.S.drones || 0);
  lvlWait.delete(s.id);
  emit(s.pos.x, 0.7, s.pos.z, 0x2fe0d0, 40, 9, 0.7);
  ring(s.pos.x, 0.7, 0x2fe0d0, 7, 0.5);
  if (s.local) {
    chips();
    if (lvlWait.size) $('lvlWait').textContent = 'Đang chờ đồng đội chọn…';
  } else if (typeof Net !== 'undefined' && Net.send) {
    Net.send({ t: 'me', to: s.id, S: s.S, upg: s.upg });
  }
  if (!lvlWait.size) finishLevel();
}

function autoPicks() {
  for (const id of [...lvlWait]) {
    const s = ships.get(id);
    if (s) applyPick(s, Math.floor(Math.random() * 3));
    else lvlWait.delete(id);
  }
  if (!lvlWait.size && state === 'levelup') finishLevel();
}

function finishLevel() {
  if (state !== 'levelup') return;
  G.pendingLv--; curOffer = null;
  $('lvl').hidden = true;
  if (G.pendingLv > 0) openLevel();
  else { state = 'play'; clock.getDelta(); }
}

function renderMobileUpgrades() {
  const list = me ? U_ALL.filter(u => me.upg[u.id] > 0) : [];
  const totalLv = list.reduce((acc, u) => acc + (me.upg[u.id] || 0), 0);

  const wrap = $('mobUpgWrap');
  const btn = $('mobUpgBtn');
  const pop = $('mobUpgPop');
  if (wrap && btn && pop) {
    if (!list.length) {
      wrap.hidden = true;
      pop.hidden = true;
      btn.setAttribute('aria-expanded', 'false');
    } else {
      wrap.hidden = false;
      const open = !pop.hidden;
      btn.textContent = `⚡ ${totalLv} NÂNG CẤP ${open ? '▴' : '▾'}`;
      pop.innerHTML = list.map(u => {
        const lv = me.upg[u.id];
        const cls = (lv >= u.max ? ' max' : '') + (u.campaignOnly ? ' dyst' : '');
        return `<div class="mob-upg-row${cls}"><b>${u.g}</b><span>${u.n}</span><em>${lv}/${u.max}</em></div>`;
      }).join('');
    }
  }

  const lvlUpg = $('lvlUpg');
  if (lvlUpg) {
    if (!list.length) {
      lvlUpg.hidden = true;
      lvlUpg.innerHTML = '';
    } else {
      lvlUpg.hidden = false;
      lvlUpg.innerHTML = `<span class="mob-upg-cap">ĐÃ NÂNG:</span>` + list.map(u => `<span class="chip${u.campaignOnly ? ' dyst' : ''}"><b>${u.g}</b>${me.upg[u.id]}</span>`).join('');
    }
  }

  const pauseUpg = $('pauseUpg');
  if (pauseUpg) {
    if (!list.length) {
      pauseUpg.hidden = true;
      pauseUpg.innerHTML = '';
    } else {
      pauseUpg.hidden = false;
      pauseUpg.innerHTML = `<div class="lab" style="margin-bottom:6px">NÂNG CẤP ĐÃ CHỌN (${totalLv})</div><div class="mob-upg-grid">` +
        list.map(u => `<div class="mob-upg-row${me.upg[u.id] >= u.max ? ' max' : ''}${u.campaignOnly ? ' dyst' : ''}"><b>${u.g}</b><span>${u.n}</span><em>${me.upg[u.id]}/${u.max}</em></div>`).join('') +
        `</div>`;
    }
  }
}

let _upgOvTab = false;
let _upgOvPad = false;

function renderUpgradeOverlay() {
  const ov = $('upgOverlay');
  if (!ov || ov.hidden || !me) return;
  const usingGp = typeof GamepadCtrl !== 'undefined' && GamepadCtrl.active;
  const keyEl = $('upgOvKey');
  if (keyEl) keyEl.textContent = usingGp ? 'GIỮ D-PAD ↑ ĐỂ XEM' : 'GIỮ TAB ĐỂ XEM';

  const stEl = $('upgOvStats');
  if (stEl && me.S) {
    const S = me.S;
    const items = [
      ['DMG', Math.round(S.dmg)],
      ['TỐC BẮN', S.rate.toFixed(1) + '/s'],
      ['CHÙM', '×' + S.multi],
      ['CHÍ MẠNG', Math.round(S.crit * 100) + '%'],
      ['TỐC BAY', S.speed.toFixed(1)],
      ['LƯỚT', S.dashCd.toFixed(2) + 's']
    ];
    stEl.innerHTML = items.map(([k, v]) => `<span class="upg-stat"><em>${k}</em><b>${v}</b></span>`).join('');
  }

  const modsEl = $('upgOvMods');
  if (modsEl) {
    const m = (typeof G !== 'undefined' && G && G.mods) ? G.mods : null;
    if (m && (m.buffs.length || m.debuffs.length)) {
      modsEl.hidden = false;
      const bHtml = m.buffs.map(b => `<span class="shop-tag buff">${b.icon} ${b.name}</span>`).join('');
      const dHtml = m.debuffs.map(d => `<span class="shop-tag debuff">${d.icon} ${d.name}</span>`).join('');
      modsEl.innerHTML = bHtml + dHtml;
    } else {
      modsEl.hidden = true;
      modsEl.innerHTML = '';
    }
  }

  const grid = $('upgOvGrid');
  if (grid) {
    const list = U_ALL.filter(u => me.upg[u.id] > 0);
    if (!list.length) {
      grid.innerHTML = '<div class="upg-ov-empty">Chưa có nâng cấp nào — hãy qua màn hoặc lên cấp để thu thập lõi!</div>';
    } else {
      // Sắp xếp: Lõi Độc Quyền Tàu -> Lõi Xịn Shop -> Lõi Cơ Bản -> Lõi Nhỏ
      list.sort((a, b) => {
        const ra = a.classOnly ? 0 : (a.shopOnly ? 1 : (!a.minor ? 2 : 3));
        const rb = b.classOnly ? 0 : (b.shopOnly ? 1 : (!b.minor ? 2 : 3));
        return ra - rb;
      });
      grid.innerHTML = list.map(u => {
        const lv = me.upg[u.id];
        const cls = u.classOnly ? ' cls-core' : (u.shopOnly ? ' dyst' : (u.minor ? ' minor' : ''));
        const maxCls = lv >= u.max ? ' max' : '';
        return `<div class="upg-ov-card${cls}${maxCls}"><b>${u.g}</b><span class="nm">${u.n}</span><em>${lv}/${u.max}</em></div>`;
      }).join('');
    }
  }
}

function setUpgradeOverlay(source, show) {
  if (source === 'tab') _upgOvTab = !!show;
  else if (source === 'pad') _upgOvPad = !!show;
  else { _upgOvTab = false; _upgOvPad = false; }

  const canShow = (_upgOvTab || _upgOvPad) && typeof state !== 'undefined' && state === 'play' && !ovl && !isTouch;
  const ov = $('upgOverlay');
  if (!ov) return;
  if (ov.hidden !== !canShow) {
    ov.hidden = !canShow;
    if (canShow) renderUpgradeOverlay();
  } else if (canShow) {
    renderUpgradeOverlay();
  }
}

function syncUpgradeHint() {
  const hint = $('upgHint');
  if (!hint) return;
  if (!me || (typeof isTouch !== 'undefined' && isTouch)) {
    hint.hidden = true;
    return;
  }
  const list = U_ALL.filter(u => me.upg[u.id] > 0);
  const totalLv = list.reduce((a, u) => a + (me.upg[u.id] || 0), 0);
  const modsN = (typeof G !== 'undefined' && G && G.mods) ? (G.mods.buffs.length + G.mods.debuffs.length) : 0;
  if (!totalLv && !modsN) {
    hint.hidden = true;
    return;
  }
  const usingGp = typeof GamepadCtrl !== 'undefined' && GamepadCtrl.active;
  const k = usingGp ? 'D-PAD ↑' : 'TAB';
  hint.hidden = false;
  hint.textContent = `[${k}] ${totalLv} LÕI` + (modsN ? ` · ${modsN} GACHA` : '');
}

function chips() {
  const chipsEl = $('chips');
  if (chipsEl) chipsEl.innerHTML = '';
  syncUpgradeHint();
  renderUpgradeOverlay();
  renderMobileUpgrades();
}
