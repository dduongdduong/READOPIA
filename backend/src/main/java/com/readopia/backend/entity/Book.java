package com.readopia.backend.entity;
import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "Books")
@Data
public class Book {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "BookID")
    private Integer bookId;

    @Column(name = "Title", nullable = false)
    private String title;

    @Column(name = "Author")
    private String author;

    @Column(name = "Stock")
    private Integer stock;

    @Column(name = "eBookURL")
    private String eBookUrl;

    @Column(name = "Description")
    private String description;

    @Column(name = "CoverImageURL")
    private String coverImageUrl;

    @Column(name = "PublishedYear")
    private Integer publishedYear;

    @Column(name = "Language")
    private String language;

    @Column(name = "PageCount")
    private Integer pageCount;

    @Column(name = "AverageRating")
    private Double averageRating;

    @Column(name = "TotalReads")
    private Integer totalReads;

    @Column(name = "TotalFavorites")
    private Integer totalFavorites;

    @Column(name = "IsPremium")
    private Boolean isPremium;

    @Column(name = "IsAvailable")
    private Boolean isAvailable;

    @Column(name = "CreatedAt", updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "UpdatedAt")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
        if (this.totalReads == null) this.totalReads = 0;
        if (this.totalFavorites == null) this.totalFavorites = 0;
        if (this.averageRating == null) this.averageRating = 0.0;
        if (this.isPremium == null) this.isPremium = false;
        if (this.isAvailable == null) this.isAvailable = true;
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }
}