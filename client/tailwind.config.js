/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: '#FFF8EF',
        espresso: '#482719',
        terracotta: '#D66A32',
        'terracotta-dark': '#BA5623',
        sage: '#5A7D5B',
        sand: '#E9D8C5',
        muted: '#65574F',
      },
      fontFamily: {
        serif: ['Georgia', 'Cambria', 'Times New Roman', 'serif'],
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
