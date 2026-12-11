package com.lotusshop.controller;

import com.lotusshop.dto.AmbassadorDashboardResponse;
import com.lotusshop.dto.AmbassadorResponse;
import com.lotusshop.service.AmbassadorService;
import org.springframework.http.ResponseEntity;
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
    public ResponseEntity<AmbassadorDashboardResponse> getDashboard(@PathVariable String code) {
        // [DEF-AC-009] Exposed publicly without verifying that caller owns {code} or has ADMIN role
        return ResponseEntity.ok(ambassadorService.getAmbassadorDashboard(code));
    }
}
