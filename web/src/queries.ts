/**
 * We need to build our own Tanstack Query queries instead of using the plugin for hey-api.
 *
 * This is because the browser and web server have a different base URL for queries,
 * so the generated queryKeys don't match.
 *
 * In turn this breaks caching of queries:
 * A page rendered on the server and sent to the browser cannot be interacted with
 * until the browser re-fetches the same data from the API again,
 * incorrectly thinking the data doesn't exist in the cache.
 */

import { queryOptions } from '@tanstack/react-query'
import { getPhotos } from './client'

export const photosOptions = queryOptions({
  queryKey: ['photos'],
  queryFn: async () => (await getPhotos({ throwOnError: true })).data,
})
