package com.bookbridge.entity;

import com.bookbridge.enums.ListingType;
import com.bookbridge.enums.TransactionStatus;
import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.Instant;

@Entity
@Table(name = "transactions")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Transaction {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "listing_id", nullable = false)
    private BookListing listing;

    @Column(name = "request_id")
    private Long requestId;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "buyer_id", nullable = false)
    private User buyer;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "seller_id", nullable = false)
    private User seller;

    @Enumerated(EnumType.STRING)
    @Column(name = "listing_type", nullable = false)
    private ListingType listingType;

    @Column(precision = 10, scale = 2, nullable = false)
    @Builder.Default
    private BigDecimal amount = BigDecimal.ZERO;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private TransactionStatus status = TransactionStatus.RESERVED;

    @Column(name = "reserved_at", nullable = false)
    private Instant reservedAt;

    @Column(name = "expires_at", nullable = false)
    private Instant expiresAt;

    @Column(name = "buyer_confirmed", nullable = false)
    @Builder.Default
    private boolean buyerConfirmed = false;

    @Column(name = "seller_confirmed", nullable = false)
    @Builder.Default
    private boolean sellerConfirmed = false;

    @Column(name = "extension_requested_by_buyer", nullable = false)
    @Builder.Default
    private boolean extensionRequestedByBuyer = false;

    @Column(name = "extension_requested_by_seller", nullable = false)
    @Builder.Default
    private boolean extensionRequestedBySeller = false;

    @Column(name = "extension_used", nullable = false)
    @Builder.Default
    private boolean extensionUsed = false;

    @Column(name = "completed_at")
    private Instant completedAt;
}
