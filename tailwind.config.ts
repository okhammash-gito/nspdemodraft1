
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
			padding: '2rem',
			screens: {
				'2xl': '1400px'
			}
		},
		extend: {
			fontFamily: {
				sans: ['Interstate', 'Calibri', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Helvetica Neue', 'Arial', 'sans-serif'],
				mono: ['JetBrains Mono', 'ui-monospace', 'monospace'],
				'interstate': ['Interstate', 'Calibri', 'system-ui', 'sans-serif'],
				'calibri': ['Calibri', 'system-ui', 'sans-serif'],
			},
			colors: {
				border: 'hsl(var(--border))',
				input: 'hsl(var(--input))',
				ring: 'hsl(var(--ring))',
				background: 'hsl(var(--background))',
				foreground: 'hsl(var(--foreground))',
				nsp: {
					// Primary Blues from brand guide
					'dark-blue': '#084272',     // C100 M68 Y8 K52
					'main-blue': '#005FAA',     // C92 M68 Y0 K0  
					'bright-blue': '#00A3D8',   // C73 M16 Y0 K0
					'light-blue': '#E5F5FA',    // C27 M4 Y1 K1
					
					// Secondary Colors
					'green-dark': '#58A618',    // C67 M0 Y98 K0
					'green-light': '#84C344',   // C53 M0 Y96 K0
					'yellow': '#F2D450',         // C7 M17 Y100 K0
					'yellow-light': '#FFFFCC',   // C2 M0 Y30 K0
					
					// Grays
					'gray-dark': '#414042',
					'gray-medium': '#6B6B6D',
					'gray-light': '#D2D2D2',
					
					// Email specific blues
					'email-blue': '#EEF6FA',
					'web-blue': '#E8F4F9',
					'factsheet-blue': '#D7EDFA',
				},
				primary: {
					DEFAULT: 'hsl(var(--primary))',
					foreground: 'hsl(var(--primary-foreground))'
				},
				secondary: {
					DEFAULT: 'hsl(var(--secondary))',
					foreground: 'hsl(var(--secondary-foreground))'
				},
				destructive: {
					DEFAULT: 'hsl(var(--destructive))',
					foreground: 'hsl(var(--destructive-foreground))'
				},
				muted: {
					DEFAULT: 'hsl(var(--muted))',
					foreground: 'hsl(var(--muted-foreground))'
				},
				accent: {
					DEFAULT: 'hsl(var(--accent))',
					foreground: 'hsl(var(--accent-foreground))'
				},
				popover: {
					DEFAULT: 'hsl(var(--popover))',
					foreground: 'hsl(var(--popover-foreground))'
				},
				card: {
					DEFAULT: 'hsl(var(--card))',
					foreground: 'hsl(var(--card-foreground))'
				},
				sidebar: {
					DEFAULT: 'hsl(var(--sidebar-background))',
					foreground: 'hsl(var(--sidebar-foreground))',
					primary: 'hsl(var(--sidebar-primary))',
					'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
					accent: 'hsl(var(--sidebar-accent))',
					'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
					border: 'hsl(var(--sidebar-border))',
					ring: 'hsl(var(--sidebar-ring))'
				}
			},
			borderRadius: {
				lg: 'var(--radius)',
				md: 'calc(var(--radius) - 2px)',
				sm: 'calc(var(--radius) - 4px)',
				xl: '0.75rem',
				'2xl': '1rem',
			},
			boxShadow: {
				'soft': '0 2px 8px rgba(0,0,0,0.05)',
				'medium': '0 4px 16px rgba(0,0,0,0.1)',
				'strong': '0 8px 32px rgba(0,0,0,0.15)',
			},
			keyframes: {
				'accordion-down': {
					from: { height: '0' },
					to: { height: 'var(--radix-accordion-content-height)' }
				},
				'accordion-up': {
					from: { height: 'var(--radix-accordion-content-height)' },
					to: { height: '0' }
				}
			},
			animation: {
				'accordion-down': 'accordion-down 0.2s ease-out',
				'accordion-up': 'accordion-up 0.2s ease-out'
			}
		}
	},
	plugins: [require("tailwindcss-animate")],
} satisfies Config;
