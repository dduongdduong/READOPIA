package com.readopia.backend.entity;
import java.io.Serializable;
import lombok.Data;

@Data
public class WishlistId implements Serializable {
    private Integer userId;
    private Integer bookId;
}