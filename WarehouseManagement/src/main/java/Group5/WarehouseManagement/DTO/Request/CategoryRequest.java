package Group5.WarehouseManagement.DTO.Request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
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
public class CategoryRequest {

    @Size(max = 30, message = "Mã danh mục tối đa 30 ký tự")
    @Pattern(regexp = "^$|^(DM-[A-Za-z0-9_-]+)$", message = "Mã danh mục phải bắt đầu bằng 'DM-' (Ví dụ: DM-MAKEUP, DM-SON)")
    private String categoryCode;

    @NotBlank(message = "Tên danh mục không được để trống")
    @Size(max = 100, message = "Tên danh mục tối đa 100 ký tự")
    private String categoryName;

    private String description;

    private Long parentId;
}
