# Mandi AI Web Application

Frontend web application for the Multilingual Mandi AI Platform.

## Features

- **Authentication**: Phone-based OTP login and registration
- **Price Discovery**: Real-time mandi prices from across India
- **Voice Input**: Speak in your local language to search prices
- **Negotiation Coach**: AI-powered negotiation advice
- **Price Alerts**: Get notified when prices change
- **User Profile**: Manage preferences, language, and commodities
- **Multilingual**: Support for 6 Indian languages (Hindi, Punjabi, Marathi, Gujarati, Tamil, Telugu)

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: Headless UI, Heroicons
- **HTTP Client**: Axios

## Getting Started

### Prerequisites

- Node.js 18+ installed
- Backend services running (see root README.md)

### Installation

```bash
# Install dependencies
npm install
```

### Development

```bash
# Start development server
npm run dev
```

The app will be available at http://localhost:3000

### Build

```bash
# Build for production
npm run build

# Start production server
npm start
```

## Environment Variables

Create a `.env.local` file:

```env
NEXT_PUBLIC_API_GATEWAY_URL=http://localhost:3000
NEXT_PUBLIC_USER_SERVICE_URL=http://localhost:3002
NEXT_PUBLIC_LANGUAGE_SERVICE_URL=http://localhost:3003
NEXT_PUBLIC_NEGOTIATION_SERVICE_URL=http://localhost:3004
NEXT_PUBLIC_ALERT_SERVICE_URL=http://localhost:3005
```

## Pages

- `/` - Home page with price search
- `/login` - Login with phone OTP
- `/register` - Create new account
- `/profile` - User profile management
- `/prices` - Browse all mandi prices
- `/negotiation` - Negotiation coach
- `/alerts` - Price alerts dashboard

## Components

- `VoiceInput` - Microphone input for speech-to-text
- `AudioPlayer` - Text-to-speech playback

## API Integration

All API calls are made through the centralized API clients in `src/lib/api.ts`:

- `api` - API Gateway
- `userApi` - User Management Service
- `languageApi` - Language Processing Service
- `negotiationApi` - Negotiation Coach Service
- `alertApi` - Alert Service

## Testing

```bash
# Run tests
npm test

# Run tests in watch mode
npm run test:watch
```

## License

Private - Multilingual Mandi AI Platform
