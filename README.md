# ReadUp English — Bản sửa giao diện và gộp CSS/JS (31/10/2026)

Dự án HTML/CSS/JavaScript thuần, giữ nguyên kết nối Supabase, schema, quyền giáo viên và dữ liệu. Đây là toàn bộ website, không phải bản patch phải chép từng file.

## 1. Bảng Highlight & Tra cứu gọn

- Hoạt động trên **exam.html** và **assignment.html**, trong phần Reading và khu vực câu hỏi; chỉ còn **một** bộ quản lý sự kiện chọn chữ cho mỗi trang, không còn xung đột với listener cũ.
- Menu rộng khoảng **256px** (điện thoại 240px), có 6 màu trong lưới 3×2, icon Bootstrap (`bi-*`), sao chép, tra cứu, ghi chú, bỏ highlight, xóa tất cả.
- Menu ưu tiên đặt **bên cạnh** vùng chữ chọn, khi thiếu chỗ mới đặt phía trên hoặc dưới; luôn giữ trong viewport nếu kích thước màn hình cho phép.
- Bảng tra cứu là **popover không có nền tối** thay vì hộp thoại modal lớn. Liên kết: Oxford, Cambridge, Cambridge EN–VI, Google Dịch, DeepL; thử dịch nhanh qua MyMemory. Ghi chú ở một popover nhỏ riêng; dữ liệu ghi chú lưu trong localStorage của thiết bị.
- **Lưu ý trình duyệt:** Thanh chọn chữ như `Answer · Copy · Search · Translate` trong hình là **mini menu mặc định của Microsoft Edge / tiện ích**, website không thể tự điều khiển hay thay đổi thanh đó. Nếu nó tiếp tục hiện đè lên menu ReadUp, hãy tắt mini menu cho văn bản đã chọn trong phần Cài đặt của trình duyệt Edge.

## 2. Câu hỏi HTML — trực quan + live preview

- Giáo viên/admin soạn câu hỏi ở `teacher.html` / `admin.html` chuyển **Trực quan** ⇄ **HTML + Xem nhanh**.
- Chế độ HTML hiển thị **mã nguồn bên trái và bản xem trước tự cập nhật bên phải** (trên màn hình hẹp tự xếp dọc). Đổi về Trực quan sẽ áp dụng và lưu HTML đã xử lý.
- Thêm bộ CSS trình bày an toàn cho bảng, danh sách, khung từ vựng `.vocabulary-section`, `.vocabulary-letter`, `.word-bank`, `.ru-card`, `.ru-callout`, `.ru-grid` và các thẻ HTML thường dùng.
- Có thể dùng `style="..."` trực tiếp hoặc `<style>.ten-class {...}</style>` (selector đơn giản) trong mã HTML. Trình lọc sẽ **chuyển các thuộc tính CSS an toàn sang inline** để nội dung giữ được màu, nền, bố cục và hiển thị nhất quán cho giáo viên và học sinh. `<script>`, trình xử lý sự kiện như `onclick`, `<iframe>`, CSS tải URL ngoài và các thuộc tính nguy hiểm vẫn bị loại bỏ theo thiết kế.

Ví dụ dùng ở tab HTML:

```html
<style>
  .vocabulary-section { background: #fff5e4; padding: 14px; border-radius: 10px }
  .vocabulary-letter strong { color: #168d5a; font-size: 20px }
</style>
<section class="vocabulary-section">
  <div class="vocabulary-letter">A <strong>BUILD VOCABULARY</strong></div>
  <p>Complete the sentences.</p>
</section>
```

## 3. Gộp CSS và JS

- CSS **38 → 16 file**: mỗi trang có một `assets/compiled/<ten-trang>.css`. Các quy tắc CSS nội bộ được ghép theo thứ tự trong HTML gốc.
- JS **71 → 45 file**: các khối script liên tục và an toàn được gộp thành `assets/compiled/<ten-trang>.partN.js`. Những script có ranh giới phụ thuộc vào Supabase, CDN hoặc thời điểm DOM vẫn giữ riêng để giảm nguy cơ lỗi.
- Các file CSS/JS gốc **không còn được sử dụng** đã được loại khỏi ZIP; không cần tìm các file `.01.js`, `.02.css` cũ. Khi sửa thêm tính năng, chỉnh file bundle mới tương ứng hoặc dùng quy trình build có nguồn riêng.
- Không gộp mã thư viện CDN hoặc Supabase thành mã nguồn của dự án. Tailwind hiện vẫn dùng CDN; chưa chuyển sang bản build CSS tĩnh.

## 4. Cách chạy

1. Giải nén nguyên thư mục `readupenglishtest-main` và triển khai **toàn bộ** lên môi trường đang sử dụng (không chỉ ghi đè một file).
2. Có thể thử với local server: trong thư mục mã nguồn chạy `python -m http.server 8000`, truy cập `http://localhost:8000/teacher.html` hoặc `assignment.html`.
3. Sau khi triển khai, **Ctrl+Shift+R** trên Windows để tải lại JS/CSS mới, hoặc xóa cache CDN/browser nếu hệ thống lưu bộ nhớ lâu.
4. Thử bôi đen chữ trong Reading; mở tab HTML tại khối câu hỏi của giáo viên; kiểm tra bài đang soạn bằng **Xem thử**.

## 5. Phạm vi kiểm thử và giới hạn

- Đã kiểm tra cú pháp các file JS sau gộp, đường dẫn CSS/JS tồn tại, và thử UI độc lập với Chromium ở viewport **1280px** và **390px**: 6 màu, tô/bỏ tô, popup tra cứu, tạo note, HTML live preview, chuyển về trực quan và lọc script độc hại.
- **Chưa** xác minh end-to-end với tài khoản Supabase thật hoặc dữ liệu production; sau khi deploy cần kiểm tra đăng nhập, tạo/lưu/xem thử bài thi, làm bài, xem lại đáp án và quyền truy cập trước khi dùng chính thức.
- Dịch tự động phụ thuộc dịch vụ MyMemory và kết nối. Bootstrap Icons, font và Tailwind vẫn phụ thuộc các nguồn CDN đang có; hiệu năng tải trên mạng thực tế chưa benchmark.
- Cấu trúc các menu lớn của toàn bộ website và những bất cập chức năng ngoài yêu cầu lần này chưa được thiết kế lại.

---

## Cập nhật 31/10/2026 — Clipboard PNG, menu thống nhất, UI tinh gọn

### 1. Ảnh bài học & thông báo (Admin)

Trong `admin.html`, hai ô **Ảnh bìa bài học** và **Ảnh nền/ảnh minh họa thông báo** hỗ trợ:

- Click vào vùng dán → **Ctrl+V** ảnh vừa sao chép (hoặc chuỗi `data:image/png;base64,...`).
- Kéo thả ảnh vào vùng dán; hoặc nhấn **Chọn ảnh** để lấy ảnh từ máy.
- Đường dẫn HTTPS sẽ được thử tải và chuyển sang PNG; nếu máy chủ chặn CORS, hãy sao chép *hình ảnh* trực tiếp thay vì sao chép *địa chỉ hình ảnh*.
- Tự xem trước và nhấn **Xóa ảnh** để xóa. Khi lưu, giá trị `data:image/png;base64,...` đi vào trường `posts.thumbnail_url` / `news.image_url` như trước (không thêm cột mới).
- Ảnh trong nội dung bài học/thông báo được chèn bằng nút **Ảnh**, Ctrl+V hoặc nhập DOCX cũng được chuyển về PNG base64. Ảnh có sẵn từ phiên bản cũ vẫn hiển thị bình thường.

Hệ thống tự thu nhỏ ảnh lớn, tối đa khoảng **1 MB cho mỗi chuỗi PNG base64** để tránh làm chậm tải. Nếu hình quá lớn/chi tiết, cần cắt hoặc thu nhỏ và dán lại. Dữ liệu ảnh lưu trong database nên có thể làm tăng dung lượng truy vấn hơn ảnh lưu ở Storage/CDN. **Các cột `posts.thumbnail_url` và `news.image_url` trong Supabase phải thuộc kiểu TEXT** (hoặc kiểu tương đương có đủ dung lượng); nếu đang là `VARCHAR(255)`, cần đổi sang `TEXT` trước khi sử dụng. Không nhúng ảnh mật khẩu/tài liệu riêng tư vào nội dung công khai.

Đã sửa sửa-thông-báo: không chèn chuỗi base64 dài vào HTML `onclick`, mà lấy từ dữ liệu bản ghi theo `id`. Khi lưu lỗi, form giữ nguyên nội dung và hiển thị thông báo để xử lý.

### 2. Menu & giao diện

- Thứ tự menu chính dùng chung: **Bài Học (Post) → Assignment (VIP) → Learning Materials Library → Vocabulary**; các shortcut trong trang được giữ riêng phía dưới. Nút về Dashboard hiển thị trên trang con.
- Đã thêm nút Menu cho các trang thiếu menu nhanh: Admin, Teacher, LML, Edit LML, Room; giữ nguyên các chức năng riêng của các trang.
- Tinh chỉnh bố cục nhẹ: tiêu đề, khoảng trắng, nền tĩnh bớt hiệu ứng, viền nhẹ, trạng thái focus rõ ràng, menu đơn giản. Vẫn giữ nhận diện đỏ ReadUp và cấu trúc cũ.
- Tài nguyên bổ sung dùng chung có cache: `assets/js/ru-navigation.js`, `assets/js/ru-image-clipboard.js`, `assets/css/ru-refined.css`. Không tách thêm một bộ JS/CSS riêng cho từng trang; file JS xử lý ảnh chỉ tải ở Admin.

### 3. Kiểm tra & giới hạn

- Đã kiểm tra cú pháp JavaScript, các đường dẫn file local, tương tác paste PNG/base64, xóa ảnh, thứ tự điều hướng, và hàm sửa/lưu thông báo với dữ liệu giả trong Chromium.
- Chưa thể kiểm tra quyền đăng nhập, việc lưu với Supabase thật, RLS, kích thước/kiểu cột thật hoặc hiệu năng production; cần kiểm thử với bản sao dữ liệu trước khi cập nhật website chính.
- Sau khi thay thế file, bấm **Ctrl+Shift+R** hoặc tăng cache version khi deploy.

---

## Cập nhật v4 — Floating Dictionary + English/Vietnamese UI (31/10/2026)

### Đã thay đổi trong mã nguồn thật

- **Toàn bộ 16 trang HTML** đã liên kết tới `assets/js/ru-finder.js`, `assets/css/ru-finder.css`, `assets/js/ru-language.js` và `assets/css/ru-language.css`. Không cần tạo bảng cơ sở dữ liệu mới hoặc đổi thông tin đăng nhập.
- Nút **từ điển tròn góc dưới-phải** luôn có trên trang. Chọn từ trong nội dung rồi bấm nút để tự điền vào cửa sổ. Không còn lớp mờ/chặn toàn trang. Cửa sổ nhỏ có thanh cuộn độc lập, nút đóng, ô từ, chọn ngôn ngữ đích, nghĩa/bản dịch, IPA, phát âm, định nghĩa tiếng Anh, sao chép, thêm vào ghi chú, và 5 liên kết Oxford, Cambridge, Cambridge English–Vietnamese, Google Translate, DeepL.
- Đã loại bỏ phần **modal tra cứu cũ** trong các bundle `exam.part1.js` và `assignment.part1.js`. Menu bôi đen vẫn có 6 màu, ghi chú, xóa highlight và nút **Look up** gọi cửa sổ từ điển nổi. Không can thiệp việc nộp bài và không thay đổi nội dung câu hỏi.
- **Mặc định website tiếng Anh** cho lần truy cập đầu. Cờ SVG Việt Nam và Vương quốc Anh trong header cho phép chuyển **Việt/Anh**, lưu lựa chọn ở `localStorage` (key: `readup-language`) để giữ qua các trang. Các nhãn UI HTML có sẵn được dịch trong từ điển giao diện. Văn bản do giáo viên nhập, câu hỏi, bài đọc, tên người dùng, câu trả lời và bài đăng được giữ nguyên **ngôn ngữ gốc**, không tự động dịch hay sửa dữ liệu.
- Nút Email/TikTok của `index.html` được chuyển sang góc trái để không đè lên nút từ điển mới.

### Dịch vụ và giới hạn

- Dịch Việt–Anh/Anh–Việt qua MyMemory (`api.mymemory.translated.net`), tra định nghĩa/IPA phát âm tiếng Anh qua Free Dictionary API (`api.dictionaryapi.dev`). Nếu API giới hạn, lỗi CORS hay mất kết nối, hộp tra cứu đưa ra thông báo nhẹ và vẫn cung cấp 5 liên kết tra cứu bên ngoài. Các dịch vụ này không thuộc ReadUp; không thể bảo đảm luôn trả kết quả đúng hoặc luôn hoạt động.
- Đọc âm thanh có dữ liệu audio hợp lệ thì phát audio từ Dictionary API; không thì thử Web Speech (`speechSynthesis`) của trình duyệt.
- Lưu ghi chú trong `localStorage` theo đường dẫn trang. Đây là ghi chú **cục bộ trên trình duyệt**, không tự đồng bộ vào Supabase hay sổ tay server hiện có.
- Chuyển ngôn ngữ áp dụng cho **nhãn giao diện được định nghĩa trong `ru-language.js`**, kể cả nhãn render động trùng chuỗi. Có thể còn nhãn tiếng Việt được tạo động trong JavaScript cũ chưa nằm trong từ điển; muốn song ngữ tuyệt đối trong production cần hoàn tất i18n ở từng module, không nên tự động dịch nội dung học tập hoặc dữ liệu người dùng.
- Cần dùng HTTP local server (`python -m http.server 8000`) hoặc triển khai hosting HTTPS; API bên thứ ba không được xác thực khi chỉ mở file tĩnh bằng double-click.

### Kiểm tra

- Đã chạy `node --check` các script được sửa và kiểm tra đường dẫn JS/CSS local.
- Đã thử trên Chromium ở **1280 × 800** và **390 × 800**: mở/đóng nút nổi; tra từ bằng phản hồi API giả lập; nghĩa tiếng Việt + định nghĩa tiếng Anh + links; lưu trạng thái mở; đổi ngôn ngữ Việt/Anh; kiểm tra hộp không ra ngoài viewport; kiểm tra highlight → cửa sổ nổi bằng fixture cô lập.
- **Chưa kiểm thử với Supabase thật, đăng nhập, toàn bộ nghiệp vụ giáo viên và API bên ngoài trực tiếp trong trình duyệt.** Không cam kết kết quả tra từ/hiệu năng production. Nếu muốn chốt sản phẩm cho học sinh thực dùng cần test sau khi deploy.

---

## Cập nhật 23/11/2026 — Phòng thi (test.html)

- Bỏ từ điển nổi (nút dịch góc dưới + "Lưu ghi chú") khỏi `test.html`.
- Thêm thu phóng cỡ chữ (70–200%) trên thanh trên cùng của phòng thi, nhớ lựa chọn trên thiết bị.
- Thêm **Bảng câu hỏi**: nhảy tới câu, đánh dấu đã trả lời / câu hiện tại, **gắn cờ** từng câu; màn hình hẹp mở bằng nút "Bảng câu hỏi".
- Giáo viên chọn "Kiểu hiển thị câu hỏi" (một dải cuộn / mỗi câu một trang) ở teacher.html; lưu bằng thẻ `[[ru:paged]]` ở cuối trường mô tả (không cần đổi database). Phòng thi không còn hiện phần mô tả/ghi chú.
- Chặn công cụ/tiện ích chèn vào trang thi: phần tử lạ thêm vào `<html>/<body>` bị gỡ ngay và tính 1 cảnh báo (đổi `EXT_COUNT_AS_VIOLATION` trong `assets/compiled/test.part1.js` thành `false` nếu chỉ muốn gỡ im lặng). Không thể chặn tuyệt đối tiện ích chụp màn hình từ ngoài trang.

---

## Cập nhật 23/11/2026 (2) — Điểm danh bằng mã QR + sửa Assignment

### Việc cần làm sau khi chép file
1. **Chạy `2_qr_attendance.sql` một lần** trong Supabase → SQL Editor (an toàn khi chạy lại; không cần extension; không đụng dữ liệu điểm danh cũ).
2. Tải lại cứng trình duyệt (Ctrl+Shift+R). Các thẻ `<script>/<link>` đã thêm `?v=20261123` nên bản cũ trong cache sẽ tự bị bỏ.

### Điểm danh QR (giáo viên / trợ giảng)
- Teacher → **Điểm danh** → trên đầu cột ngày có nút **QR** (chỉ hiện cho buổi hôm nay trở đi, chưa chốt). Điểm danh thủ công P/L/E/A, ✔ và 🔒 **giữ nguyên**.
- Cấu hình: khung giờ hiệu lực (tự đọc từ “Ca học”, ví dụ `18:00 - 20:30`, sửa được; **bắt buộc nằm trong ngày của buổi học**, giờ Việt Nam) · đổi mã mỗi **10/20/30/60 giây** hoặc cố định · **mật khẩu** (bật/tắt, như Moodle) · **vị trí** (lấy GPS của giáo viên + bán kính, mặc định 100 m) · tùy chọn “quét sau X phút tính Muộn (L)”.
- Hiển thị mã ngay trong cửa sổ, hoặc bấm **Mở trang chiếu mã (tab mới)** → `qr-display.html?s=<buổi>` (QR lớn + đếm ngược + số người đã quét + danh sách vừa quét, có toàn màn hình, nút Đóng mã). Bảng điểm danh tự tải lại khi có người quét.
- Giáo viên vẫn sửa tay mọi ô như cũ; QR **không ghi đè** ô đã có dữ liệu.

### Học sinh
- Nút **Điểm danh QR** ở header `assignment.html` → `checkin.html`: bật camera quét QR (hoặc quét bằng camera điện thoại → mở thẳng trang). **Không có ô nhập mã** — luồng: quét → rung → (nhập mật khẩu nếu giáo viên bật) → xong. Chưa đăng nhập sẽ được chuyển qua `login.html` rồi quay lại.
- Không đặt mật khẩu: quét là điểm danh luôn. Có mật khẩu: hiện ô nhập. Có yêu cầu vị trí: trình duyệt hỏi quyền Vị trí.

### Bảo mật (kiểm tra ở SERVER, không tin trình duyệt)
- Mã = SHA-256(`secret + buổi + cửa sổ thời gian`) rút gọn 6 số; học sinh không đọc được `secret`/mật khẩu (bảng bật RLS, không có policy; chỉ gọi hàm `qr_*`). Chấp nhận mã hiện tại và mã liền trước (bù trễ mạng).
- Chỉ nhận khi: đã đăng nhập, thuộc lớp, mã bật, **đúng khung giờ + ngày**, buổi chưa chốt, mã/mật khẩu/vị trí đúng. Sai mã/mật khẩu quá 10 lần/10 phút → khóa tạm. Mọi lần quét ghi vào `attendance_qr_log`.
- Giới hạn thực tế: không có cách web nào chống tuyệt đối việc bạn bè gửi mã/ảnh trong vài giây hoặc giả GPS; đổi mã 10 giây + vị trí + mật khẩu làm việc đó khó hơn nhiều. Đã chạy thử toàn bộ hàm SQL trên PostgreSQL 16 giả lập, nhưng **chưa thử với Supabase thật** — hãy thử 1 buổi với 1–2 tài khoản trước.

### Sửa Assignment
- **Ô điền khuyết cùng chiều rộng** (16rem, tự co trên điện thoại); gõ dài thì chỉ cao thêm theo số dòng. Áp dụng cho `assignment.html` và `lml.html`.
- **Kiểu hiển thị câu hỏi không giữ lựa chọn:** mã lưu/đọc đã đúng (thẻ `[[ru:paged]]` trong `description`), nên đã làm chắc hơn: chọn bằng `selectedIndex`, **đọc lại từ server sau khi lưu** và cảnh báo nếu server không giữ thẻ (khi đó nguyên nhân là trigger/ràng buộc cột `assignments.description` trong Supabase), cộng với `?v=` chống cache cũ — nguyên nhân hay gặp nhất là trình duyệt còn chạy `teacher.part2.js` bản cũ.
- Thư mục `compiled/` ở gốc là bản thừa (HTML chỉ dùng `assets/compiled/`), có thể xóa.

---

## Cập nhật 24/11/2026 — Sửa quét QR trên điện thoại + giao diện di động

**Quét QR (`checkin.html`)**
- Nhận mã bằng 2 đường: `BarcodeDetector` có sẵn của trình duyệt (Android/Chrome) và `jsQR` (iPhone/Safari). jsQR tự đổi sang CDN dự phòng (jsdelivr, unpkg) nếu cdnjs bị mạng chặn; đọc ở độ phân giải cao, thử cả mã đảo màu.
- Chấp nhận mọi dạng đường dẫn trong QR (không còn kiểm tra tên miền / đuôi `.html`).
- Thêm nút **Chụp / chọn ảnh chứa QR** (dự phòng khi quét trực tiếp không nhận) và dòng trạng thái “Đang quét…”.
- QR bên giáo viên vẽ bằng ma trận module (nền trắng, vùng yên tĩnh 4 ô, mức sửa lỗi L → ít ô hơn, dễ đọc hơn); đã kiểm tra giải mã được bằng OpenCV.
- Học sinh cũng có thể dùng **app Camera có sẵn** của điện thoại: QR là một đường dẫn, mở ra là điểm danh luôn.

**Giao diện điện thoại (`assignment.html`)**
- Header không còn tràn ngang (trước đây tràn ~96px làm mất nút menu/avatar): logo + chữ nhỏ lại, ẩn nhãn “English” và nút Trang chủ (có trong menu 3 gạch), nút QR thành nút tròn.
- Màn hình làm bài: thanh tiêu đề dính gọn (nút quay lại + tên bài tối đa 2 dòng + đồng hồ + nút bảng câu hỏi), mô tả bài hiển thị dưới thanh thay vì chiếm chỗ; hàng “Câu n · điểm / Chưa trả lời / Gắn cờ” gọn 1 dòng; ô chọn đáp án cao ≥ 44px; ô nhập chữ 16px (iOS không tự phóng to); thanh Trang trước/sau dính đáy; nút từ điển nổi dời lên trên thanh này để không che nút “Next page”.

**Hiệu ứng quét / kết quả (`checkin.html`, 24/11 buổi tối)**
- Thanh quét chạy bằng `transform` (GPU) thay vì `top`, bỏ viền tối `box-shadow 999px` nặng; bộ đọc nhẹ hơn (khung 720px mỗi lượt, cứ 4 lượt mới thử lượt kỹ 1280px + đảo màu; dùng `BarcodeDetector` nếu máy có) nên không còn giật.
- Điểm danh xong: vòng tròn xanh bung ra, dấu tích tự vẽ nét, vòng lan, pháo giấy + rung nhẹ, huy hiệu “Có mặt / đi muộn”.
- Đã điểm danh từ trước: màn hình xanh dương “Bạn đã điểm danh rồi ✓ — hệ thống đã ghi nhận, không cần quét lại”.

**Mã hết hiệu lực:** mã đúng trong cửa sổ hiện tại và cửa sổ liền trước (≈10–20 giây với chu kỳ 10 giây). Quét mã cũ hơn → server trả `code_expired`, trang học sinh báo “Mã QR này đã hết hiệu lực… hãy quét lại mã đang hiển thị”, không tính vào giới hạn sai mã (10 lần/10 phút). Cần chạy lại `2_qr_attendance.sql` (chỉ cập nhật hàm, an toàn).

### V4.1 — Dropdown đơn giản
- Admin/Teacher: chọn **Dropdown** (cả trong Reading), nhập câu bằng trình soạn thảo trực quan hoặc HTML như Fill in the Blanks. Đặt con trỏ rồi bấm + Chèn ô chọn; HTML có span rỗng border-bottom tự nhận diện, hoặc nhập {{1}}, {{2}}.
- Nhập danh sách lựa chọn chung một lần (mỗi dòng một lựa chọn), chọn đáp án đúng cho từng ô. Nếu cần lựa chọn khác nhau, bật Lựa chọn riêng từng ô. Bài V4 cũ vẫn giữ các lựa chọn riêng đã lưu. Không dùng dấu chấm phẩy trong lựa chọn (phân tách đáp án fill).
- Cấu trúc lưu type fill, html_interactive, dropdown_options, blanks và metadata trong content như V4. Không cần SQL mới; vẫn cần kiểm tra RPC thật sau khi triển khai.
- Chỉ assets/compiled/ là bundle đang chạy; bản source cũ không được tải.

## V5 – Database Manager
Trang admin riêng `database.html`. Cần cài `sql/ru_database_manager.sql` và cấp UUID admin đã xác minh; xem `DATABASE-MANAGER.md`. Không có service-role key trong frontend.
