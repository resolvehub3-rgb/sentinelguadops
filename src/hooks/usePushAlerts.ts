import { useCallback, useEffect, useState } from 'react';
import { apiRequest } from '../services/api';

export type PushAlertState =
  | 'checking'
  | 'unsupported'
  | 'ios-install-required'
  | 'blocked'
  | 'off'
  | 'enabled';

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

function isIosNonStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = window.navigator.userAgent || '';
  const isIos = /iPad|iPhone|iPod/.test(ua);
  const isStandalone =
    window.matchMedia('(display-mode: standalone)').matches ||
    Boolean((window.navigator as unknown as { standalone?: boolean }).standalone);
  return isIos && !isStandalone;
}

async function getReadyServiceWorkerRegistration(): Promise<ServiceWorkerRegistration | null> {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) return null;
  const existing = await navigator.serviceWorker.getRegistration();
  if (existing) return existing;
  try {
    return await Promise.race([
      navigator.serviceWorker.ready,
      new Promise<null>((resolve) => window.setTimeout(() => resolve(null), 5000)),
    ]);
  } catch {
    return null;
  }
}

export function usePushAlerts(enabled: boolean) {
  const [state, setState] = useState<PushAlertState>('checking');
  const [busy, setBusy] = useState(false);
  const [subscriptionCount, setSubscriptionCount] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const refreshStatus = useCallback(async () => {
    if (!enabled || typeof window === 'undefined') return;
    if (isIosNonStandalone()) {
      setState('ios-install-required');
      return;
    }
    if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) {
      setState('unsupported');
      return;
    }
    if (Notification.permission === 'denied') {
      setState('blocked');
      return;
    }

    try {
      const reg = await getReadyServiceWorkerRegistration();
      const existingSub = reg ? await reg.pushManager.getSubscription() : null;
      const endpointParam = existingSub ? `?endpoint=${encodeURIComponent(existingSub.endpoint)}` : '';
      const serverStatus = await apiRequest<{
        subscribed: boolean;
        subscriptionCount: number;
      }>(`/api/push/status${endpointParam}`);
      setSubscriptionCount(serverStatus.subscriptionCount);
      if (existingSub && serverStatus.subscribed) {
        setState('enabled');
      } else {
        setState('off');
      }
    } catch {
      setState(Notification.permission === 'granted' ? 'off' : 'off');
    }
  }, [enabled]);

  useEffect(() => {
    void refreshStatus();
  }, [refreshStatus]);

  const enableAlerts = useCallback(async (): Promise<{ ok: boolean; error?: string }> => {
    setError(null);
    if (isIosNonStandalone()) {
      const msg = 'On iPhone/iPad, tap Share then Add to Home Screen first to enable closed-app alerts.';
      setState('ios-install-required');
      setError(msg);
      return { ok: false, error: msg };
    }
    if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) {
      const msg = 'Background push alerts are not supported on this browser.';
      setState('unsupported');
      setError(msg);
      return { ok: false, error: msg };
    }

    setBusy(true);
    try {
      const permission = await Notification.requestPermission();
      if (permission !== 'granted') {
        setState(permission === 'denied' ? 'blocked' : 'off');
        const msg =
          permission === 'denied'
            ? 'Notification permission is blocked in your browser/phone settings.'
            : 'Notification permission was dismissed.';
        setError(msg);
        return { ok: false, error: msg };
      }

      const reg = await getReadyServiceWorkerRegistration();
      if (!reg) {
        const msg = 'Service worker is not ready yet. Refresh the app and try again.';
        setError(msg);
        return { ok: false, error: msg };
      }

      const { publicKey } = await apiRequest<{ publicKey: string }>('/api/push/vapid-public-key');
      if (!publicKey) {
        const msg = 'Push server key is unavailable.';
        setError(msg);
        return { ok: false, error: msg };
      }

      let sub = await reg.pushManager.getSubscription();
      if (!sub) {
        sub = await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(publicKey) as BufferSource,
        });
      }

      const json = sub.toJSON();
      const saved = await apiRequest<{ subscribed: boolean; subscriptionCount: number }>(
        '/api/push/subscribe',
        {
          method: 'POST',
          body: JSON.stringify({
            endpoint: json.endpoint,
            keys: json.keys,
          }),
        },
      );

      setSubscriptionCount(saved.subscriptionCount);
      setState('enabled');
      return { ok: true };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to enable background alarm alerts.';
      setError(msg);
      return { ok: false, error: msg };
    } finally {
      setBusy(false);
    }
  }, []);

  const disableAlerts = useCallback(async (): Promise<{ ok: boolean }> => {
    setBusy(true);
    setError(null);
    try {
      const reg = await getReadyServiceWorkerRegistration();
      const sub = reg ? await reg.pushManager.getSubscription() : null;
      const endpoint = sub?.endpoint ?? '';
      if (sub) {
        await sub.unsubscribe().catch(() => undefined);
      }
      await apiRequest('/api/push/unsubscribe', {
        method: 'POST',
        body: JSON.stringify({ endpoint }),
      });
      await refreshStatus();
      return { ok: true };
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to disable alerts.');
      return { ok: false };
    } finally {
      setBusy(false);
    }
  }, [refreshStatus]);

  const sendTestAlert = useCallback(async (): Promise<{ ok: boolean; sent: number; failed: number }> => {
    setBusy(true);
    setError(null);
    try {
      const res = await apiRequest<{ sent: number; failed: number; recipients: number }>(
        '/api/push/test',
        { method: 'POST' },
      );
      return { ok: res.sent > 0, sent: res.sent, failed: res.failed };
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send test alert.');
      return { ok: false, sent: 0, failed: 1 };
    } finally {
      setBusy(false);
    }
  }, []);

  return {
    state,
    busy,
    subscriptionCount,
    error,
    enableAlerts,
    disableAlerts,
    sendTestAlert,
    refreshStatus,
  };
}
