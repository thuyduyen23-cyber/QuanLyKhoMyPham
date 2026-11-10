package Group5.WarehouseManagement.Repository;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import Group5.WarehouseManagement.Entity.ExportTicket;

@Repository
public interface ExportTicketRepository extends JpaRepository<ExportTicket, Long> {

    @Query("SELECT e FROM ExportTicket e WHERE " +
           "(:from IS NULL OR e.receiptDate >= :from) AND " +
           "(:to IS NULL OR e.receiptDate <= :to) AND " +
           "(:branchId IS NULL OR e.branch.branchId = :branchId) AND " +
           "(:status IS NULL OR e.status = :status) AND " +
           "(:exportType IS NULL OR e.exportType = :exportType)")
    Page<ExportTicket> searchTickets(@Param("from") LocalDateTime from,
                                     @Param("to") LocalDateTime to,
                                     @Param("branchId") Long branchId,
                                     @Param("status") String status,
                                     @Param("exportType") String exportType,
                                     Pageable pageable);

    @Query("SELECT COUNT(e) FROM ExportTicket e WHERE e.receiptDate >= :from AND e.receiptDate <= :to")
    long countByReceiptDateBetween(@Param("from") LocalDateTime from, @Param("to") LocalDateTime to);

    @Query("SELECT e FROM ExportTicket e ORDER BY e.receiptDate DESC")
    List<ExportTicket> findTop5RecentExports(Pageable pageable);
}
