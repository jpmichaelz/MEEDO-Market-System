/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class', // enables <html class="dark">
  content: [
    './resources/**/*.blade.php',
    './resources/**/*.js',
    './resources/**/*.ts',
    './resources/**/*.jsx',
    './resources/**/*.tsx',
  ],
  theme: {
    extend: {},
  },
  plugins: [],
};
    