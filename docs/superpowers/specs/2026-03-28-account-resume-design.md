# 2026-03-28-account-resume-design.md

## Mục tiêu

Bổ sung chức năng "Resume" cho tài khoản ở trạng thái PAUSED trên trang Accounts.

## Yêu cầu & Quy tắc hiển thị nút

- Nếu account.status là "ACTIVE": Hiện nút "Pause".
- Nếu account.status là "PAUSED": Hiện nút "Resume" (ẩn nút Pause).
- Các nút khác (Delete, v.v.) giữ nguyên.
- Khi bấm "Resume", gọi API resume để chuyển trạng thái về "ACTIVE".

## Ảnh hưởng hệ thống

- Frontend:
  - Thêm nút Resume trên UI khi account.status là PAUSED.
  - Thêm hàm resume vào accountsApi.
- Backend:
  - Cần có endpoint PATCH /accounts/:id/resume (nếu chưa có).

## Data flow

1. User bấm Resume → Gọi API resume.
2. Backend cập nhật trạng thái account sang ACTIVE.
3. Frontend reload danh sách account, hiển thị lại nút Pause.

## Kiểm thử

- Tài khoản PAUSED: chỉ hiện Resume, bấm xong chuyển sang ACTIVE và hiện Pause.
- Tài khoản ACTIVE: chỉ hiện Pause.
- Các trạng thái khác không bị ảnh hưởng.
