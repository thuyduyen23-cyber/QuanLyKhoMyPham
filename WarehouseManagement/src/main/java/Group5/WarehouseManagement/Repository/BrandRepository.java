package Group5.WarehouseManagement.Repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import Group5.WarehouseManagement.Entity.Brand;

@Repository
public interface BrandRepository extends JpaRepository<Brand, Long> {

    boolean existsByBrandNameIgnoreCase(String brandName);

    boolean existsByBrandNameIgnoreCaseAndBrandIdNot(String brandName, Long brandId);

    Optional<Brand> findByBrandNameIgnoreCase(String brandName);
}
