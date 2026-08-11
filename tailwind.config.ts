import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#f0f5ff",
          100: "#dbe6fe",
          500: "#3b5bfd",
          600: "#2f47e0",
          700: "#2536b3"
        }
      }
    }
  },
  plugins: []
};

export default config;
