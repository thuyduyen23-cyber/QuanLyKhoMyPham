package Group5.WarehouseManagement.DTO.Request;

import java.time.LocalDate;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Tạo lô thủ công. Mã lô KHÔNG nhập tay: hệ thống tự sinh từ SKU + NSX + HSD (xem BatchCodeGenerator).
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BatchRequest {

    @NotNull(message = "ID sản phẩm không được để trống")
    private Long productId;

    @PastOrPresent(message = "Ngày sản xuất không được ở tương lai")
    private LocalDate manufactureDate;

    @NotNull(message = "Hạn sử dụng không được để trống")
    private LocalDate expiryDate;
}