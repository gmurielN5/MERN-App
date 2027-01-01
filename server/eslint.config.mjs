import js from '@eslint/js';
import { defineConfig } from 'eslint/config';
import globals from 'globals';

export default defineConfig([
  js.configs.recommended,
  {
    files: ['**/*.js'],
    languageOptions: { sourceType: 'commonjs', globals: globals.node },
    rules: {
      // Express recognises an error handler by its four parameters
      'no-unused-vars': ['error', { args: 'none' }],
    },
  },
  {
    files: ['tests/**/*.js'],
    languageOptions: { sourceType: 'module', globals: globals.vitest },
  },
]);
