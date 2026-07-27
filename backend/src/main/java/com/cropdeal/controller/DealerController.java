package com.cropdeal.controller;

import com.cropdeal.dto.ApiResponse;
import com.cropdeal.dto.CartItemRequest;
import com.cropdeal.dto.CartItemResponse;
import com.cropdeal.dto.CartQuantityRequest;
import com.cropdeal.dto.CropResponse;
import com.cropdeal.dto.InvoiceResponse;
import com.cropdeal.dto.PaymentVerifyRequest;
import com.cropdeal.dto.PurchaseRequest;
import com.cropdeal.dto.RatingRequest;
import com.cropdeal.dto.RatingResponse;
import com.cropdeal.dto.RatingUpdateRequest;
import com.cropdeal.dto.RazorpayOrderResponse;
import com.cropdeal.dto.SubscriptionRequest;
import com.cropdeal.dto.SubscriptionResponse;
import com.cropdeal.exception.BadRequestException;
import com.cropdeal.security.JwtPrincipal;
import com.cropdeal.service.DealerService;
import com.cropdeal.service.InvoicePdfService;
import com.cropdeal.service.RazorpayService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/dealer")
@RequiredArgsConstructor
public class DealerController {

    private final DealerService dealerService;
    private final RazorpayService razorpayService;
    private final InvoicePdfService invoicePdfService;

    // ---------- Marketplace ----------

    @GetMapping("/crops")
    public ApiResponse<List<CropResponse>> getAllCrops() {
        return ApiResponse.ok("Crops fetched", dealerService.getAllCrops());
    }

    // ---------- Subscriptions ----------

    @PostMapping("/subscriptions")
    public ApiResponse<SubscriptionResponse> subscribe(@AuthenticationPrincipal JwtPrincipal principal,
                                                       @Valid @RequestBody SubscriptionRequest request) {
        return ApiResponse.ok("Subscribed successfully",
                dealerService.subscribe(principal.userId(), request.cropId()));
    }

    @GetMapping("/subscriptions")
    public ApiResponse<List<SubscriptionResponse>> getSubscriptions(@AuthenticationPrincipal JwtPrincipal principal) {
        return ApiResponse.ok("Subscriptions fetched", dealerService.getSubscriptions(principal.userId()));
    }

    // ---------- Cart ----------

    @GetMapping("/cart")
    public ApiResponse<List<CartItemResponse>> getCart(@AuthenticationPrincipal JwtPrincipal principal) {
        return ApiResponse.ok("Cart fetched", dealerService.getCart(principal.userId()));
    }

    @PostMapping("/cart")
    public ApiResponse<List<CartItemResponse>> addToCart(@AuthenticationPrincipal JwtPrincipal principal,
                                                         @Valid @RequestBody CartItemRequest request) {
        return ApiResponse.ok("Added to cart", dealerService.addToCart(principal.userId(), request));
    }

    @PatchMapping("/cart/{cropId}")
    public ApiResponse<List<CartItemResponse>> editCart(@AuthenticationPrincipal JwtPrincipal principal,
                                                        @PathVariable UUID cropId,
                                                        @Valid @RequestBody CartQuantityRequest request) {
        return ApiResponse.ok("Cart updated",
                dealerService.editCart(principal.userId(), cropId, request.quantityInKg()));
    }

    @DeleteMapping("/cart")
    public ApiResponse<Void> clearCart(@AuthenticationPrincipal JwtPrincipal principal) {
        dealerService.clearCart(principal.userId());
        return ApiResponse.ok("Cart cleared");
    }

    // ---------- Payments ----------

    @PostMapping("/payments/order")
    public ApiResponse<RazorpayOrderResponse> createRazorpayOrder(@AuthenticationPrincipal JwtPrincipal principal) {
        BigDecimal total = dealerService.getCartTotal(principal.userId());
        if (total.signum() <= 0) {
            throw new BadRequestException("Your cart is empty");
        }
        return ApiResponse.ok("Order created", razorpayService.createOrder(total));
    }

    @PostMapping("/payments/verify")
    public ApiResponse<List<InvoiceResponse>> verifyPayment(@AuthenticationPrincipal JwtPrincipal principal,
                                                            @Valid @RequestBody PaymentVerifyRequest request) {
        if (!razorpayService.verifySignature(request.orderId(), request.paymentId(), request.signature())) {
            throw new BadRequestException("Payment verification failed");
        }
        return ApiResponse.ok("Payment verified and purchase completed",
                dealerService.purchase(principal.userId(), "Razorpay"));
    }

    @PostMapping("/purchase")
    public ApiResponse<List<InvoiceResponse>> purchase(@AuthenticationPrincipal JwtPrincipal principal,
                                                       @Valid @RequestBody PurchaseRequest request) {
        return ApiResponse.ok("Purchase completed",
                dealerService.purchase(principal.userId(), request.paymentMethod()));
    }

    // ---------- Invoices ----------

    @GetMapping("/invoices")
    public ApiResponse<List<InvoiceResponse>> getInvoices(@AuthenticationPrincipal JwtPrincipal principal) {
        return ApiResponse.ok("Invoices fetched", dealerService.getInvoices(principal.userId()));
    }

    @GetMapping("/invoices/pdf")
    public ResponseEntity<byte[]> getInvoicesPdf(@AuthenticationPrincipal JwtPrincipal principal) {
        byte[] pdf = invoicePdfService.generate("Dealer's Mail", principal.email(),
                dealerService.getInvoices(principal.userId()));
        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=DealerInvoices.pdf")
                .body(pdf);
    }

    // ---------- Ratings ----------

    @PostMapping("/ratings")
    public ApiResponse<RatingResponse> addRating(@AuthenticationPrincipal JwtPrincipal principal,
                                                 @Valid @RequestBody RatingRequest request) {
        return ApiResponse.ok("Rating added", dealerService.addRating(principal.userId(), request));
    }

    @GetMapping("/ratings")
    public ApiResponse<List<RatingResponse>> getRatings(@AuthenticationPrincipal JwtPrincipal principal) {
        return ApiResponse.ok("Ratings fetched", dealerService.getRatings(principal.userId()));
    }

    @GetMapping("/ratings/{ratingId}")
    public ApiResponse<RatingResponse> getRating(@AuthenticationPrincipal JwtPrincipal principal,
                                                 @PathVariable UUID ratingId) {
        return ApiResponse.ok("Rating fetched", dealerService.getRating(principal.userId(), ratingId));
    }

    @PutMapping("/ratings/{ratingId}")
    public ApiResponse<RatingResponse> editRating(@AuthenticationPrincipal JwtPrincipal principal,
                                                  @PathVariable UUID ratingId,
                                                  @Valid @RequestBody RatingUpdateRequest request) {
        return ApiResponse.ok("Rating updated",
                dealerService.editRating(principal.userId(), ratingId, request));
    }

    @DeleteMapping("/ratings/{ratingId}")
    public ApiResponse<RatingResponse> deleteRating(@AuthenticationPrincipal JwtPrincipal principal,
                                                    @PathVariable UUID ratingId) {
        return ApiResponse.ok("Rating deleted", dealerService.deleteRating(principal.userId(), ratingId));
    }
}
