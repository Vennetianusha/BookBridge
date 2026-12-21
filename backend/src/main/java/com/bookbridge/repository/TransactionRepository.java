package com.bookbridge.repository;

import com.bookbridge.entity.Transaction;
import com.bookbridge.enums.TransactionStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.Instant;
import java.util.List;

public interface TransactionRepository extends JpaRepository<Transaction, Long> {
    List<Transaction> findByBuyerIdOrSellerIdOrderByReservedAtDesc(Long buyerId, Long sellerId);
    List<Transaction> findByStatusAndExpiresAtBefore(TransactionStatus status, Instant now);
    long countByStatus(TransactionStatus status);
}
