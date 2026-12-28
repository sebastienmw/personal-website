import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/')({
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
  return (
    <section className="max-w-2xl py-16 sm:py-24">
      <h1 className="font-serif text-5xl tracking-tight">Sebastien Williams</h1>
      <p className="mt-4 font-serif text-2xl/snug text-balance text-stone-600">
        Software engineer. I research AI safety and take photographs.
      </p>
      <ul className="mt-10 flex gap-6 text-stone-600">
        {links.map((link) => (
          <li key={link.href}>
            <a
              href={link.href}
              className="underline decoration-stone-300 underline-offset-4 transition-colors hover:text-stone-900 hover:decoration-stone-900"
            >
              {link.label}
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}
