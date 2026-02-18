package com.mtit.app.controller;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDateTime;
import java.util.Map;

@RestController
@RequestMapping("/api/test")
@Tag(name = "Test", description = "Protected endpoints")
public class TestController {

    @GetMapping("/secure")
    @Operation(summary = "Secure endpoint")
    public ResponseEntity<Map<String, Object>> secure() {
        return ResponseEntity.ok(Map.of(
                "status", "OK",
                "message", "You are authenticated",
                "timestamp", LocalDateTime.now()));
    }
}
