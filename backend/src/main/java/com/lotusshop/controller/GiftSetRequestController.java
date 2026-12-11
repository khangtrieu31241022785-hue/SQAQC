package com.lotusshop.controller;

import com.lotusshop.dto.CreateGiftSetRequest;
import com.lotusshop.dto.GiftSetRequestResponse;
import com.lotusshop.dto.UpdateGiftRequestStatusRequest;
import com.lotusshop.service.GiftSetRequestService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/gift-requests")
public class GiftSetRequestController {

    private final GiftSetRequestService giftSetRequestService;

    public GiftSetRequestController(GiftSetRequestService giftSetRequestService) {
        this.giftSetRequestService = giftSetRequestService;
    }

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<GiftSetRequestResponse>> getAllRequests() {
        return ResponseEntity.ok(giftSetRequestService.getAllRequests());
    }

    @PostMapping
    public ResponseEntity<GiftSetRequestResponse> createRequest(@Valid @RequestBody CreateGiftSetRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(giftSetRequestService.createRequest(request));
    }

    @PatchMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<GiftSetRequestResponse> updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody UpdateGiftRequestStatusRequest request
    ) {
        return ResponseEntity.ok(giftSetRequestService.updateStatus(id, request.status()));
    }
}
