package com.readopia.backend.entity;
import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "Users")
@Data
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "UserID")
    private Integer userId;

    @Column(name = "Username", nullable = false, unique = true)
    private String username;

    @Column(name = "PasswordHash", nullable = false)
    private String passwordHash;

    @Column(name = "FullName")
    private String fullName;

    @Column(name = "UserLevel")
    private Integer userLevel;

    @Column(name = "CurrentEXP")
    private Integer currentExp;

    @Column(name = "Gems")
    private Integer gems;

    @Column(name = "TotalEarnedEXP")
    private Integer totalEarnedExp;

    @Column(name = "Email")
    private String email;

    @Column(name = "Role")
    private String role;

    @Column(name = "AvatarURL")
    private String avatarUrl;

    @Column(name = "Bio")
    private String bio;

    @Column(name = "CreatedAt", updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "UpdatedAt")
    private LocalDateTime updatedAt;

    @Column(name = "LastLogin")
    private LocalDateTime lastLogin;

    @Column(name = "IsActive")
    private Boolean isActive;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
        if (this.userLevel == null) this.userLevel = 1;
        if (this.currentExp == null) this.currentExp = 0;
        if (this.gems == null) this.gems = 0;
        if (this.totalEarnedExp == null) this.totalEarnedExp = 0;
        if (this.role == null) this.role = "USER";
        if (this.isActive == null) this.isActive = true;
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }
}