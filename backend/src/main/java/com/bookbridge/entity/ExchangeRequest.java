package com.bookbridge.entity;

import com.bookbridge.enums.BookCondition;
import com.bookbridge.enums.RequestStatus;
import jakarta.persistence.*;
import lombok.*;
import java.time.Instant;

@Entity
@Table(name = "exchange_requests")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class ExchangeRequest {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "listing_id", nullable = false)
    private BookListing listing;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "proposer_id", nullable = false)
    private User proposer;

    @Column(name = "offered_title", nullable = false, length = 220)
    private String offeredTitle;

    @Column(name = "offered_author", length = 180)
    private String offeredAuthor;

    @Enumerated(EnumType.STRING)
    @Column(name = "offered_condition", nullable = false)
    @Builder.Default
    private BookCondition offeredCondition = BookCondition.GOOD;

    @Column(length = 500)
    private String notes;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private RequestStatus status = RequestStatus.PENDING;

    @Column(name = "created_at", nullable = false, updatable = false)
    @Builder.Default
    private Instant createdAt = Instant.now();
}
