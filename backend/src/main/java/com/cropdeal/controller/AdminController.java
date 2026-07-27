package com.cropdeal.controller;

import com.cropdeal.dto.ApiResponse;
import com.cropdeal.dto.UserSummaryResponse;
import com.cropdeal.security.JwtPrincipal;
import com.cropdeal.service.AdminService;
import com.cropdeal.service.InvoicePdfService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;
    private final InvoicePdfService invoicePdfService;

    @GetMapping("/users")
    public ApiResponse<List<UserSummaryResponse>> getAllUsers() {
        return ApiResponse.ok("Users fetched", adminService.getAllUsers());
    }

    @PatchMapping("/users/{userId}/enable")
    public ApiResponse<Void> enableUser(@PathVariable UUID userId) {
        adminService.setUserActive(userId, true);
        return ApiResponse.ok("User enabled");
    }

    @PatchMapping("/users/{userId}/disable")
    public ApiResponse<Void> disableUser(@PathVariable UUID userId) {
        adminService.setUserActive(userId, false);
        return ApiResponse.ok("User disabled");
    }

    @DeleteMapping("/users/{userId}")
    public ApiResponse<Void> deleteUser(@AuthenticationPrincipal JwtPrincipal principal,
                                        @PathVariable UUID userId) {
        adminService.deleteUser(userId, principal.userId());
        return ApiResponse.ok("User deleted");
    }

    @GetMapping("/users/{userId}/invoices/pdf")
    public ResponseEntity<byte[]> getUserInvoicesPdf(@PathVariable UUID userId) {
        byte[] pdf = invoicePdfService.generate("User's Mail", adminService.getUserEmail(userId),
                adminService.getInvoicesForUser(userId));
        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=UserInvoices.pdf")
                .body(pdf);
    }
}
