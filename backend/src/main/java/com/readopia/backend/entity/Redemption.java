package com.readopia.backend.entity;
import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "Redemptions")
@Data
public class Redemption {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "RedemptionID")
    private Integer redemptionId;

    @Column(name = "UserID")
    private Integer userId;

    @Column(name = "RewardID")
    private Integer rewardId;

    @Column(name = "RedeemDate")
    private LocalDateTime redeemDate;
}