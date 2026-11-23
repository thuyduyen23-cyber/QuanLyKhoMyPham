package Group5.WarehouseManagement.DTO.Request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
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
public class UserCreateRequest {

    @NotBlank(message = "Tên đăng nhập không được để trống")
    @Size(min = 4, max = 30, message = "Tên đăng nhập từ 4 đến 30 ký tự")
    @Pattern(regexp = "^[a-zA-Z][a-zA-Z0-9._]{3,29}$", message = "Tên đăng nhập từ 4-30 ký tự, bắt đầu bằng chữ cái, chỉ gồm chữ, số, dấu chấm (.) hoặc gạch dưới (_)")
    private String username;

    @Size(max = 30, message = "Mã nhân viên tối đa 30 ký tự")
    private String staffCode;

    @NotBlank(message = "Mật khẩu không được để trống")
    @Size(min = 8, max = 100, message = "Mật khẩu từ 8 đến 100 ký tự")
    @Pattern(regexp = "^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&#._-])[A-Za-z\\d@$!%*?&#._-]{8,100}$",
            message = "Mật khẩu tối thiểu 8 ký tự, bao gồm ít nhất 1 chữ hoa, 1 chữ thường, 1 số và 1 ký tự đặc biệt (@$!%*?&#._-)")
    private String password;

    @NotBlank(message = "Họ và tên không được để trống")
    @Size(min = 3, max = 50, message = "Họ và tên từ 3 đến 50 ký tự")
    @Pattern(regexp = "^[a-zA-ZÀ-ỹ\\s]{3,50}$", message = "Họ và tên chỉ được chứa chữ cái và khoảng trắng")
    private String fullName;

    @NotBlank(message = "Chức vụ không được để trống")
    @Size(max = 100, message = "Chức vụ tối đa 100 ký tự")
    private String position;

    @NotBlank(message = "Vai trò không được để trống")
    @Pattern(regexp = "(?i)ADMIN|MANAGER|STAFF", message = "Vai trò phải là ADMIN, MANAGER hoặc STAFF")
    private String role;

    @NotBlank(message = "Số điện thoại không được để trống")
    @Pattern(regexp = "^0[0-9]{9}$", message = "Số điện thoại phải gồm đúng 10 chữ số và bắt đầu bằng số 0")
    private String phoneNumber;

    @NotBlank(message = "Số CCCD không được để trống")
    @Pattern(regexp = "^0[0-9]{11}$", message = "Số CCCD phải gồm đúng 12 chữ số và bắt đầu bằng số 0 (chuẩn CCCD Việt Nam)")
    private String citizenId;

    @NotBlank(message = "Email không được để trống")
    @Pattern(regexp = "^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$", message = "Email phải chứa ký tự @ và đúng định dạng chuẩn (Ví dụ: nhanvien@gmail.com)")
    @Size(max = 100, message = "Email tối đa 100 ký tự")
    private String email;

    /** Chi nhánh trực thuộc. */
    private Long branchId;
}
