# ReadUp World 5.6

## Cài đặt từ 5.5

1. Sao lưu mã nguồn và dữ liệu. Dùng đúng dự án Supabase hiện tại. Kiểm tra đã có bảng public.readup_adventures của Adventure và public.profiles. Nếu thiếu bảng Adventure, chạy SETUP-ADVENTURE.sql trước.
2. Mở Supabase → SQL Editor → New query. Chạy toàn bộ SETUP-WORLD.sql một lần. Bản riêng và bản trong ZIP giống nhau. Script tạo hai bảng readup_world_map, readup_world_scores cùng các quyền và hàm readup_world_best. Không cần chạy lại SQL của Pet.
3. Giải nén gói patch đúng thư mục có index.html, giữ đường dẫn. Nếu tự sửa web, đối chiếu các tệp trước khi ghi đè. Có thể dùng gói full thay cho patch. Triển khai qua HTTPS rồi tải lại bằng Ctrl + F5. Nếu dùng dự án Supabase tùy chỉnh, đặt lại URL và khóa công khai tại đầu assets/js/atlas.js giống adventure.js. Tuyệt đối không dùng service_role.
4. Đăng nhập với tài khoản Admin. Vào Adventure → Soạn bài → Phân bổ World hoặc mở atlas.html#assign. Chọn thế giới, chọn bài đã xuất bản cho từng ô rồi Lưu phân bổ trước khi đổi thế giới. Có thể dùng cùng một bài ở nhiều nơi. Chọn Mẫu để khôi phục nhiệm vụ mặc định.
5. Đăng nhập thử bằng tài khoản học sinh. Chọn ReadUp World 3D trên Dashboard. Kiểm tra kết quả hiển thị Đã đồng bộ, tải lại để kiểm tra mở khóa, rồi thử bằng thiết bị khác. Chọn Đảo Mochi để chạy nhảy như ở bản 5.5.

## Dạy và học

Mỗi thế giới có 3 nhiệm vụ, mỗi nhiệm vụ mẫu 2 câu, và thử thách cuối 3 câu. Mỗi vùng mở độc lập. Đạt ít nhất 60% từng nhiệm vụ để mở màn kế tiếp, đạt ít nhất 80% cuối chương để lấy huy chương. Với đề mẫu ngắn, cần đúng 2/2 và 3/3. Được luyện lại và giữ điểm cao nhất. Nút cúp mở bộ sưu tập 8 huy chương.

Admin gán cả bài trong readup_adventures. Website tải câu hỏi khi mở màn, dùng các dạng chọn một, nhiều đáp án, đúng sai, Dropdown, điền từ. Cập nhật nội dung làm đổi updated_at sẽ tính thành một phiên bản mới. Điểm cũ vẫn tồn tại riêng. Ẩn bài đã gán sẽ khóa màn đó cho đến khi Admin gán lại. Xóa bài sẽ gỡ liên kết và quay về bài mẫu.

Listening Ocean có 9 MP3 mẫu được tổng hợp bằng Piper, giọng en_US-lessac-medium, lưu trong audio/ocean. Với bài tự gán, Admin nhập đoạn thoại tiếng Anh dùng chung cho các câu trong cùng màn. Thiết bị cần hỗ trợ đọc tiếng Anh bằng SpeechSynthesis. Nên kiểm tra giọng đọc trước giờ học. Không nhập dữ liệu riêng tư. Các bài IELTS là bài luyện tự soạn, không phải đề thi chính thức.

Tiến độ dùng tài khoản Supabase hiện tại và bộ nhớ trình duyệt. Khi báo chưa đồng bộ, kiểm tra kết nối rồi hoàn thành lại màn. Điểm luyện tập do trình duyệt gửi lên. Không dùng để chấm thi chính thức, trao xu hoặc xếp hạng. Bản thử độc lập chỉ lưu trên thiết bị và không kết nối Admin.

## Tệp

- atlas.html và assets/js/atlas.js quản lý màn chơi, kết quả và phân bổ.
- assets/js/expeditions.js chứa câu hỏi mẫu. assets/js/islands.js dựng mô hình 3D. Khi thiếu WebGL, người học vẫn chọn màn bằng danh sách.
- assets/css/atlas.css điều chỉnh bố cục bản đồ và bài tập.
