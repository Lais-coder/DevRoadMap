const nativewindPreset = require('nativewind/preset');

/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
    './App.tsx',
    './app.json',
    './src/**/*.{js,jsx,ts,tsx}',
  ],
  presets: [nativewindPreset],
  // Os pesos (`font-normal` e `font-extrabold`) vêm de `fontFamily`: cada um é um arquivo.
  corePlugins: { fontWeight: false },
  theme: {
    // Nomes registrados em `src/theme/fonts.ts`.
    fontFamily: {
      normal: 'PlusJakartaSans_400Regular',
      extrabold: 'PlusJakartaSans_800ExtraBold',
    },
    extend: {
      colors: {
        dev: {
          background: 'rgb(var(--dev-background) / <alpha-value>)',
          surface: 'rgb(var(--dev-surface) / <alpha-value>)',
          secondary: 'rgb(var(--dev-secondary) / <alpha-value>)',
          primary: 'rgb(var(--dev-primary) / <alpha-value>)',
          primaryLight: 'rgb(var(--dev-primary-light) / <alpha-value>)',
          lavender: 'rgb(var(--dev-lavender) / <alpha-value>)',
          text: 'rgb(var(--dev-text) / <alpha-value>)',
          textSecondary: 'rgb(var(--dev-text-secondary) / <alpha-value>)',
          border: 'rgb(var(--dev-border) / <alpha-value>)',
          success: 'rgb(var(--dev-success) / <alpha-value>)',
          'on-primary': 'rgb(var(--dev-on-primary) / <alpha-value>)',
          danger: 'rgb(var(--dev-danger) / <alpha-value>)',
          'on-danger': 'rgb(var(--dev-on-danger) / <alpha-value>)',
        },
      },
    },
  },
  plugins: [],
};
