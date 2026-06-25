package com.readopia.backend.dto;
import lombok.Data;

@Data
public class ProgressRequest {
    private Integer userId;
    private Integer bookId;
    private Integer currentChapter;
    private Integer currentPage;
}
