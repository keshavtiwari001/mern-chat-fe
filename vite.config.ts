import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      '/api': 'https://mern-chat-be-eve4.onrender.com',
      '/socket.io': { target: 'https://mern-chat-be-eve4.onrender.com', ws: true },
    },
  },
});
