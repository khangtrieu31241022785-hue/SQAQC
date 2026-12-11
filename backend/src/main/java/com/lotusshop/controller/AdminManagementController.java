package com.lotusshop.controller;

import com.lotusshop.dto.AdminAmbassadorResponse;
import com.lotusshop.dto.AdminUserResponse;
import com.lotusshop.dto.UpdateActiveStatusRequest;
import com.lotusshop.dto.UpdateAmbassadorCommissionRequest;
import com.lotusshop.dto.UpdateUserRoleRequest;
import com.lotusshop.model.UserRole;
import com.lotusshop.service.AdminManagementService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminManagementController {

    private final AdminManagementService adminManagementService;

    public AdminManagementController(AdminManagementService adminManagementService) {
        this.adminManagementService = adminManagementService;
    }

    @GetMapping("/ambassadors")
    public ResponseEntity<List<AdminAmbassadorResponse>> getAmbassadors() {
        return ResponseEntity.ok(adminManagementService.getAllAmbassadorsWithMetrics());
    }

    @PatchMapping("/ambassadors/{id}/status")
    public ResponseEntity<AdminAmbassadorResponse> updateAmbassadorStatus(
            @PathVariable Long id,
            @Valid @RequestBody UpdateActiveStatusRequest request,
            Authentication authentication
    ) {
        return ResponseEntity.ok(
                adminManagementService.updateAmbassadorStatus(id, request.active(), authentication.getName())
        );
    }

    @PatchMapping("/ambassadors/{id}/commission")
    public ResponseEntity<AdminAmbassadorResponse> updateAmbassadorCommission(
            @PathVariable Long id,
            @Valid @RequestBody UpdateAmbassadorCommissionRequest request,
            Authentication authentication
    ) {
        return ResponseEntity.ok(
                adminManagementService.updateAmbassadorCommission(
                        id,
                        request.commissionRate(),
                        request.partnerDiscountRate(),
                        authentication.getName()
                )
        );
    }

    @GetMapping("/users")
    public ResponseEntity<List<AdminUserResponse>> getUsers(
            @RequestParam(required = false) UserRole role,
            @RequestParam(required = false) String search
    ) {
        return ResponseEntity.ok(adminManagementService.getAllUsers(role, search));
    }

    @PatchMapping("/users/{id}/status")
    public ResponseEntity<AdminUserResponse> updateUserStatus(
            @PathVariable Long id,
            @Valid @RequestBody UpdateActiveStatusRequest request,
            Authentication authentication
    ) {
        return ResponseEntity.ok(
                adminManagementService.updateUserStatus(id, request.active(), authentication.getName())
        );
    }

    @PatchMapping("/users/{id}/role")
    public ResponseEntity<AdminUserResponse> updateUserRole(
            @PathVariable Long id,
            @Valid @RequestBody UpdateUserRoleRequest request,
            Authentication authentication
    ) {
        return ResponseEntity.ok(
                adminManagementService.updateUserRole(
                        id,
                        request.role(),
                        request.ambassadorCode(),
                        authentication.getName()
                )
        );
    }
}
