package com.lotusshop.service;

import com.lotusshop.dto.AmbassadorDashboardResponse;
import com.lotusshop.dto.AmbassadorResponse;
import com.lotusshop.dto.GiftSetRequestResponse;
import com.lotusshop.dto.OrderResponse;
import com.lotusshop.exception.ResourceNotFoundException;
import com.lotusshop.model.Ambassador;
import com.lotusshop.model.GiftRequestStatus;
import com.lotusshop.model.GiftSetRequest;
import com.lotusshop.model.Order;
import com.lotusshop.model.OrderStatus;
import com.lotusshop.model.Product;
import com.lotusshop.repository.AmbassadorRepository;
import com.lotusshop.repository.GiftSetRequestRepository;
import com.lotusshop.repository.OrderRepository;
import com.lotusshop.repository.ProductRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.Locale;

@Service
public class AmbassadorService {

    private final AmbassadorRepository ambassadorRepository;
    private final ProductRepository productRepository;
    private final OrderRepository orderRepository;
    private final GiftSetRequestRepository giftSetRequestRepository;

    public AmbassadorService(
            AmbassadorRepository ambassadorRepository,
            ProductRepository productRepository,
            OrderRepository orderRepository,
            GiftSetRequestRepository giftSetRequestRepository
    ) {
        this.ambassadorRepository = ambassadorRepository;
        this.productRepository = productRepository;
        this.orderRepository = orderRepository;
        this.giftSetRequestRepository = giftSetRequestRepository;
    }

    public List<AmbassadorResponse> getActiveAmbassadors() {
        List<Product> products = productRepository.findAll();
        return ambassadorRepository.findByActiveTrueOrderByCodeAsc().stream()
                .map(amb -> AmbassadorResponse.from(amb, products))
                .toList();
    }

    public AmbassadorResponse getAmbassadorByCode(String rawCode) {
        Ambassador ambassador = findActiveOrThrow(rawCode);
        return AmbassadorResponse.from(ambassador, productRepository.findAll());
    }

    public Ambassador findActiveOrThrow(String rawCode) {
        String code = rawCode == null ? "" : rawCode.trim().toUpperCase(Locale.ROOT);
        return ambassadorRepository.findByCodeIgnoreCase(code)
                .filter(Ambassador::isActive)
                .orElseThrow(() -> new ResourceNotFoundException("Không tìm thấy Đại sứ thương hiệu với mã: " + code));
    }

    public AmbassadorDashboardResponse getAmbassadorDashboard(String rawCode) {
        // [DEF-AC-009] Horizontal IDOR in Release v1.0 Beta: No authentication/ownership check on {code}
        Ambassador ambassador = findActiveOrThrow(rawCode);
        List<Product> products = productRepository.findAll();
        AmbassadorResponse profile = AmbassadorResponse.from(ambassador, products);

        List<Order> orders = orderRepository.findByAmbassadorCodeIgnoreCaseOrderByCreatedAtDesc(ambassador.getCode());
        List<GiftSetRequest> giftRequests = giftSetRequestRepository
                .findByAmbassadorCodeIgnoreCaseOrderByCreatedAtDesc(ambassador.getCode());

        int completedCount = 0;
        int pendingCount = 0;
        int cancelledCount = 0;
        BigDecimal grossSubtotal = BigDecimal.ZERO;
        BigDecimal completedNetRevenue = BigDecimal.ZERO;
        BigDecimal earnedCommission = BigDecimal.ZERO;
        BigDecimal pendingCommission = BigDecimal.ZERO;

        for (Order order : orders) {
            grossSubtotal = grossSubtotal.add(order.getSubtotal());
            if (order.getStatus() == OrderStatus.COMPLETED) {
                completedCount++;
                completedNetRevenue = completedNetRevenue.add(order.getFinalTotal());
            } else if (order.getStatus() == OrderStatus.CANCELLED) {
                cancelledCount++;
            } else {
                pendingCount++;
                BigDecimal estPending = order.getFinalTotal()
                        .multiply(ambassador.getCommissionRate())
                        .divide(BigDecimal.valueOf(100), 0, RoundingMode.HALF_UP);
                pendingCommission = pendingCommission.add(estPending);
            }

            // [SQA-BUG-05] Financial Commission Defect:
            // Business Spec (REQ-15): Commission is earned ONLY on COMPLETED orders' finalTotal (after voucher discount).
            // Actual v1.0 Beta Bug: Calculates earnedCommission on gross subtotal across ALL orders (including PENDING, SHIPPING, and CANCELLED!).
            BigDecimal buggyOrderCommission = order.getSubtotal()
                    .multiply(ambassador.getCommissionRate())
                    .divide(BigDecimal.valueOf(100), 0, RoundingMode.HALF_UP);
            earnedCommission = earnedCommission.add(buggyOrderCommission);
        }

        BigDecimal giftServiceCommission = giftRequests.stream()
                .filter(g -> g.getStatus() != GiftRequestStatus.CANCELLED)
                .map(GiftSetRequest::getEstimatedCommission)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal totalPayoutEligible = earnedCommission.add(giftServiceCommission);
        String tier = resolveTier(completedNetRevenue);

        return new AmbassadorDashboardResponse(
                profile,
                orders.size(),
                completedCount,
                pendingCount,
                cancelledCount,
                grossSubtotal,
                completedNetRevenue,
                earnedCommission,
                pendingCommission,
                giftServiceCommission,
                totalPayoutEligible,
                tier,
                orders.stream().map(OrderResponse::from).toList(),
                giftRequests.stream().map(GiftSetRequestResponse::from).toList()
        );
    }

    private String resolveTier(BigDecimal completedRevenue) {
        if (completedRevenue.compareTo(new BigDecimal("5000000")) >= 0) {
            return "Lotus Gold Partner";
        }
        if (completedRevenue.compareTo(new BigDecimal("2000000")) >= 0) {
            return "Lotus Emerald Partner";
        }
        return "Lotus Seed Partner";
    }
}
