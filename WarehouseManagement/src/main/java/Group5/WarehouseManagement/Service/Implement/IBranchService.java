package Group5.WarehouseManagement.Service.Implement;

import java.util.List;
import java.util.Set;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import Group5.WarehouseManagement.DTO.Request.BranchRequest;
import Group5.WarehouseManagement.DTO.Response.BranchResponse;
import Group5.WarehouseManagement.DTO.Response.PageResponse;
import Group5.WarehouseManagement.Entity.Branch;
import Group5.WarehouseManagement.Exception.BadRequestException;
import Group5.WarehouseManagement.Exception.DuplicateResourceException;
import Group5.WarehouseManagement.Exception.ResourceNotFoundException;
import Group5.WarehouseManagement.Mapper.BranchMapper;
import Group5.WarehouseManagement.Repository.BranchRepository;
import Group5.WarehouseManagement.Repository.UserRepository;
import Group5.WarehouseManagement.Service.BranchService;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class IBranchService implements BranchService {

    private static final Set<String> SORTABLE_FIELDS = Set.of("branchId", "branchName");

    private final BranchRepository branchRepository;
    private final UserRepository userRepository;
    private final BranchMapper branchMapper;

    @Transactional(readOnly = true)
    @Override
    public PageResponse<BranchResponse> search(String keyword, int page, int size, String sortBy, String direction) {
        String kw = keyword == null ? "" : keyword.trim();
        Page<Branch> result = branchRepository.findByBranchNameContainingIgnoreCase(kw,
                buildPageable(page, size, sortBy, direction));
        return PageResponse.from(result.map(branchMapper::toResponse));
    }

    /** Danh sách chi nhánh đang hoạt động, dùng cho dropdown ở frontend. */
    @Transactional(readOnly = true)
    @Override
    public List<BranchResponse> getActiveBranches() {
        return branchRepository.findByIsActiveTrueOrderByBranchNameAsc()
                .stream().map(branchMapper::toResponse).toList();
    }

    @Transactional(readOnly = true)
    @Override
    public BranchResponse getById(Long id) {
        return branchMapper.toResponse(findBranch(id));
    }

    @Transactional
    @Override
    public BranchResponse create(BranchRequest req) {
        String name = req.getBranchName().trim();
        if (branchRepository.existsByBranchNameIgnoreCase(name)) {
            throw new DuplicateResourceException("Chi nhánh '" + name + "' đã tồn tại");
        }
        if (req.getPhoneNumber() != null && !req.getPhoneNumber().isBlank() && branchRepository.existsByPhoneNumber(req.getPhoneNumber().trim())) {
            throw new DuplicateResourceException("Số điện thoại '" + req.getPhoneNumber().trim() + "' đã được sử dụng bởi điểm kho khác");
        }
        if (req.getEmail() != null && !req.getEmail().isBlank() && branchRepository.existsByEmailIgnoreCase(req.getEmail().trim())) {
            throw new DuplicateResourceException("Email '" + req.getEmail().trim() + "' đã được sử dụng bởi điểm kho khác");
        }
        if (req.getAddress() != null && !req.getAddress().isBlank() && branchRepository.existsByAddressIgnoreCase(req.getAddress().trim())) {
            throw new DuplicateResourceException("Địa chỉ '" + req.getAddress().trim() + "' đã bị trùng với một điểm kho khác");
        }
        return branchMapper.toResponse(branchRepository.save(branchMapper.toEntity(req)));
    }

    @Transactional
    @Override
    public BranchResponse update(Long id, BranchRequest req) {
        Branch branch = findBranch(id);
        String name = req.getBranchName().trim();
        if (branchRepository.existsByBranchNameIgnoreCaseAndBranchIdNot(name, id)) {
            throw new DuplicateResourceException("Chi nhánh '" + name + "' đã tồn tại");
        }
        if (req.getPhoneNumber() != null && !req.getPhoneNumber().isBlank() && branchRepository.existsByPhoneNumberAndBranchIdNot(req.getPhoneNumber().trim(), id)) {
            throw new DuplicateResourceException("Số điện thoại '" + req.getPhoneNumber().trim() + "' đã được sử dụng bởi điểm kho khác");
        }
        if (req.getEmail() != null && !req.getEmail().isBlank() && branchRepository.existsByEmailIgnoreCaseAndBranchIdNot(req.getEmail().trim(), id)) {
            throw new DuplicateResourceException("Email '" + req.getEmail().trim() + "' đã được sử dụng bởi điểm kho khác");
        }
        if (req.getAddress() != null && !req.getAddress().isBlank() && branchRepository.existsByAddressIgnoreCaseAndBranchIdNot(req.getAddress().trim(), id)) {
            throw new DuplicateResourceException("Địa chỉ '" + req.getAddress().trim() + "' đã bị trùng với một điểm kho khác");
        }
        branchMapper.updateEntity(branch, req);
        return branchMapper.toResponse(branchRepository.save(branch));
    }

    /** Bật / tắt hoạt động của chi nhánh (xóa mềm). */
    @Transactional
    @Override
    public BranchResponse changeStatus(Long id, boolean active) {
        Branch branch = findBranch(id);
        branch.setIsActive(active);
        return branchMapper.toResponse(branchRepository.save(branch));
    }

    @Transactional
    @Override
    public void delete(Long id) {
        Branch branch = findBranch(id);
        if (userRepository.existsByBranch_BranchId(id)) {
            throw new BadRequestException(
                    "Chi nhánh đang có nhân viên trực thuộc, hãy chuyển nhân viên sang chi nhánh khác hoặc ngừng hoạt động chi nhánh");
        }
        branchRepository.delete(branch);
        // Nếu chi nhánh còn dữ liệu ở bảng khác (tồn kho, phiếu...), DB ném lỗi khóa ngoại -> 409.
    }

    private Branch findBranch(Long id) {
        return branchRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy chi nhánh với id = " + id));
    }

    private Pageable buildPageable(int page, int size, String sortBy, String direction) {
        String sortField = SORTABLE_FIELDS.contains(sortBy) ? sortBy : "branchId";
        Sort.Direction dir = "desc".equalsIgnoreCase(direction) ? Sort.Direction.DESC : Sort.Direction.ASC;
        return PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 100), Sort.by(dir, sortField));
    }
}
