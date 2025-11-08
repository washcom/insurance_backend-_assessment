import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,             // allows using "describe", "it", "expect" globally
    environment: 'node',       // simulates Node.js environment
    include: ['tests/**/*.test.ts'],  // test file pattern
    coverage: {
      reporter: ['text', 'json', 'html'], // optional: enables code coverage reports
    },
  },
  esbuild: {
    target: 'esnext',          // ensures ES module compatibility
  },
});
