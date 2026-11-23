package Group5.WarehouseManagement.Service;

import Group5.WarehouseManagement.DTO.Request.SupplierRequest;
import Group5.WarehouseManagement.DTO.Response.PageResponse;
import Group5.WarehouseManagement.DTO.Response.SupplierResponse;

public interface SupplierService {

    PageResponse<SupplierResponse> search(String keyword, int page, int size, String sortBy, String direction);
<<<<<<< HEAD

    SupplierResponse getById(Long id);

    SupplierResponse create(SupplierRequest request);

    SupplierResponse update(Long id, SupplierRequest request);

    /** Không cho xóa nhà cung cấp đã có phiếu nhập kho. */
    void delete(Long id);
}
=======
    SupplierResponse getById(Long id);
    SupplierResponse create(SupplierRequest request);
    SupplierResponse update(Long id, SupplierRequest request);
    /** Không cho xóa nhà cung cấp đã có phiếu nhập kho. */
    void delete(Long id);
}
>>>>>>> 600eb599b1aeb3b0019e2f030eba1831950bb8e2
