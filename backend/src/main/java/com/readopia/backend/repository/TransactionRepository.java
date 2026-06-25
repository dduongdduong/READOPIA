package com.readopia.backend.repository;
import com.readopia.backend.entity.Transaction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface TransactionRepository extends JpaRepository<Transaction, Integer> {
    List<Transaction> findByUserId(Integer userId);

    @Query(value =
        "SELECT t.TransactionID, t.BorrowDate, t.DueDate, t.ReturnDate, t.Status, b.Title " +
        "FROM Transactions t JOIN Books b ON t.BookID = b.BookID " +
        "WHERE t.UserID = :userId " +
        "ORDER BY t.CreatedAt DESC",
        nativeQuery = true)
    List<Object[]> findHistoryByUserId(@Param("userId") Integer userId);
}
