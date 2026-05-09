/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx}',
    './components/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        nest: {
          50: '#fdf8f0',
          100: '#f9edda',
          200: '#f2d7b3',
          300: '#e9bc82',
          400: '#df9a4d',
          500: '#d8802d',
          600: '#ca6524',
          700: '#a84d20',
          800: '#893f20',
          900: '#71361c',
        },
        cart: {
          50: '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#86efac',
          400: '#4ade80',
          500: '#22c55e',
          600: '#16a34a',
          700: '#15803d',
          800: '#166534',
          900: '#14532d',
        },
      },
    },
  },
  plugins: [],
};
