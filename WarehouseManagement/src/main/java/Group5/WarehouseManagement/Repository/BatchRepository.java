package Group5.WarehouseManagement.Repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import Group5.WarehouseManagement.Entity.Batch;
import Group5.WarehouseManagement.Entity.Product;

@Repository
public interface BatchRepository extends JpaRepository<Batch, Long> {

    Optional<Batch> findByProductAndBatchCode(Product product, String batchCode);
    boolean existsByProductAndBatchCode(Product product, String batchCode);
    List<Batch> findByProduct(Product product);
}