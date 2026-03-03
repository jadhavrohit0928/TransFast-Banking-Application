/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        'bank-blue':    '#1A3C6B',
        'bank-accent':  '#2563EB',
        'bank-success': '#16A34A',
        'bank-danger':  '#DC2626',
        'bank-light':   '#EFF6FF',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    }
  },
  plugins: [],
};
