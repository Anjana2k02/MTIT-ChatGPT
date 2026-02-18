package com.mtit.app.controller;

import com.mtit.app.dto.intake.ServiceIntakeRequest;
import com.mtit.app.dto.intake.ServiceIntakeResponse;
import com.mtit.app.service.ServiceIntakeService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/intake")
@Tag(name = "Service Intake", description = "Service intake endpoints")
public class ServiceIntakeController {

    private final ServiceIntakeService serviceIntakeService;

    public ServiceIntakeController(ServiceIntakeService serviceIntakeService) {
        this.serviceIntakeService = serviceIntakeService;
    }

    @PostMapping
    @Operation(summary = "Create a service intake record")
    public ResponseEntity<ServiceIntakeResponse> create(@Valid @RequestBody ServiceIntakeRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(serviceIntakeService.create(request));
    }
}
