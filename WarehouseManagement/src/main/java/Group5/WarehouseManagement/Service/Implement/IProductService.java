package Group5.WarehouseManagement.Service.Implement;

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
import Group5.WarehouseManagement.Exception.DuplicateResourceException;
import Group5.WarehouseManagement.Exception.ResourceNotFoundException;
import Group5.WarehouseManagement.Repository.CategoryRepository;
import Group5.WarehouseManagement.Repository.ProductRepository;
import Group5.WarehouseManagement.Service.ProductService;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class IProductService implements ProductService {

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
        String prodName = request.getProductName().trim();

        Category category = null;
        if (request.getCategoryId() != null) {
            category = categoryRepository.findById(request.getCategoryId()).orElse(null);
        }
        if (category == null && request.getParentCategoryId() != null) {
            category = categoryRepository.findById(request.getParentCategoryId()).orElse(null);
        }
        if (category == null) {
            category = categoryRepository.findAll().stream().findFirst().orElse(null);
        }

        String sku = request.getSku() != null ? request.getSku().trim().toUpperCase() : "";
        if (sku.isBlank()) {
            String catCode = (category != null && category.getCategoryCode() != null && !category.getCategoryCode().isBlank())
                    ? category.getCategoryCode().replace("DM-", "").trim()
                    : "GEN";
            String brandCode = (request.getBrand() != null && !request.getBrand().isBlank())
                    ? request.getBrand().trim().replaceAll("[^A-Za-z0-9]", "").toUpperCase()
                    : "NOBRAND";
            long seq = productRepository.count() + 1;
            sku = "SKU-" + catCode + "-" + brandCode + "-V" + seq;
        }

        if (productRepository.existsBySku(sku)) {
            throw new DuplicateResourceException("Mã SKU '" + sku + "' đã tồn tại trong hệ thống");
        }

        java.math.BigDecimal maxAllowedPrice = new java.math.BigDecimal("10000000");
        if (request.getImportPrice() != null && request.getImportPrice().compareTo(maxAllowedPrice) > 0) {
            throw new Group5.WarehouseManagement.Exception.BadRequestException("Đơn giá 1 sản phẩm chỉ giới hạn tối đa 10.000.000 đ (10 triệu đồng)!");
        }
        if (request.getSellingPrice() != null && request.getSellingPrice().compareTo(maxAllowedPrice) > 0) {
            throw new Group5.WarehouseManagement.Exception.BadRequestException("Giá bán 1 sản phẩm chỉ giới hạn tối đa 10.000.000 đ (10 triệu đồng)!");
        }

        String reqStatus = (request.getStatus() != null && !request.getStatus().isBlank())
                ? request.getStatus().trim().toUpperCase()
                : "ACTIVE";

        Product product = Product.builder()
                .sku(sku)
                .productName(prodName)
                .brand(request.getBrand() != null ? request.getBrand().trim() : null)
                .category(category)
                .unit(request.getUnit() != null ? request.getUnit().trim() : "Hộp")
                .importPrice(request.getImportPrice() != null ? request.getImportPrice() : java.math.BigDecimal.ZERO)
                .sellingPrice(request.getSellingPrice() != null ? request.getSellingPrice() : java.math.BigDecimal.ZERO)
                .minStock(request.getMinStock() != null ? request.getMinStock() : 10)
                .maxStock(request.getMaxStock() != null ? request.getMaxStock() : 500)
                .status(reqStatus)
                .stockQuantity(0)
                .build();

        return toResponse(productRepository.save(product));
    }

    @Override
    @Transactional
    public ProductResponse update(Long id, ProductRequest request) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy sản phẩm với id = " + id));

        java.math.BigDecimal maxAllowedPrice = new java.math.BigDecimal("10000000");
        if (request.getImportPrice() != null && request.getImportPrice().compareTo(maxAllowedPrice) > 0) {
            throw new Group5.WarehouseManagement.Exception.BadRequestException("Đơn giá 1 sản phẩm chỉ giới hạn tối đa 10.000.000 đ (10 triệu đồng)!");
        }
        if (request.getSellingPrice() != null && request.getSellingPrice().compareTo(maxAllowedPrice) > 0) {
            throw new Group5.WarehouseManagement.Exception.BadRequestException("Giá bán 1 sản phẩm chỉ giới hạn tối đa 10.000.000 đ (10 triệu đồng)!");
        }

        String prodName = request.getProductName().trim();

        if (request.getSku() != null && !request.getSku().isBlank()) {
            String newSku = request.getSku().trim().toUpperCase();
            if (!product.getSku().equalsIgnoreCase(newSku) && productRepository.existsBySku(newSku)) {
                throw new DuplicateResourceException("Mã SKU '" + newSku + "' đã tồn tại");
            }
            product.setSku(newSku);
        }

        Category category = null;
        if (request.getCategoryId() != null) {
            category = categoryRepository.findById(request.getCategoryId()).orElse(null);
        }
        if (category == null && request.getParentCategoryId() != null) {
            category = categoryRepository.findById(request.getParentCategoryId()).orElse(null);
        }
        if (category == null) {
            category = categoryRepository.findAll().stream().findFirst().orElse(null);
        }

        product.setProductName(prodName);
        if (request.getBrand() != null) product.setBrand(request.getBrand().trim());
        product.setCategory(category);
        product.setUnit(request.getUnit() != null ? request.getUnit().trim() : product.getUnit());
        if (request.getImportPrice() != null) product.setImportPrice(request.getImportPrice());
        if (request.getSellingPrice() != null) product.setSellingPrice(request.getSellingPrice());
        if (request.getMinStock() != null) product.setMinStock(request.getMinStock());
        if (request.getMaxStock() != null) product.setMaxStock(request.getMaxStock());
        if (request.getStatus() != null && !request.getStatus().isBlank()) {
            product.setStatus(request.getStatus().trim().toUpperCase());
        }
        if (request.getStockQuantity() != null) product.setStockQuantity(request.getStockQuantity());

        return toResponse(productRepository.save(product));
    }

    @Override
    @Transactional
    public void delete(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy sản phẩm với id = " + id));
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
        boolean isLow = "ACTIVE".equalsIgnoreCase(p.getStatus())
                && p.getMinStock() != null
                && p.getStockQuantity() != null
                && p.getStockQuantity() <= p.getMinStock();

        Long parentCatId = null;
        String parentCatName = null;
        if (p.getCategory() != null && p.getCategory().getParent() != null) {
            parentCatId = p.getCategory().getParent().getCategoryId();
            parentCatName = p.getCategory().getParent().getCategoryName();
        }

        return ProductResponse.builder()
                .productId(p.getProductId())
                .sku(p.getSku())
                .productName(p.getProductName())
                .brand(p.getBrand())
                .categoryId(p.getCategory() != null ? p.getCategory().getCategoryId() : null)
                .categoryName(p.getCategory() != null ? p.getCategory().getCategoryName() : null)
                .parentCategoryId(parentCatId)
                .parentCategoryName(parentCatName)
                .unit(p.getUnit())
                .importPrice(p.getImportPrice())
                .sellingPrice(p.getSellingPrice())
                .minStock(p.getMinStock())
                .maxStock(p.getMaxStock())
                .status(p.getStatus())
                .stockQuantity(p.getStockQuantity())
                .isLowStock(isLow)
                .version(p.getVersion())
                .build();
    }
}
