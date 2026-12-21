package com.bookbridge.dto;

import com.bookbridge.entity.BookListing;
import com.bookbridge.entity.User;
import com.bookbridge.enums.BookCondition;
import com.bookbridge.enums.ListingStatus;
import com.bookbridge.enums.ListingType;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.Instant;

public class BookBridgeDtos {

    public record RegisterRequest(
            @NotBlank String name,
            @Email @NotBlank String email,
            @NotBlank @Size(min = 6) String password,
            @NotBlank String college,
            @NotBlank String city,
            String department,
            String semester
    ) {}

    public record LoginRequest(
            @Email @NotBlank String email,
            @NotBlank String password
    ) {}

    public record UserDto(
            Long id,
            String name,
            String email,
            String role,
            String status,
            String college,
            String city,
            String department,
            String semester
    ) {
        public static UserDto from(User u) {
            return new UserDto(
                    u.getId(), u.getName(), u.getEmail(),
                    u.getRole().name(), u.getStatus().name(),
                    u.getCollege(), u.getCity(), u.getDepartment(), u.getSemester()
            );
        }
    }

    public record AuthResponse(String token, UserDto user) {}

    public record ListingRequest(
            @NotBlank String title,
            @NotBlank String author,
            String isbn,
            String edition,
            @NotBlank String category,
            @NotBlank String course,
            String semester,
            @NotNull BookCondition condition,
            String conditionNotes,
            BigDecimal originalPrice,
            BigDecimal sellingPrice,
            @NotNull ListingType listingType,
            @NotBlank String college,
            @NotBlank String city,
            String image,
            String description
    ) {}

    public record ListingResponse(
            Long id,
            Long bookId,
            String title,
            String author,
            String isbn,
            String edition,
            String category,
            String course,
            String semester,
            String condition,
            String conditionNotes,
            BigDecimal originalPrice,
            BigDecimal sellingPrice,
            String listingType,
            String status,
            String college,
            String city,
            Long sellerId,
            String sellerName,
            String sellerDepartment,
            String image,
            String description,
            Instant createdAt
    ) {
        public static ListingResponse from(BookListing l) {
            return new ListingResponse(
                    l.getId(),
                    l.getBook().getId(),
                    l.getBook().getTitle(),
                    l.getBook().getAuthor(),
                    l.getBook().getIsbn(),
                    l.getBook().getEdition(),
                    l.getBook().getCategory(),
                    l.getBook().getCourse(),
                    l.getBook().getSemester(),
                    l.getCondition().name(),
                    l.getConditionNotes(),
                    l.getOriginalPrice(),
                    l.getSellingPrice(),
                    l.getListingType().name(),
                    l.getStatus().name(),
                    l.getCollege(),
                    l.getCity(),
                    l.getSeller().getId(),
                    l.getSeller().getName(),
                    l.getSeller().getDepartment(),
                    l.getImageUrl(),
                    l.getDescription(),
                    l.getCreatedAt()
            );
        }
    }

    public record CreateBookRequestDto(@NotNull Long listingId, String message) {}

    public record CreateExchangeDto(
            @NotNull Long listingId,
            @NotBlank String offeredTitle,
            String offeredAuthor,
            BookCondition offeredCondition,
            String notes
    ) {}

    public record MessageBodyDto(@NotBlank String body) {}

    public record AdminListingStatusDto(@NotNull ListingStatus status) {}
}
