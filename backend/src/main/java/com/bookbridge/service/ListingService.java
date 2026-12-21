package com.bookbridge.service;

import com.bookbridge.dto.BookBridgeDtos.*;
import com.bookbridge.entity.Book;
import com.bookbridge.entity.BookListing;
import com.bookbridge.entity.User;
import com.bookbridge.enums.ListingStatus;
import com.bookbridge.enums.ListingType;
import com.bookbridge.exception.ApiException;
import com.bookbridge.repository.BookListingRepository;
import com.bookbridge.repository.BookRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ListingService {

    private final BookRepository bookRepository;
    private final BookListingRepository listingRepository;

    public List<ListingResponse> getPublicListings(String q, String category, String city, ListingType type) {
        return listingRepository.findByStatusNotOrderByCreatedAtDesc(ListingStatus.REMOVED).stream()
                .filter(l -> {
                    if (q == null || q.isBlank()) return true;
                    String needle = q.trim().toLowerCase();
                    return l.getBook().getTitle().toLowerCase().contains(needle)
                            || l.getBook().getAuthor().toLowerCase().contains(needle)
                            || (l.getBook().getIsbn() != null && l.getBook().getIsbn().toLowerCase().contains(needle))
                            || l.getBook().getCategory().toLowerCase().contains(needle)
                            || l.getCity().toLowerCase().contains(needle);
                })
                .filter(l -> category == null || category.isBlank() || l.getBook().getCategory().equalsIgnoreCase(category))
                .filter(l -> city == null || city.isBlank() || l.getCity().equalsIgnoreCase(city))
                .filter(l -> type == null || l.getListingType() == type)
                .map(ListingResponse::from)
                .toList();
    }

    public ListingResponse getById(Long id) {
        BookListing listing = listingRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Listing not found."));
        return ListingResponse.from(listing);
    }

    @Transactional
    public ListingResponse createListing(ListingRequest req, User seller) {
        // Reuse catalog Book row if ISBN matches; multiple students may still list separate copies!
        Book book = (req.isbn() != null && !req.isbn().isBlank())
                ? bookRepository.findFirstByIsbnIgnoreCase(req.isbn().trim())
                        .orElseGet(() -> createCatalogBook(req))
                : createCatalogBook(req);

        BigDecimal sellingPrice = req.listingType() == ListingType.SELL
                ? (req.sellingPrice() != null ? req.sellingPrice() : BigDecimal.ZERO)
                : BigDecimal.ZERO;

        BookListing listing = BookListing.builder()
                .book(book)
                .seller(seller)
                .condition(req.condition())
                .conditionNotes(req.conditionNotes())
                .originalPrice(req.originalPrice() != null ? req.originalPrice() : BigDecimal.ZERO)
                .sellingPrice(sellingPrice)
                .listingType(req.listingType())
                .status(ListingStatus.AVAILABLE)
                .college(req.college().trim())
                .city(req.city().trim())
                .imageUrl(req.image() != null && !req.image().isBlank()
                        ? req.image()
                        : "/images/placeholders/book-placeholder.svg")
                .description(req.description())
                .build();

        return ListingResponse.from(listingRepository.save(listing));
    }

    @Transactional
    public ListingResponse updateListing(Long id, ListingRequest req, User actor) {
        BookListing listing = listingRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Listing not found."));
        if (!listing.getSeller().getId().equals(actor.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You can only edit your own listings.");
        }
        if (listing.getStatus() != ListingStatus.AVAILABLE) {
            throw new ApiException(HttpStatus.CONFLICT, "Only AVAILABLE listings can be edited.");
        }

        Book book = listing.getBook();
        book.setTitle(req.title().trim());
        book.setAuthor(req.author().trim());
        book.setIsbn(req.isbn());
        book.setEdition(req.edition());
        book.setCategory(req.category());
        book.setCourse(req.course());
        book.setSemester(req.semester());
        bookRepository.save(book);

        listing.setCondition(req.condition());
        listing.setConditionNotes(req.conditionNotes());
        listing.setOriginalPrice(req.originalPrice() != null ? req.originalPrice() : BigDecimal.ZERO);
        listing.setListingType(req.listingType());
        listing.setSellingPrice(req.listingType() == ListingType.SELL && req.sellingPrice() != null
                ? req.sellingPrice()
                : BigDecimal.ZERO);
        listing.setCollege(req.college().trim());
        listing.setCity(req.city().trim());
        if (req.image() != null && !req.image().isBlank()) {
            listing.setImageUrl(req.image());
        }
        listing.setDescription(req.description());
        return ListingResponse.from(listingRepository.save(listing));
    }

    @Transactional
    public void deleteListing(Long id, User actor) {
        BookListing listing = listingRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Listing not found."));
        if (!listing.getSeller().getId().equals(actor.getId())) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You can only delete your own listings.");
        }
        if (listing.getStatus() != ListingStatus.AVAILABLE) {
            throw new ApiException(HttpStatus.CONFLICT, "Only AVAILABLE listings can be deleted.");
        }
        listingRepository.delete(listing);
    }

    private Book createCatalogBook(ListingRequest req) {
        return bookRepository.save(Book.builder()
                .title(req.title().trim())
                .author(req.author().trim())
                .isbn(req.isbn() != null ? req.isbn().trim() : null)
                .edition(req.edition())
                .category(req.category())
                .course(req.course())
                .semester(req.semester())
                .build());
    }
}
