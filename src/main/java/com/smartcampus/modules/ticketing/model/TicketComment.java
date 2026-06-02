package com.smartcampus.modules.ticketing.model;

import java.time.LocalDateTime;

/**
 * TicketComment - embedded inside a Ticket document.
 * Any user can comment. Only the author can edit/delete their own.
 * Admin can delete any comment.
 * Technician and Admin can reply to any comment (replyToCommentId is set).
 */
public class TicketComment {

    private String commentId;
    private String authorId;
    private String authorName;
    private String authorRole;
    private String content;
    private LocalDateTime createdAt = LocalDateTime.now();
    private LocalDateTime editedAt;
    private boolean edited = false;

    // If this is a reply, stores the parent comment ID and author name
    private String replyToCommentId;
    private String replyToAuthorName;

    public TicketComment() {}

    public TicketComment(String commentId, String authorId, String authorName, String authorRole, String content) {
        this.commentId = commentId;
        this.authorId = authorId;
        this.authorName = authorName;
        this.authorRole = authorRole;
        this.content = content;
    }

    public String getCommentId() { return commentId; }
    public void setCommentId(String commentId) { this.commentId = commentId; }
    public String getAuthorId() { return authorId; }
    public void setAuthorId(String authorId) { this.authorId = authorId; }
    public String getAuthorName() { return authorName; }
    public void setAuthorName(String authorName) { this.authorName = authorName; }
    public String getAuthorRole() { return authorRole; }
    public void setAuthorRole(String authorRole) { this.authorRole = authorRole; }
    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public LocalDateTime getEditedAt() { return editedAt; }
    public void setEditedAt(LocalDateTime editedAt) { this.editedAt = editedAt; }
    public boolean isEdited() { return edited; }
    public void setEdited(boolean edited) { this.edited = edited; }
    public String getReplyToCommentId() { return replyToCommentId; }
    public void setReplyToCommentId(String replyToCommentId) { this.replyToCommentId = replyToCommentId; }
    public String getReplyToAuthorName() { return replyToAuthorName; }
    public void setReplyToAuthorName(String replyToAuthorName) { this.replyToAuthorName = replyToAuthorName; }
}
