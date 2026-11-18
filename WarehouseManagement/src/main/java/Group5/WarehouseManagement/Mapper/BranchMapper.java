package Group5.WarehouseManagement.Mapper;

import org.springframework.stereotype.Component;

import Group5.WarehouseManagement.DTO.Request.BranchRequest;
import Group5.WarehouseManagement.DTO.Response.BranchResponse;
import Group5.WarehouseManagement.Entity.Branch;

@Component
public class BranchMapper {

    public Branch toEntity(BranchRequest req) {
        return Branch.builder()
                .branchCode(req.getBranchCode() != null ? req.getBranchCode().trim() : null)
                .branchName(req.getBranchName().trim())
                .address(req.getAddress())
                .phoneNumber(req.getPhoneNumber())
                .email(req.getEmail())
                .isActive(req.getIsActive() != null ? req.getIsActive() : Boolean.TRUE)
                .build();
    }

    public void updateEntity(Branch branch, BranchRequest req) {
        if (req.getBranchCode() != null) branch.setBranchCode(req.getBranchCode().trim());
        branch.setBranchName(req.getBranchName().trim());
        branch.setAddress(req.getAddress());
        branch.setPhoneNumber(req.getPhoneNumber());
        branch.setEmail(req.getEmail());
        if (req.getIsActive() != null) {
            branch.setIsActive(req.getIsActive());
        }
    }

    public BranchResponse toResponse(Branch branch) {
        return BranchResponse.builder()
                .branchId(branch.getBranchId())
                .branchCode(branch.getBranchCode())
                .branchName(branch.getBranchName())
                .address(branch.getAddress())
                .phoneNumber(branch.getPhoneNumber())
                .email(branch.getEmail())
                .isActive(branch.getIsActive())
                .build();
    }
}
