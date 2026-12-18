import React, { createContext, useContext, useEffect, useRef, useState } from 'react';

type Listener = (event: string, payload: unknown) => void;

interface RealtimeContextValue {
  connected: boolean;
  subscribe: (fn: Listener) => () => void;
}

const RealtimeContext = createContext<RealtimeContextValue | null>(null);

export function RealtimeProvider({ children }: { children: React.ReactNode }) {
  const [connected, setConnected] = useState(false);
  const listenersRef = useRef<Set<Listener>>(new Set());

  useEffect(() => {
    let ws: WebSocket | null = null;
    let reconnectTimer: number | null = null;
    let pingTimer: number | null = null;
    let pollTimer: number | null = null;
    let disposed = false;
    let hasConnectedOnce = false;
    let reconnectAttempts = 0;
    let initialFailures = 0;
    let pollingMode = false;

    const clearTimers = () => {
      if (reconnectTimer) {
        window.clearTimeout(reconnectTimer);
        reconnectTimer = null;
      }
      if (pingTimer) {
        window.clearInterval(pingTimer);
        pingTimer = null;
      }
      if (pollTimer) {
        window.clearInterval(pollTimer);
        pollTimer = null;
      }
    };

    const emit = (event: string, payload: unknown) => {
      for (const listener of listenersRef.current) {
        listener(event, payload);
      }
    };

    const startPollingFallback = () => {
      if (disposed || pollTimer) return;
      pollingMode = true;
      setConnected(false);
      pollTimer = window.setInterval(() => {
        if (disposed || document.visibilityState !== 'visible') return;
        emit('ws:reconnected', { reason: 'polling-sync' });
      }, 15_000);
    };

    const connect = () => {
      if (disposed || pollingMode) return;
      clearTimers();

      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const url = `${protocol}//${window.location.host}/ws`;
      try {
        ws = new WebSocket(url);
      } catch {
        startPollingFallback();
        return;
      }

      ws.onopen = () => {
        if (disposed) return;
        const isReconnect = hasConnectedOnce;
        hasConnectedOnce = true;
        initialFailures = 0;
        reconnectAttempts = 0;
        setConnected(true);

        if (isReconnect) {
          emit('ws:reconnected', { reconnectedAt: new Date().toISOString() });
        }

        pingTimer = window.setInterval(() => {
          if (ws && ws.readyState === WebSocket.OPEN) {
            try {
              ws.send(JSON.stringify({ type: 'ping', ts: Date.now() }));
            } catch {
              // ignore transient socket errors
            }
          }
        }, 20_000);
      };

      ws.onmessage = (msg) => {
        try {
          const parsed = JSON.parse(msg.data as string) as { event: string; payload: unknown };
          if (parsed.event === 'ws:pong') return;
          emit(parsed.event, parsed.payload);
        } catch {
          // ignore malformed messages
        }
      };

      ws.onclose = () => {
        if (pingTimer) {
          window.clearInterval(pingTimer);
          pingTimer = null;
        }
        if (disposed) return;
        setConnected(false);

        if (!hasConnectedOnce) {
          initialFailures += 1;
          if (initialFailures >= 2) {
            startPollingFallback();
            return;
          }
        }

        reconnectAttempts += 1;
        const delayMs = Math.min(8000, 1500 + reconnectAttempts * 500);
        reconnectTimer = window.setTimeout(connect, delayMs);
      };

      ws.onerror = () => {
        ws?.close();
      };
    };

    const handleAuthChanged = () => {
      if (disposed) return;
      if (pollingMode) {
        emit('ws:reconnected', { reason: 'auth-changed' });
        return;
      }
      if (!ws || ws.readyState !== WebSocket.OPEN) {
        connect();
      } else {
        emit('ws:reconnected', { reason: 'auth-changed' });
      }
    };

    const handleOnline = () => {
      if (disposed) return;
      if (pollingMode) {
        emit('ws:reconnected', { reason: 'online' });
        return;
      }
      if (!ws || ws.readyState !== WebSocket.OPEN) {
        connect();
      } else {
        emit('ws:reconnected', { reason: 'online' });
      }
    };

    connect();
    window.addEventListener('guardops:auth-changed', handleAuthChanged);
    window.addEventListener('online', handleOnline);

    return () => {
      disposed = true;
      clearTimers();
      window.removeEventListener('guardops:auth-changed', handleAuthChanged);
      window.removeEventListener('online', handleOnline);
      ws?.close();
    };
  }, []);

  const subscribe = (fn: Listener) => {
    listenersRef.current.add(fn);
    return () => {
      listenersRef.current.delete(fn);
    };
  };

  return (
    <RealtimeContext.Provider value={{ connected, subscribe }}>
      {children}
    </RealtimeContext.Provider>
  );
}

export function useRealtime(onEvent?: Listener): { connected: boolean } {
  const ctx = useContext(RealtimeContext);
  if (!ctx) throw new Error('useRealtime must be used within RealtimeProvider');

  const callbackRef = useRef<Listener | undefined>(onEvent);
  callbackRef.current = onEvent;
  const hasListener = Boolean(onEvent);

  useEffect(() => {
    if (!hasListener) return;
    return ctx.subscribe((event, payload) => {
      callbackRef.current?.(event, payload);
    });
  }, [ctx, hasListener]);

  return { connected: ctx.connected };
}
