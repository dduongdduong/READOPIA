package com.readopia.backend.entity;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "Rewards")
@Data
public class Reward {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "RewardID")
    private Integer rewardId;

    @Column(name = "RewardName")
    private String rewardName;

    @Column(name = "CostGems")
    private Integer costGems;

    @Column(name = "Stock")
    private Integer stock;
}