import { createRouter as createTanStackRouter } from '@tanstack/react-router'
import { routeTree } from './routeTree.gen'
import { client } from './client/client.gen'
import { QueryClient } from '@tanstack/react-query'
import { setupRouterSsrQueryIntegration } from '@tanstack/react-router-ssr-query'

client.setConfig({
  baseUrl: import.meta.env.SSR
    ? (process.env.API_URL ?? 'http://localhost:8080') // server-side, call the api directly
    : '', // client-side (browser), same origin, which will be routed by vite (dev) or traefik (prod)
})

export function getRouter() {
  // Reuse fetched data for a minute, so navigating (e.g. opening a photo) doesn't wait for the API.
  const queryClient = new QueryClient({
    defaultOptions: { queries: { staleTime: 60_000 } },
  })

  const ensure: QueryClient['query'] = (options) =>
    queryClient.query({ ...options, staleTime: 'static' })

  const router = createTanStackRouter({
    context: { ensure },
    routeTree,
    scrollRestoration: true,
    defaultPreload: 'intent',
    defaultPreloadStaleTime: 0,
  })

  setupRouterSsrQueryIntegration({ router, queryClient })
  return router
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof getRouter>
  }
}
