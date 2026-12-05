package com.growlink.backend.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.growlink.backend.entity.User;
import com.growlink.backend.entity.UserRole;
import com.growlink.backend.entity.UserStatus;
import com.growlink.backend.repository.UserRepository;

@Configuration
public class AdminInitializer {

    @Bean
    CommandLineRunner seedAdmin(
            UserRepository repository,
            PasswordEncoder passwordEncoder,
            @Value("${ADMIN_EMAIL:admin@growlink.com}") String email,
            @Value("${ADMIN_PASSWORD:Admin@123}") String password) {
        return args -> repository.findByEmailIgnoreCase(email).orElseGet(() -> {
            User admin = new User();
            admin.setFullName("GrowLink Administrator");
            admin.setEmail(email);
            admin.setPassword(passwordEncoder.encode(password));
            admin.setLocation("Colombo");
            admin.setRole(UserRole.ADMIN);
            admin.setStatus(UserStatus.ACTIVE);
            return repository.save(admin);
        });
    }
}
