package com.smartcampus.config;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import com.smartcampus.security.CustomOAuth2UserService;
import com.smartcampus.security.OAuth2SuccessHandler;
import com.smartcampus.security.OAuth2FailureHandler;
import java.util.Arrays;
import java.util.Collections;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Autowired
    private JwtAuthenticationFilter jwtAuthenticationFilter;

    @Autowired
    private CustomOAuth2UserService customOAuth2UserService;

    @Autowired
    private OAuth2SuccessHandler oauth2SuccessHandler;

    @Autowired
    private OAuth2FailureHandler oauth2FailureHandler;



    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .csrf(csrf -> csrf.disable())
            .cors(cors -> cors.configurationSource(corsConfigurationSource()))
            .sessionManagement(session -> session.sessionCreationPolicy(org.springframework.security.config.http.SessionCreationPolicy.STATELESS))
            .exceptionHandling(ex -> ex.authenticationEntryPoint((request, response, authException) -> {
                response.setStatus(401);
                response.setContentType("application/json");
                response.getWriter().write("{\"error\":\"Unauthorized. Please log in.\"}");
            }))
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/", "/error", "/api/auth/**", "/api/status/**", "/api/platform/**",
                    "/api/users/register", "/api/users/technicians/next-id", "/uploads/tickets/**",
                    "/uploads/resources/**", "/api/resources", "/api/resources/**",
                    "/login/oauth2/**").permitAll()                .requestMatchers(org.springframework.http.HttpMethod.GET, "/api/bookings/check-availability").authenticated()
                .requestMatchers(org.springframework.http.HttpMethod.GET, "/api/bookings", "/api/bookings/**").authenticated()
                .requestMatchers(org.springframework.http.HttpMethod.POST, "/api/bookings").authenticated()
                .requestMatchers(org.springframework.http.HttpMethod.PUT, "/api/bookings/*/approve", "/api/bookings/*/reject").authenticated()
                .requestMatchers(org.springframework.http.HttpMethod.PATCH, "/api/bookings/*/cancel").authenticated()
                .requestMatchers(org.springframework.http.HttpMethod.DELETE, "/api/bookings/**").authenticated()
                .anyRequest().authenticated()
            )
            .oauth2Login(oauth2 -> oauth2
                .userInfoEndpoint(userInfo -> userInfo.userService(customOAuth2UserService))
                .successHandler(oauth2SuccessHandler)
                .failureHandler(oauth2FailureHandler)
            )
            .addFilterBefore(jwtAuthenticationFilter, org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOrigins(Arrays.asList(
            "http://localhost:5173",
            "http://localhost:5174",
            "http://localhost:3000",
            "http://127.0.0.1:5173",
            "http://127.0.0.1:5174",
            "http://127.0.0.1:3000"
        ));
        configuration.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS", "HEAD"));
        configuration.setAllowedHeaders(Arrays.asList("*"));
        configuration.setExposedHeaders(Arrays.asList("Authorization", "Content-Type"));
        configuration.setAllowCredentials(true);
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }
}
