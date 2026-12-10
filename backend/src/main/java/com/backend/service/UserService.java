package com.backend.service;

import com.backend.dto.UserRegisterDTO;
import com.backend.exception.EmailAlreadyRegisteredException;
import com.backend.exception.EmailNotRegisteredException;
import com.backend.exception.InvalidCredentialsException;
import com.backend.exception.UserNotFoundException;
import com.backend.model.User;
import com.backend.repository.PaymentRepository;
import com.backend.repository.UserRepository;
import com.backend.security.JwtUtil;
import org.springframework.transaction.annotation.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class UserService {

    private final PasswordEncoder passwordEncoder;
    private final UserRepository userRepository;
    private final PaymentRepository paymentRepository;
    private final JwtUtil jwtUtil;

    private String normalizeEmail(String email) {
        if (email == null) return null;
        return email.toLowerCase().trim();
    }

    @Transactional
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    @Transactional
    public User getUserById(Long id) {
        return userRepository.findById(id)
                .orElseThrow(() -> new UserNotFoundException(id));
    }

    @Transactional
    public User getUserByEmail(String email) {
        return userRepository.findByEmail(normalizeEmail(email))
                .orElseThrow(() -> new EmailNotRegisteredException(email));
    }

    // --- Write operations ---
    // Deletes the user together with their data: enrollments are removed by the
    // cascade on User.enrollments, payments have to be removed explicitly
    // (Payment.user is a non-null FK and User has no relation to payments).
    @Transactional
    public void deleteUser(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new UserNotFoundException(id));

        paymentRepository.deleteByUser(user);
        userRepository.delete(user);
    }

    @Transactional
    public User registerUser(UserRegisterDTO dto) {
        validateName(dto.getName());
        validateEmail(dto.getEmail());
        validatePassword(dto.getPassword());
        checkEmailNotUsed(dto.getEmail());

        User user = new User();
        user.setName(dto.getName());
        user.setEmail(normalizeEmail(dto.getEmail()));
        user.setPassword(passwordEncoder.encode(dto.getPassword()));
        user.setPhone(dto.getPhone());
        user.setRole(User.Role.MEMBER);

        return userRepository.save(user);
    }

    @Transactional
    public User updateUser(Long id, UserRegisterDTO dto) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new UserNotFoundException(id));

        validateName(dto.getName());

        String newEmailNormalized = normalizeEmail(dto.getEmail());
        String oldEmailNormalized = normalizeEmail(user.getEmail());

        if (!oldEmailNormalized.equals(newEmailNormalized)) {
            validateEmail(dto.getEmail());
            checkEmailNotUsed(dto.getEmail(), id);
            user.setEmail(newEmailNormalized);
        }

        user.setName(dto.getName());

        if (dto.getPassword() != null && !dto.getPassword().isEmpty()) {
            validatePassword(dto.getPassword());
            user.setPassword(passwordEncoder.encode(dto.getPassword()));
        }

        if (dto.getPhone() != null && !dto.getPhone().isEmpty()) {
            validatePhone(dto.getPhone());
            user.setPhone(dto.getPhone());
        }

        return userRepository.save(user);
    }


    @PreAuthorize("hasRole('ADMIN')")
    @Transactional
    public User updateUserRole(Long id, User.Role newRole) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new UserNotFoundException(id));
        user.setRole(newRole);
        return userRepository.save(user);
    }

    public User login(String email, String password) {
        User user = userRepository.findByEmail(normalizeEmail(email))
                .orElseThrow(InvalidCredentialsException::new);

        if (!passwordEncoder.matches(password, user.getPassword())) {
            throw new InvalidCredentialsException();
        }

        return user;
    }

    public String loginAndGetToken(String email, String password) {
        User user = login(email, password);
        return jwtUtil.generateToken(user.getId(), user.getEmail(), user.getRole());
    }

    @Transactional
    public void updatePassword(Long userId, String oldPassword, String newPassword) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new UserNotFoundException(userId));

        if (!passwordEncoder.matches(oldPassword, user.getPassword())) {
            throw new IllegalArgumentException("Old password is incorrect");
        }

        validatePassword(newPassword);
        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);
    }

    @Transactional
    public User updateProfileImage(Long userId, String imageUrl) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new UserNotFoundException(userId));
        user.setProfileImageUrl(imageUrl);
        return userRepository.save(user);
    }

    // --- Validations ---
    private void validateName(String name) {
        if (name == null || name.trim().isEmpty()) {
            throw new IllegalArgumentException("Name cannot be empty");
        }
    }

    private void validateEmail(String email) {
        if (email == null || !email.matches("^[\\w-.]+@([\\w-]+\\.)+[\\w-]{2,4}$")) {
            throw new IllegalArgumentException("Invalid email format");
        }
    }

    private void validatePassword(String password) {
        if (password == null || password.length() < 6) {
            throw new IllegalArgumentException("Password must be at least 6 characters long");
        }
    }

    private void validatePhone(String phone) {
        String trimmedPhone = phone.trim();

        if (trimmedPhone.length() < 9) {
            throw new IllegalArgumentException("El teléfono debe tener al menos 9 caracteres.");
        }

        if (!trimmedPhone.matches("\\d+")) {
            throw new IllegalArgumentException("El teléfono solo puede contener números.");
        }
    }

    private void checkEmailNotUsed(String email) {
        userRepository.findByEmail(email.toLowerCase().trim())
                .ifPresent(u -> {
                    throw new EmailAlreadyRegisteredException(email);
                });
    }

    private void checkEmailNotUsed(String email, Long currentUserId) {
        userRepository.findByEmail(email.toLowerCase().trim())
                .ifPresent(u -> {
                    if (!u.getId().equals(currentUserId)) {
                        throw new EmailAlreadyRegisteredException(email);
                    }
                });
    }
}
