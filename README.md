# Spotify Import App

Transfe1. Go to [Spotify Developer Dashboard](https://developer.spotify.com/dashboard)
2. Create a new app
3. Add `http://localhost:3005/auth/callback` to redirect URIs
4. Create a `.env` file in the server directory with:

```env
SPOTIFY_CLIENT_ID=your_client_id
SPOTIFY_CLIENT_SECRET=your_client_secret
SPOTIFY_REDIRECT_URI=http://localhost:3005/auth/callback
PORT=3005
```ify playlists, liked songs, albums, and artists between accounts easily.

## Features

- 🎵 Import playlists from one Spotify account to another
- ❤️ Transfer liked songs
- 💿 Import saved albums
- 👨‍🎤 Follow artists from source account
- 🔐 Secure OAuth authentication for both accounts
- 📱 Clean and responsive UI

## Tech Stack

- **Frontend**: Vite + React + TypeScript + Tailwind CSS
- **Backend**: Express.js + Node.js
- **Authentication**: Spotify Web API OAuth 2.0
- **HTTP Client**: Axios

## Getting Started

1. Clone the repository
2. Install dependencies: `npm run install:all`
3. Set up your Spotify App credentials (see Configuration)
4. Run the development server: `npm run dev`

## Configuration

1. Go to [Spotify Developer Dashboard](https://developer.spotify.com/dashboard)
2. Create a new app
3. Add `http://localhost:3002/auth/callback` to redirect URIs
4. Create a `.env` file in the server directory with:

```env
SPOTIFY_CLIENT_ID=your_client_id
SPOTIFY_CLIENT_SECRET=your_client_secret
SPOTIFY_REDIRECT_URI=http://localhost:3002/auth/callback
PORT=3002
```

## Usage

1. Start the application with `npm run dev`
2. Navigate to `http://localhost:5173`
3. Connect your source Spotify account (the one you want to import from)
4. Connect your destination Spotify account (the one you want to import to)
5. Select what you want to import and click "Start Import"

## License

MIT
