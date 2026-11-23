package Group5.WarehouseManagement.Controller;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import Group5.WarehouseManagement.DTO.Request.LoginRequest;
import Group5.WarehouseManagement.DTO.Request.ProfileUpdateRequest;
import Group5.WarehouseManagement.DTO.Response.LoginResponse;
import Group5.WarehouseManagement.DTO.Response.UserResponse;
import Group5.WarehouseManagement.Service.AuthService;
import Group5.WarehouseManagement.Service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final UserService userService;

    /** Đăng nhập, trả về JWT + thông tin user. */
    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    /** Lấy thông tin tài khoản đang đăng nhập (frontend dùng để hiển thị tên, phân menu theo role). */
    @GetMapping("/me")
    public ResponseEntity<UserResponse> me(Authentication authentication) {
        return ResponseEntity.ok(userService.getByUsername(authentication.getName()));
    }

    /** Cập nhật thông tin của chính mình (Họ tên, SĐT, CCCD, Email, Mật khẩu nếu có). */
    @PutMapping("/profile")
    public ResponseEntity<UserResponse> updateProfile(
            Authentication authentication,
            @Valid @RequestBody ProfileUpdateRequest request) {
        return ResponseEntity.ok(userService.updateProfile(authentication.getName(), request));
    }
}
