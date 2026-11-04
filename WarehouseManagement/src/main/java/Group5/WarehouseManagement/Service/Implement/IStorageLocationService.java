package Group5.WarehouseManagement.Service.Implement;
 
import java.util.List;
 
import Group5.WarehouseManagement.DTO.Request.StorageLocationRequest;
import Group5.WarehouseManagement.DTO.Response.StorageLocationResponse;
 
public interface IStorageLocationService {
    /** Lấy tất cả vị trí, hoặc chỉ các vị trí của một chi nhánh nếu có branchId. */
    List<StorageLocationResponse> getAll(Long branchId);
 
    StorageLocationResponse getById(Long id);
 
    StorageLocationResponse create(StorageLocationRequest request);
 
    StorageLocationResponse update(Long id, StorageLocationRequest request);
 
    void delete(Long id);
}
