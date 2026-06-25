package com.readopia.backend.entity;
import lombok.Data;
import java.io.Serializable;

@Data
public class UserChallengeId implements Serializable {
    private Integer userId;
    private Integer challengeId;
}