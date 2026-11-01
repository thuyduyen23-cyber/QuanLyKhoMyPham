package Group5.WarehouseManagement.Config;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import Group5.WarehouseManagement.Entity.User;
import Group5.WarehouseManagement.Repository.UserRepository;

@Configuration
public class DataInitializer {

    @Bean
    CommandLineRunner seedAdmin(UserRepository repo, PasswordEncoder encoder) {
        return args -> {
            if (!repo.existsByUsername("admin")) {
                repo.save(User.builder()
                        .username("admin")
                        .password(encoder.encode("admin123"))
                        .fullName("Quan tri vien")
                        .position("Quan tri he thong")
                        .role("ADMIN")
                        .build());
                System.out.println(">>> Da tao tai khoan admin / admin123");
            }
        };
    }
}