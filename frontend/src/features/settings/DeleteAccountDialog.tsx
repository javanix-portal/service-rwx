import { useRef, useState } from 'react'
import { ConfirmDialog } from '../../components/ConfirmDialog'
import { t, type Locale } from '../../i18n'
import { deleteAccount } from './useAccountData'

/**
 * The only confirmation of the portal-wide account deletion. Confirming sends `POST /account/delete`; on success the page is
 * left for the returned redirect (or `/`) and the dialog stays busy until it unloads (no sign-in flash). On failure nothing
 * was deleted: the dialog is enabled again with an error and a retry is possible. Not `DELETE /api/v1/me`.
 */
export function DeleteAccountDialog({ locale, onCancel }: { locale: Locale; onCancel: () => void }) {
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)
  // the state flag lags a tick behind a tap; this ref makes a double tap send one request
  const inFlight = useRef(false)
  async function confirm() {
    if (inFlight.current) return
    inFlight.current = true
    setBusy(true)
    setFailed(false)
    try {
      const to = await deleteAccount()
      window.location.assign(to)
    } catch {
      inFlight.current = false
      setBusy(false)
      setFailed(true)
    }
  }
  return (
    <ConfirmDialog
      title={t(locale, 'settings.deleteTitle')}
      body={t(locale, 'settings.deleteBody')}
      confirmLabel={t(locale, 'settings.deleteConfirm')}
      cancelLabel={t(locale, 'settings.cancel')}
      pending={busy}
      error={failed ? t(locale, 'settings.deleteFailed') : undefined}
      onConfirm={() => void confirm()}
      onCancel={onCancel}
    />
  )
}
