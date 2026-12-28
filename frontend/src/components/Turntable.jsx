import { useState } from 'react';
import {
    RiCameraLine,
    RiEmotion2Line,
    RiEmotionHappyLine,
    RiEmotionLaughLine,
    RiEmotionNormalLine,
    RiEmotionSadLine,
    RiEmotionUnhappyLine,
    RiLoader4Line,
    RiMusic2Fill,
} from '@remixicon/react';

const MOOD_ICONS = {
    happy: RiEmotionHappyLine,
    sad: RiEmotionSadLine,
    angry: RiEmotionUnhappyLine,
    fearful: RiEmotion2Line,
    disgusted: RiEmotionUnhappyLine,
    surprised: RiEmotionLaughLine,
    neutral: RiEmotionNormalLine,
};

/**
 * Left 232x232 square frame: displays crisp song cover art,
 * and seamlessly switches to the live webcam feed during mood scanning.
 */
export default function Turntable({
    videoRef,
    isRunning,
    isLoading,
    status,
    mood,
    hasLockedMood,
    currentSong,
}) {
    const [failedArtworkSrc, setFailedArtworkSrc] = useState(null);

    const MoodIcon = MOOD_ICONS[mood] || RiCameraLine;
    const showArtwork =
        Boolean(currentSong?.artwork) && failedArtworkSrc !== currentSong?.artwork;

    return (
        <div className="relative mx-auto aspect-square w-full max-w-[248px] overflow-hidden rounded-2xl bg-white/[0.06] shadow-[0_20px_50px_rgba(0,0,0,0.55)] ring-1 ring-white/15 sm:h-[248px]">
            <video
                ref={videoRef}
                autoPlay
                muted
                playsInline
                className={`block h-full w-full -scale-x-100 object-cover ${
                    isRunning ? 'opacity-100' : 'opacity-0'
                }`}
            />

            {!isRunning && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/35 text-center">
                    {isLoading ? (
                        <div className="flex flex-col items-center gap-2.5">
                            <RiLoader4Line
                                size={28}
                                className="animate-spin text-white/80"
                                aria-hidden="true"
                            />
                            <span className="text-xs text-white/60">Starting camera...</span>
                        </div>
                    ) : showArtwork ? (
                        <img
                            src={currentSong.artwork}
                            alt={currentSong.title}
                            onError={() => setFailedArtworkSrc(currentSong.artwork)}
                            className="block h-full w-full object-cover"
                        />
                    ) : currentSong ? (
                        <RiMusic2Fill size={48} className="text-white/30" aria-hidden="true" />
                    ) : (
                        <div className="flex flex-col items-center gap-2.5 px-5">
                            <div className="flex h-13 w-13 items-center justify-center rounded-full bg-white/[0.08] ring-1 ring-white/15">
                                <MoodIcon size={24} className="text-white/80" aria-hidden="true" />
                            </div>
                            <p className="text-xs text-white/60">
                                {hasLockedMood ? `Mood: ${mood}` : 'Camera preview'}
                            </p>
                        </div>
                    )}
                </div>
            )}

            {isRunning && (
                <div className="absolute inset-x-3 bottom-3 flex items-center justify-center gap-2 rounded-full bg-black/65 px-3 py-1 backdrop-blur-md">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-red-400" />
                    <span className="text-[11px] font-medium text-white">
                        {status || 'Scanning...'}
                    </span>
                </div>
            )}
        </div>
    );
}
