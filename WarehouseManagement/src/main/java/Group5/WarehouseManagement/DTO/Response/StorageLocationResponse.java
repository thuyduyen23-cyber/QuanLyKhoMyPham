package Group5.WarehouseManagement.DTO.Response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder

public class StorageLocationResponse {
    private Long locationId;
    private Long branchId;
    private String locationName;   
}
