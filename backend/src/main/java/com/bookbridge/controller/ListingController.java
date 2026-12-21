package com.bookbridge.controller;

import com.bookbridge.dto.BookBridgeDtos.ListingRequest;
import com.bookbridge.dto.BookBridgeDtos.ListingResponse;
import com.bookbridge.enums.ListingType;
import com.bookbridge.service.AuthService;
import com.bookbridge.service.ListingService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/listings")
@RequiredArgsConstructor
public class ListingController {

    private final ListingService listingService;
    private final AuthService authService;

    @GetMapping
    public ResponseEntity<List<ListingResponse>> list(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String city,
            @RequestParam(required = false) ListingType type) {
        return ResponseEntity.ok(listingService.getPublicListings(q, category, city, type));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ListingResponse> getOne(@PathVariable Long id) {
        return ResponseEntity.ok(listingService.getById(id));
    }

    @PostMapping
    public ResponseEntity<ListingResponse> create(@Valid @RequestBody ListingRequest req, Authentication auth) {
        var user = authService.getCurrentUser(auth.getName());
        return ResponseEntity.status(HttpStatus.CREATED).body(listingService.createListing(req, user));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ListingResponse> update(@PathVariable Long id,
                                                  @Valid @RequestBody ListingRequest req,
                                                  Authentication auth) {
        var user = authService.getCurrentUser(auth.getName());
        return ResponseEntity.ok(listingService.updateListing(id, req, user));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id, Authentication auth) {
        var user = authService.getCurrentUser(auth.getName());
        listingService.deleteListing(id, user);
        return ResponseEntity.noContent().build();
    }
}
