package com.lotusshop.controller;

import com.lotusshop.dto.AmbassadorDashboardResponse;
import com.lotusshop.dto.AmbassadorResponse;
import com.lotusshop.service.AmbassadorService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/ambassadors")
public class AmbassadorController {

    private final AmbassadorService ambassadorService;

    public AmbassadorController(AmbassadorService ambassadorService) {
        this.ambassadorService = ambassadorService;
    }

    @GetMapping
    public ResponseEntity<List<AmbassadorResponse>> getAmbassadors() {
        return ResponseEntity.ok(ambassadorService.getActiveAmbassadors());
    }

    @GetMapping("/{code}")
    public ResponseEntity<AmbassadorResponse> getAmbassador(@PathVariable String code) {
        return ResponseEntity.ok(ambassadorService.getAmbassadorByCode(code));
    }

    @GetMapping("/{code}/dashboard")
    @PreAuthorize("hasAnyRole('AMBASSADOR', 'ADMIN')")
    public ResponseEntity<AmbassadorDashboardResponse> getDashboard(
            @PathVariable String code,
            Authentication authentication
    ) {
        return ResponseEntity.ok(ambassadorService.getAmbassadorDashboard(code, authentication.getName()));
    }
}
