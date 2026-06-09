/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        inter: ['Inter', 'SF Pro Display', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
      },
      colors: {
        surface: {
          DEFAULT: 'rgba(255,255,255,0.04)',
          hover: 'rgba(255,255,255,0.07)',
          glass: 'rgba(255,255,255,0.06)',
          border: 'rgba(255,255,255,0.08)',
          border2: 'rgba(255,255,255,0.12)',
        },
        accent: {
          blue: '#3B82F6',
          green: '#10B981',
          orange: '#F59E0B',
          purple: '#8B5CF6',
          red: '#EF4444',
        },
      },
      backdropBlur: {
        xs: '2px',
        '3xl': '64px',
      },
      animation: {
        'float': 'float 6s ease-in-out infinite',
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'glow': 'glow 2s ease-in-out infinite alternate',
        'slide-up': 'slideUp 0.5s ease-out',
        'fade-in': 'fadeIn 0.6s ease-out',
        'count': 'count 1s ease-out',
        'shimmer': 'shimmer 2s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-20px)' },
        },
        glow: {
          'from': { boxShadow: '0 0 20px rgba(59, 130, 246, 0.2)' },
          'to': { boxShadow: '0 0 40px rgba(59, 130, 246, 0.5)' },
        },
        slideUp: {
          'from': { opacity: '0', transform: 'translateY(20px)' },
          'to': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          'from': { opacity: '0' },
          'to': { opacity: '1' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
      boxShadow: {
        'glass': '0 8px 32px rgba(0, 0, 0, 0.37)',
        'glass-lg': '0 25px 50px rgba(0, 0, 0, 0.5)',
        'blue-glow': '0 0 30px rgba(59, 130, 246, 0.3)',
        'green-glow': '0 0 30px rgba(16, 185, 129, 0.3)',
        'purple-glow': '0 0 30px rgba(139, 92, 246, 0.3)',
        'orange-glow': '0 0 30px rgba(245, 158, 11, 0.3)',
      },
    },
  },
  plugins: [],
}
