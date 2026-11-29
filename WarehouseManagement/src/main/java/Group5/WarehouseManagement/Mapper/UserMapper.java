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
                .isActive(true)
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
        if (req.getIsActive() != null) {
            user.setIsActive(req.getIsActive());
        } else if (req.getActive() != null) {
            user.setIsActive(req.getActive());
        }
        user.setBranch(branch);
    }

    public UserResponse toResponse(User user) {
        Branch b = user.getBranch();
        boolean activeState = user.getIsActive() == null || user.getIsActive();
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
                .isActive(activeState)
                .active(activeState)
                .build();
    }
}
