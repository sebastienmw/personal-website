import {
  HeadContent,
  Link,
  Outlet,
  Scripts,
  createRootRouteWithContext,
} from '@tanstack/react-router'
import { TanStackRouterDevtoolsPanel } from '@tanstack/react-router-devtools'
import { TanStackDevtools } from '@tanstack/react-devtools'
import { useSuspenseQuery } from '@tanstack/react-query'
import { getProfileOptions } from '#/client/@tanstack/react-query.gen'

import appCss from '../styles.css?url'
import type { QueryClient } from '@tanstack/react-query'

const description =
  'Software engineer. I research AI safety and take photographs.'

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()(
  {
    loader: ({ context }) => context.queryClient.query(getProfileOptions()),
    head: () => ({
      meta: [
        { charSet: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { title: 'Seb' },
        { name: 'description', content: description },
        { name: 'theme-color', content: '#fafaf9' },
        { property: 'og:type', content: 'website' },
        { property: 'og:site_name', content: 'Seb' },
        { property: 'og:title', content: 'Seb' },
        { property: 'og:description', content: description },
      ],
      links: [
        { rel: 'stylesheet', href: appCss },
        { rel: 'icon', href: '/favicon.svg', type: 'image/svg+xml' },
      ],
    }),
    shellComponent: RootDocument,
    component: Layout,
    notFoundComponent: NotFound,
  },
)

const nav = [{ to: '/photography', label: 'Photography' }] as const

function RootDocument({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body className="bg-stone-50 font-sans text-stone-900 antialiased">
        {children}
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

function Layout() {
  const { data } = useSuspenseQuery(getProfileOptions())

  return (
    <>
      <header className="mx-auto flex max-w-5xl items-baseline justify-between px-6 py-8">
        <Link to="/" className="font-serif text-xl tracking-tight">
          {data.name}
        </Link>
        <nav className="flex gap-6 text-sm text-stone-500">
          {nav.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              activeProps={{ className: 'text-stone-900' }}
              className="transition-colors hover:text-stone-900"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </header>
      <main className="mx-auto max-w-5xl px-6 pb-16">
        <Outlet />
      </main>
    </>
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
