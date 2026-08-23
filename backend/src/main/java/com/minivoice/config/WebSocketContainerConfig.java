package com.minivoice.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.socket.server.standard.ServletServerContainerFactoryBean;

@Configuration
public class WebSocketContainerConfig {

    @Bean
    ServletServerContainerFactoryBean webSocketContainer() {
        ServletServerContainerFactoryBean container = new ServletServerContainerFactoryBean();
        // Avoid idle drops behind reverse proxies (EasyPanel / nginx)
        container.setMaxSessionIdleTimeout(30 * 60 * 1000L);
        container.setMaxTextMessageBufferSize(128 * 1024);
        return container;
    }
}
