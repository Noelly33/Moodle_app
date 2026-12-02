import type { ThemeColors } from './ThemeProvider';

export { useTheme, type ThemeColors } from './ThemeProvider';

/** Color de etiqueta y franja según el tipo de módulo de Moodle (assign, forum, resource...). */
export function getModuleColors(colors: ThemeColors, type?: string) {
  switch (type) {
    case 'assign':
      return { bg: colors.taskSoft, text: colors.task };
    case 'forum':
      return { bg: colors.forumSoft, text: colors.forum };
    case 'resource':
      return { bg: colors.resourceSoft, text: colors.resource };
    case 'course':
      return { bg: colors.primarySoft, text: colors.primaryStrong };
    default:
      return { bg: colors.subtle, text: colors.muted };
  }
}

/** Estilo base de las tarjetas: fondo, borde y sombra suave. */
export function cardStyle(colors: ThemeColors) {
  return {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 12,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  };
}

/** Opciones de encabezado para los Stack de expo-router. */
export function headerOptions(colors: ThemeColors) {
  return {
    headerStyle: { backgroundColor: colors.headerBg },
    headerTintColor: colors.headerText,
    headerShadowVisible: false,
    contentStyle: { backgroundColor: colors.canvas },
  };
}
