package com.omnipay.auth;

import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Locale;
import java.util.UUID;
import java.util.regex.Pattern;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.security.oauth2.jwt.JwtException;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

/** Verification des identifiants (table users, BCrypt) et emission / validation des jetons JWT. */
@Service
public class AuthService {

    public record Session(String token, String username, List<String> roles, Instant expiresAt) { }

    public record TokenClaims(boolean valid, String subject, List<String> roles, String issuer,
                              Instant issuedAt, Instant expiresAt) { }

    public record RegisterRequest(String firstName, String lastName, String email, String phone,
                                  String username, String password) { }

    public record RegisterResponse(String status, String username, List<String> roles,
                                   String firstName, String lastName, Instant createdAt) { }

    private static final Pattern USERNAME_PATTERN = Pattern.compile("^[a-zA-Z0-9._-]{3,32}$");
    private static final Pattern EMAIL_PATTERN = Pattern.compile("^[^@\\s]+@[^@\\s]+\\.[^@\\s]{2,}$");
    private static final Pattern PHONE_PATTERN = Pattern.compile("^[+0-9 ()-]{8,25}$");

    private record UserRow(String passwordHash, String role) { }

    private final JdbcClient jdbc;
    private final BCryptPasswordEncoder encoder;
    private final JwtEncoder jwtEncoder;
    private final JwtDecoder jwtDecoder;
    private final String issuer;
    private final Duration ttl;
    /** Hash factice compare quand l'utilisateur n'existe pas : temps de reponse constant. */
    private final String unknownUserHash;

    public AuthService(JdbcClient jdbc, BCryptPasswordEncoder encoder, JwtEncoder jwtEncoder, JwtDecoder jwtDecoder,
                       @Value("${omnipay.security.jwt.issuer}") String issuer,
                       @Value("${omnipay.security.jwt.ttl:1h}") Duration ttl) {
        this.jdbc = jdbc;
        this.encoder = encoder;
        this.jwtEncoder = jwtEncoder;
        this.jwtDecoder = jwtDecoder;
        this.issuer = issuer;
        this.ttl = ttl;
        this.unknownUserHash = encoder.encode(UUID.randomUUID().toString());
    }

    public Session login(String username, String password) {
        UserRow user = jdbc.sql("SELECT password_hash, role FROM users WHERE username = :username")
                .param("username", username)
                .query((rs, n) -> new UserRow(rs.getString("password_hash"), rs.getString("role")))
                .optional()
                .orElse(null);
        boolean passwordMatches = encoder.matches(password, user != null ? user.passwordHash() : unknownUserHash);
        if (user == null || !passwordMatches) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "invalid credentials");
        }
        List<String> roles = authoritiesFor(user.role());
        Instant now = Instant.now();
        Instant expiresAt = now.plus(ttl);
        JwtClaimsSet claims = JwtClaimsSet.builder()
                .issuer(issuer)
                .subject(username)
                .issuedAt(now)
                .expiresAt(expiresAt)
                .id(UUID.randomUUID().toString())
                .claim("roles", roles)
                .build();
        String token = jwtEncoder.encode(JwtEncoderParameters.from(JwsHeader.with(MacAlgorithm.HS256).build(), claims))
                .getTokenValue();
        return new Session(token, username, roles, expiresAt);
    }

    /** Valide la signature, l'emetteur et l'expiration d'un en-tete "Authorization: Bearer ...". */
    public TokenClaims validate(String authorization) {
        if (authorization == null || !authorization.startsWith("Bearer ")) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "missing bearer token");
        }
        try {
            Jwt jwt = jwtDecoder.decode(authorization.substring("Bearer ".length()).trim());
            List<String> roles = jwt.getClaimAsStringList("roles");
            return new TokenClaims(true, jwt.getSubject(), roles == null ? List.of() : roles,
                    jwt.getClaimAsString("iss"), jwt.getIssuedAt(), jwt.getExpiresAt());
        } catch (JwtException e) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "invalid token");
        }
    }

    public RegisterResponse register(RegisterRequest request) {
        if (request == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Données d'inscription manquantes.");
        }
        String firstName = trimToEmpty(request.firstName());
        String lastName = trimToEmpty(request.lastName());
        String email = trimToEmpty(request.email()).toLowerCase(Locale.ROOT);
        String phone = trimToEmpty(request.phone());
        String username = trimToEmpty(request.username()).toLowerCase(Locale.ROOT);
        String password = request.password() == null ? "" : request.password();

        if (firstName.length() < 2 || firstName.length() > 80) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Le prénom doit contenir entre 2 et 80 caractères.");
        }
        if (lastName.length() < 2 || lastName.length() > 80) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Le nom doit contenir entre 2 et 80 caractères.");
        }
        if (email.length() > 120 || !EMAIL_PATTERN.matcher(email).matches()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Adresse e-mail invalide.");
        }
        if (!PHONE_PATTERN.matcher(phone).matches()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Numéro de téléphone invalide.");
        }
        if (!USERNAME_PATTERN.matcher(username).matches()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "L'identifiant doit contenir 3 à 32 caractères (lettres, chiffres, '.', '_' ou '-').");
        }
        if (!isStrongPassword(password)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Mot de passe trop faible : 10 caractères minimum avec majuscule, minuscule, chiffre et caractère spécial.");
        }

        int existingUser = jdbc.sql("SELECT COUNT(*) FROM users WHERE LOWER(username) = LOWER(:username)")
                .param("username", username)
                .query(Integer.class)
                .single();
        if (existingUser > 0) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Cet identifiant bancaire est déjà utilisé.");
        }

        int existingEmail = jdbc.sql("SELECT COUNT(*) FROM users WHERE email IS NOT NULL AND LOWER(email) = LOWER(:email)")
                .param("email", email)
                .query(Integer.class)
                .single();
        if (existingEmail > 0) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Cette adresse e-mail est déjà associée à un compte.");
        }

        // Sécurité Zero-Trust : un compte créé via l'onboarding reçoit TOUJOURS le rôle minimal USER.
        String id = UUID.randomUUID().toString();
        String hash = encoder.encode(password);
        Instant now = Instant.now();
        jdbc.sql("INSERT INTO users (id, username, password_hash, role, first_name, last_name, email, phone) "
                        + "VALUES (:id, :username, :hash, 'USER', :firstName, :lastName, :email, :phone)")
                .param("id", id)
                .param("username", username)
                .param("hash", hash)
                .param("firstName", firstName)
                .param("lastName", lastName)
                .param("email", email)
                .param("phone", phone)
                .update();

        return new RegisterResponse("REGISTERED", username, List.of("ROLE_USER"), firstName, lastName, now);
    }

    private static boolean isStrongPassword(String password) {
        if (password.length() < 10 || password.length() > 128) {
            return false;
        }
        boolean hasUpper = false;
        boolean hasLower = false;
        boolean hasDigit = false;
        boolean hasSpecial = false;
        for (int i = 0; i < password.length(); i++) {
            char c = password.charAt(i);
            if (Character.isUpperCase(c)) hasUpper = true;
            else if (Character.isLowerCase(c)) hasLower = true;
            else if (Character.isDigit(c)) hasDigit = true;
            else hasSpecial = true;
        }
        return hasUpper && hasLower && hasDigit && hasSpecial;
    }

    private static String trimToEmpty(String s) {
        return s == null ? "" : s.trim();
    }

    /** ADMIN inclut USER ; AUDITOR est en lecture seule ; tout role inconnu retombe sur le moindre privilege. */
    static List<String> authoritiesFor(String role) {
        return switch (role) {
            case "ADMIN" -> List.of("ROLE_ADMIN", "ROLE_USER");
            case "AUDITOR" -> List.of("ROLE_AUDITOR");
            default -> List.of("ROLE_USER");
        };
    }
}
