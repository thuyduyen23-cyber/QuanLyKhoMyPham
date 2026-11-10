package Group5.WarehouseManagement.Service;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import Group5.WarehouseManagement.DTO.Request.ProductRequest;
import Group5.WarehouseManagement.DTO.Response.PageResponse;
import Group5.WarehouseManagement.DTO.Response.ProductResponse;
import Group5.WarehouseManagement.Entity.Category;
import Group5.WarehouseManagement.Entity.Product;
import Group5.WarehouseManagement.Exception.BadRequestException;
import Group5.WarehouseManagement.Exception.DuplicateResourceException;
import Group5.WarehouseManagement.Exception.ResourceNotFoundException;
import Group5.WarehouseManagement.Repository.CategoryRepository;
import Group5.WarehouseManagement.Repository.ProductRepository;
import Group5.WarehouseManagement.Service.Implement.IProductService;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ProductService implements IProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;

    @Override
    public PageResponse<ProductResponse> search(String keyword, Long categoryId, String status,
                                                int page, int size, String sortBy, String direction) {
        Sort sort = Sort.by("desc".equalsIgnoreCase(direction) ? Sort.Direction.DESC : Sort.Direction.ASC,
                            sortBy != null && !sortBy.isBlank() ? sortBy : "productId");
        Pageable pageable = PageRequest.of(Math.max(0, page), Math.max(1, size), sort);
        Page<Product> productPage = productRepository.searchProducts(
                keyword != null && !keyword.isBlank() ? keyword.trim() : null,
                categoryId,
                status != null && !status.isBlank() ? status.trim().toUpperCase() : null,
                pageable
        );

        List<ProductResponse> content = productPage.getContent().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());

        return PageResponse.<ProductResponse>builder()
                .content(content)
                .page(productPage.getNumber())
                .size(productPage.getSize())
                .totalElements(productPage.getTotalElements())
                .totalPages(productPage.getTotalPages())
                .last(productPage.isLast())
                .build();
    }

    @Override
    public ProductResponse getById(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy sản phẩm với id = " + id));
        return toResponse(product);
    }

    @Override
    public ProductResponse getBySku(String sku) {
        Product product = productRepository.findBySku(sku)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy sản phẩm với SKU = " + sku));
        return toResponse(product);
    }

    @Override
    @Transactional
    public ProductResponse create(ProductRequest request) {
        if (productRepository.existsBySku(request.getSku())) {
            throw new DuplicateResourceException("Mã SKU '" + request.getSku() + "' đã tồn tại trong hệ thống");
        }

        Category category = null;
        if (request.getCategoryId() != null) {
            category = categoryRepository.findById(request.getCategoryId())
                    .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy danh mục với id = " + request.getCategoryId()));
        }

        Product product = Product.builder()
                .sku(request.getSku().trim().toUpperCase())
                .productName(request.getProductName().trim())
                .category(category)
                .unit(request.getUnit() != null ? request.getUnit().trim() : "Hộp")
                .importPrice(request.getImportPrice())
                .sellingPrice(request.getSellingPrice())
                .minStock(request.getMinStock() != null ? request.getMinStock() : 10)
                .maxStock(request.getMaxStock() != null ? request.getMaxStock() : 500)
                .status(request.getStatus() != null ? request.getStatus().toUpperCase() : "ACTIVE")
                .stockQuantity(0) // Sản phẩm mới tạo luôn luôn có tồn kho ban đầu = 0; số lượng chỉ tăng khi có Phiếu Nhập Kho
                .manufactureDate(request.getManufactureDate())
                .expiryDate(request.getExpiryDate())
                .build();

        return toResponse(productRepository.save(product));
    }

    @Override
    @Transactional
    public ProductResponse update(Long id, ProductRequest request) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy sản phẩm với id = " + id));

        if (!product.getSku().equalsIgnoreCase(request.getSku()) && productRepository.existsBySku(request.getSku())) {
            throw new DuplicateResourceException("Mã SKU '" + request.getSku() + "' đã tồn tại");
        }

        Category category = null;
        if (request.getCategoryId() != null) {
            category = categoryRepository.findById(request.getCategoryId())
                    .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy danh mục với id = " + request.getCategoryId()));
        }

        product.setSku(request.getSku().trim().toUpperCase());
        product.setProductName(request.getProductName().trim());
        product.setCategory(category);
        product.setUnit(request.getUnit() != null ? request.getUnit().trim() : product.getUnit());
        product.setImportPrice(request.getImportPrice());
        product.setSellingPrice(request.getSellingPrice());
        if (request.getMinStock() != null) product.setMinStock(request.getMinStock());
        if (request.getMaxStock() != null) product.setMaxStock(request.getMaxStock());
        if (request.getStatus() != null) product.setStatus(request.getStatus().toUpperCase());
        if (request.getStockQuantity() != null) product.setStockQuantity(request.getStockQuantity());
        if (request.getManufactureDate() != null) product.setManufactureDate(request.getManufactureDate());
        if (request.getExpiryDate() != null) product.setExpiryDate(request.getExpiryDate());

        return toResponse(productRepository.save(product));
    }

    @Override
    @Transactional
    public void delete(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy sản phẩm với id = " + id));
        // Xóa mềm: đổi status sang INACTIVE
        product.setStatus("INACTIVE");
        productRepository.save(product);
    }

    @Override
    public List<ProductResponse> getLowStockProducts() {
        return productRepository.findLowStockProducts().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<ProductResponse> getAllActive() {
        return productRepository.findAll().stream()
                .filter(p -> "ACTIVE".equalsIgnoreCase(p.getStatus()))
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    private ProductResponse toResponse(Product p) {
        // Chỉ cảnh báo sắp hết hàng nếu sản phẩm đang ở trạng thái kinh doanh bình thường (ACTIVE).
        // Nếu sản phẩm đã ngừng bán (INACTIVE) thì hết hàng là bình thường, không cần cảnh báo.
        boolean isLow = "ACTIVE".equalsIgnoreCase(p.getStatus())
                && p.getMinStock() != null
                && p.getStockQuantity() != null
                && p.getStockQuantity() <= p.getMinStock();
        return ProductResponse.builder()
                .productId(p.getProductId())
                .sku(p.getSku())
                .productName(p.getProductName())
                .categoryId(p.getCategory() != null ? p.getCategory().getCategoryId() : null)
                .categoryName(p.getCategory() != null ? p.getCategory().getCategoryName() : null)
                .unit(p.getUnit())
                .importPrice(p.getImportPrice())
                .sellingPrice(p.getSellingPrice())
                .minStock(p.getMinStock())
                .maxStock(p.getMaxStock())
                .status(p.getStatus())
                .stockQuantity(p.getStockQuantity())
                .isLowStock(isLow)
                .manufactureDate(p.getManufactureDate())
                .expiryDate(p.getExpiryDate())
                .build();
    }
}
