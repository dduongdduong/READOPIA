package com.readopia.backend.config;
import java.net.URI;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.TextWebSocketHandler;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import com.readopia.backend.entity.ChatMessage;
import com.readopia.backend.service.ChatService;

@Component
public class ChatWebSocketHandler extends TextWebSocketHandler {
    @Autowired
    private ChatService chatService;
    private final Map<Integer, WebSocketSession> onlineUsers = new ConcurrentHashMap<>();
    private final ObjectMapper objectMapper = new ObjectMapper().registerModule(new JavaTimeModule());
    @Override
    public void afterConnectionEstablished(WebSocketSession session) throws Exception {
        Integer userId = getUserIdFromSession(session);
        if (userId != null) {
            onlineUsers.put(userId, session);
            System.out.println("⚡ Người dùng [" + userId + "] đã kết nối WebSocket.");
        }
    }
    @Override
    protected void handleTextMessage(WebSocketSession session, TextMessage message) throws Exception {
        Integer senderId = getUserIdFromSession(session);
        if (senderId == null) return;
        Map<String, Object> payload = objectMapper.readValue(message.getPayload(), Map.class);
        Integer receiverId = (Integer) payload.get("receiverId");
        String content = (String) payload.get("messageContent");

        ChatMessage savedMsg = chatService.saveMessage(senderId, receiverId, content);
        String jsonResponse = objectMapper.writeValueAsString(savedMsg);
        session.sendMessage(new TextMessage(jsonResponse));

        WebSocketSession receiverSession = onlineUsers.get(receiverId);
        if (receiverSession != null && receiverSession.isOpen()) {
            receiverSession.sendMessage(new TextMessage(jsonResponse));
        }
    }

    @Override
    public void afterConnectionClosed(WebSocketSession session, CloseStatus status) throws Exception {
        Integer userId = getUserIdFromSession(session);
        if (userId != null) {
            onlineUsers.remove(userId);
            System.out.println("❌ Người dùng [" + userId + "] đã ngắt kết nối.");
        }
    }

    private Integer getUserIdFromSession(WebSocketSession session) {
        try {
            URI uri = session.getUri();
            if (uri != null && uri.getQuery() != null) {
                String query = uri.getQuery();
                for (String param : query.split("&")) {
                    String[] pair = param.split("=");
                    if (pair.length > 1 && "userId".equals(pair[0])) {
                        return Integer.parseInt(pair[1]);
                    }
                }
            }
        } catch (Exception e) {
            System.err.println("Lỗi bóc tách cấu trúc kết nối: " + e.getMessage());
        }
        return null;
    }
}