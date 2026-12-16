import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vite config: the React plugin gives us JSX support and fast refresh.
export default defineConfig({
  plugins: [react()],
});
