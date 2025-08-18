import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#64748b",   // Dusty Blue
        ivory: "#fefce8",     // Ivory
        charcoal: "#0f172a"   // Deep Charcoal
      },
      borderRadius: { '2xl': '1rem' }
    }
  },
  plugins: []
};
export default config;
