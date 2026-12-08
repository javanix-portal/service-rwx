import { SettingsAction, SettingsGroup, SettingsMessage } from '@javanix-portal/widgets'
import { useState } from 'react'
import type { ApiClient } from '../../api/client'
import { t, type Locale } from '../../i18n'
import { Spinner } from '../../components/Spinner'
import { DeleteAccountDialog } from './DeleteAccountDialog'
import { useExportData } from './useAccountData'

export function AccountDataSection({ api, locale }: { api?: ApiClient; locale: Locale }) {
  const exporter = useExportData(api)
  const [confirming, setConfirming] = useState(false)
  return (
    <SettingsGroup title={t(locale, 'settings.data')}>
      <SettingsAction disabled={exporter.isPending} busy={exporter.isPending} onClick={() => exporter.mutate()}>
        <span className="inline-flex items-center gap-2">
          {exporter.isPending && <Spinner />}
          {t(locale, exporter.isPending ? 'settings.exporting' : 'settings.export')}
        </span>
      </SettingsAction>
      {exporter.isError && <SettingsMessage>{t(locale, 'settings.exportFailed')}</SettingsMessage>}
      <SettingsAction tone="danger" onClick={() => setConfirming(true)}>
        {t(locale, 'settings.delete')}
      </SettingsAction>
      {confirming && <DeleteAccountDialog api={api} locale={locale} onCancel={() => setConfirming(false)} />}
    </SettingsGroup>
  )
}
