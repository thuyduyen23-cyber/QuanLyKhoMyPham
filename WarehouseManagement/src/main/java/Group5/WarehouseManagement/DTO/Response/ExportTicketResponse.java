package Group5.WarehouseManagement.DTO.Response;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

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
public class ExportTicketResponse {

    private Long receiptId;
    private LocalDateTime receiptDate;
    private Long employeeId;
    private String employeeName;
    private Long branchId;
    private String branchName;
    private Long targetBranchId;
    private String targetBranchName;
    private String exportType;
    private String status;
    private String notes;
    private BigDecimal totalAmount;
    private Integer totalQuantity;
    private List<ExportTicketDetailResponse> details;
}
