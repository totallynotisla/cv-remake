import type { Config } from "tailwindcss";

export default {
    darkMode: ["class"],
    content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
    theme: {
        extend: {
            screens: {
                tablet: {
                    max: "768px",
                },
                phone: {
                    max: "640px",
                },
            },
            colors: {
                background: "hsl(var(--background))",
                foreground: "hsl(var(--foreground))",
                card: {
                    DEFAULT: "hsl(var(--card))",
                    foreground: "hsl(var(--card-foreground))",
                },
                popover: {
                    DEFAULT: "hsl(var(--popover))",
                    foreground: "hsl(var(--popover-foreground))",
                },
                primary: {
                    DEFAULT: "hsl(var(--primary))",
                    foreground: "hsl(var(--primary-foreground))",
                },
                secondary: {
                    DEFAULT: "hsl(var(--secondary))",
                    foreground: "hsl(var(--secondary-foreground))",
                },
                muted: {
                    DEFAULT: "hsl(var(--muted))",
                    foreground: "hsl(var(--muted-foreground))",
                },
                accent: {
                    DEFAULT: "hsl(var(--accent))",
                    foreground: "hsl(var(--accent-foreground))",
                },
                destructive: {
                    DEFAULT: "hsl(var(--destructive))",
                    foreground: "hsl(var(--destructive-foreground))",
                },
                border: "hsl(var(--border))",
                input: "hsl(var(--input))",
                ring: "hsl(var(--ring))",
                chart: {
                    "1": "hsl(var(--chart-1))",
                    "2": "hsl(var(--chart-2))",
                    "3": "hsl(var(--chart-3))",
                    "4": "hsl(var(--chart-4))",
                    "5": "hsl(var(--chart-5))",
                },
                "acid-lime": "#ebff00",
                obsidian: "#080707",
                "pure-black": "#000000",
                "bone-white": "#ffffff",
                fog: "#c8c8c8",
                slate: "#383838",
            },
            fontSize: {
                caption: ["10px", { lineHeight: "1", letterSpacing: "0.86px" }],
                body: ["16px", { lineHeight: "1.4" }],
                subheading: ["18px", { lineHeight: "1.4", letterSpacing: "-0.9px" }],
                "heading-sm": ["32px", { lineHeight: "1", letterSpacing: "1.344px" }],
                heading: ["48px", { lineHeight: "1", letterSpacing: "2.016px" }],
            },
            borderRadius: {
                lg: "var(--radius)",
                md: "calc(var(--radius) - 2px)",
                sm: "calc(var(--radius) - 4px)",
                ui: "4px",
                image: "24px",
                pill: "72px",
                "pill-lg": "84px",
            },
            spacing: {
                "4": "4px",
                "8": "8px",
                "10": "10px",
                "16": "16px",
                "20": "20px",
                "24": "24px",
                "48": "48px",
                "80": "80px",
                "100": "100px",
            },
            fontFamily: {
                display: ["var(--font-display)"],
                mono: ["var(--font-mono)"],
                sans: ["var(--font-sans)"],
                button: ["var(--font-button)"],
            },
        },
    },
    plugins: [require("tailwindcss-animate")],
} satisfies Config;
