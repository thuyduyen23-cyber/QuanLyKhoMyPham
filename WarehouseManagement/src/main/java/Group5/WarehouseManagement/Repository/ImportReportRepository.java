package Group5.WarehouseManagement.Repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import Group5.WarehouseManagement.Entity.ImportReport;

@Repository
public interface ImportReportRepository extends JpaRepository<ImportReport, Long> {

    List<ImportReport> findByFinancialReport_ReportId(Long reportId);
}
