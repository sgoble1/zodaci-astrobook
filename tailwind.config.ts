import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./pages/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: '1.25rem',
      screens: { sm: '40rem', md: '48rem', lg: '64rem', xl: '80rem', '2xl': '96rem' },
    },
    extend: {
      fontFamily: {
        display: ['Alfa Slab One', 'Rockwell', 'Georgia', 'serif'],
        script: ['Yellowtail', 'cursive'],
        label: ['Bebas Neue', 'Libre Franklin', 'sans-serif'],
        smallcaps: ['Libre Franklin', 'sans-serif'],
        sans: ['Libre Franklin', 'ui-sans-serif', 'system-ui', 'sans-serif'],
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
        gold: "hsl(var(--gold))",
        goldBright: "hsl(var(--gold-bright))",
        ink: "hsl(var(--ink))",
        vellum: "hsl(var(--vellum))",
        oxblood: "hsl(var(--oxblood))",
        created: "hsl(var(--created) / <alpha-value>)",
        candle: "hsl(var(--candle))",
        starlight: "hsl(var(--starlight))",
        midnight: "hsl(var(--midnight))",
        mystic: {
          indigo: "hsl(var(--mi-indigo) / <alpha-value>)",
          plum: "hsl(var(--mi-plum) / <alpha-value>)",
          teal: "hsl(var(--mi-teal) / <alpha-value>)",
          gold: "hsl(var(--mi-gold) / <alpha-value>)",
          rose: "hsl(var(--mi-rose) / <alpha-value>)",
          parchment: "hsl(var(--mi-parchment) / <alpha-value>)",
          ink: "hsl(var(--mi-ink) / <alpha-value>)",
        },
      },
      borderRadius: {
        "2xl": "var(--cut-plate)",
        xl: "var(--cut-card)",
        lg: "var(--cut-card)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": { from: { height: "0" }, to: { height: "var(--radix-accordion-content-height)" } },
        "accordion-up": { from: { height: "var(--radix-accordion-content-height)" }, to: { height: "0" } },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
      },
    },
  },
  // eslint-disable-next-line @typescript-eslint/no-require-imports -- the plugin is loaded in the form the stack expects
  plugins: [require("tailwindcss-animate")],
} satisfies Config;
