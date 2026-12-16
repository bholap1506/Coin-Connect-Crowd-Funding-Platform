package com.coinconnect.controller;

import com.coinconnect.dto.UserResponse;
import com.coinconnect.security.CustomUserDetails;
import com.coinconnect.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final AuthService authService;

    @GetMapping("/profile")
    public UserResponse profile(@AuthenticationPrincipal CustomUserDetails me) {
        return authService.me(me.getId());
    }
}
