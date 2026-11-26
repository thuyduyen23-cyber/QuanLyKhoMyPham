package Group5.WarehouseManagement.Service;

import java.util.List;

import Group5.WarehouseManagement.DTO.Request.CategoryRequest;
import Group5.WarehouseManagement.DTO.Response.CategoryResponse;

public interface CategoryService {

    List<CategoryResponse> getAll();

    CategoryResponse getById(Long id);

    CategoryResponse create(CategoryRequest request);

    CategoryResponse update(Long id, CategoryRequest request);

    void delete(Long id);
}
