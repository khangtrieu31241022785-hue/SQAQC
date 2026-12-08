package com.lotusshop.dto;

import com.lotusshop.model.GiftRequestStatus;
import jakarta.validation.constraints.NotNull;

public record UpdateGiftRequestStatusRequest(
        @NotNull(message = "Vui lòng chọn trạng thái xử lý")
        GiftRequestStatus status
) {
}
