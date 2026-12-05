package com.fingerprint.demo.common.util;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.HexFormat;

/**
 * Вычисление SHA-256 слепка устройства.
 *
 * <p>Согласно API_CONTRACT.md в хеш входят ровно 6 полей в фиксированном порядке:
 * {@code platform}, {@code screenWidth}, {@code screenHeight}, {@code devicePixelRatio},
 * {@code hardwareConcurrency}, {@code deviceMemory}. Поля разделяются символом {@code \n},
 * {@code null} сериализуется строкой {@code "null"}. Результат — SHA-256 в hex.
 *
 * <p>Поля {@code user_agent}, {@code language}, {@code timezone}, {@code touch_support}
 * в хеш НЕ входят.
 */
public final class FingerprintHasher {

    private static final String NULL_VALUE = "null";
    private static final String FIELD_SEPARATOR = "\n";
    private static final String ALGORITHM = "SHA-256";

    private FingerprintHasher() {
    }

    /**
     * Вычисляет SHA-256 (hex) из 6 полей слепка.
     *
     * @param platform            платформа (например, "Win32"); может быть {@code null}
     * @param screenWidth         ширина экрана в пикселях; может быть {@code null}
     * @param screenHeight        высота экрана в пикселях; может быть {@code null}
     * @param devicePixelRatio    плотность пикселей (например, 2.5); может быть {@code null}
     * @param hardwareConcurrency число логических ядер CPU; может быть {@code null}
     * @param deviceMemory        объём памяти в ГБ; может быть {@code null}
     * @return 64-символьная hex-строка SHA-256
     */
    public static String calculateHash(String platform,
                                       Number screenWidth,
                                       Number screenHeight,
                                       Number devicePixelRatio,
                                       Number hardwareConcurrency,
                                       Number deviceMemory) {
        String payload = String.join(FIELD_SEPARATOR,
                serialize(platform),
                serialize(screenWidth),
                serialize(screenHeight),
                serialize(devicePixelRatio),
                serialize(hardwareConcurrency),
                serialize(deviceMemory));

        return sha256Hex(payload);
    }

    private static String serialize(Object value) {
        return value == null ? NULL_VALUE : String.valueOf(value);
    }

    private static String sha256Hex(String payload) {
        try {
            MessageDigest digest = MessageDigest.getInstance(ALGORITHM);
            byte[] hash = digest.digest(payload.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hash);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("Алгоритм " + ALGORITHM + " недоступен", e);
        }
    }
}
