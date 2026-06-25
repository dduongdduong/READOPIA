package com.readopia.backend.controller;
import com.readopia.backend.entity.UserAchievement;
import com.readopia.backend.service.AchievementService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@CrossOrigin(origins = "*")
@RequestMapping("/api/achievements")
public class AchievementController {
    @Autowired private AchievementService achievementService;
    @GetMapping("/user/{userId}")
    public ResponseEntity<List<UserAchievement>> getUserAchievements(@PathVariable Integer userId) {
        return ResponseEntity.ok(achievementService.getUserAchievements(userId));
    }
    @PostMapping("/check/{userId}")
    public ResponseEntity<?> triggerCheck(@PathVariable Integer userId) {
        var unlocked = achievementService.checkAndUnlock(userId);
        return ResponseEntity.ok(java.util.Map.of(
            "newlyUnlocked", unlocked.size(),
            "achievements",  unlocked
        ));
    }
}
