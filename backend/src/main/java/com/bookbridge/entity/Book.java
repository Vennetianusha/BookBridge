package com.bookbridge.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.Instant;

@Entity
@Table(name = "books")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Book {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 220)
    private String title;

    @Column(nullable = false, length = 180)
    private String author;

    @Column(length = 32)
    private String isbn;

    @Column(length = 60)
    private String edition;

    @Column(nullable = false, length = 100)
    private String category;

    @Column(length = 80)
    private String course;

    @Column(length = 40)
    private String semester;

    @Column(name = "created_at", nullable = false, updatable = false)
    @Builder.Default
    private Instant createdAt = Instant.now();
}
