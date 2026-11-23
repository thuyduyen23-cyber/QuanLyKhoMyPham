package Group5.WarehouseManagement.Service;

import java.time.LocalDate;
import java.util.List;

import Group5.WarehouseManagement.DTO.Request.ImportTicketRequest;
import Group5.WarehouseManagement.DTO.Response.ImportTicketDetailResponse;
import Group5.WarehouseManagement.DTO.Response.ImportTicketResponse;
import Group5.WarehouseManagement.DTO.Response.PageResponse;

public interface ImportTicketService {

    /**
     * Lập phiếu nhập kho và cộng dồn tồn kho (Product và Batch) trong một giao dịch duy nhất.
     * @param username tài khoản đang đăng nhập, dùng làm người lập phiếu và lấy chi nhánh.
     */
    ImportTicketResponse create(ImportTicketRequest request, String username);

    /**
     * Hủy phiếu đã nhập: trừ lại tồn kho (Product và Batch), đổi trạng thái sang CANCELLED.
     * Từ chối nếu tồn hiện tại không đủ để trừ (hàng đã xuất).
     */
    ImportTicketResponse cancel(Long id);

    /** Xem chi tiết một phiếu nhập (cũng là dữ liệu để in phiếu). */
    ImportTicketResponse getById(Long id);

    /** Chỉ lấy danh sách dòng hàng (chi tiết) của một phiếu nhập. */
    List<ImportTicketDetailResponse> getDetails(Long id);

    /** Lịch sử nhập kho: lọc theo khoảng ngày, nhà cung cấp, trạng thái; phân trang và sắp xếp. */
    PageResponse<ImportTicketResponse> search(String keyword, LocalDate from, LocalDate to,
            Long supplierId, Long branchId, String status,
            int page, int size, String sortBy, String direction);
<<<<<<< HEAD
}
=======
}
>>>>>>> 600eb599b1aeb3b0019e2f030eba1831950bb8e2
