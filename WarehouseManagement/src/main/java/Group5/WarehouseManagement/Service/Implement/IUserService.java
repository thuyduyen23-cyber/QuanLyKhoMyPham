package Group5.WarehouseManagement.Service.Implement;
import java.util.Set;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import Group5.WarehouseManagement.DTO.Response.PageResponse;
import Group5.WarehouseManagement.DTO.Request.UserCreateRequest;
import Group5.WarehouseManagement.DTO.Response.UserResponse;
import Group5.WarehouseManagement.DTO.Request.UserUpdateRequest;
import Group5.WarehouseManagement.Entity.Branch;
import Group5.WarehouseManagement.Entity.User;
import Group5.WarehouseManagement.Enums.Role;
import Group5.WarehouseManagement.Exception.BadRequestException;
import Group5.WarehouseManagement.Exception.DuplicateResourceException;
import Group5.WarehouseManagement.Exception.ResourceNotFoundException;
import Group5.WarehouseManagement.Mapper.UserMapper;
import Group5.WarehouseManagement.Repository.BranchRepository;
import Group5.WarehouseManagement.Repository.UserRepository;
import Group5.WarehouseManagement.Service.UserService;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class IUserService implements UserService {

    private static final Set<String> SORTABLE_FIELDS = Set.of("userId", "username", "fullName", "role");

    private final UserRepository userRepository;
    private final BranchRepository branchRepository;
    private final UserMapper userMapper;
    private final PasswordEncoder passwordEncoder;

    // ---------------------------------------------------------------- READ

    @Transactional(readOnly = true)
    @Override
    public PageResponse<UserResponse> search(String keyword, String role, Long branchId,
                                             int page, int size, String sortBy, String direction) {
        String kw = keyword == null ? "" : keyword.trim();
        String roleFilter = (role == null || role.isBlank()) ? null : Role.from(role).name();

        Page<User> result = userRepository.search(kw, roleFilter, branchId, buildPageable(page, size, sortBy, direction));
        return PageResponse.from(result.map(userMapper::toResponse));
    }

    @Transactional(readOnly = true)
    @Override
    public UserResponse getById(Long id) {
        return userMapper.toResponse(findUser(id));
    }

    @Transactional(readOnly = true)
    @Override
    public UserResponse getByUsername(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy tài khoản '" + username + "'"));
        return userMapper.toResponse(user);
    }

    // --------------------------------------------------------------- WRITE

    @Transactional
    @Override
    public UserResponse create(UserCreateRequest req) {
        String username = req.getUsername().trim();
        if (userRepository.existsByUsername(username)) {
            throw new DuplicateResourceException("Tên đăng nhập '" + username + "' đã tồn tại");
        }

        Role role = Role.from(req.getRole());
        Branch branch = resolveBranch(req.getBranchId());

        User user = userMapper.toEntity(req, branch);
        user.setRole(role.name());
        user.setPassword(passwordEncoder.encode(req.getPassword()));

        return userMapper.toResponse(userRepository.save(user));
    }

    @Transactional
    @Override
    public UserResponse update(Long id, UserUpdateRequest req) {
        User user = findUser(id);
        Role newRole = Role.from(req.getRole());

        // Không cho hạ quyền ADMIN cuối cùng
        if (Role.ADMIN.name().equals(user.getRole()) && newRole != Role.ADMIN) {
            ensureNotLastAdmin();
        }

        userMapper.updateEntity(user, req, resolveBranch(req.getBranchId()));
        user.setRole(newRole.name());

        if (req.getPassword() != null && !req.getPassword().isBlank()) {
            user.setPassword(passwordEncoder.encode(req.getPassword()));
        }
        return userMapper.toResponse(userRepository.save(user));
    }

    /** Phân quyền nhanh: chỉ đổi role. */
    @Transactional
    @Override
    public UserResponse changeRole(Long id, String roleValue) {
        User user = findUser(id);
        Role newRole = Role.from(roleValue);

        if (Role.ADMIN.name().equals(user.getRole()) && newRole != Role.ADMIN) {
            ensureNotLastAdmin();
        }
        user.setRole(newRole.name());
        return userMapper.toResponse(userRepository.save(user));
    }

    @Transactional
    @Override
    public void delete(Long id, String currentUsername) {
        User user = findUser(id);

        if (user.getUsername().equals(currentUsername)) {
            throw new BadRequestException("Bạn không thể tự xóa tài khoản của chính mình");
        }
        if (Role.ADMIN.name().equals(user.getRole())) {
            ensureNotLastAdmin();
        }
        userRepository.delete(user);
        // Nếu user đã gắn với phiếu nhập/xuất/kiểm kê, DB sẽ ném lỗi khóa ngoại
        // và GlobalExceptionHandler trả về 409.
    }

    // ------------------------------------------------------------- HELPERS

    private User findUser(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy người dùng với id = " + id));
    }

    private Branch resolveBranch(Long branchId) {
        if (branchId == null) {
            return null;
        }
        Branch branch = branchRepository.findById(branchId)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy chi nhánh với id = " + branchId));
        if (Boolean.FALSE.equals(branch.getIsActive())) {
            throw new BadRequestException("Chi nhánh '" + branch.getBranchName() + "' đã ngừng hoạt động");
        }
        return branch;
    }

    private void ensureNotLastAdmin() {
        if (userRepository.countByRole(Role.ADMIN.name()) <= 1) {
            throw new BadRequestException("Hệ thống phải còn ít nhất một tài khoản ADMIN");
        }
    }

    private Pageable buildPageable(int page, int size, String sortBy, String direction) {
        String sortField = SORTABLE_FIELDS.contains(sortBy) ? sortBy : "userId";
        Sort.Direction dir = "desc".equalsIgnoreCase(direction) ? Sort.Direction.DESC : Sort.Direction.ASC;
        return PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 100), Sort.by(dir, sortField));
    }
}
