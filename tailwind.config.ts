import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: { extend: { colors: { ink: "#08060F", violet: "#A855F7", lilac: "#C084FC" } } },
  plugins: []
};
export default config;
