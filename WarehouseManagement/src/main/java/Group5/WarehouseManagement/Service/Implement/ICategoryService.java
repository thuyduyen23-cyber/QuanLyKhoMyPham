package Group5.WarehouseManagement.Service.Implement;

import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import Group5.WarehouseManagement.DTO.Request.CategoryRequest;
import Group5.WarehouseManagement.DTO.Response.CategoryResponse;
import Group5.WarehouseManagement.Entity.Category;
import Group5.WarehouseManagement.Exception.BadRequestException;
import Group5.WarehouseManagement.Exception.DuplicateResourceException;
import Group5.WarehouseManagement.Exception.ResourceNotFoundException;
import Group5.WarehouseManagement.Repository.CategoryRepository;
import Group5.WarehouseManagement.Repository.ProductRepository;
import Group5.WarehouseManagement.Service.CategoryService;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class ICategoryService implements CategoryService {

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

        String code = request.getCategoryCode() != null ? request.getCategoryCode().trim().toUpperCase() : null;
        if (code != null && !code.isBlank() && !code.startsWith("DM-")) {
            code = "DM-" + code;
        }

        Category parent = null;
        if (request.getParentId() != null) {
            parent = categoryRepository.findById(request.getParentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy danh mục cha với id = " + request.getParentId()));
        }

        Category category = Category.builder()
                .categoryCode(code)
                .categoryName(request.getCategoryName().trim())
                .description(request.getDescription())
                .parent(parent)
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
            String code = request.getCategoryCode().trim().toUpperCase();
            if (!code.isBlank() && !code.startsWith("DM-")) {
                code = "DM-" + code;
            }
            category.setCategoryCode(code);
        }
        category.setCategoryName(request.getCategoryName().trim());
        category.setDescription(request.getDescription());

        if (request.getParentId() != null) {
            if (request.getParentId().equals(id)) {
                throw new BadRequestException("Danh mục không thể làm cha của chính nó");
            }
            Category parent = categoryRepository.findById(request.getParentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy danh mục cha với id = " + request.getParentId()));
            category.setParent(parent);
        } else {
            category.setParent(null);
        }

        return toResponse(categoryRepository.save(category));
    }

    @Override
    @Transactional
    public void delete(Long id) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy danh mục với id = " + id));
        if (category.getParent() == null) {
            throw new BadRequestException("Ngành hàng chính (Cấp 1) không được phép xóa, chỉ được phép chỉnh sửa!");
        }
        long count = productRepository.findByCategoryCategoryId(category.getCategoryId()).size();
        if (category.getSubCategories() != null) {
            for (Category sub : category.getSubCategories()) {
                count += productRepository.findByCategoryCategoryId(sub.getCategoryId()).size();
            }
        }
        if (count > 0) {
            throw new BadRequestException("Danh mục '" + category.getCategoryName() + "' đang có " + count
                    + " sản phẩm trong kho, chỉ danh mục không có sản phẩm nào mới được phép xóa!");
        }
        categoryRepository.delete(category);
    }

    private CategoryResponse toResponse(Category c) {
        long count = productRepository.findByCategoryCategoryId(c.getCategoryId()).size();
        if (c.getSubCategories() != null && !c.getSubCategories().isEmpty()) {
            for (Category sub : c.getSubCategories()) {
                count += productRepository.findByCategoryCategoryId(sub.getCategoryId()).size();
            }
        }
        return CategoryResponse.builder()
                .categoryId(c.getCategoryId())
                .categoryCode(c.getCategoryCode())
                .categoryName(c.getCategoryName())
                .description(c.getDescription())
                .parentId(c.getParent() != null ? c.getParent().getCategoryId() : null)
                .parentName(c.getParent() != null ? c.getParent().getCategoryName() : null)
                .productCount(count)
                .build();
    }
}
