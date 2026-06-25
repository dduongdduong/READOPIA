package com.readopia.backend.entity;
import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "Reviews")
@Data
public class Review {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "ReviewID")
    private Integer reviewId;

    @Column(name = "UserID")
    private Integer userId;

    @Column(name = "BookID")
    private Integer bookId;

    @Column(name = "Rating")
    private Integer rating; // Điểm đánh giá (1-5 sao)

    @Column(name = "Comment")
    private String comment;

    @Column(name = "ReviewDate")
    private LocalDateTime reviewDate;

    @PrePersist
    protected void onCreate() {
        this.reviewDate = LocalDateTime.now();
    }
}