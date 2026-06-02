package com.smartcampus;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

import com.smartcampus.modules.user.model.User;
import com.smartcampus.modules.user.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.password.PasswordEncoder;

@SpringBootApplication
public class ScohApplication {

	public static void main(String[] args) {
		SpringApplication.run(ScohApplication.class, args);
	}

	@Bean
	CommandLineRunner init(UserRepository userRepository, PasswordEncoder passwordEncoder) {
		return args -> {
			try {
				String adminEmail = "admin@scoh.elite";
				if (userRepository.findByEmail(adminEmail).isEmpty()) {
					User admin = new User();
					admin.setFirstName("Super");
					admin.setLastName("Admin");
					admin.setEmail(adminEmail);
					admin.setPassword(passwordEncoder.encode("EliteAdmin2026"));
					admin.setRole("SUPER_ADMIN");
					admin.setAdminId("ADM2026-001");
					admin.setContactNo("+1122334455");
					userRepository.save(admin);
					System.out.println("Default Super Admin seeded: " + adminEmail);
				}
			} catch (Exception e) {
				System.err.println("Warning: Could not seed admin user — DB may be unavailable: " + e.getMessage());
			}
		};
	}
}
