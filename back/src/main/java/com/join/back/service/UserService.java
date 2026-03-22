package com.join.back.service;

import com.join.back.model.dto.UserProfileUpdateRequest;
import com.join.back.model.dto.UserProfileResponse;
import com.join.back.model.dto.UserRegistrationRequest;
import com.join.back.model.dto.UserResponse;
import com.join.back.model.entity.EventType;
import com.join.back.model.entity.Gender;
import com.join.back.model.entity.University;
import com.join.back.model.entity.User;
import com.join.back.repository.UniversityRepository;
import com.join.back.repository.UserRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.util.Optional;
import java.util.UUID;
import java.util.Locale;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final UniversityRepository universityRepository;
    private final UserMapper userMapper;

    @Transactional(transactionManager = "transactionManager")
    public UserResponse register(Long telegramId, UserRegistrationRequest request, MultipartFile photo) {
        if (userRepository.findByTelegramId(telegramId).isPresent()) {
            throw new IllegalStateException("User with telegramId " + telegramId + " already exists");
        }

        User user = userMapper.toEntity(request);
        user.setTelegramId(telegramId);
        user.setCreatedAt(LocalDateTime.now());

        if (request.universityId() != null) {
            University university = universityRepository.findById(request.universityId())
                    .orElseThrow(() -> new EntityNotFoundException("University not found with id: " + request.universityId()));
            user.setUniversity(university);
        }

        if (photo != null && !photo.isEmpty()) {
            String fileName = UUID.randomUUID() + "_" + photo.getOriginalFilename();
            Path uploadDir = Paths.get("uploads/photos");
            Path filePath = uploadDir.resolve(fileName);
            try {
                Files.createDirectories(uploadDir);
                Files.write(filePath, photo.getBytes());
            } catch (IOException e) {
                throw new RuntimeException("Failed to upload photo", e);
            }
            user.setPhoto("/uploads/photos/" + fileName);
        }

        User savedUser = userRepository.save(user);
        return userMapper.toResponse(savedUser);
    }

    @Transactional(readOnly = true, transactionManager = "transactionManager")
    public Optional<User> findByTelegramId(Long telegramId) {
        return userRepository.findByTelegramId(telegramId);
    }

    @Transactional(readOnly = true, transactionManager = "transactionManager")
    public UserProfileResponse getProfile(Long telegramId) {
        User user = userRepository.findByTelegramId(telegramId)
                .orElseThrow(() -> new EntityNotFoundException("User not found with telegramId: " + telegramId));
        return userMapper.toProfileResponse(user);
    }

    @Transactional(readOnly = true, transactionManager = "transactionManager")
    public UserProfileResponse getProfileById(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new EntityNotFoundException("User not found with id: " + userId));
        return userMapper.toProfileResponse(user);
    }

    @Transactional(transactionManager = "transactionManager")
    public UserProfileResponse updateProfile(Long telegramId, UserProfileUpdateRequest request) {
        User user = userRepository.findByTelegramId(telegramId)
                .orElseThrow(() -> new EntityNotFoundException("User not found with telegramId: " + telegramId));

        if (request.firstName() != null) {
            user.setFirstName(request.firstName());
        }
        if (request.lastName() != null) {
            user.setLastName(request.lastName());
        }
        if (request.email() != null) {
            user.setEmail(request.email());
        }
        if (request.city() != null) {
            user.setCity(request.city());
        }
        if (request.gender() != null) {
            user.setGender(parseGender(request.gender()));
        }
        if (request.age() != null) {
            user.setAge(request.age());
        }
        if (request.interests() != null) {
            user.getInterests().clear();
            request.interests().stream()
                    .map(this::parseEventType)
                    .forEach(user.getInterests()::add);
        }
        if (request.telegramChannel() != null) {
            user.setTelegramChannel(request.telegramChannel());
        }
        if (request.status() != null) {
            user.setStatus(request.status());
        }
        if (request.bio() != null) {
            user.setBio(request.bio());
        }
        if (request.universityId() != null) {
            University university = universityRepository.findById(request.universityId())
                    .orElseThrow(() -> new EntityNotFoundException("University not found with id: " + request.universityId()));
            user.setUniversity(university);
        }

        User savedUser = userRepository.save(user);
        return userMapper.toProfileResponse(savedUser);
    }

    @Transactional(transactionManager = "transactionManager")
    public UserProfileResponse uploadPhoto(Long telegramId, MultipartFile file) {
        User user = userRepository.findByTelegramId(telegramId)
                .orElseThrow(() -> new EntityNotFoundException("User not found with telegramId: " + telegramId));

        String fileName = UUID.randomUUID() + "_" + file.getOriginalFilename();
        Path uploadDir = Paths.get("uploads/photos");
        Path filePath = uploadDir.resolve(fileName);

        try {
            Files.createDirectories(uploadDir);
            Files.write(filePath, file.getBytes());
        } catch (IOException e) {
            throw new RuntimeException("Failed to upload photo", e);
        }

        user.setPhoto("/uploads/photos/" + fileName);
        User savedUser = userRepository.save(user);
        return userMapper.toProfileResponse(savedUser);
    }

    private Gender parseGender(String gender) {
        try {
            return Gender.valueOf(gender.trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException exception) {
            throw new IllegalArgumentException("Invalid gender value: " + gender);
        }
    }

    private EventType parseEventType(String eventType) {
        try {
            return EventType.valueOf(eventType.trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException exception) {
            throw new IllegalArgumentException("Invalid interest value: " + eventType);
        }
    }
}
