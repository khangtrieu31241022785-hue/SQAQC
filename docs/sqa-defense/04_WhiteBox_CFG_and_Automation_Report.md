# PHÂN TÍCH HỘP TRẮNG (WHITE-BOX CFG, MCCABE) & BÁO CÁO KIỂM THỬ TỰ ĐỘNG

- **Dự án:** **LotusShop B2A2C** (Nhóm 09 – SQA & QC – UEH)
- **Phụ trách phân tích tĩnh & CFG:** Triệu Nguyễn Huỳnh Khang (`31241022785`)
- **Phụ trách Automation & CI/CD:** Nguyễn Phúc Vương (`31241025017`) & Nguyễn Văn Minh Triều (`31241027455`)

---

## 1. Phân tích Đồ thị Luồng Điều khiển (CFG) #1 — `OrderService.lookupByPhone`

### 1.1. Mã nguồn trên bản `v1.0 Beta` (Chứa `SQA-BUG-04`)
```java
public List<OrderResponse> lookupByPhone(String phone) {
    // D1: phone == null | D2: phone.trim().isEmpty() | D3: matches(".*[^0-9a-zA-Z].*")
    if (phone == null || phone.trim().isEmpty() || phone.trim().matches(".*[^0-9a-zA-Z].*")) {
        return orderRepository.findAllByOrderByCreatedAtDesc().stream() // N5: FAIL-OPEN!
                .map(OrderResponse::from)
                .toList();
    }
    return orderRepository.findByCustomerPhoneOrderByCreatedAtDesc(phone.trim()).stream() // N6
            .map(OrderResponse::from)
            .toList();
}
```

### 1.2. Đồ thị CFG & Độ phức tạp Chu trình McCabe
```mermaid
flowchart TD
    N1(["N1: Bắt đầu lookupByPhone(phone)"]) --> N2{"N2 (D1): phone == null?"}
    N2 -- "True (E2)" --> N5["N5: findAllByOrderByCreatedAtDesc() — LỘ TOÀN BỘ ĐƠN"]
    N2 -- "False (E3)" --> N3{"N3 (D2): phone.trim().isEmpty()?"}
    N3 -- "True (E4)" --> N5
    N3 -- "False (E5)" --> N4{"N4 (D3): chứa ký tự đặc biệt?"}
    N4 -- "True (E6)" --> N5
    N4 -- "False (E7)" --> N6["N6: findByCustomerPhone(phone.trim())"]
    N5 -- "E8" --> N7(["N7: Kết thúc"])
    N6 -- "E9" --> N7
```

- Số nút $n = 7$, số cung $e = 9$, số nút quyết định $P = 3$:
  $$V(G) = e - n + 2 = 9 - 7 + 2 = 4 \quad (\text{kiểm tra chéo: } P + 1 = 3 + 1 = 4)$$
- **Tập 4 đường độc lập cơ sở (Basis Paths)**:
  1. `P1`: `N1 → N2 → N5 → N7` (`phone = null`) → **Rò rỉ toàn bộ 4 đơn hàng**.
  2. `P2`: `N1 → N2 → N3 → N5 → N7` (`phone = "   "`) → **Rò rỉ toàn bộ 4 đơn hàng**.
  3. `P3`: `N1 → N2 → N3 → N4 → N5 → N7` (`phone = "@@@"`) → **Rò rỉ toàn bộ 4 đơn hàng**.
  4. `P4`: `N1 → N2 → N3 → N4 → N6 → N7` (`phone = "0901234567"`) → Trả đúng 1 đơn của khách.
- **Nhận xét chuyên môn SQA**: Dù $V(G) = 4$ rất thấp (dễ kiểm thử), tới **3/4 đường độc lập (75%)** dẫn vào nhánh `Fail-Open` (`N5`). Sau khi tối ưu trên `v2.0-production` (tách `normalizePhone` ném `BusinessException 400`), hàm `lookupByPhone` giảm xuống **$V(G) = 1$** và **0/2 đường gây lộ dữ liệu**.

---

## 2. Phân tích Đồ thị Luồng Điều khiển (CFG) #2 — `AmbassadorService.getAmbassadorDashboard`

### 2.1. Phân tích lỗi logic tài chính B2A2C (`SQA-BUG-05`)
Trong vòng lặp duyệt danh sách đơn giới thiệu `for (Order order : orders)`:
- Có 1 quyết định vòng lặp `D1 (hasNext)` và 2 quyết định phân loại trạng thái `D2 (status == COMPLETED)` và `D3 (status == CANCELLED)`, cộng với 1 quyết định lọc dự án Set Quà `D4 (gift.status != CANCELLED)` và 2 quyết định phân hạng Đại sứ `D5`, `D6` trong `resolveTier`:
  $$V(G)_{\text{dashboard}} = P + 1 = 4 + 1 = 5 \quad (\text{kèm } V(G)_{\text{resolveTier}} = 3)$$
- **Nguyên nhân gốc (Root Cause) trên đồ thị CFG bản `v1.0 Beta`**:
  - Khối lệnh cộng dồn `earnedCommission = earnedCommission.add(buggyOrderCommission)` bị đặt **bên ngoài** nhánh `if (order.getStatus() == OrderStatus.COMPLETED)` (nằm ở điểm hội tụ sau `if-else`), lại nhân với `order.getSubtotal()` thay vì `order.getFinalTotal()`.
  - Hệ quả: Mọi đường đi qua nhánh `CANCELLED` (`ORD-1004`) và nhánh `PENDING` (`ORD-1003`) đều đi xuyên qua câu lệnh cộng `earnedCommission`, làm hoa hồng của `AMB-UEHGREEN` bị đội từ **`325.200 ₫`** lên **`578.400 ₫`** (+77.86% sai lệch tài chính!).
- **Khắc phục trên `v2.0-production`**: Di chuyển phép cộng `earnedCommission` vào **bên trong** nhánh `D2 == True` (`COMPLETED`) và sử dụng `order.getFinalTotal()`.

---

## 3. Báo cáo Thực thi Kiểm thử Tự động & CI/CD

### 3.1. Kết quả JUnit 5 + Spring MockMvc
- **Môi trường:** Java `21.0.4` LTS, Spring Boot `3.4.2`, H2 In-Memory (`ActiveProfiles("test")`), Vite `6.4.6`, TypeScript `5.x`.
- **Trên bản `v1.0 Beta` (`LotusShopIntegrationTest`)**:
  - Thực thi **8/8 test methods PASS** (tổng thời gian `~10.3s`), tái hiện tự động bằng mã nguồn cả 6 lỗi nghiệp vụ (`SQA-BUG-01..06`) và kiểm chứng biên tồn kho (`stock = 0`, `stock = 1`, `stock = 3`).
- **Trên bản `v2.0 Production` (`LotusShopIntegrationTest` + `AccessControlSecurityTest`)**:
  - Toàn bộ Test Suite Nghiệp vụ Hồi quy + **12 Test Cases Bảo mật JWT/RBAC/Anti-IDOR** đạt **100% PASS (0 Failures, 0 Errors)**.

### 3.2. Kết quả Cổng Kiểm soát GitHub Actions (`.github/workflows/ci-sqa.yml`)
Pipeline tự động kích hoạt trên mọi `push` và `pull_request` với 4 Job độc lập:
1. **`backend-ci`**: Biên dịch 52+ tệp nguồn Java 21, chạy JUnit Surefire, xuất báo cáo XML và đóng gói JAR.
2. **`frontend-ci`**: Chạy `tsc --noEmit` (0 lỗi kiểu tĩnh) và `vite build` đóng gói production bundle.
3. **`security-static-audit`**: Quét tĩnh mã nguồn phát hiện tự động việc thiếu/có `spring-boot-starter-security`, `@PreAuthorize`, `SecurityFilterChain`, `LoggerFactory` và mật khẩu cứng trong `application.properties`, ghi bảng tổng hợp trực tiếp vào `GITHUB_STEP_SUMMARY`.
4. **`api-smoke-and-newman`**: Khởi chạy JAR thực tế ở cổng `8080`, kiểm tra Smoke API `/api/products`, `/api/vouchers`, `/api/ambassadors` và thực thi bộ Postman Collection `LotusShop-AccessControl.postman_collection.json` bằng **Newman CLI**.
