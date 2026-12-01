package Group5.WarehouseManagement.Repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import Group5.WarehouseManagement.Entity.ExportReport;

@Repository
public interface ExportReportRepository extends JpaRepository<ExportReport, Long> {

    List<ExportReport> findByFinancialReport_ReportId(Long reportId);
}
