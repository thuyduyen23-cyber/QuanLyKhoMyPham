package Group5.WarehouseManagement.DTO.Response;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Dùng cho cả danh sách lịch sử (details = null) và xem chi tiết / in phiếu (có details).
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ImportTicketResponse {

    private Long receiptId;
    private LocalDateTime receiptDate;
    private String status;
    private String notes;
    private BigDecimal totalAmount;

    private Long supplierId;
    private String supplierName;
    private String supplierPhone;
    private String supplierAddress;

    private Long employeeId;
    private String employeeName;

    private Long branchId;
    private String branchName;

    // Chỉ có khi xem chi tiết / in phiếu
    private Integer totalQuantity;
    private List<ImportTicketDetailResponse> details;
}