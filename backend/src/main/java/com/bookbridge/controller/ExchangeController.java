package com.bookbridge.controller;

import com.bookbridge.dto.BookBridgeDtos.CreateExchangeDto;
import com.bookbridge.entity.BookListing;
import com.bookbridge.entity.ExchangeRequest;
import com.bookbridge.enums.BookCondition;
import com.bookbridge.enums.ListingStatus;
import com.bookbridge.enums.RequestStatus;
import com.bookbridge.exception.ApiException;
import com.bookbridge.repository.BookListingRepository;
import com.bookbridge.repository.ExchangeRequestRepository;
import com.bookbridge.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/exchange-requests")
@RequiredArgsConstructor
public class ExchangeController {

    private final ExchangeRequestRepository exchangeRepository;
    private final BookListingRepository listingRepository;
    private final AuthService authService;

    @PostMapping
    @Transactional
    public ResponseEntity<ExchangeRequest> create(@Valid @RequestBody CreateExchangeDto dto, Authentication auth) {
        var proposer = authService.getCurrentUser(auth.getName());
        BookListing listing = listingRepository.findById(dto.listingId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Listing not found."));
        if (listing.getSeller().getId().equals(proposer.getId())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Cannot propose exchange on your own listing.");
        }
        ExchangeRequest ex = exchangeRepository.save(ExchangeRequest.builder()
                .listing(listing)
                .proposer(proposer)
                .offeredTitle(dto.offeredTitle().trim())
                .offeredAuthor(dto.offeredAuthor())
                .offeredCondition(dto.offeredCondition() != null ? dto.offeredCondition() : BookCondition.GOOD)
                .notes(dto.notes())
                .status(RequestStatus.PENDING)
                .build());
        return ResponseEntity.status(HttpStatus.CREATED).body(ex);
    }

    @PutMapping("/{id}/accept")
    @Transactional
    public ResponseEntity<ExchangeRequest> accept(@PathVariable Long id, Authentication auth) {
        var seller = authService.getCurrentUser(auth.getName());
        ExchangeRequest ex = exchangeRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Exchange request not found."));
        if (!ex.getListing().getSeller().getId().equals(seller.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Only the listing owner can accept.");
        }
        ex.setStatus(RequestStatus.ACCEPTED);
        ex.getListing().setStatus(ListingStatus.RESERVED);
        listingRepository.save(ex.getListing());
        return ResponseEntity.ok(exchangeRepository.save(ex));
    }

    @PutMapping("/{id}/reject")
    @Transactional
    public ResponseEntity<ExchangeRequest> reject(@PathVariable Long id, Authentication auth) {
        var seller = authService.getCurrentUser(auth.getName());
        ExchangeRequest ex = exchangeRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Exchange request not found."));
        if (!ex.getListing().getSeller().getId().equals(seller.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Only the listing owner can reject.");
        }
        ex.setStatus(RequestStatus.REJECTED);
        return ResponseEntity.ok(exchangeRepository.save(ex));
    }
}
