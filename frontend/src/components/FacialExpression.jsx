import { RiCameraLine, RiLoader4Line, RiRefreshLine, RiStopFill } from '@remixicon/react';

/**
 * Compact scan trigger placed in the top-right action bar (or hero CTA before first scan).
 */
export default function FacialExpression({
    isRunning,
    isLoading,
    hasLockedMood,
    prominent = false,
    onStart,
    onStop,
}) {
    if (isRunning) {
        return (
            <button
                type="button"
                onClick={onStop}
                className="inline-flex items-center gap-1.5 rounded-full bg-red-500/20 px-3.5 py-1.5 text-xs font-medium text-red-200 ring-1 ring-red-400/40 transition hover:bg-red-500/30 active:scale-95"
            >
                <RiStopFill size={14} aria-hidden="true" />
                Stop
            </button>
        );
    }

    return (
        <button
            type="button"
            onClick={onStart}
            disabled={isLoading}
            className={`inline-flex items-center gap-1.5 rounded-full transition active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 ${
                prominent
                    ? 'bg-white px-5 py-2.5 text-xs font-semibold text-black shadow-lg hover:bg-white/90'
                    : 'bg-white/[0.08] px-3 py-1.5 text-xs font-medium text-white/85 ring-1 ring-white/15 hover:bg-white/[0.15] hover:text-white'
            }`}
        >
            {isLoading ? (
                <>
                    <RiLoader4Line size={14} className="animate-spin" aria-hidden="true" />
                    Preparing...
                </>
            ) : hasLockedMood ? (
                <>
                    <RiRefreshLine size={14} aria-hidden="true" />
                    Scan again
                </>
            ) : (
                <>
                    <RiCameraLine size={14} aria-hidden="true" />
                    Scan mood
                </>
            )}
        </button>
    );
}
