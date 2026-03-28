/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#fdf8f0',
          100: '#faefd8',
          200: '#f5ddb0',
          300: '#eec67a',
          400: '#e5a94a',
          500: '#d4892a',
          600: '#b86e1f',
          700: '#98541a',
          800: '#7b441b',
          900: '#653a19',
        },
        gold: {
          50: '#fefce8',
          100: '#fef9c3',
          200: '#fef08a',
          300: '#fde047',
          400: '#facc15',
          500: '#eab308',
          600: '#ca8a04',
          700: '#a16207',
          800: '#854d0e',
          900: '#713f12',
        },
        cream: {
          50: '#fdfaf5',
          100: '#faf4e8',
          200: '#f5e8d0',
          300: '#edd8b2',
          400: '#e3c48f',
          500: '#d9b06c',
        },
        divine: {
          blue: '#1e3a5f',
          gold: '#c9a84c',
          cream: '#faf4e8',
          white: '#ffffff',
        },
      },
      fontFamily: {
        serif: ['Playfair Display', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'hero-pattern': "url('/src/assets/cross-pattern.svg')",
      },
    },
  },
  plugins: [],
};
