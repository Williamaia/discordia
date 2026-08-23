package com.minivoice.service;

import com.minivoice.config.MiniVoiceProperties;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.DirectoryStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import java.util.Comparator;
import java.util.Locale;
import java.util.Set;
import java.util.stream.Stream;

/**
 * One avatar image per userId. Replacing an avatar deletes the previous file.
 * Hard cap = room max users (15) so the folder never grows beyond that.
 */
@Service
public class AvatarService {

    private static final Logger log = LoggerFactory.getLogger(AvatarService.class);
    private static final Set<String> ALLOWED = Set.of("image/jpeg", "image/png", "image/webp", "image/gif");

    private final MiniVoiceProperties properties;
    private Path avatarDir;

    public AvatarService(MiniVoiceProperties properties) {
        this.properties = properties;
        this.avatarDir = Path.of(properties.getUploadsDir(), "avatars").toAbsolutePath().normalize();
        try {
            Files.createDirectories(avatarDir);
        } catch (IOException e) {
            throw new IllegalStateException("Não foi possível criar pasta de avatares: " + avatarDir, e);
        }
        log.info("Avatar storage: {}", avatarDir);
    }

    public Path getAvatarDir() {
        return avatarDir;
    }

    public String save(String userId, MultipartFile file) throws IOException {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Arquivo vazio.");
        }
        String contentType = file.getContentType() == null ? "" : file.getContentType().toLowerCase(Locale.ROOT);
        if (!ALLOWED.contains(contentType)) {
            throw new IllegalArgumentException("Use JPG, PNG, WEBP ou GIF.");
        }
        if (file.getSize() > 2 * 1024 * 1024) {
            throw new IllegalArgumentException("Imagem deve ter no máximo 2MB.");
        }

        String ext = extensionFor(contentType);
        // Remove any previous avatar for this user (any extension)
        deleteUserFiles(userId);

        enforceCap();

        Path target = avatarDir.resolve(userId + ext);
        Files.copy(file.getInputStream(), target, StandardCopyOption.REPLACE_EXISTING);
        return "/avatars/" + userId + ext + "?t=" + System.currentTimeMillis();
    }

    public void deleteUserFiles(String userId) throws IOException {
        try (DirectoryStream<Path> stream = Files.newDirectoryStream(avatarDir, userId + ".*")) {
            for (Path path : stream) {
                Files.deleteIfExists(path);
            }
        }
    }

    public String findUrl(String userId) {
        try (DirectoryStream<Path> stream = Files.newDirectoryStream(avatarDir, userId + ".*")) {
            for (Path path : stream) {
                return "/avatars/" + path.getFileName().toString();
            }
        } catch (IOException ignored) {
            // none
        }
        return null;
    }

    private void enforceCap() throws IOException {
        int max = properties.getRoom().getMaxUsers();
        try (Stream<Path> files = Files.list(avatarDir)) {
            var list = files.filter(Files::isRegularFile)
                    .sorted(Comparator.comparingLong(p -> p.toFile().lastModified()))
                    .toList();
            int overflow = list.size() - max + 1; // leave room for the new file
            for (int i = 0; i < overflow; i++) {
                Files.deleteIfExists(list.get(i));
            }
        }
    }

    private static String extensionFor(String contentType) {
        return switch (contentType) {
            case "image/png" -> ".png";
            case "image/webp" -> ".webp";
            case "image/gif" -> ".gif";
            default -> ".jpg";
        };
    }
}
