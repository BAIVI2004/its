import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { File } from 'expo-file-system';
import {
  OPTIMIZATION_COMPRESSION,
  OPTIMIZATION_TARGET_WIDTH,
  type LocalPhoto,
  type OptimizedPhoto,
  type PhotoOptimization,
} from './media.types';

export type OptimizeOptions = {
  /** Ancho máximo de la copia. Por defecto 1024 px. */
  maxWidth?: number;
  /** Calidad JPEG entre 0 y 1. Por defecto 0.75. */
  compress?: number;
  /** Ancho del original: si ya es menor al objetivo, no se agranda. */
  sourceWidth?: number;
};

/**
 * Devuelve el tamaño en bytes de un archivo local.
 *
 * `expo-file-system` expone la clase `File`; en web o cuando el archivo ya no
 * existe devolvemos `null` para que la UI muestre "No disponible" en lugar de
 * romperse.
 */
export function fileSizeInBytes(uri: string): number | null {
  try {
    const size = new File(uri).size;
    return typeof size === 'number' ? size : null;
  } catch {
    return null;
  }
}

/**
 * Crea una copia JPEG con ancho máximo y calidad controlados.
 *
 * Usa la API contextual vigente de expo-image-manipulator:
 * manipulate() -> resize() -> renderAsync() -> saveAsync().
 * `manipulateAsync` está deprecada y no se utiliza.
 */
export async function optimizePhoto(uri: string, options: OptimizeOptions = {}): Promise<OptimizedPhoto> {
  const maxWidth = options.maxWidth ?? OPTIMIZATION_TARGET_WIDTH;
  const compress = options.compress ?? OPTIMIZATION_COMPRESSION;

  const context = ImageManipulator.manipulate(uri);
  if (!options.sourceWidth || options.sourceWidth > maxWidth) {
    // height: null mantiene la proporción original.
    context.resize({ width: maxWidth, height: null });
  }

  const rendered = await context.renderAsync();
  const result = await rendered.saveAsync({ compress, format: SaveFormat.JPEG });

  return {
    uri: result.uri,
    width: result.width,
    height: result.height,
    sizeBytes: fileSizeInBytes(result.uri),
  };
}

/** Optimiza una LocalPhoto y arma la comparación antes/después. */
export async function optimizeLocalPhoto(
  photo: LocalPhoto,
  options: OptimizeOptions = {},
): Promise<PhotoOptimization> {
  const originalSizeBytes = photo.fileSize ?? fileSizeInBytes(photo.uri);
  const optimized = await optimizePhoto(photo.uri, { ...options, sourceWidth: photo.width });

  const reductionPercent =
    originalSizeBytes !== null && originalSizeBytes > 0 && optimized.sizeBytes !== null
      ? Math.max(0, 100 * (1 - optimized.sizeBytes / originalSizeBytes))
      : null;

  return { original: photo, optimized, originalSizeBytes, reductionPercent };
}
