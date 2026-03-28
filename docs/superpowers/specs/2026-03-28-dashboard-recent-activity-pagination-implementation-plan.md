# 2026-03-28-dashboard-recent-activity-pagination-implementation-plan.md

## Kế hoạch triển khai phân trang Recent Activity Dashboard

### 1. Backend

- [ ] Sửa API `/dashboard/recent` nhận tham số `page` và `pageSize` (hoặc `skip`, `take`).
- [ ] Trả về `{ data: [...], totalCount }` thay vì chỉ trả mảng.
- [ ] Đảm bảo truy vấn CSDL phân trang đúng (skip/take hoặc offset/limit).
- [ ] Viết/kiểm thử unit test cho API mới.

### 2. Frontend

- [ ] Thêm trạng thái `currentPage`, `pageSize` vào DashboardPage.
- [ ] Gọi API `/dashboard/recent?page=currentPage&pageSize=pageSize`.
- [ ] Hiển thị danh sách activity của trang hiện tại.
- [ ] Sử dụng `generatePagination` để render các nút chuyển trang.
- [ ] Khi bấm nút chuyển trang, cập nhật `currentPage` và gọi lại API.
- [ ] Hiển thị tổng số trang, disable nút khi ở trang đầu/cuối.
- [ ] Viết/kiểm thử UI (manual hoặc unit test).

### 3. Kiểm thử tích hợp

- [ ] Đổi trang, dữ liệu và nút chuyển trang cập nhật đúng.
- [ ] Trang đầu, cuối, giữa đều hoạt động chuẩn.
- [ ] Tổng số trang tính đúng từ `totalCount` và `pageSize`.

### 4. Triển khai & xác nhận

- [ ] Deploy/test trên môi trường staging/dev
- [ ] Xác nhận với người dùng cuối
