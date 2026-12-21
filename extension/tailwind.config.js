/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx,html}"],
  theme: {
    extend: {
      colors: {
        layz: {
          bg: "#070B14",
          surface: "#0F1629",
          border: "#1E293B",
          accent: "#38BDF8",
          glow: "#818CF8",
        },
      },
    },
  },
  plugins: [],
};
