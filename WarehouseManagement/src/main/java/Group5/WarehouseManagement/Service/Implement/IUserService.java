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
import Group5.WarehouseManagement.DTO.Request.ProfileUpdateRequest;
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
            throw new DuplicateResourceException("Tên đăng nhập '" + username + "' đã tồn tại trên hệ thống");
        }

        if (req.getStaffCode() != null && !req.getStaffCode().isBlank()) {
            String staffCode = req.getStaffCode().trim().toUpperCase();
            if (userRepository.existsByStaffCodeIgnoreCase(staffCode)) {
                throw new DuplicateResourceException("Mã nhân viên '" + staffCode + "' đã tồn tại trên hệ thống");
            }
        }

        if (req.getCitizenId() != null && !req.getCitizenId().isBlank()) {
            String citizenId = req.getCitizenId().trim();
            if (userRepository.existsByCitizenId(citizenId)) {
                throw new DuplicateResourceException("Số CCCD '" + citizenId + "' đã được đăng ký bởi nhân sự khác");
            }
        }

        if (req.getPhoneNumber() != null && !req.getPhoneNumber().isBlank()) {
            String phone = req.getPhoneNumber().trim();
            if (userRepository.existsByPhoneNumber(phone)) {
                throw new DuplicateResourceException("Số điện thoại '" + phone + "' đã được sử dụng trên hệ thống");
            }
        }

        if (req.getEmail() != null && !req.getEmail().isBlank()) {
            String email = req.getEmail().trim().toLowerCase();
            if (userRepository.existsByEmailIgnoreCase(email)) {
                throw new DuplicateResourceException("Email '" + email + "' đã được sử dụng trên hệ thống");
            }
        }

        Role role = Role.from(req.getRole());
        if (Role.ADMIN.equals(role)) {
            throw new BadRequestException("Hệ thống chỉ duy trì 1 tài khoản Quản trị viên (ADMIN) duy nhất. Bạn chỉ có thể tạo tài khoản QUẢN LÝ (MANAGER) hoặc NHÂN VIÊN (STAFF)!");
        }
        if ((Role.MANAGER.equals(role) || Role.STAFF.equals(role)) && req.getBranchId() == null) {
            throw new BadRequestException("Nhân sự vai trò " + role.name() + " bắt buộc phải được gán vào một chi nhánh/điểm kho cụ thể");
        }

        Branch branch = resolveBranch(req.getBranchId());

        User user = userMapper.toEntity(req, branch);
        user.setRole(role.name());
        user.setStaffCode(resolveRoleStaffCode(role, req.getStaffCode(), null));
        user.setPassword(passwordEncoder.encode(req.getPassword()));

        return userMapper.toResponse(userRepository.save(user));
    }

    @Transactional
    @Override
    public UserResponse update(Long id, UserUpdateRequest req) {
        User user = findUser(id);
        Role newRole = Role.from(req.getRole());

        // Không được gán quyền ADMIN (chỉ cho phép MANAGER hoặc STAFF)
        if (!Role.ADMIN.name().equals(user.getRole()) && Role.ADMIN.equals(newRole)) {
            throw new BadRequestException("Không thể gán quyền Quản trị viên (ADMIN). Chỉ được gán QUẢN LÝ (MANAGER) hoặc NHÂN VIÊN (STAFF)!");
        }

        // Không cho hạ quyền ADMIN cuối cùng
        if (Role.ADMIN.name().equals(user.getRole()) && newRole != Role.ADMIN) {
            ensureNotLastAdmin();
        }

        // Kiểm tra trùng lặp Mã nhân viên với người dùng khác
        if (req.getStaffCode() != null && !req.getStaffCode().isBlank()) {
            String staffCode = req.getStaffCode().trim().toUpperCase();
            if (userRepository.existsByStaffCodeIgnoreCaseAndUserIdNot(staffCode, id)) {
                throw new DuplicateResourceException("Mã nhân viên '" + staffCode + "' đã được sử dụng bởi nhân sự khác");
            }
        }

        // Kiểm tra trùng lặp CCCD với người dùng khác
        if (req.getCitizenId() != null && !req.getCitizenId().isBlank()) {
            String citizenId = req.getCitizenId().trim();
            if (userRepository.existsByCitizenIdAndUserIdNot(citizenId, id)) {
                throw new DuplicateResourceException("Số CCCD '" + citizenId + "' đã được sử dụng bởi nhân sự khác");
            }
        }

        // Kiểm tra trùng lặp Số điện thoại với người dùng khác
        if (req.getPhoneNumber() != null && !req.getPhoneNumber().isBlank()) {
            String phone = req.getPhoneNumber().trim();
            if (userRepository.existsByPhoneNumberAndUserIdNot(phone, id)) {
                throw new DuplicateResourceException("Số điện thoại '" + phone + "' đã được sử dụng bởi nhân sự khác");
            }
        }

        // Kiểm tra trùng lặp Email với người dùng khác (không phân biệt hoa/thường)
        if (req.getEmail() != null && !req.getEmail().isBlank()) {
            String email = req.getEmail().trim().toLowerCase();
            if (userRepository.existsByEmailIgnoreCaseAndUserIdNot(email, id)) {
                throw new DuplicateResourceException("Email '" + email + "' đã được sử dụng bởi nhân sự khác");
            }
        }

        if ((Role.MANAGER.equals(newRole) || Role.STAFF.equals(newRole)) && req.getBranchId() == null) {
            throw new BadRequestException("Nhân sự vai trò " + newRole.name() + " bắt buộc phải được gán vào một chi nhánh/điểm kho cụ thể");
        }

        // Tuyệt đối không cho phép khóa tài khoản ADMIN
        if (Role.ADMIN.name().equalsIgnoreCase(user.getRole())
                && (Boolean.FALSE.equals(req.getIsActive()) || Boolean.FALSE.equals(req.getActive()))) {
            throw new BadRequestException("Không được phép khóa tài khoản Quản trị viên (ADMIN)!");
        }

        userMapper.updateEntity(user, req, Role.ADMIN.equals(newRole) ? null : resolveBranch(req.getBranchId()));
        if (Role.ADMIN.name().equalsIgnoreCase(user.getRole()) || Role.ADMIN.equals(newRole)) {
            user.setIsActive(true);
            user.setBranch(null);
            user.setPhoneNumber(null);
            user.setEmail(null);
        }
        user.setRole(newRole.name());
        user.setStaffCode(resolveRoleStaffCode(newRole, req.getStaffCode(), user.getUserId()));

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

        if (Role.ADMIN.name().equals(user.getRole())) {
            throw new BadRequestException("Tài khoản Quản trị viên (ADMIN) là duy nhất và cố định, không thể thay đổi vai trò!");
        }

        if (Role.ADMIN.equals(newRole)) {
            throw new BadRequestException("Hệ thống chỉ duy trì 1 tài khoản ADMIN duy nhất, tuyệt đối không được gán quyền ADMIN!");
        }

        user.setRole(newRole.name());
        user.setStaffCode(resolveRoleStaffCode(newRole, null, user.getUserId()));
        return userMapper.toResponse(userRepository.save(user));
    }

    @Transactional
    @Override
    public UserResponse toggleStatus(Long id, Boolean active, String currentUsername) {
        User user = findUser(id);
        if (user.getUsername().equalsIgnoreCase(currentUsername)) {
            throw new BadRequestException("Bạn không thể tự khóa tài khoản của chính mình!");
        }
        if (Role.ADMIN.name().equalsIgnoreCase(user.getRole())) {
            throw new BadRequestException("Tài khoản Quản trị viên (ADMIN) là cố định, không được phép khóa hoặc xóa!");
        }
        boolean currentActive = user.getIsActive() == null || user.getIsActive();
        boolean nextActive = active != null ? active : !currentActive;
        user.setIsActive(nextActive);
        return userMapper.toResponse(userRepository.save(user));
    }

    @Transactional
    @Override
    public void delete(Long id, String currentUsername) {
        User user = findUser(id);

        if (user.getUsername().equalsIgnoreCase(currentUsername)) {
            throw new BadRequestException("Bạn không thể tự khóa hoặc xóa tài khoản của chính mình!");
        }
        if (Role.ADMIN.name().equalsIgnoreCase(user.getRole())) {
            throw new BadRequestException("Tài khoản Quản trị viên (ADMIN) không được phép khóa hoặc xóa!");
        }
        // Không xóa cứng để bảo toàn dữ liệu các phiếu nhập kho, xuất kho đã lập bởi nhân viên này;
        // chuyển sang khóa tài khoản & ẩn nhân viên đã nghỉ việc.
        boolean currentActive = user.getIsActive() == null || user.getIsActive();
        user.setIsActive(!currentActive);
        userRepository.save(user);
    }

    @Transactional
    @Override
    public UserResponse updateProfile(String username, ProfileUpdateRequest req) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy người dùng '" + username + "'"));

        // Kiểm tra trùng lặp CCCD với người dùng khác
        if (req.getCitizenId() != null && !req.getCitizenId().isBlank()) {
            String citizenId = req.getCitizenId().trim();
            if (userRepository.existsByCitizenIdAndUserIdNot(citizenId, user.getUserId())) {
                throw new DuplicateResourceException("Số CCCD '" + citizenId + "' đã được sử dụng bởi nhân sự khác");
            }
        }

        // Kiểm tra trùng lặp SĐT với người dùng khác
        if (req.getPhoneNumber() != null && !req.getPhoneNumber().isBlank()) {
            String phone = req.getPhoneNumber().trim();
            if (userRepository.existsByPhoneNumberAndUserIdNot(phone, user.getUserId())) {
                throw new DuplicateResourceException("Số điện thoại '" + phone + "' đã được sử dụng bởi nhân sự khác");
            }
        }

        // Kiểm tra trùng lặp Email với người dùng khác (không phân biệt hoa/thường)
        if (req.getEmail() != null && !req.getEmail().isBlank()) {
            String email = req.getEmail().trim().toLowerCase();
            if (userRepository.existsByEmailIgnoreCaseAndUserIdNot(email, user.getUserId())) {
                throw new DuplicateResourceException("Email '" + email + "' đã được sử dụng bởi nhân sự khác");
            }
        }

        user.setFullName(req.getFullName().trim());
        if (Role.ADMIN.name().equalsIgnoreCase(user.getRole())) {
            user.setPhoneNumber(null);
            user.setEmail(null);
            user.setBranch(null);
            if (req.getCitizenId() != null && !req.getCitizenId().isBlank()) {
                user.setCitizenId(req.getCitizenId().trim());
            }
        } else {
            if (req.getPhoneNumber() == null || req.getPhoneNumber().isBlank()) {
                throw new BadRequestException("Số điện thoại không được để trống");
            }
            if (req.getCitizenId() == null || req.getCitizenId().isBlank()) {
                throw new BadRequestException("Số CCCD không được để trống");
            }
            if (req.getEmail() == null || req.getEmail().isBlank()) {
                throw new BadRequestException("Email không được để trống");
            }
            user.setPhoneNumber(req.getPhoneNumber().trim());
            user.setCitizenId(req.getCitizenId().trim());
            user.setEmail(req.getEmail().trim().toLowerCase());
        }

        if (req.getNewPassword() != null && !req.getNewPassword().isBlank()) {
            if (req.getOldPassword() == null || !passwordEncoder.matches(req.getOldPassword(), user.getPassword())) {
                throw new BadRequestException("Mật khẩu hiện tại không chính xác");
            }
            user.setPassword(passwordEncoder.encode(req.getNewPassword()));
        }

        return userMapper.toResponse(userRepository.save(user));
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

    private String resolveRoleStaffCode(Role role, String requestedCode, Long excludeUserId) {
        if (Role.ADMIN.equals(role)) {
            return "NV-ADMIN-00";
        }
        String prefix = Role.MANAGER.equals(role) ? "MGR" : "STAFF";
        String expectedPattern = "^NV-" + prefix + "-\\d+$";
        if (requestedCode != null && requestedCode.trim().toUpperCase().matches(expectedPattern)) {
            return requestedCode.trim().toUpperCase();
        }
        int maxSeq = 0;
        String extractPrefix = "NV-" + prefix + "-";
        for (User u : userRepository.findAll()) {
            if (excludeUserId != null && excludeUserId.equals(u.getUserId())) {
                continue;
            }
            String code = u.getStaffCode();
            if (code != null && code.trim().toUpperCase().startsWith(extractPrefix)) {
                try {
                    int num = Integer.parseInt(code.trim().substring(extractPrefix.length()));
                    if (num > maxSeq) {
                        maxSeq = num;
                    }
                } catch (NumberFormatException ignored) {
                }
            }
        }
        return String.format("NV-%s-%02d", prefix, maxSeq + 1);
    }

    private Pageable buildPageable(int page, int size, String sortBy, String direction) {
        String sortField = SORTABLE_FIELDS.contains(sortBy) ? sortBy : "userId";
        Sort.Direction dir = "desc".equalsIgnoreCase(direction) ? Sort.Direction.DESC : Sort.Direction.ASC;
        return PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 100), Sort.by(dir, sortField));
    }
}
