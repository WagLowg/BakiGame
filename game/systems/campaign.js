/* ==========================================================================
   ReChoice - js/systems/campaign.js
   Chế Độ Chiến Dịch 100 Màn: Tiền vàng, Trạm Nâng Cấp Qua Màn, Đổi Thẻ,
   Trạm Nghỉ Hậu Boss, Rút Gacha Buff/Debuff & Chuyển Tiếp Vô Tận sau Màn 100
   ========================================================================== */
'use strict';

/* ---------- Bảng Buff & Debuff cho Gacha Định Mệnh (Hậu Boss) ---------- */
const GACHA_BUFFS = [
  {
    id: 'b_dmg', kind: 'buff', icon: '⚔️', name: 'Lôi Quang Tăng Cường',
    desc: '+18% Sát thương đạn vĩnh viễn trong trận.',
    apply: m => { m.dmgMul += 0.18; }
  },
  {
    id: 'b_spd', kind: 'buff', icon: '💨', name: 'Quá Tải Động Cơ',
    desc: '+12% Tốc độ di chuyển & -10% hồi Lướt.',
    apply: m => { m.spdMul = Math.min(1.65, m.spdMul + 0.12); m.dashCdMul = Math.max(0.55, m.dashCdMul * 0.90); }
  },
  {
    id: 'b_rate', kind: 'buff', icon: '🔥', name: 'Cò Liên Thanh',
    desc: '+15% Tốc độ bắn vĩnh viễn trong trận.',
    apply: m => { m.rateMul += 0.15; }
  },
  {
    id: 'b_crit', kind: 'buff', icon: '🎯', name: 'Nhãn Quan Chí Mạng',
    desc: '+10% Tỉ lệ chí mạng (x2.5 sát thương).',
    apply: m => { m.critAdd += 0.10; }
  },
  {
    id: 'b_armor', kind: 'buff', icon: '🛡️', name: 'Khiên Nano Vĩnh Cửu',
    desc: '+35 Giáp tối đa, hồi ngay 35 giáp & +2 hồi giáp/giây.',
    apply: (m, ship) => { m.maxHpAdd += 35; m.regenAdd += 2.0; if (ship) ship.S.hp = Math.min(ship.S.maxHp + 35, ship.S.hp + 35); }
  },
  {
    id: 'b_gold', kind: 'buff', icon: '💰', name: 'Nam Châm Tài Lộc',
    desc: '+25% lượng Vàng rớt từ quái & thưởng qua màn.',
    apply: m => { m.goldMul = Math.min(3.5, m.goldMul + 0.25); }
  },
  {
    id: 'b_reroll', kind: 'buff', icon: '🎲', name: 'Ưu Đãi Thương Nhân',
    desc: 'Giảm -30% giá Đổi nâng cấp (Reroll) vĩnh viễn trong trận.',
    apply: m => { m.rerollDisc = Math.min(0.70, (m.rerollDisc || 0) + 0.30); }
  }
];

/* ---------- Helper thưởng Debuff theo độ khó + tự chuyển đổi khi Vàng chạm trần 3.5× ---------- */
const GOLD_MUL_CAP = 3.5;

function applyDebuffReward(m, ship, goldBonus, hpBonus) {
  let converted = false;
  const curGold = m.goldMul || 1;
  if (curGold >= GOLD_MUL_CAP - 1e-6) {
    // Vàng đã đạt trần 3.5× -> chuyển phần thưởng Vàng thừa thành +20 Giáp tối đa & +5% Sát thương!
    m.maxHpAdd += (hpBonus + 20);
    m.dmgMul += 0.05;
    if (ship) ship.S.hp = Math.min(ship.S.maxHp + hpBonus + 20, ship.S.hp + hpBonus + 20);
    converted = true;
  } else {
    const nextGold = curGold + goldBonus;
    m.goldMul = Math.min(GOLD_MUL_CAP, nextGold);
    m.maxHpAdd += hpBonus;
    if (ship) ship.S.hp = Math.min(ship.S.maxHp + hpBonus, ship.S.hp + hpBonus);
    if (nextGold > GOLD_MUL_CAP + 0.05) {
      // Phần tràn vượt trần cũng được quy đổi nhẹ thành +10 Giáp & +3% DMG
      m.maxHpAdd += 10;
      m.dmgMul += 0.03;
      if (ship) ship.S.hp = Math.min(ship.S.maxHp + 10, ship.S.hp + 10);
      converted = true;
    }
  }
  return converted;
}

const GACHA_DEBUFFS = [
  {
    id: 'd_swarm', kind: 'debuff', icon: '👾', name: 'Triệu Hồi Bầy Đàn',
    desc: '+18% Số lượng quái mỗi màn (tối đa +75%).',
    goldBonus: 0.15, hpBonus: 10,
    reward: 'Lợi ích: +15% Rớt Tiền & +10 Giáp tối đa!',
    apply: (m, ship) => { m.enemyCountMul = Math.min(1.75, m.enemyCountMul + 0.18); return applyDebuffReward(m, ship, 0.15, 10); }
  },
  {
    id: 'd_haste', kind: 'debuff', icon: '⚡', name: 'Quái Tăng Tốc',
    desc: '+12% Tốc độ di chuyển của kẻ địch (tối đa +55%).',
    goldBonus: 0.22, hpBonus: 18,
    reward: 'Lợi ích: +22% Rớt Tiền & +18 Giáp tối đa!',
    apply: (m, ship) => { m.enemySpdMul = Math.min(1.55, m.enemySpdMul + 0.12); return applyDebuffReward(m, ship, 0.22, 18); }
  },
  {
    id: 'd_iron', kind: 'debuff', icon: '🪨', name: 'Giáp Thép Hư Không',
    desc: '+20% Máu tối đa của kẻ địch (cộng dồn không giới hạn).',
    goldBonus: 0.25, hpBonus: 20,
    reward: 'Lợi ích: +25% Rớt Tiền & +20 Giáp tối đa!',
    apply: (m, ship) => { m.enemyHpMul += 0.20; return applyDebuffReward(m, ship, 0.25, 20); }
  },
  {
    id: 'd_barrage', kind: 'debuff', icon: '🌧️', name: 'Mưa Đạn Dày Đặc',
    desc: '+15% Tốc độ bắn của kẻ địch (tối đa +75%).',
    goldBonus: 0.28, hpBonus: 22,
    reward: 'Lợi ích: +28% Rớt Tiền & +22 Giáp tối đa!',
    apply: (m, ship) => { m.enemyFireMul = Math.min(1.75, m.enemyFireMul + 0.15); return applyDebuffReward(m, ship, 0.28, 22); }
  },
  {
    id: 'd_fury', kind: 'debuff', icon: '💀', name: 'Quái Cuồng Nộ',
    desc: '+18% Sát thương quái & đạn địch (tối đa +120%).',
    goldBonus: 0.30, hpBonus: 25,
    reward: 'Lợi ích: +30% Rớt Tiền & +25 Giáp tối đa!',
    apply: (m, ship) => { m.enemyDmgMul = Math.min(2.2, m.enemyDmgMul + 0.18); return applyDebuffReward(m, ship, 0.30, 25); }
  }
];

/* ---------- Tiện ích hệ số Tiền / Drop / Gacha ---------- */
function getCampaignMods() {
  return (typeof G !== 'undefined' && G && G.mods) ? G.mods : createDefaultMods();
}

function getGoldDropMul() {
  const coreBonus = (typeof me !== 'undefined' && me && me.S && me.S.goldBonus) ? me.S.goldBonus : 0;
  return (getCampaignMods().goldMul || 1) + coreBonus;
}

function getItemDropMul() {
  const coreBonus = (typeof me !== 'undefined' && me && me.S && me.S.dropBonus) ? me.S.dropBonus : 0;
  return (getCampaignMods().itemDropMul || 1) + coreBonus;
}

function gainGold(amount) {
  if (!G) return;
  const g = Math.max(1, Math.round(amount * getGoldDropMul()));
  G.gold = (G.gold || 0) + g;
  return g;
}

/* ---------- Trạng thái Trạm Nâng Cấp / Trạm Nghỉ Boss ---------- */
const SHOP = {
  open: false,
  isBossRest: false,
  offer: [],
  bossRelics: [],
  bossRelicBought: {},
  bossRelicBoughtCount: 0,
  freePickDone: false,
  rerollCount: 0,
  healBought: false,
  buffBought: false,
  buffPickedType: null,
  gachaUsed: false,
  gachaRolling: false,
  gachaResult: null,
  gachaResolved: false
};

function shopDiscountMul() {
  const d = (typeof me !== 'undefined' && me && me.S && me.S.shopDisc) ? me.S.shopDisc : 0;
  return Math.max(0.5, 1 - d);
}

function roundPrice(v, minVal) {
  return Math.max(minVal || 10, Math.round(v / 5) * 5);
}

/**
 * Hệ số lạm phát giá theo màn — bám sát sản lượng vàng thực tế từ Màn 1 đến Màn 50+ để không bao giờ bị thừa vàng!
 * Màn 1: 1.00x | Màn 5: 2.55x | Màn 10: 5.5x | Màn 20: 15.8x | Màn 30: 33.4x | Màn 50: 93x
 */
function getWaveInflation() {
  const w = Math.max(1, G ? G.wave : 1);
  return 1 + (w - 1) * 0.24 + Math.pow(w - 1, 1.85) * 0.062;
}

function getRerollCost() {
  // Màn 1 bắt đầu 50 vàng (+50 mỗi lượt đổi: 50 -> 100 -> 150) và tăng dần bước giá qua từng màn
  // Áp dụng giảm giá từ Lõi VIP (DSC) & Buff Gacha Ưu Đãi Thương Nhân (b_reroll)
  const w = Math.max(1, G ? G.wave : 1);
  const step = Math.round((50 + (w - 1) * 15) / 5) * 5;
  const base = step * (SHOP.rerollCount + 1);
  const gachaDisc = Math.min(0.70, getCampaignMods().rerollDisc || 0);
  return roundPrice(base * shopDiscountMul() * (1 - gachaDisc), 10);
}

function getQuickHealCost() {
  return roundPrice(45 * getWaveInflation() * shopDiscountMul(), 25);
}

function getFullHealCost() {
  return roundPrice(90 * getWaveInflation() * shopDiscountMul(), 50);
}

function getBossBuffCost() {
  return roundPrice(130 * getWaveInflation() * shopDiscountMul(), 75);
}

function applyModsToShip(s) {
  if (!s || !G || !G.mods) return;
  const m = G.mods;
  s.S.dmg *= (m.dmgMul || 1);
  s.S.speed *= (m.spdMul || 1);
  s.S.rate *= (m.rateMul || 1);
  s.S.crit = Math.min(0.95, s.S.crit + (m.critAdd || 0));
  if (m.maxHpAdd) {
    s.S.maxHp = Math.round(s.S.maxHp + m.maxHpAdd);
  }
  s.S.regen += (m.regenAdd || 0);
  s.S.dashCd = Math.max(0.45, s.S.dashCd * (m.dashCdMul || 1));
  s.S.hp = Math.min(s.S.maxHp, s.S.hp);
}

function syncAllShipsAfterMods() {
  for (const s of ships.values()) {
    if (typeof recalcStats === 'function') recalcStats(s);
    if (typeof syncStats === 'function') syncStats(s);
  }
}

/* ---------- Hút sạch vàng rơi trên sân khi qua màn ---------- */
function collectAllFieldGold() {
  if (typeof GM === 'undefined' || !GM || !GM.items) return 0;
  let total = 0;
  for (const g of GM.items) {
    if (!g.on) continue;
    total += gainGold(g.val || 1);
    GM.free(g);
  }
  return total;
}

/* ---------- Mở Trạm Nâng Cấp Qua Màn / Trạm Nghỉ Sau Boss ---------- */
function getBossRelicCost() {
  // Giá Lõi Xịn tăng mạnh theo màn & tăng thêm +30% sau mỗi món đã mua trong cùng Trạm Nghỉ
  const boughtMul = 1 + (SHOP.bossRelicBoughtCount || 0) * 0.30;
  return roundPrice(185 * getWaveInflation() * boughtMul * shopDiscountMul(), 100);
}

function makeBossRelicOffer(s) {
  // CHỈ bán các Lõi Xịn Độc Quyền Cửa Hàng (U_SHOP_RELICS = 9 Touhou + 10 Đa Game) — tuyệt đối không trộn lõi thường!
  const poolSrc = typeof U_SHOP_RELICS !== 'undefined' ? U_SHOP_RELICS : (typeof U_DYSTOPIAN !== 'undefined' ? U_DYSTOPIAN : []);
  const shopPool = poolSrc.filter(u => u.shopOnly && (s.upg[u.id] || 0) < u.max);
  const out = [];
  while (out.length < 3 && shopPool.length) {
    out.push(shopPool.splice(Math.floor(Math.random() * shopPool.length), 1)[0].id);
  }
  return out;
}

function buyBossRelic(id) {
  if (!SHOP.open || !SHOP.isBossRest || SHOP.bossRelicBought[id] || !G || !me) return;
  const u = UMAP[id];
  if (!u || (me.upg[id] || 0) >= u.max) return;
  const cost = getBossRelicCost();
  if ((G.gold || 0) < cost) return;
  G.gold -= cost;
  SHOP.bossRelicBought[id] = true;
  SHOP.bossRelicBoughtCount = (SHOP.bossRelicBoughtCount || 0) + 1;
  me.upg[id] = (me.upg[id] || 0) + 1;
  u.f(me.S, me);
  if (typeof recalcStats === 'function') recalcStats(me);
  if (typeof syncStats === 'function') syncStats(me);
  if (typeof snd === 'function') snd('lvl');
  renderShopUI();
}

function openCampaignIntermission(isBossRest) {
  if (!G || !me) return;

  // Thu gom hết vàng còn rơi trên sân + thưởng qua màn
  collectAllFieldGold();
  const baseClearGold = isBossRest ? (55 + G.wave * 5) : (16 + G.wave * 3);
  const bonusGold = gainGold(baseClearGold);

  // Nghỉ hậu Boss: tự động hồi nhẹ 25% giáp miễn phí để người chơi thở
  if (isBossRest) {
    for (const s of ships.values()) {
      if (!s.dead) s.S.hp = Math.min(s.S.maxHp, s.S.hp + Math.round(s.S.maxHp * 0.25));
    }
  }

  state = 'shop';
  mouse.down = false;
  if (typeof clearTouchSticks === 'function') clearTouchSticks();

  SHOP.open = true;
  SHOP.isBossRest = !!isBossRest;
  SHOP.offer = makeOffer(me);
  SHOP.bossRelics = isBossRest ? makeBossRelicOffer(me) : [];
  SHOP.bossRelicBought = {};
  SHOP.bossRelicBoughtCount = 0;
  SHOP.freePickDone = false;
  SHOP.rerollCount = 0;
  SHOP.healBought = false;
  SHOP.buffBought = false;
  SHOP.buffPickedType = null;
  SHOP.gachaUsed = false;
  SHOP.gachaRolling = false;
  SHOP.gachaResult = null;
  SHOP.gachaResolved = false;

  renderShopUI(bonusGold);
  const scr = $('shopScreen');
  if (scr) scr.hidden = false;
  if (typeof snd === 'function') snd('lvl');
}

function renderShopUI(bonusGold) {
  const titleEl = $('shopTitle');
  const subEl = $('shopSub');
  const goldEl = $('shopGold');
  const hpEl = $('shopHpTxt');
  const cardsEl = $('shopCards');
  const rerollBtn = $('shopRerollBtn');
  const bossZone = $('shopBossZone');
  const quickHealBtn = $('shopQuickHealBtn');
  const nextBtn = $('shopNextBtn');
  const modsEl = $('shopModsBar');

  if (!cardsEl || !G || !me) return;

  const waveLabel = G.campaignEndless ? `VÔ TẬN · MÀN ${G.wave}` : `MÀN ${G.wave} / ${CAMPAIGN_MAX_WAVE}`;
  if (titleEl) titleEl.textContent = SHOP.isBossRest ? '🛡️ TRẠM NGHỈ HẬU BOSS' : '⚙️ TRẠM NÂNG CẤP TÀU';
  if (subEl) {
    const bonusTxt = bonusGold ? ` · Thưởng qua màn +${bonusGold} vàng` : '';
    subEl.textContent = SHOP.isBossRest
      ? `Vượt qua Boss ${waveLabel}${bonusTxt} — Nghỉ ngơi, nâng cấp, hồi giáp & rút Gacha!`
      : `Hoàn thành ${waveLabel}${bonusTxt} — Chọn 1 nâng cấp miễn phí hoặc dùng vàng để đổi thẻ!`;
  }
  if (goldEl) goldEl.textContent = fmt(G.gold || 0);
  if (hpEl) hpEl.textContent = `${Math.ceil(me.S.hp)} / ${me.S.maxHp}`;
  const tktPill = $('shopTicketPill'), tktEl = $('shopTickets');
  if (tktPill && tktEl) {
    const tks = G.gachaTickets || 0;
    tktEl.textContent = tks;
    tktPill.hidden = !SHOP.isBossRest && tks <= 0;
  }

  // Thanh hiển thị Buff & Debuff Gacha hiện có
  if (modsEl) {
    const m = getCampaignMods();
    const parts = [];
    if (m.buffs.length) parts.push(`<span class="shop-tag buff">✨ ${m.buffs.length} Phước Lành</span>`);
    if (m.debuffs.length) {
      const goldPct = Math.round(((m.goldMul || 1) - 1) * 100);
      const hpBonus = m.maxHpAdd || 0;
      parts.push(`<span class="shop-tag debuff">☠️ ${m.debuffs.length} Lời Nguyền (+${goldPct}% Vàng · +${hpBonus} Giáp)</span>`);
    }
    modsEl.innerHTML = parts.join('');
    modsEl.hidden = parts.length === 0;
  }

  // Render 3 thẻ nâng cấp miễn phí (mỗi trạm chỉ nhận đúng 1 nâng cấp miễn phí)
  const canPickFree = !SHOP.freePickDone;
  const pickHintEl = $('shopPickHint');
  if (pickHintEl) {
    if (canPickFree) pickHintEl.textContent = 'CHỌN 1 NÂNG CẤP MIỄN PHÍ CHO TÀU';
    else pickHintEl.textContent = 'ĐÃ NHẬN NÂNG CẤP MIỄN PHÍ CỦA MÀN NÀY';
  }

  cardsEl.innerHTML = '';
  SHOP.offer.forEach((id, i) => {
    const u = UMAP[id];
    if (!u) return;
    const lvU = me.upg[id] || 0;
    const b = document.createElement('button');
    const isClass = !!u.classOnly;
    const isMajor = !!u.shopOnly;
    const isMinor = !!u.minor;
    b.className = 'up shop-up' + (isClass ? ' cls-core' : (isMajor ? ' dyst' : (isMinor ? ' minor' : '')));
    if (u.accent && b.style && b.style.setProperty) b.style.setProperty('--dyst', u.accent);
    b.type = 'button';
    let pips = '';
    if (u.max < 20) for (let j = 0; j < u.max; j++) pips += `<i class="${j < lvU ? 'on' : j === lvU ? 'nx' : ''}"></i>`;
    const priceTag = canPickFree
      ? '<span class="shop-price free">MIỄN PHÍ</span>'
      : '<span class="shop-price done">ĐÃ CHỌN</span>';
    const topTag = isClass
      ? `<span class="shop-cls-badge">⭐ ${u.tag}</span>`
      : (isMajor
        ? `<span class="shop-dyst-badge">💎 ${u.tag}</span>`
        : (isMinor ? `<span class="shop-minor-badge">🔹 LÕI NHỎ · ${u.branch || 'CHIẾN THUẬT'}</span>` : ''));
    b.innerHTML = `${topTag}${priceTag}<span class="g">${u.g}</span><span class="n">${u.n}</span><span class="d">${u.d}</span><span class="pips">${pips}</span>`;
    b.disabled = !canPickFree;
    b.addEventListener('click', () => pickShopUpgrade(i));
    cardsEl.appendChild(b);
  });

  // Nút Đổi nâng cấp (Reroll) bằng tiền
  if (rerollBtn) {
    const rCost = getRerollCost();
    const canReroll = canPickFree && (G.gold || 0) >= rCost;
    rerollBtn.textContent = `🎲 ĐỔI NÂNG CẤP (${fmt(rCost)} 💰)`;
    rerollBtn.disabled = !canReroll;
  }

  // Nút Hồi nhanh ở màn thường
  if (quickHealBtn) {
    quickHealBtn.hidden = SHOP.isBossRest;
    const hCost = getQuickHealCost();
    const needHeal = me.S.hp < me.S.maxHp - 0.5;
    quickHealBtn.textContent = SHOP.healBought ? '✓ ĐÃ SỬA CHỮA' : `❤️ SỬA +35% GIÁP (${fmt(hCost)} 💰)`;
    quickHealBtn.disabled = SHOP.healBought || !needHeal || (G.gold || 0) < hCost;
  }

  // Khu vực Trạm Nghỉ Hậu Boss (Hồi máu + Mua Buff + Gacha Định Mệnh)
  if (bossZone) {
    bossZone.hidden = !SHOP.isBossRest;
    if (SHOP.isBossRest) renderBossRestSection();
  }

  // Nút Tiếp tục màn sau
  if (nextBtn) {
    const nextW = G.wave + 1;
    if (!SHOP.isBossRest && !SHOP.freePickDone) {
      nextBtn.textContent = `BỎ QUA → MÀN ${nextW}`;
      nextBtn.className = 'ghost';
    } else {
      nextBtn.textContent = `TIẾP TỤC MÀN ${nextW} ▶`;
      nextBtn.className = 'btn';
    }
    nextBtn.disabled = SHOP.gachaRolling;
  }
}

function renderBossRestSection() {
  // Kệ Shop Lõi Xịn (3 ô lựa chọn mua bằng Vàng — giá tăng mạnh qua từng màn)
  const relicWrap = $('shopRelics');
  const relicSec = $('bossRelicSection');
  if (relicWrap && relicSec) {
    const rCost = getBossRelicCost();
    if (!SHOP.bossRelics || !SHOP.bossRelics.length) {
      relicSec.hidden = true;
    } else {
      relicSec.hidden = false;
      relicWrap.innerHTML = '';
      SHOP.bossRelics.forEach(id => {
        const u = UMAP[id];
        if (!u) return;
        const bought = !!SHOP.bossRelicBought[id];
        const lvU = me.upg[id] || 0;
        const maxed = lvU >= u.max;
        const isMajor = u.campaignOnly && !u.minor;
        const isMinor = !!u.minor;
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'up shop-up relic-card' + (isMajor ? ' dyst' : (isMinor ? ' minor' : ''));
        if (u.accent && b.style && b.style.setProperty) b.style.setProperty('--dyst', u.accent);
        const tag = bought ? '<span class="shop-price done">✓ ĐÃ MUA</span>' : `<span class="shop-price paid">${fmt(rCost)} 💰</span>`;
        const topTag = isMajor
          ? `<span class="shop-dyst-badge">🌸 ${u.tag}</span>`
          : (isMinor ? `<span class="shop-minor-badge">🔹 LÕI NHỎ · ${u.branch || 'CHIẾN THUẬT'}</span>` : '<span class="shop-minor-badge">⚙️ LÕI CƠ BẢN</span>');
        let pips = '';
        if (u.max < 20) for (let j = 0; j < u.max; j++) pips += `<i class="${j < lvU ? 'on' : j === lvU ? 'nx' : ''}"></i>`;
        b.innerHTML = `${topTag}${tag}<span class="g">${u.g}</span><span class="n">${u.n}</span><span class="d">${u.d}</span><span class="pips">${pips}</span>`;
        b.disabled = bought || maxed || (G.gold || 0) < rCost;
        b.addEventListener('click', () => buyBossRelic(id));
        relicWrap.appendChild(b);
      });
    }
  }

  const fullHealBtn = $('shopFullHealBtn');
  if (fullHealBtn) {
    const cost = getFullHealCost();
    const need = me.S.hp < me.S.maxHp - 0.5;
    fullHealBtn.textContent = SHOP.healBought ? '✓ ĐÃ HỒI ĐẦY GIÁP' : `❤️ HỒI ĐẦY GIÁP (${fmt(cost)} 💰)`;
    fullHealBtn.disabled = SHOP.healBought || !need || (G.gold || 0) < cost;
  }

  const buffCost = getBossBuffCost();
  const buffBtns = document.querySelectorAll('.boss-buff-btn');
  buffBtns.forEach(btn => {
    const label = btn.dataset.label || '';
    const isPicked = SHOP.buffBought && SHOP.buffPickedType === btn.dataset.buff;
    if (isPicked) btn.textContent = `✓ ĐÃ NHẬN ${label}`;
    else if (SHOP.buffBought) btn.textContent = `🔒 ${label}`;
    else btn.textContent = `${label} (${fmt(buffCost)} 💰)`;
    btn.disabled = SHOP.buffBought || (G.gold || 0) < buffCost;
  });

  // Render Gacha box (tự động nhận ngay Buff/Debuff, không thể từ chối!)
  const rollBtn = $('gachaRollBtn');
  const resBox = $('gachaResultBox');
  const statusEl = $('gachaStatus');

  const tickets = (G && G.gachaTickets) ? G.gachaTickets : 0;
  const canRollFree = !SHOP.gachaUsed;
  const canRollTicket = SHOP.gachaUsed && SHOP.gachaResolved && tickets > 0;

  if (rollBtn) {
    rollBtn.hidden = !(canRollFree || canRollTicket || SHOP.gachaRolling);
    rollBtn.disabled = SHOP.gachaRolling || (!canRollFree && !canRollTicket);
    if (SHOP.gachaRolling) {
      rollBtn.textContent = '🎰 ĐANG QUAY ĐỊNH MỆNH…';
    } else if (canRollFree) {
      rollBtn.textContent = '🎰 RÚT GACHA ĐỊNH MỆNH (1 LẦN MIỄN PHÍ)';
    } else if (canRollTicket) {
      rollBtn.textContent = `🎟️ DÙNG 1 VÉ GACHA QUAY TIẾP (Còn ${tickets} vé)`;
    }
  }

  if (resBox) {
    if (!SHOP.gachaResult) {
      resBox.hidden = true;
    } else {
      resBox.hidden = false;
      const item = SHOP.gachaResult;
      resBox.className = 'gacha-card ' + item.kind;
      const badge = item.kind === 'buff'
        ? '✨ PHƯỚC LÀNH (BUFF) · ĐÃ ÁP DỤNG NGAY'
        : '☠️ LỜI NGUYỀN (DEBUFF) · ĐÃ ÁP DỤNG NGAY';
      const rewardHtml = item.reward ? `<div class="gacha-reward">🎁 ${item.reward}</div>` : '';
      const headEl = $('gachaCardBody');
      if (headEl) {
        headEl.innerHTML = `<div class="gacha-badge">${badge}</div><div class="gacha-name">${item.icon} ${item.name}</div><div class="gacha-desc">${item.desc}</div>${rewardHtml}`;
      }
    }
  }

  if (statusEl) {
    if (!SHOP.gachaResolved) statusEl.textContent = '';
  }
}

function pickShopUpgrade(idx) {
  if (!SHOP.open || !me || !G || SHOP.freePickDone) return;
  const id = SHOP.offer[idx];
  const u = UMAP[id];
  if (!u) return;

  SHOP.freePickDone = true;

  if (id !== 'heal') {
    me.upg[id] = (me.upg[id] || 0) + 1;
  }
  u.f(me.S, me);
  if (typeof recalcStats === 'function' && id !== 'heal') {
    const curHp = me.S.hp;
    recalcStats(me);
    if (id === 'hp') me.S.hp = Math.min(me.S.maxHp, curHp + 40);
  }
  if (typeof syncStats === 'function') syncStats(me);
  if (typeof snd === 'function') snd('pick');

  // Ở màn thường: chọn xong 1 nâng cấp là vào màn kế tiếp luôn cho nhịp mượt mà!
  if (!SHOP.isBossRest) {
    closeShopAndNextWave();
    return;
  }
  // Ở Trạm Nghỉ Boss: đã nhận 1 nâng cấp miễn phí; việc mua thêm nằm ở Cửa Hàng 3 Ô & Dịch Vụ bên dưới
  renderShopUI();
}

function rerollShopCards() {
  if (!SHOP.open || !me || !G) return;
  const cost = getRerollCost();
  if ((G.gold || 0) < cost) return;
  G.gold -= cost;
  SHOP.rerollCount++;
  const prevKey = SHOP.offer.slice().sort().join(',');
  let nextOffer = makeOffer(me);
  for (let tries = 0; tries < 4 && nextOffer.slice().sort().join(',') === prevKey; tries++) {
    nextOffer = makeOffer(me);
  }
  SHOP.offer = nextOffer;
  if (typeof snd === 'function') snd('click');
  if (typeof mobileVibe === 'function') mobileVibe(12);
  renderShopUI();
}

function buyShopHeal(full) {
  if (!SHOP.open || !me || !G || SHOP.healBought) return;
  const cost = full ? getFullHealCost() : getQuickHealCost();
  if ((G.gold || 0) < cost || me.S.hp >= me.S.maxHp - 0.5) return;
  G.gold -= cost;
  SHOP.healBought = true;
  const add = full ? me.S.maxHp : Math.round(me.S.maxHp * 0.35);
  me.S.hp = Math.min(me.S.maxHp, me.S.hp + add);
  if (typeof snd === 'function') snd('pick');
  renderShopUI();
}

function buyBossRestBuff(type) {
  if (!SHOP.open || !SHOP.isBossRest || SHOP.buffBought || !G || !me) return;
  const cost = getBossBuffCost();
  if ((G.gold || 0) < cost) return;
  G.gold -= cost;
  SHOP.buffBought = true;
  SHOP.buffPickedType = type;
  const m = G.mods;
  if (type === 'dmg') {
    m.dmgMul += 0.12;
    m.buffs.push({ id: 'rest_dmg', icon: '⚔️', name: 'Cường Hóa Hỏa Lực (+12% DMG)' });
  } else if (type === 'spd') {
    m.spdMul = Math.min(1.65, m.spdMul + 0.08);
    m.dashCdMul = Math.max(0.55, m.dashCdMul * 0.92);
    m.buffs.push({ id: 'rest_spd', icon: '🚀', name: 'Động Cơ Tăng Áp (+8% Tốc)' });
  } else if (type === 'hp') {
    m.maxHpAdd += 30;
    m.buffs.push({ id: 'rest_hp', icon: '🛡️', name: 'Gia Cố Lõi Giáp (+30 HP)' });
    me.S.hp += 30;
  }
  syncAllShipsAfterMods();
  if (typeof snd === 'function') snd('lvl');
  renderShopUI();
}

function rollBossGacha() {
  if (!SHOP.open || !SHOP.isBossRest || SHOP.gachaRolling || !G) return;
  const useTicket = SHOP.gachaUsed;
  if (useTicket) {
    if (!SHOP.gachaResolved || (G.gachaTickets || 0) <= 0) return;
    G.gachaTickets--;
  }
  SHOP.gachaRolling = true;
  SHOP.gachaResult = null;
  SHOP.gachaResolved = false;
  renderShopUI();
  if (typeof snd === 'function') snd('click');

  const finalize = () => {
    SHOP.gachaRolling = false;
    SHOP.gachaUsed = true;
    const m = G.mods;
    // Cơ chế Pity nhẹ: 45% Buff / 55% Debuff, KHÔNG BAO GIỜ dính quá 2 Buff hoặc 2 Debuff liên tiếp!
    let isBuff;
    if ((m.gachaStreak || 0) >= 2 && m.gachaStreakKind === 'debuff') {
      isBuff = true;
    } else if ((m.gachaStreak || 0) >= 2 && m.gachaStreakKind === 'buff') {
      isBuff = false;
    } else {
      isBuff = Math.random() < 0.45;
    }
    const kindStr = isBuff ? 'buff' : 'debuff';
    if (m.gachaStreakKind === kindStr) m.gachaStreak = (m.gachaStreak || 0) + 1;
    else { m.gachaStreakKind = kindStr; m.gachaStreak = 1; }

    const pool = isBuff ? GACHA_BUFFS : GACHA_DEBUFFS;
    const item = pool[Math.floor(Math.random() * pool.length)];
    SHOP.gachaResult = item;
    SHOP.gachaResolved = true;

    const overflowConverted = item.apply(m, me);
    const statusEl = $('gachaStatus');
    if (item.kind === 'buff') {
      m.buffs.push({ id: item.id, icon: item.icon, name: item.name });
      if (statusEl) statusEl.textContent = `✅ Đã tự động nhận Phước Lành: ${item.name}!`;
    } else {
      m.debuffs.push({ id: item.id, icon: item.icon, name: item.name });
      const gPct = Math.round((item.goldBonus || 0.25) * 100);
      const hAdd = item.hpBonus || 15;
      if (statusEl) {
        statusEl.textContent = overflowConverted
          ? `☠️ Đã chịu ${item.name} — Vàng đạt trần 3.5× → đổi thành +${hAdd + 20} Giáp & +5% DMG!`
          : `☠️ Đã chịu ${item.name} (+${gPct}% Vàng · +${hAdd} Giáp tối đa)!`;
      }
    }
    syncAllShipsAfterMods();
    if (typeof snd === 'function') snd(isBuff ? 'lvl' : 'big');
    renderShopUI();
  };

  if (typeof setTimeout === 'function') setTimeout(finalize, 520);
  else finalize();
}

function closeShopAndNextWave() {
  if (!SHOP.open || !G) return;
  SHOP.open = false;
  const scr = $('shopScreen');
  if (scr) scr.hidden = true;
  state = 'play';
  if (typeof clock !== 'undefined' && clock && clock.getDelta) clock.getDelta();
  startWave(G.wave + 1);
}

/* ---------- Màn Chiến Thắng Chiến Dịch 100 Màn + Tùy Chọn Đi Tiếp Vô Tận ---------- */
function openCampaignVictory() {
  if (!G) return;
  collectAllFieldGold();
  state = 'victory';
  mouse.down = false;
  if (typeof clearTouchSticks === 'function') clearTouchSticks();

  const curDiff = typeof diffCfg === 'function' ? diffCfg() : { id: 'normal', name: 'VỪA' };
  const unlockedId = typeof unlockNextCampaignDifficulty === 'function'
    ? unlockNextCampaignDifficulty(curDiff.id)
    : null;
  if (typeof updateDifficultyUI === 'function') updateDifficultyUI();

  const scr = $('victoryScreen');
  if ($('vicScore')) $('vicScore').textContent = fmt(G.score);
  if ($('vicGold')) $('vicGold').textContent = fmt(G.gold || 0);
  if ($('vicKills')) $('vicKills').textContent = fmt(G.kills || 0);
  if ($('vicUnlock')) {
    if (unlockedId && typeof DIFFICULTIES !== 'undefined' && DIFFICULTIES[unlockedId]) {
      $('vicUnlock').hidden = false;
      $('vicUnlock').textContent = `🔓 ĐÃ MỞ KHÓA ĐỘ KHÓ MỚI: ${DIFFICULTIES[unlockedId].badge}!`;
    } else {
      $('vicUnlock').hidden = true;
    }
  }
  if (scr) scr.hidden = false;
  if (typeof snd === 'function') snd('win');
}

function continueCampaignToEndless() {
  if (!G) return;
  G.campaignEndless = true;
  const scr = $('victoryScreen');
  if (scr) scr.hidden = true;
  // Sau màn 100 đi tiếp: cho ghé Trạm Nghỉ Boss rồi tiến thẳng vào Màn 101+ Vô Tận!
  openCampaignIntermission(true);
}

function finishCampaignAndRank() {
  const scr = $('victoryScreen');
  if (scr) scr.hidden = true;
  if (typeof gameOver === 'function') gameOver();
}

/* ---------- Gắn sự kiện nút cho Trạm Nâng Cấp & Màn Chiến Thắng ---------- */
if ($('shopRerollBtn')) $('shopRerollBtn').addEventListener('click', rerollShopCards);
if ($('shopQuickHealBtn')) $('shopQuickHealBtn').addEventListener('click', () => buyShopHeal(false));
if ($('shopFullHealBtn')) $('shopFullHealBtn').addEventListener('click', () => buyShopHeal(true));
if ($('shopNextBtn')) $('shopNextBtn').addEventListener('click', closeShopAndNextWave);
if ($('gachaRollBtn')) $('gachaRollBtn').addEventListener('click', rollBossGacha);
document.querySelectorAll('.boss-buff-btn').forEach(btn => {
  btn.addEventListener('click', () => buyBossRestBuff(btn.dataset.buff));
});
if ($('vicEndlessBtn')) $('vicEndlessBtn').addEventListener('click', continueCampaignToEndless);
if ($('vicFinishBtn')) $('vicFinishBtn').addEventListener('click', finishCampaignAndRank);
