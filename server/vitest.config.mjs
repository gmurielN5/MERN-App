import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    env: { JWT_SECRET: 'test-secret' },
    hookTimeout: 60000, // the first run downloads MongoDB
    server: {
      deps: {
        // Let Node load the app itself, exactly as in production. Otherwise
        // Vitest could load the models a second time.
        external: [/\/(controllers|Middleware|models|routes|seed)\//, /\/server\.js$/],
      },
    },
  },
});
