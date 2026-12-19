import { defineConfig } from 'vite'
import { devtools } from '@tanstack/devtools-vite'

import { tanstackStart } from '@tanstack/react-start/plugin/vite'

import viteReact from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { nitro } from 'nitro/vite'

const config = defineConfig(({ command }) => ({
  resolve: { tsconfigPaths: true },
  plugins: [
    devtools(),
    nitro({
      rollupConfig: { external: [/^@sentry\//] },
      // On dev, browser calls to /api hit this server, so forward them to the
      // Go server. Nitro handles dev requests, so Vite's server.proxy is ignored.
      // In prod this is dealt with by Traefik at the cluster's edge, so the rule
      // is left out of the build.
      routeRules:
        command === 'serve'
          ? { '/api/**': { proxy: 'http://localhost:8080/api/**' } }
          : {},
    }),
    tailwindcss(),
    tanstackStart(),
    viteReact(),
  ],
}))

export default config
