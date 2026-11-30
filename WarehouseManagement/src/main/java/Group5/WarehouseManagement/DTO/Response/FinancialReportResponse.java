package Group5.WarehouseManagement.DTO.Response;

import java.math.BigDecimal;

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
public class FinancialReportResponse {

    private Long reportId;
    private Integer reportMonth;
    private Integer reportYear;
    private Integer totalImportTickets;
    private Integer totalImportQuantity;
    private BigDecimal totalImportAmount;
    private Integer totalExportTickets;
    private Integer totalExportQuantity;
    private BigDecimal totalExportAmount;
    private BigDecimal totalTurnoverAmount;
    private BigDecimal balanceDifference;
}
