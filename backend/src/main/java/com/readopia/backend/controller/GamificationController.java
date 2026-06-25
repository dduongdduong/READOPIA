package com.readopia.backend.controller;
import com.readopia.backend.entity.Challenge;
import com.readopia.backend.entity.Redemption;
import com.readopia.backend.entity.Reward;
import com.readopia.backend.entity.UserChallenge;
import com.readopia.backend.repository.ChallengeRepository;
import com.readopia.backend.repository.RedemptionRepository;
import com.readopia.backend.repository.RewardRepository;
import com.readopia.backend.repository.UserChallengeRepository;
import com.readopia.backend.service.GamificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/gamification")
@CrossOrigin(origins = "*")
public class GamificationController {
    @Autowired
    private GamificationService gamificationService;
    @Autowired
    private ChallengeRepository challengeRepository;
    @Autowired
    private UserChallengeRepository userChallengeRepository;
    @Autowired
    private RewardRepository rewardRepository;
    @Autowired
    private RedemptionRepository redemptionRepository;
    @GetMapping("/rewards")
    public ResponseEntity<List<Reward>> getAllRewards() {
        return ResponseEntity.ok(rewardRepository.findAll());
    }

    @GetMapping("/user-redemptions/{userId}")
    public ResponseEntity<List<Redemption>> getUserRedemptions(@PathVariable Integer userId) {
        List<Redemption> list = redemptionRepository.findAll().stream()
                .filter(r -> r.getUserId().equals(userId))
                .toList();
        return ResponseEntity.ok(list);
    }

    @GetMapping("/challenges")
    public ResponseEntity<List<Challenge>> getAllChallenges() {
        return ResponseEntity.ok(challengeRepository.findAll());
    }

    @GetMapping("/user-challenges/{userId}")
    public ResponseEntity<List<UserChallenge>> getUserChallenges(@PathVariable Integer userId) {
        return ResponseEntity.ok(userChallengeRepository.findByUserId(userId));
    }

    @PostMapping("/add-exp")
    public ResponseEntity<?> addExp(@RequestBody Map<String, Integer> request) {
        Integer userId = request.get("userId");
        Integer challengeId = request.get("challengeId");
        Integer exp = request.get("exp");

        try {
            String result = gamificationService.addExpToUser(userId, challengeId, exp);
            return ResponseEntity.ok(Map.of("message", result));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/redeem")
    public ResponseEntity<?> redeem(@RequestBody Map<String, Integer> request) {
        Integer userId = request.get("userId");
        Integer rewardId = request.get("rewardId");

        try {
            String result = gamificationService.redeemReward(userId, rewardId);
            return ResponseEntity.ok(Map.of("message", result));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}