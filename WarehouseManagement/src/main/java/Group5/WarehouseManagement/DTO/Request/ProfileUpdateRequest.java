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
public class ProfileUpdateRequest {

    @NotBlank(message = "Họ và tên không được để trống")
    @Size(min = 3, max = 50, message = "Họ và tên từ 3 đến 50 ký tự")
    @Pattern(regexp = "^[a-zA-ZÀ-ỹ\\s]{3,50}$", message = "Họ và tên chỉ được chứa chữ cái và khoảng trắng")
    private String fullName;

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

    /** Mật khẩu hiện tại (chỉ bắt buộc khi muốn đổi mật khẩu mới). */
    private String oldPassword;

    /** Mật khẩu mới (bỏ trống nếu không đổi mật khẩu). */
    @Pattern(regexp = "^$|^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&#._-])[A-Za-z\\d@$!%*?&#._-]{8,100}$",
            message = "Mật khẩu mới tối thiểu 8 ký tự, bao gồm ít nhất 1 chữ hoa, 1 chữ thường, 1 số và 1 ký tự đặc biệt (@$!%*?&#._-)")
    private String newPassword;
}
