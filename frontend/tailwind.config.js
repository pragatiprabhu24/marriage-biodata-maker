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
        /** Printed biodata colours, set per biodata through CSS variables (src/templates/theme.ts). */
        bd: { accent: 'rgb(var(--bd-accent) / <alpha-value>)', gold: 'rgb(var(--bd-gold) / <alpha-value>)' },
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        'bd-heading': 'var(--bd-heading)',
        'bd-body': 'var(--bd-body)',
        sans: ['Inter', '"Noto Sans Devanagari"', '"Noto Sans Tamil"', '"Noto Sans Telugu"', '"Noto Sans Gujarati"', '"Noto Sans Bengali"', '"Noto Sans Kannada"', '"Noto Sans Malayalam"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 10px 40px -12px rgba(43, 36, 35, 0.18)',
        card: '0 2px 20px -4px rgba(123, 38, 58, 0.10)',
      },
      borderRadius: { '4xl': '2rem' },
      keyframes: {
        shine: { '0%': { transform: 'translateX(-150%) skewX(-20deg)' }, '55%, 100%': { transform: 'translateX(400%) skewX(-20deg)' } },
        'gradient-x': { '0%': { backgroundPosition: '0% 50%' }, '100%': { backgroundPosition: '200% 50%' } },
        /** Moves a strip that holds two identical copies by one copy's width, so it loops seamlessly. */
        marquee: { '0%': { transform: 'translateX(0)' }, '100%': { transform: 'translateX(-50%)' } },
      },
      animation: {
        shine: 'shine 3.4s ease-in-out infinite',
        'gradient-x': 'gradient-x 4s linear infinite',
        marquee: 'marquee 70s linear infinite',
      },
    },
  },
  plugins: [],
};
