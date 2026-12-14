import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['test/**/*.test.ts'],
    environment: 'node',
    coverage: {
      provider: 'v8',
      include: ['src/**/*.ts'],
      exclude: ['src/**/*.d.ts', 'src/dom.ts'],
      reporter: ['text-summary', 'html', 'lcov'],
      // Just under the current numbers, so coverage can only go down by a small margin.
      // The gaps left are fallbacks for engines and browsers that Node.js tests cannot
      // reach (no lookbehind support, no window, missing DOM APIs).
      thresholds: {
        statements: 99,
        branches: 90,
        functions: 99,
        lines: 99,
      },
    },
  },
});
