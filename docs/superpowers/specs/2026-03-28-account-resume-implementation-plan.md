# 2026-03-28-account-resume-implementation-plan.md

## Kế hoạch triển khai chức năng Resume cho Account

### 1. Backend

- [ ] Kiểm tra và bổ sung endpoint PATCH /accounts/:id/resume (nếu chưa có)
  - Xử lý chuyển trạng thái account từ PAUSED sang ACTIVE
  - Đảm bảo trả về account đã cập nhật
- [ ] Viết/kiểm thử unit test cho endpoint mới

### 2. Frontend

- [ ] Thêm hàm resume vào accountsApi (gọi PATCH /accounts/:id/resume)
- [ ] Sửa useAccounts hook để expose resumeAccount
- [ ] Sửa UI trang Accounts:
  - Nếu account.status === 'ACTIVE': chỉ hiện nút Pause
  - Nếu account.status === 'PAUSED': chỉ hiện nút Resume
  - Các nút khác giữ nguyên
  - Khi bấm Resume, gọi resumeAccount, reload danh sách
- [ ] Viết/kiểm thử UI (manual hoặc unit test)

### 3. Kiểm thử tích hợp

- [ ] Đảm bảo chuyển đổi trạng thái hoạt động đúng trên cả frontend và backend
- [ ] Đảm bảo không ảnh hưởng các chức năng khác

### 4. Triển khai & xác nhận

- [ ] Deploy/test trên môi trường staging/dev
- [ ] Xác nhận với người dùng cuối
