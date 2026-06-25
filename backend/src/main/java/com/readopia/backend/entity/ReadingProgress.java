package com.readopia.backend.entity;
import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "ReadingProgress")
@IdClass(ReadingProgressId.class)
@Data
public class ReadingProgress {
    @Id
    @Column(name = "UserID")
    private Integer userId;

    @Id
    @Column(name = "BookID")
    private Integer bookId;

    @Column(name = "CurrentChapter")
    private Integer currentChapter;

    @Column(name = "CurrentPage")
    private Integer currentPage;

    @Column(name = "LastReadDate")
    private LocalDateTime lastReadDate;

    @PrePersist
    @PreUpdate
    protected void onSave() {
        this.lastReadDate = LocalDateTime.now();
    }
}