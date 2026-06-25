package com.readopia.backend.repository;
import com.readopia.backend.entity.UserFollow;
import com.readopia.backend.entity.UserFollowId;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface UserFollowRepository extends JpaRepository<UserFollow, UserFollowId> {
    List<UserFollow> findByFollowerId(Integer followerId);
    List<UserFollow> findByFolloweeId(Integer followeeId);
}