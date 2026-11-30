package com.shopsphere.config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import com.shopsphere.user.Role;
import com.shopsphere.user.User;
import com.shopsphere.user.UserRepository;

@Component
@Order(1)
public class AdminSeeder implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(AdminSeeder.class);

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AppProperties appProperties;

    public AdminSeeder(UserRepository userRepository, PasswordEncoder passwordEncoder, AppProperties appProperties) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.appProperties = appProperties;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        String email = appProperties.getSeed().getAdminEmail();
        String password = appProperties.getSeed().getAdminPassword();
        if (email == null || email.isBlank() || password == null || password.isBlank()) {
            return;
        }

        String normalized = email.trim().toLowerCase();
        boolean exists = userRepository.existsByEmailIgnoreCase(normalized);
        User admin = userRepository.findByEmailIgnoreCase(normalized).orElseGet(User::new);

        if (admin.getId() == null) {
            // New admin account — set all fields including password
            admin.setFullName("Ashu Singh Admin");
            admin.setEmail(normalized);
            admin.setPasswordHash(passwordEncoder.encode(password));
            admin.setRole(Role.ADMIN);
            admin.setActive(true);
            userRepository.save(admin);
            log.info("Created administrator account: {}", normalized);
        } else {
            // Existing admin — only sync role and active status,
            // do NOT overwrite a manually-changed password.
            boolean changed = false;
            if (admin.getRole() != Role.ADMIN) {
                admin.setRole(Role.ADMIN);
                changed = true;
            }
            if (!admin.isActive()) {
                admin.setActive(true);
                changed = true;
            }
            if (changed) {
                userRepository.save(admin);
                log.info("Updated administrator account role/status: {}", normalized);
            } else {
                log.debug("Administrator account already up-to-date: {}", normalized);
            }
        }
    }
}
