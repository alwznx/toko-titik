/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Space Grotesk"', '"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Space Grotesk"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      colors: {
        neo: {
          yellow: '#FFE600',
          lime: '#A3E635',
          cyan: '#00F0FF',
          orange: '#FF5C00',
          pink: '#FF69B4',
          purple: '#C084FC',
          cream: '#FFFDF5',
          dark: '#121212',
        },
        brand: {
          50: '#f2f8f4',
          100: '#e1efe5',
          200: '#c5e0cd',
          300: '#9ac9a8',
          400: '#69ab7e',
          500: '#468f5c',
          600: '#347347',
          700: '#2a5b3a',
          800: '#234930',
          900: '#1e3c29',
          950: '#0d2115',
        },
      },
      boxShadow: {
        'brutal-xs': '1px 1px 0px 0px #000000',
        'brutal-sm': '2px 2px 0px 0px #000000',
        'brutal': '4px 4px 0px 0px #000000',
        'brutal-lg': '6px 6px 0px 0px #000000',
        'brutal-xl': '8px 8px 0px 0px #000000',
        'brutal-yellow': '4px 4px 0px 0px #FFE600',
        'brutal-cyan': '4px 4px 0px 0px #00F0FF',
        'brutal-lime': '4px 4px 0px 0px #A3E635',
        'brutal-pink': '4px 4px 0px 0px #FF69B4',
      },
      animation: {
        'marquee': 'marquee 25s linear infinite',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
    },
  },
  plugins: [],
};
