package com.bookbridge.controller;

import com.bookbridge.dto.BookBridgeDtos.CreateBookRequestDto;
import com.bookbridge.entity.BookRequest;
import com.bookbridge.entity.Transaction;
import com.bookbridge.service.AuthService;
import com.bookbridge.service.RequestService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/book-requests")
@RequiredArgsConstructor
public class BookRequestController {

    private final RequestService requestService;
    private final AuthService authService;

    @PostMapping
    public ResponseEntity<BookRequest> create(@Valid @RequestBody CreateBookRequestDto dto, Authentication auth) {
        var user = authService.getCurrentUser(auth.getName());
        return ResponseEntity.status(HttpStatus.CREATED).body(requestService.createRequest(dto, user));
    }

    @GetMapping("/my")
    public ResponseEntity<List<BookRequest>> myRequests(Authentication auth) {
        return ResponseEntity.ok(requestService.getMyRequests(authService.getCurrentUser(auth.getName())));
    }

    @GetMapping("/incoming")
    public ResponseEntity<List<BookRequest>> incoming(Authentication auth) {
        return ResponseEntity.ok(requestService.getIncomingRequests(authService.getCurrentUser(auth.getName())));
    }

    @PutMapping("/{id}/accept")
    public ResponseEntity<Transaction> accept(@PathVariable Long id, Authentication auth) {
        return ResponseEntity.ok(requestService.acceptRequest(id, authService.getCurrentUser(auth.getName())));
    }

    @PutMapping("/{id}/reject")
    public ResponseEntity<BookRequest> reject(@PathVariable Long id, Authentication auth) {
        return ResponseEntity.ok(requestService.rejectRequest(id, authService.getCurrentUser(auth.getName())));
    }
}
