/* ==========================================================================
   ReChoice - js/systems/cores-minor.js
   50 Lõi Nhỏ & Chiến Thuật (Minor / Tactical Cores) cho Chế Độ Chiến Dịch 100 Màn
   Chia thành 8 Nhánh Build (Hỏa lực, Chí mạng, Nguyên tố, Phòng thủ, Cơ động,
   Chiêu cuối/Combo, Kinh tế/Vàng, Vệ tinh/Đặc biệt) — 100% có hiệu ứng thực chiến!
   ========================================================================== */
'use strict';

function initExtendedStats(S) {
  // Bảo đảm các thuộc tính nền luôn hữu hạn trước khi cộng dồn lõi
  if (!Number.isFinite(S.chain)) S.chain = 0;
  if (!Number.isFinite(S.bspd)) S.bspd = 32;
  if (!Number.isFinite(S.magnet)) S.magnet = 5;
  if (!Number.isFinite(S.drones)) S.drones = 0;
  if (!Number.isFinite(S.regen)) S.regen = 0;

  // 10 Lõi Lớn Touhou Dystopian
  S.ySlash = 0; S.flanBurst = 0; S.mrsBurn = 0; S.mkoRevive = 0;
  S.rmuAmulet = 0; S.kshEvade = 0; S.rsnEcho = 0; S.mlgShield = 0;

  // 50 Lõi Nhỏ & Chiến Thuật
  S.focusTight = 0; S.farBonus = 0; S.closeBonus = 0; S.firstHitBonus = 0; S.splashChance = 0;
  S.critMulAdd = 0; S.execBonus = 0; S.critHealLv = 0; S.critUltAdd = 0; S.critSpdLv = 0; S.bossBonus = 0;
  S.frostLv = 0; S.igniteLv = 0; S.chainDmgMul = 1; S.bleedLv = 0; S.shatterLv = 0; S.poisonLv = 0; S.kbMul = 1;
  S.dmgRed = 0; S.vampLv = 0; S.startHeal = 0; S.iframeAdd = 0; S.thornsLv = 0; S.lastStandLv = 0; S.clearOnHitLv = 0;
  S.dashBuffLv = 0; S.dashHealLv = 0; S.dashBombLv = 0; S.dashUltAdd = 0; S.moveBuffLv = 0;
  S.ultGainMul = 1; S.ultDmgMul = 1; S.ultHealAdd = 0; S.ultCdRed = 0; S.comboDmgLv = 0; S.comboSpdLv = 0; S.comboTimeAdd = 0;
  S.goldBonus = 0; S.dropBonus = 0; S.boostDurAdd = 0; S.greedLv = 0; S.shopDisc = 0;
  S.orbSpdMul = 1; S.orbDmgMul = 1; S.droneDmgMul = 1; S.droneRateMul = 1; S.waveHealAdd = 0;

  if (typeof initExtraCoreStats === 'function') initExtraCoreStats(S);
}

const U_MINOR = [
  /* ===== 1. HỎA LỰC & ĐẠN ĐẠO (8 lõi) ===== */
  { id: 'vel',      g: 'VEL', n: 'Đạn Siêu Thanh',      d: '+20% tốc độ bay của đạn & +8% sát thương.', max: 4, minor: true, campaignOnly: true, endlessOk: true, branch: 'HỎA LỰC',
    f: S => { S.bspd *= 1.20; S.dmg *= 1.08; } },
  { id: 'hvydmg',   g: 'HVY', n: 'Đạn Pháo Hạng Nặng',  d: '+22% sát thương, +15% cỡ đạn, -5% tốc độ bắn.', max: 4, minor: true, campaignOnly: true, branch: 'HỎA LỰC',
    f: S => { S.dmg *= 1.22; S.bsize *= 1.15; S.rate *= 0.95; } },
  { id: 'rapid',    g: 'RPD', n: 'Xả Đạn Tức Thì',      d: '+16% tốc độ bắn & +10% tốc độ bay đạn.', max: 4, minor: true, campaignOnly: true, branch: 'HỎA LỰC',
    f: S => { S.rate *= 1.16; S.bspd *= 1.10; } },
  { id: 'focus',    g: 'FCS', n: 'Chụm Tâm Ngắm',       d: 'Thu hẹp góc tỏa đạn để tập trung hỏa lực & +14% sát thương.', max: 3, minor: true, campaignOnly: true, branch: 'HỎA LỰC',
    f: S => { S.focusTight += 1; S.dmg *= 1.14; } },
  { id: 'farshot',  g: 'SNR', n: 'Bắn Tỉa Tầm Xa',      d: '+22% sát thương lên kẻ địch ở xa (trên 11m).', max: 4, minor: true, campaignOnly: true, branch: 'HỎA LỰC',
    f: S => { S.farBonus += 0.22; } },
  { id: 'close',    g: 'CQC', n: 'Cận Chiến Áp Sát',    d: '+26% sát thương lên kẻ địch áp sát (dưới 7.5m).', max: 4, minor: true, campaignOnly: true, branch: 'HỎA LỰC',
    f: S => { S.closeBonus += 0.26; } },
  { id: 'firsthit', g: 'AMB', n: 'Đòn Phủ Đầu',         d: '+35% sát thương lên mục tiêu còn trên 90% máu.', max: 4, minor: true, campaignOnly: true, branch: 'HỎA LỰC',
    f: S => { S.firstHitBonus += 0.35; } },
  { id: 'splash',   g: 'SPL', n: 'Đạn Nổ Mảnh',         d: '+15% tỉ lệ mỗi phát bắn trúng kích nổ mảnh gây 50% sát thương vùng.', max: 4, minor: true, campaignOnly: true, branch: 'HỎA LỰC',
    f: S => { S.splashChance = Math.min(0.65, S.splashChance + 0.15); } },

  /* ===== 2. CHÍ MẠNG & KẾT LIỄU (6 lõi) ===== */
  { id: 'crd',      g: 'CRD', n: 'Sát Ý Chí Mạng',      d: '+0.35× hệ số sát thương Chí Mạng & +4% tỉ lệ chí mạng.', max: 4, minor: true, campaignOnly: true, endlessOk: true, branch: 'CHÍ MẠNG',
    f: S => { S.critMulAdd += 0.35; S.crit = Math.min(0.95, S.crit + 0.04); } },
  { id: 'exe',      g: 'EXE', n: 'Kết Liễu Tàn Nhẫn',   d: '+22% sát thương lên kẻ địch còn dưới 35% máu.', max: 4, minor: true, campaignOnly: true, endlessOk: true, branch: 'CHÍ MẠNG',
    f: S => { S.execBonus += 0.22; } },
  { id: 'critheal', g: 'CRH', n: 'Hồi Phục Chí Mạng',   d: 'Mỗi 12 đòn Chí Mạng hồi ngay +3 Giáp (+3 mỗi cấp).', max: 4, minor: true, campaignOnly: true, branch: 'CHÍ MẠNG',
    f: S => { S.critHealLv += 1; } },
  { id: 'critult',  g: 'CRU', n: 'Nạp Nộ Chí Mạng',     d: 'Mỗi đòn Chí Mạng nạp thêm +0.35% thanh Chiêu Cuối.', max: 4, minor: true, campaignOnly: true, branch: 'CHÍ MẠNG',
    f: S => { S.critUltAdd += 0.35; } },
  { id: 'critspd',  g: 'CRS', n: 'Xung Nhịp Chí Mạng',  d: 'Gây Chí Mạng tăng +12% tốc độ bay trong 1.8 giây.', max: 3, minor: true, campaignOnly: true, branch: 'CHÍ MẠNG',
    f: S => { S.critSpdLv += 1; } },
  { id: 'bosskill', g: 'BSP', n: 'Khắc Chế Trùm',       d: '+16% sát thương trực tiếp lên Boss & Lõi Hư Không.', max: 5, minor: true, campaignOnly: true, endlessOk: true, branch: 'CHÍ MẠNG',
    f: S => { S.bossBonus += 0.16; } },

  /* ===== 3. NGUYÊN TỐ & HIỆU ỨNG (7 lõi) ===== */
  { id: 'frost',    g: 'FRS', n: 'Sương Hàn Băng Giá',  d: 'Đạn làm chậm kẻ địch 14% trong 2s & +10% DMG lên mục tiêu bị chậm.', max: 4, minor: true, campaignOnly: true, endlessOk: true, branch: 'NGUYÊN TỐ',
    f: S => { S.frostLv += 1; } },
  { id: 'ignit',    g: 'IGN', n: 'Tia Lửa Bất Tận',     d: '+20% tỉ lệ gây Thiêu Đốt nhẹ (35% DMG/s trong 2.5s).', max: 4, minor: true, campaignOnly: true, branch: 'NGUYÊN TỐ',
    f: S => { S.igniteLv += 1; } },
  { id: 'shock',    g: 'SHK', n: 'Tĩnh Điện Quá Tải',   d: '+14% tỉ lệ phóng Sét dây chuyền & +20% sát thương sét.', max: 4, minor: true, campaignOnly: true, branch: 'NGUYÊN TỐ',
    f: S => { S.chain += 0.14; S.chainDmgMul += 0.20; } },
  { id: 'bleed',    g: 'BLD', n: 'Huyết Ấn Ăn Mòn',     d: 'Địch trúng đạn bị suy yếu +6% sát thương nhận vào mỗi đòn (tối đa +30%).', max: 4, minor: true, campaignOnly: true, branch: 'NGUYÊN TỐ',
    f: S => { S.bleedLv += 1; } },
  { id: 'shatter',  g: 'SHT', n: 'Nổ Vỡ Băng Hỏa',      d: 'Hạ kẻ địch đang bị Chậm hoặc Thiêu Đốt kích nổ sóng 110% DMG xung quanh.', max: 4, minor: true, campaignOnly: true, branch: 'NGUYÊN TỐ',
    f: S => { S.shatterLv += 1; } },
  { id: 'poison',   g: 'PSN', n: 'Độc Tố Linh Lan',     d: 'Tỏa trường độc bán kính 5.5m quanh tàu ăn mòn máu quái mỗi giây.', max: 4, minor: true, campaignOnly: true, branch: 'NGUYÊN TỐ',
    f: S => { S.poisonLv += 1; } },
  { id: 'knock',    g: 'KNK', n: 'Xung Lực Đẩy Lùi',    d: '+45% lực đẩy lùi quái thường & +10% sát thương đạn.', max: 3, minor: true, campaignOnly: true, branch: 'NGUYÊN TỐ',
    f: S => { S.kbMul += 0.45; S.dmg *= 1.10; } },

  /* ===== 4. PHÒNG THỦ & SINH TỒN (7 lõi) ===== */
  { id: 'arm',      g: 'ARM', n: 'Giáp Phản Lực',       d: 'Giảm -7% sát thương nhận vào (tối đa -42%) & +10 Giáp tối đa.', max: 5, minor: true, campaignOnly: true, endlessOk: true, branch: 'PHÒNG THỦ',
    f: S => { S.dmgRed = Math.min(0.42, S.dmgRed + 0.07); S.maxHp += 10; S.hp = Math.min(S.maxHp, S.hp + 10); } },
  { id: 'vmp',      g: 'VMP', n: 'Hút Huyết Hồng Ma',   d: 'Mỗi 15 kẻ địch bị hạ (hoặc hạ Boss) hồi ngay +4 Giáp (+4/cấp).', max: 4, minor: true, campaignOnly: true, endlessOk: true, branch: 'PHÒNG THỦ',
    f: S => { S.vampLv += 1; } },
  { id: 'shd',      g: 'SHD', n: 'Lá Chắn Tái Tạo',     d: 'Đầu mỗi màn hồi +15 Giáp & +0.35s miễn sát thương sau khi trúng đòn.', max: 4, minor: true, campaignOnly: true, branch: 'PHÒNG THỦ',
    f: S => { S.startHeal += 15; S.iframeAdd += 0.35; } },
  { id: 'thorns',   g: 'THN', n: 'Gai Phản Đòn',        d: 'Khi bị trúng đòn, phóng sóng phản kích gây 300% DMG lên quái trong 7m.', max: 4, minor: true, campaignOnly: true, branch: 'PHÒNG THỦ',
    f: S => { S.thornsLv += 1; } },
  { id: 'lastst',   g: 'LST', n: 'Ý Chí Sinh Tồn',      d: 'Khi giáp dưới 35%, giảm -20% sát thương nhận & +3 hồi giáp/giây.', max: 3, minor: true, campaignOnly: true, branch: 'PHÒNG THỦ',
    f: S => { S.lastStandLv += 1; } },
  { id: 'overhp',   g: 'OVH', n: 'Cốt Giáp Titan',      d: '+35 Giáp tối đa & hồi ngay 20 Giáp.', max: 5, minor: true, campaignOnly: true, branch: 'PHÒNG THỦ',
    f: S => { S.maxHp += 35; S.hp = Math.min(S.maxHp, S.hp + 20); } },
  { id: 'bulletclr',g: 'BCL', n: 'Hào Quang Hộ Thể',    d: 'Khi bị trúng đòn, lập tức xóa sạch đạn địch trong bán kính 6.5m quanh tàu.', max: 3, minor: true, campaignOnly: true, endlessOk: true, branch: 'PHÒNG THỦ',
    f: S => { S.clearOnHitLv += 1; } },

  /* ===== 5. CƠ ĐỘNG & LƯỚT NÉ (6 lõi) ===== */
  { id: 'dsg',      g: 'DSG', n: 'Lướt Tăng Tốc',       d: 'Sau khi Lướt, nhận +25% tốc bắn & +15% DMG trong 2.2 giây.', max: 4, minor: true, campaignOnly: true, endlessOk: true, branch: 'CƠ ĐỘNG',
    f: S => { S.dashBuffLv += 1; } },
  { id: 'dashcd',   g: 'DCD', n: 'Nhịp Lướt Siêu Tốc',  d: 'Giảm -14% hồi chiêu Lướt & +6% tốc độ di chuyển.', max: 4, minor: true, campaignOnly: true, branch: 'CƠ ĐỘNG',
    f: S => { S.dashCd = Math.max(0.45, S.dashCd * 0.86); S.speed *= 1.06; } },
  { id: 'dashheal', g: 'DHL', n: 'Lướt Tái Tạo',        d: 'Mỗi 3 lần Lướt hồi ngay +5 Giáp (+5 mỗi cấp).', max: 3, minor: true, campaignOnly: true, branch: 'CƠ ĐỘNG',
    f: S => { S.dashHealLv += 1; } },
  { id: 'dashbomb', g: 'DBM', n: 'Mìn Lướt Bùng Nổ',    d: 'Để lại 1 vụ nổ plasma tại vị trí cũ khi Lướt, gây 220% DMG vùng.', max: 4, minor: true, campaignOnly: true, branch: 'CƠ ĐỘNG',
    f: S => { S.dashBombLv += 1; } },
  { id: 'dashult',  g: 'DUL', n: 'Lướt Tụ Nộ',          d: 'Mỗi lần Lướt nạp ngay +3.5% thanh Chiêu Cuối.', max: 4, minor: true, campaignOnly: true, branch: 'CƠ ĐỘNG',
    f: S => { S.dashUltAdd += 3.5; } },
  { id: 'movebuff', g: 'MOV', n: 'Xung Lực Bay',        d: 'Khi đang di chuyển, nhận +12% DMG & +8% tốc độ bắn.', max: 4, minor: true, campaignOnly: true, branch: 'CƠ ĐỘNG',
    f: S => { S.moveBuffLv += 1; } },

  /* ===== 6. CHIÊU CUỐI & COMBO (6 lõi) ===== */
  { id: 'ult',      g: 'ULT', n: 'Tụ Năng Linh Lực',    d: '+22% tốc độ nạp Chiêu Cuối từ mọi nguồn.', max: 5, minor: true, campaignOnly: true, endlessOk: true, branch: 'CHIÊU CUỐI',
    f: S => { S.ultGainMul += 0.22; } },
  { id: 'ultdmg',   g: 'UDM', n: 'Khuếch Đại Tất Sát',  d: '+25% sát thương trong suốt thời gian Chiêu Cuối.', max: 4, minor: true, campaignOnly: true, branch: 'CHIÊU CUỐI',
    f: S => { S.ultDmgMul += 0.25; } },
  { id: 'ultheal',  g: 'UHL', n: 'Hào Quang Hồi Phục',  d: 'Khi kích hoạt Chiêu Cuối, lập tức hồi +22 Giáp.', max: 4, minor: true, campaignOnly: true, endlessOk: true, branch: 'CHIÊU CUỐI',
    f: S => { S.ultHealAdd += 22; } },
  { id: 'ultcd',    g: 'UCD', n: 'Tuần Hoàn Linh Khí',  d: 'Giảm -1.0 giây thời gian nghỉ hồi Chiêu Cuối.', max: 4, minor: true, campaignOnly: true, branch: 'CHIÊU CUỐI',
    f: S => { S.ultCdRed += 1.0; } },
  { id: 'combo',    g: 'CMB', n: 'Liên Hoàn Hỏa Lực',   d: 'Khi đạt Combo từ 20 trở lên: +16% DMG & +10% tốc bắn.', max: 4, minor: true, campaignOnly: true, endlessOk: true, branch: 'COMBO',
    f: S => { S.comboDmgLv += 1; } },
  { id: 'combospd', g: 'CSP', n: 'Vũ Điệu Combo',       d: 'Mỗi 10 Combo cộng +3% tốc chạy (tối đa +18%) & giữ Combo lâu hơn +1.2s.', max: 3, minor: true, campaignOnly: true, branch: 'COMBO',
    f: S => { S.comboSpdLv += 1; S.comboTimeAdd += 1.2; } },

  /* ===== 7. KINH TẾ, VÀNG & VẬT PHẨM (5 lõi) ===== */
  { id: 'gld',      g: 'GLD', n: 'Xúc Tác Vàng Ròng',   d: '+18% lượng Vàng rớt từ quái & thưởng qua màn.', max: 5, minor: true, campaignOnly: true, branch: 'KINH TẾ',
    f: S => { S.goldBonus += 0.18; } },
  { id: 'drp',      g: 'DRP', n: 'May Mắn Bạch Thỏ',    d: '+14% tỉ lệ rớt Item hỗ trợ (Hồi máu, Hút, EMP, X2).', max: 4, minor: true, campaignOnly: true, branch: 'KINH TẾ',
    f: S => { S.dropBonus += 0.14; } },
  { id: 'bst',      g: 'BST', n: 'Quá Tải Liên Hoàn',   d: 'Kéo dài X2 Sát Thương thêm +3.5 giây & +10% DMG cơ bản.', max: 3, minor: true, campaignOnly: true, branch: 'KINH TẾ',
    f: S => { S.boostDurAdd += 3.5; S.dmg *= 1.10; } },
  { id: 'greed',    g: 'GRD', n: 'Sức Mạnh Hoàng Kim',  d: 'Mỗi 100 Vàng đang giữ cộng +2% DMG (tối đa +30%/cấp).', max: 4, minor: true, campaignOnly: true, branch: 'KINH TẾ',
    f: S => { S.greedLv += 1; } },
  { id: 'discount', g: 'DSC', n: 'Thẻ Khách VIP',       d: 'Giảm -15% giá Đổi thẻ & giá dịch vụ tại Trạm Nâng Cấp / Boss.', max: 3, minor: true, campaignOnly: true, branch: 'KINH TẾ',
    f: S => { S.shopDisc = Math.min(0.45, S.shopDisc + 0.15); } },

  /* ===== 8. VỆ TINH, QUỸ ĐẠO & ĐẶC BIỆT (5 lõi) ===== */
  { id: 'orbspd',   g: 'OSP', n: 'Quỹ Đạo Cuồng Phong', d: '+25% tốc độ xoay & +25% sát thương cho Lưỡi Quỹ Đạo.', max: 4, minor: true, campaignOnly: true, branch: 'ĐẶC BIỆT',
    f: S => { S.orbSpdMul += 0.25; S.orbDmgMul += 0.25; } },
  { id: 'drndmg',   g: 'DRD', n: 'Hỏa Lực Vệ Tinh',     d: '+25% sát thương & +18% tốc độ bắn cho toàn bộ Vệ Tinh (Drone).', max: 4, minor: true, campaignOnly: true, branch: 'ĐẶC BIỆT',
    f: S => { S.droneDmgMul += 0.25; S.droneRateMul += 0.18; } },
  { id: 'magpull',  g: 'MGP', n: 'Hút Toàn Cầu',        d: '+45% tầm hút Vàng & +12% lượng Vàng nhận được.', max: 4, minor: true, campaignOnly: true, branch: 'ĐẶC BIỆT',
    f: S => { S.magnet *= 1.45; S.goldBonus += 0.12; } },
  { id: 'waveheal', g: 'WHL', n: 'Dưỡng Sinh Linh Tuyền',d: 'Qua mỗi màn tự hồi thêm +12 Giáp & +8 Giáp tối đa.', max: 4, minor: true, campaignOnly: true, branch: 'ĐẶC BIỆT',
    f: S => { S.waveHealAdd += 12; S.maxHp += 8; S.hp = Math.min(S.maxHp, S.hp + 8); } },
  { id: 'glass',    g: 'GLS', n: 'Pháo Thủy Tinh',      d: '+32% DMG & +12% tốc bắn, nhưng giảm -15 Giáp tối đa (mạo hiểm!).', max: 3, minor: true, campaignOnly: true, branch: 'MẠO HIỂM',
    f: S => { S.dmg *= 1.32; S.rate *= 1.12; S.maxHp = Math.max(35, S.maxHp - 15); S.hp = Math.min(S.maxHp, S.hp); } }
];
