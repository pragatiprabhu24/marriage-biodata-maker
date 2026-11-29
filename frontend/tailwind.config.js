/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory: '#FFFCF7',
        cream: '#F8F1E8',
        wine: { DEFAULT: '#7B263A', dark: '#5E1B2C', soft: '#F3E3E7' },
        gold: { DEFAULT: '#C7A66A', soft: '#EFE3C8' },
        ink: '#2B2423',
        muted: '#827773',
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['Inter', '"Noto Sans Devanagari"', '"Noto Sans Tamil"', '"Noto Sans Telugu"', '"Noto Sans Gujarati"', '"Noto Sans Bengali"', '"Noto Sans Kannada"', '"Noto Sans Malayalam"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 10px 40px -12px rgba(43, 36, 35, 0.18)',
        card: '0 2px 20px -4px rgba(123, 38, 58, 0.10)',
      },
      borderRadius: { '4xl': '2rem' },
    },
  },
  plugins: [],
};
