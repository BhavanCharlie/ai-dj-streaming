/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Warm sunset palette
        'ember': '#ff6b35',
        'coral': '#f7931e',
        'rose': '#ff1493',
        'violet': '#8b5cf6',
        'indigo': '#4f46e5',
        
        // Background colors - white theme
        'midnight': '#f8f9fc',
        'charcoal': '#ffffff',
        'mist': '#1a1a2e',
        
        // Semantic colors
        'success': '#10b981',
        'warning': '#f59e0b',
        'danger': '#ef4444',
        'info': '#06b6d4',
        
        // Legacy compatibility
        'ai-purple': '#8b5cf6',
        'ai-pink': '#ff1493',
        'ai-cyan': '#06b6d4',
        'ai-green': '#10b981',
        'ai-orange': '#f97316',
        'ai-red': '#ef4444',
      },
      fontFamily: {
        'display': ['Sora', 'Outfit', 'system-ui', 'sans-serif'],
        'body': ['DM Sans', 'system-ui', 'sans-serif'],
        'mono': ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
      animation: {
        'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
        'float': 'float 4s ease-in-out infinite',
        'spin-slow': 'spin 8s linear infinite',
        'spin-medium': 'spin 3s linear infinite',
        'shimmer': 'shimmer 2s infinite',
        'heartbeat': 'heartbeat 1s ease-in-out infinite',
      },
      keyframes: {
        'pulse-glow': {
          '0%, 100%': { opacity: '1', boxShadow: '0 0 20px currentColor' },
          '50%': { opacity: '0.7', boxShadow: '0 0 40px currentColor' },
        },
        'float': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        'shimmer': {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
        'heartbeat': {
          '0%, 100%': { transform: 'scale(1)' },
          '15%': { transform: 'scale(1.15)' },
          '30%': { transform: 'scale(1)' },
          '45%': { transform: 'scale(1.08)' },
        },
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic': 'conic-gradient(var(--tw-gradient-stops))',
        'gradient-warm': 'linear-gradient(135deg, #ff6b35, #ff1493, #8b5cf6)',
        'gradient-sunset': 'linear-gradient(135deg, #f7931e, #ff6b35, #ff1493)',
      },
      boxShadow: {
        'glow-ember': '0 0 20px rgba(255, 107, 53, 0.4), 0 0 60px rgba(255, 107, 53, 0.2)',
        'glow-violet': '0 0 20px rgba(139, 92, 246, 0.4), 0 0 60px rgba(139, 92, 246, 0.2)',
        'glow-rose': '0 0 20px rgba(255, 20, 147, 0.4), 0 0 60px rgba(255, 20, 147, 0.2)',
        'glow-success': '0 0 20px rgba(16, 185, 129, 0.4), 0 0 40px rgba(16, 185, 129, 0.2)',
        'depth': '0 10px 40px -12px rgba(0, 0, 0, 0.4)',
        'depth-lg': '0 20px 60px -12px rgba(0, 0, 0, 0.5)',
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
        '4xl': '2rem',
      },
      spacing: {
        '18': '4.5rem',
        '22': '5.5rem',
      },
    },
  },
  plugins: [],
}
