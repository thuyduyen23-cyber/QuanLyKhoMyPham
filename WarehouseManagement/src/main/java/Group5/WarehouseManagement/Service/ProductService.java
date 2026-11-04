package Group5.WarehouseManagement.Service;

import java.math.BigDecimal;
import java.util.Set;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import Group5.WarehouseManagement.DTO.Request.ProductRequest;
import Group5.WarehouseManagement.DTO.Response.ProductResponse;
import Group5.WarehouseManagement.Entity.Category;
import Group5.WarehouseManagement.Entity.Product;
import Group5.WarehouseManagement.Entity.StorageLocation;
import Group5.WarehouseManagement.Exception.DuplicateResourceException;
import Group5.WarehouseManagement.Exception.ResourceNotFoundException;
import Group5.WarehouseManagement.Mapper.ProductMapper;
import Group5.WarehouseManagement.Repository.CategoryRepository;
import Group5.WarehouseManagement.Repository.ProductRepository;
import Group5.WarehouseManagement.Repository.StorageLocationRepository;
import Group5.WarehouseManagement.Service.Implement.IProductService;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ProductService implements IProductService {

    private static final String STATUS_ACTIVE = "ACTIVE";
    private static final String STATUS_INACTIVE = "INACTIVE";
    private static final String STATUS_ALL = "ALL";

    /** Chỉ cho phép sắp xếp theo các trường này, tránh client truyền tên trường bất kỳ. */
    private static final Set<String> SORTABLE_FIELDS =
            Set.of("productId", "sku", "productName", "importPrice", "sellingPrice", "minStock");

    private static final BigDecimal MAX_PRICE = new BigDecimal("999999999999");

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final StorageLocationRepository storageLocationRepository;
    private final ProductMapper productMapper;

    /**
     * Tra cứu sản phẩm: tìm theo tên, lọc danh mục, lọc khoảng giá bán, lọc trạng thái,
     * sắp xếp và phân trang. Mọi tham số lọc đều không bắt buộc.
     * status: ACTIVE (mặc định), INACTIVE hoặc ALL.
     */
    @Transactional(readOnly = true)
    @Override
    public Page<ProductResponse> search(String name, Long categoryId, BigDecimal minPrice, BigDecimal maxPrice,
                                        String status, int page, int size, String sortBy, String sortDir) {
        String keyword = (name == null) ? "" : name.trim();
        BigDecimal min = (minPrice == null) ? BigDecimal.ZERO : minPrice;
        BigDecimal max = (maxPrice == null) ? MAX_PRICE : maxPrice;
        if (min.compareTo(max) > 0) {
            throw new IllegalArgumentException("Giá tối thiểu không được lớn hơn giá tối đa");
        }

        String statusFilter = (status == null || status.isBlank()) ? STATUS_ACTIVE : status.trim().toUpperCase();
        if (!Set.of(STATUS_ACTIVE, STATUS_INACTIVE, STATUS_ALL).contains(statusFilter)) {
            throw new IllegalArgumentException("Trạng thái chỉ được là ACTIVE, INACTIVE hoặc ALL");
        }

        Pageable pageable = buildPageable(page, size, sortBy, sortDir);
        Page<Product> result;

        if (STATUS_ALL.equals(statusFilter)) {
            result = (categoryId == null)
                    ? productRepository.findByProductNameContainingIgnoreCaseAndSellingPriceBetween(
                            keyword, min, max, pageable)
                    : productRepository.findByCategory_CategoryIdAndProductNameContainingIgnoreCaseAndSellingPriceBetween(
                            categoryId, keyword, min, max, pageable);
        } else {
            result = (categoryId == null)
                    ? productRepository.findByProductNameContainingIgnoreCaseAndSellingPriceBetweenAndStatus(
                            keyword, min, max, statusFilter, pageable)
                    : productRepository.findByCategory_CategoryIdAndProductNameContainingIgnoreCaseAndSellingPriceBetweenAndStatus(
                            categoryId, keyword, min, max, statusFilter, pageable);
        }
        return result.map(productMapper::toResponse);
    }

    @Transactional(readOnly = true)
    @Override
    public ProductResponse getById(Long id) {
        return productMapper.toResponse(findOrThrow(id));
    }

    @Transactional
    @Override
    public ProductResponse create(ProductRequest request) {
        validateStockRange(request);
        String sku = normalizeSku(request.getSku());
        if (sku != null && productRepository.existsBySkuIgnoreCase(sku)) {
            throw new DuplicateResourceException("SKU '" + sku + "' đã tồn tại");
        }
        Category category = findCategory(request.getCategoryId());
        StorageLocation location = findLocation(request.getStorageLocationId());
        Product saved = productRepository.save(productMapper.toEntity(request, category, location));
        return productMapper.toResponse(saved);
    }

    @Transactional
    @Override
    public ProductResponse update(Long id, ProductRequest request) {
        validateStockRange(request);
        Product product = findOrThrow(id);
        String sku = normalizeSku(request.getSku());
        if (sku != null && productRepository.existsBySkuIgnoreCaseAndProductIdNot(sku, id)) {
            throw new DuplicateResourceException("SKU '" + sku + "' đã tồn tại");
        }
        Category category = findCategory(request.getCategoryId());
        StorageLocation location = findLocation(request.getStorageLocationId());
        productMapper.updateEntity(product, request, category, location);
        return productMapper.toResponse(productRepository.save(product));
    }

    /**
     * Xóa mềm: chuyển status sang INACTIVE để không làm hỏng lịch sử phiếu nhập/xuất/kiểm kê
     * đang tham chiếu tới sản phẩm này.
     */
    @Transactional
    @Override
    public void delete(Long id) {
        Product product = findOrThrow(id);
        product.setStatus(STATUS_INACTIVE);
        productRepository.save(product);
    }

    // ---------- helpers ----------

    private void validateStockRange(ProductRequest request) {
        Integer min = request.getMinStock();
        Integer max = request.getMaxStock();
        if (min != null && max != null && min > max) {
            throw new IllegalArgumentException("Tồn tối thiểu không được lớn hơn tồn tối đa");
        }
    }

    private String normalizeSku(String sku) {
        return (sku == null || sku.isBlank()) ? null : sku.trim();
    }

    private Pageable buildPageable(int page, int size, String sortBy, String sortDir) {
        int safePage = Math.max(page, 0);
        int safeSize = (size < 1) ? 10 : Math.min(size, 100);
        String field = (sortBy != null && SORTABLE_FIELDS.contains(sortBy)) ? sortBy : "productId";
        Sort.Direction direction = "desc".equalsIgnoreCase(sortDir) ? Sort.Direction.DESC : Sort.Direction.ASC;
        return PageRequest.of(safePage, safeSize, Sort.by(direction, field));
    }

    private Product findOrThrow(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Sản phẩm" + " không tồn tại với id = " + id));
    }

    private Category findCategory(Long categoryId) {
        return categoryRepository.findById(categoryId)
                .orElseThrow(() -> new ResourceNotFoundException("Danh mục" + " không tồn tại với id = " + categoryId));
    }

    private StorageLocation findLocation(Long locationId) {
        if (locationId == null) {
            return null;
        }
        return storageLocationRepository.findById(locationId)
                .orElseThrow(() -> new ResourceNotFoundException("Vị trí kho" + " không tồn tại với id = " + locationId));
    }
}