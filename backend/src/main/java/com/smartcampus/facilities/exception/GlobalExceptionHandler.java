package com.smartcampus.facilities.exception;

import lombok.*;
import org.springframework.http.*;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.*;

/**
 * Centralised exception handler – consistent JSON error responses.
 * Implemented by: Member 1 (shared across all modules)
 */
@RestControllerAdvice
public class GlobalExceptionHandler {

    @Data @Builder @AllArgsConstructor @NoArgsConstructor
    public static class ApiError {
        private int status;
        private String error;
        private String message;
        private LocalDateTime timestamp;
        private Map<String, String> fieldErrors;
    }

    @ExceptionHandler(ResourceNotFoundException.class)
    public ResponseEntity<ApiError> handleNotFound(ResourceNotFoundException ex) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(
            ApiError.builder().status(404).error("Not Found")
                .message(ex.getMessage()).timestamp(LocalDateTime.now()).build());
    }

    @ExceptionHandler(DuplicateResourceException.class)
    public ResponseEntity<ApiError> handleConflict(DuplicateResourceException ex) {
        return ResponseEntity.status(HttpStatus.CONFLICT).body(
            ApiError.builder().status(409).error("Conflict")
                .message(ex.getMessage()).timestamp(LocalDateTime.now()).build());
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiError> handleValidation(MethodArgumentNotValidException ex) {
        Map<String, String> fieldErrors = new LinkedHashMap<>();
        for (FieldError fe : ex.getBindingResult().getFieldErrors())
            fieldErrors.put(fe.getField(), fe.getDefaultMessage());
        return ResponseEntity.badRequest().body(
            ApiError.builder().status(400).error("Validation Failed")
                .message("One or more fields are invalid.")
                .timestamp(LocalDateTime.now()).fieldErrors(fieldErrors).build());
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiError> handleGeneric(Exception ex) {
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(
            ApiError.builder().status(500).error("Internal Server Error")
                .message("An unexpected error occurred.")
                .timestamp(LocalDateTime.now()).build());
    }
}
