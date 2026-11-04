package Group5.WarehouseManagement.Service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import Group5.WarehouseManagement.DTO.Request.StorageLocationRequest;
import Group5.WarehouseManagement.DTO.Response.StorageLocationResponse;
import Group5.WarehouseManagement.Entity.Branch;
import Group5.WarehouseManagement.Entity.StorageLocation;
import Group5.WarehouseManagement.Exception.DuplicateResourceException;
import Group5.WarehouseManagement.Exception.ResourceNotFoundException;
import Group5.WarehouseManagement.Mapper.StorageLocationMapper;
import Group5.WarehouseManagement.Repository.BranchRepository;
import Group5.WarehouseManagement.Repository.ProductRepository;
import Group5.WarehouseManagement.Repository.StorageLocationRepository;
import Group5.WarehouseManagement.Service.Implement.IStorageLocationService;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class StorageLocationService implements IStorageLocationService {

    private final StorageLocationRepository locationRepository;
    private final ProductRepository productRepository;
    private final BranchRepository branchRepository; // do Hoài Ngọc viết
    private final StorageLocationMapper locationMapper;

    /** Lấy tất cả vị trí, hoặc chỉ các vị trí của một chi nhánh nếu có branchId. */
    @Transactional(readOnly = true)
    @Override
    public List<StorageLocationResponse> getAll(Long branchId) {
        List<StorageLocation> list = (branchId == null)
                ? locationRepository.findAll()
                : locationRepository.findByBranch_BranchId(branchId);
        return list.stream().map(locationMapper::toResponse).toList();
    }

    @Transactional(readOnly = true)
    @Override
    public StorageLocationResponse getById(Long id) {
        return locationMapper.toResponse(findOrThrow(id));
    }

    @Transactional
    @Override
    public StorageLocationResponse create(StorageLocationRequest request) {
        Branch branch = findBranch(request.getBranchId());
        String name = request.getLocationName().trim();
        if (locationRepository.existsByBranch_BranchIdAndLocationNameIgnoreCase(request.getBranchId(), name)) {
            throw new DuplicateResourceException("Vị trí '" + name + "' đã tồn tại trong kho này");
        }
        return locationMapper.toResponse(locationRepository.save(locationMapper.toEntity(request, branch)));
    }

    @Transactional
    @Override
    public StorageLocationResponse update(Long id, StorageLocationRequest request) {
        StorageLocation location = findOrThrow(id);
        Branch branch = findBranch(request.getBranchId());
        String name = request.getLocationName().trim();

        boolean changed = !location.getBranch().getBranchId().equals(request.getBranchId())
                || !location.getLocationName().equalsIgnoreCase(name);
        if (changed && locationRepository.existsByBranch_BranchIdAndLocationNameIgnoreCase(
                request.getBranchId(), name)) {
            throw new DuplicateResourceException("Vị trí '" + name + "' đã tồn tại trong kho này");
        }
        locationMapper.updateEntity(location, request, branch);
        return locationMapper.toResponse(locationRepository.save(location));
    }

    @Transactional
    @Override
    public void delete(Long id) {
        StorageLocation location = findOrThrow(id);
        if (productRepository.existsByStorageLocation_LocationId(id)) {
            throw new DuplicateResourceException(
                    "Không thể xóa vị trí '" + location.getLocationName() + "' vì vẫn còn sản phẩm đặt tại đây");
        }
        locationRepository.delete(location);
    }

    private StorageLocation findOrThrow(Long id) {
        return locationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Vị trí kho" + " không tồn tại với id = " + id));
    }

    private Branch findBranch(Long branchId) {
        return branchRepository.findById(branchId)
                .orElseThrow(() -> new ResourceNotFoundException("Chi nhánh/kho" + " không tồn tại với id = " + branchId));
    }
}