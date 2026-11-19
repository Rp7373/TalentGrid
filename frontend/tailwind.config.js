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
          DEFAULT: '#2563EB', // Blue-600 (University Modern Blue)
          hover: '#1D4ED8',   // Blue-700
          light: '#3B82F6',   // Blue-500
          dark: '#1E40AF',    // Blue-800
          subtle: '#EFF6FF',  // Blue-50
        },
        secondary: {
          DEFAULT: '#1E40AF', // Blue-800 (Deep Navy/Blue)
          hover: '#1E3A8A',   // Blue-900
          light: '#2563EB',   // Blue-600
        },
        accent: {
          DEFAULT: '#2563EB',
          hover: '#1D4ED8',
          light: '#60A5FA',
          subtle: '#EFF6FF',
        },
        background: '#F8FAFC', // Slate-50
        surface: {
          DEFAULT: '#FFFFFF',
          subtle: '#F8FAFC',
          muted: '#F1F5F9',
        },
        line: {
          DEFAULT: '#E2E8F0', // Slate-200
          dark: '#CBD5E1',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
