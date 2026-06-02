package com.smartcampus.security;

import com.smartcampus.modules.audit.service.LoginLogService;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.web.authentication.SimpleUrlAuthenticationFailureHandler;
import org.springframework.stereotype.Component;
import org.springframework.web.util.UriComponentsBuilder;

import java.io.IOException;

@Component
public class OAuth2FailureHandler extends SimpleUrlAuthenticationFailureHandler {

    @Autowired
    private LoginLogService loginLogService;

    @Override
    public void onAuthenticationFailure(HttpServletRequest request, HttpServletResponse response, AuthenticationException exception) throws IOException, ServletException {
        // Attempt to get email if provided in some form, otherwise 'Unknown'
        String email = "Unknown OAuth User";
        
        // Log failed OAuth2 login in audit trail
        loginLogService.logLogin(email, "GOOGLE_OAUTH2", "FAILURE", exception.getMessage(), request);

        // Redirection with diagnostic payload
        String targetUrl = UriComponentsBuilder.fromUriString("http://localhost:5173/")
                .queryParam("error", "OAUTH2_FAILURE")
                .queryParam("message", exception.getMessage())
                .build().toUriString();
        
        getRedirectStrategy().sendRedirect(request, response, targetUrl);
    }
}
