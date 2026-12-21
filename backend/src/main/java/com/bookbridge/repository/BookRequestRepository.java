package com.bookbridge.repository;

import com.bookbridge.entity.BookRequest;
import com.bookbridge.enums.RequestStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface BookRequestRepository extends JpaRepository<BookRequest, Long> {
    List<BookRequest> findByBuyerIdOrderByCreatedAtDesc(Long buyerId);
    List<BookRequest> findByListingSellerIdOrderByCreatedAtDesc(Long sellerId);
    List<BookRequest> findByListingIdAndStatus(Long listingId, RequestStatus status);
    boolean existsByListingIdAndBuyerIdAndStatus(Long listingId, Long buyerId, RequestStatus status);
}
