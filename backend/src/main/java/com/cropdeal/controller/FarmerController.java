package com.cropdeal.controller;

import com.cropdeal.dto.ApiResponse;
import com.cropdeal.dto.CropRequest;
import com.cropdeal.dto.CropResponse;
import com.cropdeal.dto.CropUpdateRequest;
import com.cropdeal.dto.InvoiceResponse;
import com.cropdeal.dto.RatingResponse;
import com.cropdeal.security.JwtPrincipal;
import com.cropdeal.service.FarmerService;
import com.cropdeal.service.InvoicePdfService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/farmer")
@RequiredArgsConstructor
public class FarmerController {

    private final FarmerService farmerService;
    private final InvoicePdfService invoicePdfService;

    @PostMapping("/crops")
    public ApiResponse<CropResponse> addCrop(@AuthenticationPrincipal JwtPrincipal principal,
                                             @Valid @RequestBody CropRequest request) {
        return ApiResponse.ok("Crop added successfully", farmerService.addCrop(principal.userId(), request));
    }

    @GetMapping("/crops")
    public ApiResponse<List<CropResponse>> getMyCrops(@AuthenticationPrincipal JwtPrincipal principal) {
        return ApiResponse.ok("Crops fetched", farmerService.getMyCrops(principal.userId()));
    }

    @GetMapping("/crops/{cropId}")
    public ApiResponse<CropResponse> getCrop(@AuthenticationPrincipal JwtPrincipal principal,
                                             @PathVariable UUID cropId) {
        return ApiResponse.ok("Crop fetched", farmerService.getMyCrop(principal.userId(), cropId));
    }

    @PatchMapping("/crops/{cropId}")
    public ApiResponse<CropResponse> editCrop(@AuthenticationPrincipal JwtPrincipal principal,
                                              @PathVariable UUID cropId,
                                              @RequestBody CropUpdateRequest request) {
        return ApiResponse.ok("Crop updated successfully",
                farmerService.editCrop(principal.userId(), cropId, request));
    }

    @DeleteMapping("/crops/{cropId}")
    public ApiResponse<Void> deleteCrop(@AuthenticationPrincipal JwtPrincipal principal,
                                        @PathVariable UUID cropId) {
        farmerService.deleteCrop(principal.userId(), cropId);
        return ApiResponse.ok("Crop deleted successfully");
    }

    @GetMapping("/reviews")
    public ApiResponse<List<RatingResponse>> getMyReviews(@AuthenticationPrincipal JwtPrincipal principal) {
        return ApiResponse.ok("Reviews fetched", farmerService.getMyReviews(principal.userId()));
    }

    @GetMapping("/invoices")
    public ApiResponse<List<InvoiceResponse>> getMyInvoices(@AuthenticationPrincipal JwtPrincipal principal) {
        return ApiResponse.ok("Invoices fetched", farmerService.getMyInvoices(principal.userId()));
    }

    @GetMapping("/invoices/pdf")
    public ResponseEntity<byte[]> getMyInvoicesPdf(@AuthenticationPrincipal JwtPrincipal principal) {
        byte[] pdf = invoicePdfService.generate("Farmer Email", principal.email(),
                farmerService.getMyInvoices(principal.userId()));
        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=FarmerInvoices.pdf")
                .body(pdf);
    }
}
