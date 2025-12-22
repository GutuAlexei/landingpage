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
                    light: '#334155',
                    muted: '#94A3B8'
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
