package Group5.WarehouseManagement.DTO.Request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class BranchRequest {

    @Size(max = 30, message = "Mã chi nhánh tối đa 30 ký tự")
    private String branchCode;

    @NotBlank(message = "Tên chi nhánh không được để trống")
    @Size(max = 100, message = "Tên chi nhánh tối đa 100 ký tự")
    private String branchName;

    @Size(max = 255, message = "Địa chỉ tối đa 255 ký tự")
    private String address;

    @Pattern(regexp = "^(0|\\+84)[0-9]{9,10}$", message = "Số điện thoại phải bắt đầu bằng số 0 (hoặc +84) và gồm 10 đến 11 chữ số")
    private String phoneNumber;

    @Pattern(regexp = "^$|^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$", message = "Email phải chứa ký tự @ và đúng định dạng (Ví dụ: chinhanh@gmail.com)")
    @Size(max = 100, message = "Email tối đa 100 ký tự")
    private String email;

    /** Nếu không gửi lên thì mặc định true khi tạo mới, giữ nguyên khi cập nhật. */
    private Boolean isActive;
}
