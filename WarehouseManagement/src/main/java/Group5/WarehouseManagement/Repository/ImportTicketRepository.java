package Group5.WarehouseManagement.Repository;

import java.time.LocalDateTime;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import Group5.WarehouseManagement.Entity.ImportTicket;

@Repository
public interface ImportTicketRepository extends JpaRepository<ImportTicket, Long> {

    @EntityGraph(attributePaths = {"supplier", "employee", "branch", "details", "details.product"})
    Optional<ImportTicket> findWithDetailsByReceiptId(Long receiptId);

    Page<ImportTicket> findByReceiptDateBetween(LocalDateTime from, LocalDateTime to, Pageable pageable);
    Page<ImportTicket> findBySupplierId(Long supplierId, Pageable pageable);
    boolean existsBySupplierId(Long supplierId); // có phiếu nhập không cho xóa NCC
}