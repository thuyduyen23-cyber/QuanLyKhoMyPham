package Group5.WarehouseManagement.Repository;

import java.util.List;
 
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
 
import Group5.WarehouseManagement.Entity.Category;
 
@Repository

public interface CategoryRepository extends JpaRepository<Category, Long>{
    boolean existsByCategoryNameIgnoreCase(String categoryName);
 
    boolean existsByCategoryNameIgnoreCaseAndCategoryIdNot(String categoryName, Long categoryId);
 
    List<Category> findByCategoryNameContainingIgnoreCase(String keyword);
    
}
