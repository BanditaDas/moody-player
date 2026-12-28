import { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import FacialExpression from './components/FacialExpression';
import Turntable from './components/Turntable';
import MusicPanel from './components/MusicPanel';
import PlayerBar from './components/PlayerBar';
import AddSongModal from './components/AddSongModal';
import { useFacialExpression } from './hooks/useFacialExpression';

const API_BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/+$/, '');

function App() {
    const {
        videoRef,
        mood,
        scanId,
        hasLockedMood,
        status,
        isRunning,
        isLoading,
        startDetection,
        stopDetection,
    } = useFacialExpression();

    const [songs, setSongs] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const previousSongIdsRef = useRef([]);

    const currentSong = songs[currentIndex] || null;

    useEffect(() => {
        if (!hasLockedMood) return;

        const controller = new AbortController();
        const exclude = previousSongIdsRef.current.slice(0, 24).join(',');

        axios
            .get(`${API_BASE_URL}/songs`, {
                params: exclude ? { mood, exclude } : { mood },
                signal: controller.signal,
            })
            .then((res) => {
                const fetched = res.data?.songs || [];
                previousSongIdsRef.current = fetched.map((s) => s._id).filter(Boolean);
                setSongs(fetched);
                setCurrentIndex(0);
                setIsPlaying(false);
            })
            .catch((err) => {
                if (!axios.isCancel(err)) {
                    console.error('Failed to fetch songs:', err);
                    setSongs([]);
                    setIsPlaying(false);
                }
            });

        return () => controller.abort();
    }, [mood, hasLockedMood, scanId]);

    const handleSelectSong = (index) => {
        if (index === currentIndex) {
            setIsPlaying((prev) => !prev);
            return;
        }
        setCurrentIndex(index);
        setIsPlaying(true);
    };

    const handleNext = () => {
        if (songs.length === 0) return;
        setCurrentIndex((prev) => (prev + 1) % songs.length);
        setIsPlaying(true);
    };

    const handlePrev = () => {
        if (songs.length === 0) return;
        setCurrentIndex((prev) => (prev - 1 + songs.length) % songs.length);
        setIsPlaying(true);
    };

    const handleSongAdded = (newSong) => {
        if (!hasLockedMood || newSong.mood !== mood) return;
        setSongs((prev) => [newSong, ...prev]);
        setCurrentIndex(0);
        setIsPlaying(false);
    };

    return (
        <div className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-[#0e0b0a] p-4 text-white sm:p-8">
            {/* Soft blurred backdrop derived from current song artwork */}
            {currentSong?.artwork && (
                <img
                    src={currentSong.artwork}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none fixed inset-0 h-full w-full scale-110 object-cover opacity-55 blur-[95px] transition-opacity duration-700"
                />
            )}
            <div
                className="pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_top,rgba(255,140,80,0.12),rgba(0,0,0,0.68))]"
                aria-hidden="true"
            />

            {/* Single focused frosted glass player card */}
            <main className="relative z-10 w-full max-w-[780px] rounded-[28px] bg-black/45 p-5 shadow-[0_32px_90px_rgba(0,0,0,0.72)] ring-1 ring-white/15 backdrop-blur-2xl sm:p-7">
                <div className="grid items-stretch gap-7 sm:grid-cols-[248px_1fr]">
                    <Turntable
                        videoRef={videoRef}
                        isRunning={isRunning}
                        isLoading={isLoading}
                        status={status}
                        mood={mood}
                        hasLockedMood={hasLockedMood}
                        currentSong={currentSong}
                    />

                    <PlayerBar
                        mood={mood}
                        hasLockedMood={hasLockedMood}
                        currentSong={currentSong}
                        isPlaying={isPlaying}
                        isRunning={isRunning}
                        status={status}
                        onTogglePlay={() => currentSong && setIsPlaying((prev) => !prev)}
                        onPlayingChange={setIsPlaying}
                        onNext={handleNext}
                        onPrev={handlePrev}
                        onOpenAddSong={() => setIsAddModalOpen(true)}
                        scanControl={
                            <FacialExpression
                                isRunning={isRunning}
                                isLoading={isLoading}
                                hasLockedMood={hasLockedMood}
                                onStart={startDetection}
                                onStop={stopDetection}
                            />
                        }
                        heroScanControl={
                            <FacialExpression
                                isRunning={isRunning}
                                isLoading={isLoading}
                                hasLockedMood={hasLockedMood}
                                prominent
                                onStart={startDetection}
                                onStop={stopDetection}
                            />
                        }
                    />
                </div>

                <MusicPanel
                    mood={mood}
                    hasLockedMood={hasLockedMood}
                    songs={songs}
                    currentSongId={currentSong?._id}
                    isPlaying={isPlaying}
                    onSelectSong={handleSelectSong}
                />
            </main>

            {isAddModalOpen && (
                <AddSongModal
                    isOpen={isAddModalOpen}
                    initialMood={mood}
                    apiBaseUrl={API_BASE_URL}
                    onClose={() => setIsAddModalOpen(false)}
                    onSongAdded={handleSongAdded}
                />
            )}
        </div>
    );
}

export default App;
