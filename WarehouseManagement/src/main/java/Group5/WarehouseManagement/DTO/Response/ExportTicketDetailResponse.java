package Group5.WarehouseManagement.DTO.Response;

import java.math.BigDecimal;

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
public class ExportTicketDetailResponse {

    private Long id;
    private Long productId;
    private String productName;
    private String sku;
    private String unit;
    private Long batchId;
    private String batchCode;
    private java.time.LocalDate manufactureDate;
    private java.time.LocalDate expiryDate;
    private Integer quantity;
    private BigDecimal unitPrice;
    private BigDecimal subtotal;
}
