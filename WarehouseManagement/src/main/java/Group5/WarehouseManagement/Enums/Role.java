package Group5.WarehouseManagement.Enums;

import Group5.WarehouseManagement.Exception.BadRequestException;

/** Các vai trò trong hệ thống. Cột users.role lưu tên của enum dưới dạng chuỗi. */
public enum Role {
    ADMIN, MANAGER, STAFF;

    public static Role from(String value) {
        if (value == null || value.isBlank()) {
            throw new BadRequestException("Vai trò không được để trống");
        }
        try {
            return Role.valueOf(value.trim().toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new BadRequestException("Vai trò '" + value + "' không hợp lệ. Chỉ chấp nhận: ADMIN, MANAGER, STAFF");
        }
    }
}
