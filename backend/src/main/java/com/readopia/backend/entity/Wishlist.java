package com.readopia.backend.entity;
import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "Wishlists")
@IdClass(WishlistId.class) 
@Data
public class Wishlist {
    @Id
    @Column(name = "UserID")
    private Integer userId;

    @Id
    @Column(name = "BookID")
    private Integer bookId;

    @Column(name = "AddedDate")
    private LocalDateTime addedDate;

    @PrePersist
    protected void onCreate() {
        this.addedDate = LocalDateTime.now();
    }
}