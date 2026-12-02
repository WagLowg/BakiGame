/* ==========================================================================
   ReChoice - js/systems/cores-extra.js
   10 Lõi Xịn Độc Quyền Cửa Hàng lấy cảm hứng từ các game hành động/roguelike
   kinh điển (Hades, Risk of Rain 2, Isaac, Vampire Survivors, Hollow Knight,
   Dead Cells, Terraria, Enter the Gungeon, Slay the Spire, Ultrakill)
   + 12 Lõi Độc Quyền Dành Riêng Cho Từng Dòng Tàu (3 lõi × 4 tàu)!
   ========================================================================== */
'use strict';

function initExtraCoreStats(S) {
  // 10 Lõi Shop Đa Vũ Trụ Game (shopOnly)
  S.zeusLv = 0;
  S.ukuleleLv = 0;
  S.brimLv = 0;
  S.garlicLv = 0;
  S.shadeLv = 0;
  S.frenzyLv = 0;
  S.zenithLv = 0;
  S.blankLv = 0;
  S.shivLv = 0;
  S.coinLv = 0;

  // 12 Lõi Độc Quyền Theo Từng Dòng Tàu (classOnly)
  S.strPierceAmp = 0; S.strUltStorm = 0; S.strOverLv = 0;
  S.colHpDmgLv = 0;   S.colNovaLv = 0;   S.colJuggLv = 0;
  S.phaMirageLv = 0;  S.phaFrostCrit = 0; S.phaBlinkLv = 0;
  S.drnBeamLv = 0;    S.drnAegisLv = 0;
}

/* ---------- 10 LÕI XỊN ĐỘC QUYỀN CỬA HÀNG (THAM KHẢO ĐA GAME) ---------- */
const U_SHOP_MULTIGAME = [
  {
    id: 'zeus', g: 'ZEU', n: 'Thiên Lôi Zeus',
    d: 'Lướt né hoặc bắn Chí Mạng giáng tia Thiên Lôi vào kẻ địch gần nhất, gây 140% × cấp DMG nổ lan 4.2m.',
    max: 4, campaignOnly: true, shopOnly: true, tag: 'HADES · ĐỘC QUYỀN SHOP', accent: '#63d2ff',
    f: S => { S.zeusLv = (S.zeusLv || 0) + 1; }
  },
  {
    id: 'ukulele', g: 'UKL', n: 'Đàn Ukulele Sấm Sét',
    d: '24% mỗi phát bắn tạo Hòa Âm Sấm Sét giật liên hoàn sang 3 + cấp kẻ địch kế cận (80% + 18%/cấp DMG).',
    max: 4, campaignOnly: true, shopOnly: true, tag: 'RISK OF RAIN 2 · SHOP', accent: '#ffb84d',
    f: S => { S.ukuleleLv = (S.ukuleleLv || 0) + 1; }
  },
  {
    id: 'brimstone', g: 'BRM', n: 'Huyết Quang Brimstone',
    d: 'Mỗi 10 - cấp phát bắn tự khai hỏa Chùm Laser Huyết Ma xuyên thẳng toàn tuyến theo hướng ngắm (260% × cấp DMG).',
    max: 3, campaignOnly: true, shopOnly: true, tag: 'ISAAC · ĐỘC QUYỀN SHOP', accent: '#ff2a4b',
    f: S => { S.brimLv = (S.brimLv || 0) + 1; }
  },
  {
    id: 'garlic', g: 'GRL', n: 'Vòng Tỏi Thánh Quang',
    d: 'Bao quanh tàu hào quang 6m liên tục gây sát thương, đẩy lùi quái áp sát & đốt sạch đạn địch lọt sát tàu.',
    max: 4, campaignOnly: true, shopOnly: true, tag: 'VAMPIRE SURVIVORS · SHOP', accent: '#d8ff7a',
    f: S => { S.garlicLv = (S.garlicLv || 0) + 1; }
  },
  {
    id: 'shade', g: 'SHC', n: 'Áo Choàng Hư Ảnh',
    d: 'Khi Lướt né xóa sạch đạn địch quanh đường lướt & thả 2 Hồn Ma Hư Không tự lao vào kẻ địch (180% × cấp DMG).',
    max: 3, campaignOnly: true, shopOnly: true, tag: 'HOLLOW KNIGHT · SHOP', accent: '#b4a7ff',
    f: S => { S.shadeLv = (S.shadeLv || 0) + 1; }
  },
  {
    id: 'beheaded', g: 'DCL', n: 'Huyết Mạch Tàn Sát',
    d: 'Mỗi kẻ địch bị hạ tăng +4% tốc độ bắn & +3% sát thương trong 4s (cộng dồn tối đa 10 × cấp tầng!).',
    max: 4, campaignOnly: true, shopOnly: true, tag: 'DEAD CELLS · SHOP', accent: '#ff6b4a',
    f: S => { S.frenzyLv = (S.frenzyLv || 0) + 1; }
  },
  {
    id: 'zenith', g: 'ZNT', n: 'Thần Kiếm Zenith',
    d: 'Định kỳ phóng Thần Kiếm Đa Sắc chém xuyên tới kẻ địch gần nhất rồi xoay về tàu, gây 2 lượt sát thương cực mạnh.',
    max: 4, campaignOnly: true, shopOnly: true, tag: 'TERRARIA · ĐỘC QUYỀN SHOP', accent: '#42f5ff',
    f: S => { S.zenithLv = (S.zenithLv || 0) + 1; }
  },
  {
    id: 'gungeon', g: 'GNJ', n: 'Đạn Blank Hộ Mệnh',
    d: 'Đầu mỗi màn nạp sẵn 1 + cấp Đạn Blank: tự động kích nổ chặn sát thương & xóa sạch TOÀN BỘ đạn địch khi sắp trúng đòn!',
    max: 3, campaignOnly: true, shopOnly: true, tag: 'GUNGEON · ĐỘC QUYỀN SHOP', accent: '#ffe052',
    f: S => { S.blankLv = (S.blankLv || 0) + 1; }
  },
  {
    id: 'spire', g: 'SPR', n: 'Thánh Tích Bão Kiếm',
    d: 'Mỗi 5 phát bắn tự phóng kèm quạt 2 + cấp Phi Đao Năng Lượng siêu tốc (+30% tỉ lệ chí mạng).',
    max: 3, campaignOnly: true, shopOnly: true, tag: 'SLAY THE SPIRE · SHOP', accent: '#c084fc',
    f: S => { S.shivLv = (S.shivLv || 0) + 1; }
  },
  {
    id: 'ultrakill', g: 'UKR', n: 'Đồng Xu Phản Xạ',
    d: 'Đòn Chí Mạng bật tia Đạn Vàng Ricochet khóa thẳng vào kẻ địch kế tiếp hoặc Boss (135% + 25%/cấp DMG, không thể trượt).',
    max: 4, campaignOnly: true, shopOnly: true, tag: 'ULTRAKILL · SHOP', accent: '#ffd700',
    f: S => { S.coinLv = (S.coinLv || 0) + 1; }
  }
];

/* ---------- 12 LÕI ĐỘC QUYỀN THEO TỪNG DÒNG TÀU (3 LÕI × 4 TÀU) ---------- */
const U_CLASS_EXCLUSIVE = [
  /* ===== ⚡ TÀU ĐỘT KÍCH (STRIKER) ===== */
  {
    id: 'cls_str_arc', g: 'S-ARC', n: 'Lõi Siêu Dẫn Đột Kích',
    d: '+1 xuyên địch mỗi cấp; mỗi mục tiêu bị xuyên qua khuếch đại thêm +18% sát thương cho cú xuyên kế tiếp.',
    max: 3, classOnly: 'striker', endlessOk: true, tag: 'ĐỘC QUYỀN · ĐỘT KÍCH', accent: '#38e8ff',
    f: S => { S.pierce += 1; S.strPierceAmp = (S.strPierceAmp || 0) + 0.18; }
  },
  {
    id: 'cls_str_storm', g: 'S-STM', n: 'Cánh Lôi Quang Quá Tải',
    d: 'Chiêu Cuối Bão Tố Lôi Đình bắn thêm +2 cột Lôi Quang chéo cánh mỗi cấp & +30% sát thương Sét Dây Chuyền.',
    max: 3, classOnly: 'striker', endlessOk: true, tag: 'ĐỘC QUYỀN · ĐỘT KÍCH', accent: '#38e8ff',
    f: S => { S.strUltStorm = (S.strUltStorm || 0) + 1; S.chainDmgMul = (S.chainDmgMul || 1) + 0.30; }
  },
  {
    id: 'cls_str_over', g: 'S-OVR', n: 'Xung Nhịp Siêu Âm',
    d: 'Giữ cò bắn liên tục tích điện siêu âm, tăng tối đa +28% tốc độ bắn & +10% tỉ lệ phóng sét mỗi cấp.',
    max: 3, classOnly: 'striker', endlessOk: true, tag: 'ĐỘC QUYỀN · ĐỘT KÍCH', accent: '#38e8ff',
    f: S => { S.strOverLv = (S.strOverLv || 0) + 1; }
  },

  /* ===== 🛡️ TÀU THIẾT GIÁP (COLOSSUS) ===== */
  {
    id: 'cls_col_fort', g: 'C-FRT', n: 'Pháo Đài Bất Hoại',
    d: '+55 Giáp tối đa, giảm -10% sát thương nhận & mỗi 100 Giáp tối đa cộng thêm +12% sát thương pháo.',
    max: 3, classOnly: 'colossus', endlessOk: true, tag: 'ĐỘC QUYỀN · THIẾT GIÁP', accent: '#ff8a3d',
    f: S => {
      S.maxHp += 55; S.hp = Math.min(S.maxHp, S.hp + 55);
      S.dmgRed = Math.min(0.55, (S.dmgRed || 0) + 0.10);
      S.colHpDmgLv = (S.colHpDmgLv || 0) + 1;
    }
  },
  {
    id: 'cls_col_nova', g: 'C-NVA', n: 'Lò Phản Ứng Supernova',
    d: '+1 cấp Nổ Dây Chuyền & mỗi 6 phát bắn tự kích nổ sóng xung kích Nhiệt Hạch đẩy lùi quái quanh tàu.',
    max: 3, classOnly: 'colossus', endlessOk: true, tag: 'ĐỘC QUYỀN · THIẾT GIÁP', accent: '#ff8a3d',
    f: S => { S.boom += 1; S.colNovaLv = (S.colNovaLv || 0) + 1; }
  },
  {
    id: 'cls_col_jugg', g: 'C-JUG', n: 'Húc Giáp Titan',
    d: 'Lướt né bọc Khiên Titan xóa đạn địch xung quanh (hồi +4 giáp/viên) & húc nổ gây 380% × cấp DMG vùng.',
    max: 3, classOnly: 'colossus', endlessOk: true, tag: 'ĐỘC QUYỀN · THIẾT GIÁP', accent: '#ff8a3d',
    f: S => { S.colJuggLv = (S.colJuggLv || 0) + 1; }
  },

  /* ===== 👻 TÀU BÓNG MA (PHANTOM) ===== */
  {
    id: 'cls_pha_mirage', g: 'P-MRG', n: 'Phân Thân Ảnh Chớp',
    d: 'Sau mỗi lần Lướt né, phát bắn kế tiếp chắc chắn 100% Chí Mạng và phóng thêm quạt 2 × cấp phi tiêu pha lê băng.',
    max: 3, classOnly: 'phantom', endlessOk: true, tag: 'ĐỘC QUYỀN · BÓNG MA', accent: '#c084fc',
    f: S => { S.phaMirageLv = (S.phaMirageLv || 0) + 1; }
  },
  {
    id: 'cls_pha_frost', g: 'P-ICE', n: 'Lưỡi Kiếm Tuyệt Đối 0°K',
    d: '+12% tỉ lệ chí mạng, +0.5× hệ số chí mạng & đòn Chí Mạng lên quái đang bị Chậm gây thêm +35% sát thương.',
    max: 3, classOnly: 'phantom', endlessOk: true, tag: 'ĐỘC QUYỀN · BÓNG MA', accent: '#c084fc',
    f: S => {
      S.crit = Math.min(0.95, S.crit + 0.12);
      S.critMulAdd = (S.critMulAdd || 0) + 0.50;
      S.phaFrostCrit = (S.phaFrostCrit || 0) + 0.35;
    }
  },
  {
    id: 'cls_pha_blink', g: 'P-BLK', n: 'Bước Nhảy Hư Không',
    d: 'Giảm -18% hồi Lướt; mỗi lần hạ gục kẻ địch bằng đòn Chí Mạng hồi ngay 35% hồi Lướt & +2% Chiêu Cuối.',
    max: 3, classOnly: 'phantom', endlessOk: true, tag: 'ĐỘC QUYỀN · BÓNG MA', accent: '#c084fc',
    f: S => { S.dashCd = Math.max(0.32, S.dashCd * 0.82); S.phaBlinkLv = (S.phaBlinkLv || 0) + 1; }
  },

  /* ===== 🤖 TÀU CHỈ HUY DRONE (DRONEMASTER) ===== */
  {
    id: 'cls_drn_swarm', g: 'D-SWM', n: 'Hạm Đội Bầy Đàn',
    d: 'Triệu hồi ngay +1 Vệ Tinh Hộ Vệ bổ sung, tăng +28% sát thương & +22% tốc độ bắn cho toàn bộ Vệ Tinh.',
    max: 3, classOnly: 'dronemaster', endlessOk: true, tag: 'ĐỘC QUYỀN · CHỈ HUY DRONE', accent: '#2fe0d0',
    f: S => {
      S.drones = (S.drones || 0) + 1;
      S.droneDmgMul = (S.droneDmgMul || 1) + 0.28;
      S.droneRateMul = (S.droneRateMul || 1) + 0.22;
    }
  },
  {
    id: 'cls_drn_beam', g: 'D-LZR', n: 'Đồng Bộ Laser Vệ Tinh',
    d: 'Đạn Vệ Tinh nhận +1 xuyên địch & mỗi phát thứ 4 tự bắn Tia Laser Lượng Tử xuyên toàn bộ mục tiêu phía trước.',
    max: 3, classOnly: 'dronemaster', endlessOk: true, tag: 'ĐỘC QUYỀN · CHỈ HUY DRONE', accent: '#2fe0d0',
    f: S => { S.drnBeamLv = (S.drnBeamLv || 0) + 1; }
  },
  {
    id: 'cls_drn_aegis', g: 'D-AGS', n: 'Ma Trận Phòng Thủ Vệ Tinh',
    d: 'Mỗi Vệ Tinh đang bay giảm -8% sát thương nhận (tối đa -40%) & tự động bắn chặn đạn địch bay sát tàu.',
    max: 3, classOnly: 'dronemaster', endlessOk: true, tag: 'ĐỘC QUYỀN · CHỈ HUY DRONE', accent: '#2fe0d0',
    f: S => { S.drnAegisLv = (S.drnAegisLv || 0) + 1; }
  }
];
