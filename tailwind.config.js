/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#0B2A45',
          50: '#EEF4FA',
          100: '#D4E4F2',
          200: '#A9C8E4',
          300: '#74A6D3',
          400: '#3D81BD',
          500: '#1D5E96',
          600: '#124673',
          700: '#0E375B',
          800: '#0B2A45',
          900: '#071C2F',
          950: '#04121F',
        },
        teal: {
          DEFAULT: '#18C6B8',
          50: '#EAFCFA',
          100: '#CCF7F3',
          200: '#99EFE7',
          300: '#6FE7D8',
          400: '#36D7C8',
          500: '#18C6B8',
          600: '#109E93',
          700: '#107E76',
          800: '#11635E',
          900: '#13524E',
        },
        aqua: {
          DEFAULT: '#6FE7D8',
          light: '#A5F3E9',
          dark: '#35D5C2',
        },
        brandBlue: {
          DEFAULT: '#087EBD',
          dark: '#066497',
          light: '#299CD8',
        },
        accent: {
          DEFAULT: '#FFB800',
          light: '#FFD04D',
          dark: '#D99B00',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        heading: ['Poppins', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 10px 30px -10px rgba(11, 42, 69, 0.08)',
        card: '0 4px 20px -2px rgba(11, 42, 69, 0.06)',
        glow: '0 10px 30px -5px rgba(24, 198, 184, 0.25)',
      },
    },
  },
  plugins: [],
};
