package com.coinconnect.config;

import com.coinconnect.entity.Role;
import com.coinconnect.entity.User;
import com.coinconnect.enums.RoleName;
import com.coinconnect.repository.RoleRepository;
import com.coinconnect.repository.UserRepository;
import com.coinconnect.util.ValidationUtils;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;

/** Seeds the three roles and one admin account on first start. */
@Configuration
public class WebConfig {

    private static final Logger log = LoggerFactory.getLogger(WebConfig.class);

    @Bean
    @Transactional
    CommandLineRunner seedData(RoleRepository roles, UserRepository users, PasswordEncoder encoder,
                               @Value("${app.admin.email}") String adminEmail,
                               @Value("${app.admin.password}") String adminPassword) {
        return args -> {
            for (RoleName name : RoleName.values()) {
                if (roles.findByName(name).isEmpty()) roles.save(new Role(name));
            }
            String email = ValidationUtils.normalizeEmail(adminEmail);
            if (!users.existsByEmail(email)) {
                User admin = new User();
                admin.setName("Platform Admin");
                admin.setEmail(email);
                admin.setPassword(encoder.encode(adminPassword));
                for (RoleName name : RoleName.values()) {
                    roles.findByName(name).ifPresent(admin.getRoles()::add);
                }
                users.save(admin);
                log.info("Seeded admin account {}", email);
            }
        };
    }
}
