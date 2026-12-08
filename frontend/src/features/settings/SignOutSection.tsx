import { SignOutRow, labelsByLocale } from '@javanix-portal/widgets'
import type { ApiClient } from '../../api/client'
import { t, type Locale } from '../../i18n'
import { useLogout } from '../identity/useMe'

/**
 * Sign out for phones only: from `md` up the header of the portal shell has the profile menu (who is signed in, sign
 * out), but the phone layout has no header, so without this row a phone could not sign out.
 */
export function SignOutSection({ api, locale }: { api?: ApiClient; locale: Locale }) {
  const logout = useLogout(api)
  return (
    <SignOutRow
      onSignOut={() => logout.mutate()}
      busy={logout.isPending}
      error={logout.isError ? t(locale, 'settings.signOutFailed') : undefined}
      labels={{ ...labelsByLocale[locale], signOut: t(locale, 'settings.signOut') }}
    />
  )
}
