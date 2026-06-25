package com.readopia.backend.service;
import com.readopia.backend.entity.Book;
import com.readopia.backend.entity.Transaction;
import com.readopia.backend.entity.User;
import com.readopia.backend.repository.BookRepository;
import com.readopia.backend.repository.TransactionRepository;
import com.readopia.backend.repository.UserRepository;
import com.readopia.backend.service.NotificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class TransactionService {
    @Autowired
    private TransactionRepository transactionRepository;

    @Autowired
    private BookRepository bookRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private NotificationService notificationService;

    @Transactional 
    public Transaction borrowBook(Integer userId, Integer bookId) {
        Book book = bookRepository.findById(bookId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy thông tin cuốn sách này trong hệ thống!"));

        if (book.getStock() <= 0) {
            throw new RuntimeException("Rất tiếc! Cuốn sách này hiện đã được mượn hết.");
        }

        Transaction newTransaction = new Transaction();
        newTransaction.setUserId(userId);
        newTransaction.setBookId(bookId);
        Transaction savedTransaction = transactionRepository.save(newTransaction);

        book.setStock(book.getStock() - 1);
        bookRepository.save(book);

        return savedTransaction;
    }

    public List<Transaction> getUserTransactions(Integer userId) {
        return transactionRepository.findByUserId(userId);
    }

    @Transactional
    public Transaction returnBook(Integer transactionId) {
        Transaction transaction = transactionRepository.findById(transactionId)
                .orElseThrow(() -> new RuntimeException("Không tìm thấy mã giao dịch này!"));

        if (transaction.getIsReturned()) {
            throw new RuntimeException("Cuốn sách này đã được trả rồi mà!");
        }

        transaction.setIsReturned(true);
        transaction.setStatus("RETURNED");
        transaction.setReturnDate(java.time.LocalDateTime.now());

        if (transaction.getReturnDate().isAfter(transaction.getDueDate())) {
            transaction.setReturnedLate(true);
            
            long daysLate = java.time.Duration.between(transaction.getDueDate(), transaction.getReturnDate()).toDays();
            if (daysLate == 0) daysLate = 1; 
            
            int fineGems = (int) daysLate * 10;
            transaction.setFineGems(fineGems);

            User user = userRepository.findById(transaction.getUserId())
                    .orElseThrow(() -> new RuntimeException("Không tìm thấy tài khoản người dùng!"));
            int currentGems = user.getGems() != null ? user.getGems() : 0;
            int newGems = Math.max(0, currentGems - fineGems); 
            user.setGems(newGems);
            userRepository.save(user);

            notificationService.createNotification(
                user.getUserId(),
                "⚠️ Phạt trả sách trễ",
                "Bạn đã trả sách trễ " + daysLate + " ngày. Bị trừ " + fineGems + " Gems. Số Gems còn lại: " + newGems
            );
        }

        Book book = bookRepository.findById(transaction.getBookId())
                .orElseThrow(() -> new RuntimeException("Không tìm thấy thông tin sách trong kho!"));
        book.setStock(book.getStock() + 1);
        bookRepository.save(book);

        return transactionRepository.save(transaction);
    }
}