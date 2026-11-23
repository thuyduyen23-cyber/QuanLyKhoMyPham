package Group5.WarehouseManagement.DTO.Request;

import java.time.LocalDateTime;
import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ExportTicketRequest {

    @NotNull(message = "ID chi nhánh / kho không được để trống")
    private Long branchId;

    private Long targetBranchId; // Chi nhánh đích nhận hàng (khi xuất luân chuyển TRANSFER)

    @Builder.Default
    private String exportType = "SALE"; // SALE, TRANSFER, DISPOSAL, RETURN_SUPPLIER

    private String notes;

    private LocalDateTime receiptDate;

    @NotEmpty(message = "Chi tiết phiếu xuất không được để trống")
    @Valid
    private List<ExportTicketDetailRequest> details;
}
