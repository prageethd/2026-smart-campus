package com.smartcampus.modules.resource.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import java.util.List;

@Document(collection = "resources")
public class Resource {
    @Id
    private String id;
    private String name;
    private String type;
    private String location;
    private String roomNumber;
    private Integer capacity;
    private String status;
    private String openFrom;
    private String openUntil;
    private String description;
    private List<String> imageUrls;
    private List<BlockedDate> blockedDates;

    public static class BlockedDate {
        private String date;
        private String from;
        private String until;
        public BlockedDate() {}
        public BlockedDate(String date, String from, String until) { this.date = date; this.from = from; this.until = until; }
        public String getDate() { return date; }
        public void setDate(String date) { this.date = date; }
        public String getFrom() { return from; }
        public void setFrom(String from) { this.from = from; }
        public String getUntil() { return until; }
        public void setUntil(String until) { this.until = until; }
    }

    public Resource() {}

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
    public String getLocation() { return location; }
    public void setLocation(String location) { this.location = location; }
    public String getRoomNumber() { return roomNumber; }
    public void setRoomNumber(String roomNumber) { this.roomNumber = roomNumber; }
    public Integer getCapacity() { return capacity; }
    public void setCapacity(Integer capacity) { this.capacity = capacity; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getOpenFrom() { return openFrom; }
    public void setOpenFrom(String openFrom) { this.openFrom = openFrom; }
    public String getOpenUntil() { return openUntil; }
    public void setOpenUntil(String openUntil) { this.openUntil = openUntil; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public List<String> getImageUrls() { return imageUrls; }
    public void setImageUrls(List<String> imageUrls) { this.imageUrls = imageUrls; }
    public List<BlockedDate> getBlockedDates() { return blockedDates; }
    public void setBlockedDates(List<BlockedDate> blockedDates) { this.blockedDates = blockedDates; }
}
