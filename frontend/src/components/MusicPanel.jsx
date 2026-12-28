import { useEffect, useRef, useState } from 'react';
import { RiMusic2Fill, RiPauseFill, RiPlayFill } from '@remixicon/react';

function QueueThumb({ artwork, title }) {
    const [failedSrc, setFailedSrc] = useState(null);
    const showArtwork = Boolean(artwork) && failedSrc !== artwork;

    if (showArtwork) {
        return (
            <img
                src={artwork}
                alt={title}
                draggable={false}
                onError={() => setFailedSrc(artwork)}
                className="block h-full w-full select-none object-cover"
            />
        );
    }

    return (
        <div className="flex h-full w-full items-center justify-center bg-white/[0.08] text-white/50">
            <RiMusic2Fill size={18} aria-hidden="true" />
        </div>
    );
}

/**
 * Bottom horizontal "Up next" cover-art dock with smooth hover lift,
 * mouse wheel scrolling, and click-and-drag scrolling.
 */
export default function MusicPanel({
    mood,
    hasLockedMood,
    songs = [],
    currentSongId,
    isPlaying,
    onSelectSong,
}) {
    const dockRef = useRef(null);
    const dragRef = useRef({ active: false, startX: 0, scrollLeft: 0, moved: false });
    const [hoveredIndex, setHoveredIndex] = useState(null);

    useEffect(() => {
        if (dockRef.current) {
            dockRef.current.scrollLeft = 0;
        }
    }, [songs]);

    useEffect(() => {
        const el = dockRef.current;
        if (!el) return;

        const handleWheel = (e) => {
            if (el.scrollWidth <= el.clientWidth) return;
            const delta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
            if (delta !== 0) {
                e.preventDefault();
                el.scrollLeft += delta;
            }
        };

        el.addEventListener('wheel', handleWheel, { passive: false });
        return () => el.removeEventListener('wheel', handleWheel);
    }, [songs.length]);

    const handlePointerDown = (e) => {
        const el = dockRef.current;
        if (!el || e.button !== 0) return;
        dragRef.current = {
            active: true,
            startX: e.clientX,
            scrollLeft: el.scrollLeft,
            moved: false,
        };
    };

    const handlePointerMove = (e) => {
        const el = dockRef.current;
        const drag = dragRef.current;
        if (!el || !drag.active) return;

        const dx = e.clientX - drag.startX;
        if (Math.abs(dx) > 5) {
            drag.moved = true;
        }
        if (drag.moved) {
            el.scrollLeft = drag.scrollLeft - dx;
        }
    };

    const handlePointerUp = () => {
        dragRef.current.active = false;
    };

    const handleTrackClick = (index) => {
        if (dragRef.current.moved) {
            dragRef.current.moved = false;
            return;
        }
        onSelectSong(index);
    };

    const hoveredSong = hoveredIndex !== null ? songs[hoveredIndex] : null;

    return (
        <div className="mt-5">
            <div className="mb-2 flex items-center justify-between gap-4 text-xs text-white/55">
                <span className="shrink-0">Up next</span>
                <span className="truncate text-right">
                    {hoveredSong
                        ? `${hoveredSong.title} · ${hoveredSong.artist || mood}`
                        : hasLockedMood
                          ? `${songs.length} ${songs.length === 1 ? 'track' : 'tracks'} · ${mood}`
                          : '0 tracks'}
                </span>
            </div>

            <div
                ref={dockRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                onPointerLeave={() => {
                    handlePointerUp();
                    setHoveredIndex(null);
                }}
                className="flex cursor-grab items-center gap-3 overflow-x-auto rounded-2xl bg-black/30 px-4 pb-3 pt-6 ring-1 ring-white/10 active:cursor-grabbing [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
                {songs.length > 0 ? (
                    songs.map((song, i) => {
                        const isCurrent = song._id === currentSongId;
                        const isCurrentPlaying = isCurrent && isPlaying;
                        return (
                            <button
                                key={song._id || song.title + i}
                                type="button"
                                onMouseEnter={() => setHoveredIndex(i)}
                                onMouseLeave={() => setHoveredIndex(null)}
                                onClick={() => handleTrackClick(i)}
                                title={`${song.title} — ${song.artist || mood}`}
                                aria-label={`${isCurrentPlaying ? 'Pause' : 'Play'} ${song.title}`}
                                className={`group relative h-16 w-16 shrink-0 origin-bottom overflow-hidden rounded-xl transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform hover:z-10 hover:-translate-y-1.5 hover:scale-[1.14] hover:opacity-100 hover:shadow-[0_12px_26px_rgba(0,0,0,0.65)] ${
                                    isCurrent
                                        ? 'z-[1] -translate-y-1 scale-[1.06] ring-2 ring-white shadow-[0_8px_22px_rgba(255,255,255,0.2)]'
                                        : 'opacity-70'
                                }`}
                            >
                                <QueueThumb artwork={song.artwork} title={song.title} />
                                <span
                                    className={`absolute inset-0 flex items-center justify-center bg-black/45 text-white transition-opacity duration-200 ${
                                        isCurrentPlaying
                                            ? 'opacity-100'
                                            : 'opacity-0 group-hover:opacity-100'
                                    }`}
                                >
                                    {isCurrentPlaying ? (
                                        <RiPauseFill size={18} aria-hidden="true" />
                                    ) : (
                                        <RiPlayFill size={18} aria-hidden="true" />
                                    )}
                                </span>
                            </button>
                        );
                    })
                ) : (
                    <div className="flex h-16 w-full items-center justify-center text-xs text-white/40">
                        {hasLockedMood
                            ? `No tracks found for "${mood}"`
                            : 'Your mood tracks will appear here'}
                    </div>
                )}
            </div>
        </div>
    );
}
