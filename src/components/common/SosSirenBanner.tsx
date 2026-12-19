import React from 'react';
import { ExternalLink, MapPin, Phone, Radio, Siren, Volume2, VolumeX } from 'lucide-react';
import { formatSosElapsed } from '../../utils/operations';
import type { SosAlertRecord } from '../../types/guardops';

interface SosSirenBannerProps {
  openAlerts: SosAlertRecord[];
  sirenShouldPlay: boolean;
  sirenSounding: boolean;
  sirenMuted: boolean;
  sirenAudioBlocked: boolean;
  sosNowMs: number;
  busyAlertId: string | null;
  onUnlockAudio: () => void;
  onToggleMute: () => void;
  onAcknowledge: (alertId: string) => void;
  onResolve: (alertId: string) => void;
  onLocateOnMap?: (alert: SosAlertRecord) => void;
}

export function SosSirenBanner({
  openAlerts,
  sirenShouldPlay,
  sirenSounding,
  sirenMuted,
  sirenAudioBlocked,
  sosNowMs,
  busyAlertId,
  onUnlockAudio,
  onToggleMute,
  onAcknowledge,
  onResolve,
  onLocateOnMap,
}: SosSirenBannerProps) {
  if (openAlerts.length === 0) return null;

  return (
    <section
      role="alert"
      aria-live="assertive"
      className={`mb-5 rounded-2xl border-2 p-4 sm:p-5 shadow-lg transition-colors ${
        sirenShouldPlay
          ? 'border-red-500 bg-red-950/95 text-white shadow-red-600/30'
          : 'border-amber-500/80 bg-amber-950/90 text-white shadow-amber-500/20'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/15">
        <div className="flex items-center gap-3">
          <div
            className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
              sirenShouldPlay ? 'bg-red-600 animate-pulse' : 'bg-amber-600'
            }`}
          >
            <Siren className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm sm:text-base font-extrabold uppercase tracking-wide">
                {sirenShouldPlay ? 'SOS PANIC SIREN ACTIVE' : 'SOS ALERT ACKNOWLEDGED'}
              </span>
              <span className="px-2 py-0.5 rounded bg-white/15 text-[11px] font-bold">
                {openAlerts.length} Active {openAlerts.length === 1 ? 'Emergency' : 'Emergencies'}
              </span>
              {sirenShouldPlay && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-red-600 text-[10px] font-bold uppercase">
                  <Radio className="w-3 h-3 animate-ping" />
                  {sirenSounding ? 'Siren Sounding' : sirenMuted ? 'Siren Muted' : 'Audio Ready'}
                </span>
              )}
            </div>
            <p className="text-xs text-red-100/90 mt-0.5">
              Instant geo-broadcast received from field guard panic button. Both supervisor and company owner are alerted.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {sirenShouldPlay && sirenAudioBlocked && !sirenMuted && (
            <button
              type="button"
              onClick={onUnlockAudio}
              className="px-3 py-2 rounded-lg bg-white text-red-700 hover:bg-red-50 text-xs font-extrabold flex items-center gap-1.5 shadow-sm"
            >
              <Volume2 className="w-4 h-4" />
              Enable Siren Audio
            </button>
          )}
          {sirenShouldPlay && (
            <button
              type="button"
              onClick={onToggleMute}
              className="px-3 py-2 rounded-lg bg-white/15 hover:bg-white/25 text-white text-xs font-bold flex items-center gap-1.5"
            >
              {sirenMuted ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              {sirenMuted ? 'Unmute Siren' : 'Mute Siren'}
            </button>
          )}
        </div>
      </div>

      <div className="mt-3 space-y-2.5">
        {openAlerts.map((alert) => {
          const hasCoords = alert.latitude !== undefined && alert.longitude !== undefined;
          return (
            <div
              key={alert.id}
              className="rounded-xl bg-black/30 border border-white/15 p-3.5 flex flex-col lg:flex-row lg:items-center justify-between gap-3"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-extrabold text-white">{alert.guardName}</span>
                  <span className="font-mono-tabular text-[11px] px-1.5 py-0.5 rounded bg-white/10 text-red-100">
                    {alert.employeeId}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                      alert.status === 'Active'
                        ? 'bg-red-600 text-white animate-pulse'
                        : 'bg-amber-500 text-slate-950'
                    }`}
                  >
                    {alert.status}
                  </span>
                  <span className="text-[11px] text-red-200 font-mono-tabular">
                    {formatSosElapsed(alert.triggeredAt, sosNowMs)}
                  </span>
                </div>
                <p className="text-xs text-red-100">
                  Station:{' '}
                  <span className="font-semibold text-white">
                    {alert.locationName} · {alert.postName}
                  </span>{' '}
                  · Supervisor:{' '}
                  <span className="font-semibold text-white">{alert.supervisorName || 'Unassigned'}</span>
                </p>
                <div className="flex flex-wrap items-center gap-3 text-[11px] text-red-100/90">
                  <span className="inline-flex items-center gap-1 font-mono-tabular">
                    <MapPin className="w-3.5 h-3.5 text-red-300" />
                    {hasCoords
                      ? `${alert.latitude!.toFixed(5)}, ${alert.longitude!.toFixed(5)} (${alert.coordSource === 'device' ? 'Live GPS' : 'Station Pin'}${alert.accuracyMeters ? ` ±${alert.accuracyMeters}m` : ''})`
                      : 'GPS coordinates unavailable'}
                  </span>
                  {alert.guardPhone && (
                    <a
                      href={`tel:${alert.guardPhone}`}
                      className="inline-flex items-center gap-1 font-mono-tabular hover:underline text-white"
                    >
                      <Phone className="w-3 h-3 text-red-300" />
                      {alert.guardPhone}
                    </a>
                  )}
                </div>
                {alert.note && (
                  <p className="text-xs bg-red-900/60 border border-red-400/30 rounded-lg px-2.5 py-1.5 text-white mt-1">
                    &ldquo;{alert.note}&rdquo;
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {onLocateOnMap ? (
                  <button
                    type="button"
                    onClick={() => onLocateOnMap(alert)}
                    className="px-3 py-2 rounded-lg bg-white text-slate-900 hover:bg-slate-100 text-xs font-extrabold flex items-center gap-1.5"
                  >
                    <MapPin className="w-3.5 h-3.5 text-red-600" />
                    Locate on Live Map
                  </button>
                ) : hasCoords ? (
                  <a
                    href={`https://maps.google.com/?q=${encodeURIComponent(`${alert.latitude},${alert.longitude}`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-2 rounded-lg bg-white text-slate-900 hover:bg-slate-100 text-xs font-extrabold flex items-center gap-1.5"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-red-600" />
                    Open GPS Pin
                  </a>
                ) : null}
                {alert.status === 'Active' && (
                  <button
                    type="button"
                    disabled={busyAlertId === alert.id}
                    onClick={() => onAcknowledge(alert.id)}
                    className="px-3 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold disabled:opacity-60"
                  >
                    {busyAlertId === alert.id ? 'Updating...' : 'Acknowledge & Silence'}
                  </button>
                )}
                <button
                  type="button"
                  disabled={busyAlertId === alert.id}
                  onClick={() => onResolve(alert.id)}
                  className="px-3 py-2 rounded-lg bg-[#10A878] hover:bg-[#0E9369] text-white text-xs font-extrabold disabled:opacity-60"
                >
                  Resolve SOS
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
