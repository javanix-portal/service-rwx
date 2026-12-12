import { AboutGroup, labelsByLocale } from '@javanix-portal/widgets'
import { t, type Locale } from '../../i18n'

/** Where the source code lives (public repository). */
export const SOURCE_URL = 'https://github.com/davydov-vyacheslav/javanix-rwx'

/** RWX is AGPL-3.0-or-later (see LICENSE). */
export const LICENCE = 'AGPL-3.0-or-later'

/**
 * The shared About group: the product version (build time, from the git tag: the portal's `scripts/ci/version.sh`),
 * the licence and the link to the source code. No Server version row: the backend has no version endpoint (unlike
 * skills and pinmap, which have `GET /info`).
 */
export function AboutSection({ locale, appsUrl }: { locale: Locale; appsUrl?: string }) {
  const version = import.meta.env.VITE_APP_VERSION || 'dev'
  return (
    <AboutGroup
      title={t(locale, 'settings.about')}
      appName="RWX"
      version={version}
      licence={LICENCE}
      sourceUrl={SOURCE_URL}
      appsUrl={appsUrl}
      labels={labelsByLocale[locale]}
    />
  )
}
