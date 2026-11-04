package Group5.WarehouseManagement.Service.Implement;

import java.math.BigDecimal;
 
import org.springframework.data.domain.Page;
 
import Group5.WarehouseManagement.DTO.Request.ProductRequest;
import Group5.WarehouseManagement.DTO.Response.ProductResponse;
 
public interface IProductService {
    /** Tra cứu: tìm theo tên, lọc danh mục/khoảng giá/trạng thái, sắp xếp, phân trang. */
    Page<ProductResponse> search(String name, Long categoryId, BigDecimal minPrice, BigDecimal maxPrice,
                                 String status, int page, int size, String sortBy, String sortDir);
 
    ProductResponse getById(Long id);
 
    ProductResponse create(ProductRequest request);
 
    ProductResponse update(Long id, ProductRequest request);
 
    /** Xóa mềm: chuyển trạng thái sang INACTIVE. */
    void delete(Long id);
}
