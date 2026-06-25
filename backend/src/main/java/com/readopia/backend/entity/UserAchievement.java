package com.readopia.backend.entity;
import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "UserAchievements")
@IdClass(UserAchievementId.class)
@Data
public class UserAchievement {
    @Id
    @Column(name = "UserID")
    private Integer userId;

    @Id
    @Column(name = "AchievementID")
    private Integer achievementId;

    @Column(name = "UnlockedAt")
    private LocalDateTime unlockedAt;

    @PrePersist
    protected void onCreate() { this.unlockedAt = LocalDateTime.now(); }
}
