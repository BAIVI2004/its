import { useState } from 'react';

/**
 * Estado de lectura de un código QR.
 *
 * `enabled` funciona como candado: onBarcodeScanned se dispara muchas veces
 * mientras el código sigue frente a la cámara, así que solo se acepta la
 * primera lectura hasta que la pantalla pida `reset()`.
 */
export function useQrScanner() {
  const [value, setValue] = useState<string | null>(null);
  const [enabled, setEnabled] = useState(true);

  function onScanned(data: string) {
    if (!enabled || !data) return;
    setEnabled(false);
    setValue(data);
  }

  function reset() {
    setValue(null);
    setEnabled(true);
  }

  return { value, enabled, onScanned, reset };
}
