package com.readopia.backend.service;
import com.readopia.backend.entity.*;
import com.readopia.backend.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.ArrayList;
import java.util.List;

@Service
public class AchievementService {
    @Autowired 
    private AchievementRepository achievementRepository;

    @Autowired 
    private UserAchievementRepository userAchievementRepository;

    @Autowired 
    private UserRepository userRepository;

    @Autowired 
    private TransactionRepository transactionRepository;

    /**
     * @return 
     */

    @Transactional
    public List<Achievement> checkAndUnlock(Integer userId) {
        User user = userRepository.findById(userId).orElse(null);
        if (user == null) return List.of();

        List<Achievement> allAchievements = achievementRepository.findAll();
        List<Achievement> newlyUnlocked   = new ArrayList<>();

        int totalExp    = user.getCurrentExp()  != null ? user.getCurrentExp()  : 0;
        int level       = user.getUserLevel()    != null ? user.getUserLevel()   : 1;
        long booksRead  = transactionRepository.findByUserId(userId)
                            .stream().filter(t -> "RETURNED".equals(t.getStatus())).count();

        for (Achievement a : allAchievements) {
            if (userAchievementRepository.existsByUserIdAndAchievementId(userId, a.getAchievementId()))
                continue;

            boolean met = switch (a.getConditionType() != null ? a.getConditionType() : "") {
                case "EXP_TOTAL"  -> totalExp   >= a.getConditionValue();
                case "BOOKS_READ" -> booksRead  >= a.getConditionValue();
                case "LEVEL"      -> level      >= a.getConditionValue();
                default           -> false;
            };

            if (met) {
                UserAchievement ua = new UserAchievement();
                ua.setUserId(userId);
                ua.setAchievementId(a.getAchievementId());
                userAchievementRepository.save(ua);
                newlyUnlocked.add(a);
            }
        }

        return newlyUnlocked;
    }

    public List<UserAchievement> getUserAchievements(Integer userId) {
        return userAchievementRepository.findByUserId(userId);
    }
}
