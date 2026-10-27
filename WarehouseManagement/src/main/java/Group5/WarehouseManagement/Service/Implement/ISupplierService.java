package Group5.WarehouseManagement.Service.Implement;

import Group5.WarehouseManagement.DTO.Request.SupplierRequest;
import Group5.WarehouseManagement.DTO.Response.PageResponse;
import Group5.WarehouseManagement.DTO.Response.SupplierResponse;

public interface ISupplierService {

    PageResponse<SupplierResponse> search(String keyword, int page, int size, String sortBy, String direction);
    SupplierResponse getById(Long id);
    SupplierResponse create(SupplierRequest request);
    SupplierResponse update(Long id, SupplierRequest request);
    /** Không cho xóa nhà cung cấp đã có phiếu nhập kho. */
    void delete(Long id);
}