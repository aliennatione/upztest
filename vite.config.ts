import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  // When deploying to GitHub Pages, you need to set this to the name of your repository.
  // For example, if your repository is at https://github.com/your-username/my-cool-app,
  // you would set base to '/my-cool-app/'.
  base: '/upztest/', 
})
