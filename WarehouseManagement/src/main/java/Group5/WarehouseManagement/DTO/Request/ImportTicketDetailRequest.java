package Group5.WarehouseManagement.DTO.Request;

import java.math.BigDecimal;
import java.time.LocalDate;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Một dòng hàng trong phiếu nhập.
 * Một lô = cùng sản phẩm + cùng ngày sản xuất + cùng hạn dùng.
 * Mã lô KHÔNG nhập tay: hệ thống tự sinh từ SKU + NSX + HSD (xem BatchCodeGenerator).
 * Cùng sản phẩm nhưng khác NSX/HSD thì tự thành lô khác, ghi ở dòng khác.
 * Bắt buộc: hạn dùng. Ngày sản xuất không bắt buộc.
 */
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
    @Max(value = 1_000_000, message = "Số lượng nhập mỗi dòng tối đa 1.000.000")
    private Integer quantity;

    @NotNull(message = "Đơn giá nhập không được để trống")
    @DecimalMin(value = "0.0", inclusive = false, message = "Đơn giá nhập phải lớn hơn 0")
    @jakarta.validation.constraints.DecimalMax(value = "10000000.0", inclusive = true, message = "Đơn giá 1 sản phẩm chỉ giới hạn tối đa 10.000.000 đ (10 triệu đồng)")
    @Digits(integer = 13, fraction = 2, message = "Đơn giá nhập tối đa 13 chữ số nguyên và 2 chữ số thập phân")
    private BigDecimal unitPrice;

    private String batchCode;

    @NotNull(message = "Ngày sản xuất không được để trống")
    @PastOrPresent(message = "Ngày sản xuất không được lớn hơn ngày hiện tại")
    private LocalDate manufactureDate;

    @NotNull(message = "Hạn dùng không được để trống")
    private LocalDate expiryDate;
}