package com.join.back.web.controller;

import com.join.back.model.dto.UserProfileResponse;
import com.join.back.model.dto.UserProfileUpdateRequest;
import com.join.back.model.dto.UserRegistrationRequest;
import com.join.back.model.dto.UserResponse;
import com.join.back.security.TelegramAuthenticationToken;
import com.join.back.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    @PostMapping(value = "/register", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<UserResponse> register(
            @RequestParam(value = "email", required = false) String email,
            @RequestParam("city") String city,
            @RequestParam("name") String firstName,
            @RequestParam("gender") String gender,
            @RequestParam("age") Integer age,
            @RequestParam(value = "interests", required = false) List<String> interests,
            @RequestParam(value = "universityId", required = false) Long universityId,
            @RequestParam(value = "photo", required = false) MultipartFile photo) {
        Long telegramId = getTelegramId();
        UserRegistrationRequest request = new UserRegistrationRequest(
                email, city, firstName, gender, age,
                interests != null ? interests : List.of(),
                universityId
        );
        UserResponse response = userService.register(telegramId, request, photo);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/me")
    public ResponseEntity<UserResponse> getCurrentUser() {
        Long telegramId = getTelegramId();
        return userService.findByTelegramId(telegramId)
                .map(user -> {
                    UserResponse response = new UserResponse(
                            user.getId(),
                            user.getTelegramId(),
                            user.getEmail(),
                            user.getCity(),
                            user.getFirstName(),
                            user.getGender(),
                            user.getAge(),
                            user.getInterests().stream()
                                    .map(Enum::name)
                                    .toList(),
                            user.getPhoto(),
                            user.getUniversity() != null ? user.getUniversity().getId() : null,
                            user.getUniversity() != null ? user.getUniversity().getName() : null
                    );
                    return ResponseEntity.ok(response);
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/{id}/profile")
    public ResponseEntity<UserProfileResponse> getProfileById(@PathVariable("id") Long userId) {
        UserProfileResponse response = userService.getProfileById(userId);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/me/profile")
    public ResponseEntity<UserProfileResponse> getProfile() {
        Long telegramId = getTelegramId();
        UserProfileResponse response = userService.getProfile(telegramId);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/me/profile")
    public ResponseEntity<UserProfileResponse> updateProfile(@Valid @RequestBody UserProfileUpdateRequest request) {
        Long telegramId = getTelegramId();
        UserProfileResponse response = userService.updateProfile(telegramId, request);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/me/photo")
    public ResponseEntity<UserProfileResponse> uploadPhoto(@RequestParam("photo") MultipartFile file) {
        Long telegramId = getTelegramId();
        UserProfileResponse response = userService.uploadPhoto(telegramId, file);
        return ResponseEntity.ok(response);
    }

    private Long getTelegramId() {
        TelegramAuthenticationToken authentication =
                (TelegramAuthenticationToken) SecurityContextHolder.getContext().getAuthentication();
        return authentication.getTelegramId();
    }
}
