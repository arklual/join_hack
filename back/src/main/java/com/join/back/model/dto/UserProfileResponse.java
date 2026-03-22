package com.join.back.model.dto;

import com.join.back.model.entity.Gender;

import java.util.List;

public record UserProfileResponse(
        Long id,
        Long telegramId,
        String email,
        String city,
        String firstName,
        String lastName,
        Gender gender,
        Integer age,
        String photo,
        List<String> interests,
        String telegramChannel,
        String status,
        String bio,
        Long universityId,
        String universityName
) {
}
