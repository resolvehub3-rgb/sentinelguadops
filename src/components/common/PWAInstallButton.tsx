import React, { useState } from 'react';
import { Download, Share, PlusSquare, X } from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';

const APP_ICON_SRC = '/assets/aistudio/Glossy_Shield_Security_Applogo_30898b7f.png';

interface PWAInstallButtonProps {
  variant?: 'header' | 'mobile' | 'dark';
}

export function PWAInstallButton({ variant = 'header' }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const buttonClass =
    variant === 'mobile'
      ? 'h-11 w-full rounded-xl border border-[#10A878]/40 bg-[#10A878]/10 text-[#10A878] text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors hover:bg-[#10A878]/20 cursor-pointer'
      : variant === 'dark'
        ? 'h-9 px-3 rounded-lg border border-white/20 bg-white/10 text-white hover:bg-white/15 text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer'
        : 'h-9 px-3 rounded-lg border border-slate-200 dark:border-[#24395D] text-slate-700 dark:text-slate-200 hover:border-[#10A878] hover:text-[#10A878] text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer';

  if (isInstallable) {
    return (
      <button type="button" onClick={() => void install()} className={buttonClass}>
        <Download className="w-3.5 h-3.5 shrink-0" />
        <span>Install App</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={buttonClass}
        >
          <Download className="w-3.5 h-3.5 shrink-0" />
          <span>Install App</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
          >
            <div className="w-full max-w-sm rounded-2xl border border-slate-200 dark:border-[#1E2E4A] bg-white dark:bg-[#121E36] p-6 shadow-2xl text-slate-900 dark:text-slate-100">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-white border border-slate-200/80 p-1 flex items-center justify-center shrink-0 shadow-xs">
                    <img
                      src={APP_ICON_SRC}
                      alt="SamleyGuardOs app icon"
                      className="w-full h-full object-contain"
                    />
                  </div>
                  <div>
                    <h3 id="ios-install-title" className="text-base font-bold">
                      Install SamleyGuardOs
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Add to your iPhone or iPad home screen
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close install instructions"
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="mt-5 space-y-3 text-xs text-slate-600 dark:text-slate-300">
                <div className="flex items-center gap-2.5">
                  <Share className="w-4 h-4 text-[#10A878] shrink-0" />
                  <span>
                    1. Tap the <strong>Share</strong> button in the Safari toolbar.
                  </span>
                </div>
                <div className="flex items-center gap-2.5">
                  <PlusSquare className="w-4 h-4 text-[#10A878] shrink-0" />
                  <span>
                    2. Scroll down and tap <strong>Add to Home Screen</strong>.
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-6 h-10 w-full rounded-xl bg-[#10A878] hover:bg-[#0E9369] text-white text-xs font-bold transition-colors cursor-pointer"
              >
                Got it
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
}
