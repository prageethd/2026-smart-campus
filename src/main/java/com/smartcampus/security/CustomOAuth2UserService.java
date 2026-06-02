package com.smartcampus.security;

import com.smartcampus.modules.admin.model.Administrator;
import com.smartcampus.modules.admin.repository.AdministratorRepository;
import com.smartcampus.modules.user.model.User;
import com.smartcampus.modules.user.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.oauth2.client.userinfo.DefaultOAuth2UserService;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserRequest;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.user.OAuth2User;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class CustomOAuth2UserService extends DefaultOAuth2UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AdministratorRepository administratorRepository;

    @Override
    public OAuth2User loadUser(OAuth2UserRequest userRequest) throws OAuth2AuthenticationException {
        OAuth2User oauth2User = super.loadUser(userRequest);
        
        try {
            return processOAuth2User(oauth2User);
        } catch (Exception ex) {
            throw new OAuth2AuthenticationException(ex.getMessage());
        }
    }

    private OAuth2User processOAuth2User(OAuth2User oauth2User) {
        // Robust extraction from multiple potential identity attributes
        String email = oauth2User.getAttribute("email");
        if (email == null) email = oauth2User.getAttribute("user_principal_name");
        if (email == null) email = oauth2User.getName();
        
        if (email != null) email = email.trim();

        String firstName = oauth2User.getAttribute("given_name");
        String lastName = oauth2User.getAttribute("family_name");
        
        // 1. Check Standard Member Registry (Case-Insensitive)
        Optional<User> userOptional = userRepository.findByEmailIgnoreCase(email);
        if (userOptional.isPresent()) {
            User user = userOptional.get();
            user.setFirstName(firstName != null ? firstName : user.getFirstName());
            user.setLastName(lastName != null ? lastName : user.getLastName());
            userRepository.save(user);
            return oauth2User;
        } 
        
        // 2. Check Elite Administrative Registry (Case-Insensitive)
        Optional<Administrator> adminOptional = administratorRepository.findByEmailIgnoreCase(email);
        if (adminOptional.isPresent()) {
            Administrator admin = adminOptional.get();
            admin.setFirstName(firstName != null ? firstName : admin.getFirstName());
            admin.setLastName(lastName != null ? lastName : admin.getLastName());
            administratorRepository.save(admin);
            return oauth2User;
        }

        // Rejection with specific diagnostic payload for rapid troubleshooting
        throw new RuntimeException("Identity [" + (email != null ? email : "None Found") + "] is not registered in standard or administrative nodes.");
    }
}
