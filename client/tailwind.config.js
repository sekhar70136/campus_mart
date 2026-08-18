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
          500: '#002f34', // OLX Slate Teal
          600: '#002629',
          700: '#001c1e',
        },
        accent: {
          yellow: '#ffe526', // OLX Vibrant Yellow
          blue: '#3a77ff',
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
