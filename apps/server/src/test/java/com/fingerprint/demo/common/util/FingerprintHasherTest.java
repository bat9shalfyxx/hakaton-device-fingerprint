package com.fingerprint.demo.common.util;

import static org.assertj.core.api.Assertions.assertThat;

import org.junit.jupiter.api.Test;

class FingerprintHasherTest {

    /** SHA-256 от "Win32\n1920\n1080\n2.5\n8\n16". */
    private static final String DESKTOP_HASH = "0cca5c1666e296c92186105affa08674c2570e40b84472e0b0e9430dd87d760e";

    /** SHA-256 от "null\nnull\nnull\nnull\nnull\nnull". */
    private static final String ALL_NULL_HASH = "a70255528d172c58923888c156592d9c317baa5d754273325413c5492a9e5dce";

    @Test
    void hashesSixFieldsInContractOrder() {
        String hash = FingerprintHasher.calculateHash("Win32", 1920, 1080, 2.5, 8, 16);

        assertThat(hash).isEqualTo(DESKTOP_HASH);
    }

    @Test
    void serializesNullsAsLiteralNull() {
        String hash = FingerprintHasher.calculateHash(null, null, null, null, null, null);

        assertThat(hash).isEqualTo(ALL_NULL_HASH);
    }

    @Test
    void isDeterministicForSameInput() {
        String first = FingerprintHasher.calculateHash("MacIntel", 1512, 982, 2.0, 10, 16);
        String second = FingerprintHasher.calculateHash("MacIntel", 1512, 982, 2.0, 10, 16);

        assertThat(first).isEqualTo(second);
        assertThat(first).hasSize(64).matches("[0-9a-f]{64}");
    }

    @Test
    void distinguishesIntegerAndDoubleRepresentation() {
        String asDouble = FingerprintHasher.calculateHash("Win32", 1920, 1080, 2.0, 8, 16);
        String asInteger = FingerprintHasher.calculateHash("Win32", 1920, 1080, 2, 8, 16);

        assertThat(asDouble).isNotEqualTo(asInteger);
    }

    @Test
    void ignoresNonHashFieldsBySignature() {
        // Метод принимает только 6 полей контракта: user_agent, language, timezone
        // и touch_support физически не могут попасть в хеш.
        String hash = FingerprintHasher.calculateHash("Win32", 1920, 1080, 2.5, 8, 16);

        assertThat(hash).isEqualTo(DESKTOP_HASH);
    }
}
