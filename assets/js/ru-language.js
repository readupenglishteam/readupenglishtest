/* ReadUp lightweight UI language switcher. UI translations only: never translate student answers or course content. */
(function(){
 'use strict';
 const entries = [['Bài Học Mới','Latest lessons'],['Tin Tức & Thông Báo Mới','News & updates'],['Danh Sách Bài Thi','Reading tests'],['Lịch Học & Bài Thi','Study calendar'],['Vào làm bài','Start test'],['Làm tiếp','Resume'],['Không có ghi chú','No notes'],['Lịch Sử & Kết Quả Bài Làm','My results'],['Đọc tiếp','Read more'],['Học Liệu','Materials'],['Bài Tập Của Tôi','My classwork'],['Đọc tiếng Anh.','Read in English.'],['Hiểu sâu hơn.','Go deeper.'],['Học thử ngay','Try a lesson'],['Chọn một từ trong đoạn văn, xem cách đọc và nghĩa của từ, rồi thử trả lời câu hỏi bên dưới.','Choose a word to see its pronunciation and meaning, then try the question below.'],['Học liệu','Materials'],['Lịch sử','History'],['Từ vựng','Vocabulary'],
 ['Bài đăng','Posts'],['Bài đăng mới','Latest posts'],['Xem tất cả','View all'],['Luyện phát âm','Pronunciation practice'],['Thử ngay','Try now'],['Chạm vào từ đỏ, hiểu nghĩa ngay trong câu.','Tap a word in red to see its meaning.'],['Mỗi từ khó đều có phiên âm, nghĩa theo ngữ cảnh bài đọc và collocation đi kèm. Đây là bản dùng thử.','Try this demo to see the pronunciation, meaning and common phrases for each highlighted word.'],['Đọc bài báo thực tế mỗi ngày được tinh chỉnh theo đúng chuẩn cấu trúc đề thi IELTS & TOEIC.','Read news articles adapted for IELTS and TOEIC practice.'],['Tra từ trong ngữ cảnh bài đọc, lưu bộ Collocation chuẩn xác kèm giải thích đáp án chi tiết.','Look up words in context, save phrases and review detailed answers.'],['Theo dõi sự tăng trưởng tốc độ đọc hiểu và Band điểm qua hệ thống báo cáo trực quan.','Track your reading speed and scores over time.'],
["Đọc tin thật.", "Read the news."], ["Học từ mới.", "Learn new words."], ["Luyện đọc tiếng Anh qua những bài báo ngắn. Tra từ ngay trong câu và xem giải thích từng đáp án sau khi làm bài.", "Read short news articles in English. Look up words in context and see each answer explained after practice."], ["Bắt đầu học", "Start learning"], ["Thử tra từ", "Try it out"], ["Bước đột phá", "A major advance"], ["Bài đọc", "Reading"], ["Tin tức tiếng Anh", "News in English"], ["Hiểu nghĩa trong câu", "Meaning in context"], ["Luyện nói từng từ", "Word by word"], ["Xem cách theo dõi", "How tracking works"], ["Hôm nay bạn muốn học gì?", "What will you learn today?"], ["Vào học ngay", "Start learning"], ["Phát âm", "Pronunciation"], ["Tiến độ", "Progress"], ["Tra từ", "Dictionary"],
 ['Điểm quá trình (ĐQT) — chọn từ bất kỳ bài Assignment / Test','Coursework Score – from any Assignment / Test'],['Điểm cuối kỳ (ĐCK) — chọn từ bất kỳ bài Assignment / Test','Final Exam Score – from any Assignment / Test'],
 ['Mỗi bài chỉ thuộc 1 phần (ĐQT hoặc ĐCK). Chỉ những cột được chọn ở đây mới hiện trong bảng điểm của học sinh, và chỉ hiện sau khi bạn tích “Chốt” dưới cột đó trong bảng điểm.','Each assessment belongs to one part only (Coursework or Final Exam). Only columns selected here appear in the student grade table, and only after you tick “Publish” under that column in the gradebook.'],
 ['Hạn nộp bài (ngày + giờ)','Due Date & Time'],['Để trống giờ = hết ngày hôm đó (23:59). Giờ Việt Nam.','Leave the time empty = end of that day (23:59). Vietnam time.'],
 ['Lịch Sử Hoạt Động','Activity History'],
 ['Kiểu hiển thị câu hỏi','Question Display'],['Hiển thị một dải (cuộn xuống)','All questions on one scrolling page'],['Mỗi câu hỏi một trang (bấm Trang tiếp)','One question per page (Next page button)'],
 ['Xin chào!','Hello!'],['Chào mừng đến ReadUp','Welcome to ReadUp'],['Trải nghiệm','Explore'],['Hỏi đáp','FAQ'],
 ['✨ Phiên Bản Mới Nâng Cấp 2026','✨ New & Improved for 2026'],['ĐỌC TIN TỨC - LUYỆN','READ THE NEWS – PRACTISE'],['MỞ RỘNG TỪ VỰNG','BUILD YOUR VOCABULARY'],
 ['Đọc các bài báo thực tế được chọn lọc và biên soạn thành bài Reading ngắn gọn, giúp bạn luyện đọc và ghi nhớ từ vựng trong ngữ cảnh. Trải nghiệm giao diện thi thật chuyên nghiệp, tra cứu từ vựng ngữ cảnh thông minh, chấm điểm tự động kèm giải thích chi tiết từng câu.','Practise reading with short, carefully selected news articles and learn vocabulary in context. Enjoy a realistic exam interface, smart vocabulary lookup, automatic scoring and explanations for every question.'],
 ['Trải Nghiệm Ngay Miễn Phí','Try it for Free'],['Khám Phá Tính Năng ↓','Explore Features ↓'],['🔥 Tính Năng Mới Mắt','🔥 New Features'],['Luyện Phát Âm Chuẩn Xác & Theo Dõi Tiến Bộ','Pronunciation Practice & Progress Tracking'],
 ['Công nghệ nhận diện giọng nói AI giúp học sinh sửa lỗi phát âm tức thì và tự tin hơn trong mỗi bài đọc Tiếng Anh.','AI speech recognition helps learners improve their pronunciation instantly and read English with confidence.'],
 ['Chấm Điểm Chuẩn Xác Từng Từ','Accurate Word-by-Word Scoring'],['Hệ thống tự động phát hiện chính xác từ đọc đúng','The system identifies correctly pronounced words'],['và từ phát âm chưa chuẩn','and words that need improvement'],['(Xanh)','(Green)'],['(Đỏ)','(Red)'],
 ['Biểu Đồ Trực Quan Tiến Bộ','Visual Progress Charts'],['Tự động lưu lịch sử thực hành, vẽ biểu đồ đường theo dõi chỉ số % cải thiện qua từng ngày.','Automatically save practice history and track daily improvement using clear progress charts.'],['Kho Câu Mẫu Đa Dạng','Diverse Practice Sentences'],['Thầy cô/Admin cập nhật linh hoạt các cụm từ quan trọng bám sát theo nội dung bài học trên lớp.','Teachers and admins can update useful expressions aligned with classroom lessons.'],
 ['🚀 Trải Nghiệm Ngay Trên Dashboard','🚀 Try It on Your Dashboard'],['Giao diện xem trước Luyện Phát Âm','Pronunciation Practice Preview'],['Mục tiêu đọc:','Reading target:'],['85% Đúng','85% Correct'],['Biểu đồ tiến bộ:','Progress chart:'],['📈 Tăng 30%','📈 Up 30%'],['Đồ thị minh họa điểm số qua 10 lượt đọc gần nhất','Illustration of your scores over the last 10 attempts'],
 ['✨ Trải Nghệm Tương Tác Trực Tiếp','✨ Try the Interactive Demo'],['Tính Năng Tra Từ In-Context','In-Context Dictionary Lookup'],['Rê chuột hoặc chạm vào các từ tô đỏ bên dưới để trải nghiệm khả năng dịch từ ngữ cảnh thông minh','Hover over or tap a red word below to see its meaning in context.'],
 ['👉 Bước đột phá, phát minh quan trọng.','👉 A major breakthrough or important discovery.'],['👉 Chưa từng có tiền lệ, vô tiền khoáng hậu.','👉 Never seen or done before.'],['👉 Năng suất, hiệu suất lao động.','👉 Productivity or work efficiency.'],['💡 Mẹo: Rê chuột vào các từ tô đỏ để trải nghiệm','💡 Tip: Hover over the red words to try it.'],
 ['Với phương châm','Our motto'],['Đọc bài báo thực tế mỗi ngày được tinh chỉnh theo đúng chuẩn cấu trúc đề thi IELTS & TOEIC.','Read real-world news articles every day, adapted to IELTS and TOEIC reading formats.'],['Cập nhật tin tức mới','Fresh news updates'],['Giải Thích Chi Tiết','Detailed explanations'],['Chấm Điểm Tức Thì','Instant scoring'],['Hỗ Trợ Trực Tuyến','Online Support'],
 ['🧭 Bên Trong Dashboard','🧭 Inside Your Dashboard'],['Mọi Công Cụ Học Tập Trong Một Nơi','All Your Learning Tools in One Place'],['Chỉ cần đăng nhập một lần, học viên có đầy đủ lịch học, bài thi, luyện nói, luyện phát âm và thi đấu cùng bạn bè.','One login gives students access to their class schedule, reading exams, speaking and pronunciation practice, and live challenges with friends.'],
 ['Lịch Học & Bài Thi','Class Schedule & Exams'],['Xem bài thi và thông báo của từng ngày ngay trên lịch tháng, bấm vào ngày để xem chi tiết.','Browse upcoming reading exams and notices on the monthly calendar and select a day for details.'],['Trò chuyện bằng tiếng Anh với trợ lý AI và nhận góp ý ngay trong lúc luyện nói.','Speak with an AI assistant in English and receive feedback as you practise.'],
 ['Luyện Phát Âm','Pronunciation Practice'],['Từ đọc đúng tô xanh, từ chưa chuẩn tô đỏ, kèm biểu đồ tiến bộ.','Correct words are marked in green; words needing improvement are red, with progress charts.'],['Luyện Tập Cùng Bạn Bè','Practise with Friends'],['Tạo phòng thi đấu, gửi mã cho bạn bè và cùng làm một bài theo thời gian thực. Ai nhanh và đúng hơn sẽ lên bảng xếp hạng.','Create a challenge room, invite your friends and take the same test together in real time. Earn a place on the leaderboard by answering quickly and accurately.'],
 ['🔑 Mã phòng:','🔑 Room code:'],['Danh Sách Bài Thi','Exams'],['Kho bài Reading chia trang gọn gàng, chọn bài là làm ngay.','Browse organised reading tests and start whenever you are ready.'],['Lịch Sử & Kết Quả','History & Results'],['Xem lại điểm số và lời giải thích của mọi bài đã làm.','Review your scores and explanations for completed tests.'],['Tin Tức & Thông Báo','News & Notices'],['Thầy cô đăng thông báo, học viên đọc ngay trên dashboard.','Teachers publish announcements directly to your dashboard.'],['Tạo yêu cầu hỗ trợ, nhận mã theo dõi riêng và kiểm tra tình trạng xử lý bất cứ lúc nào.','Submit a support request, receive a tracking code and follow its status.'],['Khảo Sát Trải Nghiệm','Experience Survey'],['Gửi đánh giá ẩn danh về giao diện và trải nghiệm, không cần nêu tên.','Share anonymous feedback about the interface and your experience.'],['Vào Dashboard Ngay →','Go to Dashboard →'],
 ['Tại Sao Nên Chọn ReadUp English?','Why Choose ReadUp English?'],['Công cụ học tập thiết kế riêng cho học viên luyện thi IELTS Reading.','Learning tools built specifically for IELTS Reading preparation.'],['Giao Diện Thi Chuẩn IELTS','Realistic IELTS Exam Interface'],['Hỗ trợ Highlight văn bản, đồng hồ đếm ngược tự động nộp bài và tích hợp bộ công cụ hỗ trợ mượt mà trên cả PC lẫn Điện thoại.','Highlight text, track your time and submit automatically, with a smooth experience on desktop and mobile.'],['Từ Vựng In-Context & Collocation','Vocabulary in Context & Collocations'],['Không chỉ có nghĩa từ, hệ thống cung cấp IPA chuẩn, giải nghĩa chuẩn ngữ cảnh bài đọc và cụm từ đắt giá giúp tăng vốn từ Writing/Speaking.','Beyond definitions, you get IPA pronunciation, context-aware meanings and useful expressions for writing and speaking.'],['Hỗ Trợ & Khảo Sát Nhanh Chóng','Fast Support & Feedback'],['Hệ thống Ticket hỗ trợ trực tuyến có mã theo dõi riêng và mục Khảo sát đánh giá giúp cộng đồng đóng góp cải thiện nền tảng liên tục.','Online support tickets have unique tracking codes, and surveys help us keep improving the platform.'],
 ['Giao Diện Thực Tế','Realistic Interface'],['Trải nghiệm không gian làm bài hiện đại, tối ưu cho máy tính và thiết bị di động','Enjoy a modern test environment optimised for desktop and mobile.'],['Giao Diện Thi Chuẩn Máy Tính/Điện thoại','Exam Interface for Desktop & Mobile'],['Hỗ trợ chia đôi màn hình đọc - trả lời câu hỏi mượt mà, đồng hồ đếm ngược tự động.','Split-screen reading and answering with a built-in countdown timer.'],['Tin Tức & Thông Báo Mới','Latest News & Notices'],['Cập nhật những tin tức, thông báo và nội dung mới nhất từ ReadUp English.','Stay up to date with the latest ReadUp English news and announcements.'],['Tra Từ Vựng In-Context & Highlight','In-Context Lookup & Highlighting'],['Bấm tra từ trực tiếp trong bài đọc, lưu từ vựng đắt giá kèm phiên âm IPA chuẩn xác.','Look up words in your reading passages and save useful vocabulary with IPA pronunciation.'],['Giao diện trực quan – Thao tác dễ dàng','Intuitive & Easy to Use'],['ReadUp English được thiết kế với giao diện đơn giản, rõ ràng và thân thiện với người dùng. Các chức năng được bố trí khoa học, giúp người học dễ dàng tìm kiếm và thực hiện các thao tác cần thiết.','ReadUp English has a clear, friendly interface, with tools organised so learners can quickly find what they need.'],
 ['Chủ Đề & Từ Khóa Nổi Bật','Featured Topics & Keywords'],['Lan tỏa tinh thần tự học IELTS Reading hiệu quả cùng cộng đồng ReadUp English','Build your IELTS Reading skills with the ReadUp English community.'],['Câu Hỏi Thường Gặp','Frequently Asked Questions'],['Những điều học viên hay hỏi trước khi bắt đầu','Common questions before getting started'],['ReadUp English dành cho ai?','Who is ReadUp English for?'],['Dành cho học viên luyện IELTS Reading và những ai muốn mở rộng vốn từ vựng qua các bài báo thực tế.','For IELTS Reading learners and anyone who wants to build vocabulary through real news articles.'],['Tôi dùng được trên điện thoại không?','Can I use it on my phone?'],['Được. Giao diện làm bài, tra từ và dashboard đều hiển thị tốt trên cả máy tính và điện thoại.','Yes. Tests, the dictionary and dashboard work on both desktop and mobile.'],['Luyện phát âm cần chuẩn bị gì?','What do I need for pronunciation practice?'],['Bạn chỉ cần có micro và cho phép trình duyệt truy cập micro khi được hỏi.','You only need a microphone and permission for the browser to access it.'],['Tôi gặp lỗi thì liên hệ thế nào?','How can I get support?'],['Mở mục Hỗ trợ trực tuyến trong dashboard để tạo yêu cầu và theo dõi bằng mã riêng, hoặc gửi email về readupenglish.team@gmail.com.','Open Online Support on your dashboard to submit and track a request, or email readupenglish.team@gmail.com.'],['Bắt Đầu Bài Đọc Đầu Tiên Hôm Nay','Start Your First Reading Today'],['Đăng nhập và làm ngay một bài Reading chỉ trong vài phút.','Log in and complete your first reading in just a few minutes.'],['Vào Luyện Tập 🚀','Start Practising 🚀'],
 ['Nền tảng luyện thi IELTS Reading thông minh, tối ưu hóa vốn từ vựng theo ngữ cảnh.','Smart IELTS Reading practice with vocabulary in context.'],['ReadUp English © 2026 - Nền tảng luyện thi IELTS Reading thông minh.','ReadUp English © 2026 – Smart IELTS Reading practice.'],['Quản Trị Admin','Admin Panel'],['Bài Đăng','Posts'],['Bấm để bỏ qua','Click to skip'],
 ['Trang chủ Dashboard','Dashboard Home'],['Bài Học (Post)','Lessons (Posts)'],['Bài Học','Lessons'],['Bài học','Lesson'],['Bài Tập','Assignments'],['Danh Sách Bài Tập','Assignments'],['Bài Tập —','Assignments —'],['Sổ tay','Notebook'],['Sổ Tay Từ Vựng','Vocabulary Notebook'],['Chuyển nhanh tới mục','Quick Navigation'],['Điều hướng chính','Main Navigation'],['Trong trang này','On This Page'],['Trang cá nhân','Profile'],['Sáng/Tối','Light / Dark'],['Đăng xuất','Log Out'],['Đăng nhập','Log In'],['Đăng ký','Sign Up'],['Trang chủ','Home'],['Thoát','Exit'],['Xem tất cả','View All'],['Xem ngay','View Now'],['Xem thử','Preview'],['Chi tiết','Details'],['Làm mới','Refresh'],['Lưu','Save'],['Hủy','Cancel'],['Đóng','Close'],['Quay lại','Back'],['Tiếp theo','Next'],['Nộp Bài','Submit'],['Nộp bài','Submit'],['Điểm:','Score:'],['Mật khẩu','Password'],['Họ và tên','Full Name'],['Tiêu đề','Title'],['Nội dung','Content'],['Mã lớp:','Class Code:'],['Mã lớp (*)','Class Code (*)'],['Lịch ReadUp','ReadUp Calendar'],['Lớp Học Của Tôi','My Classes'],['Lịch Học Của Tôi','My Class Schedule'],['Quản Lý Điểm','Grade Management'],['Kết Quả Học Tập','Learning Results'],['Chọn Lớp Học','Select a Class'],['Chọn lớp:','Select Class:'],['Danh Sách Học Sinh (','Student List ('],['Hỗ trợ Trực tuyến','Online Support'],['Gửi Yêu Cầu','Submit Request'],['Gửi Yêu Cầu Hỗ Trợ','Submit a Support Request'],['Gửi Đánh Giá','Send Feedback'],['Không có thông báo nào.','No notifications yet.'],['Đang tải...','Loading...'],['Đang tải dữ liệu...','Loading data...'],['Đang tải thông báo...','Loading announcements...'],['Đang tải bài học...','Loading lessons...'],['Đang tải bài tập...','Loading assignments...'],['Đang tải bài thi...','Loading tests...'],['Đang kiểm tra phiên đăng nhập...','Checking your session...'],['Đang tải tài liệu...','Loading materials...'],['Danh Sách Bài Thi Reading','Reading Tests'],['Tin Tức & Thông Báo Mới','News & Announcements'],['Lịch Sử & Kết Quả Bài Làm','Submission History & Results'],['Luyện Phát Âm & Biểu Đồ Tiến Bộ','Pronunciation & Progress'],['Sổ Tay','Notebook'],['Từ vựng','Vocabulary'],['Tra cứu','Look up'],['Tra từ','Look up'],['Dịch','Translate'],['Ghi chú','Note'],['Xóa','Delete'],['Thêm','Add'],['Sao chép','Copy'],['Câu hỏi','Question'],['Đáp án','Answer'],['Điểm','Points'],['Tất cả','All'],['Kết quả','Results'],['Vào Học Ngay','Start Learning'],['Làm bài tập & luyện tập mỗi ngày','Complete assignments and practise every day'],['Phòng học từ vựng cá nhân thông minh','My Smart Vocabulary Space'],['Xem trang Học Sinh','Student View'],['Giáo viên','Teacher'],['Giáo viên phụ trách','Assistant Teacher'],['Tạo bài tập mới','Create Assignment'],['+ Tạo bài tập mới','+ Create Assignment'],['+ Tạo lớp','+ Create Class'],['Quay lại danh sách bài học','Back to Lessons'],['Quay lại danh sách bài tập','Back to Assignments'],['Đổi mật khẩu ngay','Change Password Now'],['Bấm để nói','Tap to Speak'],['Tạo gợi ý trả lời','Generate Answer Suggestions'],['Gợi ý IPA / Nghĩa của từ','IPA / Word Meaning'],['Tính năng nhóm','Group Features'],['Phòng thi đấu','Challenge Room'],['Đang tải danh sách lớp...','Loading classes...'],['Đã xuất bản','Published'],['Đã quá hạn','Overdue'],['Sửa','Edit'],['Gửi','Send'],['Xem bài','Open Lesson'],['Tiếng Anh','English'],['Tiếng Việt','Vietnamese'],
 ];
 const more=[
 ['Chào mừng sinh viên','Welcome, student'],['Đăng Nhập','Log In'],['Đăng Ký','Sign Up'],['Họ và Tên','Full Name'],['Ngày sinh:','Date of Birth:'],['Số điện thoại:','Phone Number:'],['Đăng nhập bằng Google','Sign in with Google'],['Đăng nhập bằng Facebook','Sign in with Facebook'],
 ['Về Dashboard','Back to Dashboard'],['Luyện Phát Âm & Tiến Bộ','Pronunciation & Progress'],['Tin Tức & Thông Báo Mới','Latest News & Announcements'],['Bài Học Mới','New Lessons'],['Tháng --, ----','Month --, ----'],['Chi tiết ngày: --/--/----','Selected Date: --/--/----'],['Lịch Sử Phòng Đấu','Challenge Room History'],['10 lần gần nhất','Last 10 Attempts'],['Bài Luyện Tập','Practice Sentence'],['Chọn câu luyện tập:','Select a practice sentence:'],['-- Đang tải câu mẫu... --','-- Loading sentences... --'],['Câu Mục Tiêu','Target Sentence'],['Hãy chọn câu ở trên để bắt đầu!','Choose a sentence above to begin!'],['Phân tích phát âm:','Pronunciation Analysis:'],['CÓ PHÒNG HỌC','CLASS ROOM AVAILABLE'],['Thứ trong tuần','Days of the Week'],['Có buổi học','Class Scheduled'],['Có yêu cầu chờ duyệt','Pending Request'],['Tạm ngưng học','Class Suspended'],['Về hôm nay','Today'],
 ['Bạn có yêu cầu cần xử lý.','You have a request to review.'],['Giáo viên phụ trách (role=assistant) không được tạo lớp -> ẩn cả form này','Assistant teachers cannot create classes'],['Bạn đang đăng nhập với vai trò','You are signed in as'],['— chỉ có thể xem lịch học và thêm bài tập cho các lớp được phân công, không tạo/sửa lớp hay quản lý học sinh.','— You can view schedules and add assignments for your assigned classes, but cannot create or manage classes or students.'],['Tiêu đề lớp (*)','Class Title (*)'],['Thông tin thêm (không bắt buộc)','Additional Information (Optional)'],['-- Chọn lớp để quản lý bài tập --','-- Select a Class to Manage Assignments --'],['-- Chọn lớp để xem bảng điểm --','-- Select a Class to View Grades --'],['Cách tính điểm','Grading Formula'],['Tải lại','Reload'],['Xuất Excel','Export Excel'],['Hãy chọn một lớp ở trên để xem bài tập.','Select a class above to view its assignments.'],['Hãy chọn một lớp ở trên để xem bảng điểm.','Select a class above to view grades.'],['Phân bố xếp loại','Grade Distribution'],['Điểm trung bình theo cột','Average Score by Column'],['Quản Lý Lớp:','Manage Class:'],['Điểm Danh:','Attendance:'],['Điểm quá trình (ĐQT) — lấy từ các bài Assignment','Coursework Score – from Assignments'],['Điểm cuối kỳ (ĐCK) — lấy từ các bài ở chế độ Test','Final Exam Score – from Tests'],['Bài chưa làm tính 0 điểm (bỏ tích: bỏ qua bài đó khi tính trung bình)','Count Missing Work as Zero (uncheck to exclude)'],['Lưu cách tính','Save Grading Formula'],['Cấp VIP ở lớp này','Grant VIP in This Class'],['Thêm vào lớp (không tạo tài khoản mới)','Add to Class (Existing Account)'],['Tạo học sinh mới','Create New Student'],['Thêm học sinh đã có tài khoản','Add Existing Student'],['Tạo tài khoản & thêm vào lớp','Create Account & Add to Class'],['Giáo Viên Phụ Trách Lớp Này','Class Assistant Teachers'],['Tạo tài khoản mới','Create New Account'],['Thêm đã có tài khoản','Add Existing Account'],['Tạo tài khoản & gán vào lớp','Create Account & Assign to Class'],['Gán vào lớp (không tạo tài khoản mới)','Assign Existing Account to Class'],['Lịch Học:','Class Schedule:'],['Tải lịch học từ file Excel','Import Schedule from Excel'],['Thêm 1 buổi học thủ công','Add a Class Session Manually'],['Thêm buổi học','Add Session'],['Yêu Cầu Chờ Duyệt','Pending Requests'],['Hỗ Trợ Buổi Học','Class Session Support'],['Lịch Sử Thay Đổi','Change History'],
 ['Tạo Bài Thi','Create Reading Test'],['Đăng Bài Học','Publish Lesson'],['Quản Lý Bài Thi Reading','Manage Reading Tests'],['Phổ Điểm & Bảng Điểm Học Sinh','Score Distribution & Student Grades'],['Chọn bài thi để xem...','Select a test to view...'],['Danh Sách Sinh Viên Đã Nộp Bài','Submitted Students'],['Họ và Tên','Full Name'],['0 bài','0 Items'],['0 lớp','0 Classes'],['Tất cả bài thi','All Reading Tests'],['Thêm câu hỏi','Add Question'],['Nội dung câu hỏi','Question Content'],['NỘI DUNG CÂU HỎI','QUESTION CONTENT'],['Tự luận','Essay'],['Trắc nghiệm 1 đáp án','Single Choice'],['Trắc nghiệm nhiều đáp án','Multiple Choice'],['Điền khuyết','Fill in the Blanks'],['Xem dạng đề thi','Question Paper'],['Xem dạng đáp án','Answer Key'],['Trực quan','Visual Editor'],['Các lựa chọn','Answer Options'],['Lựa chọn đúng','Correct Option'],['Xem nhanh','Quick Preview'],['Xuất bản','Publish'],['Công khai','Public'],['Tải ảnh lên','Upload Image'],
 ['Quay lại danh sách bài học','Back to Lessons'],['In bài đăng','Print Post'],['Bài viết mới nhất','Latest Posts'],['Mạng xã hội','Social Media'],['Gặp sự cố khi làm bài hoặc cần giải đáp thắc mắc? Đội ngũ ReadUp luôn sẵn sàng hỗ trợ bạn.','Need help with an assignment or have a question? The ReadUp team is here to help.'],['Khảo Sát & Góp Ý','Survey & Feedback'],['Đánh giá của bạn giúp ReadUp English cải thiện chất lượng bộ đề và giao diện ngày một tốt hơn.','Your feedback helps us improve the reading tests and user experience.'],['Đánh Giá Trải Nghiệm Website','Review Your Website Experience'],['Tạo yêu cầu hỗ trợ mới','Create a Support Request'],['Kiểm tra tình trạng yêu cầu','Check Request Status'],['Tạo Yêu Cầu Hỗ Trợ Mới','New Support Request'],['Email liên hệ','Contact Email'],['Tiêu đề cần hỗ trợ','Support Request Title'],['Nội dung chi tiết','Detailed Description'],['Lịch Sử Yêu Cầu Hỗ Trợ','Support Request History'],['Đánh giá ẩn danh (không yêu cầu tài khoản).','Anonymous feedback (no account required).'],['1. Giao diện website dễ nhìn, dễ thao tác?','1. Is the website easy to use?'],['2. Nội dung đề thi & giải thích chi tiết?','2. Are tests and explanations helpful?'],['3. Tốc độ tải bài & độ ổn định?','3. How is the loading speed and reliability?'],['Góp ý bổ sung / Báo lỗi / Đề xuất tính năng','Additional Feedback / Report a Bug / Feature Request'],
 ['Học Từ Mới','Learn New Words'],['Ôn Tập Hôm Nay','Review Today'],['Thêm Từ Vựng','Add Vocabulary'],['Kho Từ Vựng & Tìm Kiếm','Vocabulary Library & Search'],['Danh sách từ vựng đã lưu','Saved Vocabulary'],['Phòng học từ vựng cá nhân thông minh','My Smart Vocabulary Space'],['Từ vựng sẽ tự động render vào đây','Saved words will appear here'],['Từ khóa','Keywords'],['Tìm kiếm từ vựng','Search Vocabulary'],['Chưa có từ vựng nào','No Vocabulary Yet'],['Tra cứu từ vựng','Vocabulary Lookup'],
 ['Hồ Sơ Học Viên','Student Profile'],['Quản lý thông tin tài khoản, cập nhật email và đổi mật khẩu','Manage your account, update your email and change your password'],['Học sinh ReadUp','ReadUp Student'],['Thông tin cá nhân','Personal Information'],['Chỉnh sửa hồ sơ','Edit Profile'],['Đổi mật khẩu','Change Password'],['Mật khẩu mới','New Password'],['Xác nhận mật khẩu','Confirm Password'],['Cập nhật','Update'],['Lưu thay đổi','Save Changes'],['Chọn ảnh','Choose Photo'],['Tên hiển thị','Display Name'],
 ['Nhóm Học Tập','Study Groups'],['0 Phòng','0 Rooms'],['Tạo Phòng','Create Room'],['Quét QR / Mã','Scan QR / Code'],['Đang tải danh sách phòng...','Loading rooms...'],['Chọn một phòng để bắt đầu','Select a room to start'],['Tên phòng','Room Name'],['Mã phòng','Room Code'],['Phòng đang mở','Open Room'],['Chia sẻ mã phòng','Share Room Code'],['Vào phòng','Join Room'],['Rời phòng','Leave Room'],['Bắt đầu','Start'],['Kết thúc','Finish'],['Nhóm của tôi','My Groups'],['Thành viên','Members'],['Mời bạn bè','Invite Friends'],
 ['Chủ đề','Topics'],['Bài mới','New Lessons'],['Chủ đề này chưa có bài nào.','No lessons in this topic yet.'],['Lịch Sử Điểm Làm Bài','Submission Score History'],['Bài tập','Assignments'],['Quản lý điểm','Grade Management'],['Chủ đề (hiển thị ở thanh bên trái của trang LML)','Topic (displayed in the LML sidebar)'],['Thêm chủ đề','Add Topic'],['Tạo bài tập mới','Create New Assignment'],['Cảnh báo 0/3','Warnings 0/3'],
 ['Tô Vàng','Highlight Yellow'],['Tô Xanh','Highlight Green'],['Xóa Tô','Remove Highlight'],['Liên hệ nâng cấp VIP','Contact Us About VIP'],['Tính năng dành cho tài khoản VIP','VIP Feature'],['Bạn chưa tham gia lớp học nào. Hãy liên hệ giáo viên để được thêm vào lớp nhé!','You have not joined any classes yet. Please ask your teacher to add you.'],['← Chọn lớp khác','← Select Another Class'],['← Quay lại danh sách bài tập','← Back to Assignments'],['Bài làm của bạn','Your Submission'],['Bài có câu tự luận — giáo viên sẽ chấm và cập nhật điểm sau.','Essay questions will be graded by your teacher.'],['Lưu chỉnh sửa','Save Changes'],['-- Chọn lớp để xem kết quả học tập --','-- Select a Class to View Results --'],
 ['ReadUp English - Nền Tảng Luyện Reading Thông Minh','ReadUp English – Smart Reading Practice'],['ReadUp English - Bài Tập','ReadUp English – Assignments'],['ReadUp English - Bài Học','ReadUp English – Lessons'],['ReadUp English - Quản Lý Lớp Học (Giáo Viên)','ReadUp English – Teacher Dashboard']
 ];
 entries.push(...more);

 const finalLabels=[
 ['0 bài làm','0 Submissions'],['CHỌN PART','SELECT PART'],['Part 1 (Ngắn gọn, tự nhiên)','Part 1 (Short, Natural Answers)'],['Part 2 (Kể chuyện / Cue Card)','Part 2 (Storytelling / Cue Card)'],['Part 3 (Thảo luận sâu / Lý thuyết)','Part 3 (In-Depth Discussion)'],['MỤC TIÊU BAND','TARGET BAND'],['Band 3.0 - 4.0 (Cơ bản)','Band 3.0–4.0 (Beginner)'],['Band 4.0 - 5.0 (Sơ trung cấp)','Band 4.0–5.0 (Pre-Intermediate)'],['Band 5.0 - 6.0 (Trung cấp)','Band 5.0–6.0 (Intermediate)'],['Band 6.0 - 7.0 (Khá)','Band 6.0–7.0 (Upper Intermediate)'],['Band 7.0 - 8.0 (Giỏi)','Band 7.0–8.0 (Advanced)'],['Band 8.0+ (Xuất sắc)','Band 8.0+ (Excellent)'],['CHỦ ĐỀ LỚN (TOPIC)','MAIN TOPIC'],['CÂU HỎI HOẶC YÊU CẦU','QUESTION OR PROMPT'],['Lịch Sử & Tiến Bộ','History & Progress'],['Tạo phòng thi đấu tốc độ hoặc cày bài nhóm chung Token real-time','Create a timed challenge room or study together using a live room token.'],['Tạo Phòng Thi Đấu','Create Challenge Room'],['Nhập Mã Phòng','Enter Room Code'],['Hiển thị lại khung làm bài','Show Answer Panel'],['PHÒNG TRỰC TIẾP:','LIVE ROOM:'],['Lưu Phòng','Save Room'],['Xóa Phòng','Delete Room'],['Ẩn Khung','Hide Panel'],['Tiến Độ / Xếp Hạng','Progress / Rankings'],['Trò Chuyện Trong Phòng','Room Chat'],['Chuỗi Ngày Học','Learning Streak'],['ngày liên tiếp','consecutive days'],['Giữ lửa','Keep Your Streak'],['Cứu chuỗi (2 câu IPA)','Save Your Streak (2 IPA Questions)'],['Tổng Tích Lũy','Total Earned'],
 ['Ngày sinh','Date of Birth'],['Điểm số','Score'],['Thời gian làm','Time Taken'],['Ngày nộp','Submitted On'],['Vui lòng chọn bài thi ở danh sách trên.','Please select a test above.'],['Quản Lý Tin Tức & Thông Báo','Manage News & Announcements'],['Tiêu đề thông báo','Announcement Title'],['Ảnh nền / ảnh minh họa thông báo','Announcement Background / Image'],['Nhấn vào đây rồi Ctrl+V','Click Here and Press Ctrl+V'],['Dán ảnh hoặc PNG base64; có thể kéo-thả hay dán URL HTTPS (nếu được phép).','Paste an image or PNG base64; drag and drop or paste an HTTPS URL when supported.'],['Xóa ảnh','Remove Image'],['Ảnh sẽ được chuyển thành PNG base64, không cần ImgBB.','Image will be converted to PNG base64. No ImgBB required.'],['Nội dung thông báo','Announcement Content'],['Soạn kiểu Word','Rich Text Editor'],['Dán thẳng từ Word hoặc bấm "Nhập file .docx". Khi đăng, nội dung tự lưu theo dạng JSON mà trang học sinh đọc được.','Paste from Word or import a .docx file. The published content is saved in a format students can read.'],['Đăng Thông Báo','Publish Announcement'],['Làm mới form','Reset Form'],['Quản Lý Bài Học (Post)','Manage Lessons (Posts)'],['Mở trang Post','Open Posts'],['Tiêu đề bài học','Lesson Title'],['Đường dẫn:','Link:'],['Ảnh bìa bài học (hiện ở danh sách)','Lesson Cover Image (shown in listings)'],['Dán ảnh / PNG base64, kéo-thả hoặc dán link ảnh.','Paste an image / PNG base64, drag and drop, or paste a URL.'],['Ảnh được chuyển thành PNG base64, không cần ImgBB.','Images become PNG base64; ImgBB is not required.'],['Mô tả ngắn (để trống = tự lấy từ nội dung)','Short Description (leave blank to generate from content)'],['Nội dung bài học','Lesson Content'],['</> Mã HTML','</> HTML Code'],['Chấm điểm','Grade'],['Kết quả chấm điểm','Grading Results'],['Thời lượng','Duration'],['Thêm mới','Add New'],['Điểm tối đa','Maximum Points'],['Chưa có dữ liệu','No Data Yet'],['Danh sách bài thi','Test List'],['Câu','Question'],['Tùy chọn','Options'],['Ảnh bìa','Cover Image'],['Nội dung bài','Lesson Body'],['Dán ảnh','Paste Image'],['Mô tả','Description'],
 ['Đang tải lớp học...','Loading classes...'],['Đang tải lịch học...','Loading class schedule...'],['Tổng hợp lịch học của tất cả các lớp bạn phụ trách. Bấm vào 1 ngày để xem chi tiết, hoặc gửi yêu cầu tạm ngưng buổi học đó.','All schedules for your assigned classes. Select a date for details or request a session suspension.'],['© 2026 ReadUp English. All rights reserved. — Khu vực dành cho Giáo Viên','© 2026 ReadUp English. All rights reserved. — Teacher Area'],['P · Present — Có mặt','P · Present'],['L · Late — Muộn','L · Late'],['E · Excused — Nghỉ có phép','E · Excused'],['A · Absent — Nghỉ không phép','A · Absent'],['Cách tính điểm:','Grading Formula:'],['Tất cả bài Assignment (cộng lại chia số bài — bài mới tạo tự được tính)','All Assignments (average score, including new ones automatically)'],['Chỉ chọn một số bài:','Select Specific Assignments:'],['Tính cả điểm chuyên cần (số buổi có mặt / tổng buổi × 10) như một cột trong ĐQT','Include attendance (sessions attended / total × 10) as part of coursework'],['Tất cả bài Test (cộng lại chia số bài)','All Tests (average score)'],['Điểm tổng kết = Điểm danh × % + ĐQT × % + ĐCK × %','Final Grade = Attendance × % + Coursework × % + Final Exam × %'],['(điểm danh tự tính từ số buổi, quy về thang 10; ĐCK tự bù cho đủ 100%)','(attendance is calculated out of 10; final exam weight fills the remaining percentage)'],['— chia sẻ mã này cho học sinh nếu cần.','— Share this code with students when needed.'],['Cấp quyền VIP ngay (học sinh làm được bài tập luôn, khỏi cần đổi tay trong Supabase)','Grant VIP Access Immediately (no manual Supabase changes needed)'],['Dùng khi học sinh CHƯA từng có tài khoản ReadUp nào. Học sinh dùng đúng Email + Mật khẩu này để đăng nhập, sau đó tự đổi mật khẩu trong trang Hồ sơ cá nhân.','Use this for students without a ReadUp account. They sign in using the provided email/password and then change their password in Profile.'],['Danh Sách Buổi Học (','Class Sessions ('],['Yêu Cầu Chờ Duyệt','Pending Requests'],['Chọn P / L / E / A ở từng ô — hệ thống lưu ngay. Bấm nút','Choose P/L/E/A for each cell. Changes are saved immediately. Press the button'],['trên đầu cột để lọc / sắp xếp.','in the column header to sort or filter.'],['trên đầu cột ngày để đánh dấu P cho những bạn chưa điểm danh. Chọn “·” để xóa. Nút','at the top of a date column to mark unrecorded students present. Select “·” to clear. Button'],['để chốt buổi — sau khi chốt học sinh mới thấy trạng thái và chỉ','to finalise a session; students can see the status only after it is finalised and only'],['mới sửa/mở chốt được.','can edit or reopen the finalised session.'],
 ['Đây là mật khẩu ban đầu do giáo viên/admin cấp. Vì lý do bảo mật, vui lòng đổi mật khẩu mới trước khi tiếp tục.','This is the temporary password provided by your teacher or admin. For security, please change it before continuing.'],['Vào khu vực làm bài tập Assignment','Access Your Assignments'],['hoặc','or'],['Chưa có tài khoản?','Do not have an account?'],['Tổng hợp lịch học của tất cả các lớp bạn tham gia. Bấm vào một ngày để xem chi tiết.','See your class schedules. Select a date to view the details.'],['Bạn cần nâng cấp lên tài khoản VIP để làm bài tập được giáo viên giao. Vui lòng liên hệ ReadUp English hoặc giáo viên của bạn để được hỗ trợ nâng cấp.','You need VIP access to complete teacher-assigned work. Contact ReadUp English or your teacher to upgrade.'],['Lớp này chưa có bài tập nào được giao.','No assignments have been assigned to this class yet.'],['Bạn đã sửa','You have edited'],['câu chưa lưu','unsaved questions'],
 ['Từ Vựng Của Tôi','My Vocabulary'],['Tự tạo kho từ vựng riêng, mỗi ngày ôn lại bằng cách gõ đáp án – nhớ lâu hơn chỉ đọc lướt.','Build your personal vocabulary collection and review daily by typing answers to remember more.'],['Tổng số từ','Total Words'],['Nhớ dài hạn','Long-Term Retention'],['Chuỗi ngày ôn','Review Streak'],['Thêm từ vựng','Add Vocabulary'],['Cột nâng cao','Advanced Columns'],['Nhập danh sách / Excel','Import List / Excel'],['Mẹo: chỉ cần gõ','Tip: Just enter'],['từ vựng','vocabulary'],[', bấm',', click'],['Tự điền','Auto-Fill'],['(hoặc Lưu tất cả) – AI sẽ gợi ý IPA, từ loại, nghĩa, collocation, ví dụ và mẹo nhớ. AI có thể sai sót, hãy liếc lại trước khi lưu nhé.','(or Save All) – AI suggests IPA, parts of speech, meanings, collocations, examples and memory tips. Please review before saving.'],['Mỗi dòng một từ. Các cột cách nhau bằng dấu','One word per row. Separate columns with'],['hoặc Tab hoặc','or Tab or'],['theo thứ tự:','in this order:'],['Từ | IPA | Nghĩa | Collocation | Ví dụ | Ghi chú | Từ loại','Word | IPA | Meaning | Collocation | Example | Note | Part of Speech'],['(chỉ cần Từ là đủ – phần còn lại hệ thống sẽ tự tìm).','(only the word is required; other fields are filled automatically).'],['Đưa vào bảng bên dưới','Add to Table Below'],['Tải file Excel/CSV','Upload Excel/CSV'],['Tải file mẫu','Download Template'],['Từ vựng *','Vocabulary Word *'],['Từ loại','Part of Speech'],['Nghĩa','Meaning'],['Ví dụ','Example'],['Thêm dòng','Add Row'],['+5 dòng','+5 Rows'],['Tự điền tất cả','Auto-Fill All'],['Lưu tất cả','Save All'],['Kho từ vựng','Vocabulary Library'],
 ['Tài khoản','Account'],['Ngày Streak','Streak Days'],['Điểm XP','XP Points'],['Thông Tin Cá Nhân','Personal Information'],['Chỉnh sửa','Edit'],['HỌ VÀ TÊN','FULL NAME'],['SỐ ĐIỆN THOẠI','PHONE NUMBER'],['NGÀY THÁNG NĂM SINH (DD/MM/YYYY)','DATE OF BIRTH (DD/MM/YYYY)'],['ĐỊA CHỈ EMAIL','EMAIL ADDRESS'],['Lưu Thay Đổi','Save Changes'],['Đây là mật khẩu ban đầu do giáo viên/admin cấp cho bạn. Vì lý do bảo mật, vui lòng đổi mật khẩu mới ngay bên dưới.','This is the temporary password provided by your teacher/admin. For security, please change it below.'],['Thay Đổi Mật Khẩu','Change Password'],['Đổi Mật Khẩu','Change Password'],['MẬT KHẨU MỚI','NEW PASSWORD'],['XÁC NHẬN MẬT KHẨU MỚI','CONFIRM NEW PASSWORD'],['Cập Nhật Mật Khẩu','Update Password'],['← Quay lại','← Back'],
 ['Chọn phòng học ở danh sách bên trái hoặc nhấn','Choose a study room from the list on the left or click'],['"Tạo Phòng"','"Create Room"'],['để mời bạn bè cùng ôn luyện IELTS Reading và thảo luận trực tiếp!','to invite your friends to practise IELTS Reading and chat together!'],['Phòng Thi Đấu ReadUp','ReadUp Challenge Room'],['Chủ phòng:','Room Host:'],['⚔️ Đua Tốc Độ','⚔️ Speed Challenge'],['Vào Làm Bài','Start Test'],['🗑️ Xóa','🗑️ Delete'],['🚪 Rời phòng','🚪 Leave Room'],['Bài Reading Đang Chọn','Selected Reading Test'],['❓ 10 câu hỏi','❓ 10 Questions'],['⏱️ 60 phút','⏱️ 60 Minutes'],['Thành Viên & Kết Quả','Members & Results'],['Quét QR hoặc chia sẻ mã phòng:','Scan the QR Code or Share the Room Code:'],['📋 Sao chép mã phòng','📋 Copy Room Code'],['Trò chuyện nhóm trực tiếp','Live Group Chat'],['Hỗ Trợ Trực Tuyến 🎧','Online Support 🎧'],['Về Dashboard Hỗ Trợ','Go to Support Dashboard'],['Thông Tin Hệ Thống 📝','System Information 📝'],['ReadUp English v2.0 - Hệ thống phòng học nhóm và thi đấu IELTS Reading tự động.','ReadUp English v2.0 – Group Learning and IELTS Reading Challenges.'],['Tạo Phòng Học Nhóm / Thi Đấu','Create Study / Challenge Room'],['1. CHỌN BÀI READING LUYỆN TẬP','1. SELECT A READING TEST'],['2. CHỌN CHẾ ĐỘ THAM GIA','2. CHOOSE A MODE'],['Tính điểm + thời gian. Ai làm nhanh và đúng nhất sẽ thắng.','Score and time count. The fastest accurate learner wins.'],['Cùng nhau làm bài nhẹ nhàng, thảo luận kết quả sau khi làm xong.','Work together at your own pace and discuss results afterwards.'],['🚀 Khởi Tạo Phòng Ngay','🚀 Create Room Now'],['🔑 Tham Gia Phòng Học','🔑 Join Study Room'],['Nhập mã Token phòng','Enter Room Token'],['Vào Phòng','Join Room'],
 ['← Quay lại thư viện','← Back to Library'],['Làm lại','Try Again'],['Đang kiểm tra quyền admin...','Checking Admin Access...'],['Hãy chọn một chủ đề trước.','Please select a topic first.'],['Hãy chọn một chủ đề.','Select a topic.'],['Tạo Bài Tập Mới','Create New Assignment'],['Chủ đề:','Topic:'],['Tiêu đề bài tập (*)','Assignment Title (*)'],['Mô tả / hướng dẫn làm bài','Description / Instructions'],['Định dạng (áp dụng vào ô đang chọn):','Format (applies to selected field):'],['Cỡ chữ','Font Size'],['Nhỏ','Small'],['Vừa','Medium'],['Lớn','Large'],['Rất lớn','Extra Large'],['Bấm vào ô câu hỏi/giải thích rồi dùng nút trên như soạn Word.','Click a question/explanation field and use the formatting toolbar as in Word.'],['Thêm dạng câu hỏi','Add Question Type'],['Đúng / Sai','True / False'],['Đoạn văn bản / hướng dẫn (không chấm điểm)','Text / Instructions (not graded)'],['Bài đọc (Reading — chia đôi màn hình)','Reading (Split-Screen)'],['Khối "Bài đọc": bên trái nhập bài văn, bên phải thêm các câu hỏi thuộc riêng bài đọc đó.','Reading Block: enter the passage on the left and its questions on the right.'],['Xuất bản (hiện trên trang LML)','Publish (Show in LML)'],['Dữ liệu đã được bảo mật','Your Data is Protected'],['Tài khoản VIP — Vào thẳng trang làm bài Assignment','VIP Account — Go Straight to Assignments']
 ];
 entries.push(...finalLabels);

 const remainingUI=[
 ['Tân Thủ','Beginner'],['Đua TOP Độc Quyền','Exclusive Top Rankings'],['Bảng Xếp Hạng','Leaderboard'],['Bảng Xếp Hạng Cao Thủ','Top Learners Leaderboard'],['Top học sinh có điểm XP cao nhất tuần này','Students with the most XP this week'],['Đang tải xếp hạng...','Loading rankings...'],['Danh Sách Từ Vựng Bài Đọc','Reading Vocabulary List'],['Xác Nhận Đổi','Confirm Change'],['Hướng Dẫn Sử Dụng','User Guide'],['Đang tải hướng dẫn...','Loading guide...'],['Cảnh Báo Chuỗi Học!','Learning Streak Alert!'],['Bạn có nguy cơ bị đứt chuỗi. Hoàn thành bài tập ngay để giữ lửa!','Your learning streak is at risk. Complete an activity to keep it going!'],['Để sau','Later'],['Khôi phục ngay','Restore Now'],['Cấp Quyền Micro','Allow Microphone'],['ReadUp English cần quyền truy cập Micro để ghi âm và chấm điểm phát âm tiếng Anh của bạn.','ReadUp English needs microphone access to record and evaluate your English pronunciation.'],['Đồng Ý & Cấp Quyền Tất Cả','Agree & Allow Access'],['1. CHỌN BÀI LUYỆN TẬP','1. SELECT PRACTICE TEST'],['-- Đang tải bài Reading... --','-- Loading Reading Test... --'],['0 câu hỏi','0 Questions'],['0 phút','0 Minutes'],['0 từ vựng','0 Vocabulary Words'],['Đua Tốc Độ','Speed Challenge'],['Không áp lực thời gian, hiện tích xanh','No time pressure. Green checkmarks appear'],['khi xong để mở bài thảo luận.','when finished so everyone can discuss the results.'],['Lưu ý:','Note:'],['Tất cả bạn bè cần có tài khoản đã đăng nhập để vào phòng.','All participants must have an account and be signed in.'],['Mã Phòng Tham Gia','Join Room Code'],['Quét mã QR để vào ngay','Scan QR Code to Join'],['DANH SÁCH THAM GIA','PARTICIPANTS'],['Bắt Đầu Ngay','Start Now'],['Rời Phòng','Leave Room'],['Tham Gia Phòng Học','Join Study Room'],['Nhập mã Token 6 ký tự','Enter a 6-character Room Token'],['HOẶC QUÉT MÃ QR','OR SCAN QR CODE'],['Quét Camera','Scan with Camera'],['Tải Ảnh QR','Upload QR Image'],['Bảng Vàng Vinh Danh','Hall of Fame'],['Kết quả phòng thi đấu nhóm','Group Challenge Results'],['Quay Về Trang Chủ','Back to Home'],
 ['Dán thẳng từ Word (Ctrl+V) hoặc bấm "Nhập file .docx" — hệ thống tự chuyển thành HTML.','Paste from Word (Ctrl+V) or import a .docx file; the system converts it to HTML automatically.'],['Hiển thị cho học sinh','Visible to Students'],['Hủy sửa','Cancel Editing'],['Quản Lý Từ/Cụm Từ Luyện Phát Âm','Manage Pronunciation Practice Words/Phrases'],['0 câu','0 Sentences'],['1. Câu tiếng Anh (*)','1. English Sentence (*)'],['2. Phiên âm IPA','2. IPA Pronunciation'],['3. Nghĩa tiếng Việt','3. Vietnamese Meaning'],['Hủy Sửa','Cancel Editing'],['Thêm Câu','Add Sentence'],['Đang tải danh sách câu...','Loading Sentences...'],['Quản Lý Chuỗi Học & Điểm XP Học Sinh','Manage Learning Streaks & XP'],['Học Sinh ID','Student ID'],['Chuỗi','Streak'],['Tổng XP','Total XP'],['Ngày Học Gần Nhất','Last Learning Day'],['Trạng Thái','Status'],['Mở rộng bảng','Expand Table'],['Quản Lý Yêu Cầu Hỗ Trợ','Manage Support Requests'],['0 yêu cầu','0 Requests'],['Đang tải danh sách hỗ trợ...','Loading Support Requests...'],['Quản Lý Đánh Giá Dịch Vụ','Manage Service Reviews'],['0 đánh giá','0 Reviews'],['Đang tải đánh giá...','Loading Reviews...'],['Tạo Bài Reading Mới','Create New Reading Test'],['Tên Bài Thi','Test Title'],['Chủ đề (Topic)','Topic'],['Thời gian (Phút)','Time Limit (Minutes)'],['Công cụ chèn ảnh vào bài đọc Reading','Insert Images into Reading Passage'],['Nội dung đoạn văn Reading (HTML)','Reading Passage Content (HTML)'],['Danh sách câu hỏi (JSON)','Questions (JSON)'],['Soạn theo dạng','Authoring Mode'],['Xóa định dạng','Clear Formatting'],['Nhập câu hỏi từ Word','Import Questions from Word'],['Nhập từ Word cần trình bày đúng quy ước thẻ','Importing from Word requires the correct markup conventions'],['; dòng đáp án đúng thêm dấu * ở cuối, điền khuyết dùng','; add * to the correct answer line, and use'],['rồi dòng','then a line'],['Đáp án 1: ...','Answer 1: ...'],['DANH SÁCH TỪ VỰNG (JSON)','VOCABULARY LIST (JSON)'],['Lưu Bài Thi','Save Test'],['Xem thử bài nháp','Preview Draft'],['Quản Lý Hướng Dẫn','Manage Guides'],['Hướng dẫn cho Admin','Admin Guide'],['Hướng dẫn cho Học Sinh','Student Guide'],['Thêm Hướng Dẫn Mới','Add New Guide'],['Chèn Video YouTube','Insert YouTube Video'],['Chèn File (PDF/Doc/Drive)','Insert File (PDF/Doc/Drive)'],['Tải Ảnh Hướng Dẫn','Upload Guide Image'],['Lưu Hướng Dẫn','Save Guide'],['Danh Sách Hướng Dẫn (Admin)','Guide List (Admin)'],['Chế độ xem thử','Preview Mode'],
 ['ĐD','ATT'],['ĐQT','CW'],['ĐCK','FE'],['Dùng khi học sinh ĐÃ có tài khoản (VD: đang học ở lớp khác) — nhập đúng email cũ để thêm vào lớp này, không tạo email/tài khoản mới. Cần chạy hàm SQL','For a student with an existing account (e.g., in another class), enter their existing email to add them. The required SQL function must be installed'],['trong Supabase trước khi dùng (xem file SQL đi kèm).','in Supabase before use (see the included SQL file).'],['Giáo viên phụ trách đăng nhập chung trang này nhưng chỉ xem lịch học & thêm bài tập cho lớp được gán — không tạo/sửa lớp, không quản lý học sinh, không sửa lịch học.','Assistant teachers may view schedules and add assignments for assigned classes, but cannot create/edit classes, manage students or change schedules.'],['Cần chạy 2 hàm SQL','You must run two SQL functions'],['trong file SQL đi kèm trước khi dùng.','from the included SQL file before use.'],['File Excel cần có dòng tiêu đề với các cột:','The Excel file must contain a header row with columns:'],['(không phân biệt hoa/thường). Tải lên sẽ','(case insensitive). Uploading will'],['thay thế toàn bộ','replace the entire'],['lịch học hiện tại của lớp này.','current schedule for this class.'],['Giới hạn thời gian (phút)','Time Limit (Minutes)'],['Số lần làm tối đa','Maximum Attempts'],['Hạn nộp bài','Due Date'],['Đây là BÀI TEST (làm ở test.html: toàn màn hình, chống thoát/sao chép)','This is a TEST (test.html: full-screen with anti-exit/copy controls)'],['Ngày giờ mở đề','Test Opens At'],['Ngày giờ đóng đề','Test Closes At'],['Mật khẩu vào làm bài','Test Password'],['Hiển thị kết quả + đáp án (khi đến giờ đóng)','Show Results & Answers (after test closes)'],['Cho phép học viên xem lại bài','Allow Students to Review'],['Đường dẫn bài tập:','Assignment Link:'],['👁 Xem thử bản đang soạn · Đề / Đáp án','👁 Preview Draft · Questions / Answers'],['Khối "Bài đọc" tách riêng: bên trái nhập bài văn, bên phải thêm các câu hỏi thuộc riêng bài đọc đó — không liên quan gì tới các câu hỏi ở ngoài.','The Reading Block is separate: enter the passage on the left and its related questions on the right.'],['— tải file','— download the'],['mẫu (gửi kèm cùng bản cập nhật này) để xem ví dụ từng dạng trước khi soạn. Dạng "Bài đọc" không nhập được từ Word, phải tạo trực tiếp trong khối','template (included in this update) to see examples before authoring. Reading blocks must be created directly in the editor, not imported from Word.'],['Bài đọc ở trên.','Reading Block above.'],['Xuất bản cho học sinh VIP trong lớp','Publish to VIP Students in Class'],['Lưu & Xuất Bản','Save & Publish'],['Kết Quả:','Results:'],['Mới nộp trước','Newest Submissions First'],['Nộp sớm nhất trước','Oldest Submissions First'],['Điểm cao → thấp','Score: High to Low'],['Điểm thấp → cao','Score: Low to High'],['Theo tên A-Z','Name A–Z'],['Chấm bài:','Grade Submission:'],['Tổng điểm:','Total Score:'],['Lưu điểm','Save Grade'],
 ['Xóa bộ lọc cột','Clear Column Filters'],['Chưa ôn','Not Reviewed'],['Cần ôn lại','Needs Review'],['Đã thuộc','Mastered'],['Mới nhất','Newest'],['Hay sai nhất','Most Frequently Missed'],['Trạng thái','Status'],['Ôn từ vựng','Review Vocabulary'],['Học từ mới','Learn New Words'],['Sửa từ vựng','Edit Vocabulary']
 ];
 entries.push(...remainingUI);
 entries.push(['Điểm danh QR','QR Check-in'],['Quét mã QR điểm danh','Scan attendance QR code']);

 entries.push(...[
 [
  "Kiểm tra Đọc",
  "Reading test"
 ],
 [
  "Kiểm tra Nghe",
  "Listening test"
 ],
 [
  "Kiểm tra Từ vựng",
  "Vocabulary test"
 ],
 [
  "Nhóm đề thi",
  "Test category"
 ],
 [
  "Lọc theo kỹ năng",
  "Filter by skill"
 ],
 [
  "Tất cả kỹ năng",
  "All skills"
 ],
 [
  "Tạo Bài Thi Mới",
  "Create a test"
 ],
 [
  "Các phần của đề thi",
  "Test parts"
 ],
 [
  "Dù có bao nhiêu phần/câu, điểm cả đề tự quy về thang 10 theo \"Điểm\" của từng câu.",
  "The test is graded out of 10 using each question’s point value."
 ],
 [
  "Bảo mật phòng thi (áp dụng cho cả đề)",
  "Test security (all parts)"
 ],
 [
  "Chặn công cụ AI / tiện ích",
  "Block AI tools and extensions"
 ],
 [
  "(QuestionAI, Grammarly, ChatGPT...): tự gỡ phần tử lạ chèn vào trang, tắt gợi ý chính tả.",
  "(QuestionAI, Grammarly, ChatGPT...). Remove injected elements and disable spellcheck."
 ],
 [
  "Chặn sao chép",
  "Restrict copying"
 ],
 [
  ": không bôi đen/copy/cut nội dung đề, tắt chuột phải, F12, Ctrl+C/A/P/S/U, PrintScreen, ẩn nút In PDF khi đang làm bài.",
  "— Disable selection, copying, cutting, right-click, F12, Ctrl+C/A/P/S/U and PrintScreen. Hide PDF printing during the test."
 ],
 [
  "Chặn dán",
  "Block pasting"
 ],
 [
  ": không cho Ctrl+V / dán / kéo-thả văn bản vào ô trả lời.",
  "— Prevent pasting or dragging text into answers."
 ],
 [
  "+ Phần Đọc (chia đôi)",
  "+ Reading part (split view)"
 ],
 [
  "+ Phần Nghe",
  "+ Listening part"
 ],
 [
  "+ Dạng bài khác",
  "+ Other part"
 ],
 [
  "Tên phần đang soạn",
  "Part title"
 ],
 [
  "Xóa phần",
  "Delete part"
 ],
 [
  "Câu hỏi của phần đang soạn",
  "Questions in this part"
 ],
 [
  "Chưa có câu hỏi nào — bấm nút bên dưới để thêm.",
  "No questions yet. Add one below."
 ],
 [
  "Hướng dẫn thay ảnh website · image/",
  "Website image guide · image/"
 ],
 [
  "Quản lý bảng, dữ liệu và xuất file · Chỉ dành cho quản trị viên được cấp quyền",
  "Manage tables and export data · Authorized administrators only"
 ],
 [
  "Nhấn vào đây rồi Ctrl+V",
  "Click here and press Ctrl+V"
 ],
 [
  "Dán ảnh hoặc PNG base64; có thể kéo-thả hay dán URL HTTPS (nếu được phép).",
  "Paste an image or base64 PNG, drop a file, or paste an HTTPS URL if allowed."
 ],
 [
  "Dán ảnh / PNG base64, kéo-thả hoặc dán link ảnh.",
  "Paste an image, base64 PNG or URL, or drop a file."
 ],
 [
  "Kiểu chữ",
  "Text style"
 ],
 [
  "Đoạn văn",
  "Paragraph"
 ],
 [
  "Tiêu đề lớn",
  "Large heading"
 ],
 [
  "Tiêu đề nhỏ",
  "Small heading"
 ],
 [
  "Trích dẫn",
  "Quote"
 ],
 [
  "Ảnh",
  "Image"
 ],
 [
  "Bảng",
  "Table"
 ],
 [
  "Nhập file .docx",
  "Import .docx"
 ],
 [
  "Danh sách",
  "List"
 ],
 [
  "Chưa có câu mẫu nào.",
  "No sample sentences yet."
 ],
 [
  "Chưa có dữ liệu chuỗi học.",
  "No streaks yet."
 ],
 [
  "Chưa có yêu cầu hỗ trợ nào.",
  "No support requests yet."
 ],
 [
  "Chưa có đánh giá nào.",
  "No reviews yet."
 ],
 [
  "Chưa có lớp nào. Hãy tạo lớp đầu tiên ở trên!",
  "No classes yet. Create one above."
 ],
 [
  "Không có buổi học nào trong ngày này.",
  "No classes on this day."
 ],
 [
  "Thêm cột điểm",
  "Add grade column"
 ],
 [
  "Lịch sử sửa điểm",
  "Grade history"
 ],
 [
  "Tổng hợp lịch học của tất cả các lớp bạn dạy. Bấm vào 1 ngày để xem chi tiết, duyệt/từ chối yêu cầu tạm ngưng của giáo viên phụ trách hoặc tự tạm ngưng buổi học.",
  "All your classes appear here. Choose a date to view details, manage cancellation requests or cancel a session."
 ],
 [
  "Thời gian đọc: 1 phút",
  "1 min read"
 ],
 [
  "Bước đột phá, phát minh quan trọng.",
  "A major advance or discovery."
 ],
 [
  "Chưa từng có tiền lệ, vô tiền khoáng hậu.",
  "Never seen or done before."
 ],
 [
  "Năng suất, hiệu suất lao động.",
  "How much work is done in a given time."
 ],
 [
  "Bấm vào các từ tô đỏ để xem nghĩa",
  "Tap a red word to see its meaning"
 ],
 [
  "Nói xong là biết từ nào đúng, từ nào chưa.",
  "See which words need more practice."
 ],
 [
  "Chấm điểm từng từ",
  "Word-by-word feedback"
 ],
 [
  "Từ đọc đúng tô xanh, từ chưa chuẩn tô đỏ.",
  "Correct words appear in green. Try the red ones again."
 ],
 [
  "Biểu đồ tiến bộ",
  "Progress chart"
 ],
 [
  "Lưu lịch sử luyện tập và vẽ biểu đồ cải thiện theo từng ngày.",
  "Save practice sessions and track daily progress."
 ],
 [
  "Kho câu mẫu",
  "Practice sentences"
 ],
 [
  "Thầy cô cập nhật các cụm từ quan trọng bám sát bài học trên lớp.",
  "Teachers add key phrases from your lessons."
 ],
 [
  "Kết quả lần đọc này",
  "Your reading score"
 ],
 [
  "5/6 từ đúng",
  "5/6 words correct"
 ],
 [
  "Minh họa: điểm qua 10 lượt đọc gần nhất",
  "Example scores for the last 10 readings"
 ],
 [
  "Bên trong dashboard",
  "Your study space"
 ],
 [
  "Mọi công cụ học tập trong một nơi.",
  "All your study tools in one place."
 ],
 [
  "Đăng nhập một lần là có đủ lịch học, bài thi, luyện nói, luyện phát âm và thi đấu cùng bạn bè.",
  "Sign in to check your calendar, take tests, practise speaking and pronunciation, and challenge friends."
 ],
 [
  "Vào dashboard",
  "Open dashboard"
 ],
 [
  "Lịch học & bài thi",
  "Calendar and tests"
 ],
 [
  "Xem bài thi và thông báo từng ngày ngay trên lịch tháng.",
  "Find tests and announcements by date on the monthly calendar."
 ],
 [
  "Trò chuyện tiếng Anh với trợ lý AI và nhận góp ý ngay khi luyện nói.",
  "Chat in English with an AI assistant and get instant feedback."
 ],
 [
  "Thi đấu cùng bạn bè",
  "Challenge your friends"
 ],
 [
  "Tạo phòng, gửi mã cho bạn và làm cùng một bài theo thời gian thực. Ai nhanh và đúng hơn lên bảng xếp hạng.",
  "Share a room code and take the same test together. Speed and accuracy determine your rank."
 ],
 [
  "Lịch sử & kết quả",
  "Attempts and grades"
 ],
 [
  "Hỗ trợ & khảo sát",
  "Support and surveys"
 ],
 [
  "Tạo yêu cầu hỗ trợ, theo dõi bằng mã riêng và gửi đánh giá ẩn danh.",
  "Track requests with a support code and leave anonymous feedback."
 ],
 [
  "Giao diện thực tế",
  "See it in action"
 ],
 [
  "Làm bài thoải mái trên máy tính lẫn điện thoại.",
  "Take tests on your computer or phone."
 ],
 [
  "Câu hỏi thường gặp",
  "Frequently asked questions"
 ],
 [
  "Khám phá",
  "Explore"
 ],
 [
  "Giáo viên / Admin",
  "Teachers and administrators"
 ],
 [
  "Liên hệ",
  "Contact"
 ],
 [
  "LIÊN HỆ",
  "CONTACT"
 ],
 [
  "Góc học tập",
  "Dashboard"
 ],
 [
  "Tiếng Anh · IELTS & TOEIC",
  "English Studio · IELTS & TOEIC"
 ],
 [
  "Đọc. Học. Tiến bộ.",
  "Read. Learn. Grow."
 ],
 [
  "ĐỌC",
  "READ"
 ],
 [
  "HỌC",
  "LEARN"
 ],
 [
  "TIẾN BỘ",
  "GROW"
 ],
 [
  "Luyện nói với AI",
  "AI Speaking"
 ],
 [
  "Chế độ AI",
  "AI Mode"
 ],
 [
  "Trợ lý luyện nói AI",
  "AI Speaking Assistant"
 ],
 [
  "Kiểm tra phát âm",
  "AI Speech Check"
 ],
 [
  "Thư viện học liệu",
  "Learning Materials Library"
 ],
 [
  "Thông báo ReadUp",
  "READUP NEWS"
 ],
 [
  "Bài tập lớp",
  "ASSIGNMENT"
 ],
 [
  "Cụm từ",
  "COLLOCATION"
 ],
 [
  "Tin thực tế • IELTS 7.5",
  "Real News • IELTS Band 7.5"
 ],
 [
  "đọc thêm",
  "read more"
 ],
 [
  "Làm bài",
  "Start"
 ],
 [
  "Chưa có lịch sử phòng làm bài nào.",
  "No previous study rooms."
 ],
 [
  "Chưa có câu mẫu nào",
  "No practice sentences yet"
 ],
 [
  "Không có bài làm, bài học hay thông báo nào trong ngày này.",
  "No tests, lessons or announcements on this date."
 ],
 [
  "VIP · Vào bài tập lớp",
  "VIP · Go to classwork"
 ],
 [
  "Sai email hoặc mật khẩu!",
  "Incorrect email or password."
 ],
 [
  "Email chưa được xác nhận. Vui lòng kiểm tra hộp thư!",
  "Please check your inbox to confirm your email."
 ],
 [
  "Vui lòng thử lại sau ít phút!",
  "Please try again in a few minutes."
 ],
 [
  "Không thể kết nối. Vui lòng thử lại!",
  "Connection failed. Please try again."
 ],
 [
  "Đăng nhập Admin thành công",
  "Administrator signed in"
 ],
 [
  "Đăng nhập Giảng viên thành công",
  "Teacher signed in"
 ],
 [
  "Đăng nhập thành công",
  "Signed in"
 ],
 [
  "Đang xử lý...",
  "Processing…"
 ],
 [
  "Bạn chưa đăng nhập. Hãy đăng nhập bằng tài khoản VIP ở trên, hệ thống sẽ tự chuyển vào trang Assignment.",
  "Sign in with your VIP account above to go straight to classwork."
 ],
 [
  "Chưa có hoạt động nào.",
  "No activities yet."
 ],
 [
  "Bạn chưa tham gia lớp nào nên chưa có lịch học.",
  "Join a class to see your schedule."
 ],
 [
  "Bạn chưa tham gia lớp học nào nên chưa có kết quả học tập.",
  "Join a class to see your results."
 ],
 [
  "Tất cả chủ đề",
  "All topics"
 ],
 [
  "Bạn chưa làm bài nào.",
  "No completed lessons yet."
 ],
 [
  "Trang Chủ",
  "Home"
 ],
 [
  "… Xem tiếp",
  "… Continue reading"
 ],
 [
  "Nhiệm vụ hôm nay",
  "Today’s task"
 ],
 [
  "Hãy thêm từ vựng đầu tiên của bạn!",
  "Add your first word!"
 ],
 [
  "Chỉ cần gõ từ, AI sẽ gợi ý IPA, từ loại, nghĩa, ví dụ. Mỗi từ sau đó được xếp lịch ôn thông minh.",
  "Type a word to get its pronunciation, part of speech, definition and examples. Reviews are scheduled automatically."
 ],
 [
  "Kho còn trống – hãy thêm từ vựng ở bảng phía trên nhé!",
  "Your collection is empty. Add words above."
 ],
 [
  "Tài khoản Email",
  "Email account"
 ],
 [
  "Toàn màn hình",
  "Full screen"
 ],
 [
  "Thoát toàn màn hình",
  "Exit full screen"
 ],
 [
  "Câu hỏi",
  "Questions"
 ],
 [
  "Đánh dấu",
  "Flag question"
 ],
 [
  "Bỏ đánh dấu",
  "Remove flag"
 ],
 [
  "Đã đánh dấu",
  "Flagged"
 ],
 [
  "Đã trả lời",
  "Answered"
 ],
 [
  "Chuyển câu",
  "Question navigation"
 ],
 [
  "Lưu tiến độ",
  "Save progress"
 ],
 [
  "Làm lại",
  "Reset"
 ],
 [
  "Xóa lựa chọn",
  "Clear my choice"
 ],
 [
  "Đúng",
  "Correct"
 ],
 [
  "Sai",
  "Wrong"
 ],
 [
  "Giải thích chi tiết:",
  "Detailed explanation:"
 ],
 [
  "Bài viết của bạn:",
  "Your essay answer:"
 ],
 [
  "Chưa nhập câu trả lời.",
  "No answer entered."
 ],
 [
  "Nhập bài viết của bạn tại đây...",
  "Write your essay answer here..."
 ],
 [
  "(Chọn tất cả đáp án đúng)",
  "(Select all correct answers)"
 ],
 [
  "Đoạn văn",
  "Reading Passage"
 ],
 [
  "Câu trả lời của bạn:",
  "Your answer:"
 ],
 [
  "Đáp án đúng:",
  "Correct answer:"
 ],
 [
  "Xem lại bài làm",
  "Review answers"
 ],
 [
  "Nộp bài",
  "Submit"
 ],
 [
  "Lưu",
  "Save"
 ],
 [
  "Hệ thống phòng làm bài kiểm tra",
  "Test centre"
 ],
 [
  "Thông tin thí sinh",
  "Candidate information"
 ],
 [
  "Nhập đúng họ tên và email đã đăng ký với trung tâm để hệ thống tìm lớp của bạn.",
  "Enter your registered name and email to find your class."
 ],
 [
  "Tìm lớp của tôi",
  "Find my class"
 ],
 [
  "Điểm danh bằng mã QR",
  "QR attendance"
 ],
 [
  "Đóng mã",
  "Close code"
 ],
 [
  "Thiếu mã buổi học (?s=...). Hãy mở trang này từ nút “Mở trang chiếu mã” trong Điểm danh của giáo viên.",
  "Missing session code. Open the QR display from the teacher attendance page."
 ],
 [
  "Quản lý dữ liệu Supabase trực tiếp từ ReadUp English.",
  "Manage Supabase data from ReadUp English."
 ],
 [
  "Không có quyền",
  "Access denied"
 ],
 [
  "Quản lý dữ liệu",
  "Database Manager"
 ],
 [
  "© 2026 ReadUp English. Bảo lưu mọi quyền.",
  "© 2026 ReadUp English. All rights reserved."
 ],
 [
  "Đọc",
  "Reading"
 ],
 [
  "Nghe",
  "Listening"
 ],
 [
  "Dạng khác",
  "Other"
 ],
 [
  "Từ vựng",
  "Vocabulary"
 ],
 [
  "Liên kết",
  "Link"
 ],
 [
  "Danh sách chọn",
  "Dropdown"
 ],
 [
  "Đã nộp",
  "Submitted"
 ],
 [
  "Câu hỏi của phần đang soạn?",
  "Questions in this part?"
 ],
 [
  "Thẻ từ",
  "Flashcards"
 ],
 [
  "Chọn tất cả",
  "Select all"
 ],
 [
  "Kết quả",
  "Results"
 ],
 [
  "Số câu đúng",
  "Correct answers"
 ],
 [
  "Chưa trả lời",
  "Unanswered"
 ],
 [
  "Thời gian",
  "Time"
 ],
 [
  "Bài đọc",
  "Passage"
 ],
 [
  "Đọc hiểu",
  "Reading passage"
 ],
 [
  "Kiểm tra đáp án",
  "Review"
 ],
 [
  "Kết thúc",
  "Finish"
 ],
 [
  "Đã lưu",
  "Saved"
 ],
 [
  "Hệ thống Phòng làm bài Kiểm tra",
  "Testing centre"
 ],
 [
  "NHIỆM VỤ HÔM NAY",
  "TODAY’S TASK"
 ],
 [
  "Tin tức ReadUp",
  "ReadUp News"
 ],
 [
  "Xem TOP",
  "Leaderboard"
 ],
 [
  "Kiểm tra nhanh",
  "Quick check"
 ],
 [
  "Từ nào có nghĩa là “chưa từng thấy”?",
  "Which word means “never seen before”?"
 ],
 [
  "Xem tiếp",
  "Continue reading"
 ],
 [
  "Đang ẩn",
  "Hidden"
 ],
 [
  "Chỉnh Sửa Bài Thi",
  "Edit test"
 ],
 [
  "Quay lại",
  "Back"
 ],
 [
  "Đã hoàn thành bài thi!",
  "Exam Completed!"
 ],
 [
  "Đã lưu kết quả của bạn.",
  "Your result has been recorded successfully."
 ],
 [
  "Điểm",
  "Score"
 ],
 [
  "Thời gian làm bài",
  "Time Spent"
 ],
 [
  "Xem đáp án và giải thích",
  "View Answers & Explanations"
 ],
 [
  "Về góc học tập",
  "Back to Dashboard"
 ],
 [
  "Kết quả phòng thi",
  "Room Results"
 ],
 [
  "Đã hết lượt nghe",
  "No plays left"
 ],
 [
  "Bạn đã dùng hết lượt nghe của đoạn này.",
  "You have used all plays of this recording."
 ],
 [
  "Trình duyệt không cho phép mở toàn màn hình.",
  "Your browser did not allow full screen."
 ],
 [
  "Đã lưu tiến độ. Bạn có thể quay lại làm tiếp.",
  "Progress saved. You can leave and continue later."
 ],
 [
  "Không thể lưu tiến độ trên thiết bị này.",
  "Could not save progress on this device."
 ],
 [
  "Đã khôi phục bài làm dở của bạn.",
  "Welcome back — your saved progress was restored."
 ],
 [
  "Nhập câu trả lời",
  "Enter your answer"
 ],
 [
  "Phát",
  "Play"
 ],
 [
  "Tạm dừng",
  "Pause"
 ],
 [
  "Đáp án",
  "Answers"
 ],
 [
  "Phần nghe",
  "Listening section"
 ],
 [
  "Tệp âm thanh",
  "Audio file"
 ],
 [
  "Số lượt nghe",
  "Play limit"
 ],
 [
  "Tải âm thanh lên",
  "Upload audio"
 ],
 [
  "Đáp án và giải thích",
  "Answers & Explanations"
 ],
 [
  "Thay tệp trong thư mục",
  "Replace files in"
 ],
 [
  "nằm cạnh index.html. Giữ đúng tên, chữ thường và định dạng rồi đăng lại website. Tải lại bằng Ctrl + F5. Favicon có thể cần mở tab mới. Đây là bảng hướng dẫn, không tải ảnh lên máy chủ.",
  "next to index.html. Keep each file name, case and format, redeploy and press Ctrl + F5. Open a new tab to refresh the favicon. This guide does not upload files."
 ],
 [
  "Thông báo sau đăng nhập · PNG trong suốt, ngang hoặc dọc",
  "Sign-in announcement · Transparent PNG, landscape or portrait"
 ],
 [
  "Logo trên nền đỏ · PNG trắng tách nền, 256 × 256",
  "Logo on red · White transparent PNG, 256 × 256"
 ],
 [
  "Biểu tượng tab và logo trên phiếu thi · 96 × 96",
  "Favicon and test sheet logo · 96 × 96"
 ],
 [
  "Trang chủ và Dashboard · chân dung PNG tách nền, gần vuông, sát cạnh dưới",
  "Home and dashboard · Transparent portrait PNG aligned to the bottom"
 ],
 [
  "Ảnh giao diện làm bài · ngang 2:1",
  "Test interface · Landscape 2:1"
 ],
 [
  "Ảnh tra từ · ngang 2:1",
  "Dictionary · Landscape 2:1"
 ],
 [
  "Ảnh thông báo · ngang 2:1",
  "Announcements · Landscape 2:1"
 ],
 [
  "Ảnh tổng quan · ngang 2:1",
  "Overview · Landscape 2:1"
 ],
 [
  "Trang vào thi · ngang 16:9",
  "Test entry · Landscape 16:9"
 ],
 [
  "Đăng nhập Google · SVG vuông",
  "Google sign-in · Square SVG"
 ],
 [
  "Đăng nhập Facebook · SVG vuông",
  "Facebook sign-in · Square SVG"
 ],
 [
  "Biểu tượng thao tác dùng assets/fonts/icons.woff2. Mèo và nét vẽ là SVG trong mã. Ảnh cá nhân và bài đăng được quản lý riêng.",
  "Icons use assets/fonts/icons.woff2. The cat and drawings are inline SVGs. Profile and post images are managed separately."
 ]
]);
 entries.push(['Điểm các bài quy về thang 10 (điểm đạt / tổng điểm bài × 10); học sinh làm nhiều lần thì lấy lần cao nhất. Chuyên cần = số buổi có mặt (P + L) / số buổi đã học (không tính buổi tạm ngưng); Điểm danh = chuyên cần quy về thang 10. Bấm biểu tượng','Grades are scaled to 10 using the best attempt. Attendance is the number of sessions present or late divided by sessions held, excluding cancelled sessions. Attendance scores are scaled to 10. Select the icon'],['Bảng xếp hạng','Leaderboard'],['Số lượt làm','Attempts'],['Nộp bài thi','Submit exam'],['Đang phát','Playing']);
 const toEnglish=new Map(entries),toVietnamese=new Map(entries.map(([vi,en])=>[en,vi]));
 let lang;try{lang=localStorage.getItem('readup-language')==='en'?'en':'vi';}catch{lang='vi';}
 const originalText=new WeakMap(),lastText=new WeakMap(),originalAttrs=new WeakMap();
 const SKIP='script,style,noscript,pre,code,svg,[data-ru-i18n-skip],[data-i18n-ignore],[contenteditable],.qcontent,.qeditor,.rup-rich,.rue-preview-content,.post-content,.post-body,#passageContent,#questionsForm,#questionArea,[data-rd-passage],.ru-post-title,.ru-post-ex,.student-answer,.news-body,.post-detail,.reading-passage';
 const folded=m=>new Map([...m].map(([k,v])=>[k.toLowerCase(),v]));
 const lowEN=folded(toEnglish),lowVI=folded(toVietnamese);
 function dynamic(x){
  if(lang==='vi')return x.replace(/^(\d+(?:\.\d+)?\/10) points$/,'$1 điểm').replace(/^(\d+)m (\d+)s$/,'$1 phút $2 giây').replace(/^(Playing · )?Plays left: /,(_,a)=>(a?'Đang phát · ':'')+'Còn lại: ').replace(/^Question (\d+)(:?)$/,'Câu $1$2').replace(/^(\d+) questions?$/,'$1 câu hỏi').replace(/^Part (\d+)$/i,'Phần $1').replace(/^Correct (\d+\/\d+) items \(\+(.+) pts\)$/,'Đúng $1 mục (+$2 điểm)').replace(/^Print PDF/,'In PDF').replace(/^Collocation: /,'Cụm từ: ').replace(/^New test: /,'Đã có bài thi mới: ');
  return x.replace(/^Tháng (\d+), (\d+)$/i,(_,m,y)=>new Date(+y,+m-1,1).toLocaleString('en-GB',{month:'long',year:'numeric'}))
   .replace(/^Chi tiết ngày: /,'Details for ').replace(/^Đã có bài thi mới: /,'New test: ')
   .replace(/^(?:Thứ .+?|Chủ nhật), (\d+)\/(\d+)\/(\d+)$/i,(_,d,m,y)=>new Date(+y,+m-1,+d).toLocaleString('en-GB',{dateStyle:'full'}))
   .replace(/^(\d+) (bài làm|bài|câu hỏi|từ vựng|phút|lượt|điểm|học sinh|buổi|lớp)(?=$| ·)/,(_,n,u)=>n+' '+({'bài làm':'tests','bài':'items','câu hỏi':'questions','từ vựng':'words','phút':'min','lượt':'attempts','điểm':'points','học sinh':'students','buổi':'sessions','lớp':'classes'})[u])
   .replace(/^(\d+\. )?(Kiểm tra Đọc|Kiểm tra Nghe|Kiểm tra Từ vựng)(?= ·|$)/,(_,a,b)=>(a||'')+toEnglish.get(b))
   .replace(/ · Đang ẩn$/,' · Hidden').replace(/ · Đang hiện$/,' · Visible')
   .replace(/^Không thể mở Database Manager\./,'Could not open Database Manager.');
 }
 const ignored=node=>{const p=node.nodeType===3?node.parentElement:node;if(p?.closest?.('.ru-media-zone strong,.ru-media-zone small,.qnum,.exflag,.ru-clear-choice,#exFlagCur,#questionsForm textarea,#questionsForm .text-green-700,#questionsForm .text-red-700,#questionsForm .text-amber-700'))return false;
 return !p || !!p.closest?.(SKIP);};
 function convert(raw){const trim=raw.trim();if(!trim)return raw;const dict=lang==='en'?toEnglish:toVietnamese;const replacement=dict.get(trim)||(lang==='en'?lowEN:lowVI).get(trim.toLowerCase())||dynamic(trim);if(!replacement)return raw;const leading=raw.match(/^\s*/)?.[0]||'',trailing=raw.match(/\s*$/)?.[0]||'';return leading+replacement+trailing;}
 function applyText(n){
  if(ignored(n))return;
  let origin=originalText.get(n);
  if(origin===undefined){origin=n.nodeValue;originalText.set(n,origin);}
  else if(lastText.has(n)&&n.nodeValue!==lastText.get(n)) {origin=n.nodeValue;originalText.set(n,origin);}
  // Both directions use the original source value, not machine-translated user data.
  const next=convert(origin);
  lastText.set(n,next);if(n.nodeValue!==next)n.nodeValue=next;
 }
 function applyAttrs(e){
  if(ignored(e))return;
  for(const att of ['title','placeholder','aria-label']){
   if(!e.hasAttribute(att))continue;
   let org=originalAttrs.get(e);if(!org){org={};originalAttrs.set(e,org);}
   const key=att+'Source',prev=att+'Applied';const now=e.getAttribute(att);
   if(!(key in org) || (prev in org && now!==org[prev]))org[key]=now;
   const next=convert(org[key]);org[prev]=next;if(now!==next)e.setAttribute(att,next);
  }
 }
 function applyTree(node){
  if(!node)return;
  if(ignored(node)){
    node.querySelectorAll?.('.qnum,.exflag,.ru-clear-choice,textarea,#questionsForm .text-green-700,#questionsForm .text-red-700,#questionsForm .text-amber-700').forEach(n=>{if(!ignored(n))applyTree(n)});
    return;
  }
  if(node.nodeType===3){applyText(node);return;}
  if(node.nodeType!==1 && node.nodeType!==9 && node.nodeType!==11)return;
  if(node.nodeType===1)applyAttrs(node);
  const walker=document.createTreeWalker(node,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT);
  while(walker.nextNode()){
   const n=walker.currentNode;if(n.nodeType===3)applyText(n);else applyAttrs(n);
  }
 }
 const flagVI='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11.5" fill="#da251d"/><path d="m12 4.8 1.65 5.25h5.5l-4.45 3.23 1.7 5.25L12 15.3l-4.4 3.23 1.7-5.25-4.45-3.23h5.5Z" fill="#ffef00"/></svg>';
 const flagEN='<svg viewBox="0 0 24 24" aria-hidden="true"><defs><clipPath id="ruFlagClip"><circle cx="12" cy="12" r="11.5"/></clipPath></defs><g clip-path="url(#ruFlagClip)"><rect width="24" height="24" fill="#012169"/><path d="M-3-2 27 26M27-2-3 26" stroke="white" stroke-width="5"/><path d="M-3-2 27 26M27-2-3 26" stroke="#c8102e" stroke-width="2"/><path d="M12-2v28M-2 12h28" stroke="white" stroke-width="8"/><path d="M12-2v28M-2 12h28" stroke="#c8102e" stroke-width="4"/></g><circle cx="12" cy="12" r="11.5" fill="none" stroke="#dde3ed" stroke-width=".6"/></svg>';
 function mountSwitch(){
  if(document.getElementById('ru-lang-switch'))return;
  const wrap=document.createElement('div');wrap.id='ru-lang-switch';if(document.body.dataset.campus==='test')wrap.setAttribute('data-ru-keep','');wrap.setAttribute('role','group');wrap.setAttribute('aria-label','Website language');wrap.dataset.ruI18nSkip='true';
  wrap.innerHTML=`<button type="button" data-lang="vi" title="Tiếng Việt" aria-label="Switch to Vietnamese">${flagVI}</button><button type="button" data-lang="en" title="English" aria-label="Switch to English">${flagEN}</button>`;
  const header=document.querySelector('header');
  // Append inside header action group; retain original navigation positions.
  const row=header?.querySelector('.max-w-7xl')||header?.firstElementChild;
  const actions=row?.lastElementChild;
  if(actions?.matches('button,a'))actions.before(wrap);
  else if(header && actions && actions!==row.firstElementChild)actions.prepend(wrap);
  else if(header)header.append(wrap);
  else {wrap.classList.add('ru-lang-fixed');document.body.append(wrap);}
  wrap.addEventListener('click',e=>{const b=e.target.closest('[data-lang]');if(b)setLanguage(b.dataset.lang);});
  refreshFlag();
 }
 function refreshFlag(){document.querySelectorAll('#ru-lang-switch button').forEach(b=>{const selected=b.dataset.lang===lang;b.classList.toggle('active',selected);b.setAttribute('aria-pressed',String(selected));});document.documentElement.lang=lang;}
 function setLanguage(value){
  if(value!=='en'&&value!=='vi')return;lang=value;document.documentElement.lang=lang;
  try{localStorage.setItem('readup-language',value);}catch{}
  refreshFlag();applyTree(document.body);
  const originalTitle=document.documentElement.dataset.ruOriginalTitle||(document.documentElement.dataset.ruOriginalTitle=document.title);
  document.title=lang==='en'?(toEnglish.get(originalTitle)||originalTitle):originalTitle;
  window.dispatchEvent(new CustomEvent('ru-language-change',{detail:{language:lang}}));
 }
 function boot(){document.documentElement.lang=lang;document.documentElement.dataset.ruOriginalTitle=document.title;if(!['qr-display','database'].includes(document.body.dataset.campus))mountSwitch();applyTree(document.body);const title=toEnglish.get(document.title);if(lang==='en'&&title)document.title=title;const observer=new MutationObserver(records=>{
   for(const rec of records){
    if(rec.type==='characterData'){if(rec.target.nodeValue!==lastText.get(rec.target))applyText(rec.target);}
    else for(const node of rec.addedNodes)applyTree(node);
   }
  });observer.observe(document.body,{subtree:true,childList:true,characterData:true});
  refreshFlag();
 }
 window.RULang={current:()=>lang,set:setLanguage,t:(en,vi)=>lang==='vi'?vi:en};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
})();
