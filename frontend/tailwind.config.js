/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        dark: {
          950: '#060911', // Deep dark backdrop
          900: '#0b0f19', // Main panel dark
          800: '#121826', // Container dark
          700: '#1a2336', // Border / Card hover dark
          600: '#25324d',
        },
        emeraldAccent: {
          300: '#6ee7b7',
          400: '#34d399',
          500: '#10b981', // Main Accent
          600: '#059669',
          700: '#047857',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        'glass': '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
        'glass-glow': '0 0 20px 2px rgba(16, 185, 129, 0.15)',
        'accent-glow': '0 0 15px 1px rgba(16, 185, 129, 0.4)',
      },
      borderWidth: {
        'glass': '1px',
      },
    },
  },
  plugins: [],
}
