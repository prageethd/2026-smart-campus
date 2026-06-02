package com.smartcampus.modules.resource.controller;

import com.smartcampus.modules.resource.model.Resource;
import com.smartcampus.modules.resource.service.ResourceService;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/resources")
public class ResourceController {

    private final ResourceService resourceService;

    public ResourceController(ResourceService resourceService) {
        this.resourceService = resourceService;
    }

    // POST /api/resources — multipart form with optional images
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> createResource(
            @RequestParam("name") String name,
            @RequestParam("type") String type,
            @RequestParam("location") String location,
            @RequestParam(value = "roomNumber", required = false) String roomNumber,
            @RequestParam(value = "capacity", required = false) String capacity,
            @RequestParam("status") String status,
            @RequestParam(value = "openFrom", required = false) String openFrom,
            @RequestParam(value = "openUntil", required = false) String openUntil,
            @RequestParam(value = "description", required = false) String description,
            @RequestParam(value = "blockedDates", required = false) String blockedDates,
            @RequestParam(value = "images", required = false) List<MultipartFile> images) {
        try {
            Resource saved = resourceService.createResource(name, type, location, roomNumber,
                    capacity, status, openFrom, openUntil, description, images, blockedDates);
            return ResponseEntity.status(HttpStatus.CREATED).body(saved);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    // GET /api/resources — list all resources
    @GetMapping
    public ResponseEntity<List<Resource>> getAllResources() {
        return ResponseEntity.ok(resourceService.getAllResources());
    }

    // GET /api/resources/{id}
    @GetMapping("/{id}")
    public ResponseEntity<?> getResourceById(@PathVariable String id) {
        try {
            return ResponseEntity.ok(resourceService.getResourceById(id));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", e.getMessage()));
        }
    }

    // PATCH /api/resources/{id}/status — toggle ACTIVE <-> OUT_OF_SERVICE
    @PatchMapping("/{id}/status")
    public ResponseEntity<?> toggleStatus(@PathVariable String id) {
        try {
            return ResponseEntity.ok(resourceService.toggleStatus(id));
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", e.getMessage()));
        }
    }

    // PUT /api/resources/{id} — update resource (multipart)
    @PutMapping(value = "/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> updateResource(
            @PathVariable String id,
            @RequestParam("name") String name,
            @RequestParam("type") String type,
            @RequestParam("location") String location,
            @RequestParam(value = "roomNumber", required = false) String roomNumber,
            @RequestParam(value = "capacity", required = false) String capacity,
            @RequestParam("status") String status,
            @RequestParam(value = "openFrom", required = false) String openFrom,
            @RequestParam(value = "openUntil", required = false) String openUntil,
            @RequestParam(value = "description", required = false) String description,
            @RequestParam(value = "blockedDates", required = false) String blockedDates,
            @RequestParam(value = "images", required = false) List<MultipartFile> images) {
        try {
            Resource updated = resourceService.updateResource(id, name, type, location, roomNumber,
                    capacity, status, openFrom, openUntil, description, images, blockedDates);
            return ResponseEntity.ok(updated);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    // DELETE /api/resources/{id}
    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteResource(@PathVariable String id) {
        try {
            resourceService.deleteResource(id);
            return ResponseEntity.noContent().build();
        } catch (RuntimeException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("error", e.getMessage()));
        }
    }
}
