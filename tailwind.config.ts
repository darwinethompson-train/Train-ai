import type { Config } from 'tailwindcss'

const config: Config = {
  darkMode: ['class'],
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Charcoal background palette
        charcoal: {
          950: '#0a0c12',
          900: '#0f1117',
          800: '#1a1d27',
          700: '#252837',
          600: '#333647',
          500: '#4a4e63',
        },
        // Volt green accent
        volt: {
          300: '#4ade80',
          400: '#22c55e',
          500: '#16a34a',
          600: '#15803d',
        },
        // Status colors
        success: {
          400: '#4ade80',
          500: '#22c55e',
        },
        warning: {
          400: '#facc15',
          500: '#eab308',
        },
        danger: {
          400: '#f87171',
          500: '#ef4444',
        },
        info: {
          400: '#60a5fa',
          500: '#3b82f6',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-volt': 'linear-gradient(135deg, #22c55e, #4ade80)',
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
        'pulse-volt': 'pulseVolt 2s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        pulseVolt: {
          '0%, 100%': { boxShadow: '0 0 0 0 rgba(34, 197, 94, 0.4)' },
          '50%': { boxShadow: '0 0 0 8px rgba(34, 197, 94, 0)' },
        },
      },
    },
  },
  plugins: [],
}

export default config
