package com.bookbridge.repository;

import com.bookbridge.entity.BookListing;
import com.bookbridge.enums.ListingStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface BookListingRepository extends JpaRepository<BookListing, Long> {
    List<BookListing> findByStatusNotOrderByCreatedAtDesc(ListingStatus status);
    List<BookListing> findBySellerIdOrderByCreatedAtDesc(Long sellerId);
    long countByStatus(ListingStatus status);
}
