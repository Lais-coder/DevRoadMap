// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  {
    // Saídas de build (inclui apps/api/dist, gerado pelo `npm run api:dev`).
    ignores: ['**/dist/**'],
  },
]);
