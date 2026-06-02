package com.smartcampus.modules.admin.controller;

import com.smartcampus.modules.admin.model.Administrator;
import com.smartcampus.modules.admin.service.AdministratorService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/platform/admins")
@CrossOrigin(origins = "http://localhost:5173")
public class AdministratorController {

    @Autowired
    private AdministratorService administratorService;

    @PostMapping
    public ResponseEntity<?> registerAdministrator(@Valid @RequestBody Administrator admin) {
        try {
            Administrator registered = administratorService.registerAdministrator(admin);
            return new ResponseEntity<>(registered, HttpStatus.CREATED);
        } catch (Exception e) {
            return new ResponseEntity<>(e.getMessage(), HttpStatus.BAD_REQUEST);
        }
    }

    @GetMapping
    public ResponseEntity<List<Administrator>> getAllAdministrators() {
        return new ResponseEntity<>(administratorService.getAllAdministrators(), HttpStatus.OK);
    }

    @GetMapping("/next-id")
    public ResponseEntity<String> getNextAdminId() {
        return new ResponseEntity<>(administratorService.generateNextAdminId(), HttpStatus.OK);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> revokeAccess(@PathVariable String id) {
        try {
            administratorService.revokeAccess(id);
            return new ResponseEntity<>(HttpStatus.NO_CONTENT);
        } catch (Exception e) {
            return new ResponseEntity<>(e.getMessage(), HttpStatus.NOT_FOUND);
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateAdministrator(@PathVariable String id, @RequestBody Administrator adminDetails) {
        try {
            Administrator updated = administratorService.updateAdministrator(id, adminDetails);
            return new ResponseEntity<>(updated, HttpStatus.OK);
        } catch (Exception e) {
            return new ResponseEntity<>(e.getMessage(), HttpStatus.BAD_REQUEST);
        }
    }
}
