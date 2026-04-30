/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ghost: {
          950: '#000000',
          900: '#050505',
          850: '#0a0a0a',
          800: '#1f1f1f',
          700: '#2a2a2a',
          600: '#3a3a3a',
          500: '#8a8a8a',
          400: '#a6a6a6',
          300: '#d4d4d4',
          200: '#ededed',
          100: '#ffffff'
        },
        linear: {
          blue: '#5e6ad2',
          red: '#ff5f57',
          amber: '#f6b84b',
          indigo: '#7c8cff',
          green: '#4ade80'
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
        command: '0 0 0 1px rgba(94,106,210,0.35)'
      }
    }
  },
  plugins: []
}
