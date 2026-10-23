package Group5.WarehouseManagement.Service;

import Group5.WarehouseManagement.DTO.Request.LoginRequest;
import Group5.WarehouseManagement.DTO.Response.LoginResponse;

public interface AuthService {

    /** Xác thực tài khoản và trả về JWT cùng thông tin user. */
    LoginResponse login(LoginRequest request);
}
