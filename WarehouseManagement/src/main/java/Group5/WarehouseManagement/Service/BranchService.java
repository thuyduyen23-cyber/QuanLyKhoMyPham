package Group5.WarehouseManagement.Service;

import java.util.List;

import Group5.WarehouseManagement.DTO.Request.BranchRequest;
import Group5.WarehouseManagement.DTO.Response.BranchResponse;
import Group5.WarehouseManagement.DTO.Response.PageResponse;

public interface BranchService {

    PageResponse<BranchResponse> search(String keyword, int page, int size, String sortBy, String direction);

    /** Chi nhánh đang hoạt động, dùng cho dropdown. */
    List<BranchResponse> getActiveBranches();

    BranchResponse getById(Long id);

    BranchResponse create(BranchRequest request);

    BranchResponse update(Long id, BranchRequest request);

    /** Bật / tắt hoạt động (xóa mềm). */
    BranchResponse changeStatus(Long id, boolean active);

    void delete(Long id);
}
