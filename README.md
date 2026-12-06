# 🚀 ReChoice: 3D Bullet-Hell Roguelite Shooter

<div align="center">

### 5 Đấu Trường 3D • Chiến Dịch 100 Màn & Vô Tận • 95 Lõi Nâng Cấp • Co-op 2–4 Người • PC / Xbox / Mobile

Tựa game bắn tàu không gian 3D Bullet-Hell Roguelite chạy trực tiếp trên trình duyệt với đồ họa **Three.js (WebGL)**, 50 biến thể quái điêu khắc hữu cơ theo địa hình, 10 Đại Boss đa cơ chế, hệ thống **Trạm Nghỉ Hậu Boss & Gacha Định Mệnh** và đồng bộ Co-op WebSocket thời gian thực.

🔗 **Chơi trực tuyến:** https://bakhigame.onrender.com/

![Three.js](https://img.shields.io/badge/Graphics-Three.js%20(WebGL)-black?logo=three.js)
![NodeJS](https://img.shields.io/badge/Backend-Node.js-green?logo=node.js)
![WebSocket](https://img.shields.io/badge/Networking-WebSocket%20Relay-blue)
![Web Audio](https://img.shields.io/badge/Audio-Web%20Audio%20API-orange)
![Controls](https://img.shields.io/badge/Input-PC%20%7C%20Xbox%20Gamepad%20%7C%20Mobile%20PWA-purple)

</div>

---

## 🌌 Tổng Quan Dự Án

**ReChoice** kết hợp nhịp độ bắn súng né đạn (Bullet Hell / Shoot 'em up) với chiều sâu build nhân vật Roguelite. Người chơi có thể chinh phục **Chiến Dịch 100 Màn** với hệ thống tiền vàng, cửa hàng lõi độc quyền và Gacha Định Mệnh, thử sức ở **Chế Độ Vô Tận (Endless)** cổ điển, hoặc lập đội **Co-op 2–4 người** để tranh tài trên bảng vàng **"Vua Trò Chơi"**.

---

## 💡 Điểm Nhấn Nổi Bật

- **5 Đấu Trường 3D Chế Tác Riêng:** *Đền Hakurei*, *Hồng Ma Quán* (sân đá cẩm thạch & thảm hoàng gia chữ thập), *Hồ Sương Tuyết*, *Rừng Trúc*, và *Kết Giới Hư Không* — tự động chuyển bối cảnh sau mỗi chặng Boss cùng **5 hình thái Thần Chủ Tối Thượng** riêng biệt ở Màn 100.
- **95 Lõi Nâng Cấp Riêng Biệt:** tách bạch hoàn toàn kho lõi thường qua màn, lõi độc quyền theo từng dòng tàu và 19 lõi xịn độc quyền chỉ bán tại Cửa Hàng Trạm Nghỉ Boss.
- **50 Biến Thể Quái Thường Điêu Khắc Hữu Cơ (10 Loại × 5 Địa Hình):** mỗi quái đều có ngoại hình 3D vẽ tay phù hợp với từng bản đồ cùng kỹ năng chiến thuật riêng.
- **Hỗ Trợ Đa Nền Tảng Hoàn Chỉnh:**
  - **PC:** Phím & Chuột mượt mà, giữ **`Tab`** xem bảng nâng cấp & chỉ số tức thời.
  - **Tay Cầm Xbox:** ngắm bắn 360°, hỗ trợ rung phản hồi (Rumble), điều hướng toàn bộ Menu/Shop, giữ **`D-Pad ↑`** xem nâng cấp.
  - **Di Động (Mobile PWA Fullscreen):** giao diện tối ưu riêng cho màn cảm ứng (cần ảo twin-stick mượt không giật layout, nút `AUTO`, `LƯỚT`, `ULTI`, xem nâng cấp gọn góc trái) và tối ưu render giữ **60 FPS** ngay cả ở chất lượng Cao.
- **Động Cơ Âm Thanh Web Audio + Playlist Jukebox:** tự tổng hợp nhạc nền/SFX khi chơi offline và hỗ trợ quản lý/phát danh sách bài nhạc MP3 tùy chọn.

---

## 🎮 Chế Độ Chơi

### 1. ⚔️ Chiến Dịch (100 Màn)
- **Hệ thống 4 Cấp Độ Khó mở khóa theo tiến trình:**
  - Ban đầu mở sẵn **`Dễ`** và **`Vừa`**.
  - Phá đảo Màn 100 mở khóa **`Khó`** → Phá đảo Khó Màn 100 mở khóa **`Siêu Khó`**.
- **Kinh tế Tiền Vàng (không dùng XP):**
  - Quái vật rơi **Tiền Vàng** thay vì tinh thể kinh nghiệm; qua mỗi màn sẽ mở **Trạm Nâng Cấp Tàu** cho chọn **1 thẻ miễn phí**.
  - Hỗ trợ **🎲 Đổi nâng cấp (Reroll)** bằng vàng (Màn 1 bắt đầu `50 → 100 → 150` vàng, tăng dần bước giá theo màn; được giảm giá bởi lõi `DSC` và buff Gacha `Ưu Đãi Thương Nhân`).
  - Giá mọi dịch vụ & vật phẩm tăng lũy tiến theo màn để giữ cân bằng kinh tế suốt 100 màn.
- **🛡️ Trạm Nghỉ Hậu Boss (Màn 5, 10, 15…):**
  - Tự động hồi nhẹ `25%` giáp miễn phí khi hạ Boss.
  - **💎 Cửa Hàng Lõi Xịn Độc Quyền (3 ô lựa chọn):** chỉ mở bán các Lõi Xịn (`shopOnly`) bằng Vàng, **tách biệt 100% với kho lõi thường**.
  - **🛠️ Dịch Vụ Trạm Nghỉ:** Hồi đầy giáp + chọn mua tối đa **1 Buff chỉ số vĩnh viễn** (`+12% DMG`, `+8% Tốc`, hoặc `+30 Giáp`) mỗi lần nghỉ.
  - **🎰 Máy Gacha Định Mệnh:**
    - Có **1 lượt miễn phí** mỗi Boss, và có thể quay thêm nếu nhặt được **🎟️ Vé Gacha** (rớt cực hiếm: `0.03%` quái thường · `0.18%` tank · `2.5%` Boss).
    - Quay ra **Phước Lành (Buff — 45%)** hoặc **Lời Nguyền (Debuff — 55%)** và **áp dụng ngay lập tức (không thể từ chối)**, tích hợp bảo hiểm **Pity** (tối đa 2 lần liên tiếp cùng loại).
    - Dính **Debuff** càng nặng thưởng càng cao: **`+15% → +30% Vàng` & `+10 → +25 Giáp tối đa`** (riêng *Giáp Thép Hư Không* tăng `+20%` máu quái cộng dồn không giới hạn). Khi hệ số Vàng chạm trần `3.5×`, phần Vàng thừa tự quy đổi thành **`+20 Giáp tối đa & +5% DMG`**.
- **🏆 Phá Đảo Màn 100:** mở khóa độ khó cao hơn và cho phép chọn **♾️ Tiếp Tục Vô Tận (Màn 101+)** giữ nguyên toàn bộ lõi/vàng/buff hoặc **Kết Thúc & Ghi Danh**.

### 2. ♾️ Vô Tận (Endless)
- Chế độ sinh tồn cổ điển: thu thập tinh thể **XP** để lên cấp và chọn thẻ nâng cấp ngay trong trận (không giới hạn số màn).
- Độ khó cố định cân bằng nằm **giữa Vừa và Khó**, áp dụng chung cơ chế tăng máu lũy tiến sau Đợt 10 (`+3%/đợt` quái thường, `+1.5%/đợt` Boss).
- Bao gồm 14 Lõi Cơ Bản, 12 Lõi Độc Quyền của tàu đang lái và các lõi tuyển chọn phù hợp (loại bỏ lõi thuần tiền/shop).

### 3. 🌐 Chơi Trực Tuyến Đồng Đội (Co-op 2–4 Người)
- **Tạo/Vào phòng:** chủ phòng tạo mã 4 ký tự để bạn bè tham gia cùng phe.
- **Cứu đồng đội tại chỗ (In-Combat Revive):** tàu cạn giáp rơi vào trạng thái *Gục Ngã*; đồng đội đứng trong vòng bảo hộ **2.5 giây** để hồi sinh ngay với `40%` giáp.
- **Hồi sinh qua đợt:** thành viên bị phá hủy hoàn toàn sẽ tự tái xuất ở đầu đợt sau với `50%` giáp.

---

## 🛸 4 Lớp Phi Thuyền, Lõi Độc Quyền & Chiêu Cuối

Mỗi dòng tàu có bộ chỉ số riêng, **Chiêu Cuối (Ultimate)** scale sát thương trực tiếp theo `S.dmg × ultDmgMul` (xóa sạch đạn địch khi kích hoạt, giữ nguyên nhịp tốc độ mượt 6 giây — không slow-motion đồng hồ), và **3 Lõi Độc Quyền (`⭐ ĐỘC QUYỀN`)** chỉ xuất hiện khi bạn lái tàu đó:

| Lớp Tàu | Vai Trò & Chỉ Số Gốc | Chiêu Cuối (`Q`/`E` · `RB`/`Y` · `ULTI`) | 3 Lõi Độc Quyền Riêng |
| :--- | :--- | :--- | :--- |
| **⚡ Đột Kích (`STRIKER`)** | `100 HP · Tốc 9.0 · DMG 10 · ROF 5.8 · Xuyên +1` | **Bão Tố Lôi Đình:** Song Lôi Quang + bão lông vũ điện từ + tăng tốc bắn & tốc bay trong 6s. | `S-ARC` Siêu Dẫn Xuyên Giáp · `S-STM` Cánh Lôi Quang Quá Tải · `S-OVR` Xung Nhịp Siêu Âm |
| **🛡️ Thiết Giáp (`COLOSSUS`)** | `150 HP · Tốc 7.2 · DMG 14 · ROF 4.2 · Nổ +1` | **Tận Thế Nhiệt Hạch:** Liên tục kích nổ Sóng Supernova toàn bản đồ & bão đại bác nổ 360°. | `C-FRT` Pháo Đài Bất Hoại · `C-NVA` Lò Phản Ứng Supernova · `C-JUG` Húc Giáp Titan |
| **👻 Bóng Ma (`PHANTOM`)** | `75 HP · Tốc 11.5 · Lướt 0.9s · Crit 25%` | **Băng Phong Tuyệt Kỹ:** Song Hàn Băng Laser + bão pha lê + làm chậm trực tiếp toàn bộ quái & **100% Chí Mạng** trong 6s. | `P-MRG` Phân Thân Ảnh Chớp · `P-ICE` Lưỡi Kiếm 0°K · `P-BLK` Bước Nhảy Hư Không |
| **🤖 Chỉ Huy Drone (`DRONEMASTER`)** | `90 HP · Tốc 8.8 · DMG 10 · 2 Vệ Tinh tự hành` | **Ma Trận Hủy Diệt:** 6 cột Laser Vệ Tinh mở màn & 4 cột Laser xoay 360° quét sạch sân đấu. | `D-SWM` Hạm Đội Bầy Đàn · `D-LZR` Đồng Bộ Laser Vệ Tinh · `D-AGS` Ma Trận Phòng Thủ Vệ Tinh |

---

## 🧩 Hệ Thống 95 Lõi Nâng Cấp Roguelite

| Nhóm Lõi | Số Lượng | Nguồn Xuất Hiện | Nội Dung Tiêu Biểu |
| :--- | :---: | :--- | :--- |
| **Lõi Cơ Bản** | **14** | Qua màn (Chiến Dịch) & Lên cấp (Vô Tận) | `DMG`, `ROF`, `×N` Chùm Đạn, `PRC` Xuyên Giáp, `ORB` Lưỡi Quỹ Đạo, `ARC` Sét Dây Chuyền, `EXP` Nổ Dây Chuyền, `CRT`, `DSH`… |
| **Lõi Nhỏ Chiến Thuật** | **50** | Qua màn (Chiến Dịch) + 12 lõi tuyển chọn ở Vô Tận | Chia 8 nhánh build: Hỏa Lực, Chí Mạng, Nguyên Tố (Băng/Lửa/Độc/Huyết Ấn), Phòng Thủ, Cơ Động, Chiêu Cuối/Combo, Kinh Tế, Đặc Biệt. |
| **Lõi Độc Quyền Theo Tàu** | **12** | Qua màn (Chiến Dịch) & Lên cấp (Vô Tận) | 3 lõi signature cho mỗi dòng tàu (`S-ARC/STM/OVR`, `C-FRT/NVA/JUG`, `P-MRG/ICE/BLK`, `D-SWM/LZR/AGS`). |
| **Lõi Xịn Độc Quyền Shop** | **19** | **Chỉ bán bằng Vàng tại Cửa Hàng Trạm Nghỉ Boss** | **9 Lõi Touhou** (`YMU`, `FLN`, `MRS`, `MKO`, `RMU`, `KSH`, `RSN`, `MLG`, `KKI`) + **10 Lõi Đa Game** lấy cảm hứng từ *Hades (`ZEU`), Risk of Rain 2 (`UKL`), Binding of Isaac (`BRM`), Vampire Survivors (`GRL`), Hollow Knight (`SHC`), Dead Cells (`DCL`), Terraria (`ZNT`), Enter the Gungeon (`GNJ`), Slay the Spire (`SPR`), Ultrakill (`UKR`)*. |

---

## 👹 Hệ Sinh Thái Quái Thường (10 Loại × 5 Địa Hình)

Toàn bộ 10 loại quái thường đều được điêu khắc hữu cơ và vẽ tay biến thể riêng cho từng bản đồ (**50 mẫu 3D**), xuất hiện tuần tự ngay trong **7 màn đầu tiên**:

| Xuất Hiện | Loại Quái | Vai Trò & Kỹ Năng Đặc Trưng |
| :---: | :--- | :--- |
| **Màn 1** | **Truy Đuổi (`chaser`)** | Áp sát nhanh theo bầy đàn (*Yêu Quạ Tengu / Dơi Huyết Nguyệt / Tiên Băng / Thỏ Ngọc / Mắt Hư Không*). |
| **Màn 2** | **Pháo Thủ (`shooter`)** | Giữ cự ly trung bình, di chuyển ngang & bắn đạn đặc trưng của từng bản đồ. |
| **Màn 2** | **Kỵ Sĩ Xung Kích (`lancer`)** | Áp sát `12.5m` → dừng **tụ lực `0.65s`** kèm vòng cảnh báo → **lao vọt siêu tốc (`19.5 m/s`)**. |
| **Màn 3** | **Phân Tách (`splitter`)** | Chết vỡ thành 3 quái nhỏ (`mini`) cực nhanh. |
| **Màn 3** | **Xạ Thủ Quang Tuyến (`sniper`)** | Đứng tầm xa, chiếu **tia laser cảnh báo `0.85s`** rồi bắn tia Quang Tuyến xuyên đấu trường. |
| **Màn 4** | **Thiết Giáp (`tank`)** | Vệ thần giáp dày, máu lớn, tỉ lệ rơi vật phẩm cao hơn quái thường. |
| **Màn 4** | **Cảm Tử Hư Không (`bomber`)** | Lao nhanh về phía tàu; áp sát `< 3.2m` hoặc khi bị hạ sẽ **nổ tung vòng 6 viên đạn lửa 360°**. |
| **Màn 6** | **Vệ Binh Khiên (`shielder`)** | Sở hữu **Vòm Khiên Cong phía trước giảm `-75%` sát thương trực diện** & bắn chùm 3 viên đạn quạt. |
| **Màn 7** | **Tu Sĩ Hồi Phục (`healer`)** | Đứng tuyến sau, mỗi `3.2s` phát **Sóng Hồi Máu xanh ngọc `9m` (+22% HP)** cho quái thường xung quanh. |

---

## 👾 Thử Thách 10 Đại Boss (Đợt 10 – 100)

| Đợt | Đại Boss | Cơ Chế Tác Chiến & Khắc Chế |
| :---: | :--- | :--- |
| **10** | **Nữ Hoàng Tổ Ong** | Miễn nhiễm khi đóng vỏ; chỉ nhận sát thương khi mở vỏ đẻ trứng. Ưu tiên phá trứng trước khi nở. |
| **20** | **Cự Thạch Phân Rã** | Phóng sóng chấn động liên tục (dùng lướt né vượt qua); vỡ thành các khối nhỏ hơn khi hạ. |
| **30** | **Hố Đen** | Hút tàu và bẻ cong đạn; chỉ lộ lõi nhận sát thương khi "thở ra" (vành đai chuyển đỏ rực). |
| **40** | **Gương Song Sinh** | Mặt gương phản xạ đạn; bắn vào mặt tối và hạ cả hai trong giới hạn hồi sinh (`3s–7s` tùy độ khó). |
| **50** | **Nhạc Trưởng Hư Không** | Tạo khiên nốt nhạc bảo vệ; phá sạch nốt nhạc bay và né các vạch laser cảnh báo. |
| **60** | **Bóng Ma Săn Mồi** | Tàng hình và triệu hồi phân thân; canh lướt né khi vòng khóa mục tiêu đỏ xuất hiện. |
| **70** | **Kẻ Đánh Cắp** | Hút trộm nâng cấp/tài nguyên của tàu; dồn sát thương hạ nhanh để thu hồi toàn bộ. |
| **80** | **Đồng Hồ Thời Gian** | Quét laser kim đồng hồ, tạo vùng làm chậm và tua ngược máu nếu ngừng dồn sát thương. |
| **90** | **Rồng Plasma** | Thân dài nhiều phân đốt; phá dần đốt thân để mở giáp phần đầu rồng. |
| **100** | **Thần Chủ Tối Thượng (5 Hình Thái Theo Map)** | Trận chiến 3 giai đoạn cực hạn, đấu trường thu hẹp dần ở giai đoạn cuối với đạn đặc trưng từng bản đồ. |

> **Chế độ Luyện Tập Boss:** Thêm `?dot=<số màn>` vào URL (ví dụ `?dot=50`) để vào thẳng màn mong muốn với bộ nâng cấp thử nghiệm (không ghi điểm lên Bảng Xếp Hạng).

---

## 🎁 Vật Phẩm Chiến Trường (Pickups)

> **Quy tắc rơi đồ:** **Chỉ kẻ địch bị hạ trực tiếp bởi tàu** (đạn, vệ tinh, lưỡi quỹ đạo, lướt né, chiêu cuối, lõi tấn công) mới có tỉ lệ rớt vật phẩm buff & vé Gacha (tối đa 3 buff từ quái thường/màn). Diệt quái bằng **Bom EMP** chỉ rơi Tiền Vàng hoặc XP.

- 🟢 **Nano Heal:** Hồi ngay `40` Giáp.
- 🔵 **Super Magnet:** Hút toàn bộ Tiền Vàng (Chiến Dịch) hoặc Tinh thể XP (Vô Tận) trên sân về tàu.
- 🔴 **EMP Nuke:** Xóa sạch đạn địch và gây sát thương diện rộng toàn sân (`350` quái thường / `180` Boss).
- 🟡 **Overcharge Boost:** Nhân đôi **`×2` sát thương** trong `10` giây (kéo dài thêm nhờ lõi `BST`).
- 🟣 **🎟️ Vé Gacha Định Mệnh *(chỉ Chiến Dịch)*:** Cực hiếm — dùng để quay thêm lượt tại Máy Gacha Hậu Boss.

---

## 🕹️ Điều Khiển & Cài Đặt

| Thao Tác | PC (Phím & Chuột) | Tay Cầm Xbox | Di Động (Cảm Ứng) |
| :--- | :--- | :--- | :--- |
| **Di chuyển** | `W A S D` / Phím mũi tên | Cần trái (`LS`) | Kéo nửa trái màn hình |
| **Ngắm & Bắn** | Chuột + Giữ chuột trái | Cần phải (`RS`) + `RT` | Kéo nửa phải màn hình |
| **Tự bắn (Auto-Fire)** | `F` | `X` | Nút `AUTO` |
| **Lướt né (i-frame)** | `Space` / Chuột phải | `LB` / `LT` / `A` / `B` | Nút `LƯỚT` |
| **Chiêu cuối (Ulti)** | `Q` / `E` | `RB` / `Y` | Nút `ULTI` |
| **Xem nâng cấp & chỉ số** | Giữ `Tab` | Giữ `D-Pad ↑` | Nút `⚡ X NÂNG CẤP` góc trái |
| **Tạm dừng / Đổi nhạc** | `Esc` / `P` · nút HUD | `Menu` · `View` / `R3` | Nút `||` / `♪` góc phải |

- **4 Mức Chất Lượng Đồ Họa:** *Khoai Tây (Siêu nhẹ) / Thấp / Vừa / Cao* + tự động cân bằng trên di động để giữ 60 FPS.
- **Tùy chỉnh trực quan:** Âm lượng BGM/SFX độc lập, rung màn hình, số sát thương nảy, chọn màu phi thuyền và chọn Đấu Trường ưa thích ngay tại Menu.

---

## 💻 Cài Đặt & Chạy Cục Bộ

- **Chơi Offline (Không cần cài đặt):** mở trực tiếp tệp `game/index.html` trên trình duyệt.
- **Chạy đầy đủ Online Co-op & Bảng Xếp Hạng cục bộ:**
  ```bash
  npm install
  npm start
  ```
  Sau đó mở trình duyệt tại `http://localhost:3000`.

---

## 📁 Cấu Trúc Thư Mục Chính

```text
├── server/
│   └── server.js              # Máy chủ HTTP, WebSocket Co-op & API Bảng Xếp Hạng
└── game/
    ├── index.html             # Giao diện chính, Menu, Trạm Nâng Cấp, Gacha & HUD
    ├── main.js                # Vòng lặp game, vật lý đạn, AI quái & hiệu ứng lõi
    ├── styles/style.css       # Giao diện PC, Mobile PWA & Overlay nâng cấp
    ├── core/                  # config.js, renderer.js, arena.js, arena-art.js, audio.js
    ├── engine/                # GameEngine.js, ObjectPool.js, CameraController.js
    ├── entities/              # Ship.js, Drone.js, Enemy.js, Pickup.js, enemies.js, entity-art.js, bosses.js, fx.js
    ├── systems/               # campaign.js, upgrades.js, cores-minor.js, cores-extra.js, combat.js, wave.js
    ├── network/               # net.js, sync.js
    └── ui/                    # menu.js, hud.js, controls.js, gamepad.js, InputManager.js
```
