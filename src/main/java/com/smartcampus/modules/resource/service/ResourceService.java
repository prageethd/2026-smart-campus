package com.smartcampus.modules.resource.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.smartcampus.modules.resource.model.Resource;
import com.smartcampus.modules.resource.repository.ResourceRepository;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Service
public class ResourceService {

    private static final String UPLOAD_DIR = "uploads/resources/";
    private final ObjectMapper objectMapper = new ObjectMapper();
    private final ResourceRepository resourceRepository;

    public ResourceService(ResourceRepository resourceRepository) {
        this.resourceRepository = resourceRepository;
    }

    public Resource createResource(String name, String type, String location, String roomNumber,
                                   String capacity, String status, String openFrom, String openUntil,
                                   String description, List<MultipartFile> images, String blockedDatesJson) throws IOException {

        List<String> imageUrls = new ArrayList<>();
        if (images != null) {
            Path uploadPath = Paths.get(UPLOAD_DIR);
            Files.createDirectories(uploadPath);
            for (MultipartFile file : images) {
                if (file != null && !file.isEmpty()) {
                    String filename = UUID.randomUUID() + "_" + file.getOriginalFilename();
                    Files.copy(file.getInputStream(), uploadPath.resolve(filename));
                    imageUrls.add("/uploads/resources/" + filename);
                }
            }
        }

        Resource resource = new Resource();
        resource.setName(name);
        resource.setType(type);
        resource.setLocation(location);
        resource.setRoomNumber(roomNumber);
        resource.setCapacity(capacity != null && !capacity.isBlank() ? Integer.parseInt(capacity) : null);
        resource.setStatus(status);
        resource.setOpenFrom(openFrom);
        resource.setOpenUntil(openUntil);
        resource.setDescription(description);
        resource.setImageUrls(imageUrls);
        if (blockedDatesJson != null && !blockedDatesJson.isBlank()) {
            resource.setBlockedDates(objectMapper.readValue(blockedDatesJson,
                new TypeReference<List<Resource.BlockedDate>>() {}));
        }
        return resourceRepository.save(resource);
    }

    public List<Resource> getAllResources() {
        return resourceRepository.findAll();
    }

    public Resource getResourceById(String id) {
        return resourceRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Resource not found: " + id));
    }

    public Resource toggleStatus(String id) {
        Resource r = getResourceById(id);
        r.setStatus(r.getStatus().equals("ACTIVE") ? "OUT_OF_SERVICE" : "ACTIVE");
        return resourceRepository.save(r);
    }

    public Resource updateResource(String id, String name, String type, String location, String roomNumber,
                                   String capacity, String status, String openFrom, String openUntil,
                                   String description, List<MultipartFile> images, String blockedDatesJson) throws IOException {
        Resource r = getResourceById(id);
        r.setName(name);
        r.setType(type);
        r.setLocation(location);
        r.setRoomNumber(roomNumber);
        r.setCapacity(capacity != null && !capacity.isBlank() ? Integer.parseInt(capacity) : null);
        r.setStatus(status);
        r.setOpenFrom(openFrom);
        r.setOpenUntil(openUntil);
        r.setDescription(description);
        if (blockedDatesJson != null && !blockedDatesJson.isBlank()) {
            r.setBlockedDates(objectMapper.readValue(blockedDatesJson,
                new TypeReference<List<Resource.BlockedDate>>() {}));
        } else {
            r.setBlockedDates(null);
        }

        if (images != null && images.stream().anyMatch(f -> f != null && !f.isEmpty())) {
            List<String> imageUrls = new ArrayList<>();
            Path uploadPath = Paths.get(UPLOAD_DIR);
            Files.createDirectories(uploadPath);
            for (MultipartFile file : images) {
                if (file != null && !file.isEmpty()) {
                    String filename = UUID.randomUUID() + "_" + file.getOriginalFilename();
                    Files.copy(file.getInputStream(), uploadPath.resolve(filename));
                    imageUrls.add("/uploads/resources/" + filename);
                }
            }
            r.setImageUrls(imageUrls);
        }
        return resourceRepository.save(r);
    }

    public void deleteResource(String id) {
        resourceRepository.deleteById(id);
    }
}
