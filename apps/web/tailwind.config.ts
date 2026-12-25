/** @type {import('tailwindcss').Config} */
const config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-plus-jakarta)", "system-ui", "sans-serif"],
      },
      colors: {
        canvas: "#ECEEF3",
        ink: "#141519",
        violetAccent: "#9D7BFF",
        violetSoft: "#C4B5FD",
        critical: "#F43F5E",
      },
      boxShadow: {
        card: "0 10px 30px -12px rgba(20, 21, 25, 0.06)",
        float: "0 14px 34px -10px rgba(20, 21, 25, 0.12)",
        violetGlow: "0 14px 28px -8px rgba(139, 92, 246, 0.42)",
      },
    },
  },
  plugins: [],
};

export default config;
