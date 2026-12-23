package com.javanix.rwx.identity.internal.web;

import com.javanix.rwx.api.MeApi;
import com.javanix.rwx.api.model.AccountExport;
import com.javanix.rwx.api.model.Me;
import com.javanix.rwx.identity.AccountExportContributor;
import com.javanix.portal.identity.AccountEndpoints;
import com.javanix.portal.identity.CurrentUserProvider;
import jakarta.servlet.http.HttpSession;
import java.util.List;
import java.util.function.Function;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RestController;

@RestController
class MeController implements MeApi {

    private final CurrentUserProvider currentUser;
    private final AccountEndpoints endpoints;
    private final IdentityMapper mapper;
    private final List<AccountExportContributor> contributors;
    // Spring's injectable proxy for the current request's session
    private final HttpSession session;

    MeController(CurrentUserProvider currentUser, AccountEndpoints endpoints, IdentityMapper mapper,
            List<AccountExportContributor> contributors, HttpSession session) {
        this.currentUser = currentUser;
        this.endpoints = endpoints;
        this.mapper = mapper;
        this.contributors = contributors;
        this.session = session;
    }

    @Override
    public ResponseEntity<Me> getMe() {
        return ResponseEntity.ok(mapper.toMe(currentUser.current()));
    }

    @Override
    public ResponseEntity<Void> deleteMe() {
        endpoints.deleteMe(session);
        return ResponseEntity.noContent().build();
    }

    @Override
    public ResponseEntity<AccountExport> exportMe() {
        return endpoints.export("rwx", (user, exportedAt) -> {
            var id = user.id();
            var settings = contributors.stream().flatMap(c -> c.settings(id).stream()).findFirst()
                    .orElseThrow(() -> new IllegalStateException("no settings contributor"));
            return new AccountExport(exportedAt, mapper.toMe(user),
                    settings, flatten(c -> c.dataSources(id)), flatten(c -> c.books(id)), flatten(c -> c.movies(id)),
                    flatten(c -> c.subscriptions(id)), flatten(c -> c.licenses(id)));
        });
    }

    private <T> List<T> flatten(Function<AccountExportContributor, List<T>> section) {
        return contributors.stream().flatMap(c -> section.apply(c).stream()).toList();
    }
}
