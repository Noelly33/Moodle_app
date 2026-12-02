/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./App.{js,jsx,ts,tsx}",
    "./app/**/*.{js,jsx,ts,tsx}",
    "./src/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
    "./screens/**/*.{js,jsx,ts,tsx}",
  ],
  // Las clases de Tailwind se usan solo para espaciado, tamaños y tipografía.
  // Los colores salen del tema activo (claro u oscuro) con useTheme(): ver src/shared/theme/.
  theme: {
    extend: {},
  },
  plugins: [],
}
