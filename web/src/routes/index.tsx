import { getProfileOptions } from '#/client/@tanstack/react-query.gen'
import { useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/')({
  loader: ({ context }) => context.queryClient.query(getProfileOptions()),
  component: Home,
})

const links = [
  { label: 'GitHub', href: 'https://github.com/sebastienmw' },
  {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/sebastien-w-62874711a',
  },
]

function Home() {
  const { data } = useSuspenseQuery(getProfileOptions())

  return (
    <section className="max-w-xl py-16">
      <h1 className="text-4xl font-semibold tracking-tight">{data.name}</h1>
      <p className="mt-4 text-lg text-neutral-600">
        Software engineer. I research AI safety and take photographs.
      </p>
      <ul className="mt-8 flex gap-6">
        {links.map((link) => (
          <li key={link.href}>
            <a
              href={link.href}
              className="underline decoration-neutral-300 underline-offset-4 hover:decoration-neutral-900"
            >
              {link.label}
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}
