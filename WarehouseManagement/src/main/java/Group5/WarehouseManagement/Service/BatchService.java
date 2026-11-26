package Group5.WarehouseManagement.Service;

import java.util.List;

import Group5.WarehouseManagement.DTO.Request.BatchRequest;
import Group5.WarehouseManagement.DTO.Response.BatchResponse;

public interface BatchService {

    List<BatchResponse> getAllBatches();

    List<BatchResponse> getBatchesByProduct(Long productId);

    List<BatchResponse> getExpiringSoonBatches(int withinDays);

    List<BatchResponse> getExpiredBatches();

    BatchResponse create(BatchRequest request);

    BatchResponse getById(Long id);
}
