package com.cropdeal.service;

import com.cropdeal.dto.AuthResponse;
import com.cropdeal.dto.LoginRequest;
import com.cropdeal.dto.RegisterRequest;
import com.cropdeal.entity.Role;
import com.cropdeal.entity.User;
import com.cropdeal.exception.BadRequestException;
import com.cropdeal.repository.RoleRepository;
import com.cropdeal.repository.UserRepository;
import com.cropdeal.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.Set;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final EmailService emailService;

    @Transactional
    public void register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.email())) {
            throw new BadRequestException("A user with this email already exists");
        }

        Set<Role> roles = new HashSet<>();
        for (String roleName : request.roles()) {
            Role role = roleRepository.findByName(roleName)
                    .orElseThrow(() -> new BadRequestException("Role does not exist: " + roleName));
            roles.add(role);
        }
        if (roles.isEmpty()) {
            throw new BadRequestException("At least one role is required");
        }

        User user = new User();
        user.setUsername(request.username());
        user.setEmail(request.email());
        user.setPhoneNumber(request.phoneNumber());
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setActive(true);
        user.setRoles(roles);
        userRepository.save(user);

        emailService.send(user.getEmail(), "Welcome to CropDeal",
                "<h2>Welcome, " + user.getUsername() + "!</h2><p>Your CropDeal account has been created.</p>");
    }

    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.email())
                .orElseThrow(() -> new BadRequestException("Invalid email or password"));

        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new BadRequestException("Invalid email or password");
        }
        if (user.getRoles().isEmpty()) {
            throw new BadRequestException("No roles assigned to this account");
        }
        if (!user.isActive()) {
            throw new BadRequestException("Your account is disabled. Please contact your Admin.");
        }

        String token = jwtService.generateToken(
                user.getId(),
                user.getEmail(),
                user.getRoles().stream().map(Role::getName).toList());

        emailService.send(user.getEmail(), "CropDeal Login Notification",
                "<p>Hi " + user.getUsername() + ", you have just logged in to CropDeal.</p>");

        return new AuthResponse(token);
    }
}
