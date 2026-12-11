package com.lotusshop.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record AdminAmbassadorResponse(
        Long id,
        String code,
        String name,
        String segment,
        String phone,
        String email,
        String bio,
        String avatarUrl,
        BigDecimal commissionRate,
        BigDecimal partnerDiscountRate,
        boolean active,
        LocalDateTime createdAt,
        int totalReferredOrders,
        int completedOrdersCount,
        int pendingOrdersCount,
        int cancelledOrdersCount,
        BigDecimal completedNetRevenue,
        BigDecimal earnedCommission,
        BigDecimal pendingCommission,
        BigDecimal giftServiceCommission,
        BigDecimal totalPayoutEligible,
        int giftRequestsCount,
        String tier
) {
}
