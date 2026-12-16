/** @type {import('tailwindcss').Config} */
module.exports = {
    content: ['./index.html', './js/**/*.js'],
    theme: {
        extend: {
            colors: {
                forest: {
                    50: '#f2f7f4',
                    100: '#e0ede6',
                    200: '#c2dacd',
                    600: '#26533e',
                    700: '#1f4433',
                    800: '#193629',
                    900: '#12261d',
                    950: '#0a1610',
                },
                ivory: {
                    50: '#fcfbf8',
                    100: '#f7f4ec',
                    200: '#ede6d6',
                    300: '#dfd4bc',
                },
                terracotta: {
                    400: '#e07b52',
                    500: '#c4623a',
                    600: '#a94f2b',
                    700: '#8a3e20',
                },
                whatsapp: {
                    500: '#147a3a',
                    600: '#10632f',
                },
            },
            fontFamily: {
                serif: ['"Playfair Display"', 'Georgia', 'serif'],
                sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
            },
        },
    },
    plugins: [],
};
