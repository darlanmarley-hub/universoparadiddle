import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

const buildId =
  process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 8) || Date.now().toString()

function emitVersionJsonPlugin(id: string): Plugin {
  return {
    name: 'emit-version-json',
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'version.json',
        source: JSON.stringify({ buildId: id }),
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), emitVersionJsonPlugin(buildId)],
  define: {
    __APP_BUILD_ID__: JSON.stringify(buildId),
  },
})
