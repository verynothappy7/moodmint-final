import type { Config } from "tailwindcss";

const config: Config = {
    content: [
        "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    theme: {
        extend: {
            colors: {
                background: "var(--background)",
                foreground: "var(--foreground)",
                // User Requested Dark Mode Palette
                mood: {
                    dark: '#121212',       // Main Background
                    card: '#1E1E1E',       // Card Background
                    input: '#333333',      // Input Fields / Borders
                    text: {
                        primary: '#FFFFFF',
                        secondary: '#B0B0B0',
                        off: '#E0E0E0'
                    }
                }
            },
            fontFamily: {
                sans: ['var(--font-geist-sans)'],
                mono: ['var(--font-geist-mono)'],
            },
        },
    },
    plugins: [],
};
export default config;
