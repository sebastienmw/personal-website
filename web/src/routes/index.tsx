import { getProfileOptions } from '#/client/@tanstack/react-query.gen'
import { useSuspenseQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'

export const Route = createFileRoute('/')({
  loader: ({ context }) => context.queryClient.query(getProfileOptions()),
  component: Home,
})

function Home() {
  const { data } = useSuspenseQuery(getProfileOptions())
  return (
    <div className="p-8">
      <h1 className="text-4xl font-bold">Welcome to TanStack Start</h1>
      <p className="mt-4 text-lg">{data.name}</p>
    </div>
  )
}
