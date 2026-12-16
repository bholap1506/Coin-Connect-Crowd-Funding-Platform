package com.coinconnect.service;

import com.coinconnect.dto.AuthResponse;
import com.coinconnect.dto.LoginRequest;
import com.coinconnect.dto.RegisterRequest;
import com.coinconnect.dto.UserResponse;
import com.coinconnect.entity.Role;
import com.coinconnect.entity.User;
import com.coinconnect.enums.RoleName;
import com.coinconnect.exception.BadRequestException;
import com.coinconnect.exception.ResourceNotFoundException;
import com.coinconnect.mapper.UserMapper;
import com.coinconnect.repository.RoleRepository;
import com.coinconnect.repository.UserRepository;
import com.coinconnect.security.JwtService;
import com.coinconnect.util.ValidationUtils;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        String email = ValidationUtils.normalizeEmail(request.email());
        if (userRepository.existsByEmail(email)) {
            throw new BadRequestException("This email is already registered");
        }
        User user = new User();
        user.setName(request.name().trim());
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(request.password()));
        user.getRoles().add(role(RoleName.USER));
        if (request.asCreator()) user.getRoles().add(role(RoleName.CAMPAIGN_CREATOR));
        userRepository.save(user);
        return new AuthResponse(jwtService.generateToken(user.getEmail()), UserMapper.toResponse(user));
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(ValidationUtils.normalizeEmail(request.email()))
                .filter(u -> passwordEncoder.matches(request.password(), u.getPassword()))
                .orElseThrow(() -> new BadCredentialsException("Incorrect email or password"));
        return new AuthResponse(jwtService.generateToken(user.getEmail()), UserMapper.toResponse(user));
    }

    @Transactional(readOnly = true)
    public UserResponse me(Long userId) {
        return userRepository.findById(userId).map(UserMapper::toResponse)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    private Role role(RoleName name) {
        return roleRepository.findByName(name)
                .orElseThrow(() -> new IllegalStateException("Role not seeded: " + name));
    }
}
