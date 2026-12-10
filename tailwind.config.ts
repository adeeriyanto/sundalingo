import type { Config } from "tailwindcss";
const config: Config = { content: ["./app/**/*.{js,ts,jsx,tsx}", "./components/**/*.{js,ts,jsx,tsx}"], theme: { extend: { colors: { forest: "#205C46", leaf: "#3D8B68", cream: "#F7F4E9", ink: "#20342B" }, boxShadow: { soft: "0 12px 36px rgba(32,92,70,.09)" } } }, plugins: [] };
export default config;