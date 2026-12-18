import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  BookOpen,
  Building2,
  Camera,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileCheck2,
  MapPin,
  Radio,
  Shield,
  Smartphone,
  Users,
} from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';
import { StatusBadge } from '../common/StatusBadge';
import { EASE_ARCHITECTURAL } from '../common/ScrollMotion';

interface ShowcasePin {
  id: string;
  label: string;
  post: string;
  shiftWindow: string;
  mapX: number;
  mapY: number;
  state: 'On Duty' | 'Location Stale';
}

const SHOWCASE_PINS: ShowcasePin[] = [
  {
    id: 'pin-sector-a',
    label: 'Sector A · Main Gate',
    post: 'Corporate Plaza Perimeter',
    shiftWindow: 'Day Shift · Verified Check-In',
    mapX: 30,
    mapY: 42,
    state: 'On Duty',
  },
  {
    id: 'pin-sector-b',
    label: 'Sector B · North Wing',
    post: 'Executive Lobby Post',
    shiftWindow: 'Day Shift · GPS Active',
    mapX: 56,
    mapY: 52,
    state: 'On Duty',
  },
  {
    id: 'pin-sector-c',
    label: 'Sector C · Logistics Bay',
    post: 'Freight Entry Gate',
    shiftWindow: 'Patrol Check · Signal Stale',
    mapX: 74,
    mapY: 34,
    state: 'Location Stale',
  },
];

function ShowcaseVectorMap({
  heightClass = 'h-56',
  showLegend = true,
  selectedPinId,
  onSelectPin,
}: {
  heightClass?: string;
  showLegend?: boolean;
  selectedPinId?: string;
  onSelectPin?: (id: string) => void;
}) {
  return (
    <div className="flex flex-col">
      <div
        className={`relative w-full ${heightClass} rounded-xl overflow-hidden border border-slate-200 dark:border-[#1E2E4A] bg-[#E8EFF7] dark:bg-[#0D1A30] select-none`}
      >
        <svg
          viewBox="0 0 800 440"
          className="w-full h-full object-cover"
          preserveAspectRatio="xMidYMid slice"
          aria-hidden="true"
        >
          <rect width="800" height="440" className="fill-[#EAF0F6] dark:fill-[#0F1C34]" />
          <path d="M30 40 L170 40 L150 150 L20 140 Z" className="fill-[#D4EBDD] dark:fill-[#132E33]" />
          <path d="M570 260 L770 250 L780 410 L550 400 Z" className="fill-[#D4EBDD] dark:fill-[#132E33]" />
          <path
            d="M-20 110 C180 120, 290 210, 420 280 C520 335, 620 390, 740 460 L820 460 L820 390 C680 330, 560 270, 460 215 C320 140, 210 60, -20 55 Z"
            className="fill-[#BED8F6] dark:fill-[#163159]"
          />
          <g className="stroke-white dark:stroke-[#1E3358]" strokeLinecap="round">
            <path d="M0 95 L800 135" strokeWidth="6" />
            <path d="M0 245 L800 205" strokeWidth="7" />
            <path d="M0 355 L800 325" strokeWidth="5" />
            <path d="M165 0 L195 440" strokeWidth="6" />
            <path d="M395 0 L375 440" strokeWidth="7" />
            <path d="M590 0 L620 440" strokeWidth="6" />
          </g>
        </svg>
        {SHOWCASE_PINS.map((pin) => {
          const isSelected = selectedPinId === pin.id;
          const pinBg =
            pin.state === 'On Duty'
              ? 'bg-[#10A878] border-white dark:border-[#0B1324]'
              : 'bg-amber-500 border-white dark:border-[#0B1324]';

          if (onSelectPin) {
            return (
              <button
                key={pin.id}
                type="button"
                onClick={() => onSelectPin(pin.id)}
                aria-label={`Inspect ${pin.label}`}
                aria-pressed={isSelected}
                style={{ left: `${pin.mapX}%`, top: `${pin.mapY}%` }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 z-10 cursor-pointer transition-transform duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#10A878] rounded-full ${
                  isSelected ? 'scale-115' : 'hover:scale-110'
                }`}
              >
                <span
                  className={`flex items-center justify-center w-7 h-7 rounded-full border-2 shadow-md ${pinBg} ${
                    isSelected ? 'ring-2 ring-[#10A878]/60' : ''
                  }`}
                >
                  <MapPin className="w-3.5 h-3.5 text-white" />
                </span>
              </button>
            );
          }

          return (
            <div
              key={pin.id}
              style={{ left: `${pin.mapX}%`, top: `${pin.mapY}%` }}
              className="absolute -translate-x-1/2 -translate-y-1/2 z-10"
            >
              <span className={`flex items-center justify-center w-7 h-7 rounded-full border-2 shadow-md ${pinBg}`}>
                <MapPin className="w-3.5 h-3.5 text-white" />
              </span>
            </div>
          );
        })}
        <div className="absolute bottom-2.5 left-2.5 z-20 px-2.5 py-1 rounded-md bg-[#10213D]/85 text-white text-[11px] font-medium backdrop-blur-sm">
          Real-Time Ghana GPS · Active Posts
        </div>
      </div>
      {showLegend && (
        <div className="flex flex-wrap items-center gap-5 mt-3 text-xs font-medium text-slate-600 dark:text-slate-300">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#10A878]" aria-hidden="true" />
            <span>On Duty</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500" aria-hidden="true" />
            <span>Location Stale</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-slate-500" aria-hidden="true" />
            <span>Location Unavailable</span>
          </div>
        </div>
      )}
    </div>
  );
}

interface PreviewKpiTileProps {
  label: string;
  value: string;
  tone: 'navy' | 'emerald' | 'amber' | 'indigo';
  icon: typeof Shield;
}

const PREVIEW_TONE_CLASSES: Record<PreviewKpiTileProps['tone'], string> = {
  navy: 'bg-[#10213D] border-[#1E355C] text-white',
  emerald: 'bg-[#10A878] border-[#16BC87] text-white',
  amber: 'bg-[#F5820D] border-[#FB9832] text-white',
  indigo: 'bg-[#6B4CE6] border-[#8065EC] text-white',
};

function PreviewKpiTile({ label, value, tone, icon: Icon }: PreviewKpiTileProps) {
  return (
    <div className={`rounded-xl border p-2.5 sm:p-3 ${PREVIEW_TONE_CLASSES[tone]}`}>
      <div className="flex items-center gap-2">
        <div className="w-7 h-7 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
          <Icon className="w-3.5 h-3.5 text-white" />
        </div>
        <div className="min-w-0">
          <p className="text-[10px] font-semibold text-white/85 whitespace-nowrap">{label}</p>
          <p className="text-xs sm:text-sm font-bold tracking-tight text-white leading-tight">
            {value}
          </p>
        </div>
      </div>
    </div>
  );
}

type HeroConsoleMode = 'dispatch' | 'audit' | 'mobile';

const HERO_CONSOLE_MODES: { id: HeroConsoleMode; label: string; icon: typeof Radio }[] = [
  { id: 'dispatch', label: 'Live Dispatch', icon: Radio },
  { id: 'audit', label: 'Shift Audit', icon: ClipboardCheck },
  { id: 'mobile', label: 'Guard Mobile', icon: Smartphone },
];

export function HeroProductPreview() {
  const [mode, setMode] = useState<HeroConsoleMode>('dispatch');
  const [selectedPinId, setSelectedPinId] = useState<string>('pin-sector-a');

  const selectedPin =
    SHOWCASE_PINS.find((p) => p.id === selectedPinId) ?? SHOWCASE_PINS[0];

  return (
    <div className="relative mx-auto w-full max-w-2xl">
      <div className="rounded-2xl border border-slate-200/90 dark:border-[#24395D] bg-white dark:bg-[#0D182D] shadow-[0_28px_64px_-20px_rgba(10,20,40,0.45)] overflow-hidden">
        {/* Editorial 16:9 Security Operations Center Backdrop */}
        <div className="relative h-48 sm:h-56 w-full overflow-hidden bg-gradient-to-br from-[#0A1428] via-[#10213D] to-[#0B2A2B]">
          <img
            src="/src/assets/images/home_security_command_hero_1797333960268.jpg"
            alt="Security operations coordinator inspecting live perimeter dispatch map inside a modern dusk command center"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#081224]/95 via-[#081224]/40 to-[#081224]/15"
          />
          <div className="absolute bottom-11 sm:bottom-12 left-4 sm:left-5 right-4 sm:right-5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#34D399]">
              Operational Oversight
            </p>
            <p className="text-sm sm:text-base font-bold text-white leading-snug mt-0.5">
              Unified Command, Supervisor Review &amp; Guard Check-Ins
            </p>
          </div>
        </div>

        {/* Nested Interactive Console Dock */}
        <div className="relative z-10 -mt-8 sm:-mt-9 mx-3 sm:mx-4 mb-3 sm:mb-4 rounded-xl border border-slate-200 dark:border-[#24395D] bg-white dark:bg-[#101C34] shadow-xl overflow-hidden">
          {/* Interactive Segmented Mode Bar */}
          <div className="px-3 sm:px-4 py-2.5 border-b border-slate-200 dark:border-[#1E3154] bg-slate-50 dark:bg-[#0C1629] flex flex-wrap items-center justify-between gap-2">
            <div
              role="tablist"
              aria-label="Hero platform preview views"
              className="inline-flex items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-[#162442]"
            >
              {HERO_CONSOLE_MODES.map((tab) => {
                const active = tab.id === mode;
                const TabIcon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setMode(tab.id)}
                    className={`relative px-2.5 py-1.5 rounded-md text-[11px] font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                      active
                        ? 'text-slate-900 dark:text-white'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="heroConsoleActiveTab"
                        transition={{ duration: 0.2, ease: EASE_ARCHITECTURAL }}
                        className="absolute inset-0 rounded-md bg-white dark:bg-[#1E3358] shadow-xs"
                      />
                    )}
                    <TabIcon className="relative z-10 w-3.5 h-3.5 text-[#10A878]" />
                    <span className="relative z-10">{tab.label}</span>
                  </button>
                );
              })}
            </div>
            <span className="hidden sm:inline text-[11px] font-semibold text-slate-500 dark:text-slate-400 whitespace-nowrap">
              Interactive Preview
            </span>
          </div>

          {/* Interactive Tab Viewport */}
          <div className="p-3.5 sm:p-4 min-h-[208px] sm:min-h-[206px] flex flex-col justify-center">
            <AnimatePresence mode="wait">
              {mode === 'dispatch' && (
                <motion.div
                  key="dispatch"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18, ease: EASE_ARCHITECTURAL }}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-3.5 items-stretch"
                >
                  <div className="sm:col-span-7">
                    <ShowcaseVectorMap
                      heightClass="h-44"
                      showLegend={false}
                      selectedPinId={selectedPinId}
                      onSelectPin={setSelectedPinId}
                    />
                  </div>
                  <div className="sm:col-span-5 rounded-xl border border-slate-200 dark:border-[#1E3154] bg-slate-50/80 dark:bg-[#0C1629] p-3 flex flex-col justify-between gap-3">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 whitespace-nowrap">
                          Selected Post
                        </span>
                        <StatusBadge label={selectedPin.state} compact />
                      </div>
                      <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                        {selectedPin.label}
                      </p>
                      <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-1">
                        {selectedPin.post}
                      </p>
                      <p className="text-[11px] font-medium text-[#10A878] mt-1">
                        {selectedPin.shiftWindow}
                      </p>
                    </div>
                    <div className="pt-2.5 border-t border-slate-200 dark:border-[#1E3154] flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                      <span className="whitespace-nowrap">Tap pins to inspect</span>
                      <span className="font-mono-tabular font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0">
                        3 Posts
                      </span>
                    </div>
                  </div>
                </motion.div>
              )}

              {mode === 'audit' && (
                <motion.div
                  key="audit"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18, ease: EASE_ARCHITECTURAL }}
                  className="space-y-2.5"
                >
                  {[
                    {
                      title: 'Guard Attendance & Shift Verification',
                      detail: 'Timestamped post check-in logged with GPS validation',
                      status: 'Verified',
                    },
                    {
                      title: 'Digital Occurrence Book Entry',
                      detail: 'Perimeter patrol and visitor log synced to supervisor queue',
                      status: 'On Duty',
                    },
                    {
                      title: 'End-of-Shift Handover Report',
                      detail: 'Two-stage review completed by sector supervisor',
                      status: 'Finalized',
                    },
                  ].map((entry) => (
                    <div
                      key={entry.title}
                      className="rounded-lg border border-slate-200 dark:border-[#1E3154] bg-slate-50/80 dark:bg-[#0C1629] px-3.5 py-2.5 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                          {entry.title}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                          {entry.detail}
                        </p>
                      </div>
                      <StatusBadge label={entry.status} compact />
                    </div>
                  ))}
                </motion.div>
              )}

              {mode === 'mobile' && (
                <motion.div
                  key="mobile"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.18, ease: EASE_ARCHITECTURAL }}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center"
                >
                  <div className="sm:col-span-6 rounded-xl bg-[#0B1528] border border-[#1E355C] p-3.5 text-white space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-slate-300">
                        Field Guard Mobile
                      </span>
                      <StatusBadge label="On Duty" compact />
                    </div>
                    <div>
                      <p className="text-[11px] text-slate-400">Assigned Site</p>
                      <p className="text-xs font-bold text-white mt-0.5">
                        Corporate Plaza · Main Gate
                      </p>
                    </div>
                    <div className="h-9 rounded-lg bg-[#10A878] flex items-center justify-center gap-1.5 text-xs font-bold text-white">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>REPORT ON DUTY</span>
                    </div>
                  </div>
                  <div className="sm:col-span-6 grid grid-cols-2 gap-2">
                    {[
                      { icon: BookOpen, label: 'Occurrence Log', tone: 'text-[#10A878]' },
                      { icon: AlertTriangle, label: 'Report Incident', tone: 'text-amber-500' },
                      { icon: Camera, label: 'Photo Evidence', tone: 'text-sky-500' },
                      { icon: FileCheck2, label: 'Close Shift', tone: 'text-emerald-500' },
                    ].map((action) => {
                      const ActionIcon = action.icon;
                      return (
                        <div
                          key={action.label}
                          className="rounded-lg border border-slate-200 dark:border-[#1E3154] bg-slate-50 dark:bg-[#0C1629] p-3 flex flex-col items-center justify-center text-center gap-1.5"
                        >
                          <ActionIcon className={`w-4 h-4 ${action.tone}`} />
                          <span className="text-[11px] font-semibold text-slate-800 dark:text-slate-100">
                            {action.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}

interface PortalFrameProps {
  portalId: 'company' | 'supervisor' | 'guard';
}

export function PortalMockupFrame({ portalId }: PortalFrameProps) {
  if (portalId === 'company') {
    return (
      <div className="rounded-2xl border border-slate-200 dark:border-[#1E2E4A] bg-[#F1F5F9] dark:bg-[#0B1324] p-4 sm:p-6 shadow-lg space-y-4">
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-[#1E2E4A] pb-3">
          <div className="flex items-center gap-2">
            <Building2 className="w-4 h-4 text-[#10A878]" />
            <span className="text-xs font-bold text-slate-900 dark:text-white">
              Security Company Management Console
            </span>
          </div>
          <StatusBadge label="Live Workspace" compact />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <PreviewKpiTile label="On Duty" value="Live GPS" tone="navy" icon={Shield} />
          <PreviewKpiTile label="Locations" value="Multi-Site" tone="emerald" icon={MapPin} />
          <PreviewKpiTile label="Incidents" value="Real-Time" tone="amber" icon={AlertTriangle} />
          <PreviewKpiTile label="Attendance" value="Tracked" tone="indigo" icon={Users} />
        </div>
        <ShowcaseVectorMap heightClass="h-56" />
      </div>
    );
  }

  if (portalId === 'supervisor') {
    return (
      <div className="rounded-2xl border border-slate-200 dark:border-[#1E2E4A] bg-[#F1F5F9] dark:bg-[#0B1324] p-4 sm:p-6 shadow-lg space-y-4">
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-[#1E2E4A] pb-3">
          <div className="flex items-center gap-2">
            <ClipboardCheck className="w-4 h-4 text-[#10A878]" />
            <span className="text-xs font-bold text-slate-900 dark:text-white">
              Supervisor Command &amp; Report Review
            </span>
          </div>
          <StatusBadge label="Field Ops" compact />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <PreviewKpiTile label="Assigned" value="Team Scope" tone="navy" icon={Users} />
          <PreviewKpiTile label="On Duty" value="Live Sync" tone="emerald" icon={CheckCircle2} />
          <PreviewKpiTile label="Open Alerts" value="Priority" tone="amber" icon={AlertTriangle} />
          <PreviewKpiTile label="Review Queue" value="Verified" tone="indigo" icon={FileCheck2} />
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-[#1E2E4A] bg-white dark:bg-[#121E36] divide-y divide-slate-200 dark:divide-[#1E2E4A]">
          {[
            {
              title: 'Shift Handover Verification · Assigned Station',
              status: 'Awaiting Review',
            },
            {
              title: 'Perimeter Patrol Audit · Client Post',
              status: 'Finalized',
            },
            {
              title: 'Field Incident Escalation · Priority Follow-Up',
              status: 'Investigating',
            },
          ].map((row) => (
            <div key={row.title} className="px-4 py-3 flex items-center justify-between gap-3">
              <span className="text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">
                {row.title}
              </span>
              <StatusBadge label={row.status} compact />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-center py-2">
      <div className="w-full max-w-[340px] rounded-3xl border-4 border-[#10213D] bg-[#0B1324] text-white p-4 shadow-2xl space-y-3.5">
        <div className="flex items-center justify-between pb-2 border-b border-white/10">
          <BrandLogo size="sm" lightText />
          <StatusBadge label="On Duty" compact />
        </div>
        <div className="rounded-xl bg-[#121E36] border border-[#1E355C] p-3.5 space-y-1.5">
          <p className="text-[11px] font-semibold text-slate-400">Assigned Site &amp; Post</p>
          <p className="text-sm font-bold text-white">Client Security Station</p>
          <div className="flex items-center justify-between text-xs text-slate-300 pt-1">
            <span>Assigned Post Gate</span>
            <span className="font-mono-tabular text-[#10A878] font-bold">Active Shift</span>
          </div>
        </div>
        <div className="h-11 rounded-xl bg-[#10A878] text-white text-xs font-bold flex items-center justify-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          <span>REPORT ON DUTY</span>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-xl bg-[#121E36] border border-[#1E2E4A] p-3 flex flex-col items-center gap-1.5 text-center">
            <BookOpen className="w-4 h-4 text-[#10A878]" />
            <span className="text-xs font-semibold">Record Observation</span>
          </div>
          <div className="rounded-xl bg-[#121E36] border border-[#1E2E4A] p-3 flex flex-col items-center gap-1.5 text-center">
            <AlertTriangle className="w-4 h-4 text-amber-400" />
            <span className="text-xs font-semibold">Report Incident</span>
          </div>
          <div className="rounded-xl bg-[#121E36] border border-[#1E2E4A] p-3 flex flex-col items-center gap-1.5 text-center">
            <Camera className="w-4 h-4 text-blue-400" />
            <span className="text-xs font-semibold">Capture Evidence</span>
          </div>
          <div className="rounded-xl bg-[#121E36] border border-[#1E2E4A] p-3 flex flex-col items-center gap-1.5 text-center">
            <FileCheck2 className="w-4 h-4 text-emerald-400" />
            <span className="text-xs font-semibold">Close Shift</span>
          </div>
        </div>
      </div>
    </div>
  );
}
