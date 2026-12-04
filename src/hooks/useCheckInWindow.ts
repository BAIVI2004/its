import { useCallback, useEffect, useRef, useState } from 'react';
import { useSession } from '@/hooks/useSession';
import { ApiError } from '@/services/api.client';
import {
  closeCheckInWindow as closeWindowRequest,
  getCheckInQrToken,
  getCheckInWindow,
  listCheckIns,
  openCheckInWindow as openWindowRequest,
} from '@/services/checkin.service';
import { secondsUntil } from '@/features/attendance/checkin.utils';
import {
  DEFAULT_CHECK_IN,
  type CheckInAttempt,
  type CheckInQrToken,
  type CheckInWindow,
} from '@/types/checkin';

/** Cada cuánto se refrescan contadores e intentos mientras la ventana está abierta. */
const COUNTERS_POLL_MS = 10000;
/** Espera mínima entre reintentos si falló la renovación automática del QR. */
const RETRY_AFTER_FAILURE_MS = 5000;
/** Margen: el QR nuevo se pide 2 s antes de que venza el actual. */
const REFRESH_MARGIN_MS = 2000;

/**
 * Estado de la ventana de autoregistro (check-in) de una clase.
 *
 * Responsabilidades:
 *  - abrir / cerrar la ventana (`POST`, `PATCH .../close`);
 *  - mantener el token del QR al día, pidiendo uno nuevo antes de que venza;
 *  - refrescar contadores e intentos mientras la ventana está abierta.
 */
export function useCheckInWindow(classSessionId: string | undefined) {
  const { token, signOut } = useSession();

  const [windowData, setWindowData] = useState<CheckInWindow | null>(null);
  const [qr, setQr] = useState<CheckInQrToken | null>(null);
  const [attempts, setAttempts] = useState<CheckInAttempt[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isOpening, setIsOpening] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [error, setError] = useState('');
  const [now, setNow] = useState(() => Date.now());

  const mountedRef = useRef(true);
  const qrFetchedAtRef = useRef(0);
  const lastRefreshAttemptRef = useRef(0);
  const refreshingRef = useRef(false);
  const sessionRef = useRef(classSessionId);
  sessionRef.current = classSessionId;

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // Reloj local para la cuenta regresiva del token.
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleError = useCallback(
    async (e: unknown, fallback: string) => {
      if (e instanceof ApiError && e.status === 401) {
        await signOut();
        return;
      }
      if (!mountedRef.current) return;
      setError(e instanceof Error ? e.message : fallback);
    },
    [signOut],
  );

  const loadQr = useCallback(
    async (sessionId: string, authToken: string) => {
      const next = await getCheckInQrToken(sessionId, authToken);
      if (!mountedRef.current) return;
      qrFetchedAtRef.current = Date.now();
      setQr(next);
    },
    [],
  );

  const loadWindow = useCallback(
    async (sessionId: string, authToken: string) => {
      const current = await getCheckInWindow(sessionId, authToken);
      if (!mountedRef.current) return;

      setWindowData(current);

      if (!current) {
        setQr(null);
        setAttempts([]);
        return;
      }

      await loadQr(sessionId, authToken);
      if (!mountedRef.current) return;
      setAttempts(await listCheckIns(sessionId, authToken).catch(() => []));
    },
    [loadQr],
  );

  const load = useCallback(async () => {
    if (!classSessionId || !token) return;
    setError('');
    try {
      await loadWindow(classSessionId, token);
    } catch (e) {
      if (e instanceof ApiError && e.status === 404) {
        if (mountedRef.current) {
          setWindowData(null);
          setQr(null);
          setAttempts([]);
        }
      } else {
        await handleError(e, 'No se pudo consultar la ventana de check-in.');
      }
    } finally {
      if (mountedRef.current) setIsLoading(false);
    }
  }, [classSessionId, token, loadWindow, handleError]);

  useEffect(() => {
    setIsLoading(true);
    void load();
  }, [load]);

  // Poll de contadores e intentos mientras haya ventana.
  const isOpen = Boolean(windowData);
  useEffect(() => {
    if (!isOpen || !classSessionId || !token) return;

    const timer = setInterval(() => {
      void getCheckInWindow(classSessionId, token)
        .then((current) => {
          if (mountedRef.current) setWindowData(current);
        })
        .catch(() => undefined);
      void listCheckIns(classSessionId, token)
        .then((next) => {
          if (mountedRef.current) setAttempts(next);
        })
        .catch(() => undefined);
    }, COUNTERS_POLL_MS);

    return () => clearInterval(timer);
  }, [isOpen, classSessionId, token]);

  const rotationMs = (windowData?.rotationSeconds ?? DEFAULT_CHECK_IN.rotationSeconds) * 1000;
  const qrExpiresAtMs = qr?.expiresAt ? Date.parse(qr.expiresAt) : null;
  const effectiveExpiryMs =
    qrExpiresAtMs ?? (qr ? qrFetchedAtRef.current + rotationMs : null);

  // Rotación del QR: pide un token nuevo un par de segundos antes de que venza.
  useEffect(() => {
    if (!isOpen || !qr || effectiveExpiryMs === null || !classSessionId || !token) return;
    if (now < effectiveExpiryMs - REFRESH_MARGIN_MS) return;
    if (refreshingRef.current) return;
    if (now - lastRefreshAttemptRef.current < RETRY_AFTER_FAILURE_MS) return;

    refreshingRef.current = true;
    lastRefreshAttemptRef.current = now;

    void loadQr(classSessionId, token)
      .catch(() => undefined)
      .finally(() => {
        refreshingRef.current = false;
      });
  }, [now, isOpen, qr, effectiveExpiryMs, classSessionId, token, loadQr]);

  const open = useCallback(async () => {
    if (!classSessionId || !token || isOpening) return;
    setIsOpening(true);
    setError('');

    try {
      await openWindowRequest(classSessionId, DEFAULT_CHECK_IN, token);
      await loadWindow(classSessionId, token);
    } catch (e) {
      await handleError(e, 'No se pudo abrir la ventana de check-in.');
    } finally {
      if (mountedRef.current) setIsOpening(false);
    }
  }, [classSessionId, token, isOpening, loadWindow, handleError]);

  const close = useCallback(async () => {
    if (!classSessionId || !token || isClosing) return;
    setIsClosing(true);
    setError('');

    try {
      await closeWindowRequest(classSessionId, token);
      if (mountedRef.current) {
        setWindowData(null);
        setQr(null);
      }
      setAttempts([]);
    } catch (e) {
      await handleError(e, 'No se pudo cerrar la ventana de check-in.');
    } finally {
      if (mountedRef.current) setIsClosing(false);
    }
  }, [classSessionId, token, isClosing, handleError]);

  const refreshQr = useCallback(async () => {
    if (!classSessionId || !token) return;
    setError('');
    try {
      await loadQr(classSessionId, token);
      lastRefreshAttemptRef.current = Date.now();
    } catch (e) {
      await handleError(e, 'No se pudo obtener un QR nuevo.');
    }
  }, [classSessionId, token, loadQr, handleError]);

  return {
    windowData,
    qr,
    attempts,
    isLoading,
    isOpening,
    isClosing,
    error,
    isOpen,
    secondsToRefresh: qr ? secondsUntil(qr.expiresAt, now) : null,
    open,
    close,
    refreshQr,
    reload: load,
  };
}
