/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      screens: { desk: { raw: '(min-width: 1024px) and (orientation: landscape)' } },
      colors: {
        ink: { DEFAULT: '#111111', 2: '#191919', 3: '#202020', 4: '#2a2a2a' },
        brand: { DEFAULT: '#ED252B', dark: '#c41a20' },
        mute: '#BDBDBD',
      },
      fontFamily: {
        display: ['Anton', '"Bebas Neue"', 'Impact', 'sans-serif'],
        body: ['Inter', 'system-ui', 'sans-serif'],
        cond: ['"Roboto Condensed"', 'Arial Narrow', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
