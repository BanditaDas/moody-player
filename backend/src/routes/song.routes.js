const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const multer = require('multer');
const uploadFile = require('../service/storage.service');
const { fetchSongsByMood } = require('../service/musicLibrary.service');
const songModel = require('../models/song.model');

const upload = multer({ storage: multer.memoryStorage() });

const uploadFields = upload.fields([
    { name: 'audio', maxCount: 1 },
    { name: 'artwork', maxCount: 1 },
]);

function escapeRegex(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

router.post('/songs', uploadFields, async (req, res) => {
    try {
        const audioFile = req.files?.audio?.[0];
        const artworkFile = req.files?.artwork?.[0];

        if (!audioFile) {
            return res.status(400).json({ message: 'Audio file is required' });
        }

        const title = typeof req.body.title === 'string' ? req.body.title.trim() : '';
        const artist = typeof req.body.artist === 'string' ? req.body.artist.trim() : '';
        const mood = typeof req.body.mood === 'string' ? req.body.mood.trim().toLowerCase() : '';

        if (!title || !mood) {
            return res.status(400).json({ message: 'Title and mood are required' });
        }

        const [audioData, artworkData] = await Promise.all([
            uploadFile(audioFile, 'Cohort-audio'),
            artworkFile ? uploadFile(artworkFile, 'Cohort-artwork') : Promise.resolve(null),
        ]);

        const song = await songModel.create({
            title,
            artist: artist || 'Unknown Artist',
            audio: audioData.url,
            artwork: artworkData?.url || req.body.artworkUrl?.trim() || null,
            mood,
        });

        res.status(201).json({
            message: 'song created succesfully',
            song,
        });
    } catch (error) {
        console.error('Upload song error:', error);
        res.status(500).json({ message: 'Failed to upload song' });
    }
});

router.get('/songs', async (req, res) => {
    try {
        const normalizedMood =
            typeof req.query.mood === 'string' ? req.query.mood.trim().toLowerCase() : '';

        const excludeIds =
            typeof req.query.exclude === 'string'
                ? req.query.exclude
                      .split(',')
                      .map((id) => id.trim())
                      .filter(Boolean)
                : [];

        const dbFilter = normalizedMood
            ? { mood: new RegExp(`^${escapeRegex(normalizedMood)}$`, 'i') }
            : {};

        const dbSongsPromise =
            mongoose.connection.readyState === 1
                ? songModel
                      .find(dbFilter)
                      .sort({ _id: -1 })
                      .catch((err) => {
                          console.warn('MongoDB query failed:', err.message);
                          return [];
                      })
                : Promise.resolve([]);

        const [dbSongs, librarySongs] = await Promise.all([
            dbSongsPromise,
            fetchSongsByMood(normalizedMood, excludeIds),
        ]);

        res.status(200).json({
            message: 'songs fetched succesfully',
            songs: [...dbSongs, ...librarySongs],
        });
    } catch (error) {
        console.error('Fetch songs error:', error);
        res.status(500).json({ message: 'Failed to fetch songs' });
    }
});

module.exports = router;
