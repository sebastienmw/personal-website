import { getPhotosOptions } from '#/client/@tanstack/react-query.gen'
import { useSuspenseQuery } from '@tanstack/react-query'
import { Link, createFileRoute, useRouter } from '@tanstack/react-router'
import { RowsPhotoAlbum } from 'react-photo-album'
import Lightbox from 'yet-another-react-lightbox'
import Zoom from 'yet-another-react-lightbox/plugins/zoom'

// The open photo lives in the URL (/photography?photo=<id>),
// so every photo has a shareable link and the back button closes it.
export const Route = createFileRoute('/photography')({
  validateSearch: (search): { photo?: string } => ({
    photo: search.photo === undefined ? undefined : String(search.photo),
  }),
  head: () => ({ meta: [{ title: 'Photography · Seb' }] }),
  component: Photography,
  loader: ({ context }) => context.queryClient.query(getPhotosOptions()),
})

function Photography() {
  const { photo } = Route.useSearch()
  const navigate = Route.useNavigate()
  const router = useRouter()
  const { photos } = useSuspenseQuery(getPhotosOptions()).data
  const index = photos.findIndex((p) => p.name === photo)

  const album = photos.map((p) => ({
    key: p.name,
    src: p.thumbnailUrl,
    width: p.width,
    height: p.height,
    alt: p.name,
    href: `/photography?photo=${p.name}`,
  }))

  const slides = photos.map((p) => ({
    src: p.fullsizeUrl,
    width: p.width,
    height: p.height,
    alt: p.name,
  }))

  const show = (i: number) =>
    navigate({
      search: { photo: photos[i].name },
      replace: true,
      resetScroll: false,
    })

  // Opened from the grid: go back to it. Opened from a shared link: drop the photo from the URL.
  const close = () =>
    router.history.canGoBack()
      ? router.history.back()
      : navigate({ search: {}, replace: true, resetScroll: false })

  if (photos.length === 0) {
    return <p className="py-16 text-stone-500">Photos coming soon.</p>
  }

  return (
    <>
      <RowsPhotoAlbum
        photos={album}
        targetRowHeight={320}
        spacing={8}
        defaultContainerWidth={1024}
        sizes={{ size: 'min(1024px, 100vw - 48px)' }}
        render={{
          link: ({ href: _, ...props }, { photo: p }) => (
            <Link
              {...props}
              to="/photography"
              search={{ photo: p.key }}
              resetScroll={false}
            />
          ),
        }}
      />
      <Lightbox
        open={index >= 0}
        index={Math.max(index, 0)}
        slides={slides}
        close={close}
        on={{ view: ({ index: i }) => show(i) }}
        plugins={[Zoom]}
        carousel={{ preload: 1 }}
        controller={{ closeOnBackdropClick: true }}
      />
    </>
  )
}
