import React from 'react';
import { BellOff, BellRing, Loader2, Send, ShieldAlert } from 'lucide-react';
import { usePushAlerts } from '../../hooks/usePushAlerts';
import { useToast } from '../../context/ToastContext';

interface PushAlertButtonProps {
  variant?: 'header' | 'card';
}

export function PushAlertButton({ variant = 'header' }: PushAlertButtonProps) {
  const { showToast } = useToast();
  const {
    state,
    busy,
    subscriptionCount,
    error,
    enableAlerts,
    disableAlerts,
    sendTestAlert,
  } = usePushAlerts(true);

  const handleToggle = async () => {
    if (state === 'enabled') {
      const res = await disableAlerts();
      if (res.ok) {
        showToast({
          title: 'Phone SOS alerts turned off for this device',
          tone: 'info',
        });
      }
      return;
    }
    const res = await enableAlerts();
    if (res.ok) {
      showToast({
        title: 'Closed-app SOS alarm alerts enabled',
        description: 'This device will receive high-priority alarm alerts and SMS when a guard triggers SOS.',
        tone: 'success',
      });
    } else if (res.error) {
      showToast({
        title: 'Could not enable phone alerts',
        description: res.error,
        tone: 'error',
      });
    }
  };

  const handleTest = async () => {
    const res = await sendTestAlert();
    if (res.ok) {
      showToast({
        title: 'Test alarm notification sent',
        description: `Delivered to ${res.sent} registered device(s).`,
        tone: 'success',
      });
    } else {
      showToast({
        title: 'Test notification failed',
        description: 'Enable SOS alerts on this device first.',
        tone: 'error',
      });
    }
  };

  if (variant === 'header') {
    if (state === 'unsupported' || state === 'checking') {
      return null;
    }
    const isEnabled = state === 'enabled';
    const isBlocked = state === 'blocked';
    return (
      <button
        type="button"
        onClick={() => void handleToggle()}
        disabled={busy}
        title={
          isEnabled
            ? 'Closed-app SOS phone alarm active (click to disable on this device)'
            : isBlocked
              ? 'Notifications blocked in browser/phone settings'
              : state === 'ios-install-required'
                ? 'Install app to Home Screen to enable closed-app SOS alerts'
                : 'Enable closed-app SOS alarm alerts on this device'
        }
        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-colors whitespace-nowrap disabled:opacity-60 ${
          isEnabled
            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/35 hover:bg-emerald-500/30'
            : isBlocked
              ? 'bg-red-500/20 text-red-200 border border-red-400/35 hover:bg-red-500/30'
              : 'bg-amber-500/20 text-amber-200 border border-amber-400/40 hover:bg-amber-500/30'
        }`}
      >
        {busy ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
        ) : isEnabled ? (
          <BellRing className="w-3.5 h-3.5 shrink-0" />
        ) : (
          <BellOff className="w-3.5 h-3.5 shrink-0" />
        )}
        <span className="hidden md:inline">
          {isEnabled ? 'SOS Alerts On' : isBlocked ? 'Alerts Blocked' : 'Enable SOS Alarm'}
        </span>
      </button>
    );
  }

  return (
    <div className="rounded-xl border border-slate-200 dark:border-[#1E2E4A] bg-white dark:bg-[#121E36] p-5 space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div
            className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
              state === 'enabled'
                ? 'bg-emerald-500/15 text-emerald-500'
                : state === 'blocked'
                  ? 'bg-red-500/15 text-red-500'
                  : 'bg-amber-500/15 text-amber-500'
            }`}
          >
            {state === 'enabled' ? (
              <BellRing className="w-5 h-5" />
            ) : (
              <ShieldAlert className="w-5 h-5" />
            )}
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Closed-App SOS Alarm Alerts
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 max-w-xl">
              Receive high-priority push alarm notifications on this phone or computer even when SamleyGuardOs is closed, alongside SMS alerts. Tapping the alert opens the app and sounds the continuous siren until acknowledged.
            </p>
          </div>
        </div>

        <span
          className={`px-2.5 py-1 rounded text-[11px] font-bold uppercase tracking-wide shrink-0 ${
            state === 'enabled'
              ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300'
              : state === 'blocked'
                ? 'bg-red-500/15 text-red-600 dark:text-red-300'
                : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
          }`}
        >
          {state === 'enabled'
            ? `Active (${subscriptionCount} device${subscriptionCount === 1 ? '' : 's'})`
            : state === 'blocked'
              ? 'Blocked'
              : state === 'ios-install-required'
                ? 'Install Required'
                : state === 'unsupported'
                  ? 'Unsupported'
                  : state === 'checking'
                    ? 'Checking...'
                    : 'Not Enabled'}
        </span>
      </div>

      {error && (
        <p className="text-xs text-red-600 dark:text-red-300 bg-red-500/10 border border-red-500/20 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      {state === 'ios-install-required' && (
        <p className="text-xs text-slate-600 dark:text-slate-300 bg-slate-100 dark:bg-[#0D182D] rounded-lg px-3 py-2">
          On iPhone or iPad, tap the browser Share icon, choose &ldquo;Add to Home Screen&rdquo;, then open the installed SamleyGuardOs app and tap Enable SOS Alarm below.
        </p>
      )}

      <div className="flex flex-wrap items-center gap-2 pt-1">
        <button
          type="button"
          onClick={() => void handleToggle()}
          disabled={busy || state === 'unsupported' || state === 'checking'}
          className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-colors disabled:opacity-60 ${
            state === 'enabled'
              ? 'border border-slate-300 dark:border-[#24395D] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/5'
              : 'bg-[#10A878] hover:bg-[#0D9167] text-white'
          }`}
        >
          {busy ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : state === 'enabled' ? (
            <BellOff className="w-3.5 h-3.5" />
          ) : (
            <BellRing className="w-3.5 h-3.5" />
          )}
          {state === 'enabled' ? 'Disable on This Device' : 'Enable Closed-App SOS Alarm'}
        </button>

        {state === 'enabled' && (
          <button
            type="button"
            onClick={() => void handleTest()}
            disabled={busy}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-[#24395D] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/5 text-xs font-semibold disabled:opacity-60"
          >
            <Send className="w-3.5 h-3.5" />
            Send Test Alarm
          </button>
        )}
      </div>

      <p className="text-[11px] text-slate-500 dark:text-slate-400">
        For maximum reliability when the app is closed, keep mobile notifications and sound enabled for SamleyGuardOs. Continuous looping siren audio plays immediately once you tap or open the alert.
      </p>
    </div>
  );
}
