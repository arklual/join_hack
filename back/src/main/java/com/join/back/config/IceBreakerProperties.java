package com.join.back.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

@Component
@ConfigurationProperties(prefix = "icebreaker")
@Getter
@Setter
public class IceBreakerProperties {

    private boolean enabled = true;
    private String apiKey;
    private String model = "gemini-2.0-flash";
    private int suggestionsCount = 3;
}
