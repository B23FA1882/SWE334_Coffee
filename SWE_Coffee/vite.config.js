import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Expose only a boolean. The sandbox credentials stay in the Vercel function.
  define: {
    'import.meta.env.QPAY_SANDBOX_ENABLED': JSON.stringify(Boolean(
      process.env.QPAY_CLIENT_ID && process.env.QPAY_CLIENT_SECRET
    )),
  },
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'three-core', test: /three\.core\.js$/ },
            { name: 'three-renderer', test: /three\.module\.js$/ },
          ],
        },
      },
    },
  },
})
