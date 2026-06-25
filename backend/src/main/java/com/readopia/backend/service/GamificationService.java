package com.readopia.backend.service;
import com.readopia.backend.entity.*;
import com.readopia.backend.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class GamificationService {
    @Autowired 
    private UserRepository userRepository;

    @Autowired 
    private ChallengeRepository challengeRepository;

    @Autowired 
    private UserChallengeRepository userChallengeRepository;

    @Autowired 
    private RewardRepository rewardRepository;

    @Autowired 
    private RedemptionRepository redemptionRepository;

    @Transactional
    public String addExpToUser(Integer userId, Integer challengeId, Integer expAdded) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy User!"));

        Challenge challenge = challengeRepository.findById(challengeId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy Nhiệm vụ!"));

        UserChallengeId ucId = new UserChallengeId();
        ucId.setUserId(userId);
        ucId.setChallengeId(challengeId);

        UserChallenge userChallenge = userChallengeRepository.findById(ucId).orElse(new UserChallenge());
        userChallenge.setUserId(userId);
        userChallenge.setChallengeId(challengeId);

        if (Boolean.TRUE.equals(userChallenge.getIsCompleted())) {
            return "Nhiệm vụ này đã hoàn thành trước đó!";
        }

        int newProgress = (userChallenge.getProgressExp() != null ? userChallenge.getProgressExp() : 0) + expAdded;
        userChallenge.setProgressExp(newProgress);

        int totalExp = (user.getCurrentExp() != null ? user.getCurrentExp() : 0) + expAdded;
        user.setCurrentExp(totalExp);
        user.setUserLevel((totalExp / 100) + 1);

        int totalEarned = (user.getTotalEarnedExp() != null ? user.getTotalEarnedExp() : 0) + expAdded;
        user.setTotalEarnedExp(totalEarned);

        String message = "Đã cộng " + expAdded + " EXP. Tiến độ: " + newProgress + "/" + challenge.getTargetExp();

        if (newProgress >= challenge.getTargetExp()) {
            userChallenge.setIsCompleted(true);
            userChallenge.setProgressExp(challenge.getTargetExp());
            int currentGems = user.getGems() != null ? user.getGems() : 0;
            user.setGems(currentGems + challenge.getRewardGems());
            message = "CHÚC MỪNG! Hoàn thành nhiệm vụ, nhận được " + challenge.getRewardGems() + " Gems!";
        }

        userRepository.save(user);
        userChallengeRepository.save(userChallenge);
        return message;
    }

    @Transactional
    public String redeemReward(Integer userId, Integer rewardId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy User!"));
        Reward reward = rewardRepository.findById(rewardId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy vật phẩm!"));

        if (reward.getStock() == null || reward.getStock() <= 0)
            throw new RuntimeException("Món quà này đã hết hàng rồi!");
        if (user.getGems() == null || user.getGems() < reward.getCostGems())
            throw new RuntimeException("Không đủ Gems! Cần: " + reward.getCostGems() + ", có: " + user.getGems());

        user.setGems(user.getGems() - reward.getCostGems());
        reward.setStock(reward.getStock() - 1);

        Redemption redemption = new Redemption();
        redemption.setUserId(userId);
        redemption.setRewardId(rewardId);
        redemption.setRedeemDate(LocalDateTime.now());

        userRepository.save(user);
        rewardRepository.save(reward);
        redemptionRepository.save(redemption);
        return "Đổi quà thành công! Bạn đã đổi [" + reward.getRewardName() + "]. Gems còn: " + user.getGems();
    }

    public List<UserChallenge> getUserChallenges(Integer userId) {
        return userChallengeRepository.findByUserId(userId);
    }
}
