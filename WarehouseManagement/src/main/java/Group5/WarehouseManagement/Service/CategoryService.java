package Group5.WarehouseManagement.Service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import Group5.WarehouseManagement.DTO.Request.CategoryRequest;
import Group5.WarehouseManagement.DTO.Response.CategoryResponse;
import Group5.WarehouseManagement.Entity.Category;
import Group5.WarehouseManagement.Exception.DuplicateResourceException;
import Group5.WarehouseManagement.Exception.ResourceNotFoundException;
import Group5.WarehouseManagement.Mapper.CategoryMapper;
import Group5.WarehouseManagement.Repository.CategoryRepository;
import Group5.WarehouseManagement.Repository.ProductRepository;
import Group5.WarehouseManagement.Service.Implement.ICategoryService;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class CategoryService implements ICategoryService {

    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;
    private final CategoryMapper categoryMapper;

    @Transactional(readOnly = true)
    @Override
    public List<CategoryResponse> getAll(String keyword) {
        List<Category> categories = (keyword == null || keyword.isBlank())
                ? categoryRepository.findAll()
                : categoryRepository.findByCategoryNameContainingIgnoreCase(keyword.trim());
        return categories.stream().map(categoryMapper::toResponse).toList();
    }

    @Transactional(readOnly = true)
    @Override
    public CategoryResponse getById(Long id) {
        return categoryMapper.toResponse(findOrThrow(id));
    }

    @Transactional
    @Override
    public CategoryResponse create(CategoryRequest request) {
        String name = request.getCategoryName().trim();
        if (categoryRepository.existsByCategoryNameIgnoreCase(name)) {
            throw new DuplicateResourceException("Danh mục '" + name + "' đã tồn tại");
        }
        return categoryMapper.toResponse(categoryRepository.save(categoryMapper.toEntity(request)));
    }

    @Transactional
    @Override
    public CategoryResponse update(Long id, CategoryRequest request) {
        Category category = findOrThrow(id);
        String name = request.getCategoryName().trim();
        if (categoryRepository.existsByCategoryNameIgnoreCaseAndCategoryIdNot(name, id)) {
            throw new DuplicateResourceException("Danh mục '" + name + "' đã tồn tại");
        }
        categoryMapper.updateEntity(category, request);
        return categoryMapper.toResponse(categoryRepository.save(category));
    }

    @Transactional
    @Override
    public void delete(Long id) {
        Category category = findOrThrow(id);
        if (productRepository.existsByCategory_CategoryId(id)) {
            throw new DuplicateResourceException(
                    "Không thể xóa danh mục '" + category.getCategoryName()
                            + "' vì vẫn còn sản phẩm thuộc danh mục này");
        }
        categoryRepository.delete(category);
    }

    private Category findOrThrow(Long id) {
        return categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Danh mục" + " không tồn tại với id = " + id));
    }
}