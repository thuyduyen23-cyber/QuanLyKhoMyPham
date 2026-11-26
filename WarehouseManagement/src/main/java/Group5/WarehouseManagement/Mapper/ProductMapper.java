/*package Group5.WarehouseManagement.Mapper;

import org.springframework.stereotype.Component;
 
import Group5.WarehouseManagement.DTO.Request.ProductRequest;
import Group5.WarehouseManagement.DTO.Response.ProductResponse;
import Group5.WarehouseManagement.Entity.Category;
import Group5.WarehouseManagement.Entity.Product;
import Group5.WarehouseManagement.Entity.StorageLocation;
 
@Component
public class ProductMapper {
    /** Category và StorageLocation do Service tra cứu rồi truyền vào (location có thể null). */
    /*public Product toEntity(ProductRequest request, Category category, StorageLocation location) {
        Product product = new Product();
        updateEntity(product, request, category, location);
        return product;
    }
 
    public void updateEntity(Product product, ProductRequest request, Category category, StorageLocation location) {
        String sku = request.getSku();
        product.setSku(sku == null || sku.isBlank() ? null : sku.trim());
        product.setProductName(request.getProductName().trim());
        product.setCategory(category);
        product.setStorageLocation(location);
        product.setUnit(request.getUnit());
        product.setImportPrice(request.getImportPrice());
        product.setSellingPrice(request.getSellingPrice());
        product.setMinStock(request.getMinStock());
        product.setMaxStock(request.getMaxStock());
        product.setStatus(request.getStatus() != null ? request.getStatus() : "ACTIVE");
    }
 
    public ProductResponse toResponse(Product product) {
        Category category = product.getCategory();
        StorageLocation location = product.getStorageLocation();
        return ProductResponse.builder()
                .productId(product.getProductId())
                .sku(product.getSku())
                .productName(product.getProductName())
                .categoryId(category != null ? category.getCategoryId() : null)
                .categoryName(category != null ? category.getCategoryName() : null)
                .storageLocationId(location != null ? location.getLocationId() : null)
                .locationName(location != null ? location.getLocationName() : null)
                .unit(product.getUnit())
                .importPrice(product.getImportPrice())
                .sellingPrice(product.getSellingPrice())
                .minStock(product.getMinStock())
                .maxStock(product.getMaxStock())
                .status(product.getStatus())
                .build();
    }
}*/
