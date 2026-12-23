/**
 * Module "identity": the local user-store adapter, account export and user-lock behavior. The shared
 * {@code com.javanix.portal:identity} library provides current-user access and account lifecycle behavior. Entities,
 * repositories and web endpoints live in sub-packages and remain service-owned.
 */
@ApplicationModule(displayName = "Identity", allowedDependencies = {"common", "api"})
package com.javanix.rwx.identity;

import org.springframework.modulith.ApplicationModule;
