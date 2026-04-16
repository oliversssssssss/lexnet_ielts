import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}'
  ],
  theme: {
    extend: {
      colors: {
        ink: '#14213d',
        slate: '#415a77',
        mist: '#edf2f4',
        accent: '#fca311'
      },
      boxShadow: {
        card: '0 18px 40px rgba(20, 33, 61, 0.08)'
      }
    }
  },
  plugins: []
};

export default config;
