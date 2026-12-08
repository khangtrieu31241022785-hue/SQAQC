package com.lotusshop.model;

public enum GiftRequestStatus {
    NEW("Mới tiếp nhận"),
    QUOTED("Đã báo giá & Demo"),
    COMPLETED("Hoàn thành bàn giao"),
    CANCELLED("Đã hủy");

    private final String label;

    GiftRequestStatus(String label) {
        this.label = label;
    }

    public String getLabel() {
        return label;
    }
}
