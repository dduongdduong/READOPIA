package com.readopia.backend.entity;
import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "UserChallenges")
@IdClass(UserChallengeId.class)
@Data
public class UserChallenge {
    @Id
    @Column(name = "UserID")
    private Integer userId;

    @Id
    @Column(name = "ChallengeID")
    private Integer challengeId;

    @Column(name = "ProgressEXP")
    private Integer progressExp = 0; // Mặc định là 0

    @Column(name = "IsCompleted")
    private Boolean isCompleted = false; // Mặc định chưa hoàn thành
}