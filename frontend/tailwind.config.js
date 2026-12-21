/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          50: '#f0f4f8',
          100: '#d9e2ec',
          200: '#bcccdc',
          300: '#9fb3c8',
          400: '#829ab1',
          500: '#627d98',
          600: '#486581',
          700: '#334e68',
          800: '#1e3a5f',
          900: '#0f2540',
          950: '#09182b',
        },
        brand: {
          green: '#0d9488',
          emerald: '#059669',
          light: '#ecfdf5',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
        display: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 3px rgba(15, 37, 64, 0.06), 0 1px 2px rgba(15, 37, 64, 0.04)',
        'card-hover': '0 12px 28px -6px rgba(15, 37, 64, 0.14), 0 4px 10px -4px rgba(15, 37, 64, 0.08)',
      },
    },
  },
  plugins: [],
};
