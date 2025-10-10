# Spotify Import

Transfer your Spotify music library from one account to another with ease.

## Features

- 🎵 **Import Playlists** - Transfer all your custom playlists
- ❤️ **Import Liked Songs** - Move your entire liked songs collection
- 👨‍🎤 **Import Followed Artists** - Follow your favorite artists on the new account
- 💿 **Import Saved Albums** - Keep your saved album library
- 🔐 **Secure Authentication** - OAuth 2.0 integration with Spotify
- 📱 **Responsive Design** - Works on desktop and mobile devices

## How to Use

1. **Connect Accounts**: Connect both your source (from) and destination (to) Spotify accounts
2. **Spotify Developer Setup**: Add both accounts to your Spotify Developer App (see Configuration section)
3. **Choose Import Options**: Select what content you want to import from the source account to the destination account
4. **Start Import**: Let the app transfer your music library

## Installation & Setup

### Prerequisites

- Node.js and npm installed
- Spotify Developer App (see Configuration)

### Quick Start

1. **Clone the repository**

   ```bash
   git clone https://github.com/Raad05/spotify-import.git
   cd spotify-import
   ```

2. **Start the Client (Frontend)**

   ```bash
   cd client
   npm install
   npm run dev
   ```

3. **Start the Server (Backend)**

   ```bash
   cd server
   npm install
   npm run dev
   ```

4. **Access the App**
   - Open your browser and go to `http://localhost:5173` (or the port shown in terminal)

## Configuration

### Spotify Developer App Setup

1. Go to [Spotify Developer Dashboard](https://developer.spotify.com/dashboard)
2. Create a new app or use an existing one
3. Add the following redirect URI to your app settings:
   ```
   http://127.0.0.1:3000/callback
   ```
4. Note down your `Client ID` and `Client Secret`

### Environment Variables

Create a `.env` file in the `server` directory with the following content:

```env
SPOTIFY_CLIENT_ID=your_client_id_here
SPOTIFY_CLIENT_SECRET=your_client_secret_here
SPOTIFY_REDIRECT_URI=http://127.0.0.1:3000/callback
PORT=3000
```

Replace `your_client_id_here` and `your_client_secret_here` with your actual Spotify app credentials.

## Tech Stack

- **Frontend**: React + TypeScript + Vite + Tailwind CSS + shadcn/ui
- **Backend**: Node.js + Express + TypeScript
- **Authentication**: Spotify Web API OAuth 2.0
- **HTTP Client**: Axios

## Project Structure

```
spotify-import/
├── client/                 # Frontend React app
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # App pages/routes
│   │   └── ...
│   └── package.json
├── server/                 # Backend Express server
│   ├── src/
│   │   ├── routes/         # API routes
│   │   └── ...
│   └── package.json
└── README.md
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request
