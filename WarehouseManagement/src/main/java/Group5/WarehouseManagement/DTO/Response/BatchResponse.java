package Group5.WarehouseManagement.DTO.Response;

import java.time.LocalDate;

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
public class BatchResponse {

    private Long batchId;
    private Long productId;
    private String productName;
    private String sku;
    private String batchCode;
    private LocalDate manufactureDate;
    private LocalDate expiryDate;
    private Long daysUntilExpiry;
    private String expiryStatus; // VALID, EXPIRING_SOON, EXPIRED
}
