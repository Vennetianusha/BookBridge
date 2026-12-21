package com.bookbridge.service;

import com.bookbridge.dto.BookBridgeDtos.ListingResponse;
import com.bookbridge.dto.BookBridgeDtos.UserDto;
import com.bookbridge.entity.BookListing;
import com.bookbridge.entity.Report;
import com.bookbridge.enums.ListingStatus;
import com.bookbridge.enums.ReportStatus;
import com.bookbridge.enums.Role;
import com.bookbridge.enums.TransactionStatus;
import com.bookbridge.exception.ApiException;
import com.bookbridge.repository.BookListingRepository;
import com.bookbridge.repository.ReportRepository;
import com.bookbridge.repository.TransactionRepository;
import com.bookbridge.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final UserRepository userRepository;
    private final BookListingRepository listingRepository;
    private final TransactionRepository transactionRepository;
    private final ReportRepository reportRepository;

    public Map<String, Object> getDashboardStats() {
        return Map.of(
                "totalStudents", userRepository.countByRole(Role.STUDENT),
                "totalListings", listingRepository.count(),
                "availableBooks", listingRepository.countByStatus(ListingStatus.AVAILABLE),
                "reservedBooks", listingRepository.countByStatus(ListingStatus.RESERVED),
                "completedTransactions", transactionRepository.countByStatus(TransactionStatus.COMPLETED),
                "openReports", reportRepository.countByStatus(ReportStatus.OPEN)
        );
    }

    public List<UserDto> getAllUsers() {
        return userRepository.findAll().stream().map(UserDto::from).toList();
    }

    public List<ListingResponse> getAllListings() {
        return listingRepository.findAll().stream().map(ListingResponse::from).toList();
    }

    @Transactional
    public ListingResponse updateListingStatus(Long listingId, ListingStatus status) {
        BookListing listing = listingRepository.findById(listingId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Listing not found."));
        listing.setStatus(status);
        return ListingResponse.from(listingRepository.save(listing));
    }

    public List<Report> getReports() {
        return reportRepository.findAll();
    }
}
