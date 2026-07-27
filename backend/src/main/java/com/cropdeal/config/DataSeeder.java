package com.cropdeal.config;

import com.cropdeal.entity.Role;
import com.cropdeal.entity.User;
import com.cropdeal.repository.RoleRepository;
import com.cropdeal.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Set;

@Component
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final RoleRepository roleRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        for (String name : List.of("Farmer", "Dealer", "Admin")) {
            roleRepository.findByName(name).orElseGet(() -> {
                log.info("Seeding role {}", name);
                return roleRepository.save(new Role(name));
            });
        }

        if (!userRepository.existsByEmail("admin@cropdeal.com")) {
            Role adminRole = roleRepository.findByName("Admin").orElseThrow();
            User admin = new User();
            admin.setUsername("admin");
            admin.setEmail("admin@cropdeal.com");
            admin.setPhoneNumber("9999999999");
            admin.setPasswordHash(passwordEncoder.encode("Admin@123"));
            admin.setActive(true);
            admin.setRoles(Set.of(adminRole));
            userRepository.save(admin);
            log.info("Seeded admin user admin@cropdeal.com / Admin@123");
        }
    }
}
