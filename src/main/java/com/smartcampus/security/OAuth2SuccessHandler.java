package com.smartcampus.security;

import com.smartcampus.modules.audit.service.LoginLogService;
import com.smartcampus.util.JwtUtil;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.security.web.authentication.SimpleUrlAuthenticationSuccessHandler;
import org.springframework.stereotype.Component;
import org.springframework.web.util.UriComponentsBuilder;
import com.smartcampus.modules.user.service.UserService;
import com.smartcampus.modules.admin.service.AdministratorService;
import com.smartcampus.modules.user.model.User;
import com.smartcampus.modules.admin.model.Administrator;
import com.smartcampus.modules.notification.service.NotificationService;
import java.util.Optional;

import java.io.IOException;

@Component
public class OAuth2SuccessHandler extends SimpleUrlAuthenticationSuccessHandler {

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private LoginLogService loginLogService;

    @Autowired
    private UserService userService;

    @Autowired
    private AdministratorService administratorService;

    @Autowired
    private NotificationService notificationService;

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response, Authentication authentication) throws IOException, ServletException {
        OAuth2User oauth2User = (OAuth2User) authentication.getPrincipal();
        String email = oauth2User.getAttribute("email");
        
        // Log successful OAuth2 login
        loginLogService.logLogin(email, "GOOGLE_OAUTH2", "SUCCESS", request);
        
        // Determine role from registries
        String role = "MEMBER";
        String userId = null;
        
        Optional<Administrator> adminOpt = administratorService.findByEmail(email);
        if (adminOpt.isPresent()) {
            userId = adminOpt.get().getId();
            role = "ADMIN";
            if ("Super Administrator".equalsIgnoreCase(adminOpt.get().getRole())) {
                role = "SUPER_ADMIN";
            }
        } else {
            Optional<User> userOpt = userService.findByEmail(email);
            if (userOpt.isPresent()) {
                User user = userOpt.get();
                userId = user.getId();
                if (user.getRole() != null) {
                    role = user.getRole().toUpperCase();
                }
            }
        }

        // Send login notification if identity was found
        if (userId != null) {
            try {
                String msg = "Successful login detected via Google.";
                if ("ADMIN".equals(role) || "SUPER_ADMIN".equals(role)) {
                    msg = "Successful administrative login detected via Google.";
                } else if ("TECHNICIAN".equals(role)) {
                    msg = "Successful technician gateway login detected via Google.";
                }
                notificationService.sendNotification(userId, "Security Alert", msg, "INFO");
            } catch (Exception e) {
                // Log and continue - don't block login if notification fails
                System.err.println("Failed to send Google login notification: " + e.getMessage());
            }
        }

        // Generate our application's JWT token with embedded authority
        String token = jwtUtil.generateToken(email, role);
        
        // Universal Entry Point: Always redirect to the root path.
        // The frontend 'LandingRedirectGuard' will handle intelligent routing 
        // based on the user's explicit login intent (the tab they clicked).
        String redirectPath = "/";
        
        // Redirect to frontend with the token as a query parameter
        String targetUrl = UriComponentsBuilder.fromUriString("http://localhost:5173" + redirectPath)
                .queryParam("token", token)
                .build().toUriString();
        
        getRedirectStrategy().sendRedirect(request, response, targetUrl);
    }
}
