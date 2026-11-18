package Group5.WarehouseManagement.Mapper;

import org.springframework.stereotype.Component;

import Group5.WarehouseManagement.DTO.Request.UserCreateRequest;
import Group5.WarehouseManagement.DTO.Request.UserUpdateRequest;
import Group5.WarehouseManagement.DTO.Response.UserResponse;
import Group5.WarehouseManagement.Entity.Branch;
import Group5.WarehouseManagement.Entity.User;

@Component
public class UserMapper {

    public User toEntity(UserCreateRequest req, Branch branch) {
        return User.builder()
                .username(req.getUsername().trim())
                .staffCode(req.getStaffCode() != null ? req.getStaffCode().trim() : null)
                .fullName(req.getFullName().trim())
                .position(req.getPosition())
                .phoneNumber(req.getPhoneNumber())
                .citizenId(req.getCitizenId())
                .email(req.getEmail())
                .branch(branch)
                .build();
    }

    public void updateEntity(User user, UserUpdateRequest req, Branch branch) {
        if (req.getStaffCode() != null) user.setStaffCode(req.getStaffCode().trim());
        user.setFullName(req.getFullName().trim());
        user.setPosition(req.getPosition());
        user.setPhoneNumber(req.getPhoneNumber());
        if (req.getCitizenId() != null) user.setCitizenId(req.getCitizenId());
        if (req.getEmail() != null) user.setEmail(req.getEmail());
        user.setBranch(branch);
    }

    public UserResponse toResponse(User user) {
        Branch b = user.getBranch();
        return UserResponse.builder()
                .userId(user.getUserId())
                .username(user.getUsername())
                .staffCode(user.getStaffCode())
                .fullName(user.getFullName())
                .position(user.getPosition())
                .role(user.getRole())
                .phoneNumber(user.getPhoneNumber())
                .citizenId(user.getCitizenId())
                .email(user.getEmail())
                .branchId(b != null ? b.getBranchId() : null)
                .branchName(b != null ? b.getBranchName() : null)
                .build();
    }
}
