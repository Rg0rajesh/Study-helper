export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        board: {
          bg: '#000000',
          surface: '#0F0F0F',
          border: '#262626',
        },
        paper: {
          bg: '#FFFFFF',
          surface: '#FFFFFF',
          border: '#E5E5E5',
        },
        ink: '#0A0A0A',
        card: {
          1: '#4F46E5',
          2: '#0D9488',
          3: '#D97706',
          4: '#E11D48',
        },
        status: {
          new: '#6B7280',
          reviewing: '#F59E0B',
          mastered: '#10B981',
        },
      },
      fontFamily: {
        display: ['"IBM Plex Sans"', 'sans-serif'],
        body: ['"IBM Plex Sans"', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-400px 0' },
          '100%': { backgroundPosition: '400px 0' },
        },
      },
      animation: {
        shimmer: 'shimmer 1.6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
