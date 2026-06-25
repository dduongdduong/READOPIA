package com.readopia.backend.repository;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import com.readopia.backend.entity.ReadingProgress;
import com.readopia.backend.entity.ReadingProgressId;

@Repository
public interface ReadingProgressRepository extends JpaRepository<ReadingProgress, ReadingProgressId> {
}