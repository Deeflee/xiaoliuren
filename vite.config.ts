import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
    base: '/xiaoliuren/',
    plugins: [react()],
    server: {
          host: true,
          allowedHosts: true,
          strictPort: false,
    },
    test: {
          environment: 'jsdom',
          setupFiles: './tests/setup.ts',
          include: ['tests/**/*.test.ts', 'tests/**/*.test.tsx'],
    },
});
