import { useEffect, useRef, useState } from 'react';
import {
    RiAddLine,
    RiPauseFill,
    RiPlayFill,
    RiSkipBackFill,
    RiSkipForwardFill,
    RiVolumeDownLine,
    RiVolumeMuteLine,
    RiVolumeUpLine,
} from '@remixicon/react';

// Symmetrical center-axis waveform heights matching the frosted player reference
const BARS = Array.from({ length: 44 }, (_, i) =>
    Math.round(5 + Math.abs(Math.sin(i * 0.55) * 16) + ((i * 7) % 9))
);

function formatTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Right side of the main frosted player: matched in height to the 248px cover square.
 */
export default function PlayerBar({
    mood,
    hasLockedMood,
    currentSong,
    isPlaying,
    isRunning,
    status,
    onTogglePlay,
    onPlayingChange,
    onNext,
    onPrev,
    onOpenAddSong,
    scanControl,
    heroScanControl,
}) {
    const audioRef = useRef(null);
    const volumeHideTimerRef = useRef(null);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [volume, setVolume] = useState(0.8);
    const [isMuted, setIsMuted] = useState(false);
    const [showVolume, setShowVolume] = useState(false);

    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;
        audio.volume = isMuted ? 0 : volume;
    }, [volume, isMuted]);

    useEffect(() => {
        return () => {
            if (volumeHideTimerRef.current) {
                clearTimeout(volumeHideTimerRef.current);
            }
        };
    }, []);

    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;

        if (!currentSong?.audio) {
            audio.pause();
            return;
        }

        if (isPlaying) {
            audio.play().catch((err) => {
                console.warn('Playback prevented:', err);
                onPlayingChange(false);
            });
        } else {
            audio.pause();
        }
    }, [currentSong, isPlaying, onPlayingChange]);

    const handleBarSeek = (barIndex) => {
        const audio = audioRef.current;
        if (!audio || !duration) return;
        const targetTime = ((barIndex + 1) / BARS.length) * duration;
        audio.currentTime = targetTime;
        setCurrentTime(targetTime);
    };

    const updateVolumeFromPointer = (clientY, rect) => {
        const ratio = 1 - (clientY - rect.top) / rect.height;
        const nextVolume = Math.min(1, Math.max(0, Math.round(ratio * 100) / 100));
        setVolume(nextVolume);
        if (nextVolume > 0 && isMuted) {
            setIsMuted(false);
        }
    };

    const openVolumePopover = () => {
        if (volumeHideTimerRef.current) {
            clearTimeout(volumeHideTimerRef.current);
            volumeHideTimerRef.current = null;
        }
        setShowVolume(true);
    };

    const scheduleCloseVolumePopover = () => {
        volumeHideTimerRef.current = setTimeout(() => {
            setShowVolume(false);
        }, 180);
    };

    const effectiveVolume = isMuted ? 0 : volume;
    const VolumeIcon =
        effectiveVolume === 0
            ? RiVolumeMuteLine
            : effectiveVolume < 0.5
              ? RiVolumeDownLine
              : RiVolumeUpLine;

    const filledBars = currentSong
        ? duration > 0
            ? Math.round((currentTime / duration) * BARS.length)
            : 0
        : 0;

    return (
        <div className="flex min-w-0 flex-col justify-between sm:h-[248px]">
            <audio
                ref={audioRef}
                src={currentSong?.audio}
                preload="metadata"
                onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
                onLoadedMetadata={(e) => {
                    setCurrentTime(0);
                    setDuration(e.currentTarget.duration || 0);
                }}
                onEnded={onNext}
            />

            {/* Top subtle meta + Scan & Add controls */}
            <div className="flex items-center justify-between gap-3">
                <p className="truncate text-xs text-white/55">
                    {currentSong
                        ? `Now playing · ${mood} mix`
                        : hasLockedMood
                          ? `${mood} mix`
                          : 'Moody Player'}
                </p>

                <div className="flex shrink-0 items-center gap-2">
                    {scanControl}
                    <button
                        type="button"
                        onClick={onOpenAddSong}
                        title="Add song"
                        aria-label="Add song"
                        className="flex h-8 w-8 items-center justify-center rounded-full bg-white/[0.08] text-white/80 ring-1 ring-white/15 transition hover:bg-white/[0.15] hover:text-white active:scale-95"
                    >
                        <RiAddLine size={16} aria-hidden="true" />
                    </button>
                </div>
            </div>

            {!currentSong ? (
                <div className="my-auto flex flex-col items-start gap-3 py-4">
                    <h1 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                        {hasLockedMood ? (
                            <span className="capitalize">No tracks for {mood}</span>
                        ) : (
                            'Music for your mood'
                        )}
                    </h1>
                    <p className="text-sm text-white/60">
                        {status && !isRunning
                            ? status
                            : 'Scan your face to match tracks, or upload your own.'}
                    </p>
                    {!isRunning && <div className="mt-1">{heroScanControl}</div>}
                </div>
            ) : (
                <>
                    {/* Track title & artist */}
                    <div className="min-w-0">
                        <h1 className="font-display truncate text-2xl font-bold leading-tight tracking-tight text-white sm:text-3xl">
                            {currentSong.title}
                        </h1>
                        <p className="mt-0.5 truncate text-sm text-white/60">
                            {currentSong.artist || mood}
                        </p>
                    </div>

                    {/* Symmetrical center-axis waveform */}
                    <div>
                        <div className="flex h-9 items-center justify-between gap-[3px]">
                            {BARS.map((h, i) => (
                                <span
                                    key={i}
                                    onClick={() => handleBarSeek(i)}
                                    className={`w-[2.5px] shrink-0 cursor-pointer rounded-full transition-colors ${
                                        i < filledBars
                                            ? 'bg-white'
                                            : 'bg-white/25 hover:bg-white/55'
                                    }`}
                                    style={{ height: `${h}px` }}
                                />
                            ))}
                        </div>
                        <div className="mt-1 flex justify-between text-[11px] tabular-nums text-white/45">
                            <span>{formatTime(currentTime)}</span>
                            <span>{formatTime(duration)}</span>
                        </div>
                    </div>

                    {/* Transport buttons + compact volume popover */}
                    <div className="grid grid-cols-[1fr_auto_1fr] items-center">
                        <div className="flex items-center justify-end pr-6">
                            <button
                                type="button"
                                onClick={onPrev}
                                aria-label="Previous"
                                className="flex h-9 w-9 items-center justify-center rounded-full text-white/80 transition hover:bg-white/10 hover:text-white active:scale-95"
                            >
                                <RiSkipBackFill size={21} aria-hidden="true" />
                            </button>
                        </div>

                        <button
                            type="button"
                            onClick={onTogglePlay}
                            aria-label={isPlaying ? 'Pause' : 'Play'}
                            className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-black shadow-[0_8px_24px_rgba(255,255,255,0.25)] transition hover:scale-105 active:scale-95"
                        >
                            {isPlaying ? (
                                <RiPauseFill size={21} aria-hidden="true" />
                            ) : (
                                <RiPlayFill size={21} className="translate-x-[1px]" aria-hidden="true" />
                            )}
                        </button>

                        <div className="flex items-center justify-between pl-6">
                            <button
                                type="button"
                                onClick={onNext}
                                aria-label="Next"
                                className="flex h-9 w-9 items-center justify-center rounded-full text-white/80 transition hover:bg-white/10 hover:text-white active:scale-95"
                            >
                                <RiSkipForwardFill size={21} aria-hidden="true" />
                            </button>

                            <div
                                className="relative flex items-center"
                                onMouseEnter={openVolumePopover}
                                onMouseLeave={scheduleCloseVolumePopover}
                            >
                                {showVolume && (
                                    <div className="absolute bottom-11 left-1/2 z-30 flex -translate-x-1/2 flex-col items-center gap-2 rounded-full bg-black/85 px-2.5 py-3 shadow-2xl ring-1 ring-white/15 backdrop-blur-xl">
                                        <div
                                            role="slider"
                                            tabIndex={0}
                                            aria-label="Volume"
                                            aria-valuemin={0}
                                            aria-valuemax={100}
                                            aria-valuenow={Math.round(effectiveVolume * 100)}
                                            onPointerDown={(e) => {
                                                e.currentTarget.setPointerCapture(e.pointerId);
                                                updateVolumeFromPointer(
                                                    e.clientY,
                                                    e.currentTarget.getBoundingClientRect()
                                                );
                                            }}
                                            onPointerMove={(e) => {
                                                if (e.buttons !== 1) return;
                                                updateVolumeFromPointer(
                                                    e.clientY,
                                                    e.currentTarget.getBoundingClientRect()
                                                );
                                            }}
                                            onKeyDown={(e) => {
                                                if (e.key === 'ArrowUp' || e.key === 'ArrowRight') {
                                                    e.preventDefault();
                                                    setIsMuted(false);
                                                    setVolume((v) =>
                                                        Math.min(1, +(v + 0.05).toFixed(2))
                                                    );
                                                } else if (
                                                    e.key === 'ArrowDown' ||
                                                    e.key === 'ArrowLeft'
                                                ) {
                                                    e.preventDefault();
                                                    setVolume((v) =>
                                                        Math.max(0, +(v - 0.05).toFixed(2))
                                                    );
                                                }
                                            }}
                                            className="relative flex h-24 w-4 cursor-pointer touch-none items-end justify-center"
                                        >
                                            <div className="relative h-full w-1 overflow-hidden rounded-full bg-white/20">
                                                <div
                                                    className="absolute bottom-0 left-0 right-0 rounded-full bg-white"
                                                    style={{ height: `${effectiveVolume * 100}%` }}
                                                />
                                            </div>
                                            <span
                                                className="pointer-events-none absolute h-2.5 w-2.5 translate-y-1/2 rounded-full bg-white shadow"
                                                style={{ bottom: `${effectiveVolume * 100}%` }}
                                            />
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => setIsMuted((prev) => !prev)}
                                            className="text-white/75 hover:text-white"
                                            aria-label={isMuted ? 'Unmute' : 'Mute'}
                                        >
                                            <VolumeIcon size={15} aria-hidden="true" />
                                        </button>
                                    </div>
                                )}

                                <button
                                    type="button"
                                    onClick={() => setShowVolume((prev) => !prev)}
                                    className={`flex h-9 w-9 items-center justify-center rounded-full transition hover:bg-white/10 hover:text-white active:scale-95 ${
                                        isMuted || showVolume
                                            ? 'bg-white/10 text-white'
                                            : 'text-white/65'
                                    }`}
                                    aria-label="Volume controls"
                                    aria-expanded={showVolume}
                                >
                                    <VolumeIcon size={18} aria-hidden="true" />
                                </button>
                            </div>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}
