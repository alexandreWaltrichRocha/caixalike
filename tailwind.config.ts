import type { Config } from 'tailwindcss';

export default {
  darkMode: 'class',
  content: ['./src/**/*.{ts,tsx}', './public/index.html'],
  theme: {
    extend: {
      colors: {
        black: '#0A0A0A',
        s1: '#111111',
        s2: '#1A1A1A',
        s3: '#222222',
        border: 'rgba(255,255,255,0.08)',
        muted: 'rgba(255,255,255,0.65)',
        red: '#E63946',
        'red-dark': '#C0303B',
        green: '#00c875',
        blue: '#1a6aff',
        purple: '#a070ff',
        whatsapp: '#25D366',
        instagram: '#E1306C',
      },
      fontFamily: {
        mono: ['Courier New', 'monospace'],
        sans: ['-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        DEFAULT: '12px',
        btn: '7px',
        card: '10px',
      },
      boxShadow: {
        DEFAULT: '0 4px 24px rgba(0,0,0,0.4)',
        card: '0 4px 24px rgba(0,0,0,0.4)',
      },
      transitionDuration: { DEFAULT: '150ms' },
      spacing: { '18': '4.5rem', '88': '22rem' },
      fontSize: {
        'fluid-sm': 'clamp(12px, 2.5vw, 14px)',
        'fluid-base': 'clamp(14px, 3vw, 16px)',
        'fluid-lg': 'clamp(18px, 4vw, 22px)',
        'fluid-xl': 'clamp(26px, 5vw, 46px)',
      },
    },
  },
  plugins: [],
} satisfies Config;
