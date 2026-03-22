package com.join.back.security;

import lombok.Getter;
import org.springframework.security.authentication.AbstractAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;

import java.util.List;

@Getter
public class TelegramAuthenticationToken extends AbstractAuthenticationToken {

    private final Long telegramId;
    private final String firstName;
    private final String lastName;
    private final String username;

    public TelegramAuthenticationToken(Long telegramId, String firstName, String lastName, String username) {
        super(List.of(new SimpleGrantedAuthority("ROLE_USER")));
        this.telegramId = telegramId;
        this.firstName = firstName;
        this.lastName = lastName;
        this.username = username;
        setAuthenticated(true);
    }

    @Override
    public Object getCredentials() {
        return null;
    }

    @Override
    public Object getPrincipal() {
        return telegramId;
    }
}
