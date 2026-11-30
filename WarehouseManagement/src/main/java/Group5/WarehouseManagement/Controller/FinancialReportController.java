package Group5.WarehouseManagement.Controller;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import Group5.WarehouseManagement.DTO.Request.FinancialReportRequest;
import Group5.WarehouseManagement.DTO.Response.FinancialReportResponse;
import Group5.WarehouseManagement.Entity.FinancialReport;
import Group5.WarehouseManagement.Repository.FinancialReportRepository;
import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/reports")
@RequiredArgsConstructor
public class FinancialReportController {

    private final FinancialReportRepository financialReportRepository;

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    @Transactional(readOnly = true)
    public ResponseEntity<List<FinancialReportResponse>> getAll() {
        List<FinancialReportResponse> list = financialReportRepository
                .findAllByOrderByReportYearDescReportMonthDesc()
                .stream()
                .map(this::toResponse)
                .toList();
        return ResponseEntity.ok(list);
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    @Transactional
    public ResponseEntity<FinancialReportResponse> saveReport(@RequestBody FinancialReportRequest req) {
        int reportYear = req.getReportYear() != null ? req.getReportYear() : LocalDate.now().getYear();
        Integer reportMonth = req.getReportMonth();

        BigDecimal impAmt = req.getTotalImportAmount() != null ? req.getTotalImportAmount() : BigDecimal.ZERO;
        BigDecimal expAmt = req.getTotalExportAmount() != null ? req.getTotalExportAmount() : BigDecimal.ZERO;
        BigDecimal turnover = impAmt.add(expAmt);
        BigDecimal diff = impAmt.subtract(expAmt);

        FinancialReport report = FinancialReport.builder()
                .reportMonth(reportMonth)
                .reportYear(reportYear)
                .totalImportTickets(req.getTotalImportTickets() != null ? req.getTotalImportTickets() : 0)
                .totalImportQuantity(req.getTotalImportQuantity() != null ? req.getTotalImportQuantity() : 0)
                .totalImportAmount(impAmt)
                .totalExportTickets(req.getTotalExportTickets() != null ? req.getTotalExportTickets() : 0)
                .totalExportQuantity(req.getTotalExportQuantity() != null ? req.getTotalExportQuantity() : 0)
                .totalExportAmount(expAmt)
                .totalTurnoverAmount(turnover)
                .balanceDifference(diff)
                .build();

        FinancialReport saved = financialReportRepository.save(report);
        return ResponseEntity.status(HttpStatus.CREATED).body(toResponse(saved));
    }

    private FinancialReportResponse toResponse(FinancialReport r) {
        return FinancialReportResponse.builder()
                .reportId(r.getReportId())
                .reportMonth(r.getReportMonth())
                .reportYear(r.getReportYear())
                .totalImportTickets(r.getTotalImportTickets())
                .totalImportQuantity(r.getTotalImportQuantity())
                .totalImportAmount(r.getTotalImportAmount())
                .totalExportTickets(r.getTotalExportTickets())
                .totalExportQuantity(r.getTotalExportQuantity())
                .totalExportAmount(r.getTotalExportAmount())
                .totalTurnoverAmount(r.getTotalTurnoverAmount())
                .balanceDifference(r.getBalanceDifference())
                .build();
    }
}
