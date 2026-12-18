/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        page: 'var(--bg-page)',
        surface: 'var(--bg-surface)',
        'surface-elevated': 'var(--bg-surface-elevated)',
        'surface-muted': 'var(--bg-surface-muted)',
        
        // Brand & Accents
        primary: {
          DEFAULT: 'var(--accent-primary)',
          hover: 'var(--accent-primary-hover)',
        },
        accent: {
          cyan: 'var(--accent-cyan)',
          emerald: 'var(--accent-emerald)',
          amber: 'var(--accent-amber)',
          rose: 'var(--accent-rose)',
          indigo: 'var(--accent-indigo)',
        },

        // Legacy compatibility
        ink: 'var(--ink)',
        marigold: 'var(--marigold)',
        peacock: 'var(--peacock)',
        chalk: 'var(--chalk)',
        paper: 'var(--paper)',
        gulal: 'var(--gulal)',
        sage: 'var(--sage)',
        'ink-night': 'var(--ink-night)',
        'status-completed': 'var(--status-completed)',
      },
      fontFamily: {
        display: ['var(--font-display)'],
        body: ['var(--font-body)'],
        sans: ['var(--font-body)'],
      },
      borderRadius: {
        sm: '8px',
        DEFAULT: '12px',
        md: '14px',
        lg: '18px',
        xl: '22px',
        '2xl': '26px',
        '3xl': '30px',
        '4xl': '38px',
        squircle: '24%',
        control: 'var(--radius-control)',
        notice: 'var(--radius-notice)',
        sheet: 'var(--radius-sheet)',
      },
      boxShadow: {
        card: 'var(--shadow-card)',
        elevated: 'var(--shadow-elevated)',
        glow: 'var(--shadow-glow)',
        glass: 'var(--shadow-glass)',
        notice: 'var(--shadow-notice)',
        'notice-hover': 'var(--shadow-notice-hover)',
        sheet: 'var(--shadow-sheet)',
        control: 'var(--shadow-control)',
      },
      maxWidth: {
        prose: '68ch',
        container: '1280px',
      },
      letterSpacing: {
        tightest: '-0.03em',
      },
      lineHeight: {
        display: '1.05',
        body: '1.6',
      },
    },
  },
  plugins: [],
};
