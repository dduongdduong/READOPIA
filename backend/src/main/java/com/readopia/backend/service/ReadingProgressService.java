package com.readopia.backend.service;
import com.readopia.backend.entity.ReadingProgress;
import com.readopia.backend.entity.ReadingProgressId;
import com.readopia.backend.entity.User;
import com.readopia.backend.repository.ReadingProgressRepository;
import com.readopia.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.ApplicationContext;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.HashMap;
import java.util.Map;

@Service
public class ReadingProgressService {
    private static final int EXP_PER_CHAPTER = 10;

    @Autowired 
    private ReadingProgressRepository progressRepository;

    @Autowired 
    private UserRepository userRepository;

    @Autowired 
    private ApplicationContext applicationContext;

    private AchievementService achievementService() {
        return applicationContext.getBean(AchievementService.class);
    }

    @Transactional
    public Map<String, Object> saveOrUpdateProgress(Integer userId, Integer bookId,
                                                     Integer chapter, Integer page) {
        ReadingProgressId id = new ReadingProgressId();
        id.setUserId(userId);
        id.setBookId(bookId);

        ReadingProgress progress = progressRepository.findById(id).orElse(new ReadingProgress());
        int prevChapter = progress.getCurrentChapter() != null ? progress.getCurrentChapter() : 0;

        progress.setUserId(userId);
        progress.setBookId(bookId);
        progress.setCurrentChapter(chapter);
        progress.setCurrentPage(page);
        progressRepository.save(progress);

        Map<String, Object> result = new HashMap<>();
        result.put("progress",  progress);
        result.put("expGained", 0);
        result.put("levelUp",   false);

        if (chapter > prevChapter && userId != null) {
            User user = userRepository.findById(userId).orElse(null);
            if (user != null) {
                int expGained = EXP_PER_CHAPTER * (chapter - prevChapter);
                int oldLevel  = user.getUserLevel() != null ? user.getUserLevel() : 1;
                int newExp    = (user.getCurrentExp() != null ? user.getCurrentExp() : 0) + expGained;
                int newLevel  = (newExp / 100) + 1;

                user.setCurrentExp(newExp);
                user.setUserLevel(newLevel);
                userRepository.save(user);

                result.put("expGained",  expGained);
                result.put("currentExp", newExp);
                result.put("userLevel",  newLevel);
                result.put("levelUp",    newLevel > oldLevel);
                achievementService().checkAndUnlock(userId);
            }
        }

        return result;
    }

    public ReadingProgress getProgress(Integer userId, Integer bookId) {
        ReadingProgressId id = new ReadingProgressId();
        id.setUserId(userId);
        id.setBookId(bookId);
        return progressRepository.findById(id).orElse(null);
    }
}
