import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: {
          DEFAULT: '#F6F5EF',
          soft: '#EEF1E9',
        },
        forest: {
          DEFAULT: '#16352D',
          deep: '#102B24',
          soft: '#1F4038',
        },
        jungle: '#10391D',
        night: '#0A1B15',
        gold: {
          DEFAULT: '#D8B56A',
          soft: '#EBD7A3',
          deep: '#8A6724',
        },
        ink: '#2B332E',
        muted: '#6B746C',
        line: '#DCDED3',
      },
      fontFamily: {
        display: ['var(--font-display)', 'serif'],
        sans: ['var(--font-sans)', 'sans-serif'],
      },
      maxWidth: {
        content: '1280px',
      },
      letterSpacing: {
        label: '0.14em',
      },
    },
  },
  plugins: [],
}

export default config
