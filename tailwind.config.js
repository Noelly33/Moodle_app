const palette = require('./src/shared/theme/palette');

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./App.{js,jsx,ts,tsx}",
    "./app/**/*.{js,jsx,ts,tsx}",
    "./src/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
    "./screens/**/*.{js,jsx,ts,tsx}",
  ],
  theme: {
    extend: {
      // Mismos colores que src/shared/theme/palette.js. Usar estos nombres en lugar de
      // gray-*, blue-*, red-*... para que toda la app comparta la misma paleta.
      colors: {
        primary: { DEFAULT: palette.primary, dark: palette.primaryDark, soft: palette.primarySoft },
        ink: palette.ink,
        muted: palette.muted,
        canvas: palette.canvas,
        surface: palette.surface,
        subtle: palette.subtle,
        line: { DEFAULT: palette.line, strong: palette.lineStrong },
        disabled: palette.disabled,
        'on-primary': palette.onPrimary,
        danger: { DEFAULT: palette.danger, soft: palette.dangerSoft, dark: palette.dangerDark },
        success: { DEFAULT: palette.success, soft: palette.successSoft, dark: palette.successDark },
        warning: { DEFAULT: palette.warning, soft: palette.warningSoft, dark: palette.warningDark },
        task: { DEFAULT: palette.task, soft: palette.taskSoft },
        forum: { DEFAULT: palette.forum, soft: palette.forumSoft },
        resource: { DEFAULT: palette.resource, soft: palette.resourceSoft },
      },
    },
  },
  plugins: [],
}
