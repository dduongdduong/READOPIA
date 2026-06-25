package com.readopia.backend.controller;
import java.util.List;
import java.util.Map;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import com.readopia.backend.entity.Wishlist;
import com.readopia.backend.entity.WishlistId;
import com.readopia.backend.repository.WishlistRepository;

@RestController
@CrossOrigin(origins = "*")
@RequestMapping("/api/wishlists")
public class WishlistController {
    @Autowired
    private WishlistRepository wishlistRepository;

    @PostMapping("/add")
    public ResponseEntity<?> addToWishlist(@RequestBody Wishlist wishlist) {
        Wishlist saved = wishlistRepository.save(wishlist);
        return ResponseEntity.ok(Map.of("message", "❤️ Đã thêm sách vào danh sách yêu thích!", "data", saved));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Wishlist>> getUserWishlist(@PathVariable Integer userId) {
        return ResponseEntity.ok(wishlistRepository.findByUserId(userId));
    }

    @DeleteMapping("/remove")
    public ResponseEntity<?> removeFromWishlist(@RequestParam Integer userId, @RequestParam Integer bookId) {
        WishlistId id = new WishlistId();
        id.setUserId(userId);
        id.setBookId(bookId);

        if (wishlistRepository.existsById(id)) {
            wishlistRepository.deleteById(id);
            return ResponseEntity.ok(Map.of("message", "💔 Đã xóa sách khỏi danh sách yêu thích."));
        } else {
            return ResponseEntity.badRequest().body(Map.of("error", "Sách không tồn tại trong wishlist của user này!"));
        }
    }
}