package com.sbt.portal.auth;

import com.sbt.portal.security.JwtService;
import com.sbt.portal.user.User;
import com.sbt.portal.user.UserRepository;
import java.util.List;
import java.util.Map;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {
  private final UserRepository users;
  private final PasswordEncoder encoder;
  private final JwtService jwt;

  public AuthService(UserRepository users, PasswordEncoder encoder, JwtService jwt) {
    this.users = users;
    this.encoder = encoder;
    this.jwt = jwt;
  }

  @Transactional
  public Map<String, Object> register(AuthController.Register request) {
    String email = request.email().trim().toLowerCase();
    if (users.findByEmailIgnoreCase(email).isPresent()) {
      throw new IllegalArgumentException("Email already registered");
    }
    User user = new User();
    user.setEmail(email);
    user.setPasswordHash(encoder.encode(request.password()));
    user.setDisplayName(request.displayName().trim());
    return token(users.save(user));
  }

  @Transactional(readOnly = true)
  public Map<String, Object> login(AuthController.Login request) {
    User user = users.findByEmailIgnoreCase(request.email().trim())
        .orElseThrow(() -> new IllegalArgumentException("Invalid credentials"));
    if (!user.isEnabled() || !encoder.matches(request.password(), user.getPasswordHash())) {
      throw new IllegalArgumentException("Invalid credentials");
    }
    return token(user);
  }

  private Map<String, Object> token(User user) {
    return Map.of(
        "accessToken", jwt.issue(user.getEmail(), List.of(user.getRole())),
        "tokenType", "Bearer",
        "user", Map.of(
            "id", user.getId(),
            "email", user.getEmail(),
            "displayName", user.getDisplayName(),
            "role", user.getRole()));
  }
}
