/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        mono: ['"IBM Plex Mono"', 'monospace'],
        sans: ['"IBM Plex Sans"', 'sans-serif'],
      },
      colors: {
        canvas: '#F7F7F5',
        ink: {
          DEFAULT: '#1C1C1A',
          muted: '#6E6E6A',
          faint: '#B0B0AC',
        },
        line: '#E2E2DF',
        accent: {
          DEFAULT: '#4338CA',
          bg: '#EEF2FF',
          hover: '#3730A3',
        },
        correct: {
          DEFAULT: '#15803D',
          bg: '#F0FDF4',
          border: '#86EFAC',
        },
        wrong: {
          DEFAULT: '#B91C1C',
          bg: '#FEF2F2',
          border: '#FECACA',
        },
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.4s ease-out forwards',
        'fade-in': 'fade-in 0.3s ease-out forwards',
      },
    },
  },
  plugins: [],
}
