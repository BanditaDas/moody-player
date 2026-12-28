import { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import {
    RiCloseLine,
    RiImageAddLine,
    RiLoader4Line,
    RiMusic2Fill,
    RiUploadCloud2Line,
} from '@remixicon/react';

const MOOD_OPTIONS = ['happy', 'sad', 'angry', 'fearful', 'disgusted', 'surprised', 'neutral'];

export default function AddSongModal({ isOpen, initialMood, apiBaseUrl, onClose, onSongAdded }) {
    const dialogRef = useRef(null);
    const [title, setTitle] = useState('');
    const [artist, setArtist] = useState('');
    const [mood, setMood] = useState(
        MOOD_OPTIONS.includes(initialMood) ? initialMood : 'neutral'
    );
    const [audioFile, setAudioFile] = useState(null);
    const [artworkFile, setArtworkFile] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;

        if (isOpen && !dialog.open) {
            dialog.showModal();
        } else if (!isOpen && dialog.open) {
            dialog.close();
        }
    }, [isOpen]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!title.trim()) {
            setError('Please enter a song title.');
            return;
        }
        if (!audioFile) {
            setError('Please choose an audio file.');
            return;
        }

        const formData = new FormData();
        formData.append('title', title.trim());
        formData.append('artist', artist.trim());
        formData.append('mood', mood);
        formData.append('audio', audioFile);
        if (artworkFile) {
            formData.append('artwork', artworkFile);
        }

        setIsSubmitting(true);
        try {
            const res = await axios.post(`${apiBaseUrl}/songs`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });

            if (res.data?.song) {
                onSongAdded(res.data.song);
            }
            onClose();
        } catch (err) {
            const msg = err.response?.data?.message || 'Upload failed. Check your backend server.';
            setError(msg);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby="add-song-title"
            closedby={isSubmitting ? 'none' : 'any'}
            onCancel={(e) => {
                if (isSubmitting) {
                    e.preventDefault();
                }
            }}
            onClose={onClose}
            className="m-auto w-[min(92vw,26rem)] overflow-hidden rounded-3xl bg-[#181515]/95 p-6 text-white shadow-2xl ring-1 ring-white/15 backdrop-blur-2xl"
        >
            <div className="flex items-start justify-between gap-3">
                <div>
                    <h1 id="add-song-title" className="font-display text-lg font-bold text-white">
                        Add Full Song
                    </h1>
                    <p className="mt-0.5 text-xs text-white/55">
                        Upload an audio file to your library.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={onClose}
                    disabled={isSubmitting}
                    className="flex h-8 w-8 items-center justify-center rounded-full text-white/60 transition hover:bg-white/10 hover:text-white disabled:opacity-50"
                    aria-label="Close modal"
                >
                    <RiCloseLine size={18} aria-hidden="true" />
                </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-3.5">
                <div>
                    <label className="mb-1.5 block text-xs font-medium text-white/75">
                        Title *
                    </label>
                    <input
                        autoFocus
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Midnight City"
                        className="w-full rounded-xl border border-white/10 bg-white/[0.06] px-3.5 py-2 text-sm text-white placeholder:text-white/35 outline-none transition focus:border-white/40"
                    />
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <div>
                        <label className="mb-1.5 block text-xs font-medium text-white/75">
                            Artist
                        </label>
                        <input
                            type="text"
                            value={artist}
                            onChange={(e) => setArtist(e.target.value)}
                            placeholder="M83"
                            className="w-full rounded-xl border border-white/10 bg-white/[0.06] px-3.5 py-2 text-sm text-white placeholder:text-white/35 outline-none transition focus:border-white/40"
                        />
                    </div>

                    <div>
                        <label className="mb-1.5 block text-xs font-medium text-white/75">
                            Mood *
                        </label>
                        <select
                            value={mood}
                            onChange={(e) => setMood(e.target.value)}
                            className="w-full rounded-xl border border-white/10 bg-[#231f1f] px-3 py-2 text-sm capitalize text-white outline-none transition focus:border-white/40"
                        >
                            {MOOD_OPTIONS.map((m) => (
                                <option key={m} value={m} className="capitalize">
                                    {m}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                <div>
                    <label className="mb-1.5 block text-xs font-medium text-white/75">
                        Audio File *
                    </label>
                    <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-dashed border-white/15 bg-white/[0.04] px-3.5 py-2.5 text-xs text-white/75 transition hover:border-white/40">
                        <RiMusic2Fill size={16} className="shrink-0 text-white/80" aria-hidden="true" />
                        <span className="truncate">
                            {audioFile ? audioFile.name : 'Choose MP3 / WAV / M4A file'}
                        </span>
                        <input
                            type="file"
                            accept="audio/*"
                            onChange={(e) => setAudioFile(e.target.files?.[0] || null)}
                            className="hidden"
                        />
                    </label>
                </div>

                <div>
                    <label className="mb-1.5 block text-xs font-medium text-white/75">
                        Cover Image (optional)
                    </label>
                    <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-dashed border-white/15 bg-white/[0.04] px-3.5 py-2.5 text-xs text-white/75 transition hover:border-white/40">
                        <RiImageAddLine size={16} className="shrink-0 text-white/60" aria-hidden="true" />
                        <span className="truncate">
                            {artworkFile ? artworkFile.name : 'Choose JPG / PNG cover'}
                        </span>
                        <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => setArtworkFile(e.target.files?.[0] || null)}
                            className="hidden"
                        />
                    </label>
                </div>

                {error && (
                    <p className="rounded-xl bg-red-500/15 px-3 py-2 text-xs text-red-200 ring-1 ring-red-400/30">
                        {error}
                    </p>
                )}

                <button
                    type="submit"
                    disabled={isSubmitting}
                    className="mt-1 inline-flex items-center justify-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-black transition hover:bg-white/90 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {isSubmitting ? (
                        <>
                            <RiLoader4Line size={15} className="animate-spin" aria-hidden="true" />
                            Uploading...
                        </>
                    ) : (
                        <>
                            <RiUploadCloud2Line size={15} aria-hidden="true" />
                            Upload Song
                        </>
                    )}
                </button>
            </form>
        </dialog>
    );
}
