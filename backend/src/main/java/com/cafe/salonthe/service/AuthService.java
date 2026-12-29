package com.cafe.salonthe.service;

import com.cafe.salonthe.dto.AuthRequest;
import com.cafe.salonthe.dto.AuthResponse;
import com.cafe.salonthe.dto.RegisterRequest;
import com.cafe.salonthe.entity.Role;
import com.cafe.salonthe.entity.User;
import com.cafe.salonthe.repository.UserRepository;
import com.cafe.salonthe.security.JwtService;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {
    private final UserRepository users;
    private final PasswordEncoder encoder;
    private final AuthenticationManager authManager;
    private final JwtService jwtService;

    public AuthService(UserRepository users, PasswordEncoder encoder,
                       AuthenticationManager authManager, JwtService jwtService) {
        this.users = users;
        this.encoder = encoder;
        this.authManager = authManager;
        this.jwtService = jwtService;
    }

    @Transactional(readOnly = true)
    public AuthResponse login(AuthRequest req) {
        User user = users.findByEmailIgnoreCase(req.identifier())
                .or(() -> users.findByPhoneIgnoreCase(req.identifier()))
                .orElseThrow(() -> new IllegalArgumentException("Identifiant ou mot de passe incorrect"));
        authManager.authenticate(new UsernamePasswordAuthenticationToken(user.getEmail(), req.password()));
        return toResponse(user);
    }

    @Transactional
    public AuthResponse register(RegisterRequest req) {
        if (users.existsByEmailIgnoreCase(req.email())) {
            throw new IllegalArgumentException("Cet e-mail est déjà utilisé");
        }
        User user = new User();
        user.setRole(Role.CLIENT);
        user.setFirstName(req.firstName().trim());
        user.setLastName(req.lastName().trim());
        user.setEmail(req.email().trim().toLowerCase());
        user.setPhone(req.phone());
        user.setPasswordHash(encoder.encode(req.password()));
        users.save(user);
        return toResponse(user);
    }

    @Transactional
    public AuthResponse createStaff(String firstName, String lastName, String email, String phone, String password) {
        if (users.existsByEmailIgnoreCase(email)) {
            throw new IllegalArgumentException("Cet e-mail est déjà utilisé");
        }
        User user = new User();
        user.setRole(Role.SERVEUR);
        user.setFirstName(firstName.trim());
        user.setLastName(lastName.trim());
        user.setEmail(email.trim().toLowerCase());
        user.setPhone(phone);
        user.setPasswordHash(encoder.encode(password));
        users.save(user);
        return toResponse(user);
    }

    public AuthResponse me(User user) { return toResponse(user); }

    private AuthResponse toResponse(User user) {
        String token = jwtService.generate(user.getEmail(), user.getRole().name(), user.getId());
        return new AuthResponse(token, user.getId(), user.getFirstName(), user.getLastName(),
                user.getEmail(), user.getRole().name(), user.getLoyaltyPoints());
    }
}
