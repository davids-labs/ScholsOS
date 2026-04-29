/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ghost: {
          950: '#08090c',
          900: '#0d0f14',
          850: '#11141b',
          800: '#171a22',
          700: '#20242f',
          600: '#2c3240',
          500: '#6e7685',
          400: '#9aa2b2',
          300: '#c8ccd5',
          200: '#e6e8ee',
          100: '#f5f6f8'
        }
      },
      fontFamily: {
        sans: [
          'Inter',
          'ui-sans-serif',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'sans-serif'
        ],
        mono: ['JetBrains Mono', 'SFMono-Regular', 'Consolas', 'monospace']
      },
      boxShadow: {
        command: '0 24px 80px rgba(0,0,0,0.48)'
      }
    }
  },
  plugins: []
}
