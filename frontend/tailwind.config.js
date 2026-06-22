/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        parchment: '#FAF8F5',
        ink: '#26302C',
        pine: {
          50: '#E9F2EE',
          100: '#D3E5DD',
          400: '#2F8F75',
          500: '#1F6F5C',
          600: '#185A4A',
          700: '#124538',
        },
        amber: {
          50: '#FCF1DC',
          100: '#FAE6BC',
          400: '#EFAE4F',
          500: '#E8A33D',
          600: '#C8842A',
        },
        clay: {
          50: '#FBEAE6',
          100: '#F5D2CA',
          400: '#D4715D',
          500: '#C75C4A',
          600: '#A8483A',
        },
        sand: {
          200: '#EFEAE0',
          300: '#E7E2D9',
        },
      },
      fontFamily: {
        display: ['"Fraunces"', 'serif'],
        body: ['"Inter"', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        xl2: '1.25rem',
      },
      boxShadow: {
        soft: '0 2px 12px -2px rgba(38, 48, 44, 0.08)',
        card: '0 4px 24px -6px rgba(38, 48, 44, 0.12)',
      },
    },
  },
  plugins: [],
};
