/**
 * Centralized UI copy constants.
 * All user-facing Spanish strings live here for single-source-of-truth maintenance.
 */
export const UI = {
  APP_VERSION: "v1.0.0",
  HEADER_TAGLINE: "REPRODUCTOR DE BUCLES DE VIDEO",
  LABEL_URL: "URL DE YOUTUBE",
  PLACEHOLDER_URL: "Pega el enlace de YouTube aquí...",
  EMPTY_STATE: "Ingresa una URL válida para comenzar",
  LOOP_ON: "Loop Activado",
  LOOP_OFF: "Loop Desactivado",
  SECTION_TITLE: "Control de Bucle",
  SECTION_HELPER: "Define el segmento que deseas repetir.",
  LABEL_START: "Inicio del Clip",
  LABEL_END: "Fin del Clip",
  ACTION_SEEK_START: "Ir al inicio",
  ACTION_CAPTURE_PRIMARY: "Capturar",
  ACTION_CAPTURE_SECONDARY: "Actual",
  ACTION_CAPTURE_TITLE: "Capturar tiempo actual",
  ACTION_RESET_LOOP: "Reiniciar Bucle Completo",
  TIP_HEADING: "Tip Pro:",
  TIP_BODY: 'Usa los botones "Capturar" mientras reproduces el video para marcar los puntos exactos del bucle sin escribir manualmente.',
  ERROR_LOAD_FAILED: "Error al cargar el video. Verifica el enlace o la disponibilidad del video.",
} as const;
