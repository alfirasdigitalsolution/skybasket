import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  root: '.',
  base: process.env.VITE_BASE_PATH || '/',
  publicDir: 'public',
  server: {
    port: 5173,
    open: true,
    strictPort: false
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        catalogue: resolve(__dirname, 'catalogue.html'),
        cart: resolve(__dirname, 'cart.html'),
        account: resolve(__dirname, 'account.html'),
        login: resolve(__dirname, 'login.html'),
        createAccount: resolve(__dirname, 'create-account.html'),
        promotions: resolve(__dirname, 'promotions.html'),
        admin: resolve(__dirname, 'admin/index.html')
      }
    }
  }
});