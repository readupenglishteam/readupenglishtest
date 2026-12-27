# ReadUp Campus 5.7 · ReadUp Studio

## Cài đặt từ 5.6.2

Sao lưu mã nguồn hiện tại. Giải nén bản patch vào thư mục có index.html, giữ nguyên cấu trúc thư mục và ghi đè các tệp trùng tên. Nếu bạn đã tự sửa mã nguồn, hãy đối chiếu trước khi ghi đè. Bản full chứa toàn bộ trang. Chỉ dùng một trong hai gói. Không cần SQL bổ sung khi nâng cấp từ 5.6.2. Triển khai giữa các ca thi. Tải lại trang sau khi cập nhật.

## Soạn đề trên một trang riêng

- Teacher → thẻ lớp → Thêm bài. Hoặc chọn lớp trong phần bài tập và bấm nút tạo hay sửa. Studio lấy đúng mã lớp. Chọn Bài tập lớp hoặc Bài thi có giám sát và chọn hiển thị cuộn hoặc từng trang. Với bài thi, nhớ đặt thời gian mở và đóng. Kiểm tra ô Xuất bản trước khi lưu.
- Admin → Tạo bài thi hoặc Sửa. Chọn nhóm Đọc, Nghe hoặc Từ vựng. Có thể thêm nhiều phần. Ở mỗi phần đọc, chọn tỷ lệ đoạn văn và câu hỏi cho máy tính. Điện thoại vẫn chuyển tab như cũ.
- Bấm Thêm câu trên thanh cố định. Bấm mục lục để đi thẳng đến một câu. Trên màn hình hẹp, mở mục lục bằng biểu tượng danh sách. Kéo tay nắm sáu chấm để đổi vị trí. Xem thử trước khi lưu. Ctrl + S hoặc Cmd + S lưu đề lên Supabase và quay về trang quản lý. Studio không tự động lưu nháp. Đừng đóng tab khi đang soạn.
- Mở Studio từ trang quản lý trên website đã triển khai qua HTTPS. Quyền vẫn dựa trên tài khoản và lớp. Không cần tạo tài khoản hoặc dự án Supabase mới.

## Học liệu tương tác

Trong ô nội dung có nút HTML · CSS · JS, chọn Mẫu để thử một ghi chú từ vựng. Bạn cũng có thể nhập tệp HTML nhỏ dưới 320 KB, dán nguyên trang vào ô HTML hoặc nhập CSS và JS riêng. Bấm Chạy thử rồi Áp dụng, sau đó Xem thử và Lưu. Mở lại cùng nút để sửa. Một ô có một khung tương tác, có thể chứa nhiều thành phần. Các ô HTML thường vẫn lọc script.

Chỉ chạy mã tin cậy. Nội dung hiển thị trong iframe cách ly. Dùng tài nguyên nhúng trong tệp, không dựa vào thư viện tải từ URL, API bên ngoài, cookie hoặc bộ nhớ của ReadUp. Không đặt đáp án bí mật hay khóa API trong mã. Khung minh họa không chuyển điểm, câu trả lời hay trạng thái JavaScript sang hệ thống. Đặt các ô cần lưu và chấm ở phần câu hỏi gốc của ReadUp. Hiệu ứng tương tác dành cho màn hình làm bài và bản xem thử Studio. Khi in hoặc xem lại ở trang cũ, có thể chỉ hiện nhãn học liệu.

## Màn hình làm bài

Test và Assignment tận dụng chiều ngang còn lại, bao gồm bài Reading. Từ 1180 px trở lên, bảng câu hỏi giữ chiều rộng cũ 17,5 rem và nằm sát bên phải. Màn hình nhỏ dùng ngăn trượt như trước.

# ReadUp Campus 5.6.1

Nếu đã dùng 5.6, sao lưu mã nguồn rồi giải nén bản patch đè vào thư mục chứa index.html. Có thể thay toàn bộ mã nguồn bằng bản full nếu bạn chưa tự sửa web. Không cần chạy thêm SQL khi nâng từ 5.6. Hãy cập nhật giữa hai ca thi và tải lại trang sau khi triển khai.

## Soạn đề

- Trong Teacher, giữ nút sáu chấm để kéo một Part cùng các câu bên trong, một câu riêng hoặc câu con trong bài đọc. Trong Admin, kéo phần ở hàng tên phần hoặc kéo từng câu. Trình soạn Adventure cũng có tay nắm cho từng câu.
- Trên điện thoại, chạm giữ tay nắm và kéo đến vị trí cần thả. Kéo sát mép trên hoặc dưới để cuộn. Với bàn phím, đặt tiêu điểm vào tay nắm, dùng Alt và mũi tên. Nhấn Esc khi đang kéo để hủy. Lưu đề như bình thường sau khi sắp xếp.

## Ghi nhớ

- Trang đăng nhập tự chuyển tiếp khi xác nhận được phiên Supabase hợp lệ. Dùng cùng trình duyệt và hồ sơ người dùng. Không lưu thêm mật khẩu. Đăng xuất khi dùng máy chung. Xóa dữ liệu trang, đóng cửa sổ riêng tư hoặc phiên hết hiệu lực có thể yêu cầu đăng nhập lại.
- Phòng thi test.html dùng họ tên và email riêng. Chỉ tích chọn ghi nhớ trên máy cá nhân. Đăng xuất ngay tại phòng thi để xóa thông tin này. Việc ghi nhớ không thay thế xác thực tài khoản hay điều kiện vào thi.

## Thanh làm bài

- Bấm EN, Telex hoặc VNI để đổi kiểu gõ trong ô trả lời. Ví dụ Telex gõ tieengs và VNI gõ tie6ng1 để được “tiếng”. Trang nhớ chế độ đã chọn trên trình duyệt.
- Dùng bàn phím Latin với bộ gõ của trang. Nếu thiết bị đã gõ tiếng Việt, hãy để EN để dùng nguyên văn bản do thiết bị gửi. Trang không chuyển bộ gõ hệ điều hành. Một số bàn phím di động tự ghép từ có thể không gửi từng phím cho web.
- Biểu tượng Wi-Fi thử tải một tệp nhỏ của website. Đây không phải kiểm tra Supabase hay xác nhận nộp bài. Nếu cần chuyển mạng, báo giám thị trước khi dùng cài đặt thiết bị. Các quy tắc cảnh báo rời màn hình vẫn giữ nguyên.

# ReadUp Campus 5.6

Đọc WORLD-5.6.md và cài SETUP-WORLD.sql trên dự án Supabase hiện tại trước khi dùng chức năng phân bổ bài. Các mục bên dưới dành cho bản cũ.

# ReadUp Campus 5.5 · ReadUp World 3D

## Nâng cấp từ 5.0.4

Sao lưu web, giải nén gói patch vào thư mục đang chứa index.html. Giữ đường dẫn, ghi đè tệp trùng tên và tải lại bằng Ctrl + F5. Nếu có tùy chỉnh riêng, đối chiếu trước khi ghi đè. Không cần chạy SQL mới. Dùng bản full nếu muốn lấy cả mã nguồn. Phục vụ web qua HTTPS như trước để dùng đăng nhập và âm thanh.

## Khám phá đảo

Trong Góc học tập, chọn ReadUp World 3D. Trên máy tính, dùng phím mũi tên hoặc WASD để chạy, Space để nhảy và E để mở khu ở gần. Trên điện thoại, kéo cần trái, chạm Nhảy bên phải. Chạm tên khu hoặc biểu tượng bản đồ để mở nhanh. Nút mũi tên trên trái trở về Dashboard.

Mỗi ngôi sao có một câu hỏi. Đứng gần sao rồi nhảy hoặc chọn thử thách trong khu. Trả lời sai có thể chọn lại. Trả lời đúng cả năm câu để chơi lại. Trên trình duyệt thiếu WebGL có thể chọn các khu và thử thách bằng danh sách.

Bản 5.5 là đảo 3D chơi đơn. Mèo 3D đeo tai nghe mặc định và hoạt động riêng với trạng thái phòng Pet. Năm câu mẫu nằm trong mảng tasks của assets/js/world.js, theo thứ tự câu hỏi, đáp án đúng, hai đáp án nhiễu. Mảng areas quy định đích đến của từng khu. Sao tính trong lượt hiện tại, rời trang sẽ bắt đầu lại. Trang đảo không đọc hoặc ghi dữ liệu Supabase. Các trang học đích tiếp tục dùng tài khoản và quyền truy cập như cũ. Nhạc đảo dùng tệp islands.mp3 có sẵn.

# ReadUp Campus 5.0.4

## Âm thanh cho Mochi và Adventure

Nếu web đang ở 5.0.3, giải nén patch vào thư mục có index.html, giữ cấu trúc audio và assets. Đăng lên hosting rồi tải lại bằng Ctrl + F5. Không cần thêm SQL. Với web cũ hơn, dùng full và xem hướng dẫn SQL 5.0.2 bên dưới. Chạy web qua HTTP hoặc HTTPS để tải âm thanh. Trang Nghe-thu.html có thể mở trực tiếp sau khi giải nén.

- Bấm loa trong Phòng của mèo để bật tiếng. Bấm lại để tắt. Mở Chỉnh âm lượng dưới hình mèo để thay đổi âm lượng tổng, tiếng bé, hiệu ứng và nhạc. Thiết lập lưu trên trình duyệt, áp dụng cho cả Adventure. Sau khi tải lại, có thể phải chạm trang lần đầu để trình duyệt cho phát nhạc.
- Chạm bé nhiều lần để nghe luân phiên. Ôm để nghe gừ. Hai nhịp nhai theo cảnh ăn, tiếp đó là tiếng vui. Khi ngủ, bé thở khẽ khoảng 26 giây một lần. Tiếng ngáp và ngủ được tạo từ bản thu gừ đã xử lý. Âm thanh tạm dừng khi tab bị ẩn.
- Mặc đồ, mua hàng, nhận nhiệm vụ, quà chuỗi ngày và lên cấp có tiếng riêng. Nhạc thay đổi theo ngày đêm của căn phòng, cửa hàng và sáu sân chơi. Khi đang chơi Adventure có thể tắt bật loa ngay trên thanh câu hỏi.
- Thay file MP3 cùng tên trong audio/pet, audio/effects hoặc audio/music. Giữ ghi công trong audio/pet/CREDIT.txt và cuối trang nếu sử dụng các bản thu mèo. Không dùng âm thanh từ xa. Các trang bài thi và Dashboard không tự phát âm thanh Pet.

## Lịch sử 5.0.3

## Cập nhật từ 5.0.2

Giải nén gói patch vào thư mục chứa index.html, giữ đường dẫn gồm cả audio/pet và ghi đè các tệp trùng tên. Tải lại bằng Ctrl + F5. Nếu đã cài SQL 5.0.2 thì không cần chạy thêm SQL. Với bản cũ hơn, dùng gói full và chạy SETUP-PET.sql như hướng dẫn bên dưới.

Ở Hôm nay, chạm ô vuông Phòng của mèo để vào phòng. Âm thanh mặc định tắt. Khi bé đang thức, nhấn loa để nghe thử rồi chạm bé hoặc Ôm mèo để nghe lại. Trình duyệt ghi nhớ lựa chọn. Dashboard không phát tiếng.

Bản thu Meow.ogg của Dan Crosby được chuyển sang MP3. Giữ ghi công và giấy phép CC BY-SA 3.0 trong audio/pet/CREDIT.txt và liên kết cuối trang pet.html khi sử dụng bản thu.

## Hướng dẫn phiên bản 5.0.2

## Cập nhật từ 5.0 hoặc 5.0.1

1. Sao lưu web và dữ liệu trước khi cập nhật. Trong SQL Editor của dự án Supabase hiện tại, chạy toàn bộ SETUP-PET.sql trong gói 5.0.2 một lần. Bản tải riêng SETUP-PET-5.0.2.sql có cùng nội dung. Script giữ hồ sơ cũ, thêm trạng thái ngủ, hoạt động, thời gian và cập nhật hàm Pet. Không chạy lại script bản cũ.
2. Với 5.0.1, giải nén gói patch vào thư mục chứa index.html và ghi đè đúng đường dẫn. Nếu dùng 5.0, dùng gói full. Giữ cấu hình riêng nếu từng sửa mã nguồn. Tải lại bằng Ctrl + F5.
3. Mở Dashboard và Phòng mèo trong hai tab cùng tài khoản. Bấm Đi ngủ, tải lại trang rồi bấm Gọi dậy. Bé ngủ đến khi được gọi, không tốn cá hoặc xu. Hãy gọi bé dậy trước khi cho ăn hay thay đồ.
4. Ô ReadUp Pet trong Hôm nay mở thẳng Phòng mèo. Các tương tác ngắn như ôm và thử đồ đồng bộ giữa các tab cùng trình duyệt trên cùng tên miền. Giấc ngủ và trang phục đã lưu đồng bộ qua Supabase Realtime khi kết nối được. Nếu kênh ngắt, trang đang hiển thị kiểm tra lại sau mỗi 20 giây.
5. Giữ nguyên bố cục các ảnh trong image. mochi-closet.webp gồm 4 cột × 3 hàng, mochi-nap.webp và mochi-bare.webp gồm 3 cột × 3 hàng. Bé tạm cất phụ kiện khi ngủ và ăn, đeo lại sau đó. Tai nghe đỏ dành cho diện mạo mặc định.

## Cho ăn

Chọn Cho ăn để dùng một cá và nhận 5 XP khi máy chủ xác nhận. Sau bữa ăn, nút Xem lại trong phòng phát lại cảnh mà không thay đổi tài khoản. Nút này xuất hiện trong ngày đã cho ăn. Chạm lên mèo để lần lượt thấy bé được cưng, háo hức và thư giãn. Tùy chọn giảm chuyển động của thiết bị sẽ rút ngắn cảnh và tắt hiệu ứng vụn cá. Khi ăn, một số phụ kiện tạm ẩn để không che thức ăn.


## ReadUp Pet 5.0

### Cài đặt trên Supabase đang dùng

1. Sao lưu bản web đang chạy. Mở đúng dự án Supabase mà ReadUp 4.6 đang kết nối. Không tạo dự án mới, không nhập khóa quản trị vào website.
2. Trong SQL Editor chọn New query. Sao chép toàn bộ SETUP-PET.sql, chạy Run một lần và kiểm tra không có lỗi. Tệp này chỉ tạo bảng public.readup_pet_v5 và hàm public.readup_pet cùng các quyền liên quan. Không chạy lại SQL các phiên bản trước nếu chúng đã được thiết lập.
3. Giải nén bản vá vào thư mục web 4.6, giữ đúng đường dẫn assets và ghi đè các tệp trùng tên. Đưa web lên máy chủ HTTPS rồi tải lại bằng Ctrl + F5. Nếu đã đổi dự án so với bản 4.6 gốc, đối chiếu URL và khóa công khai trong assets/js/pet.js cùng assets/js/adventure.js với cấu hình đăng nhập trước khi triển khai.
4. Đăng nhập bằng tài khoản học sinh. Trong Góc học tập, chọn ReadUp Pet ngay cạnh Hôm nay. Thử nhận thưởng, đổi tên, mua nơ, chọn Dùng rồi tải lại. Kiểm tra thêm bằng tài khoản thứ hai. Nếu cần quay về 4.6, khôi phục bộ mã cũ và gỡ trang pet.html, giữ nguyên bảng để bảo toàn dữ liệu.

### Chơi và học

- Mèo mặc định tên Mochi, có 50 xu và 3 cá. Chạm tên để đổi. Ôm không giới hạn, cho ăn tối đa 3 lần mỗi ngày, mỗi lần tốn 1 cá và tăng 5 XP. Mỗi 100 XP lên một cấp. Nghỉ học không mất đồ, xu hay cấp độ.
- Chạm hình món đồ để xem thử miễn phí. Chọn giá để mua, xác nhận rồi bấm Dùng. Tủ đồ giữ phụ kiện và đồ phòng. Chỉ mặc một mũ và dùng một màu phòng mỗi lần. Cá là vật phẩm tiêu hao. Xu không có giá trị tiền tệ.
- Mỗi ngày theo giờ Việt Nam, bấm Nhận cho từng nhiệm vụ. Điểm danh nhận 10 xu và 1 cá, cho ăn nhận 5 xu, ôn 10 từ cá nhân nhận 20 xu, hoàn thành một lượt Adventure nhận 25 xu, nộp bài kiểm tra nhận 30 xu. Số XP bằng số xu nhiệm vụ, không gồm thưởng chuỗi. Điểm danh đủ mỗi 7 ngày liên tục nhận thêm 150 xu. Phần chưa nhận sẽ hết hạn lúc 0h.
- Ôn từ được tính theo 10 bản ghi khác nhau trong vocab_words có last_reviewed trong ngày. Bài kiểm tra đọc exam_results.submitted_at của chính học sinh, không tính bài Classroom lưu ở bảng khác. Hai bảng này cần có user_id kiểu UUID và thời gian như ở bản 4.6. Làm mới trang nếu vừa học trên thiết bị khác.
- Adventure ghi nhận khi đến kết quả lượt chơi chính. Nếu mất kết nối, bấm lưu lại nhiệm vụ trước khi rời màn hình. Việc hoàn tất trò chơi do trình duyệt báo, giới hạn thưởng một lần mỗi ngày. Không dùng làm minh chứng thi cử, đổi tiền hoặc xếp hạng chính thức.
- Giá, số dư, quyền sở hữu, hạn mức thưởng và chuỗi ngày do hàm SQL xử lý theo auth.uid(). Bảng bật RLS và chỉ cho tài khoản đọc hồ sơ của chính mình, chặn ghi trực tiếp. Việc xóa tài khoản trong auth.users cũng xóa hồ sơ Pet tương ứng. Hoạt động cần mạng.
- Ảnh image/mascot-support.png dùng chung với phần hỗ trợ, cần giữ bố cục 2 × 2. Phòng và vật phẩm được vẽ trong pet.html và assets/js/pet.js.

## Cập nhật

Sao lưu website. Nếu đang chạy bản 4.6, giải nén gói patch vào thư mục có index.html và ghi đè các tệp trùng tên. Nếu cần bộ mã nguồn đầy đủ, dùng gói full. Giữ nguyên các biến môi trường và cấu hình triển khai. Chạy qua HTTPS, không mở bằng cách bấm đúp tệp HTML. Máy chủ cần phục vụ .mjs với kiểu text/javascript cho PDF.js. Tải lại bằng Ctrl + F5.

## Thay đổi ở bản 4.6

Thanh Góc học tập trên cả 7 trang có mục Ngữ pháp & Từ vựng nằm sau Từ vựng. Trên điện thoại, vuốt ngang thanh menu để xem các mục ở bên phải.

Trên trang chủ, chọn Adventure để xem trước 6 sân chơi. Bấm vào hình nhỏ để đổi cảnh, chọn Vào học ngay để mở danh sách bài. Hình minh họa dùng chung với trò chơi trong image/adventure/0.webp đến 5.webp. Bản vá từ 4.5 giữ nguyên thư mục ảnh, không cần chạy thêm SQL.

## Thay đổi ở bản 4.5

- Nâng từ bản 4.4 đã thiết lập Adventure thì không cần chạy thêm SQL. Gói patch giữ nguyên ảnh trong image/. Nếu có sửa riêng HTML hoặc mã Adventure, hãy đối chiếu các tệp đó trước khi ghi đè.
- Logo, ảnh tài khoản và các nút biểu tượng trên thanh đầu trang dùng khung tròn. Adventure dùng màn hình tải chung với logo ở giữa.
- Chọn Góc học tập (My desk) để về Dashboard. Khi đang chơi, hãy xác nhận nếu muốn kết thúc lượt hiện tại. Chạm ảnh đại diện để mở trang cá nhân hoặc đăng xuất.
- Các câu hỏi trong cùng lượt dùng lại cảnh 3D. Trên màn hình nhỏ, độ phân giải dựng cảnh được giới hạn để giảm tải đồ họa.

## ReadUp Adventure

### Cài đặt

1. Bản 4.4 dùng bảng mới readup_adventures. Trong Supabase của ReadUp, kiểm tra bảng profiles đang có id bằng auth.uid() và quyền role chỉ được sửa bởi người có thẩm quyền. Mở SQL Editor và chạy SETUP-ADVENTURE.sql một lần. Học sinh đăng nhập chỉ được đọc bài đã xuất bản, Admin được quản lý bài. Kiểm tra bằng cả hai loại tài khoản trước khi dùng cho lớp. Không cần chạy lại SETUP-SETS.sql nếu đã tạo bộ từ ở bản 4.3.
2. Triển khai cùng website qua HTTPS. Giữ nguyên đường dẫn assets/vendor/adventure và image/adventure. Không chạy HTML bằng cách nhấp đúp trong ZIP. Hai bài mẫu chạy ngay sau đăng nhập kể cả khi bảng Adventure chưa được thiết lập.
3. Trang mới là adventure.html. Dashboard → Ngữ pháp & Từ vựng sẽ mở trang này thay cho hộp thoại cũ. Dùng biểu tượng mở rộng trên thanh đầu trang để ẩn thanh trình duyệt nếu thiết bị hỗ trợ. Học sinh có thể đọc bài dài, chọn sân chơi, xem lại bài ngay khi đang luyện, xem giải thích và làm lại các câu sai.
4. Cả sáu sân dùng chung câu hỏi và cơ chế chấm. Sân bóng, sàn đấu, vườn hoa, đảo, lâu đài và vũ trụ có phản hồi 3D khác nhau. Thiết bị không dùng được WebGL chuyển sang hình tĩnh và vẫn cập nhật điểm. Các ảnh tĩnh là image/adventure/0.webp đến 5.webp theo thứ tự trên. Cảnh 3D được vẽ bằng assets/js/worlds.js. Ảnh thay thế nên có nền trong suốt, tỉ lệ 800 × 520.
5. Điểm cao của lượt luyện đầy đủ lưu theo tài khoản, bài và phiên bản bài trên trình duyệt. Kho từ cá nhân không dùng bảng kỷ lục này. Tải lại trang khi đang luyện sẽ bắt đầu lại. Điểm tự luyện không gửi vào bảng điểm thi. Đáp án đi kèm bài để chấm trong trình duyệt nên chỉ dùng Adventure để luyện tập.

### Soạn một lần, chơi sáu sân

- Vào Admin → ReadUp Adventure → Tạo bài. Chọn Ngữ pháp hoặc Từ vựng, đặt tên rồi gõ hoặc dán nội dung bài. Có thể bôi đen để định dạng. Dùng H2, H3, Công thức và Danh sách để chia bài dài.
- Bấm HTML để dán mã, chọn Trực quan để quay lại. Xem trước trước khi lưu. Hỗ trợ nội dung như bảng, tiêu đề, hình ảnh HTTPS và liên kết. Trình lọc loại bỏ script, CSS tùy chỉnh, biểu mẫu và iframe. Ví dụ dùng <h2>Present simple</h2><blockquote>He / She / It + V-s/es</blockquote><p>Lan <b>plays</b> tennis every Sunday.</p>
- Bấm Thêm câu. Mỗi bài có từ 1 đến 200 câu. Hỗ trợ một đáp án, nhiều đáp án, đúng/sai, điền từ và Dropdown. Với câu chọn, nhập 2–12 lựa chọn, mỗi dòng một mục rồi đánh dấu đáp án. Với câu điền từ, nhập các cách trả lời được chấp nhận trên từng dòng. Mỗi câu Dropdown có một ô chọn, dùng ___ để chỉ vị trí. Ví dụ “She ___ to school.” với go, goes và going, chọn goes. Có thể thêm lời giải sau mỗi câu.
- Để thử, lưu khi chưa tích Xuất bản rồi chọn Xem trong ngân hàng. Khi sẵn sàng, bấm Sửa, tích Xuất bản và lưu. Bỏ tích và lưu để ẩn bài. Nội dung do người soạn nhập giữ ngôn ngữ gốc khi đổi VI/EN.
- Để nhập hàng loạt, chọn một bộ đã xuất bản cho Vocabulary hoặc cả hai ở mục Nhập từ bộ Vocabulary, bấm Tạo câu điền từ. Các câu được sao chép vào bài để có thể chỉnh riêng. Hãy rà lại dạng từ, nghĩa và lời giải. Thay đổi bộ gốc không ghi đè bài đã soạn.

### Luyện từ ví dụ cá nhân

- Trong Vocabulary hoặc Game Vocab, bấm liên kết luyện câu ví dụ. Cũng có thể chọn Bộ từ tại ReadUp Adventure. Chọn một bộ chung cho Vocabulary hoặc một nhóm tối đa 20 ví dụ trong kho riêng.
- Hệ thống che từ xuất hiện trong câu và lấy đúng dạng chữ vừa che làm đáp án. Ví dụ với study trong “She studies every evening.”, đáp án là studies. Hệ thống nhận biết một số biến thể thông dụng, không tự suy luận mọi dạng bất quy tắc. Câu không nhận diện được sẽ bị bỏ qua. Để chắc chắn tạo được bài, dùng đúng từ gốc trong ví dụ. Các bài này không sửa từ, lịch ôn hay điểm trò chơi cũ.

## Bộ từ dùng chung

1. Trước khi triển khai tính năng bộ từ, chạy SETUP-SETS.sql một lần trong SQL Editor của dự án Supabase. Tệp tạo bảng readup_word_sets và chính sách riêng cho bảng này. Cần bảng profiles hiện có với id trùng auth.uid() và role admin do người có quyền quản lý. Kiểm tra chính sách profiles để bảo đảm học sinh không thể tự sửa role. Không cần chạy lại SETUP-PDF.sql nếu đã thiết lập PDF.
2. Vào Quản trị → Bộ từ → Tạo bộ từ. Chọn Vocabulary, Game Vocab hoặc cả hai. Dán bảng từ Excel hoặc tải tệp TSV / TXT mã hóa UTF-8. Bấm Tải tệp mẫu nếu muốn làm theo mẫu. Mỗi bộ có 5–300 từ không trùng nhau. Mỗi dòng là một từ, dùng phím Tab hoặc dấu | để ngăn cách các cột.
3. Các cột theo thứ tự là Từ, Nghĩa, IPA, Ví dụ, Từ loại, Cụm từ, Ghi chú. Hai cột đầu bắt buộc. Mỗi ví dụ nên chứa chính từ cần học để dùng cho trò điền từ. Chỉ xuống dòng khi chuyển sang từ mới.
4. Tích Xuất bản cho học viên rồi bấm Lưu bộ từ. Chọn bộ đã lưu để sửa hoặc bỏ xuất bản. Kiểm tra bằng tài khoản học sinh trước khi thông báo cho lớp. Bản nháp chỉ dành cho quản trị viên.
5. Ở Vocabulary, bấm một chủ đề, xem trước rồi chọn Thêm và học. Các từ còn thiếu sẽ vào kho cá nhân sau khi xác nhận. Khi từ đã tồn tại, nghĩa của chủ đề dùng trong buổi học, nghĩa trong kho cá nhân vẫn giữ nguyên. Lịch ôn dùng cơ chế cũ. Sửa hoặc bỏ xuất bản bộ từ không xóa bản sao học sinh đã thêm.
6. Ở Game Vocab, chọn bộ từ rồi chọn trò chơi đã mở. Trò chơi sinh câu hỏi từ bộ đó. Chọn Kho cá nhân để quay lại. Chơi bằng bộ chung không thêm từ vào kho và không ghi đè lịch ôn cá nhân. Kỷ lục được lưu riêng cho từng bộ trên trình duyệt. Các trò đang phát triển vẫn giữ trạng thái cũ.

## Trải nghiệm học

- Bấm mèo ở trang chủ để xem Hỏi đáp. Khách có thể xem câu trả lời, gửi email hoặc đăng nhập. Tài khoản đã đăng nhập mở được Hỗ trợ và Đánh giá.
- Trên điện thoại rộng tối đa 767 px, khi làm đề bấm dấu ba chấm cạnh dãy số câu để mở các thao tác. Khi gõ, bấm nút bàn phím có dấu tích để hiện lại thanh điều hướng. Nút nộp bài vẫn có trên đầu trang.
- Khi soạn đề trong Admin, vào phần thêm câu hỏi và bấm Dropdown. Nhập câu, chèn ô chọn, nhập mỗi lựa chọn trên một dòng, chọn đáp án đúng cho từng ô rồi lưu. Có thể dùng chung danh sách hoặc tách theo từng ô như bên Teacher.

## Tài liệu trong Thư viện

1. Vào Quản trị → Quản lý học liệu. Chọn một chủ đề hoặc tạo chủ đề trước rồi quay lại danh sách bài.
2. Bấm Thêm tài liệu, nhập tên, mô tả và chọn Google Docs, liên kết PDF hoặc tệp PDF. Đánh dấu Xuất bản cho học viên khi sẵn sàng rồi lưu. Để trống ô xuất bản nếu muốn giữ bản nháp.
3. Dùng Xem để thử tài liệu. Đăng nhập bằng tài khoản học viên để kiểm tra quyền truy cập qua Thư viện → Tài liệu. Bài tập cũ vẫn nằm trong Thư viện. Tài liệu không được tính điểm.
4. Google Docs cần cấp quyền xem cho người học. Dùng liên kết HTTPS trực tiếp đến PDF có cho phép CORS từ website. Khi nguồn chặn đọc hoặc nhúng, bấm ↗ để mở bản gốc. Chế độ hai trang, cuộn, ảnh thu nhỏ, phóng to và toàn màn hình thuộc trình đọc PDF. Google Docs dùng bản xem trước của Google.

### Chỉ khi cần tải tệp PDF từ máy

Kiểm tra chính sách Storage hiện có rồi chạy SETUP-PDF.sql một lần trong SQL Editor của dự án Supabase. Tệp này tạo kho riêng readup-library và chính sách cho quản trị viên cùng người học đã đăng nhập. Nếu kho đã tồn tại, kiểm tra kho riêng tư, giới hạn dung lượng và loại tệp. Các chính sách cấp quyền rộng sẵn có vẫn có thể ảnh hưởng quyền truy cập. Kiểm tra thử bản nháp và bản xuất bản bằng hai tài khoản trước khi đưa vào sử dụng.

Tối đa 40 MB mỗi tệp, tùy giới hạn dự án. Liên kết ký có hiệu lực 2 giờ, sau đó tải lại trang để đọc tiếp. Khi thay hoặc xóa tài liệu, tệp cũ vẫn còn trong Storage. Chỉ dọn tệp sau khi xác nhận không có tài liệu nào dùng nó. Các liên kết ngoài dùng bảng lml_materials hiện có, không cần chạy SQL Storage. Mục tài liệu dùng token bắt đầu bằng ru-doc- và lưu thông tin nguồn trong questions. Không sửa thủ công token.

## Hướng dẫn và giao diện

Lần đầu vào mục Hôm nay sau khi đóng ảnh chào, hướng dẫn sẽ giới thiệu 9 bước từ Góc học tập đến Hỗ trợ. Có thể bỏ qua và bấm Xem hướng dẫn dưới nhóm phím tắt để xem lại. Trạng thái được lưu riêng theo tài khoản trên trình duyệt. Nội dung Điều khoản và Quyền riêng tư trong assets/js/desk.js là bản mẫu. Hãy duyệt nội dung và địa chỉ liên hệ trước khi công bố.

## Mèo hỗ trợ trên Dashboard

Ở mục Hôm nay, chọn mèo phía trên nút từ điển. Hỗ trợ và Đánh giá ẩn danh hoạt động độc lập. Các nút ở chân Dashboard cũng mở được từng chức năng. Bản nháp được giữ trong trang cho đến khi gửi thành công hoặc tải lại trang.

Hỗ trợ dùng bảng support_tickets hiện có. Mỗi yêu cầu hiển thị câu trả lời mới nhất của Admin. Số đỏ đếm yêu cầu có phản hồi chưa mở. Khi câu trả lời thay đổi, yêu cầu sẽ được đánh dấu mới. Lần đầu sử dụng trên một trình duyệt, phản hồi trước đây cũng được tính là chưa đọc. Dấu đã đọc lưu theo tài khoản trên trình duyệt đó. Việc xóa dữ liệu trình duyệt hoặc dùng máy khác có thể khiến huy hiệu xuất hiện lại.

Nếu đã có Supabase Realtime cho support_tickets, trang lắng nghe thay đổi. Trang cũng kiểm tra lại khi mở hộp thư, khi trở về thẻ và mỗi phút khi thẻ đang hiển thị. Chức năng hỗ trợ không cần thêm SQL. Hãy kiểm tra với hai tài khoản trên môi trường thử để xác nhận quyền xem yêu cầu của từng người.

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

VI và EN thay đổi nhãn giao diện. Nội dung bài học, câu hỏi, tin tức, văn bản trên ảnh và tên riêng giữ theo bản gốc. Các thẻ dùng bảng màu luân phiên theo vị trí. Dải ảnh trang chủ chạy liên tục khi hiển thị, cho phép vuốt hoặc kéo theo cả hai hướng rồi tự chạy tiếp. Cỡ chữ màn hình làm bài trên điện thoại được điều chỉnh trong assets/css/learn.css.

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
| mascot-support.png | Mèo trang chủ, đăng nhập, Dashboard, hướng dẫn, hỗ trợ và đánh giá | PNG vuông trong suốt chia 2 × 2. Trên trái vẫy tay, trên phải ôm thư, dưới trái ôm sao, dưới phải ôm tim. Giữ đúng thứ tự. |
| thong-bao-man-hinh.png | Thông báo sau đăng nhập | PNG trong suốt |
| logo.png | Đầu trang, chân trang, màn hình chờ | Biểu tượng trắng trong suốt 256 × 256, nền đỏ do giao diện tạo |
| favicon.png | Tab trình duyệt, bản in bài thi, trang dữ liệu | 96 × 96, có nền |
| reader.png | Trang chủ, đăng nhập và Dashboard · Mặc định | Mochi đọc sách, 640 × 640, nền trong suốt |
| reader-christmas.webp | Trang chủ, đăng nhập và Dashboard · Giáng sinh | Mochi đọc sách, 640 × 640, nền trong suốt |
| reader-tet.webp | Trang chủ, đăng nhập và Dashboard · Tết Việt Nam | Mochi đọc sách, 640 × 640, nền trong suốt |
| reader-sakura.webp | Trang chủ, đăng nhập và Dashboard · Sakura | Mochi đọc sách, 640 × 640, nền trong suốt |
| reader-beach.webp | Trang chủ, đăng nhập và Dashboard · Summer Beach | Mochi đọc sách, 640 × 640, nền trong suốt |
| reader-halloween.webp | Trang chủ, đăng nhập và Dashboard · Halloween | Mochi đọc sách, 640 × 640, nền trong suốt |
| reader-galaxy.webp | Trang chủ, đăng nhập và Dashboard · Galaxy | Mochi đọc sách, 640 × 640, nền trong suốt |
| reader-midautumn.webp | Trang chủ, đăng nhập và Dashboard · Trung thu Việt Nam | Mochi đọc sách, 640 × 640, nền trong suốt |
| reader-underwater.webp | Trang chủ, đăng nhập và Dashboard · Đại dương | Mochi đọc sách, 640 × 640, nền trong suốt |
| reader-autumn.webp | Trang chủ, đăng nhập và Dashboard · Mùa thu | Mochi đọc sách, 640 × 640, nền trong suốt |
| reader-candy.webp | Trang chủ, đăng nhập và Dashboard · Xứ sở bánh kẹo | Mochi đọc sách, 640 × 640, nền trong suốt |
| reading.png | Minh họa làm bài | Ngang 2:1 |
| dictionary.png | Minh họa tra từ | Ngang 2:1 |
| news.png | Minh họa thông báo | Ngang 2:1 |
| overview.png | Minh họa tổng quan | Ngang 2:1 |
| exam.png | Màn hình vào thi test.html | Ngang 16:9 |
| google-color.svg, facebook-color.svg | Nút đăng nhập | SVG vuông từ nguồn tin cậy |

Các ảnh chụp minh họa giữ nội dung giao diện cũ. Khi cần cập nhật, dùng ảnh đã che thông tin cá nhân. Ảnh bài viết và ảnh đại diện tiếp tục lấy từ dữ liệu người dùng.

## Tùy chỉnh

Màu sắc và bố cục nằm ở assets/css/studio.css. Biểu tượng dùng Bootstrap Icons trong assets/css/icons.css và assets/fonts/icons.woff2. Be Vietnam Pro và giấy phép đi kèm nằm trong assets/fonts/. Mèo và nét trang trí là SVG trong mã. Mở index.html?intro=1 để xem lại màn chào. Tiếng Việt là mặc định cho người chưa chọn ngôn ngữ.
