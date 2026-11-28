package Group5.WarehouseManagement.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import Group5.WarehouseManagement.Entity.Batch;
import Group5.WarehouseManagement.Entity.Product;

@Repository
public interface BatchRepository extends JpaRepository<Batch, Long> {

    Optional<Batch> findByProductAndBatchCode(Product product, String batchCode);

    boolean existsByProductAndBatchCode(Product product, String batchCode);

    boolean existsByBatchCodeIgnoreCase(String batchCode);

    List<Batch> findByProduct(Product product);

    List<Batch> findByProductOrderByExpiryDateAsc(Product product);

    @Query("SELECT b FROM Batch b WHERE b.quantity > 0 AND b.expiryDate < :today")
    List<Batch> findExpiredBatches(@Param("today") LocalDate today);

    @Query("SELECT b FROM Batch b WHERE b.quantity > 0 AND b.expiryDate >= :today AND b.expiryDate <= :targetDate")
    List<Batch> findExpiringSoonBatches(@Param("today") LocalDate today, @Param("targetDate") LocalDate targetDate);

    @Query("SELECT COUNT(b) FROM Batch b WHERE b.quantity > 0 AND b.expiryDate < :today")
    long countExpiredBatches(@Param("today") LocalDate today);

    @Query("SELECT COUNT(b) FROM Batch b WHERE b.quantity > 0 AND b.expiryDate >= :today AND b.expiryDate <= :targetDate")
    long countExpiringSoonBatches(@Param("today") LocalDate today, @Param("targetDate") LocalDate targetDate);
}