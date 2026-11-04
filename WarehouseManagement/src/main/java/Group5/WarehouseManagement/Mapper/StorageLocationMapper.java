package Group5.WarehouseManagement.Mapper;

import org.springframework.stereotype.Component;
 
import Group5.WarehouseManagement.DTO.Request.StorageLocationRequest;
import Group5.WarehouseManagement.DTO.Response.StorageLocationResponse;
import Group5.WarehouseManagement.Entity.Branch;
import Group5.WarehouseManagement.Entity.StorageLocation;
 
@Component

public class StorageLocationMapper {
    /** Branch do Service tra cứu rồi truyền vào. */
    public StorageLocation toEntity(StorageLocationRequest request, Branch branch) {
        StorageLocation location = new StorageLocation();
        updateEntity(location, request, branch);
        return location;
    }
 
    public void updateEntity(StorageLocation location, StorageLocationRequest request, Branch branch) {
        location.setBranch(branch);
        location.setLocationName(request.getLocationName().trim());
    }
 
    public StorageLocationResponse toResponse(StorageLocation location) {
        return StorageLocationResponse.builder()
                .locationId(location.getLocationId())
                .branchId(location.getBranch() != null ? location.getBranch().getBranchId() : null)
                .locationName(location.getLocationName())
                .build();
    }
}
