import { useMutation } from '@tanstack/react-query'
import { safeRedirect } from '@javanix-portal/widgets'
import { CSRF_HEADER, client as defaultClient, readCsrfCookie, type ApiClient } from '../../api/client'

/** File name from a `Content-Disposition` header (`filename*` first), or null when absent or unusable. */
export function fileNameFromDisposition(header: string | null): string | null {
  if (!header) return null
  let name: string | null = null
  const star = /filename\*\s*=\s*[^']*'[^']*'([^;]+)/i.exec(header)
  if (star?.[1]) {
    try {
      name = decodeURIComponent(star[1].trim())
    } catch {
      name = null
    }
  }
  if (!name) {
    const plain = /filename\s*=\s*(?:"([^"]*)"|([^;]+))/i.exec(header)
    name = (plain?.[1] ?? plain?.[2] ?? '').trim() || null
  }
  if (!name) return null
  // keep a bare file name only: no path, no control characters
  // eslint-disable-next-line no-control-regex
  const clean = name.replace(/[\\/\u0000-\u001f]/g, '_').trim()
  return clean && clean !== '.' && clean !== '..' ? clean : null
}

export function fallbackExportName(now: Date = new Date()): string {
  return `rwx-export-${now.toISOString().slice(0, 10)}.json`
}

const REVOKE_DELAY_MS = 5000

/** Saves a blob through a temporary object URL and `<a download>`; the URL is revoked a few seconds after the click. */
function saveBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = fileName
  a.hidden = true
  document.body.appendChild(a)
  try {
    a.click()
  } finally {
    a.remove()
    // iOS Safari may read the blob late (preview/share sheet), so keep the URL alive a few seconds
    setTimeout(() => URL.revokeObjectURL(url), REVOKE_DELAY_MS)
  }
}

/** `GET /me/export` and download the JSON. The body may contain license keys: never stored, never logged. */
export function useExportData(api: ApiClient = defaultClient) {
  return useMutation({
    mutationFn: async () => {
      const { data, response } = await api.GET('/api/v1/me/export', {
        parseAs: 'blob',
      })
      if (!response.ok || !(data instanceof Blob)) throw new Error(`export ${response.status}`)
      saveBlob(data, fileNameFromDisposition(response.headers.get('Content-Disposition')) ?? fallbackExportName())
    },
  })
}

/** Account deletion endpoint of the shared identity library (same origin). */
export const ACCOUNT_DELETE_PATH = '/account/delete'

/**
 * `POST /account/delete` (session cookie, CSRF header from the `XSRF-TOKEN` cookie). 200 `{"redirect": url | null}` means the
 * IdP has erased the identity (this app's data follows by back-channel); resolves to where to go next (`safeRedirect`: an
 * http(s) or same-origin URL, else `/`). Any non-2xx or network failure rejects: nothing was deleted.
 */
export async function deleteAccount(fetchFn: typeof fetch = (...a) => fetch(...a)): Promise<string> {
  const token = readCsrfCookie()
  const res = await fetchFn(ACCOUNT_DELETE_PATH, {
    method: 'POST',
    credentials: 'same-origin',
    headers: { Accept: 'application/json', ...(token ? { [CSRF_HEADER]: token } : {}) },
  })
  if (!res.ok) throw new Error(`delete ${res.status}`)
  let redirect: unknown = null
  try {
    redirect = ((await res.json()) as { redirect?: unknown } | null)?.redirect
  } catch {
    // an unreadable body after a 2xx still means deleted: go home
  }
  return typeof redirect === 'string' && redirect ? safeRedirect(redirect) : '/'
}
