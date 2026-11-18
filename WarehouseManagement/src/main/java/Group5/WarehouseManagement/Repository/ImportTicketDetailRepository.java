package Group5.WarehouseManagement.Repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import Group5.WarehouseManagement.Entity.ImportTicketDetail;
import Group5.WarehouseManagement.Entity.Product;

@Repository
public interface ImportTicketDetailRepository extends JpaRepository<ImportTicketDetail, Long> {

    @Query("SELECT d FROM ImportTicketDetail d JOIN FETCH d.product LEFT JOIN FETCH d.batch WHERE d.importTicket.receiptId = :ticketId")
    List<ImportTicketDetail> findByTicketId(@Param("ticketId") Long ticketId);

    /** Chỉ lấy id sản phẩm (không nạp entity Product) để khóa dòng trước khi hủy phiếu. */
    @Query("SELECT DISTINCT d.product.productId FROM ImportTicketDetail d WHERE d.importTicket.receiptId = :ticketId")
    List<Long> findProductIdsByTicketId(@Param("ticketId") Long ticketId);

    boolean existsByProduct(Product product);
}