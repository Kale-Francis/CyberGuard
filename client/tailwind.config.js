/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cyber: {
          black: '#000000',
          dark: '#121212', // Slightly lighter black for cards
          gray: '#1E1E1E',
          orange: '#FF5722', // Vibrant orange
          green: '#00C853', // Cyber green
          white: '#FFFFFF',
        }
      },
      fontFamily: {
        mono: ['"Fira Code"', 'monospace'], // Hacker vibe
        sans: ['Inter', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
