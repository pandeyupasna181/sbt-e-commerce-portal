package com.sbt.portal.security;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Date;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class JwtService {
  private final byte[] secret; private final long expirationMs;
  public JwtService(@Value("${sbt.jwt.secret}") String secret, @Value("${sbt.jwt.expiration-minutes}") long minutes) { this.secret = secret.getBytes(StandardCharsets.UTF_8); this.expirationMs = minutes * 60_000; }
  public String issue(String subject, List<String> roles) { var now = Instant.now(); return Jwts.builder().subject(subject).claim("roles", roles).issuedAt(Date.from(now)).expiration(new Date(System.currentTimeMillis()+expirationMs)).signWith(Keys.hmacShaKeyFor(secret)).compact(); }
  public String subject(String token) { return Jwts.parser().verifyWith(Keys.hmacShaKeyFor(secret)).build().parseSignedClaims(token).getPayload().getSubject(); }
}
