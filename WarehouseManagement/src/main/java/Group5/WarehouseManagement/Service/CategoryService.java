package Group5.WarehouseManagement.Service;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import Group5.WarehouseManagement.DTO.Request.CategoryRequest;
import Group5.WarehouseManagement.DTO.Response.CategoryResponse;
import Group5.WarehouseManagement.Entity.Category;
import Group5.WarehouseManagement.Exception.DuplicateResourceException;
import Group5.WarehouseManagement.Exception.ResourceNotFoundException;
import Group5.WarehouseManagement.Repository.CategoryRepository;
import Group5.WarehouseManagement.Repository.ProductRepository;
import Group5.WarehouseManagement.Service.Implement.ICategoryService;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class CategoryService implements ICategoryService {

    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;

    @Override
    public List<CategoryResponse> getAll() {
        return categoryRepository.findAll().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    public CategoryResponse getById(Long id) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy danh mục với id = " + id));
        return toResponse(category);
    }

    @Override
    @Transactional
    public CategoryResponse create(CategoryRequest request) {
        if (categoryRepository.existsByCategoryName(request.getCategoryName())) {
            throw new DuplicateResourceException("Danh mục '" + request.getCategoryName() + "' đã tồn tại");
        }

        Category category = Category.builder()
                .categoryCode(request.getCategoryCode() != null ? request.getCategoryCode().trim() : null)
                .categoryName(request.getCategoryName().trim())
                .description(request.getDescription())
                .build();

        return toResponse(categoryRepository.save(category));
    }

    @Override
    @Transactional
    public CategoryResponse update(Long id, CategoryRequest request) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy danh mục với id = " + id));

        if (!category.getCategoryName().equalsIgnoreCase(request.getCategoryName())
                && categoryRepository.existsByCategoryName(request.getCategoryName())) {
            throw new DuplicateResourceException("Tên danh mục '" + request.getCategoryName() + "' đã tồn tại");
        }

        if (request.getCategoryCode() != null) {
            category.setCategoryCode(request.getCategoryCode().trim());
        }
        category.setCategoryName(request.getCategoryName().trim());
        category.setDescription(request.getDescription());

        return toResponse(categoryRepository.save(category));
    }

    @Override
    @Transactional
    public void delete(Long id) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy danh mục với id = " + id));
        categoryRepository.delete(category);
    }

    private CategoryResponse toResponse(Category c) {
        long count = productRepository.findByCategoryCategoryId(c.getCategoryId()).size();
        return CategoryResponse.builder()
                .categoryId(c.getCategoryId())
                .categoryCode(c.getCategoryCode())
                .categoryName(c.getCategoryName())
                .description(c.getDescription())
                .productCount(count)
                .build();
    }
}
