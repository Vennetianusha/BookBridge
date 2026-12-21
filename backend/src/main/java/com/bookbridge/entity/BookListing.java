package com.bookbridge.entity;

import com.bookbridge.enums.BookCondition;
import com.bookbridge.enums.ListingStatus;
import com.bookbridge.enums.ListingType;
import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "book_listings")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class BookListing {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "book_id", nullable = false)
    private Book book;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "seller_id", nullable = false)
    private User seller;

    @Enumerated(EnumType.STRING)
    @Column(name = "`condition`", nullable = false)
    @Builder.Default
    private BookCondition condition = BookCondition.GOOD;

    @Column(name = "condition_notes", length = 500)
    private String conditionNotes;

    @Column(name = "original_price", precision = 10, scale = 2, nullable = false)
    @Builder.Default
    private BigDecimal originalPrice = BigDecimal.ZERO;

    @Column(name = "selling_price", precision = 10, scale = 2, nullable = false)
    @Builder.Default
    private BigDecimal sellingPrice = BigDecimal.ZERO;

    @Enumerated(EnumType.STRING)
    @Column(name = "listing_type", nullable = false)
    @Builder.Default
    private ListingType listingType = ListingType.SELL;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private ListingStatus status = ListingStatus.AVAILABLE;

    @Column(nullable = false, length = 180)
    private String college;

    @Column(nullable = false, length = 100)
    private String city;

    @Column(name = "image_url", length = 500)
    private String imageUrl;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "created_at", nullable = false, updatable = false)
    @Builder.Default
    private Instant createdAt = Instant.now();

    @Column(name = "updated_at", nullable = false)
    @Builder.Default
    private Instant updatedAt = Instant.now();

    @PreUpdate
    void onUpdate() { this.updatedAt = Instant.now(); }
}
