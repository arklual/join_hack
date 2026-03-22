package com.join.back.model.dto;

import com.join.back.model.entity.Gender;

import java.util.List;

public record UserResponse(
        Long id,
        Long telegramId,
        String email,
        String city,
        String firstName,
        Gender gender,
        Integer age,
        List<String> interests,
        String photo,
        Long universityId,
        String universityName
) {
}
