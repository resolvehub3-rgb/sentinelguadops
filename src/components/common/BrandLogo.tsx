import React from 'react';

interface BrandLogoProps {
  compact?: boolean;
  lightText?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

const FULL_LOGO_SRC = '/assets/aistudio/Samley_Guard_OS_Corporate_Security_Logo_5b4e6480.png';
const APP_LOGO_SRC = '/assets/aistudio/Glossy_Shield_Security_Applogo_30898b7f.png';

export function BrandLogo({ compact = false, lightText = true, size = 'md' }: BrandLogoProps) {
  if (compact) {
    const boxSize =
      size === 'lg'
        ? 'w-14 h-14 rounded-2xl p-1.5'
        : size === 'sm'
          ? 'w-9 h-9 rounded-lg p-1'
          : 'w-10 h-10 rounded-xl p-1';

    return (
      <div
        className={`inline-flex items-center justify-center shrink-0 select-none bg-white ${boxSize} ${
          lightText
            ? 'shadow-xs ring-1 ring-white/20'
            : 'border border-slate-200/90 dark:border-white/15 shadow-xs'
        }`}
        aria-label="SamleyGuardOs"
      >
        <img
          src={APP_LOGO_SRC}
          alt="SamleyGuardOs"
          className="w-full h-full object-contain pointer-events-none select-none"
        />
      </div>
    );
  }

  const sizeClass =
    size === 'lg'
      ? 'h-[62px] rounded-2xl px-2.5 py-1.5'
      : size === 'sm'
        ? 'h-[38px] rounded-lg px-1.5 py-1'
        : 'h-[48px] rounded-xl px-2 py-1';

  const surfaceClass = lightText
    ? 'bg-white shadow-xs ring-1 ring-white/15'
    : 'bg-white dark:bg-white border border-slate-200/80 dark:border-white/15 shadow-2xs';

  return (
    <div
      className={`inline-flex items-center justify-center overflow-hidden shrink-0 select-none ${sizeClass} ${surfaceClass}`}
    >
      <img
        src={FULL_LOGO_SRC}
        alt="SamleyGuardOs — Security Operating System by Samley Technologies"
        className="h-full w-auto max-w-none object-contain pointer-events-none select-none"
      />
    </div>
  );
}
