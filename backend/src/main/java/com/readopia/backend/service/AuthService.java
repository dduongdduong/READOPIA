package com.readopia.backend.service;
import java.time.LocalDateTime;
import java.util.Optional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.readopia.backend.entity.User;
import com.readopia.backend.repository.UserRepository;

@Service
public class AuthService {
    @Autowired
    private UserRepository userRepository;
    public User login(String username, String password) {
        Optional<User> userOpt = userRepository.findByUsername(username);
        
        if (userOpt.isPresent()) {
            User user = userOpt.get();
            if (user.getPasswordHash().equals(password)) {
                user.setLastLogin(LocalDateTime.now());
                userRepository.save(user);
                return user; 
            }
        }
        throw new RuntimeException("Sai tên đăng nhập hoặc mật khẩu!");
    }

    public String register(User newUser) {
        if (userRepository.existsByUsername(newUser.getUsername())) {
            return "Thất bại: Tên tài khoản đã tồn tại!";
        }

        newUser.setUserLevel(1); 
        if (newUser.getFullName() == null || newUser.getFullName().isEmpty()) {
            newUser.setFullName(newUser.getUsername()); 
        }

        userRepository.save(newUser);
        return "Đăng ký tài khoản thành công cho: " + newUser.getUsername();
    }
}