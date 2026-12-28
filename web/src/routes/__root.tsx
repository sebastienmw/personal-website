import {
  HeadContent,
  Link,
  Scripts,
  createRootRouteWithContext,
} from '@tanstack/react-router'
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools'
import { TanStackDevtools } from '@tanstack/react-devtools'

import appCss from '../styles.css?url'
import type { QueryClient } from '@tanstack/react-query'

const description =
  'Software engineer. I research AI safety and take photographs.'

export const Route = createRootRouteWithContext<{
  ensure: QueryClient['query']
}>()({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1' },
      { title: 'Sebastien Williams' },
      { name: 'description', content: description },
      { name: 'theme-color', content: '#fafaf9' },
      { property: 'og:type', content: 'website' },
      { property: 'og:site_name', content: 'Sebastien Williams' },
      { property: 'og:title', content: 'Sebastien Williams' },
      { property: 'og:description', content: description },
    ],
    links: [
      { rel: 'stylesheet', href: appCss },
      { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
    ],
  }),
  shellComponent: RootDocument,
  notFoundComponent: NotFound,
})

const nav = [
  { to: '/', label: 'Home' },
  { to: '/photography', label: 'Photography' },
] as const

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body className="bg-stone-50 font-sans text-stone-900 antialiased">
        <header className="mx-auto max-w-5xl px-6 py-8">
          <nav className="flex gap-6 text-sm text-stone-500">
            {nav.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                activeOptions={{ exact: true }}
                activeProps={{ className: 'text-stone-900' }}
                className="transition-colors hover:text-stone-900"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </header>
        <main className="mx-auto max-w-5xl px-6 pb-16">{children}</main>
        <TanStackDevtools
          config={{ position: 'bottom-right' }}
          plugins={[
            {
              name: 'Tanstack Router',
              render: <TanStackRouterDevtoolsPanel />,
            },
          ]}
        />
        <Scripts />
      </body>
    </html>
  )
}

function NotFound() {
  return (
    <section className="py-16">
      <h1 className="font-serif text-3xl tracking-tight">Page not found</h1>
      <Link
        to="/"
        className="mt-4 inline-block underline decoration-stone-300 underline-offset-4 hover:decoration-stone-900"
      >
        Go home
      </Link>
    </section>
  )
}
