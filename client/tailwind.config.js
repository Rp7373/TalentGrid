/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#172554', // Deep Navy
          light: '#1e3a8a',
          dark: '#0f172a',
        },
        secondary: {
          DEFAULT: '#334155', // Slate
          light: '#475569',
          dark: '#1e293b',
        },
        accent: {
          DEFAULT: '#4F46E5', // Indigo/Blue
          hover: '#4338CA',
          light: '#6366F1',
          subtle: '#EEF2FF',
        },
        surface: {
          DEFAULT: '#FFFFFF',
          subtle: '#F8FAFC', // Off-white
          muted: '#F1F5F9',
        },
        line: {
          DEFAULT: '#E2E8F0', // Light Slate Border
          dark: '#CBD5E1',
        },
        brand: {
          50: '#eef2ff',
          100: '#e0e7ff',
          500: '#6366f1',
          600: '#4f46e5',
          700: '#4338ca',
          900: '#172554',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      boxShadow: {
        'soft': '0 1px 3px 0 rgb(0 0 0 / 0.05), 0 1px 2px -1px rgb(0 0 0 / 0.05)',
        'card': '0 4px 6px -1px rgb(0 0 0 / 0.05), 0 2px 4px -2px rgb(0 0 0 / 0.05)',
        'dropdown': '0 10px 15px -3px rgb(0 0 0 / 0.08), 0 4px 6px -4px rgb(0 0 0 / 0.05)',
        'modal': '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
      }
    },
  },
  plugins: [],
}
