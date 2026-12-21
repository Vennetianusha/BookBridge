package com.bookbridge.service;

import com.bookbridge.dto.BookBridgeDtos.CreateBookRequestDto;
import com.bookbridge.entity.*;
import com.bookbridge.enums.ListingStatus;
import com.bookbridge.enums.RequestStatus;
import com.bookbridge.enums.TransactionStatus;
import com.bookbridge.exception.ApiException;
import com.bookbridge.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.Instant;
import java.util.List;

@Service
@RequiredArgsConstructor
public class RequestService {

    private final BookListingRepository listingRepository;
    private final BookRequestRepository requestRepository;
    private final TransactionRepository transactionRepository;
    private final ConversationRepository conversationRepository;
    private final NotificationRepository notificationRepository;

    @Value("${app.reservation.expiry-hours:48}")
    private long expiryHours;

    @Transactional
    public BookRequest createRequest(CreateBookRequestDto dto, User buyer) {
        BookListing listing = listingRepository.findById(dto.listingId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Listing not found."));
        if (listing.getSeller().getId().equals(buyer.getId())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "You cannot reserve or request your own book.");
        }
        if (listing.getStatus() != ListingStatus.AVAILABLE) {
            throw new ApiException(HttpStatus.CONFLICT, "This listing is no longer available.");
        }
        if (requestRepository.existsByListingIdAndBuyerIdAndStatus(listing.getId(), buyer.getId(), RequestStatus.PENDING)) {
            throw new ApiException(HttpStatus.CONFLICT, "You already have a pending request for this listing.");
        }

        BookRequest request = requestRepository.save(BookRequest.builder()
                .listing(listing)
                .buyer(buyer)
                .message(dto.message())
                .status(RequestStatus.PENDING)
                .build());

        notificationRepository.save(Notification.builder()
                .user(listing.getSeller())
                .title("New Book Request")
                .message(buyer.getName() + " requested \"" + listing.getBook().getTitle() + "\".")
                .build());

        return request;
    }

    public List<BookRequest> getMyRequests(User buyer) {
        return requestRepository.findByBuyerIdOrderByCreatedAtDesc(buyer.getId());
    }

    public List<BookRequest> getIncomingRequests(User seller) {
        return requestRepository.findByListingSellerIdOrderByCreatedAtDesc(seller.getId());
    }

    @Transactional
    public Transaction acceptRequest(Long requestId, User seller) {
        BookRequest req = requestRepository.findById(requestId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Request not found."));
        BookListing listing = req.getListing();

        if (!listing.getSeller().getId().equals(seller.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Only the listing owner can accept this request.");
        }
        if (listing.getStatus() != ListingStatus.AVAILABLE) {
            throw new ApiException(HttpStatus.CONFLICT, "Listing is no longer available for reservation.");
        }
        if (req.getStatus() != RequestStatus.PENDING) {
            throw new ApiException(HttpStatus.CONFLICT, "Only pending requests can be accepted.");
        }

        req.setStatus(RequestStatus.ACCEPTED);
        requestRepository.save(req);

        // Decline competing pending requests on the same copy
        List<BookRequest> others = requestRepository.findByListingIdAndStatus(listing.getId(), RequestStatus.PENDING);
        for (BookRequest other : others) {
            if (!other.getId().equals(req.getId())) {
                other.setStatus(RequestStatus.REJECTED);
                requestRepository.save(other);
            }
        }

        listing.setStatus(ListingStatus.RESERVED);
        listingRepository.save(listing);

        Instant now = Instant.now();
        Transaction tx = transactionRepository.save(Transaction.builder()
                .listing(listing)
                .requestId(req.getId())
                .buyer(req.getBuyer())
                .seller(seller)
                .listingType(listing.getListingType())
                .amount(listing.getSellingPrice())
                .status(TransactionStatus.RESERVED)
                .reservedAt(now)
                .expiresAt(now.plus(Duration.ofHours(expiryHours)))
                .build());

        // Unlock messaging conversation between accepted participants
        conversationRepository.findByListingIdAndBuyerIdAndSellerId(listing.getId(), req.getBuyer().getId(), seller.getId())
                .orElseGet(() -> conversationRepository.save(Conversation.builder()
                        .listing(listing)
                        .buyer(req.getBuyer())
                        .seller(seller)
                        .build()));

        notificationRepository.save(Notification.builder()
                .user(req.getBuyer())
                .title("Request Accepted!")
                .message("Your request for \"" + listing.getBook().getTitle() + "\" is reserved for " + expiryHours + " hours.")
                .build());

        return tx;
    }

    @Transactional
    public BookRequest rejectRequest(Long requestId, User seller) {
        BookRequest req = requestRepository.findById(requestId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Request not found."));
        if (!req.getListing().getSeller().getId().equals(seller.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Only the listing owner can reject this request.");
        }
        req.setStatus(RequestStatus.REJECTED);
        return requestRepository.save(req);
    }
}
