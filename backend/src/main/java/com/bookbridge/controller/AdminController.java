package com.bookbridge.controller;

import com.bookbridge.dto.BookBridgeDtos.*;
import com.bookbridge.entity.Report;
import com.bookbridge.service.AdminService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;

    @GetMapping("/dashboard")
    public ResponseEntity<Map<String, Object>> dashboard() {
        return ResponseEntity.ok(adminService.getDashboardStats());
    }

    @GetMapping("/users")
    public ResponseEntity<List<UserDto>> users() {
        return ResponseEntity.ok(adminService.getAllUsers());
    }

    @GetMapping("/listings")
    public ResponseEntity<List<ListingResponse>> listings() {
        return ResponseEntity.ok(adminService.getAllListings());
    }

    @PutMapping("/listings/{id}/status")
    public ResponseEntity<ListingResponse> updateStatus(@PathVariable Long id,
                                                        @Valid @RequestBody AdminListingStatusDto dto) {
        return ResponseEntity.ok(adminService.updateListingStatus(id, dto.status()));
    }

    @GetMapping("/reports")
    public ResponseEntity<List<Report>> reports() {
        return ResponseEntity.ok(adminService.getReports());
    }
}
