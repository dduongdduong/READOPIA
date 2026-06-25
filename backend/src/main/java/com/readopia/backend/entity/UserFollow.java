package com.readopia.backend.entity;
import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "UserFollows")
@IdClass(UserFollowId.class)
@Data
public class UserFollow {
    @Id
    @Column(name = "FollowerID")
    private Integer followerId; 

    @Id
    @Column(name = "FolloweeID")
    private Integer followeeId; 

    @Column(name = "FollowDate")
    private LocalDateTime followDate;

    @PrePersist
    protected void onCreate() {
        this.followDate = LocalDateTime.now();
    }
}