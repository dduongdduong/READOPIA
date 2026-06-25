package com.readopia.backend.controller;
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
import com.readopia.backend.entity.UserFollow;
import com.readopia.backend.entity.UserFollowId;
import com.readopia.backend.repository.UserFollowRepository;
import com.readopia.backend.service.NotificationService;

@RestController
@CrossOrigin(origins = "*")
@RequestMapping("/api/follows")
public class UserFollowController {
    @Autowired
    private UserFollowRepository userFollowRepository;
    @Autowired
    private NotificationService notificationService;
    @PostMapping("/add")
    public ResponseEntity<?> followUser(@RequestBody UserFollow userFollow) {
        UserFollowId followId = new UserFollowId();
        followId.setFollowerId(userFollow.getFollowerId());
        followId.setFolloweeId(userFollow.getFolloweeId());

        if (userFollowRepository.existsById(followId)) {
            return ResponseEntity.ok(Map.of("message", "Đã theo dõi rồi"));
        }

        UserFollow saved = userFollowRepository.save(userFollow);

        notificationService.createNotification(
            userFollow.getFolloweeId(),
            "👤 User ID " + userFollow.getFollowerId() + " đã bắt đầu theo dõi bạn!"
        );

        return ResponseEntity.ok(Map.of("message", "🤝 Đã theo dõi thành công!", "data", saved));
    }

    @DeleteMapping("/remove")
    public ResponseEntity<?> unfollowUser(@RequestParam Integer followerId, @RequestParam Integer followeeId) {
        UserFollowId followId = new UserFollowId();
        followId.setFollowerId(followerId);
        followId.setFolloweeId(followeeId);

        if (!userFollowRepository.existsById(followId)) {
            return ResponseEntity.ok(Map.of("message", "Chưa theo dõi người này"));
        }

        userFollowRepository.deleteById(followId);
        return ResponseEntity.ok(Map.of("message", "Đã bỏ theo dõi thành công"));
    }

    @GetMapping("/status")
    public ResponseEntity<?> checkFollowStatus(@RequestParam Integer followerId, @RequestParam Integer followeeId) {
        UserFollowId followId = new UserFollowId();
        followId.setFollowerId(followerId);
        followId.setFolloweeId(followeeId);
        boolean isFollowing = userFollowRepository.existsById(followId);
        return ResponseEntity.ok(Map.of("isFollowing", isFollowing));
    }

    @GetMapping("/followers/{userId}")
    public ResponseEntity<?> getFollowers(@PathVariable Integer userId) {
        return ResponseEntity.ok(userFollowRepository.findByFolloweeId(userId));
    }

    @GetMapping("/following/{userId}")
    public ResponseEntity<?> getFollowing(@PathVariable Integer userId) {
        return ResponseEntity.ok(userFollowRepository.findByFollowerId(userId));
    }
}