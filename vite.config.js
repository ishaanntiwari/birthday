import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // The GitHub repository must be named exactly: kanu-birthday
  base: process.env.GITHUB_ACTIONS ? '/kanu-birthday/' : '/',
});
