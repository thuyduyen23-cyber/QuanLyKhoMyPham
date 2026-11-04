package Group5.WarehouseManagement.DTO.Response;

import java.math.BigDecimal;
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
public class ImportTicketDetailResponse {

    private Long id;

    private Long productId;
    private String sku;
    private String productName;
    private String unit;

    private Long batchId;
    private String batchCode;
    private LocalDate manufactureDate;
    private LocalDate expiryDate;

    private Integer quantity;
    private BigDecimal unitPrice;
    private BigDecimal subtotal;
}