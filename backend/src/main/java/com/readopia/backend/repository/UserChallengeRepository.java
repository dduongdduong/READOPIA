package com.readopia.backend.repository;
import com.readopia.backend.entity.UserChallenge;
import com.readopia.backend.entity.UserChallengeId;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface UserChallengeRepository extends JpaRepository<UserChallenge, UserChallengeId> {
    List<UserChallenge> findByUserId(Integer userId);
}
