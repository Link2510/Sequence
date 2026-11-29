# Tóm Tắt Cuộc Trò Chuyện & Mã Nguồn Riêng (BoardGameAce)

Tài liệu này lưu lại toàn bộ yêu cầu, quyết định thiết kế và danh sách các file mã nguồn + hình ảnh được tạo riêng trong cuộc trò chuyện thiết kế lại **Trang chủ BoardGameAce** (`https://boardgameace.web.app/`), tách biệt khỏi mã nguồn trò chơi *The Fellowship of the Ring: Trick-Taking Game* có sẵn từ trước.

---

## 1. Diễn Tiến Cuộc Trò Chuyện

1. **Yêu cầu 1 — Thiết kế lại trang chủ tổng hợp board game (`boardgameace.web.app`)**
   - Phân tích các trò chơi hiện có trên `https://boardgameace.web.app/`: *Sequence*, *Rummikub*, *The Fellowship of the Ring: Trick-Taking Game*, *Duel for Middle-Earth*, *Tour Việt Nam*.
   - Tạo bộ hình ảnh minh họa 4:3 cho từng board game và ảnh banner 16:9 cho sảnh chính để người chơi nhìn vào dễ hình dung cách chơi và nhận diện ngay từng game.
   - Bổ sung thanh tìm kiếm, bộ lọc theo số người/thể loại, và cửa sổ **Luật nhanh** 4 bước cho từng game.

2. **Yêu cầu 2 — Tinh gọn giao diện Trang Chủ**
   - Thay ảnh sảnh chính thành ảnh bàn gỗ bày sẵn bàn cờ, quân cờ, quân số và xúc xắc (bỏ phần tay cầm bài).
   - Thu gọn thanh điều hướng chỉ giữ lại **Trang Chủ** và **Kho Game** (cùng nút **Phòng Bạn Bè**), bỏ hoàn toàn phần **Gợi Ý Nhóm**.

3. **Yêu cầu 3 — Bỏ mục chơi thử cuối trang & bỏ Duel for Middle-Earth**
   - Gỡ bỏ khung *"Chơi Thử Ngay: The Fellowship of the Ring (18 Chương)"* ở cuối trang.
   - Gỡ bỏ trò chơi *Duel for Middle-Earth* khỏi danh sách.

4. **Yêu cầu 4 — Thêm game Mèo Nổ**
   - Tạo hình ảnh minh họa bộ bài **Mèo Nổ** (Exploding Kitten, Gỡ Bom, Quả Bom, Xem Tương Lai).
   - Thêm thẻ game **Mèo Nổ** vào danh sách chính với đầy đủ mô tả, điều kiện thắng và luật nhanh 4 bước.
   - Xây dựng thêm chế độ chơi thử **Mèo Nổ — Đấu Với AI** (`ExplodingKittensGame.tsx`) chạy trực tiếp ngay trong ứng dụng.

5. **Yêu cầu 5 — Tách cuộc trò chuyện và code của nó ra thành file riêng**
   - Lưu lại toàn bộ nội dung cuộc trò chuyện này tại `/CONVERSATION.md`.
   - Gom toàn bộ mã nguồn thuộc trang chủ **BoardGameAce** và **Mèo Nổ** vào thư mục độc lập `/src/boardgameace/`, tách biệt rõ ràng với mã nguồn game *Fellowship* gốc (`/src/game/`, `/src/components/`).

---

## 2. Cấu Trúc File Mã Nguồn Riêng Của Cuộc Trò Chuyện Này

### Thư mục `/src/boardgameace/` (Code được tạo trong cuộc trò chuyện)
- `/src/boardgameace/BoardGameAceApp.tsx` — Entry point độc lập cho riêng Trang Chủ BoardGameAce + Mèo Nổ (dùng được ngay nếu muốn copy sang một project/repo mới tách khỏi Fellowship).
- `/src/boardgameace/GameHubHome.tsx` — Giao diện trang chủ: Hero, 4 điểm nổi bật, thanh tìm kiếm + bộ lọc, lưới 5 board game, nút chọn ngẫu nhiên 1 game.
- `/src/boardgameace/boardGames.ts` — Dữ liệu 5 trò chơi (*Sequence*, *Rummikub*, *The Fellowship of the Ring*, *Tour Việt Nam*, *Mèo Nổ*), đường dẫn thông minh (`./...` khi chạy trên `boardgameace.web.app` hoặc `https://boardgameace.web.app/...` khi xem trước) và luật nhanh 4 bước.
- `/src/boardgameace/GameShowcaseModal.tsx` — Cửa sổ xem chi tiết luật chơi nhanh và nút vào chơi từng game.
- `/src/boardgameace/GameArtwork.tsx` — Component hiển thị ảnh kèm khung dự phòng nếu ảnh lỗi.
- `/src/boardgameace/ExplodingKittensGame.tsx` — Bàn chơi **Mèo Nổ** đấu với 3 AI bots (có Gỡ Bom chọn vị trí đặt lại bom, Xem Tương Lai, Tấn Công, Bỏ Lượt, Xáo Bài, Cướp Bài, đánh cặp Mèo).

### Hình ảnh được tạo trong cuộc trò chuyện (`/src/assets/images/`)
- `/src/assets/images/hero_tabletop_overview_1795863525614.jpg` — Ảnh sảnh chính bàn cờ gỗ (không có tay cầm bài).
- `/src/assets/images/game_sequence_board_1795863196283.jpg` — Minh họa bàn cờ *Sequence*.
- `/src/assets/images/game_rummikub_tiles_1795863197142.jpg` — Minh họa bộ quân số *Rummikub*.
- `/src/assets/images/game_fotr_tricktaking_1795863197434.jpg` — Minh họa bài kính màu *The Fellowship of the Ring*.
- `/src/assets/images/game_tour_vietnam_1795863198231.jpg` — Minh họa bàn cờ du lịch *Tour Việt Nam*.
- `/src/assets/images/game_meo_no_cards_1795863789831.jpg` — Minh họa bộ bài *Mèo Nổ*.

---

## 3. Cách Tách Sang Một Project Riêng (Nếu Muốn Deploy Riêng Trang Chủ)

Nếu bạn muốn tách hẳn Trang Chủ này sang một thư mục/project mới chỉ chứa BoardGameAce:
1. Copy thư mục `/src/boardgameace/` và 6 file ảnh nêu trên ở `/src/assets/images/` sang project Vite + Tailwind mới.
2. Trong file `src/main.tsx` của project mới, import `BoardGameAceApp` từ `./boardgameace/BoardGameAceApp` thay cho `App`.
3. Chạy `npm run build` để xuất ra thư mục `dist/` deploy lên Firebase Hosting tại `https://boardgameace.web.app/`.
