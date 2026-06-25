package com.readopia.backend.entity;
import jakarta.persistence.*;
import lombok.Data;
import java.io.Serializable;

@Entity
@Table(name = "BookCategories")
@Data
@IdClass(BookCategoryId.class) 
public class BookCategory {

    @Id
    @Column(name = "BookID")
    private Integer bookId;

    @Id
    @Column(name = "CategoryID")
    private Integer categoryId;
}

@Data
class BookCategoryId implements Serializable {
    private Integer bookId;
    private Integer categoryId;
}