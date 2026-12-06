import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// GitHub Pages serves this app at https://tahmidulahad.github.io/AgroLens-AI/
// (a project page, not the domain root), so all asset URLs must be prefixed
// with /AgroLens-AI/. Setting base here — instead of passing --base on the
// command line — is the reliable way: pnpm does NOT forward arguments after
// `--` to the script (pnpm run build -- --base=... silently runs plain
// `vite build`), which is why the first Pages deploy rendered a blank page.
export default defineConfig({
  base: '/AgroLens-AI/',
  plugins: [react(), tailwindcss()],
})
