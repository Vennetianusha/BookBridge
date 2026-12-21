package com.bookbridge.controller;

import com.bookbridge.dto.BookBridgeDtos.ListingResponse;
import com.bookbridge.enums.ListingType;
import com.bookbridge.service.ListingService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/books")
@RequiredArgsConstructor
public class BookController {

    private final ListingService listingService;

    @GetMapping
    public ResponseEntity<List<ListingResponse>> listBooks(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String city,
            @RequestParam(required = false) ListingType type) {
        return ResponseEntity.ok(listingService.getPublicListings(q, category, city, type));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ListingResponse> getBook(@PathVariable Long id) {
        return ResponseEntity.ok(listingService.getById(id));
    }
}
