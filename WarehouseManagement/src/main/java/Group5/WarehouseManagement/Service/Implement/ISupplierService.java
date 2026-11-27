package Group5.WarehouseManagement.Service.Implement;

import java.util.Set;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import Group5.WarehouseManagement.DTO.Request.SupplierRequest;
import Group5.WarehouseManagement.DTO.Response.PageResponse;
import Group5.WarehouseManagement.DTO.Response.SupplierResponse;
import Group5.WarehouseManagement.Entity.Supplier;
import Group5.WarehouseManagement.Exception.BadRequestException;
import Group5.WarehouseManagement.Exception.DuplicateResourceException;
import Group5.WarehouseManagement.Exception.ResourceNotFoundException;
import Group5.WarehouseManagement.Mapper.SupplierMapper;
import Group5.WarehouseManagement.Repository.ImportTicketRepository;
import Group5.WarehouseManagement.Repository.SupplierRepository;
import Group5.WarehouseManagement.Service.SupplierService;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ISupplierService implements SupplierService {

    private static final Set<String> SORTABLE_FIELDS = Set.of("id", "name", "phone", "email", "address");
    private static final int MAX_PAGE_SIZE = 100;

    private final SupplierRepository supplierRepository;
    private final SupplierMapper supplierMapper;
    private final ImportTicketRepository importTicketRepository;

    @Override
    @Transactional(readOnly = true)
    public PageResponse<SupplierResponse> search(String keyword, int page, int size, String sortBy,
            String direction) {
        Pageable pageable = buildPageable(page, size, sortBy, direction);
        Page<Supplier> result;
        if (keyword == null || keyword.isBlank()) {
            result = supplierRepository.findAll(pageable);
        } else {
            result = supplierRepository.search(keyword.trim(), pageable);
        }
        return PageResponse.from(result.map(supplierMapper::toResponse));
    }

    @Override
    @Transactional(readOnly = true)
    public SupplierResponse getById(Long id) {
        return supplierMapper.toResponse(findOrThrow(id));
    }

    @Override
    @Transactional
    public SupplierResponse create(SupplierRequest request) {
        String name = request.getName().trim();
        if (supplierRepository.existsByNameIgnoreCase(name)) {
            throw new DuplicateResourceException("Nhà cung cấp '" + name + "' đã tồn tại");
        }
        if (request.getPhone() != null && !request.getPhone().isBlank() && supplierRepository.existsByPhone(request.getPhone().trim())) {
            throw new DuplicateResourceException("Số điện thoại '" + request.getPhone().trim() + "' đã được sử dụng bởi nhà cung cấp khác");
        }
        if (request.getEmail() != null && !request.getEmail().isBlank() && supplierRepository.existsByEmailIgnoreCase(request.getEmail().trim())) {
            throw new DuplicateResourceException("Email '" + request.getEmail().trim() + "' đã được sử dụng bởi nhà cung cấp khác");
        }
        if (request.getAddress() != null && !request.getAddress().isBlank() && supplierRepository.existsByAddressIgnoreCase(request.getAddress().trim())) {
            throw new DuplicateResourceException("Địa chỉ '" + request.getAddress().trim() + "' đã bị trùng với nhà cung cấp khác");
        }
        Supplier saved = supplierRepository.save(supplierMapper.toEntity(request));
        return supplierMapper.toResponse(saved);
    }

    @Override
    @Transactional
    public SupplierResponse update(Long id, SupplierRequest request) {
        Supplier supplier = findOrThrow(id);
        String name = request.getName().trim();
        if (supplierRepository.existsByNameIgnoreCaseAndIdNot(name, id)) {
            throw new DuplicateResourceException("Nhà cung cấp '" + name + "' đã tồn tại");
        }
        if (request.getPhone() != null && !request.getPhone().isBlank() && supplierRepository.existsByPhoneAndIdNot(request.getPhone().trim(), id)) {
            throw new DuplicateResourceException("Số điện thoại '" + request.getPhone().trim() + "' đã được sử dụng bởi nhà cung cấp khác");
        }
        if (request.getEmail() != null && !request.getEmail().isBlank() && supplierRepository.existsByEmailIgnoreCaseAndIdNot(request.getEmail().trim(), id)) {
            throw new DuplicateResourceException("Email '" + request.getEmail().trim() + "' đã được sử dụng bởi nhà cung cấp khác");
        }
        if (request.getAddress() != null && !request.getAddress().isBlank() && supplierRepository.existsByAddressIgnoreCaseAndIdNot(request.getAddress().trim(), id)) {
            throw new DuplicateResourceException("Địa chỉ '" + request.getAddress().trim() + "' đã bị trùng với nhà cung cấp khác");
        }
        supplierMapper.updateEntity(supplier, request);
        return supplierMapper.toResponse(supplierRepository.save(supplier));
    }

    @Override
    @Transactional
    public void delete(Long id) {
        Supplier supplier = findOrThrow(id);
        boolean currentActive = supplier.getIsActive() == null || supplier.getIsActive();
        supplier.setIsActive(!currentActive);
        supplierRepository.save(supplier);
    }

    private Supplier findOrThrow(Long id) {
        return supplierRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy nhà cung cấp với id = " + id));
    }

    private Pageable buildPageable(int page, int size, String sortBy, String direction) {
        if (!SORTABLE_FIELDS.contains(sortBy)) {
            throw new BadRequestException("Không hỗ trợ sắp xếp theo '" + sortBy + "'. Chỉ hỗ trợ: " + SORTABLE_FIELDS);
        }
        Sort.Direction dir = "desc".equalsIgnoreCase(direction) ? Sort.Direction.DESC : Sort.Direction.ASC;
        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), MAX_PAGE_SIZE);
        return PageRequest.of(safePage, safeSize, Sort.by(dir, sortBy));
    }
}
