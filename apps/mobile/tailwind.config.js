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
  theme: {
    extend: {
      colors: {
        dev: {
          background: '#0D0D18',
          surface: '#171729',
          secondary: '#202039',
          primary: '#8B5CF6',
          primaryLight: '#A78BFA',
          blue: '#60A5FA',
          text: '#F5F3FF',
          textSecondary: '#9997B5',
          border: '#2C2B45',
          success: '#34D399',
        },
      },
    },
  },
  plugins: [],
};
