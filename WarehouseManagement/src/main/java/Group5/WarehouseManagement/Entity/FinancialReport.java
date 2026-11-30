package Group5.WarehouseManagement.Entity;

import java.math.BigDecimal;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "financial_reports")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FinancialReport {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "report_id")
    private Long reportId;

    /** Tháng thống kê (1..12). NULL nếu thống kê cả năm. */
    @Column(name = "report_month")
    private Integer reportMonth;

    /** Năm thống kê (ví dụ: 2024, 2025, 2026). */
    @Column(name = "report_year", nullable = false)
    private Integer reportYear;

    @Column(name = "total_import_tickets", nullable = false)
    @Builder.Default
    private Integer totalImportTickets = 0;

    @Column(name = "total_import_quantity", nullable = false)
    @Builder.Default
    private Integer totalImportQuantity = 0;

    @Column(name = "total_import_amount", nullable = false, precision = 15, scale = 2)
    @Builder.Default
    private BigDecimal totalImportAmount = BigDecimal.ZERO;

    @Column(name = "total_export_tickets", nullable = false)
    @Builder.Default
    private Integer totalExportTickets = 0;

    @Column(name = "total_export_quantity", nullable = false)
    @Builder.Default
    private Integer totalExportQuantity = 0;

    @Column(name = "total_export_amount", nullable = false, precision = 15, scale = 2)
    @Builder.Default
    private BigDecimal totalExportAmount = BigDecimal.ZERO;

    @Column(name = "total_turnover_amount", nullable = false, precision = 15, scale = 2)
    @Builder.Default
    private BigDecimal totalTurnoverAmount = BigDecimal.ZERO;

    @Column(name = "balance_difference", nullable = false, precision = 15, scale = 2)
    @Builder.Default
    private BigDecimal balanceDifference = BigDecimal.ZERO;
}
