package com.readopia.backend.controller;
import java.util.Map;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.readopia.backend.dto.ProgressRequest;
import com.readopia.backend.entity.ReadingProgress;
import com.readopia.backend.service.ReadingProgressService;

@RestController
@CrossOrigin(origins = "*")
@RequestMapping("/api/progress")

public class ReadingProgressController {
    @Autowired private ReadingProgressService progressService;
    @PostMapping("/update")
    public ResponseEntity<Map<String, Object>> updateProgress(@RequestBody ProgressRequest request) {
        Map<String, Object> result = progressService.saveOrUpdateProgress(
                request.getUserId(), request.getBookId(),
                request.getCurrentChapter(), request.getCurrentPage()
        );
        return ResponseEntity.ok(result);
    }

    @GetMapping("/{userId}/{bookId}")
    public ResponseEntity<ReadingProgress> getProgress(
            @PathVariable Integer userId, @PathVariable Integer bookId) {
        ReadingProgress progress = progressService.getProgress(userId, bookId);
        return progress != null ? ResponseEntity.ok(progress) : ResponseEntity.notFound().build();
    }
}
