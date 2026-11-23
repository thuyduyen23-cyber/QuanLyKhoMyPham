package Group5.WarehouseManagement.DTO.Request;

import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * Phiếu nhập kho. Người lập phiếu và chi nhánh lấy từ tài khoản đang đăng nhập,
 * ngày lập và tổng tiền do server tự tính nên không có trong request.
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ImportTicketRequest {

    @NotNull(message = "Nhà cung cấp không được để trống")
    private Long supplierId;

    @Size(max = 500, message = "Ghi chú tối đa 500 ký tự")
    private String notes;

    @NotEmpty(message = "Phiếu nhập phải có ít nhất một mặt hàng")
    @Valid
    private List<ImportTicketDetailRequest> details;
}