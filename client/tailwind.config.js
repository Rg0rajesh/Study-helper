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
        accent: '#5B4FE9',
        accent2: '#EA6C4D',
        card: {
          1: '#5B4FE9',
          2: '#0D9488',
          3: '#EA6C4D',
          4: '#2563A6',
        },
        status: {
          new: '#6366F1',
          reviewing: '#F59E0B',
          mastered: '#0D9488',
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
