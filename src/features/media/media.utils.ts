import type { PhotoSource } from './media.types';

/** Formatea bytes en una etiqueta legible para la UI. */
export function formatBytes(bytes: number | null | undefined): string {
  if (bytes === null || bytes === undefined || Number.isNaN(bytes)) return 'No disponible';
  if (bytes < 1024) return `${bytes} B`;
  const kilobytes = bytes / 1024;
  if (kilobytes < 1024) return `${kilobytes.toFixed(1)} KB`;
  return `${(kilobytes / 1024).toFixed(2)} MB`;
}

/** Texto corto para indicar de dónde salió la imagen. */
export function sourceLabel(source: PhotoSource): string {
  switch (source) {
    case 'camera':
      return 'Cámara del sistema (ImagePicker)';
    case 'library':
      return 'Galería / selector del sistema';
    case 'custom-camera':
      return 'Cámara embebida (CameraView)';
    default:
      return source;
  }
}

/** Mensaje legible para el porcentaje de reducción de peso. */
export function reductionLabel(percent: number | null): string {
  if (percent === null) return 'No se pudo calcular (tamaño desconocido)';
  if (percent <= 0) return 'La copia no redujo el peso del archivo';
  return `${percent.toFixed(1)} % menos de peso`;
}
