package com.mtit.app.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import io.swagger.v3.oas.models.servers.Server;
import io.swagger.v3.oas.models.Components;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

@Configuration
public class OpenApiConfig {

        @Bean
        public OpenAPI customOpenAPI() {
                SecurityScheme bearerAuth = new SecurityScheme()
                                .name("Authorization")
                                .type(SecurityScheme.Type.HTTP)
                                .scheme("bearer")
                                .bearerFormat("JWT");

                return new OpenAPI()
                                .info(new Info()
                                                .title("MTIT Backend API")
                                                .version("1.0.0")
                                                .description("REST API documentation for MTIT Assignment")
                                                .contact(new Contact()
                                                                .name("MTIT Team")
                                                                .email("team@mtit.com")))
                                .addSecurityItem(new SecurityRequirement().addList("bearerAuth"))
                                .components(new Components().addSecuritySchemes("bearerAuth", bearerAuth))
                                .servers(List.of(
                                                new Server().url("http://localhost:8888")
                                                                .description("Local Development")));
        }
}
