package Group5.WarehouseManagement.DTO.Request;

import java.math.BigDecimal;
import java.time.LocalDate;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/** Một dòng hàng trong phiếu nhập. */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ImportTicketDetailRequest {

    @NotNull(message = "Sản phẩm không được để trống")
    private Long productId;

    @NotNull(message = "Số lượng nhập không được để trống")
    @Min(value = 1, message = "Số lượng nhập phải lớn hơn 0")
    private Integer quantity;

    @NotNull(message = "Đơn giá nhập không được để trống")
    @DecimalMin(value = "0.0", message = "Đơn giá nhập không được âm")
    @Digits(integer = 13, fraction = 2, message = "Đơn giá nhập tối đa 13 chữ số nguyên và 2 chữ số thập phân")
    private BigDecimal unitPrice;

    // Thông tin lô (không bắt buộc). Nếu có ngày sản xuất / hạn dùng thì phải có mã lô.
    @NotBlank(message = "Số lô không được để trống")
    @Size(max = 50, message = "Mã lô tối đa 50 ký tự")
    private String batchCode;

    private LocalDate manufactureDate;

    @NotNull(message = "Hạn dùng không được để trống")
    private LocalDate expiryDate;
}