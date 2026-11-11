package Group5.WarehouseManagement.Service.Implement;

import java.util.List;

import Group5.WarehouseManagement.DTO.Request.ProductRequest;
import Group5.WarehouseManagement.DTO.Response.PageResponse;
import Group5.WarehouseManagement.DTO.Response.ProductResponse;

public interface IProductService {

    PageResponse<ProductResponse> search(String keyword, Long categoryId, String status, int page, int size, String sortBy, String direction);
    ProductResponse getById(Long id);
    ProductResponse getBySku(String sku);
    ProductResponse create(ProductRequest request);
    ProductResponse update(Long id, ProductRequest request);
    void delete(Long id);
    List<ProductResponse> getLowStockProducts();
    List<ProductResponse> getAllActive();
}
