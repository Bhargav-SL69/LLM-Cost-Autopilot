/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{html,ts}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        surface: {
          950: "#05060a",
          900: "#0a0d14",
          800: "#11151f",
          700: "#1a2030",
          600: "#2a3347",
        },
        accent: {
          DEFAULT: "#7c5cff",
          glow: "#9f87ff",
        },
      },
      boxShadow: {
        glass: "0 8px 32px 0 rgba(0, 0, 0, 0.37)",
      },
      backdropBlur: {
        xs: "2px",
      },
    },
  },
  plugins: [],
};
