import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
  ],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      gridTemplateColumns: {
        '20': 'repeat(20, minmax(0, 1fr))',
      },
      gridTemplateRows: {
        '20': 'repeat(20, minmax(0, 1fr))',
      },
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        sidebar: {
          DEFAULT: "hsl(var(--sidebar-background))",
          foreground: "hsl(var(--sidebar-foreground))",
          primary: "hsl(var(--sidebar-primary))",
          "primary-foreground": "hsl(var(--sidebar-primary-foreground))",
          accent: "hsl(var(--sidebar-accent))",
          "accent-foreground": "hsl(var(--sidebar-accent-foreground))",
          border: "hsl(var(--sidebar-border))",
          ring: "hsl(var(--sidebar-ring))",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "scan": {
          '0%': { transform: 'translateY(-10%)' },
          '100%': { transform: 'translateY(100%)' },
        },
        "pulse-glow": {
          '0%, 100%': { transform: 'scale(1)', boxShadow: '0 0 20px 5px rgba(0, 255, 255, 0.3)' },
          '50%': { transform: 'scale(1.05)', boxShadow: '0 0 30px 10px rgba(0, 255, 255, 0.5)' },
        },
        "particle-orbit-1": {
          '0%': { transform: 'rotate(0deg) translateX(60px) rotate(0deg) scale(1)' },
          '100%': { transform: 'rotate(360deg) translateX(60px) rotate(-360deg) scale(1.2)' },
        },
        "particle-orbit-2": {
          '0%': { transform: 'rotate(120deg) translateX(80px) rotate(-120deg) scale(1)' },
          '100%': { transform: 'rotate(480deg) translateX(80px) rotate(-480deg) scale(0.8)' },
        },
        "particle-orbit-3": {
          '0%': { transform: 'rotate(240deg) translateX(70px) rotate(-240deg) scale(0.9)' },
          '100%': { transform: 'rotate(600deg) translateX(70px) rotate(-600deg) scale(1.1)' },
        },
        "particle-orbit-4": {
          '0%': { transform: 'rotate(60deg) translateX(95px) rotate(-60deg) scale(0.8)' },
          '100%': { transform: 'rotate(420deg) translateX(95px) rotate(-420deg) scale(1.3)' },
        },
        "glimmer": {
          '0%': { transform: 'translateX(-100%) skewX(-20deg)' },
          '100%': { transform: 'translateX(200%) skewX(-20deg)' },
        },
        "biometric-scan": {
          '0%': { transform: 'scale(0.2)', opacity: '1' },
          '100%': { transform: 'scale(1.2)', opacity: '0' },
        },
        "data-stream": {
          '0%': { transform: 'translateY(0)' },
          '100%': { transform: 'translateY(-50%)' },
        },
        "tourist-path": {
          '0%': { transform: 'translate(10%, 80%) scale(1)' },
          '25%': { transform: 'translate(30%, 20%) scale(1.1)' },
          '50%': { transform: 'translate(60%, 55%) scale(1)' },
          '75%': { transform: 'translate(80%, 30%) scale(1.1)' },
          '100%': { transform: 'translate(10%, 80%) scale(1)' },
        },
        "danger-pulse": {
          '0%, 100%': { transform: 'scale(1)', opacity: '0.3' },
          '50%': { transform: 'scale(1.05)', opacity: '0.4' },
        },
        "danger-alert": {
          '0%, 34%, 66%, 100%': { opacity: '0', transform: 'translateY(10px) scale(0.95)' },
          '35%, 65%': { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        "sos-progress": {
          'from': { strokeDashoffset: '282.7' },
          'to': { strokeDashoffset: '0' },
        },
        "sos-pulse-idle": {
          '0%, 100%': { transform: 'scale(1)', boxShadow: '0 0 0 0 rgba(239, 68, 68, 0.4)' },
          '50%': { transform: 'scale(1.05)', boxShadow: '0 0 20px 10px rgba(239, 68, 68, 0)' },
        },
        "ripple": {
            '0%': { transform: 'scale(0.8)', opacity: '1' },
            '100%': { transform: 'scale(2.0)', opacity: '0' },
        }
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "qr-scan": "scan 2.5s ease-in-out infinite alternate",
        "pulse-glow": "pulse-glow 4s ease-in-out infinite",
        "particle-1": "particle-orbit-1 8s linear infinite",
        "particle-2": "particle-orbit-2 10s linear infinite",
        "particle-3": "particle-orbit-3 12s linear infinite",
        "particle-4": "particle-orbit-4 9s linear infinite",
        "glimmer": "glimmer 3s ease-in-out infinite",
        "biometric-scan": "biometric-scan 2s ease-out infinite",
        "data-stream": "data-stream 20s linear infinite",
        "tourist-path": "tourist-path 10s ease-in-out infinite",
        "danger-pulse": "danger-pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "danger-alert": "danger-alert 10s ease-in-out infinite",
        "sos-pulse-idle": "sos-pulse-idle 3s infinite",
        "ripple": "ripple 1s ease-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config;