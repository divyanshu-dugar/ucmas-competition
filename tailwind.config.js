/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ucmas: {
          blue: "#1e3a8a",
          deep: "#0b1e52",
          red: "#dc2626",
          gold: "#facc15",
        },
      },
      fontFamily: {
        display: ["Poppins", "ui-sans-serif", "system-ui"],
        digit: ["'Roboto Mono'", "ui-monospace", "monospace"],
      },
      keyframes: {
        flashIn: {
          "0%": { opacity: "0", transform: "scale(0.85)" },
          "30%": { opacity: "1", transform: "scale(1.05)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
        pop: {
          "0%": { transform: "scale(0.6)", opacity: "0" },
          "60%": { transform: "scale(1.15)", opacity: "1" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
        floatY: {
          "0%,100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-6px)" },
        },
      },
      animation: {
        flashIn: "flashIn 120ms ease-out",
        pop: "pop 350ms cubic-bezier(.2,.9,.3,1.2)",
        floatY: "floatY 3s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
