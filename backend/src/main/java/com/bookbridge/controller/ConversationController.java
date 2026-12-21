package com.bookbridge.controller;

import com.bookbridge.dto.BookBridgeDtos.MessageBodyDto;
import com.bookbridge.entity.Conversation;
import com.bookbridge.entity.Message;
import com.bookbridge.exception.ApiException;
import com.bookbridge.repository.ConversationRepository;
import com.bookbridge.repository.MessageRepository;
import com.bookbridge.service.AuthService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;

@RestController
@RequestMapping("/api/conversations")
@RequiredArgsConstructor
public class ConversationController {

    private final ConversationRepository conversationRepository;
    private final MessageRepository messageRepository;
    private final AuthService authService;

    @GetMapping
    public ResponseEntity<List<Conversation>> myConversations(Authentication auth) {
        var user = authService.getCurrentUser(auth.getName());
        return ResponseEntity.ok(conversationRepository.findByBuyerIdOrSellerIdOrderByUpdatedAtDesc(user.getId(), user.getId()));
    }

    @GetMapping("/{id}/messages")
    public ResponseEntity<List<Message>> getMessages(@PathVariable Long id, Authentication auth) {
        var user = authService.getCurrentUser(auth.getName());
        Conversation convo = verifyParticipant(id, user.getId());
        return ResponseEntity.ok(messageRepository.findByConversationIdOrderByCreatedAtAsc(convo.getId()));
    }

    @PostMapping("/{id}/messages")
    @Transactional
    public ResponseEntity<Message> send(@PathVariable Long id,
                                        @Valid @RequestBody MessageBodyDto dto,
                                        Authentication auth) {
        var user = authService.getCurrentUser(auth.getName());
        Conversation convo = verifyParticipant(id, user.getId());
        Message msg = messageRepository.save(Message.builder()
                .conversation(convo)
                .sender(user)
                .body(dto.body().trim())
                .build());
        convo.setUpdatedAt(Instant.now());
        conversationRepository.save(convo);
        return ResponseEntity.status(HttpStatus.CREATED).body(msg);
    }

    private Conversation verifyParticipant(Long convoId, Long userId) {
        Conversation convo = conversationRepository.findById(convoId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Conversation not found."));
        boolean ok = convo.getBuyer().getId().equals(userId) || convo.getSeller().getId().equals(userId);
        if (!ok) {
            throw new ApiException(HttpStatus.FORBIDDEN, "Not a participant in this conversation.");
        }
        return convo;
    }
}
