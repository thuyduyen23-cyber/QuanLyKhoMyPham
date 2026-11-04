package Group5.WarehouseManagement.Repository;

import java.math.BigDecimal;
 
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
 
import Group5.WarehouseManagement.Entity.Product;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {
    // ---- Tìm theo tên + khoảng giá bán (mọi trạng thái) ----
    Page<Product> findByProductNameContainingIgnoreCaseAndSellingPriceBetween(
            String productName, BigDecimal minPrice, BigDecimal maxPrice, Pageable pageable);
 
    Page<Product> findByCategory_CategoryIdAndProductNameContainingIgnoreCaseAndSellingPriceBetween(
            Long categoryId, String productName, BigDecimal minPrice, BigDecimal maxPrice, Pageable pageable);
 
    // ---- Như trên nhưng lọc thêm theo trạng thái (ACTIVE / INACTIVE) ----
    Page<Product> findByProductNameContainingIgnoreCaseAndSellingPriceBetweenAndStatus(
            String productName, BigDecimal minPrice, BigDecimal maxPrice, String status, Pageable pageable);
 
    Page<Product> findByCategory_CategoryIdAndProductNameContainingIgnoreCaseAndSellingPriceBetweenAndStatus(
            Long categoryId, String productName, BigDecimal minPrice, BigDecimal maxPrice, String status,
            Pageable pageable);
 
    // ---- Kiểm tra trùng SKU ----
    boolean existsBySkuIgnoreCase(String sku);
 
    boolean existsBySkuIgnoreCaseAndProductIdNot(String sku, Long productId);
 
    // ---- Kiểm tra danh mục đang được dùng ----
    boolean existsByCategory_CategoryId(Long categoryId);
 
    // ---- Kiểm tra vị trí kho đang được dùng ----
    boolean existsByStorageLocation_LocationId(Long locationId);
}
