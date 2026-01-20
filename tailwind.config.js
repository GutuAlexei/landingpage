/** @type {import('tailwindcss').Config} */
export default {
    content: ['./src/**/*.{html,js,svelte,ts}'],
    theme: {
        extend: {
            colors: {
                navy: {
                    DEFAULT: '#0F172A',
                    dark: '#020617'
                },
                slate: {
                    DEFAULT: '#1E293B',
                    light: '#E2E8F0',
                    muted: '#CBD5F5'
                },
                blue: {
                    trust: '#2563EB'
                }
            },
            fontFamily: {
                sans: ['Inter', 'system-ui', 'sans-serif']
            }
        }
    },
    plugins: []
};
