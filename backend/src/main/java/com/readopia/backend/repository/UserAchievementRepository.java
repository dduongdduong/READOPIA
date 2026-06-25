package com.readopia.backend.repository;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.readopia.backend.entity.UserAchievement;
import com.readopia.backend.entity.UserAchievementId;

@Repository
public interface UserAchievementRepository extends JpaRepository<UserAchievement, UserAchievementId> {
    List<UserAchievement> findByUserId(Integer userId);
    boolean existsByUserIdAndAchievementId(Integer userId, Integer achievementId);
}
