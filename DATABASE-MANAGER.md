# ReadUp V5 — Database Manager

## Cài đặt (bắt buộc, chỉ làm một lần)
1. Sao lưu dữ liệu Supabase trước khi cấp quyền ghi. Nên kiểm tra trên project thử nghiệm trước.
2. Vào Supabase Dashboard → SQL Editor → New query. Dán toàn bộ `sql/ru_database_manager.sql`, nhấn Run. SQL chỉ tạo schema riêng, hai bảng quyền/nhật ký và một RPC; không thay đổi các bảng nghiệp vụ hoặc policy hiện tại.
3. Trong SQL Editor, chạy `SELECT id, full_name, role FROM public.profiles WHERE role::text='admin';`. Đối chiếu UUID với tài khoản thật của bạn trong Authentication → Users. **Không cấp quyền hàng loạt cho tất cả profiles admin nếu chưa xác minh.**
4. Chạy câu sau, thay UUID mẫu bằng UUID đã xác minh:

```sql
INSERT INTO ru_db_private.admins(user_id)
VALUES ('YOUR-VERIFIED-ADMIN-UUID'::uuid) ON CONFLICT DO NOTHING;
```

5. Deploy source website. Đăng nhập admin như bình thường, vào `admin.html` → Database Manager. Trang mới là `database.html`. Nếu thiếu quyền, trang không hiển thị dữ liệu. Sau khi đổi tài khoản, tải lại trang.

## Tính năng
- Tự phát hiện các bảng thường và bảng phân vùng gốc trong schema `public`, toàn bộ cột, kiểu dữ liệu, khóa chính, default và nullable.
- Tìm kiếm nội dung dạng văn bản/JSON trên toàn bảng, phân trang 10/25/50/100 dòng. Với bảng lớn, tìm kiếm dạng JSON và đếm dòng có thể chậm.
- Xem đầy đủ từng dòng, thêm/sửa/xóa một dòng. Xác nhận trước khi ghi; xóa phải gõ `XÓA`. Nếu bản ghi bị sửa trong lúc đang chỉnh, thao tác bị từ chối và yêu cầu tải lại. Cột tự sinh/identity chỉ đọc; bảng không có khóa chính chỉ xem/xuất. Kiểu dữ liệu đặc biệt phải nhập đúng định dạng PostgreSQL; database kiểm tra constraint và trigger.
- Khi thêm, bỏ chọn Nhập giá trị để database tự áp dụng default. NULL khác chuỗi rỗng. Số/boolean/JSON/array nhập dưới dạng JSON; UUID, ngày và văn bản nhập bình thường.
- Xuất CSV hoặc JSON theo bộ lọc hiện tại, tối đa 20.000 dòng/lần. JSON giữ nguyên số lớn dưới dạng văn bản JSON gốc; CSV chống công thức bảng tính bằng tiền tố dấu nháy khi cần. CSV không phân biệt NULL với chuỗi rỗng; dùng JSON nếu cần bảo toàn kiểu dữ liệu. Xuất nhiều trang không phải bản sao lưu transaction-consistent; dữ liệu có thể thay đổi trong lúc xuất.
- Nhật ký 100 thao tác ghi gần nhất, có UUID admin, bảng, hành động và thời gian; không ghi toàn bộ nội dung cũ và không có chức năng undo.

## Bảo mật và giới hạn
- Browser dùng publishable key hiện có và session đăng nhập. Không có service role key. RPC kiểm tra `auth.uid()`, role admin trong profiles và UUID trong danh sách riêng ở **mọi** lần gọi; anon không có EXECUTE. Schema riêng không cấp quyền truy cập trực tiếp cho anon/authenticated. Admin được cấp phép có quyền ghi cao đối với dữ liệu public; chỉ cấp cho người thực sự tin cậy.
- Không hỗ trợ chạy SQL tùy ý, thay schema/thêm cột/xóa bảng, schema `auth`, `storage` hoặc schema nội bộ, view, foreign table. Không xóa nhiều dòng hàng loạt. Ràng buộc FK, trigger và CASCADE vẫn hoạt động: xóa một dòng có thể ảnh hưởng dữ liệu liên quan. Không dùng thay cho backup.
- Gỡ quyền: `DELETE FROM ru_db_private.admins WHERE user_id='YOUR-VERIFIED-ADMIN-UUID'::uuid;`. Tắt RPC ngay: `REVOKE EXECUTE ON FUNCTION public.ru_db_manager(text,text,jsonb,text,text,integer,integer) FROM authenticated;`.
- Không tự kết nối hoặc sửa project production trong lúc xây dựng. Kiểm tra SQL trên project thử nghiệm và quyền RLS hiện có trước khi dùng dữ liệu thật. SQL cần được cài bởi tài khoản đủ quyền sở hữu/đọc/ghi các bảng public (Supabase SQL Editor postgres). Các policy hiện có của các trang khác không được kiểm toán hoặc sửa bởi bản này.
