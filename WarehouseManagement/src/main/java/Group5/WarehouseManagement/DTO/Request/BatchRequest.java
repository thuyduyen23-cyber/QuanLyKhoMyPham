package Group5.WarehouseManagement.DTO.Request;

import java.time.LocalDate;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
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
public class BatchRequest {

    @NotNull(message = "ID sản phẩm không được để trống")
    private Long productId;

    @NotBlank(message = "Số lô không được để trống")
    @Size(max = 50, message = "Số lô tối đa 50 ký tự")
    private String batchCode;

    private LocalDate manufactureDate;

    @NotNull(message = "Hạn sử dụng không được để trống")
    private LocalDate expiryDate;
}
