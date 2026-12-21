package com.bookbridge.service;

import com.bookbridge.entity.BookListing;
import com.bookbridge.entity.Notification;
import com.bookbridge.entity.Transaction;
import com.bookbridge.entity.User;
import com.bookbridge.enums.ListingStatus;
import com.bookbridge.enums.ListingType;
import com.bookbridge.enums.RequestStatus;
import com.bookbridge.enums.TransactionStatus;
import com.bookbridge.exception.ApiException;
import com.bookbridge.repository.BookListingRepository;
import com.bookbridge.repository.BookRequestRepository;
import com.bookbridge.repository.NotificationRepository;
import com.bookbridge.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.Instant;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class TransactionService {

    private final TransactionRepository transactionRepository;
    private final BookListingRepository listingRepository;
    private final BookRequestRepository requestRepository;
    private final NotificationRepository notificationRepository;

    @Value("${app.reservation.extension-hours:24}")
    private long extensionHours;

    public List<Transaction> getMyTransactions(User user) {
        return transactionRepository.findByBuyerIdOrSellerIdOrderByReservedAtDesc(user.getId(), user.getId());
    }

    /**
     * Both buyer and seller must confirm the physical handover.
     * Once both confirmations are recorded, automatically completes the transaction
     * and updates listing status to SOLD / DONATED / EXCHANGED.
     */
    @Transactional
    public Transaction confirmHandover(Long transactionId, User actor) {
        Transaction tx = transactionRepository.findById(transactionId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Transaction not found."));

        if (tx.getStatus() != TransactionStatus.RESERVED) {
            throw new ApiException(HttpStatus.CONFLICT, "Only active RESERVED transactions can be confirmed.");
        }

        boolean isBuyer = tx.getBuyer().getId().equals(actor.getId());
        boolean isSeller = tx.getSeller().getId().equals(actor.getId());
        if (!isBuyer && !isSeller) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You are not a participant in this transaction.");
        }

        if (isBuyer) tx.setBuyerConfirmed(true);
        if (isSeller) tx.setSellerConfirmed(true);

        if (tx.isBuyerConfirmed() && tx.isSellerConfirmed()) {
            tx.setStatus(TransactionStatus.COMPLETED);
            tx.setCompletedAt(Instant.now());

            BookListing listing = tx.getListing();
            ListingStatus finalStatus = switch (tx.getListingType()) {
                case DONATE -> ListingStatus.DONATED;
                case EXCHANGE -> ListingStatus.EXCHANGED;
                case SELL -> ListingStatus.SOLD;
            };
            listing.setStatus(finalStatus);
            listingRepository.save(listing);

            notifyBoth(tx, "Handover Complete!",
                    "\"" + listing.getBook().getTitle() + "\" is now marked as " + finalStatus.name() + ".");
        } else {
            User other = isBuyer ? tx.getSeller() : tx.getBuyer();
            notificationRepository.save(Notification.builder()
                    .user(other)
                    .title("Handover Confirmation Pending")
                    .message(actor.getName() + " confirmed handover for \"" + tx.getListing().getBook().getTitle() + "\". Please confirm too.")
                    .build());
        }

        return transactionRepository.save(tx);
    }

    /**
     * One-time 24-hour reservation extension only if BOTH participants agree.
     */
    @Transactional
    public Transaction requestExtension(Long transactionId, User actor) {
        Transaction tx = transactionRepository.findById(transactionId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Transaction not found."));
        if (tx.getStatus() != TransactionStatus.RESERVED) {
            throw new ApiException(HttpStatus.CONFLICT, "Only active reservations can be extended.");
        }
        if (tx.isExtensionUsed()) {
            throw new ApiException(HttpStatus.CONFLICT, "One-time extension has already been used.");
        }

        boolean isBuyer = tx.getBuyer().getId().equals(actor.getId());
        boolean isSeller = tx.getSeller().getId().equals(actor.getId());
        if (!isBuyer && !isSeller) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Not a participant.");
        }

        if (isBuyer) tx.setExtensionRequestedByBuyer(true);
        if (isSeller) tx.setExtensionRequestedBySeller(true);

        if (tx.isExtensionRequestedByBuyer() && tx.isExtensionRequestedBySeller()) {
            tx.setExpiresAt(tx.getExpiresAt().plus(Duration.ofHours(extensionHours)));
            tx.setExtensionUsed(true);
            notifyBoth(tx, "Reservation Extended", "Both students agreed. Handover window extended by " + extensionHours + " hours.");
        }

        return transactionRepository.save(tx);
    }

    /**
     * Scheduled job (runs every 5 minutes) that automatically cancels overdue
     * pending reservations and returns the listing to AVAILABLE.
     * Completed transactions are never affected.
     */
    @Scheduled(fixedDelay = 300000)
    @Transactional
    public int expireOverdueReservations() {
        List<Transaction> expired = transactionRepository.findByStatusAndExpiresAtBefore(
                TransactionStatus.RESERVED, Instant.now());
        int count = 0;

        for (Transaction tx : expired) {
            tx.setStatus(TransactionStatus.EXPIRED);
            transactionRepository.save(tx);

            BookListing listing = tx.getListing();
            if (listing.getStatus() == ListingStatus.RESERVED) {
                listing.setStatus(ListingStatus.AVAILABLE);
                listingRepository.save(listing);
            }

            if (tx.getRequestId() != null) {
                requestRepository.findById(tx.getRequestId()).ifPresent(req -> {
                    if (req.getStatus() == RequestStatus.ACCEPTED) {
                        req.setStatus(RequestStatus.EXPIRED);
                        requestRepository.save(req);
                    }
                });
            }

            notifyBoth(tx, "Reservation Expired",
                    "The reservation for \"" + listing.getBook().getTitle() + "\" expired and it is now AVAILABLE again.");
            count++;
        }

        if (count > 0) {
            log.info("Expired {} overdue BookBridge reservation(s).", count);
        }
        return count;
    }

    private void notifyBoth(Transaction tx, String title, String message) {
        notificationRepository.save(Notification.builder().user(tx.getBuyer()).title(title).message(message).build());
        notificationRepository.save(Notification.builder().user(tx.getSeller()).title(title).message(message).build());
    }
}
