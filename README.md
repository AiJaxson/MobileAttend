# MobileAttend MVP

A mobile-first attendance check-in system with WiFi-based location verification and selfie capture.

## Features

- 📱 **Mobile-Optimized**: Single-screen check-in flow under 8 seconds
- 📷 **Selfie Capture**: Built-in camera with fallback to file upload
- 🔒 **WiFi Verification**: Only accessible on organization's local network
- 👤 **Quick ID**: Name autocomplete from employee database
- 📊 **Admin Dashboard**: View attendance status in real-time

## Tech Stack

- **Frontend**: Preact + TypeScript + Vite + Tailwind CSS
- **Backend**: Node.js + Express + TypeScript
- **Storage**: In-memory (MVP) with file-based selfie storage

## Project Structure

```
MobileAttend/
├── frontend/          # Preact web app
│   ├── src/
│   │   ├── pages/     # CheckIn, Admin pages
│   │   ├── components/# Reusable UI components
│   │   ├── hooks/     # Custom hooks (camera, etc.)
│   │   ├── utils/     # Image compression, helpers
│   │   └── data/      # Mock employee data
│   └── public/        # PWA assets
├── backend/           # Express API server
│   ├── src/
│   │   ├── routes/    # API endpoints
│   │   ├── store/     # In-memory data store
│   │   └── utils/     # Network utilities
│   └── uploads/       # Selfie storage
└── README.md
```

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### Running the Application

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```

### Accessing the App

1. Backend will display the local IP address on startup
2. Connect your mobile device to the same WiFi network
3. Open the displayed URL (e.g., `http://192.168.1.100:5173`)

## Brand Colors

- Primary: `#3535BA`
- Primary Light: `#4A4ACF`
- Primary Dark: `#2A2A9A`

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/employees` | List all employees |
| POST | `/api/checkin` | Submit attendance check-in |
| GET | `/api/attendance` | Get today's attendance |
| GET | `/api/server-info` | Get server IP address |

## Performance Targets

- Page load: < 2 seconds
- Camera ready: Immediate (pre-initialized)
- Total check-in flow: < 8 seconds

## License

MIT

