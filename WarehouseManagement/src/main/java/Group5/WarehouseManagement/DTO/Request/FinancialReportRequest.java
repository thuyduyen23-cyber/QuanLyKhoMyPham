package Group5.WarehouseManagement.DTO.Request;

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
public class FinancialReportRequest {

    private Integer reportMonth;
    private Integer reportYear;
    private Integer totalImportTickets;
    private Integer totalImportQuantity;
    private BigDecimal totalImportAmount;
    private Integer totalExportTickets;
    private Integer totalExportQuantity;
    private BigDecimal totalExportAmount;
}
