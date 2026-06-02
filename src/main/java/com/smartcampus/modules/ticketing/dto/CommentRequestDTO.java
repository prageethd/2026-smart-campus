package com.smartcampus.modules.ticketing.dto;

import jakarta.validation.constraints.NotBlank;

/**
 * CommentRequestDTO - body for adding or editing a comment.
 * replyToCommentId is optional — set when this is a reply to another comment.
 */
public class CommentRequestDTO {

    @NotBlank(message = "Comment content is required")
    private String content;

    // Optional: ID of the comment being replied to
    private String replyToCommentId;

    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }
    public String getReplyToCommentId() { return replyToCommentId; }
    public void setReplyToCommentId(String replyToCommentId) { this.replyToCommentId = replyToCommentId; }
}
