package Group5.WarehouseManagement.DTO.Response;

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
public class CategoryResponse {

    private Long categoryId;
    private String categoryCode;
    private String categoryName;
    private String description;
    private Long parentId;
    private String parentName;
    private Long productCount;
}
