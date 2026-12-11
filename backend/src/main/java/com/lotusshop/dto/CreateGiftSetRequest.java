package com.lotusshop.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

public record CreateGiftSetRequest(
        @NotBlank(message = "Vui lòng nhập họ tên người liên hệ")
        String requesterName,

        @NotBlank(message = "Vui lòng nhập số điện thoại liên hệ")
        String requesterPhone,

        String organizationName,

        @NotBlank(message = "Vui lòng nhập dịp tặng quà / sự kiện")
        String occasion,

        // [SQA-BUG-06B] Intentionally omit @Min(5) constraint so Release v1.0 Beta accepts <= 0 or < 5 sets
        @NotNull(message = "Vui lòng nhập số lượng hộp quà")
        Integer quantity,

        // [SQA-BUG-06B] Intentionally omit @DecimalMin("150000") constraint in Release v1.0 Beta
        @NotNull(message = "Vui lòng nhập ngân sách dự kiến mỗi hộp")
        BigDecimal budgetPerSet,

        String customEngraving,

        String ambassadorCode,

        String notes
) {
}
