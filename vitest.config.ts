import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test/setup.ts',
    css: true,
    include: ['src/**/*.{test,spec}.{js,ts,jsx,tsx}'],
    // Optimize test execution - run all tests in parallel
    fileParallelism: true,
    maxConcurrency: 100,
    testTimeout: 15000,
    hookTimeout: 15000,
    exclude: [
      'node_modules/',
      'build/',
      'playwright-tests/',
      'playwright-report/',
      'test-results/',
      '**/*.e2e.{test,spec}.{js,ts,jsx,tsx}'
    ],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html', 'cobertura'],
      exclude: [
        'node_modules/',
        'src/test/',
        '**/*.spec.{js,ts,jsx,tsx}',
        '**/*.test.{js,ts,jsx,tsx}',
        '**/types/**',
        'src/reportWebVitals.js',
        'src/setupTests.js',
        'build/',
        'playwright-tests/',
        'playwright-report/',
        'test-results/'
      ],
      include: [
        'src/**/*.{ts,tsx,js,jsx}'
      ],
      thresholds: {
        lines: 80,
        functions: 80,
        branches: 80,
        statements: 80
      }
    },
    reporters: ['default', 'junit'],
    outputFile: {
      junit: 'junit.xml'
    }
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@components': path.resolve(__dirname, './src/components'),
      '@hooks': path.resolve(__dirname, './src/hooks'),
      '@services': path.resolve(__dirname, './src/services'),
      '@types': path.resolve(__dirname, './src/types'),
      '@context': path.resolve(__dirname, './src/context')
    }
  }
});
