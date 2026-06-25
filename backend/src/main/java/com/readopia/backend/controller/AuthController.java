package com.readopia.backend.controller;
import java.util.HashMap;
import java.util.Map;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.readopia.backend.dto.LoginRequest;
import com.readopia.backend.entity.User;
import com.readopia.backend.service.AuthService;

@CrossOrigin(origins = "*") 
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private AuthService authService;
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequest loginRequest) {
        try {
            User user = authService.login(loginRequest.getUsername(), loginRequest.getPassword());
            Map<String, Object> response = new HashMap<>();
            response.put("status", "success");
            response.put("message", "Đăng nhập thành công");
            response.put("username", user.getUsername());
            response.put("userId", user.getUserId());
            response.put("fullName", user.getFullName() != null ? user.getFullName() : user.getUsername());
            response.put("role", user.getRole() != null ? user.getRole() : "USER");
            response.put("gems", user.getGems() != null ? user.getGems() : 0);
            response.put("userLevel", user.getUserLevel() != null ? user.getUserLevel() : 1);
            
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            Map<String, String> errorResponse = new HashMap<>();
            errorResponse.put("message", e.getMessage()); 
            return ResponseEntity.badRequest().body(errorResponse);
        }
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody User registerRequest) {
        try {
            String result = authService.register(registerRequest);
            
            Map<String, String> response = new HashMap<>();
            response.put("status", "success");
            response.put("message", result); 
            
            return ResponseEntity.ok(response);
        } catch (RuntimeException e) {
            Map<String, String> errorResponse = new HashMap<>();
            errorResponse.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(errorResponse);
        }
    }
}