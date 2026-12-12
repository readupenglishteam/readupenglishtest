# ReadUp Campus 4.1

## Cài đặt

Dùng một trong hai gói. Bản full là toàn bộ mã nguồn. Nếu đang dùng đúng Campus 4.0, có thể sao lưu rồi giải nén bản patch vào thư mục chứa index.html và đồng ý ghi đè các tệp cùng tên. Giữ nguyên thiết lập triển khai và biến môi trường. Sau khi đăng lại web, bấm Ctrl + F5. Không cần chạy SQL cho bản cập nhật này.

## Mèo hỗ trợ trên Dashboard

Ở mục Hôm nay, chọn mèo phía trên nút từ điển. Hỗ trợ và Đánh giá ẩn danh hoạt động độc lập. Các nút ở chân Dashboard cũng mở được từng chức năng. Bản nháp được giữ trong trang cho đến khi gửi thành công hoặc tải lại trang.

Hỗ trợ dùng bảng support_tickets hiện có. Mỗi yêu cầu hiển thị câu trả lời mới nhất của Admin. Số đỏ đếm yêu cầu có phản hồi chưa mở. Khi câu trả lời thay đổi, yêu cầu sẽ được đánh dấu mới. Lần đầu sử dụng trên một trình duyệt, phản hồi trước đây cũng được tính là chưa đọc. Dấu đã đọc lưu theo tài khoản trên trình duyệt đó. Việc xóa dữ liệu trình duyệt hoặc dùng máy khác có thể khiến huy hiệu xuất hiện lại.

Nếu đã có Supabase Realtime cho support_tickets, trang lắng nghe thay đổi. Trang cũng kiểm tra lại khi mở hộp thư, khi trở về thẻ và mỗi phút khi thẻ đang hiển thị. Không phải chạy SQL cho bản cập nhật này. Hãy kiểm tra với hai tài khoản trên môi trường thử để xác nhận quyền xem yêu cầu của từng người.

Đánh giá gửi ba điểm từ 1 đến 5 và góp ý tùy chọn vào bảng feedbacks. Biểu mẫu không thêm tên, email hay ID học viên. Người dùng vẫn có thể tự viết thông tin nhận diện trong nội dung. Đây là ẩn danh ở biểu mẫu, không phải cam kết về nhật ký truy cập của máy chủ.

## Quản lý đề

Trong Quản trị, mở phần đề thi, bấm tạo đề mới rồi chọn Nhóm đề thi. Đề Đọc mở trình soạn đoạn văn. Đề Nghe cần ít nhất một phần nghe có âm thanh. Đề Từ vựng dùng câu hỏi độc lập, có thể thêm các phần khác. Kiểm tra quyền truy cập tệp âm thanh từ tài khoản học viên trước khi phát đề. Không cần tạo lại các đề cũ.

Đề chưa có nhãn thuộc nhóm Đọc. Để chuyển đề cũ, chọn Sửa, đổi nhóm rồi lưu. Phần đã soạn được giữ lại. Nhãn nằm tại questions[0].settings.test_skill, nhận reading, listening hoặc vocabulary. Tránh sửa nội dung đề đã có bài nộp vì chức năng xem lại dùng câu hỏi hiện tại và câu trả lời đã lưu.

- Đọc mở dashboard.html#section-bai-thi
- Nghe mở dashboard.html#section-listening
- Từ vựng mở dashboard.html#section-vocabulary
- Mỗi mục có danh sách đề, bộ lọc đang làm và bảng điểm. Chọn Lịch sử trên thẻ để xem từng lượt, mới nhất ở đầu. Thời gian bắt đầu ước tính từ thời điểm nộp trừ số giây đã làm. Điểm dựa trên thang 10 được lưu. Chọn Xem lại bài làm để đọc đáp án của lần nộp đó.
- Lịch sử phòng đấu nằm trong Học nhóm. Chức năng lưu từ vựng cá nhân vẫn nằm ở mục Từ vựng.

## Ảnh thông báo

Thay image/thong-bao-man-hinh.png bằng ảnh PNG cùng tên, giữ kênh trong suốt nếu cần. Có thể dùng ảnh dọc hoặc ngang. Đăng lại website và tải lại dashboard.html?notice=1 để xem thử sau khi đăng nhập. Bình thường ảnh chỉ hiện một lần cho mỗi phiên đăng nhập trong thẻ trình duyệt. Nhấn dấu ×, bấm ảnh hoặc nhấn Esc để đóng. Gỡ tệp nếu muốn tắt. Xem hướng dẫn trong Quản trị hoặc tại dashboard.html#images.

## Giao diện và hiệu năng

VI và EN thay đổi nhãn giao diện. Nội dung bài học, câu hỏi, tin tức, văn bản trên ảnh và tên riêng giữ theo bản gốc. Các thẻ dùng bảng màu luân phiên theo vị trí. Dải ảnh trang chủ có nút tạm dừng và tôn trọng cài đặt giảm chuyển động. Cỡ chữ màn hình làm bài trên điện thoại được điều chỉnh trong assets/css/learn.css.

CSS tiện ích được dựng sẵn trong assets/css/utility.css. Nếu bổ sung lớp Tailwind mới trong mã nguồn, hãy dựng lại CSS với Tailwind 3.4.17. Mạng vẫn cần cho Supabase, đăng nhập, âm thanh trực tuyến và các dịch vụ bên ngoài.

## Luồng học

- Trang chủ có đoạn đọc tương tác và một câu hỏi thử. Phần này không tính điểm.
- Mục Hôm nay ưu tiên bài kiểm tra lưu dở gần nhất trên trình duyệt của tài khoản đang đăng nhập. Nút Bài tập lớp mở Assignment.
- Dùng thanh bên trên máy tính hoặc vuốt thanh điều hướng ngang trên điện thoại. Lịch học, Đọc, Nghe, Từ vựng, luyện nói, phát âm và học nhóm có mục riêng. Có thể gửi đường dẫn dashboard.html#section-bai-thi cho học viên đã đăng nhập.
- Chuông mở dashboard.html#section-tin-tuc. Thẻ có ảnh nếu bản tin gốc có ảnh. Bấm Đọc tiếp để mở đầy đủ. Esc để đóng. Bộ lọc Chưa đọc và lệnh đánh dấu tất cả chỉ áp dụng cho bản tin, độc lập với gợi ý bài luyện mới. Trạng thái đã đọc lưu theo tài khoản trên trình duyệt, không đồng bộ sang thiết bị khác.
- Học liệu có tìm kiếm theo chủ đề hiện tại và lọc theo điểm. Bài tập lớp có tìm kiếm và lọc theo trạng thái. Bài đọc có A− và A+.
- Thanh chuyển nhanh ở trang quản trị và trang giáo viên giữ các biểu mẫu đang soạn trong trang.

## Kiểm thử trước khi đưa lên lớp

Kiểm tra trên bản thử nghiệm bằng tài khoản học viên và giáo viên của trường. Thử đăng nhập, lưu bài nháp, tiếp tục, nộp bài, xem điểm, thu âm, vào phòng, tạo thông báo có ảnh và kiểm tra lại quyền truy cập. Không dùng bài thi thật để thử nộp. Bản giao diện đã được kiểm tra với dữ liệu mô phỏng.

## Tệp giao diện

assets/css/campus.css và assets/js/campus.js điều khiển lớp giao diện mới, kế thừa studio.css. Hướng dẫn ảnh dưới đây vẫn áp dụng.

# ReadUp English

## Xem và triển khai

Mở index.html để xem trang chủ. Khi triển khai, đặt toàn bộ nội dung thư mục này tại gốc dự án hiện tại, giữ các biến môi trường và cấu hình máy chủ cũ. Sao lưu bản đang chạy trước khi thay thế. Không cần nhập lại dữ liệu. Một số trang vẫn cần Internet cho Tailwind, Supabase và các thư viện chức năng.

## Thay hình

Trong admin.html mở mục “Hướng dẫn thay ảnh website” phía trên phần quản lý bài thi. Hoặc đăng nhập rồi mở dashboard.html#images. Bấm ảnh để xem bản đầy đủ. Bảng này chỉ hướng dẫn, không ghi trực tiếp lên máy chủ.

Thay tệp trong image/ bằng tệp có cùng tên, đúng định dạng. Đăng lại dự án rồi nhấn Ctrl + F5. Mở tab mới nếu favicon chưa đổi.

| Tệp | Dùng ở đâu | Gợi ý |
|---|---|---|
| mascot-support.png | Mèo hỗ trợ và đánh giá | PNG vuông trong suốt chia 2 × 2. Trên trái vẫy tay, trên phải ôm thư, dưới trái ôm sao, dưới phải ôm tim. Giữ đúng thứ tự. |
| thong-bao-man-hinh.png | Thông báo sau đăng nhập | PNG trong suốt |
| logo.png | Đầu trang, chân trang, màn hình chờ | Biểu tượng trắng trong suốt 256 × 256, nền đỏ do giao diện tạo |
| favicon.png | Tab trình duyệt, bản in bài thi, trang dữ liệu | 96 × 96, có nền |
| reader.png | Trang chủ và Dashboard | Chân dung PNG tách nền gần vuông, mép dưới sát thân người |
| reading.png | Minh họa làm bài | Ngang 2:1 |
| dictionary.png | Minh họa tra từ | Ngang 2:1 |
| news.png | Minh họa thông báo | Ngang 2:1 |
| overview.png | Minh họa tổng quan | Ngang 2:1 |
| exam.png | Màn hình vào thi test.html | Ngang 16:9 |
| google-color.svg, facebook-color.svg | Nút đăng nhập | SVG vuông từ nguồn tin cậy |

Các ảnh chụp minh họa giữ nội dung giao diện cũ. Khi cần cập nhật, dùng ảnh đã che thông tin cá nhân. Ảnh bài viết và ảnh đại diện tiếp tục lấy từ dữ liệu người dùng.

## Tùy chỉnh

Màu sắc và bố cục nằm ở assets/css/studio.css. Biểu tượng dùng Bootstrap Icons trong assets/css/icons.css và assets/fonts/icons.woff2. Be Vietnam Pro và giấy phép đi kèm nằm trong assets/fonts/. Mèo và nét trang trí là SVG trong mã. Mở index.html?intro=1 để xem lại màn chào. Tiếng Việt là mặc định cho người chưa chọn ngôn ngữ.
