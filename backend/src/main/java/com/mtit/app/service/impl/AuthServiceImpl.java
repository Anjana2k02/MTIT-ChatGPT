package com.mtit.app.service.impl;

import com.mtit.app.dto.AuthRequest;
import com.mtit.app.dto.AuthResponse;
import com.mtit.app.dto.RegisterRequest;
import com.mtit.app.dto.UserResponse;
import com.mtit.app.exception.BadRequestException;
import com.mtit.app.model.Role;
import com.mtit.app.model.User;
import com.mtit.app.repository.UserRepository;
import com.mtit.app.security.JwtService;
import com.mtit.app.service.AuthService;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    public AuthServiceImpl(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder,
            AuthenticationManager authenticationManager,
            JwtService jwtService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
    }

    @Override
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new BadRequestException("Username already exists");
        }
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new BadRequestException("Email already exists");
        }

        User user = new User();
        user.setUsername(request.getUsername());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(Role.USER);

        User savedUser = userRepository.save(user);

        String token = jwtService.generateToken(savedUser.getUsername(), Map.of(
                "role", savedUser.getRole().name(),
                "email", savedUser.getEmail()));

        return new AuthResponse(token, "Bearer", jwtService.getExpirationSeconds(), toUserResponse(savedUser));
    }

    @Override
    public AuthResponse login(AuthRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getUsernameOrEmail(), request.getPassword()));

        String principalName = authentication.getName();
        User user = userRepository.findByUsernameOrEmail(principalName, principalName)
                .orElseThrow(() -> new BadRequestException("User not found"));

        String token = jwtService.generateToken(user.getUsername(), Map.of(
                "role", user.getRole().name(),
                "email", user.getEmail()));

        return new AuthResponse(token, "Bearer", jwtService.getExpirationSeconds(), toUserResponse(user));
    }

    private UserResponse toUserResponse(User user) {
        return new UserResponse(user.getId(), user.getUsername(), user.getEmail(), user.getRole().name());
    }
}
