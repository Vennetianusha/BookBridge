package com.bookbridge.config;

import com.bookbridge.entity.User;
import com.bookbridge.enums.Role;
import com.bookbridge.enums.UserStatus;
import com.bookbridge.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/**
 * Safely creates a local ADMIN account ONLY when both APP_ADMIN_EMAIL
 * and APP_ADMIN_PASSWORD environment variables are explicitly configured.
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class AdminBootstrapConfig implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.admin.name:BookBridge Admin}")
    private String adminName;

    @Value("${app.admin.email:}")
    private String adminEmail;

    @Value("${app.admin.password:}")
    private String adminPassword;

    @Override
    public void run(String... args) {
        if (adminEmail.isBlank() || adminPassword.isBlank()) {
            return;
        }
        if (userRepository.existsByEmailIgnoreCase(adminEmail.trim())) {
            return;
        }
        User admin = User.builder()
                .name(adminName)
                .email(adminEmail.trim().toLowerCase())
                .passwordHash(passwordEncoder.encode(adminPassword))
                .role(Role.ADMIN)
                .status(UserStatus.ACTIVE)
                .college("BookBridge Operations")
                .city("Rajahmundry")
                .department("Administration")
                .semester("Staff")
                .build();
        userRepository.save(admin);
        log.info("Bootstrapped local ADMIN account for {}", admin.getEmail());
    }
}
