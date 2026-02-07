package com.solarlab.congratulator.service;

import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.*;
import java.util.Set;
import java.util.UUID;

@Service
public class PhotoStorageService {

    private final Path rootDir;

    private static final Set<String> ALLOWED_CONTENT_TYPES = Set.of(
            "image/jpeg", "image/png", "image/webp", "image/gif"
    );

    public PhotoStorageService(@Value("${app.upload-dir}") String uploadDir) {
        if (uploadDir == null || uploadDir.isBlank()) {
            throw new IllegalArgumentException("app.upload-dir is empty");
        }
        this.rootDir = Paths.get(uploadDir).toAbsolutePath().normalize();
    }

    @PostConstruct
    public void init() {
        try {
            Files.createDirectories(rootDir);
        } catch (IOException e) {
            throw new IllegalStateException("Cannot create upload directory: " + rootDir, e);
        }
    }

    public String store(MultipartFile file) throws IOException {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Файл пустой");
        }

        String contentType = file.getContentType();
        if (contentType == null || !ALLOWED_CONTENT_TYPES.contains(contentType)) {
            throw new IllegalArgumentException("Разрешены только изображения (jpg/png/webp/gif)");
        }

        String original = StringUtils.cleanPath(
                file.getOriginalFilename() == null ? "photo" : file.getOriginalFilename()
        );
        String ext = getExtension(original);
        String filename = UUID.randomUUID() + (ext.isEmpty() ? "" : "." + ext);

        Path target = rootDir.resolve(filename).normalize();
        if (!target.startsWith(rootDir)) {
            throw new IllegalArgumentException("Некорректное имя файла");
        }

        try (InputStream in = file.getInputStream()) {
            Files.copy(in, target, StandardCopyOption.REPLACE_EXISTING);
        }

        return filename;
    }

    public void deleteIfExists(String filename) {
        if (filename == null || filename.isBlank()) return;
        try {
            Files.deleteIfExists(rootDir.resolve(filename).normalize());
        } catch (IOException ignored) {}
    }

    private String getExtension(String name) {
        int dot = name.lastIndexOf('.');
        if (dot < 0) return "";
        return name.substring(dot + 1).toLowerCase();
    }
}