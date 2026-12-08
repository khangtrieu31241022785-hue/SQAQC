package com.lotusshop.dto;

import com.lotusshop.model.GiftRequestStatus;
import com.lotusshop.model.GiftSetRequest;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record GiftSetRequestResponse(
        Long id,
        String requestCode,
        String requesterName,
        String requesterPhone,
        String organizationName,
        String occasion,
        Integer quantity,
        BigDecimal budgetPerSet,
        BigDecimal estimatedTotal,
        String customEngraving,
        String ambassadorCode,
        BigDecimal estimatedCommission,
        GiftRequestStatus status,
        String statusLabel,
        String notes,
        LocalDateTime createdAt
) {
    public static GiftSetRequestResponse from(GiftSetRequest entity) {
        return new GiftSetRequestResponse(
                entity.getId(),
                entity.getRequestCode(),
                entity.getRequesterName(),
                entity.getRequesterPhone(),
                entity.getOrganizationName(),
                entity.getOccasion(),
                entity.getQuantity(),
                entity.getBudgetPerSet(),
                entity.getEstimatedTotal(),
                entity.getCustomEngraving(),
                entity.getAmbassadorCode(),
                entity.getEstimatedCommission(),
                entity.getStatus(),
                entity.getStatus().getLabel(),
                entity.getNotes(),
                entity.getCreatedAt()
        );
    }
}
