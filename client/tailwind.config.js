/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f4fbf9',
          100: '#e9f7f4',
          200: '#c8ebdf',
          500: '#104f48',
          600: '#0b3e39',
          700: '#001c1e',
        },
        accent: {
          yellow: '#ffe526',
          blue: '#13766a',
          gray: '#f2f4f5'
        }
      },
      fontFamily: {
        sans: ['Roboto', 'Inter', 'ui-sans-serif', 'system-ui'],
      }
    },
  },
  plugins: [],
}
