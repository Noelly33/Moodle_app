/**
 * Paletas de la app (modo claro y modo oscuro). Es la ÚNICA fuente de colores.
 *
 * Los componentes no importan este archivo: leen los colores del tema activo con
 *   const { colors } = useTheme();
 * Las dos paletas tienen las mismas claves, así cada componente funciona en ambos modos.
 *
 * Convención de nombres:
 *   xxx       color principal (fondo de botón, ícono, texto destacado)
 *   xxxSoft   fondo suave para etiquetas o avisos de ese color
 *   xxxStrong texto que va encima de xxxSoft
 */
export const light = {
  // Marca
  primary: '#2160C4', // botones, enlaces, fechas
  primarySoft: '#DBEAFE', // chips y elementos seleccionados
  primaryStrong: '#1A4E9F',
  onPrimary: '#FFFFFF', // texto e íconos sobre primary / danger / success

  // Encabezado de las pantallas
  headerBg: '#2160C4',
  headerText: '#FFFFFF',

  // Texto
  ink: '#1F2937', // texto principal y títulos
  muted: '#6B7280', // texto secundario, metadatos, íconos neutros

  // Superficies y bordes
  canvas: '#F9FAFB', // fondo de las pantallas
  surface: '#FFFFFF', // tarjetas y menú
  subtle: '#F3F4F6', // fondos internos (cajas de respuesta, chips neutros)
  line: '#E5E7EB', // bordes de tarjetas y separadores
  lineStrong: '#D1D5DB', // bordes de campos de texto y botones secundarios
  disabled: '#9CA3AF', // botones deshabilitados
  shadow: '#000000',

  // Estados
  danger: '#DC2626', // errores y actividades vencidas
  dangerSoft: '#FEE2E2',
  dangerStrong: '#B91C1C',
  success: '#16A34A',
  successSoft: '#DCFCE7',
  successStrong: '#15803D',
  warning: '#B45309',
  warningSoft: '#FEF3C7',
  warningStrong: '#92400E',

  // Tipos de actividad
  task: '#B45309', // tarea: ámbar
  taskSoft: '#FEF3C7',
  forum: '#6D28D9', // foro: violeta
  forumSoft: '#EDE9FE',
  resource: '#0F766E', // recurso: verde azulado
  resourceSoft: '#CCFBF1',
};

/** @type {typeof light} */
export const dark = {
  primary: '#60A5FA',
  primarySoft: '#1E3A5F',
  primaryStrong: '#BFDBFE',
  onPrimary: '#0F172A',

  headerBg: '#1E293B',
  headerText: '#F1F5F9',

  ink: '#F1F5F9',
  muted: '#94A3B8',

  canvas: '#0F172A',
  surface: '#1E293B',
  subtle: '#273449',
  line: '#334155',
  lineStrong: '#475569',
  disabled: '#475569',
  shadow: '#000000',

  danger: '#F87171',
  dangerSoft: '#4C1D1D',
  dangerStrong: '#FECACA',
  success: '#4ADE80',
  successSoft: '#14361F',
  successStrong: '#BBF7D0',
  warning: '#FBBF24',
  warningSoft: '#422C0A',
  warningStrong: '#FDE68A',

  task: '#FBBF24',
  taskSoft: '#422C0A',
  forum: '#C4B5FD',
  forumSoft: '#2E2250',
  resource: '#5EEAD4',
  resourceSoft: '#123B38',
};
