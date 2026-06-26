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
          950: '#060813', // Deep indigo-tinted dark background
          900: '#0c0f1e', // Main panel dark
          800: '#13192b', // Container dark
          700: '#1c243c', // Border / Card hover dark
          600: '#263050',
        },
        indigoAccent: {
          300: '#a5b4fc', // Indigo 300
          400: '#818cf8', // Indigo 400
          500: '#6366f1', // Primary Indigo Accent
          600: '#4f46e5',
          700: '#4338ca',
        }
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        'glass': '0 8px 32px 0 rgba(0, 0, 0, 0.45)',
        'glass-glow': '0 0 20px 2px rgba(99, 102, 241, 0.12)',
        'accent-glow': '0 0 15px 1px rgba(99, 102, 241, 0.35)',
      },
      borderWidth: {
        'glass': '1px',
      },
    },
  },
  plugins: [],
}
