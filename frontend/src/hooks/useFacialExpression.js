import { useCallback, useEffect, useRef, useState } from 'react';
import * as faceapi from 'face-api.js';

const SCAN_DURATION_MS = 2500;
const SAMPLE_INTERVAL_MS = 200;
const MODEL_URL = '/models';
const KNOWN_MOODS = new Set([
    'happy',
    'sad',
    'angry',
    'fearful',
    'disgusted',
    'surprised',
    'neutral',
]);
const getNow = () => Date.now();

/**
 * Manages face-api.js model loading, webcam stream lifecycle, and timed mood scanning.
 */
export function useFacialExpression() {
    const videoRef = useRef(null);

    const [mood, setMood] = useState('Not detected');
    const [scanId, setScanId] = useState(0);
    const [status, setStatus] = useState('Ready');
    const [isRunning, setIsRunning] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const streamRef = useRef(null);
    const timerRef = useRef(null);
    const activeRef = useRef(false);
    const detectingRef = useRef(false);
    const scanStartRef = useRef(0);
    const scoresRef = useRef({});
    const sampleCountRef = useRef(0);

    const releaseMedia = useCallback(() => {
        activeRef.current = false;

        if (timerRef.current) {
            clearTimeout(timerRef.current);
            timerRef.current = null;
        }

        if (streamRef.current) {
            streamRef.current.getTracks().forEach((track) => track.stop());
            streamRef.current = null;
        }

        if (videoRef.current) {
            videoRef.current.srcObject = null;
        }
    }, []);

    const stopCameraStream = useCallback(() => {
        releaseMedia();
        setIsRunning(false);
    }, [releaseMedia]);

    const loadModels = async () => {
        try {
            if (!faceapi.nets.tinyFaceDetector.isLoaded) {
                await faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL);
            }

            if (!faceapi.nets.faceExpressionNet.isLoaded) {
                await faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL);
            }

            return true;
        } catch (error) {
            console.error('Model loading error:', error);
            setStatus('Failed to load models');
            return false;
        }
    };

    const finishScan = () => {
        stopCameraStream();

        const sampleCount = sampleCountRef.current;
        if (sampleCount > 0) {
            const [bestMood] = Object.entries(scoresRef.current).sort(
                (a, b) => b[1] - a[1]
            )[0];

            setMood(bestMood);
            setScanId((id) => id + 1);
            setStatus('');
        } else {
            setMood('No face detected');
            setStatus('No face detected — try again');
        }
    };

    const detectExpressions = async () => {
        const video = videoRef.current;

        if (!activeRef.current || !video || detectingRef.current) return;

        detectingRef.current = true;

        try {
            const detections = await faceapi
                .detectAllFaces(
                    video,
                    new faceapi.TinyFaceDetectorOptions({
                        inputSize: 224,
                        scoreThreshold: 0.5,
                    })
                )
                .withFaceExpressions();

            if (!activeRef.current) return;

            if (detections.length > 0) {
                const { expressions } = detections[0];
                for (const [key, val] of Object.entries(expressions)) {
                    scoresRef.current[key] = (scoresRef.current[key] || 0) + val;
                }
                sampleCountRef.current += 1;
            }
        } catch (error) {
            console.error('Detection error:', error);
        } finally {
            detectingRef.current = false;
        }

        if (!activeRef.current) return;

        const elapsed = getNow() - scanStartRef.current;
        if (elapsed >= SCAN_DURATION_MS) {
            finishScan();
        } else {
            const remainingSec = Math.ceil((SCAN_DURATION_MS - elapsed) / 1000);
            setStatus(`Scanning mood... ${remainingSec}s`);
            timerRef.current = setTimeout(detectExpressions, SAMPLE_INTERVAL_MS);
        }
    };

    const startDetection = async () => {
        if (isLoading || activeRef.current) return;

        setIsLoading(true);
        setStatus('Loading models...');

        try {
            const modelsLoaded = await loadModels();
            if (!modelsLoaded) return;

            setStatus('Starting camera...');

            const stream = await navigator.mediaDevices.getUserMedia({
                video: true,
                audio: false,
            });

            streamRef.current = stream;

            const video = videoRef.current;
            if (!video) {
                throw new Error('Video element is not mounted');
            }

            video.srcObject = stream;

            await new Promise((resolve, reject) => {
                video.onloadedmetadata = resolve;
                video.onerror = reject;
            });

            await video.play();

            scoresRef.current = {};
            sampleCountRef.current = 0;
            scanStartRef.current = getNow();
            activeRef.current = true;
            setIsRunning(true);
            setStatus(`Scanning mood... ${Math.ceil(SCAN_DURATION_MS / 1000)}s`);

            detectExpressions();
        } catch (error) {
            console.error('Camera error:', error);
            stopCameraStream();
            setStatus('Could not start camera');
        } finally {
            setIsLoading(false);
        }
    };

    const stopDetection = () => {
        stopCameraStream();
        setStatus('Scan cancelled');
    };

    useEffect(() => releaseMedia, [releaseMedia]);

    return {
        videoRef,
        mood,
        scanId,
        hasLockedMood: KNOWN_MOODS.has(mood),
        status,
        isRunning,
        isLoading,
        startDetection,
        stopDetection,
    };
}
