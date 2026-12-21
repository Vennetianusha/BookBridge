package com.bookbridge.repository;

import com.bookbridge.entity.Book;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface BookRepository extends JpaRepository<Book, Long> {
    Optional<Book> findFirstByIsbnIgnoreCase(String isbn);
}
