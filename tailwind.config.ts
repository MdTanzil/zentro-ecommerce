import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: {
          50: "#FFF3EB", 100: "#FFE7D6", 200: "#FFCDA8", 300: "#FFAD66",
          400: "#FB984E", 500: "#FA8232", 600: "#DE732C", 700: "#C26124",
          800: "#9E4F1D", 900: "#7A3D16",
        },
        secondary: {
          50: "#EBF7FE", 100: "#D6EFFD", 200: "#A9DDFB", 300: "#66C2F7",
          400: "#47B2F5", 500: "#2DA5F3", 600: "#1B6391", 700: "#124261",
          800: "#0C2E44", 900: "#081F2E",
        },
        ink: {
          900: "#191C1F", 800: "#303639", 700: "#475156", 600: "#5F6C72",
          500: "#77878F", 400: "#929FA5", 300: "#ADB7BC", 200: "#C9D2D6",
          100: "#E4E7E9", 50: "#F2F4F5",
        },
        success: { 500: "#2DB224", 50: "#EAF7E9" },
        warning: { 500: "#EBC80C", 50: "#FDF6E3" },
        danger: { 500: "#EE5858", 50: "#FDECEC" },
      },
      fontFamily: { sans: ["var(--font-public-sans)", "system-ui", "sans-serif"] },
      maxWidth: { container: "1320px" },
      boxShadow: {
        dropdown: "0 12px 32px rgba(25,28,31,.14)",
        card: "0 8px 24px rgba(25,28,31,.10)",
      },
    },
  },
  plugins: [],
};
export default config;
