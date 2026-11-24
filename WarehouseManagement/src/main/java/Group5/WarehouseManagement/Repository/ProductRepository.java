package Group5.WarehouseManagement.Repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.Lock;

import Group5.WarehouseManagement.Entity.Product;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {

    Optional<Product> findBySku(String sku);

    boolean existsBySku(String sku);

    boolean existsByProductNameIgnoreCase(String productName);

    boolean existsByProductNameIgnoreCaseAndProductIdNot(String productName, Long productId);

    @Query("SELECT p FROM Product p WHERE " +
           "(:keyword IS NULL OR LOWER(p.productName) LIKE LOWER(CONCAT('%', :keyword, '%')) OR LOWER(p.sku) LIKE LOWER(CONCAT('%', :keyword, '%'))) AND " +
           "(:categoryId IS NULL OR p.category.categoryId = :categoryId OR p.category.parent.categoryId = :categoryId) AND " +
           "(:status IS NULL OR p.status = :status)")
    Page<Product> searchProducts(@Param("keyword") String keyword,
                                 @Param("categoryId") Long categoryId,
                                 @Param("status") String status,
                                 Pageable pageable);

    @Query("SELECT p FROM Product p WHERE p.status = 'ACTIVE' AND p.minStock IS NOT NULL AND p.stockQuantity <= p.minStock")
    List<Product> findLowStockProducts();

    @Query("SELECT COUNT(p) FROM Product p WHERE p.status = 'ACTIVE' AND p.minStock IS NOT NULL AND p.stockQuantity <= p.minStock")
    long countLowStockProducts();

    @Query("SELECT SUM(p.stockQuantity) FROM Product p")
    Long sumTotalStockQuantity();

    @Query("SELECT SUM(p.stockQuantity * p.importPrice) FROM Product p WHERE p.stockQuantity > 0 AND p.importPrice IS NOT NULL")
    java.math.BigDecimal sumTotalInventoryValue();

    List<Product> findByCategoryCategoryId(Long categoryId);

    //td them 
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT p FROM Product p WHERE p.productId = :id")
    Optional<Product> findByIdForUpdate(@Param("id") Long id);
}
