/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./components/**/*.{ts,tsx}', './app/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-archivo)', 'Arial', 'sans-serif'],
        serif: ['var(--font-serif)', 'Georgia', 'serif'],
      },
      colors: {
        ink: '#121212',
        soft: '#5a5a5a',
        rule: '#d9d9d9',
        plate: '#e9eaec',
        maroon: '#800020',
      },
    },
  },
}
