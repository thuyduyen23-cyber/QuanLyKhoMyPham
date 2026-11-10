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
public class ProductResponse {

    private Long productId;
    private String sku;
    private String productName;
    private Long categoryId;
    private String categoryName;
    private String unit;
    private BigDecimal importPrice;
    private BigDecimal sellingPrice;
    private Integer minStock;
    private Integer maxStock;
    private String status;
    private Integer stockQuantity;
    private Boolean isLowStock;
    private LocalDate manufactureDate;
    private LocalDate expiryDate;
}
