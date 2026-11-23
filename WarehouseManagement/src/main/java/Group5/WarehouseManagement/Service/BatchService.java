package Group5.WarehouseManagement.Service;

import java.util.List;

import Group5.WarehouseManagement.DTO.Request.BatchRequest;
import Group5.WarehouseManagement.DTO.Response.BatchResponse;

public interface BatchService {

    List<BatchResponse> getAllBatches();
<<<<<<< HEAD

    List<BatchResponse> getBatchesByProduct(Long productId);

    List<BatchResponse> getExpiringSoonBatches(int withinDays);

    List<BatchResponse> getExpiredBatches();

    BatchResponse create(BatchRequest request);

    BatchResponse getById(Long id);
}
=======
    List<BatchResponse> getBatchesByProduct(Long productId);
    List<BatchResponse> getExpiringSoonBatches(int withinDays);
    List<BatchResponse> getExpiredBatches();
    BatchResponse create(BatchRequest request);
    BatchResponse getById(Long id);
}
>>>>>>> 600eb599b1aeb3b0019e2f030eba1831950bb8e2
