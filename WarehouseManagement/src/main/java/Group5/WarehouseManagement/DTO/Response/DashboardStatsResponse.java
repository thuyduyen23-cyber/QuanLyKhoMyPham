package Group5.WarehouseManagement.DTO.Response;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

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
public class DashboardStatsResponse {

    private Long totalProducts;
    private Long totalStockQuantity;
    private BigDecimal totalInventoryValue;
    private Long lowStockCount;
    private Long expiringSoonCount;
    private Long expiredCount;
    private Long totalImportTicketsThisMonth;
    private Long totalExportTicketsThisMonth;
    private BigDecimal totalImportAmountThisMonth;
    private BigDecimal totalExportAmountThisMonth;
    private Map<String, Long> categoryDistribution;
    private List<ImportTicketResponse> recentImports;
    private List<ExportTicketResponse> recentExports;
}
