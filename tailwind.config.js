/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                // Main Backgrounds
                background: '#1E1E1E', // Page bg
                surface: '#2A2A2A',    // Card bg
                'surface-hover': '#3A3A3A', // Card hover / inner elements

                // Text
                'text-primary': '#F5F1E8',
                'text-secondary': '#A0A0A0',

                // Borders/Dividers
                border: '#3A3A3A',

                // Accents
                primary: '#E07856', // Terracotta
                'primary-hover': '#F28B6A',
                secondary: '#0047AB', // Royal Blue

                // Contextual
                success: '#7FD98E',
                warning: '#F39C12',
                error: '#E74C3C',
            },
            fontFamily: {
                garamond: ['"EB Garamond"', 'serif'],
                inter: ['"Inter"', 'sans-serif'],
            },
            boxShadow: {
                'card': '0 4px 12px rgba(0,0,0,0.3)',
                'card-hover': '0 8px 24px rgba(0,0,0,0.4)',
                'modal': '0 24px 48px rgba(0,0,0,0.5)',
                'toast': '0 8px 16px rgba(0,0,0,0.4)',
            },
            // Safely extending transition properties if needed, usually default is fine
        },
    },
    plugins: [],
}
