package com.readopia.backend.service;
import com.readopia.backend.entity.ChatMessage;
import com.readopia.backend.repository.ChatMessageRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class ChatService {
    @Autowired
    private ChatMessageRepository chatMessageRepository;
    public ChatMessage saveMessage(Integer senderId, Integer receiverId, String content) {
        ChatMessage message = new ChatMessage();
        message.setSenderId(senderId);
        message.setReceiverId(receiverId);
        message.setMessageContent(content);
        return chatMessageRepository.save(message);
    }
    public List<ChatMessage> getChatHistory(Integer user1, Integer user2) {
        return chatMessageRepository.findChatHistory(user1, user2);
    }
}