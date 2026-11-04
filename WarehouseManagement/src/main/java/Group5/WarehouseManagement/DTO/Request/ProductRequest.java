package Group5.WarehouseManagement.DTO.Request;

import java.math.BigDecimal;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter @Setter @NoArgsConstructor
public class ProductRequest {

    @Size(max = 50, message = "SKU tối đa 50 ký tự")
    private String sku;

    @NotBlank(message = "Tên sản phẩm không được để trống")
    @Size(max = 255, message = "Tên sản phẩm tối đa 255 ký tự")
    private String productName;

    @NotNull(message = "Danh mục không được để trống")
    private Long categoryId;

    /** Vị trí kho, không bắt buộc. */
    private Long storageLocationId;

    @Size(max = 30, message = "Đơn vị tính tối đa 30 ký tự")
    private String unit;

    @DecimalMin(value = "0.0", message = "Giá nhập không được âm")
    private BigDecimal importPrice;

    @NotNull(message = "Giá bán không được để trống")
    @DecimalMin(value = "0.0", inclusive = false, message = "Giá bán phải lớn hơn 0")
    private BigDecimal sellingPrice;

    @Min(value = 0, message = "Tồn tối thiểu không được âm")
    private Integer minStock;

    @Min(value = 0, message = "Tồn tối đa không được âm")
    private Integer maxStock;

    /** ACTIVE hoặc INACTIVE. Bỏ trống thì mặc định ACTIVE. */
    @Pattern(regexp = "ACTIVE|INACTIVE", message = "Trạng thái chỉ được là ACTIVE hoặc INACTIVE")
    private String status;
}