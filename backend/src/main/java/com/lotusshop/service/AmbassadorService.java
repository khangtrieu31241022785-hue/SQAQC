package com.lotusshop.service;

import com.lotusshop.dto.AmbassadorDashboardResponse;
import com.lotusshop.dto.AmbassadorResponse;
import com.lotusshop.dto.GiftSetRequestResponse;
import com.lotusshop.dto.OrderResponse;
import com.lotusshop.exception.ResourceNotFoundException;
import com.lotusshop.model.Ambassador;
import com.lotusshop.model.AppUser;
import com.lotusshop.model.GiftRequestStatus;
import com.lotusshop.model.GiftSetRequest;
import com.lotusshop.model.Order;
import com.lotusshop.model.OrderStatus;
import com.lotusshop.model.Product;
import com.lotusshop.model.UserRole;
import com.lotusshop.repository.AmbassadorRepository;
import com.lotusshop.repository.AppUserRepository;
import com.lotusshop.repository.GiftSetRequestRepository;
import com.lotusshop.repository.OrderRepository;
import com.lotusshop.repository.ProductRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.Locale;

@Service
public class AmbassadorService {

    private static final Logger log = LoggerFactory.getLogger(AmbassadorService.class);

    private final AmbassadorRepository ambassadorRepository;
    private final ProductRepository productRepository;
    private final OrderRepository orderRepository;
    private final GiftSetRequestRepository giftSetRequestRepository;
    private final AppUserRepository appUserRepository;

    public AmbassadorService(
            AmbassadorRepository ambassadorRepository,
            ProductRepository productRepository,
            OrderRepository orderRepository,
            GiftSetRequestRepository giftSetRequestRepository,
            AppUserRepository appUserRepository
    ) {
        this.ambassadorRepository = ambassadorRepository;
        this.productRepository = productRepository;
        this.orderRepository = orderRepository;
        this.giftSetRequestRepository = giftSetRequestRepository;
        this.appUserRepository = appUserRepository;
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

    public AmbassadorDashboardResponse getAmbassadorDashboard(String rawCode, String authenticatedUsername) {
        Ambassador ambassador = findActiveOrThrow(rawCode);

        // [FIX DEF-AC-009] Anti-IDOR horizontal check: An Ambassador can ONLY view their own code's financial dashboard
        AppUser caller = appUserRepository.findByUsernameIgnoreCase(authenticatedUsername)
                .orElseThrow(() -> new AccessDeniedException("Phiên đăng nhập không hợp lệ"));

        if (caller.getRole() != UserRole.ADMIN) {
            if (caller.getAmbassadorCode() == null
                    || !caller.getAmbassadorCode().equalsIgnoreCase(ambassador.getCode())) {
                log.warn("[AUDIT-IDOR-AMB] User '{}' attempted to inspect dashboard of '{}'",
                        caller.getUsername(), ambassador.getCode());
                throw new AccessDeniedException("Đại sứ chỉ được phép truy cập Dashboard doanh số của chính mình");
            }
        }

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
                // [FIX SQA-BUG-05] Commission is earned strictly on COMPLETED orders' finalTotal (after voucher discount)
                BigDecimal validCommission = order.getFinalTotal()
                        .multiply(ambassador.getCommissionRate())
                        .divide(BigDecimal.valueOf(100), 0, RoundingMode.HALF_UP);
                earnedCommission = earnedCommission.add(validCommission);
            } else if (order.getStatus() == OrderStatus.CANCELLED) {
                cancelledCount++;
            } else {
                pendingCount++;
                BigDecimal estPending = order.getFinalTotal()
                        .multiply(ambassador.getCommissionRate())
                        .divide(BigDecimal.valueOf(100), 0, RoundingMode.HALF_UP);
                pendingCommission = pendingCommission.add(estPending);
            }
        }

        BigDecimal giftServiceCommission = giftRequests.stream()
                .filter(g -> g.getStatus() == GiftRequestStatus.COMPLETED || g.getStatus() == GiftRequestStatus.QUOTED)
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
