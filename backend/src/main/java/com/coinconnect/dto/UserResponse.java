package com.coinconnect.dto;

import java.time.LocalDateTime;
import java.util.List;

public record UserResponse(Long id, String name, String email, List<String> roles, LocalDateTime createdAt) {}
