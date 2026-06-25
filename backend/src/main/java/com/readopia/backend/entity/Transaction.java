package com.readopia.backend.entity;
import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "Transactions")
@Data
public class Transaction {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "TransactionID")
    private Integer transactionId;

    @Column(name = "UserID", nullable = false)
    private Integer userId;

    @Column(name = "BookID", nullable = false)
    private Integer bookId;

    @Column(name = "BorrowDate")
    private LocalDateTime borrowDate;

    @Column(name = "DueDate")
    private LocalDateTime dueDate;

    @Column(name = "ReturnDate")
    private LocalDateTime returnDate;

    @Column(name = "FineGems")
    private Integer fineGems;

    @Column(name = "Status")
    private String status;

    @Column(name = "TransactionType")
    private String transactionType;

    @Column(name = "IsReturned")
    private Boolean isReturned;

    @Column(name = "ReturnedLate")
    private Boolean returnedLate;

    @Column(name = "RenewCount")
    private Integer renewCount;

    @Column(name = "Notes")
    private String notes;

    @Column(name = "CreatedAt", updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "UpdatedAt")
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
        this.borrowDate = LocalDateTime.now();
        
        if (this.dueDate == null) {
            this.dueDate = LocalDateTime.now().plusDays(14); 
        }
        
        if (this.fineGems == null) this.fineGems = 0;
        if (this.status == null) this.status = "BORROWED"; 
        if (this.transactionType == null) this.transactionType = "BORROW";
        if (this.isReturned == null) this.isReturned = false;
        if (this.returnedLate == null) this.returnedLate = false;
        if (this.renewCount == null) this.renewCount = 0;
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }
}