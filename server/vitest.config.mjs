import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    env: { JWT_SECRET: 'test-secret' },
    testTimeout: 20000, // hashing passwords is slow on a busy computer
    hookTimeout: 60000, // the first run downloads MongoDB
    server: {
      deps: {
        // Let Node load the app itself, exactly as in production. Otherwise
        // Vitest could load the models a second time.
        external: [
          /\/(controllers|Middleware|models|routes|seed)\//,
          /\/server\.js$/,
        ],
      },
    },
  },
});
