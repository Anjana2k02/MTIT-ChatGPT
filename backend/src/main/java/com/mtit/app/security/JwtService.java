package com.mtit.app.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.Date;
import java.util.Map;
import javax.crypto.SecretKey;

@Service
public class JwtService {

    private final String jwtSecret;
    private final String jwtIssuer;
    private final long expirationMinutes;

    public JwtService(
            @Value("${app.jwt.secret}") String jwtSecret,
            @Value("${app.jwt.issuer}") String jwtIssuer,
            @Value("${app.jwt.expiration-minutes}") long expirationMinutes) {
        this.jwtSecret = jwtSecret;
        this.jwtIssuer = jwtIssuer;
        this.expirationMinutes = expirationMinutes;
    }

    public String generateToken(String subject, Map<String, Object> claims) {
        Instant now = Instant.now();
        Instant expiresAt = now.plusSeconds(expirationMinutes * 60L);

        return Jwts.builder()
                .claims(claims)
                .subject(subject)
                .issuer(jwtIssuer)
                .issuedAt(Date.from(now))
                .expiration(Date.from(expiresAt))
                .signWith(getSigningKey())
                .compact();
    }

    public String extractUsername(String token) {
        return extractAllClaims(token).getSubject();
    }

    public boolean isTokenValid(String token, String username) {
        Claims claims = extractAllClaims(token);
        return username.equals(claims.getSubject()) && !claims.getExpiration().before(new Date());
    }

    public long getExpirationSeconds() {
        return expirationMinutes * 60L;
    }

    private Claims extractAllClaims(String token) {
        return Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    private SecretKey getSigningKey() {
        byte[] keyBytes = Decoders.BASE64.decode(base64Secret());
        return Keys.hmacShaKeyFor(keyBytes);
    }

    private String base64Secret() {
        if (jwtSecret.matches("^[A-Za-z0-9+/]+={0,2}$")) {
            return jwtSecret;
        }
        return java.util.Base64.getEncoder()
                .encodeToString(jwtSecret.getBytes(java.nio.charset.StandardCharsets.UTF_8));
    }
}
