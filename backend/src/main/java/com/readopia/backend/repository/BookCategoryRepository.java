package com.readopia.backend.repository;
import com.readopia.backend.entity.BookCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface BookCategoryRepository extends JpaRepository<BookCategory, Object> {
        List<BookCategory> findByCategoryId(Integer categoryId);
}