/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: '#111A16',
        panel: '#1C2A23',
        inset: '#16221C',
        raised: '#25372D',
        line: '#384D40',
        ink: '#F6EAD4',
        muted: '#B5C2B3',
        gold: '#F4CB85',
        moss: '#A8D19C',
        river: '#A5D2C7',
        bark: '#E8B38B',
        clay: '#D5B4A3',
        danger: '#FFAC9B',
        'gold-ink': '#2B2116',
      },
      fontFamily: {
        sans: ['"DM Sans Variable"', 'system-ui', 'sans-serif'],
        display: ['"Fraunces Variable"', 'Georgia', 'serif'],
      },
    },
  },
  plugins: [],
}
