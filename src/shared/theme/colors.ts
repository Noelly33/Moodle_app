import palette from './palette';

/**
 * Colores para estilos JS (style={{ ... }}, props `color` de íconos, etc.).
 * Los valores vienen de palette.js; en clases de NativeWind usar los nombres de tailwind.config.js.
 */
export const colors = palette;

/** Etiqueta de color por tipo de módulo de Moodle (assign, forum, resource...). */
export const moduleColors: Record<string, { bg: string; text: string }> = {
  assign: { bg: palette.taskSoft, text: palette.task },
  forum: { bg: palette.forumSoft, text: palette.forum },
  resource: { bg: palette.resourceSoft, text: palette.resource },
  course: { bg: palette.primarySoft, text: palette.primaryDark },
  default: { bg: palette.subtle, text: palette.muted },
};

/** Sombra suave de las tarjetas. */
export const cardShadow = {
  shadowColor: palette.shadow,
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.08,
  shadowRadius: 4,
  elevation: 2,
};

export const headerOptions = {
  headerStyle: { backgroundColor: palette.primary },
  headerTintColor: palette.onPrimary,
  headerShadowVisible: false,
};
