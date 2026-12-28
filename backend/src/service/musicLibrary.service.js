const ITUNES_SEARCH_URL = 'https://itunes.apple.com/search';
const QUERIES_PER_FETCH = 3;
const LIMIT_PER_QUERY = 20;
const MAX_RETURNED_SONGS = 12;

const MOOD_QUERIES = {
    happy: ['happy', 'sunshine', 'good vibes'],
    sad: ['sad', 'heartbreak', 'lonely'],
    angry: ['workout', 'rock', 'rage'],
    fearful: ['calm', 'ambient', 'peaceful'],
    disgusted: ['funk', 'groove', 'jazz'],
    surprised: ['dance', 'party', 'electronic'],
    neutral: ['lofi', 'chill', 'acoustic'],
    chill: ['lofi', 'chill', 'acoustic'],
    energetic: ['workout', 'dance', 'party'],
    romantic: ['love songs', 'romantic'],
};

const MOOD_GENRES = {
    happy: ['pop', 'dance', 'electronic', 'disco', 'funk', 'r&b/soul'],
    sad: ['singer/songwriter', 'alternative', 'indie', 'r&b/soul', 'pop', 'folk', 'rock'],
    angry: ['rock', 'hard rock', 'metal', 'alternative', 'hip-hop/rap', 'punk'],
    fearful: ['ambient', 'classical', 'instrumental', 'electronic', 'new age', 'alternative'],
    disgusted: ['funk', 'jazz', 'r&b/soul', 'hip-hop/rap', 'electronic'],
    surprised: ['dance', 'electronic', 'pop', 'house', 'hip-hop/rap'],
    neutral: ['r&b/soul', 'jazz', 'indie', 'alternative', 'electronic', 'pop', 'singer/songwriter'],
    chill: ['r&b/soul', 'jazz', 'indie', 'alternative', 'electronic', 'singer/songwriter'],
    energetic: ['dance', 'electronic', 'pop', 'hip-hop/rap', 'rock'],
    romantic: ['r&b/soul', 'pop', 'singer/songwriter', 'jazz'],
};

const EXCLUDED_GENRES = new Set([
    'spoken word',
    'comedy',
    "children's music",
    'books & spoken',
    'holiday',
]);

function shuffle(items) {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
}

async function searchItunes(term, mood, attribute = 'songTerm') {
    const url = `${ITUNES_SEARCH_URL}?term=${encodeURIComponent(term)}&media=music&entity=song&attribute=${attribute}&limit=${LIMIT_PER_QUERY}`;

    try {
        const response = await fetch(url, {
            signal: AbortSignal.timeout(8000),
            headers: { Accept: 'application/json' },
        });

        if (!response.ok) {
            return [];
        }

        const payload = await response.json();
        const results = Array.isArray(payload?.results) ? payload.results : [];

        return results
            .filter((track) => track?.trackId && track?.trackName && track?.previewUrl)
            .map((track) => ({
                _id: `itunes-${track.trackId}`,
                title: track.trackName,
                artist: track.artistName || 'Unknown Artist',
                genre: track.primaryGenreName || '',
                audio: track.previewUrl,
                artwork: track.artworkUrl100
                    ? track.artworkUrl100.replace('100x100bb', '600x600bb')
                    : null,
                mood,
            }));
    } catch (error) {
        console.warn(`iTunes fetch failed for "${term}" (${attribute}):`, error.message);
        return [];
    }
}

function matchesMoodGenre(trackGenre, allowedGenres) {
    const normalized = trackGenre.trim().toLowerCase();
    if (!normalized || EXCLUDED_GENRES.has(normalized)) {
        return false;
    }
    if (!allowedGenres || allowedGenres.length === 0) {
        return true;
    }
    return allowedGenres.some(
        (genre) => normalized === genre || normalized.includes(genre)
    );
}

/**
 * Fetches songs using vibe keywords (by song title, not artist name) plus genre queries,
 * then checks each track's primaryGenreName against the mood's genres.
 */
async function fetchSongsByMood(mood, excludeIds = []) {
    const queryPool = MOOD_QUERIES[mood] || [mood || 'chill'];
    const allowedGenres = MOOD_GENRES[mood] || [];

    const songQueries = shuffle(queryPool)
        .slice(0, QUERIES_PER_FETCH)
        .map((term) => searchItunes(term, mood, 'songTerm'));

    const genreQueries = shuffle(allowedGenres)
        .slice(0, 2)
        .map((genre) => searchItunes(genre, mood, 'genreIndex'));

    const batches = await Promise.all([...songQueries, ...genreQueries]);

    const seen = new Set();
    const uniqueTracks = [];

    for (const track of batches.flat()) {
        if (!seen.has(track._id)) {
            seen.add(track._id);
            uniqueTracks.push(track);
        }
    }

    const cleanTracks = uniqueTracks.filter(
        (track) => !EXCLUDED_GENRES.has(track.genre.trim().toLowerCase())
    );
    const genreMatched = cleanTracks.filter((track) =>
        matchesMoodGenre(track.genre, allowedGenres)
    );

    const pool = genreMatched.length >= 4 ? genreMatched : cleanTracks;
    const excluded = new Set(excludeIds);
    const freshTracks = pool.filter((track) => !excluded.has(track._id));
    const candidates = freshTracks.length >= 6 ? freshTracks : pool;

    return shuffle(candidates).slice(0, MAX_RETURNED_SONGS);
}

module.exports = { fetchSongsByMood };
