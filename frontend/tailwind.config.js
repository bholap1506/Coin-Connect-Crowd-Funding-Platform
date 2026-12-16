/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#0f1b2d",
        paper: "#f3f5f7",
        tide: { DEFAULT: "#0b6e6a", dark: "#08524f", light: "#d9eeec" },
        saffron: { DEFAULT: "#e8a33d", dark: "#a86a0c", light: "#fbefd9" },
        rule: "#d3dae1",
        danger: { DEFAULT: "#b3261e", light: "#fbe9e7" },
      },
      fontFamily: {
        display: ['"Bricolage Grotesque"', "system-ui", "sans-serif"],
        sans: ['"Instrument Sans"', "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
