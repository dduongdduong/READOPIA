package com.readopia.backend.entity;
import jakarta.persistence.*;
import lombok.Data;

@Entity
@Table(name = "Achievements")
@Data
public class Achievement {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "AchievementID")
    private Integer achievementId;

    @Column(name = "Name", nullable = false)
    private String name;

    @Column(name = "Description")
    private String description;

    @Column(name = "ConditionType")
    private String conditionType;

    @Column(name = "ConditionValue")
    private Integer conditionValue;

    @Column(name = "IconUrl")
    private String iconUrl;
}
