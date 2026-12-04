/**
 * Contrato tipado de una imagen local de la app.
 *
 * `uri` es una dirección `file://` (o `data:` en web) del almacenamiento local:
 * no es una URL pública ni un archivo ya persistido en el backend.
 */
export type PhotoSource = 'camera' | 'library' | 'custom-camera';

export type LocalPhoto = {
  uri: string;
  width: number;
  height: number;
  source: PhotoSource;
  /** Opcionales: su disponibilidad depende de plataforma y origen. */
  mimeType?: string;
  fileName?: string;
  fileSize?: number;
};

/** Resultado de redimensionar/comprimir una copia de la imagen. */
export type OptimizedPhoto = {
  uri: string;
  width: number;
  height: number;
  sizeBytes: number | null;
};

/** Comparación entre el archivo original y la copia optimizada. */
export type PhotoOptimization = {
  original: LocalPhoto;
  optimized: OptimizedPhoto;
  originalSizeBytes: number | null;
  reductionPercent: number | null;
};

/** Ancho máximo de la copia de práctica (mantiene proporción). */
export const OPTIMIZATION_TARGET_WIDTH = 1024;

/** Calidad JPEG de la copia optimizada (0 = máxima compresión, 1 = sin pérdida). */
export const OPTIMIZATION_COMPRESSION = 0.75;
