<div align="center">

# 🎧 Moody Player

### Your face picks the playlist.

Scan your face, and Moody Player reads your mood and lines up music to match. No searching, no scrolling, just press play. 🎶

[![Live Demo](https://img.shields.io/badge/🚀_Live_Demo-Try_it_now-ff6b35?style=for-the-badge)](https://moody-player-dusky.vercel.app/)

![React](https://img.shields.io/badge/React_19-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express_5-000000?style=flat-square&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?style=flat-square&logo=mongodb&logoColor=white)

[Features](#-features) • [How It Works](#️-how-it-works) • [Getting Started](#-getting-started) • [API](#-api)

</div>

---

## 🎭 Pick a Face, Get a Vibe

| Your mood | What the music search looks for |
| :---: | --- |
| 😄 Happy | Sunshine and good vibes |
| 😢 Sad | Heartbreak and lonely songs |
| 😠 Angry | Workout and rock |
| 😨 Fearful | Calm and ambient |
| 🤢 Disgusted | Funk, groove and jazz |
| 😲 Surprised | Dance, party and electronic |
| 😐 Neutral | Lofi, chill and acoustic |

## ✨ Features

- **Mood detection** from your webcam using face-api.js, with a quick 2.5-second scan
- **Seven moods:** happy, sad, angry, fearful, disgusted, surprised and neutral
- **Matching tracks** from the iTunes Search API (30-second previews)
- **Upload your own songs** with a title, artist, mood and optional cover art
- **Player controls:** play/pause, next, previous, seek bar and volume
- **"Up next" dock** with drag and mouse-wheel scrolling
- **Frosted-glass UI** with a backdrop taken from the current album art

## 🔒 Privacy

Face detection runs entirely in your browser. No video or images are sent to the server, only the detected mood.

## 🛠️ Tech Stack

| Layer | Tools |
| --- | --- |
| Frontend | React 19, Vite, Tailwind CSS 4, Axios, face-api.js, Remix Icon |
| Backend | Node.js, Express 5, Multer |
| Database | MongoDB (Mongoose) |
| Media storage | ImageKit |
| Music data | iTunes Search API |

## ⚙️ How It Works

1. The browser loads the face detection and expression models.
2. The webcam is sampled during the scan, and expression scores are added up.
3. The highest-scoring expression becomes your mood, and the camera turns off.
4. The frontend calls `GET /songs?mood=<mood>`.
5. The backend combines your uploaded songs with iTunes results for that mood.

## 🚀 Getting Started

### Prerequisites

- Node.js 20.19+ or 22.12+
- A MongoDB connection string
- An [ImageKit](https://imagekit.io/) account
- A webcam

### 1. Clone the repository

```bash
git clone https://github.com/BanditaDas/moody-player.git
cd moody-player
```

### 2. Set up the backend

```bash
cd backend
npm install
```

Create `backend/.env`:

```env
PORT=3000
MONGODB_URL=your_mongodb_connection_string
IMAGEKIT_PUBLIC_KEY=your_public_key
IMAGEKIT_PRIVATE_KEY=your_private_key
IMAGEKIT_URL_ENDPOINT=your_url_endpoint
```

Start the server:

```bash
npm start
```

### 3. Set up the frontend

In a second terminal, from the project root:

```bash
cd frontend
npm install
npm run dev
```

The frontend uses `http://localhost:3000` as the API by default. To change it, create `frontend/.env`:

```env
VITE_API_URL=https://your-backend-url
```

## 📡 API

### `GET /songs`

| Query | Description |
| --- | --- |
| `mood` | Mood to match, for example `happy` |
| `exclude` | Comma-separated iTunes track IDs to avoid repeating, where enough others exist |

### `POST /songs`

Accepts `multipart/form-data`.

| Field | Required | Description |
| --- | --- | --- |
| `title` | Yes | Song title |
| `mood` | Yes | Mood tag |
| `audio` | Yes | Audio file |
| `artist` | No | Defaults to "Unknown Artist" |
| `artwork` | No | Cover image file |
| `artworkUrl` | No | Cover image link, used if no file is sent |

## 📁 Project Structure

```
moody-player/
├── backend/
│   ├── server.js
│   └── src/
│       ├── db/          # MongoDB connection
│       ├── models/      # Song schema
│       ├── routes/      # API routes
│       └── service/     # iTunes and ImageKit logic
└── frontend/
    ├── public/models/   # face-api.js model files
    └── src/
        ├── components/  # Player UI
        └── hooks/       # Mood detection logic
```

## 👩‍💻 Author

**Bandita Das** · [GitHub](https://github.com/BanditaDas)

---

<div align="center">

⭐ **Enjoyed the vibe? Give this repo a star!** ⭐

</div>
