package com.readopia.backend.repository;
import com.readopia.backend.entity.Wishlist;
import com.readopia.backend.entity.WishlistId;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface WishlistRepository extends JpaRepository<Wishlist, WishlistId> {
    List<Wishlist> findByUserId(Integer userId);
}