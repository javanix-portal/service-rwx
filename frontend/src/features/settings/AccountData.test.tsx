import { CSRF_COOKIE, CSRF_HEADER } from '@javanix-portal/widgets'
import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { authSignal } from '../../api/client'
import { t } from '../../i18n'
import { ME, json, mountSettings as mount } from '../../test/fixtures'
import { fileNameFromDisposition } from './useAccountData'

let clicked: { download: string; href: string }[]
let revoked: string[]

beforeEach(() => {
  authSignal.reset()
  localStorage.clear()
  clicked = []
  revoked = []
  URL.createObjectURL = vi.fn(() => 'blob:rwx-1')
  URL.revokeObjectURL = vi.fn((u: string) => void revoked.push(u))
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
    clicked.push({ download: this.download, href: this.href })
  })
})
afterEach(() => {
  vi.restoreAllMocks()
})

describe('Export', () => {
  it('downloads with the Content-Disposition name, one GET, URL revoked after 5 s', async () => {
    // capture only the 5 s revoke timer; everything else keeps running on real timers
    const realSetTimeout = globalThis.setTimeout
    const delayed: (() => void)[] = []
    vi.spyOn(globalThis, 'setTimeout').mockImplementation(((fn: () => void, ms?: number, ...a: unknown[]) => {
      if (ms === 5000) {
        delayed.push(fn)
        return 0
      }
      return realSetTimeout(fn, ms, ...a)
    }) as unknown as typeof setTimeout)
    const { calls } = mount(() =>
      json({ x: 1 }, 200, { 'Content-Disposition': 'attachment; filename="rwx-export-2026-01-02.json"' }),
    )
    fireEvent.click(screen.getByRole('button', { name: 'Export my data' }))
    await waitFor(() => expect(clicked).toHaveLength(1))
    expect(clicked[0]!.download).toBe('rwx-export-2026-01-02.json')
    expect(clicked[0]!.href).toBe('blob:rwx-1')
    expect(calls).toHaveLength(1)
    expect(calls[0]!.method).toBe('GET')
    expect(new URL(calls[0]!.url).pathname).toBe('/api/v1/me/export')
    expect(delayed).toHaveLength(1)
    expect(revoked).toEqual([])
    delayed[0]!()
    expect(revoked).toEqual(['blob:rwx-1'])
    expect(document.querySelector('a[download]')).toBeNull()
  })

  it('uses a dated fallback name without the header', async () => {
    mount(() => json({ x: 1 }))
    fireEvent.click(screen.getByRole('button', { name: 'Export my data' }))
    await waitFor(() => expect(clicked).toHaveLength(1))
    expect(clicked[0]!.download).toMatch(/^rwx-export-\d{4}-\d{2}-\d{2}\.json$/)
  })

  it('shows pending state', async () => {
    let release: () => void = () => {}
    const gate = new Promise<void>((r) => (release = r))
    mount(async () => {
      await gate
      return json({})
    })
    fireEvent.click(screen.getByRole('button', { name: 'Export my data' }))
    const busy = (await screen.findByRole('button', { name: 'Exporting...' })) as HTMLButtonElement
    expect(busy.disabled).toBe(true)
    expect(busy.querySelector('.animate-spin')).toBeTruthy()
    release()
    await waitFor(() => expect(clicked).toHaveLength(1))
  })

  it('401 is handled as signed out', async () => {
    mount(() => json({ code: 'unauthorized' }, 401))
    fireEvent.click(screen.getByRole('button', { name: 'Export my data' }))
    await waitFor(() => expect(authSignal.isSignedOut()).toBe(true))
    expect(clicked).toHaveLength(0)
  })

  it('failure shows the inline error and no download', async () => {
    mount(() => json({ code: 'boom' }, 500))
    fireEvent.click(screen.getByRole('button', { name: 'Export my data' }))
    expect((await screen.findByRole('alert')).textContent).toBe(t('en', 'settings.exportFailed'))
    expect(clicked).toHaveLength(0)
    expect(URL.createObjectURL).not.toHaveBeenCalled()
  })
})

describe('fileNameFromDisposition', () => {
  it.each([
    ['attachment; filename="a.json"', 'a.json'],
    ['attachment; filename=a.json', 'a.json'],
    ["attachment; filename*=UTF-8''r%C3%BC.json", 'rü.json'],
    ['attachment; filename="../../x.json"', '.._.._x.json'],
    ['attachment', null],
    [null, null],
  ])('%s', (h, expected) => expect(fileNameFromDisposition(h)).toBe(expected))
})

describe('Delete account', () => {
  let assign: ReturnType<typeof vi.fn>
  let deleteFetch: ReturnType<typeof vi.fn>
  beforeEach(() => {
    assign = vi.fn()
    vi.stubGlobal('location', { ...window.location, assign })
    document.cookie = `${CSRF_COOKIE}=tok-1`
    deleteFetch = vi.fn(async () => json({ redirect: 'https://idp.example/goodbye' }))
    vi.stubGlobal('fetch', deleteFetch)
  })
  afterEach(() => {
    vi.unstubAllGlobals()
    document.cookie = `${CSRF_COOKIE}=; Max-Age=0`
  })

  const open = () => fireEvent.click(screen.getByRole('button', { name: 'Delete account' }))
  const dialog = () => screen.getByRole('alertdialog')

  it('opens a labelled alertdialog with Cancel focused', () => {
    mount(() => json(ME))
    open()
    const d = dialog()
    expect(d.getAttribute('aria-labelledby')).toBeTruthy()
    expect(screen.getByRole('alertdialog', { name: 'Delete your account?' })).toBeTruthy()
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Cancel' }))
  })

  it('cancel, Escape and scrim send nothing and return focus to the row', async () => {
    const { calls } = mount(() => json(ME))
    const row = screen.getByRole('button', { name: 'Delete account' })
    row.focus()
    open()
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }))
    expect(screen.queryByRole('alertdialog')).toBeNull()
    await waitFor(() => expect(document.activeElement).toBe(row))
    open()
    fireEvent.keyDown(dialog(), { key: 'Escape' })
    expect(screen.queryByRole('alertdialog')).toBeNull()
    open()
    fireEvent.click(dialog().parentElement!.firstElementChild!)
    expect(screen.queryByRole('alertdialog')).toBeNull()
    expect(calls).toHaveLength(0)
  })

  const confirmButton = () => screen.getByRole('button', { name: /Delete permanently/ }) as HTMLButtonElement
  const sent = () => deleteFetch.mock.calls as [string, RequestInit][]

  it('confirm POSTs /account/delete with the CSRF header, then goes to the redirect and stays busy', async () => {
    localStorage.setItem('rwx.list.books', 'x')
    const { calls } = mount(() => json(ME))
    open()
    fireEvent.click(confirmButton())
    await waitFor(() => expect(assign).toHaveBeenCalledWith('https://idp.example/goodbye'))
    expect(assign).toHaveBeenCalledTimes(1)
    expect(sent()).toHaveLength(1)
    const [url, init] = sent()[0]!
    expect(url).toBe('/account/delete')
    expect(init.method).toBe('POST')
    expect(init.credentials).toBe('same-origin')
    expect((init.headers as Record<string, string>)[CSRF_HEADER]).toBe('tok-1')
    expect(confirmButton().disabled).toBe(true)
    expect(confirmButton().querySelector('.animate-spin')).toBeTruthy()
    expect(authSignal.isSignedOut()).toBe(false)
    expect(screen.queryByRole('link', { name: 'Sign in' })).toBeNull()
    expect(screen.queryByRole('alert')).toBeNull()
    // the app API is not used: no DELETE /api/v1/me, no other write
    expect(calls.filter((c) => c.method !== 'GET')).toHaveLength(0)
    expect(localStorage.getItem('rwx.list.books')).toBe('x')
  })

  it('a null redirect goes to /', async () => {
    deleteFetch.mockResolvedValue(json({ redirect: null }))
    mount(() => json(ME))
    open()
    fireEvent.click(confirmButton())
    await waitFor(() => expect(assign).toHaveBeenCalledWith('/'))
    expect(confirmButton().disabled).toBe(true)
  })

  it('a same-origin path is followed; an unsafe redirect becomes /', async () => {
    deleteFetch.mockResolvedValueOnce(json({ redirect: '/bye' }))
    mount(() => json(ME))
    open()
    fireEvent.click(confirmButton())
    await waitFor(() => expect(assign).toHaveBeenCalledWith('/bye'))
    cleanup()
    assign.mockClear()
    deleteFetch.mockResolvedValueOnce(json({ redirect: 'javascript:alert(1)' }))
    mount(() => json(ME))
    open()
    fireEvent.click(confirmButton())
    await waitFor(() => expect(assign).toHaveBeenCalledWith('/'))
  })

  it('failure keeps the dialog open with the error, re-enables it and a retry sends a new request', async () => {
    deleteFetch.mockResolvedValueOnce(json({ error: 'idp_unreachable' }, 502))
    mount(() => json(ME))
    open()
    fireEvent.click(confirmButton())
    expect((await screen.findByRole('alert')).textContent).toBe(t('en', 'settings.deleteFailed'))
    expect(assign).not.toHaveBeenCalled()
    expect(dialog()).toBeTruthy()
    expect(confirmButton().disabled).toBe(false)
    expect((screen.getByRole('button', { name: 'Cancel' }) as HTMLButtonElement).disabled).toBe(false)
    fireEvent.click(confirmButton())
    await waitFor(() => expect(assign).toHaveBeenCalledWith('https://idp.example/goodbye'))
    expect(sent()).toHaveLength(2)
    expect(screen.queryByRole('alert')).toBeNull()
  })

  it('a network error is a failure too', async () => {
    deleteFetch.mockRejectedValueOnce(new TypeError('offline'))
    mount(() => json(ME))
    open()
    fireEvent.click(confirmButton())
    expect((await screen.findByRole('alert')).textContent).toBe(t('en', 'settings.deleteFailed'))
    expect(assign).not.toHaveBeenCalled()
  })

  it('a double tap sends one request; Cancel, Escape and the scrim are ignored while in flight and after success', async () => {
    let release: (r: Response) => void = () => {}
    deleteFetch.mockReturnValue(new Promise<Response>((r) => (release = r)))
    mount(() => json(ME))
    open()
    const confirm = confirmButton()
    fireEvent.click(confirm)
    fireEvent.click(confirm)
    await waitFor(() => expect(confirm.disabled).toBe(true))
    fireEvent.click(confirm)
    const cancel = screen.getByRole('button', { name: 'Cancel' }) as HTMLButtonElement
    expect(cancel.disabled).toBe(true)
    fireEvent.click(cancel)
    fireEvent.keyDown(dialog(), { key: 'Escape' })
    fireEvent.click(dialog().parentElement!.firstElementChild!)
    expect(dialog()).toBeTruthy()
    expect(sent()).toHaveLength(1)
    release(json({ redirect: null }))
    await waitFor(() => expect(assign).toHaveBeenCalledTimes(1))
    fireEvent.click(confirm)
    expect(sent()).toHaveLength(1)
    expect(dialog()).toBeTruthy()
  })

  it('says it covers the whole portal, that export is per app and that deletion is immediate (en, ru, uk)', () => {
    mount(() => json(ME))
    open()
    const text = dialog().textContent!
    for (const s of [
      'whole Javanix portal',
      'RWX, Skill Tree and Pin-map',
      'cannot be undone',
      'only RWX data',
      'right after you confirm',
    ])
      expect(text).toContain(s)
    for (const l of ['ru', 'uk'] as const) {
      expect(t(l, 'settings.deleteBody')).not.toBe(t('en', 'settings.deleteBody'))
      expect(t(l, 'settings.deleteBody')).toContain('Skill Tree')
    }
  })
})
