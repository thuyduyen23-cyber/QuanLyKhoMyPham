package Group5.WarehouseManagement.Mapper;

import org.springframework.stereotype.Component;
 
import Group5.WarehouseManagement.DTO.Request.CategoryRequest;
import Group5.WarehouseManagement.DTO.Response.CategoryResponse;
import Group5.WarehouseManagement.Entity.Category;
 
@Component

public class CategoryMapper {
    public Category toEntity(CategoryRequest request) {
        Category category = new Category();
        updateEntity(category, request);
        return category;
    }
 
    public void updateEntity(Category category, CategoryRequest request) {
        category.setCategoryName(request.getCategoryName().trim());
        category.setDescription(request.getDescription());
    }
 
    public CategoryResponse toResponse(Category category) {
        return CategoryResponse.builder()
                .categoryId(category.getCategoryId())
                .categoryName(category.getCategoryName())
                .description(category.getDescription())
                .build();
    }
}
