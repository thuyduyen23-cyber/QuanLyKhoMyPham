package Group5.WarehouseManagement.Service.Implement;


import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import Group5.WarehouseManagement.DTO.Request.LoginRequest;
import Group5.WarehouseManagement.DTO.Response.LoginResponse;
import Group5.WarehouseManagement.Entity.User;
import Group5.WarehouseManagement.Exception.ResourceNotFoundException;
import Group5.WarehouseManagement.Mapper.UserMapper;
import Group5.WarehouseManagement.Repository.UserRepository;
import Group5.WarehouseManagement.Security.JwtUtil;
import Group5.WarehouseManagement.Service.AuthService;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class IAuthService implements AuthService {

    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final UserMapper userMapper;
    private final JwtUtil jwtUtil;

    @Transactional(readOnly = true)
    @Override
    public LoginResponse login(LoginRequest req) {
        // Sai tài khoản/mật khẩu -> BadCredentialsException -> GlobalExceptionHandler trả 401
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(req.getUsername().trim(), req.getPassword()));

        User user = userRepository.findByUsername(req.getUsername().trim())
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy tài khoản"));

        return LoginResponse.builder()
                .token(jwtUtil.generateToken(user.getUsername(), user.getRole()))
                .user(userMapper.toResponse(user))
                .build();
    }
}
