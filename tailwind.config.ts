import type { Config } from 'tailwindcss';

const token = (name: string) => `rgb(var(${name}) / <alpha-value>)`;

const config: Config = {
  darkMode: ['class', '[data-theme="dark"]'],
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './data/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        /* Brand violet-first */
        brand: {
          50:  '#f5f3ff',
          100: '#ede9fe',
          200: '#ddd6fe',
          300: '#c4b5fd',
          400: '#a78bfa',
          500: '#8b5cf6',
          600: '#7c3aed',
          700: '#6d28d9',
          800: '#5b21b6',
          900: '#4c1d95',
        },
        /* Electric blue accent */
        electric: {
          400: '#60a5fa',
          500: '#3b82f6',
          600: '#2563eb',
          700: '#1d4ed8',
        },
        /* Fuchsia / pink accent */
        fuchsia: {
          400: '#e879f9',
          500: '#d946ef',
          600: '#c026d3',
        },
        /* Night */
        night: {
          DEFAULT: '#04081a',
          soft:    '#08102a',
          line:    '#12204a',
        },
        /* Theme-aware */
        page:    token('--bg'),
        surface: {
          DEFAULT: token('--card'),
          tint:    token('--bg-tint'),
          blue:    token('--bg-blue'),
        },
        ink:   { DEFAULT: token('--ink'),   soft: token('--ink-soft') },
        muted: { DEFAULT: token('--muted'), soft: token('--muted-soft') },
        line:  { DEFAULT: token('--line'),  soft: token('--line-soft') },

        /* Accent colors */
        violet:  { 400: '#a78bfa', 500: '#8b5cf6', 600: '#7c3aed', 700: '#6d28d9' },
        indigo:  { 400: '#818cf8', 500: '#6366f1', 600: '#4f46e5', 700: '#4338ca' },
        rose:    { 400: '#fb7185', 500: '#f43f5e', 600: '#e11d48' },
        amber:   { 400: '#fbbf24', 500: '#f59e0b', 600: '#d97706' },
        emerald: { 400: '#34d399', 500: '#10b981', 600: '#059669' },
        pink:    { 400: '#f472b6', 500: '#ec4899', 600: '#db2777' },
      },

      fontFamily: {
        sans: ['Inter', 'var(--font-sans)', 'ui-sans-serif', 'sans-serif'],
      },

      fontSize: {
        '2xs': ['0.6875rem', { lineHeight: '1rem' }],
      },

      borderRadius: {
        '4xl': '2rem',
        '5xl': '2.5rem',
      },

      boxShadow: {
        /* Base */
        card:       '0 2px 8px rgb(0 0 0 / 0.12), 0 1px 2px rgb(0 0 0 / 0.08)',
        'card-hover':'0 16px 48px -12px rgb(0 0 0 / 0.3), 0 4px 16px -4px rgb(0 0 0 / 0.12)',
        nav:        '0 1px 0 rgb(0 0 0 / 0.08), 0 8px 32px -20px rgb(0 0 0 / 0.5)',

        /* Brand violet */
        brand:      '0 10px 28px -8px rgb(124 58 237 / 0.6)',
        'brand-lg': '0 20px 48px -12px rgb(124 58 237 / 0.7)',

        /* Electric blue */
        'electric':    '0 10px 28px -8px rgb(59 130 246 / 0.6)',
        'electric-lg': '0 20px 48px -12px rgb(59 130 246 / 0.7)',

        /* Glow variants */
        'glow-violet': '0 0 24px rgb(124 58 237 / 0.45), 0 0 80px rgb(124 58 237 / 0.15)',
        'glow-blue':   '0 0 24px rgb(59 130 246 / 0.45), 0 0 80px rgb(59 130 246 / 0.15)',
        'glow-emerald':'0 0 24px rgb(16 185 129 / 0.45), 0 0 80px rgb(16 185 129 / 0.15)',
        'glow-amber':  '0 0 24px rgb(245 158 11 / 0.45), 0 0 80px rgb(245 158 11 / 0.15)',
        'glow-rose':   '0 0 24px rgb(244 63 94 / 0.45), 0 0 80px rgb(244 63 94 / 0.15)',
        'glow-sm':     '0 0 14px rgb(124 58 237 / 0.35)',
        'glow-md':     '0 0 32px rgb(124 58 237 / 0.4)',

        /* Premium composite */
        premium:    '0 24px 80px -16px rgb(124 58 237 / 0.4), 0 8px 32px -8px rgb(0 0 0 / 0.2)',
        'float':    '0 30px 80px -20px rgb(0 0 0 / 0.35)',

        /* Inner */
        'inner-glow':   'inset 0 0 30px rgb(124 58 237 / 0.12)',
        'inner-bright': 'inset 0 1px 0 rgb(255 255 255 / 0.08)',
      },

      backgroundImage: {
        'gradient-brand':    'linear-gradient(135deg, #7c3aed 0%, #2563eb 100%)',
        'gradient-violet':   'linear-gradient(135deg, #7c3aed 0%, #a78bfa 100%)',
        'gradient-aurora':   'linear-gradient(135deg, #7c3aed 0%, #6366f1 35%, #3b82f6 70%, #0ea5e9 100%)',
        'gradient-shimmer':  'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.12) 50%, transparent 100%)',
        'gradient-radial':   'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic':    'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
        'mesh-gradient':     'radial-gradient(at 40% 20%, #7c3aed22 0px, transparent 50%), radial-gradient(at 80% 0%, #2563eb22 0px, transparent 50%), radial-gradient(at 0% 50%, #7c3aed11 0px, transparent 50%)',
      },

      /*
       * Only the animations that a component actually uses.
       *
       * Thirteen others were declared here (float, floatSlow, spinSlow,
       * pulseRing, marquee, glow-pulse, shimmer, ping-slow, aurora-drift,
       * text-shimmer, particle-float, star-twinkle) with no `animate-*`
       * utility referencing any of them, and each was also duplicated as a
       * raw @keyframes block in globals.css. The globals.css copies of the
       * genuinely-used ones (aurora-drift, text-shimmer) are applied by
       * class there and remain; these config entries were dead either way.
       *
       * `animate-spin`, `animate-pulse` and `animate-ping` come from
       * Tailwind core, not from here.
       */
      keyframes: {
        'slide-shimmer': {
          '0%':   { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(300%)' },
        },
      },

      animation: {
        'slide-shimmer': 'slide-shimmer 2.5s linear infinite',
      },
    },
  },
  plugins: [],
};

export default config;
