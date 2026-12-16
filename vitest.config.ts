import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],

  test: {
    environment: 'jsdom',

    setupFiles: ['./vitest.setup.ts'],

    include: ['src/**/*.{test,spec}.{ts,tsx}'],

    coverage: {
      provider: 'istanbul',

      enabled: false,

      reporter: ['text', 'json', 'html'],

      reportsDirectory: './coverage',

      include: ['src/lib/**/*.{ts,tsx}'],

      exclude: [
        '**/*.test.ts',
        '**/*.test.tsx',
        '**/*.spec.ts',
        '**/*.spec.tsx',
        '**/*.d.ts',
        '**/node_modules/**',
        '**/.next/**',
        '**/coverage/**',
        'src/app/**',
        'src/components/ui/**',
      ],
    },
  },

  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});
