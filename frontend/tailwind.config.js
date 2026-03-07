export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Space Grotesk"', 'ui-sans-serif', 'system-ui', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'sans-serif'],
        display: ['"Bricolage Grotesque"', '"Space Grotesk"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      colors: {
        cream: '#F5F3C1',
        dark: '#1A1A1A',
        accent: '#FF6B35',
        'accent-light': '#FFB347',
        'border-gray': '#E0DDB4',
        'heirlock-yellow': '#FFFACD',
        'heirlock-pink': '#FFB3BA',
        'heirlock-green': '#BAFFC9',
        'heirlock-blue': '#BAE1FF',
        'heirlock-red': '#FF6961',
        black: '#000000',
        primary: '#3b82f6', // Brighter blue
        secondary: '#0a0c10', // Slightly darker bg
        'card-bg': '#11161d', // Slightly darker card
        'dark-bg': '#0a0c10',
        'dark-card': '#11161d',
        gh: '#21262d', // GitHub-like border
        'muted-text': '#8b949e',
      },
      animation: {
        marquee: 'marquee 25s linear infinite',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
    },
  },
  plugins: [],
}
