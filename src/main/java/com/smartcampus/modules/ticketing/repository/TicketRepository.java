package com.smartcampus.modules.ticketing.repository;

import com.smartcampus.modules.ticketing.model.Ticket;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * TicketRepository - MongoDB queries for the tickets collection.
 * Spring Data auto-generates the query implementations.
 */
@Repository
public interface TicketRepository extends MongoRepository<Ticket, String> {

    // Get all tickets submitted by a specific user
    List<Ticket> findBySubmittedBy(String submittedBy);

    // Get all tickets assigned to a specific technician/staff
    List<Ticket> findByAssignedTo(String assignedTo);

    // Filter tickets by status (e.g. OPEN, IN_PROGRESS)
    List<Ticket> findByStatus(String status);

    List<Ticket> findByCategory(String category);
    List<Ticket> findByPriority(String priority);
}
