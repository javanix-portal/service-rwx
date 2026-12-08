import { SettingsGroup, SettingsAction } from '@javanix-portal/widgets'
import { useState } from 'react'
import { t, type Locale } from '../../i18n'
import { InstallSheet } from '../../pwa/InstallSheet'
import { useInstall } from '../../pwa/install'

/** Shown only where installing is possible and the app is not already installed. */
export function InstallSection({ locale }: { locale: Locale }) {
  const { mode, promptInstall } = useInstall()
  const [steps, setSteps] = useState(false)
  if (mode !== 'prompt' && mode !== 'ios-steps') return null
  return (
    <SettingsGroup title={t(locale, 'install.group')}>
      <SettingsAction
        onClick={() => (mode === 'prompt' ? void promptInstall() : setSteps(true))}
        note={t(locale, 'install.row.note')}
      >
        {t(locale, mode === 'prompt' ? 'install.row.prompt' : 'install.row.ios')}
      </SettingsAction>
      {steps && <InstallSheet locale={locale} onClose={() => setSteps(false)} />}
    </SettingsGroup>
  )
}
