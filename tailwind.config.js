/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        pine: {
          950: '#050f0c',
          900: '#081914',
          800: '#0e2820',
          700: '#163b30',
          600: '#1f4f40',
        },
        wine: {
          900: '#4a0d18',
          800: '#6e1423',
          700: '#8f1d32',
          600: '#b22c44',
          500: '#cc3f59',
        },
        snow: {
          50: '#fffdfa',
          100: '#fbf7ef',
          200: '#f3ecde',
          300: '#e2d7c3',
        },
        champagne: {
          100: '#fdf4dc',
          200: '#f7e5b5',
          300: '#e8c882',
          400: '#d4ae5e',
          500: '#b88f3d',
          600: '#8f6c27',
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        script: ['"Great Vibes"', 'cursive'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        gold: '0 0 32px rgba(232, 200, 130, 0.25)',
        'gold-lg': '0 0 60px rgba(255, 198, 102, 0.35)',
        wine: '0 14px 40px rgba(110, 20, 35, 0.45)',
      },
    },
  },
  plugins: [],
};
