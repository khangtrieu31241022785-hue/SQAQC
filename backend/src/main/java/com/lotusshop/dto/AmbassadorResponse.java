package com.lotusshop.dto;

import com.lotusshop.model.Ambassador;
import com.lotusshop.model.Product;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

public record AmbassadorResponse(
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
        List<Long> curatedProductIds,
        boolean active
) {
    public static AmbassadorResponse from(Ambassador ambassador, List<Product> allProducts) {
        List<Product> sorted = allProducts.stream()
                .sorted(Comparator.comparing(Product::getId))
                .toList();
        List<Long> resolvedIds = new ArrayList<>();
        if (ambassador.getCuratedProductIndexes() != null && !ambassador.getCuratedProductIndexes().isBlank()) {
            for (String token : ambassador.getCuratedProductIndexes().split(",")) {
                try {
                    int idx = Integer.parseInt(token.trim());
                    if (idx >= 0 && idx < sorted.size()) {
                        resolvedIds.add(sorted.get(idx).getId());
                    }
                } catch (NumberFormatException ignored) {
                }
            }
        }
        return new AmbassadorResponse(
                ambassador.getId(),
                ambassador.getCode(),
                ambassador.getName(),
                ambassador.getSegment(),
                ambassador.getPhone(),
                ambassador.getEmail(),
                ambassador.getBio(),
                ambassador.getAvatarUrl(),
                ambassador.getCommissionRate(),
                ambassador.getPartnerDiscountRate(),
                resolvedIds,
                ambassador.isActive()
        );
    }
}
