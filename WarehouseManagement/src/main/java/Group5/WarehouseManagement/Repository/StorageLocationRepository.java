package Group5.WarehouseManagement.Repository;

import java.util.List;
 
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
 
import Group5.WarehouseManagement.Entity.StorageLocation;
 
@Repository

public interface StorageLocationRepository extends JpaRepository<StorageLocation, Long>{
    List<StorageLocation> findByBranch_BranchId(Long branchId);
 
    boolean existsByBranch_BranchIdAndLocationNameIgnoreCase(Long branchId, String locationName);
    
}
