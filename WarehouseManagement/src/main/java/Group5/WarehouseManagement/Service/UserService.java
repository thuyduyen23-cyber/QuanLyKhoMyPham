package Group5.WarehouseManagement.Service;

import Group5.WarehouseManagement.DTO.Request.UserCreateRequest;
import Group5.WarehouseManagement.DTO.Request.UserUpdateRequest;
import Group5.WarehouseManagement.DTO.Response.PageResponse;
import Group5.WarehouseManagement.DTO.Response.UserResponse;

public interface UserService {

    /** Tìm kiếm + lọc + phân trang người dùng. */
    PageResponse<UserResponse> search(String keyword, String role, Long branchId,
                                      int page, int size, String sortBy, String direction);

    UserResponse getById(Long id);

    UserResponse getByUsername(String username);

    UserResponse create(UserCreateRequest request);

    UserResponse update(Long id, UserUpdateRequest request);

    /** Phân quyền nhanh: chỉ đổi role (ADMIN, MANAGER, STAFF). */
    UserResponse changeRole(Long id, String role);

    /** Cập nhật thông tin của chính mình (Họ tên, SĐT, CCCD, Email, Mật khẩu nếu có). */
    UserResponse updateProfile(String username, Group5.WarehouseManagement.DTO.Request.ProfileUpdateRequest request);

    /** Khóa hoặc Mở khóa tài khoản nhân viên (ẩn nhân viên nghỉ việc, bảo toàn phiếu nhập xuất). */
    UserResponse toggleStatus(Long id, Boolean active, String currentUsername);

    /** @param currentUsername tài khoản đang thao tác, dùng để chặn tự khóa/xóa chính mình. */
    void delete(Long id, String currentUsername);
}
