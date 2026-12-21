package com.bookbridge.controller;

import com.bookbridge.dto.BookBridgeDtos.ListingResponse;
import com.bookbridge.entity.BookListing;
import com.bookbridge.entity.WishlistItem;
import com.bookbridge.exception.ApiException;
import com.bookbridge.repository.BookListingRepository;
import com.bookbridge.repository.WishlistRepository;
import com.bookbridge.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/wishlist")
@RequiredArgsConstructor
public class WishlistController {

    private final WishlistRepository wishlistRepository;
    private final BookListingRepository listingRepository;
    private final AuthService authService;

    @GetMapping
    public ResponseEntity<List<ListingResponse>> getWishlist(Authentication auth) {
        var user = authService.getCurrentUser(auth.getName());
        return ResponseEntity.ok(wishlistRepository.findByUserId(user.getId()).stream()
                .map(item -> ListingResponse.from(item.getListing()))
                .toList());
    }

    @PostMapping("/{listingId}")
    @Transactional
    public ResponseEntity<Void> add(@PathVariable Long listingId, Authentication auth) {
        var user = authService.getCurrentUser(auth.getName());
        BookListing listing = listingRepository.findById(listingId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Listing not found."));
        wishlistRepository.findByUserIdAndListingId(user.getId(), listingId)
                .orElseGet(() -> wishlistRepository.save(WishlistItem.builder().user(user).listing(listing).build()));
        return ResponseEntity.status(HttpStatus.CREATED).build();
    }

    @DeleteMapping("/{listingId}")
    @Transactional
    public ResponseEntity<Void> remove(@PathVariable Long listingId, Authentication auth) {
        var user = authService.getCurrentUser(auth.getName());
        wishlistRepository.findByUserIdAndListingId(user.getId(), listingId)
                .ifPresent(wishlistRepository::delete);
        return ResponseEntity.noContent().build();
    }
}
