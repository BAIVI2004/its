import { useRef, useState } from 'react';
import { optimizeLocalPhoto } from './image.service';
import { pickPhoto, takeSystemPhoto } from './media.service';
import type { LocalPhoto, PhotoOptimization } from './media.types';

/**
 * Estado y comandos del flujo de captura de imágenes.
 *
 * La pantalla solo consume `photo`, `loading`, `error` y las acciones; no llama
 * a ImagePicker ni a ImageManipulator directamente.
 */
export function useMediaCapture() {
  const [photo, setPhoto] = useState<LocalPhoto | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [optimization, setOptimization] = useState<PhotoOptimization | null>(null);
  const [optimizing, setOptimizing] = useState(false);

  // Evita dos operaciones simultáneas aunque el estado todavía no se haya
  // vuelto a renderizar (doble toque en el botón).
  const busyRef = useRef(false);

  async function run(action: () => Promise<LocalPhoto | null>) {
    if (busyRef.current) return;
    busyRef.current = true;
    setLoading(true);
    setError(null);

    try {
      const result = await action();
      if (result) {
        setPhoto(result);
        setOptimization(null);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo obtener la foto.');
    } finally {
      busyRef.current = false;
      setLoading(false);
    }
  }

  /** Recibe una foto ya capturada por otra pantalla (por ejemplo CameraView). */
  function receivePhoto(next: LocalPhoto) {
    setPhoto(next);
    setOptimization(null);
    setError(null);
  }

  function discard() {
    setPhoto(null);
    setOptimization(null);
    setError(null);
  }

  async function optimizeCurrent() {
    if (!photo || optimizing) return;
    setOptimizing(true);
    setError(null);

    try {
      const comparison = await optimizeLocalPhoto(photo);
      setOptimization(comparison);
      // Registro técnico de la comparación (el detalle también se muestra en pantalla).
      console.info('[media] optimización', {
        antes: comparison.originalSizeBytes,
        despues: comparison.optimized.sizeBytes,
        reduccion: comparison.reductionPercent,
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : 'No se pudo optimizar la imagen.');
    } finally {
      setOptimizing(false);
    }
  }

  return {
    photo,
    loading,
    error,
    optimization,
    optimizing,
    openGallery: () => run(pickPhoto),
    openSystemCamera: () => run(takeSystemPhoto),
    receivePhoto,
    optimizeCurrent,
    discard,
  };
}
