import { useSyncExternalStore } from 'react'

import { markSessionEnded, safeRedirect } from '@javanix-portal/widgets'
import { useMutation, useQuery } from '@tanstack/react-query'
import { authSignal, client as defaultClient, type ApiClient } from '../../api/client'
import type { components } from '../../api/schema'

export type Me = components['schemas']['Me']

export const ME_KEY = ['me'] as const

/** True after any API call returned 401. */
export function useSignedOut(): boolean {
  return useSyncExternalStore(authSignal.subscribe, authSignal.isSignedOut)
}

/** Current user; a 401 means signed out (`signedOut`), not an error to retry. */
export function useMe(api: ApiClient = defaultClient) {
  const query = useQuery({
    queryKey: ME_KEY,
    retry: false,
    // asked again whenever the tab regains focus: the session can end elsewhere (signing out of another portal app ends
    // it everywhere), and without a request the page would show a signed-in screen until it is reloaded
    staleTime: 0,
    refetchOnWindowFocus: 'always',
    queryFn: async ({ client }): Promise<Me | null> => {
      const { data, response } = await api.GET('/api/v1/me')
      if (response.status === 401) {
        // a 401 after having been signed in says so on the sign-in screen
        if (client.getQueryData(ME_KEY)) markSessionEnded()
        return null
      }
      if (!data) throw new Error(`me ${response.status}`)
      authSignal.reset()
      return data
    },
  })
  return {
    ...query,
    me: query.data ?? undefined,
    signedOut: query.data === null,
  }
}

export function useLogout(api: ApiClient = defaultClient) {
  return useMutation({
    mutationFn: async () => {
      const { data, response } = await api.POST('/api/v1/auth/logout')
      if (!data) throw new Error(`logout ${response.status}`)
      return safeRedirect(data.redirectUrl)
    },
    // The identity provider's end-session page ends the portal session too, so leave the app: the navigation
    // drops all in-memory state, and nothing is raised or cleared first so the signed-out screen never flashes
    onSuccess: (redirectUrl) => {
      window.location.assign(redirectUrl)
    },
  })
}
