package Group5.WarehouseManagement.Repository;

import java.time.LocalDateTime;
import java.util.Optional;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import Group5.WarehouseManagement.Entity.ImportTicket;

@Repository
public interface ImportTicketRepository extends JpaRepository<ImportTicket, Long> {

    @EntityGraph(attributePaths = {"supplier", "employee", "branch", "details", "details.product"})
    Optional<ImportTicket> findWithDetailsByReceiptId(Long receiptId);

    @EntityGraph(attributePaths = {"supplier", "employee", "branch"})
    @Query("""
          SELECT t FROM ImportTicket t
          WHERE t.receiptDate >= :from AND t.receiptDate < :to
            AND (:supplierId IS NULL OR t.supplier.id = :supplierId)
            AND (:branchId IS NULL OR t.branch.branchId = :branchId)
            AND (:status IS NULL OR t.status = :status)
            AND (:keyword = ''
                  OR CAST(t.receiptId AS string) LIKE CONCAT('%', :keyword, '%')
                  OR LOWER(t.supplier.name) LIKE LOWER(CONCAT('%', :keyword, '%'))
                  OR LOWER(t.employee.fullName) LIKE LOWER(CONCAT('%', :keyword, '%'))
                  OR LOWER(COALESCE(t.notes, '')) LIKE LOWER(CONCAT('%', :keyword, '%')))
          """)
    Page<ImportTicket> search(@Param("from") LocalDateTime from,
                          @Param("to") LocalDateTime to,
                          @Param("supplierId") Long supplierId,
                          @Param("branchId") Long branchId,
                          @Param("status") ImportTicket.ImportStatus status,
                          @Param("keyword") String keyword,
                          Pageable pageable);

    Page<ImportTicket> findByReceiptDateBetween(LocalDateTime from, LocalDateTime to, Pageable pageable);
    Page<ImportTicket> findBySupplierId(Long supplierId, Pageable pageable);
    boolean existsBySupplierId(Long supplierId); // có phiếu nhập không cho xóa NCC

    @Query("SELECT COUNT(t) FROM ImportTicket t WHERE t.receiptDate >= :from AND t.receiptDate <= :to")
    long countByReceiptDateBetween(@Param("from") LocalDateTime from, @Param("to") LocalDateTime to);

    /** Lịch sử nhập kho: khoảng ngày [from, to), nhà cung cấp và trạng thái (null = không lọc). */
    @Query("""
           SELECT t FROM ImportTicket t
           WHERE t.receiptDate >= :from AND t.receiptDate < :to
             AND (:supplierId IS NULL OR t.supplier.id = :supplierId)
             AND (:status IS NULL OR t.status = :status)
           """)
    Page<ImportTicket> search(@Param("from") LocalDateTime from,
                              @Param("to") LocalDateTime to,
                              @Param("supplierId") Long supplierId,
                              @Param("status") ImportTicket.ImportStatus status,
                              Pageable pageable);
}