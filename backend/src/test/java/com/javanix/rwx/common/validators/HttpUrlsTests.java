package com.javanix.rwx.common.validators;

import static org.assertj.core.api.Assertions.assertThat;

import java.util.List;
import org.junit.jupiter.api.Test;

class HttpUrlsTests {

    @Test
    void acceptsOnlyHttpOrHttpsWithAHost() {
        for (var bad : List.of("mailto:a@b.c", "ftp://a.com/", "https:///x", "/relative", "a.com/x", "https://a.com/a b")) {
            assertThat(HttpUrls.parse(bad)).as(bad).isEmpty();
        }
        assertThat(HttpUrls.parse(null)).isEmpty();
        assertThat(HttpUrls.parse("")).isEmpty();
    }

}
