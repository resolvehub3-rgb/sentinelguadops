import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { BookOpen, Clock, Layers, MapPin, ShieldCheck } from 'lucide-react';
import { TRUST_STRIP_ITEMS } from '../../data/marketingContent';

interface PillarVisualMeta {
  index: string;
  subtitle: string;
  Icon: typeof Clock;
}

const PILLAR_META: Record<string, PillarVisualMeta> = {
  'Guard Attendance & Shift Verification': {
    index: '01',
    subtitle: 'Timestamped post check-ins',
    Icon: Clock,
  },
  'Digital Occurrence & Incident Reporting': {
    index: '02',
    subtitle: 'Structured field logbooks',
    Icon: BookOpen,
  },
  'Live Operational Visibility': {
    index: '03',
    subtitle: 'Active site & GPS tracking',
    Icon: MapPin,
  },
  'Structured Multi-Role Dashboards': {
    index: '04',
    subtitle: 'Owner, supervisor & guard views',
    Icon: Layers,
  },
};

function PillarCard({
  label,
  index,
  subtitle,
  Icon,
  sequenceOrder,
  reduceMotion,
}: {
  label: string;
  index: string;
  subtitle: string;
  Icon: typeof Clock;
  sequenceOrder: number;
  reduceMotion: boolean | null;
}) {
  return (
    <motion.div
      animate={
        reduceMotion
          ? undefined
          : {
              y: [0, -2.5, 0],
            }
      }
      transition={
        reduceMotion
          ? undefined
          : {
              duration: 3.6,
              repeat: Infinity,
              ease: 'easeInOut',
              delay: sequenceOrder * 0.45,
            }
      }
      className="shrink-0 min-w-[330px] sm:min-w-[360px] rounded-xl border border-white/12 bg-white/[0.04] hover:bg-white/[0.08] hover:border-[#10A878]/50 px-5 py-3.5 flex items-center gap-3.5 transition-colors duration-200"
    >
      <div className="w-9 h-9 rounded-lg bg-[#10A878]/15 border border-[#10A878]/30 text-[#10A878] flex items-center justify-center shrink-0">
        <Icon className="w-4 h-4" />
      </div>
      <div className="min-w-0">
        <div className="flex items-center gap-2">
          <span className="font-mono-tabular text-[11px] font-semibold text-[#10A878]">
            {index}
          </span>
          <span aria-hidden="true" className="text-slate-500 text-xs">
            /
          </span>
          <span className="text-xs sm:text-[13px] font-bold text-white whitespace-nowrap">
            {label}
          </span>
        </div>
        <p className="text-[11px] font-medium text-slate-300/85 mt-0.5 whitespace-nowrap">
          {subtitle}
        </p>
      </div>
    </motion.div>
  );
}

export function OperationalPillarsMarquee() {
  const reduceMotion = useReducedMotion();

  const items = TRUST_STRIP_ITEMS.map((label, idx) => {
    const meta = PILLAR_META[label] ?? {
      index: String(idx + 1).padStart(2, '0'),
      subtitle: 'Enterprise guard operations',
      Icon: ShieldCheck,
    };
    return { label, ...meta };
  });

  if (reduceMotion) {
    return (
      <section
        aria-label="Core operational pillars"
        className="py-6 bg-[#0B172C] text-white border-b border-[#1E355C]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" role="list">
            {items.map((item, idx) => (
              <div key={item.label} role="listitem">
                <PillarCard
                  label={item.label}
                  index={item.index}
                  subtitle={item.subtitle}
                  Icon={item.Icon}
                  sequenceOrder={idx}
                  reduceMotion={reduceMotion}
                />
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label="Core operational pillars"
      data-testid="operational-pillars-marquee"
      className="relative py-5 bg-[#0B172C] text-white border-b border-[#1E355C] overflow-hidden operational-marquee-wrapper"
    >
      {/* Subtle architectural edge fade masks */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 w-12 sm:w-24 bg-gradient-to-r from-[#0B172C] to-transparent z-10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 w-12 sm:w-24 bg-gradient-to-l from-[#0B172C] to-transparent z-10"
      />

      <div className="w-max flex items-center animate-operational-marquee">
        {/* Primary accessible list */}
        <div className="flex items-center gap-5 pr-5 shrink-0" role="list">
          {items.map((item, idx) => (
            <div key={item.label} role="listitem">
              <PillarCard
                label={item.label}
                index={item.index}
                subtitle={item.subtitle}
                Icon={item.Icon}
                sequenceOrder={idx}
                reduceMotion={reduceMotion}
              />
            </div>
          ))}
        </div>

        {/* Seamless visual continuation track */}
        <div className="flex items-center gap-5 pr-5 shrink-0" aria-hidden="true">
          {items.map((item, idx) => (
            <PillarCard
              key={`${item.label}-loop`}
              label={item.label}
              index={item.index}
              subtitle={item.subtitle}
              Icon={item.Icon}
              sequenceOrder={idx}
              reduceMotion={reduceMotion}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
