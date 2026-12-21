package com.bookbridge.controller;

import com.bookbridge.entity.Transaction;
import com.bookbridge.service.AuthService;
import com.bookbridge.service.TransactionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/transactions")
@RequiredArgsConstructor
public class TransactionController {

    private final TransactionService transactionService;
    private final AuthService authService;

    @GetMapping("/my")
    public ResponseEntity<List<Transaction>> myTransactions(Authentication auth) {
        return ResponseEntity.ok(transactionService.getMyTransactions(authService.getCurrentUser(auth.getName())));
    }

    @PostMapping("/{id}/confirm-handover")
    public ResponseEntity<Transaction> confirmHandover(@PathVariable Long id, Authentication auth) {
        return ResponseEntity.ok(transactionService.confirmHandover(id, authService.getCurrentUser(auth.getName())));
    }

    @PostMapping("/{id}/request-extension")
    public ResponseEntity<Transaction> requestExtension(@PathVariable Long id, Authentication auth) {
        return ResponseEntity.ok(transactionService.requestExtension(id, authService.getCurrentUser(auth.getName())));
    }
}
