/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        gold: {
          50: '#FDFBEE',
          100: '#FBF5D5',
          200: '#F7EA9E',
          300: '#F1D960',
          400: '#E5C358',
          500: '#C9A227', // Primary Brand Gold
          600: '#A48218',
          700: '#7E6011',
          800: '#604812',
          900: '#4F3B13',
        },
        surface: {
          light: '#F7F7F5',
          card: '#FFFFFF',
          darkBg: '#0F0F11',
          darkCard: '#18181B',
          darkBorder: '#27272A',
        }
      },
      fontFamily: {
        sans: ['Inter', 'Outfit', 'sans-serif'],
        serif: ['Playfair Display', 'Georgia', 'serif'],
      },
      boxShadow: {
        'premium': '0 10px 30px -10px rgba(201, 162, 39, 0.15)',
        'card-soft': '0 2px 12px 0 rgba(0, 0, 0, 0.04)',
        'card-hover': '0 8px 24px -4px rgba(0, 0, 0, 0.08)',
      }
    },
  },
  plugins: [],
}
