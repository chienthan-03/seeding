# 2026-03-28-dashboard-recent-activity-pagination-design.md

## Mục tiêu

Bổ sung phân trang truyền thống cho Recent Activity trên Dashboard.

## Yêu cầu & Quy tắc

- Backend:
  - API `/dashboard/recent` nhận tham số `page` và `pageSize` (hoặc `skip`, `take`).
  - Trả về danh sách activity của trang hiện tại và tổng số bản ghi (totalCount).
- Frontend:
  - Lưu trạng thái `currentPage`.
  - Gọi API với tham số trang.
  - Hiển thị danh sách activity của trang hiện tại.
  - Sử dụng hàm `generatePagination` để render các nút chuyển trang (1, 2, 3, ... và dấu ... nếu cần).
  - Khi bấm nút chuyển trang, cập nhật `currentPage` và gọi lại API.

## Data flow

1. User bấm nút chuyển trang → cập nhật `currentPage`.
2. Gọi API `/dashboard/recent?page=currentPage&pageSize=pageSize`.
3. Backend trả về `{ data: [...], totalCount }`.
4. Frontend hiển thị danh sách và các nút chuyển trang.

## Kiểm thử

- Đổi trang, dữ liệu và nút chuyển trang cập nhật đúng.
- Trang đầu, cuối, giữa đều hoạt động chuẩn.
- Tổng số trang tính đúng từ `totalCount` và `pageSize`.
