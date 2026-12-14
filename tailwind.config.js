/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['"Fraunces"', 'Georgia', 'serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        moss: {
          50: '#f3f7f4',
          100: '#e2ece5',
          200: '#c5d9cb',
          300: '#9cbda7',
          400: '#729e81',
          500: '#518063',
          600: '#3e664e',
          700: '#325240',
          800: '#243a2e',
          900: '#18261f',
          950: '#101814',
        },
        amberwarm: {
          300: '#f5cb86',
          400: '#e8b05c',
          500: '#d99338',
        },
        terracotta: {
          400: '#e08b74',
          500: '#cc6f57',
        },
        linen: {
          50: '#faf7f2',
          100: '#f3ede3',
          200: '#e6dccb',
        },
      },
      keyframes: {
        sway: {
          '0%, 100%': { transform: 'rotate(-1.8deg)' },
          '50%': { transform: 'rotate(1.8deg)' },
        },
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0px)', opacity: '0.55' },
          '50%': { transform: 'translateY(-6px)', opacity: '0.95' },
        },
        breathe: {
          '0%, 100%': { transform: 'scale(1)', opacity: '0.75' },
          '50%': { transform: 'scale(1.04)', opacity: '1' },
        },
        popIn: {
          '0%': { transform: 'scale(0.85)', opacity: '0' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
      },
      animation: {
        sway: 'sway 5.5s ease-in-out infinite',
        floatSlow: 'floatSlow 4.2s ease-in-out infinite',
        breathe: 'breathe 4s ease-in-out infinite',
        popIn: 'popIn 0.35s cubic-bezier(0.16, 1, 0.3, 1) forwards',
      },
    },
  },
  plugins: [],
};
