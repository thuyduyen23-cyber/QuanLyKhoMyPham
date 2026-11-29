package Group5.WarehouseManagement.Security;

import java.util.List;

import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import Group5.WarehouseManagement.Entity.User;
import Group5.WarehouseManagement.Repository.UserRepository;
import lombok.RequiredArgsConstructor;

/** Nạp tài khoản từ bảng users cho Spring Security. Role ADMIN -> authority ROLE_ADMIN. */
@Service
@RequiredArgsConstructor
public class CustomUserDetailsService implements UserDetailsService {

    private final UserRepository userRepository;

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new UsernameNotFoundException("Không tìm thấy tài khoản: " + username));

        String role = user.getRole() == null ? "STAFF" : user.getRole().trim().toUpperCase();
        boolean enabled = user.getIsActive() == null || user.getIsActive();

        return new org.springframework.security.core.userdetails.User(
                user.getUsername(),
                user.getPassword(),
                enabled,
                true,
                true,
                enabled,
                List.of(new SimpleGrantedAuthority("ROLE_" + role)));
    }
}
