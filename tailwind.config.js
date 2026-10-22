/** @type {import('tailwindcss').Config} */

/*
 * Kalivo admin design system.
 *
 * `gold` is the brand token used across every page (buttons, active states,
 * links, badges). It now carries the brand indigo, so the whole panel follows
 * one professional palette. `neutral` is cool slate for text and borders, and
 * `zinc` is deep navy for dark mode surfaces. `ink` colours the sidebar.
 */
const brand = {
  50: '#EEF2FF',
  100: '#E0E7FF',
  200: '#C7D2FE',
  300: '#A5B4FC',
  400: '#818CF8',
  500: '#4F46E5', // primary
  600: '#4338CA',
  700: '#3730A3',
  800: '#312E81',
  900: '#1E1B4B',
  950: '#13113A',
};

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        gold: brand,
        brand,
        neutral: {
          50: '#F8FAFC',
          100: '#F1F5F9',
          200: '#E2E8F0',
          300: '#CBD5E1',
          400: '#94A3B8',
          500: '#64748B',
          600: '#475569',
          700: '#334155',
          800: '#1E293B',
          900: '#0F172A',
          950: '#020617',
        },
        zinc: {
          50: '#F8FAFC',
          100: '#EEF1F7',
          200: '#DCE2EE',
          300: '#B6C0D4',
          400: '#8A96AF',
          500: '#5E6A85',
          600: '#3D4862',
          700: '#2B3550',
          800: '#1E2740',
          900: '#141B2F',
          950: '#0B1121',
        },
        // Sidebar and brand panels. Values come from CSS variables in index.css,
        // so they are light in the light theme and navy in the dark theme.
        ink: {
          DEFAULT: 'rgb(var(--ink-bg) / <alpha-value>)',
          soft: 'rgb(var(--ink-soft) / <alpha-value>)',
          line: 'rgb(var(--ink-line) / <alpha-value>)',
          text: 'rgb(var(--ink-text) / <alpha-value>)',
          muted: 'rgb(var(--ink-muted) / <alpha-value>)',
          strong: 'rgb(var(--ink-strong) / <alpha-value>)',
          accent: 'rgb(var(--ink-accent) / <alpha-value>)',
          active: 'rgb(var(--ink-active) / <alpha-value>)',
        },
        surface: {
          light: '#F4F6FB',
          card: '#FFFFFF',
          darkBg: '#0B1121',
          darkCard: '#141B2F',
          darkBorder: '#1E2740',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        // Headings: a clean geometric sans instead of the old serif.
        serif: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        premium: '0 6px 20px -6px rgba(79, 70, 229, 0.45)',
        'card-soft': '0 1px 2px rgba(15, 23, 42, 0.04), 0 1px 3px rgba(15, 23, 42, 0.06)',
        'card-hover': '0 10px 30px -10px rgba(15, 23, 42, 0.18)',
      },
      borderRadius: {
        xl: '0.75rem',
        '2xl': '1rem',
        '3xl': '1.25rem',
      },
    },
  },
  plugins: [],
};
