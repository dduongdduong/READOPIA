package com.readopia.backend.controller;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import com.readopia.backend.entity.Transaction;
import com.readopia.backend.service.TransactionService;
import com.readopia.backend.repository.TransactionRepository;

@RestController
@RequestMapping("/api/transactions")
@CrossOrigin(origins = "*")
public class TransactionController {
    @Autowired private TransactionService transactionService;
    @Autowired private TransactionRepository transactionRepository;
    @PostMapping("/borrow")
    public ResponseEntity<?> borrowBook(@RequestParam Integer userId, @RequestParam Integer bookId) {
        try {
            Transaction t = transactionService.borrowBook(userId, bookId);
            return ResponseEntity.ok(Map.of(
                "transactionId", t.getTransactionId(),
                "dueDate", t.getDueDate() != null ? t.getDueDate().toString() : null,
                "status", t.getStatus()
            ));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<?> getBorrowHistory(
            @PathVariable Integer userId,
            @RequestParam(defaultValue = "0")  int page,
            @RequestParam(defaultValue = "10") int size) {

        List<Object[]> rawData = transactionRepository.findHistoryByUserId(userId);
        int total = rawData.size();
        int from  = Math.min(page * size, total);
        int to    = Math.min(from + size, total);
        List<Object[]> paged = rawData.subList(from, to);

        List<Map<String, Object>> content = new ArrayList<>();
        for (Object[] row : paged) {
            Map<String, Object> item = new HashMap<>();
            item.put("transactionId", row[0]);
            item.put("borrowDate",    row[1] != null ? row[1].toString() : null);
            item.put("dueDate",       row[2] != null ? row[2].toString() : null);
            item.put("returnDate",    row[3] != null ? row[3].toString() : null);
            item.put("status",        row[4]);
            item.put("bookTitle",     row[5]);
            content.add(item);
        }

        Map<String, Object> result = new HashMap<>();
        result.put("content",       content);
        result.put("page",          page);
        result.put("size",          size);
        result.put("totalElements", total);
        result.put("totalPages",    (int) Math.ceil((double) total / size));
        result.put("last",          (page + 1) * size >= total);

        return ResponseEntity.ok(result);
    }

    @PostMapping("/return/{transactionId}")
    public ResponseEntity<?> returnBook(@PathVariable Integer transactionId) {
        try {
            Transaction t = transactionService.returnBook(transactionId);
            Map<String, Object> resp = new HashMap<>();
            resp.put("transactionId", t.getTransactionId());
            resp.put("status",        t.getStatus());
            resp.put("returnDate",    t.getReturnDate() != null ? t.getReturnDate().toString() : null);
            resp.put("fineGems",      t.getFineGems() != null ? t.getFineGems() : 0);
            return ResponseEntity.ok(resp);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping("/renew/{transactionId}")
    public ResponseEntity<?> renewBook(@PathVariable Integer transactionId) {
        try {
            Transaction t = transactionRepository.findById(transactionId)
                    .orElseThrow(() -> new RuntimeException("Không tìm thấy mã giao dịch!"));
            if (Boolean.TRUE.equals(t.getIsReturned()))
                return ResponseEntity.badRequest().body(Map.of("error", "Sách đã được trả rồi!"));
            if (t.getRenewCount() != null && t.getRenewCount() >= 2)
                return ResponseEntity.badRequest().body(Map.of("error", "Bạn đã gia hạn tối đa 2 lần!"));
            t.setDueDate(t.getDueDate().plusDays(7));
            t.setRenewCount(t.getRenewCount() != null ? t.getRenewCount() + 1 : 1);
            transactionRepository.save(t);
            return ResponseEntity.ok(Map.of(
                "transactionId", t.getTransactionId(),
                "dueDate",       t.getDueDate().toString(),
                "renewCount",    t.getRenewCount()
            ));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}
