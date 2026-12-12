import { SettingsLayout } from '@javanix-portal/widgets'
import type { ApiClient } from '../../api/client'
import { t, type Locale } from '../../i18n'
import type { Me } from '../identity/useMe'
import { AccountDataSection } from './AccountDataSection'
import { InstallSection } from './InstallSection'
import { useWide } from '../../components/useWide'
import { AboutSection } from './AboutSection'
import { SignOutSection } from './SignOutSection'
import { SourcesSection } from './SourcesSection'
import { RegionSection } from './RegionSection'
import { useAppsUrl } from '../shell/usePortal'

/**
 * Settings screen: one screen of grouped sections in the order shared with skills and pinmap (Language and timezone, Sources, App when installable, About with the version, licence and the source link, Account data; who is signed in and sign out are in the header on wide screens; phones have no header, so they get a Sign out row at the end). The host (App) provides the scroll container and safe areas.
 */
export function SettingsScreen({
  me,
  api,
  locale,
  deviceZone,
}: {
  me: Me
  api?: ApiClient
  locale: Locale
  deviceZone?: string
}) {
  const wide = useWide()
  const appsUrl = useAppsUrl(true, api)
  return (
    <SettingsLayout title={t(locale, 'settings.title')}>
      <RegionSection userId={me.id} api={api} locale={locale} deviceZone={deviceZone} />
      <SourcesSection api={api} locale={locale} />
      <InstallSection locale={locale} />
      <AboutSection locale={locale} appsUrl={appsUrl} />
      <AccountDataSection api={api} locale={locale} />
      {!wide && <SignOutSection api={api} locale={locale} />}
    </SettingsLayout>
  )
}
