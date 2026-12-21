package com.bookbridge.service;

import com.bookbridge.entity.*;
import com.bookbridge.enums.*;
import com.bookbridge.repository.BookListingRepository;
import com.bookbridge.repository.BookRequestRepository;
import com.bookbridge.repository.NotificationRepository;
import com.bookbridge.repository.TransactionRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class TransactionServiceTest {

    @Mock private TransactionRepository transactionRepository;
    @Mock private BookListingRepository listingRepository;
    @Mock private BookRequestRepository requestRepository;
    @Mock private NotificationRepository notificationRepository;

    @InjectMocks private TransactionService transactionService;

    private User buyer;
    private User seller;
    private BookListing listing;
    private Transaction transaction;

    @BeforeEach
    void setUp() {
        ReflectionTestUtils.setField(transactionService, "extensionHours", 24L);
        buyer = User.builder().id(1L).name("Aarav").email("a@test.edu").build();
        seller = User.builder().id(2L).name("Priya").email("p@test.edu").build();
        Book book = Book.builder().id(10L).title("CLRS Algorithms").author("Cormen").category("Computer Science").build();
        listing = BookListing.builder()
                .id(100L)
                .book(book)
                .seller(seller)
                .listingType(ListingType.SELL)
                .status(ListingStatus.RESERVED)
                .sellingPrice(new BigDecimal("450.00"))
                .build();
        transaction = Transaction.builder()
                .id(500L)
                .listing(listing)
                .buyer(buyer)
                .seller(seller)
                .listingType(ListingType.SELL)
                .status(TransactionStatus.RESERVED)
                .reservedAt(Instant.now().minus(1, ChronoUnit.HOURS))
                .expiresAt(Instant.now().plus(47, ChronoUnit.HOURS))
                .build();
    }

    @Test
    void singleConfirmationKeepsTransactionReserved() {
        when(transactionRepository.findById(500L)).thenReturn(Optional.of(transaction));
        when(transactionRepository.save(any())).thenAnswer(i -> i.getArgument(0));

        Transaction result = transactionService.confirmHandover(500L, buyer);

        assertTrue(result.isBuyerConfirmed());
        assertFalse(result.isSellerConfirmed());
        assertEquals(TransactionStatus.RESERVED, result.getStatus());
        assertEquals(ListingStatus.RESERVED, listing.getStatus());
    }

    @Test
    void dualConfirmationAutoCompletesAndMarksListingSold() {
        transaction.setBuyerConfirmed(true);
        when(transactionRepository.findById(500L)).thenReturn(Optional.of(transaction));
        when(transactionRepository.save(any())).thenAnswer(i -> i.getArgument(0));

        Transaction result = transactionService.confirmHandover(500L, seller);

        assertEquals(TransactionStatus.COMPLETED, result.getStatus());
        assertNotNull(result.getCompletedAt());
        assertEquals(ListingStatus.SOLD, listing.getStatus());
        verify(listingRepository).save(listing);
    }

    @Test
    void expireOverdueReservationsReturnsListingToAvailable() {
        transaction.setExpiresAt(Instant.now().minus(2, ChronoUnit.HOURS));
        when(transactionRepository.findByStatusAndExpiresAtBefore(eq(TransactionStatus.RESERVED), any()))
                .thenReturn(List.of(transaction));

        int expired = transactionService.expireOverdueReservations();

        assertEquals(1, expired);
        assertEquals(TransactionStatus.EXPIRED, transaction.getStatus());
        assertEquals(ListingStatus.AVAILABLE, listing.getStatus());
        verify(listingRepository).save(listing);
    }

    @Test
    void extensionAppliesOnlyWhenBothAgree() {
        Instant originalExpiry = transaction.getExpiresAt();
        when(transactionRepository.findById(500L)).thenReturn(Optional.of(transaction));
        when(transactionRepository.save(any())).thenAnswer(i -> i.getArgument(0));

        transactionService.requestExtension(500L, buyer);
        assertFalse(transaction.isExtensionUsed());
        assertEquals(originalExpiry, transaction.getExpiresAt());

        transactionService.requestExtension(500L, seller);
        assertTrue(transaction.isExtensionUsed());
        assertTrue(transaction.getExpiresAt().isAfter(originalExpiry));
    }
}
