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
public class SupplierRequest {

    @Size(max = 30, message = "Mã nhà cung cấp tối đa 30 ký tự")
    private String supplierCode;

    @NotBlank(message = "Tên nhà cung cấp không được để trống")
    @Size(max = 250, message = "Tên nhà cung cấp tối đa 250 ký tự")
    private String name;

    @Pattern(regexp = "^$|^0[0-9]{9,10}$", message = "Số điện thoại phải bắt đầu bằng số 0 và gồm 10 đến 11 chữ số")
    private String phone;

    @Pattern(regexp = "^$|^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$", message = "Email phải chứa ký tự @ và đúng định dạng (Ví dụ: contact@ncc.vn hoặc ncc@gmail.com)")
    @Size(max = 100, message = "Email tối đa 100 ký tự")
    private String email;

    @Size(max = 255, message = "Địa chỉ tối đa 255 ký tự")
    private String address;
}
