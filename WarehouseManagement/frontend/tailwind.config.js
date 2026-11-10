/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Bảng màu 10 sắc thái Forest Emerald / Teal & Mint chuẩn Coolors
        forest: {
          50: '#F0FAF5',  // Trắng ngọc dịu cho background & hover
          100: '#99E2B4', // #1 Mint tươi sáng
          200: '#88D4AB', // #2 Mint mềm mại
          300: '#78C6A3', // #3 Mint trung tính
          400: '#67B99A', // #4 Sage dịu mắt
          500: '#56AB91', // #5 Muted Sea Green
          600: '#469D89', // #6 Jade thanh lịch
          700: '#358F80', // #7 Medium Pine
          800: '#248277', // #8 Teal Pine chủ đạo
          900: '#14746F', // #9 Deep Emerald
          950: '#036666', // #10 Deep Forest Spruce
        },
        cosmetic: {
          50: '#F0FAF5',
          100: '#99E2B4',
          200: '#88D4AB',
          300: '#78C6A3',
          400: '#67B99A',
          500: '#56AB91',
          600: '#469D89',
          700: '#358F80',
          800: '#248277',
          900: '#14746F',
          950: '#036666',
        },
        gold: {
          50: '#fffbeb',
          100: '#fef3c7',
          200: '#fde68a',
          300: '#fcd34d',
          400: '#fbbf24',
          500: '#f59e0b',
          600: '#d97706',
          700: '#b45309',
          800: '#92400e',
          900: '#78350f',
        }
      }
    },
  },
  plugins: [],
}
