package com.javanix.rwx.identity;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import com.javanix.rwx.identity.internal.AccountService;
import com.javanix.portal.identity.ExternalProfile;
import com.javanix.rwx.identity.internal.persistence.CredentialRepository;
import com.javanix.rwx.testkit.FailingSeeder;
import com.javanix.rwx.testkit.IntegrationTest;
import java.util.UUID;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicLong;
import java.util.stream.IntStream;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.jdbc.core.simple.JdbcClient;

@IntegrationTest
class AccountServiceTests {

    private static final AtomicLong IDS = new AtomicLong(System.nanoTime());

    @Autowired AccountService accounts;
    @Autowired CredentialRepository credentials;
    @Autowired FailingSeeder failingSeeder;
    @Autowired JdbcClient jdbc;

    @Test
    void firstLoginStoresTheConfiguredDefaultSourceOfEachType() {
        var userId = login(profile(newExternalId(), "dora", "Dora", null));

        assertThat(jdbc.sql("select resource_type || '/' || source from user_default_sources where user_id = ? "
                + "order by resource_type").param(userId).query(String.class).list())
                .containsExactly("book/open_library", "movie/tmdb");
        assertThat(jdbc.sql("select count(*) from user_source_keys where user_id = ?").param(userId)
                .query(Integer.class).single()).isZero();
    }

    @Test
    void aSeederFailureRollsTheAccountBackAndIsRetriedBeforeSignUpFails() {
        // a seeder constraint violation is a DataIntegrityViolationException too, so the sign-up retry (meant for the
        // first-login race) repeats the whole transaction: 1 call + 3 retries, then the sign-up fails with nothing stored
        var ext = newExternalId();
        failingSeeder.reset();

        assertThatThrownBy(() -> accounts.loginOrCreate(profile(ext, "mallory", null, null), FailingSeeder.LOCALE))
                .isInstanceOf(DataIntegrityViolationException.class);

        assertThat(failingSeeder.calls()).isEqualTo(4);
        assertThat(credentials.findByTypeAndExternalId("oidc", ext)).isEmpty();
    }

    @Test
    void concurrentFirstLoginsOfOneIdpSubCreateOneUser() {
        var ext = newExternalId();
        var pool = Executors.newFixedThreadPool(8);
        try {
            var ids = IntStream.range(0, 8)
                    .mapToObj(i -> pool.submit(() -> login(profile(ext, "racer", "Racer", null))))
                    .toList().stream().map(f -> {
                        try {
                            return f.get();
                        } catch (Exception e) {
                            throw new AssertionError(e);
                        }
                    }).toList();

            assertThat(ids).containsOnly(ids.getFirst());
            assertThat(credentials.findByTypeAndExternalId("oidc", ext)).isPresent();
        } finally {
            pool.shutdownNow();
        }
    }

    @Test
    void firstLoginFixesTheLocaleFromTheSignUpLocaleAndLaterLoginsDoNotChangeIt() {
        var ext = newExternalId();
        var userId = accounts.loginOrCreate(profile(ext, "ivan", null, null), "ru");
        accounts.loginOrCreate(profile(ext, "ivan", null, null), "uk");

        assertThat(storedLocale(userId)).isEqualTo("ru");
    }

    private String storedLocale(UUID userId) {
        return jdbc.sql("select locale from user_settings where user_id = ?").param(userId).query(String.class).single();
    }

    private UUID login(ExternalProfile profile) {
        return accounts.loginOrCreate(profile, "en");
    }

    private static String newExternalId() {
        return Long.toString(IDS.incrementAndGet());
    }

    private static ExternalProfile profile(String ext, String login, String name, String avatar) {
        return new ExternalProfile(ext, login, name, avatar);
    }

}
