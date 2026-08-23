package com.minivoice;

import com.minivoice.config.MiniVoiceProperties;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;

@TestConfiguration
public class TestConfig {

    @Bean
    @Primary
    MiniVoiceProperties testProperties() {
        MiniVoiceProperties props = new MiniVoiceProperties();
        props.setTokens("test-token");
        props.getRoom().setMaxUsers(10);
        props.getCors().setAllowedOrigins("http://localhost:5173");
        return props;
    }
}
