package Group5.WarehouseManagement.Repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import Group5.WarehouseManagement.Entity.ExportTicket;
import Group5.WarehouseManagement.Entity.ExportTicketDetail;

@Repository
public interface ExportTicketDetailRepository extends JpaRepository<ExportTicketDetail, Long> {

    List<ExportTicketDetail> findByExportTicket(ExportTicket exportTicket);
    List<ExportTicketDetail> findByExportTicketReceiptId(Long receiptId);
}
