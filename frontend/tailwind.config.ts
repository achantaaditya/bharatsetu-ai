import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        bharat: {
          navy: "#0a192f",
          blue: "#0f2b5c",
          royal: "#1e3a8a",
          sky: "#0284c7",
          saffron: "#ea580c",
          saffronLight: "#fff7ed",
          green: "#15803d",
          greenLight: "#f0fdf4",
          gold: "#d97706",
          dark: "#0b132b",
          light: "#f8fafc"
        }
      },
      fontFamily: {
        sans: ["var(--font-geist-sans)", "system-ui", "sans-serif"],
      }
    },
  },
  plugins: [],
};
export default config;
