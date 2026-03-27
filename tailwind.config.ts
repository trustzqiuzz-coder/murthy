/** @type {import('tailwindcss').Config} */
const config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx}',
    './components/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        'primary': '#1E3A8A',        // London Blue
        'accent': '#8B5CF6',         // Purple
        'background': '#F9FAFB',     // Light gray
        'card-bg': '#FFFFFF',        // White
        'text-primary': '#111827',   // Dark gray
        'text-secondary': '#6B7280', // Medium gray
        'status': {
          'weak': '#EF4444',         // Red
          'average': '#F59E0B',      // Orange
          'strong': '#10B981',       // Green
        },
        'neutral': {
          '50': '#F9FAFB',
          '100': '#F3F4F6',
          '200': '#E5E7EB',
          '300': '#D1D5DB',
          '400': '#9CA3AF',
          '500': '#6B7280',
          '600': '#4B5563',
          '700': '#374151',
          '800': '#1F2937',
          '900': '#111827',
        }
      },
      fontFamily: {
        'sans': ['Inter', 'system-ui', 'sans-serif'],
        'serif': ['Lora', 'serif'],
      },
      boxShadow: {
        'soft': '0 1px 3px rgba(0, 0, 0, 0.1)',
        'md': '0 4px 6px rgba(0, 0, 0, 0.1)',
        'lg': '0 10px 15px rgba(0, 0, 0, 0.1)',
        'glow': '0 0 20px rgba(139, 92, 246, 0.3)',
      },
      animation: {
        'lift': 'lift 0.3s ease-out',
        'fadeIn': 'fadeIn 0.3s ease-in',
      },
      keyframes: {
        'lift': {
          '0%': { transform: 'translateY(0)', boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)' },
          '100%': { transform: 'translateY(-4px)', boxShadow: '0 10px 15px rgba(0, 0, 0, 0.1)' },
        },
        'fadeIn': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        }
      }
    },
  },
  plugins: [],
}
export default config
