package com.readopia.backend.entity;
import java.io.Serializable;
import lombok.Data;

@Data
public class UserFollowId implements Serializable {
    private Integer followerId;
    private Integer followeeId;
}