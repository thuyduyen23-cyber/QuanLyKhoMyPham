# Giao Diện Quản Lý Kho Mỹ Phẩm (React + Vite + Tailwind CSS)

Hệ thống giao diện người dùng **Kho Mỹ Phẩm (Cosmetics Warehouse Management)**.

---

## 💄 Các Tính Năng Nổi Bật

1. **📊 Dashboard (Tổng quan kho mỹ phẩm)**:
   - Thống kê mặt hàng, tổng số lượng tồn, giá trị tồn kho (VNĐ).
   - **Cảnh báo tồn kho an toàn**: Phát hiện các sản phẩm chạm ngưỡng tồn tối thiểu (min stock).
   - **Cảnh báo HSD theo nguyên tắc FEFO (First Expired, First Out)**: Cảnh báo các lô hàng cận date (< 60 ngày) và quá hạn.
   - Thống kê tỷ lệ mặt hàng theo danh mục (Skincare, Makeup, Haircare, Fragrance, Body Care).
   - Lịch sử phiếu nhập & xuất kho gần nhất.

2. **✨ Quản lý Sản phẩm Mỹ phẩm (Products)**:
   - Danh sách sản phẩm với mã SKU, tên mỹ phẩm, danh mục, đơn vị tính (Chai, Hộp, Thỏi, Tuýp...), giá nhập, giá bán lẻ, tồn kho hiện tại, trạng thái kinh doanh.
   - Tìm kiếm theo tên / SKU, lọc theo danh mục, lọc nhanh hàng sắp hết.
   - Thêm mới, chỉnh sửa, ngừng kinh doanh sản phẩm.

3. **🏷️ Quản lý Danh mục (Categories)**:
   - Chăm sóc da mặt (Skincare), Trang điểm (Makeup), Chăm sóc tóc (Haircare), Nước hoa & Hương thơm (Fragrance), Chăm sóc cơ thể (Body Care)...
   - Thêm, sửa, xóa danh mục và thống kê số sản phẩm trong nhóm.

4. **📦 Quản lý Lô hàng & Hạn sử dụng (Batches & FEFO)**:
   - Quản lý Số Lô (Lot/Batch Code), Ngày sản xuất (MFG), Hạn sử dụng (EXP).
   - Tự động tính số ngày còn lại và gán nhãn trạng thái (Còn hạn an toàn, Cận date, Đã quá hạn).
   - Hỗ trợ đề xuất xuất kho theo thứ tự ưu tiên FEFO.

5. **📥 Quản lý Nhập kho (Import Tickets)**:
   - Nhập hàng từ các đối tác cung ứng mỹ phẩm chính hãng (L'Oréal, Shiseido, AmorePacific, Cocoon...).
   - Lập phiếu với nhiều dòng sản phẩm, lưu số lô & hạn sử dụng, tự động cập nhật số lượng tồn kho.
   - Xem chi tiết và **In phiếu nhập kho** (chuẩn mẫu chứng từ kho vật tư).

6. **📤 Quản lý Xuất kho (Export Tickets)**:
   - Xuất bán lẻ / đại lý phân phối, xuất chuyển kho chi nhánh, xuất hủy hàng hỏng / quá hạn.
   - Chọn lô xuất ưu tiên FEFO, kiểm tra tồn kho khả dụng trước khi xuất.
   - Tự động trừ số lượng tồn kho và **In phiếu xuất kho**.

7. **🏢 Quản lý Điểm kho & Chi nhánh (Branches)**:
   - Kho Tổng Hà Nội, Kho TP. Hồ Chí Minh, Kho Đà Nẵng...
   - Chuyển đổi nhanh chi nhánh làm việc ngay trên thanh Header.

8. **🤝 Quản lý Nhà cung cấp (Suppliers)**:
   - Thông tin liên hệ, SĐT, Email, Địa chỉ trụ sở đối tác.

9. **👥 Phân quyền & Nhân sự (Users & Roles)**:
   - Hỗ trợ 3 cấp bậc: **ADMIN** (Toàn quyền), **MANAGER** (Quản lý kho), **STAFF** (Nhân viên nhập xuất).

10. **⚡ Chế độ Thông Minh Dual-Mode (Live API & Demo Mock)**:
    - Khi backend Spring Boot chạy -> Kết nối trực tiếp REST API qua JWT Token.
    - Khi database MySQL chưa bật -> Tự động chuyển sang chế độ Demo Mock Storage với dữ liệu mỹ phẩm phong phú và đầy đủ 100% tính năng.

---

## 🚀 Hướng Dẫn Khởi Chạy Frontend

```bash
cd frontend
npm install
npm.cmd run dev
```
cd frontend
npm.cmd run dev

Truy cập: **http://localhost:5173**

### Tài khoản thử nghiệm nhanh:
- **Admin**: `admin` / `admin123`
- **Manager**: `manager` / `manager123`
- **Staff**: `staff` / `staff123`

