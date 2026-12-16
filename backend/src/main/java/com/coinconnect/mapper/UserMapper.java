package com.coinconnect.mapper;

import com.coinconnect.dto.UserResponse;
import com.coinconnect.entity.Role;
import com.coinconnect.entity.User;

import java.util.Comparator;

public final class UserMapper {
    private UserMapper() {}

    public static UserResponse toResponse(User u) {
        return new UserResponse(u.getId(), u.getName(), u.getEmail(),
                u.getRoles().stream().map(Role::getName).sorted(Comparator.naturalOrder()).map(Enum::name).toList(),
                u.getCreatedAt());
    }
}
