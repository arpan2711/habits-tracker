import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ["Fraunces", "Georgia", "serif"],
        body: ["Manrope", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      colors: {
        cream: {
          50: "#FBF7F0",
          100: "#F5EFE2",
          200: "#EDE3CD",
        },
        ink: {
          900: "#1F1B16",
          700: "#3F3830",
          500: "#6B6258",
          300: "#A89E91",
        },
      },
      boxShadow: {
        soft: "0 1px 2px rgba(31,27,22,0.04), 0 4px 16px rgba(31,27,22,0.06)",
        pop: "0 8px 32px rgba(31,27,22,0.12)",
      },
      keyframes: {
        pulseHold: {
          "0%, 100%": { transform: "scale(1)" },
          "50%": { transform: "scale(1.15)" },
        },
        fadeIn: {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "pulse-hold": "pulseHold 0.6s ease-in-out infinite",
        "fade-in": "fadeIn 0.18s ease-out",
      },
    },
  },
  plugins: [],
};

export default config;
