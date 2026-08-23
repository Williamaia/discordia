package com.minivoice.service;

import com.minivoice.config.MiniVoiceProperties;
import com.minivoice.model.AccessToken;
import jakarta.annotation.PostConstruct;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.util.Collection;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class TokenService {

    private static final Logger log = LoggerFactory.getLogger(TokenService.class);

    private final MiniVoiceProperties properties;
    private final Map<String, AccessToken> tokensByValue = new ConcurrentHashMap<>();
    private final Map<String, AccessToken> tokensById = new ConcurrentHashMap<>();

    public TokenService(MiniVoiceProperties properties) {
        this.properties = properties;
    }

    @PostConstruct
    public void loadTokens() {
        tokensByValue.clear();
        tokensById.clear();
        for (String raw : properties.tokenList()) {
            AccessToken token = new AccessToken(UUID.randomUUID().toString(), raw, true, 0);
            tokensByValue.put(raw, token);
            tokensById.put(token.getId(), token);
        }
        log.info("Loaded {} access token(s) into memory", tokensByValue.size());
    }

    public Optional<AccessToken> findActive(String tokenValue) {
        if (tokenValue == null || tokenValue.isBlank()) {
            return Optional.empty();
        }
        AccessToken token = tokensByValue.get(tokenValue.trim());
        if (token == null || !token.isActive()) {
            return Optional.empty();
        }
        return Optional.of(token);
    }

    public Optional<AccessToken> findById(String tokenId) {
        return Optional.ofNullable(tokensById.get(tokenId));
    }

    public boolean isValid(String tokenValue) {
        return findActive(tokenValue).isPresent();
    }

    public Collection<AccessToken> allTokens() {
        return tokensByValue.values();
    }

    /** Masks token for logs: shows only first/last 2 chars when long enough. */
    public static String mask(String token) {
        if (token == null || token.isBlank()) {
            return "(empty)";
        }
        String t = token.trim();
        if (t.length() <= 4) {
            return "****";
        }
        return t.substring(0, 2) + "****" + t.substring(t.length() - 2);
    }
}
