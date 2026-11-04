package Group5.WarehouseManagement.DTO.Response;

import java.math.BigDecimal;
 
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
 
/** Dữ liệu sản phẩm trả về client, đã làm phẳng thông tin danh mục. */
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class ProductResponse {
    private Long productId;
    private String sku;
    private String productName;
    private Long categoryId;
    private String categoryName;
    private Long storageLocationId;
    private String locationName;
    private String unit;
    private BigDecimal importPrice;
    private BigDecimal sellingPrice;
    private Integer minStock;
    private Integer maxStock;
    private String status;
}
