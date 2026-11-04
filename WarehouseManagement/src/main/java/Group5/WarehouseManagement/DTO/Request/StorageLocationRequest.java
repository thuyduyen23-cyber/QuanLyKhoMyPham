package Group5.WarehouseManagement.DTO.Request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor

public class StorageLocationRequest {
    @NotNull(message = "Chi nhánh/kho không được để trống")
    private Long branchId;
 
    @NotBlank(message = "Tên vị trí không được để trống")
    @Size(max = 255, message = "Tên vị trí tối đa 255 ký tự")
    private String locationName;
}
