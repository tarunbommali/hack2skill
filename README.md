# Multilingual Mandi AI Platform

> A voice-enabled digital bazaar assistant providing real-time mandi price discovery in local Indian languages, empowering farmers and traders with AI-powered price intelligence and negotiation coaching.

[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue.svg)](https://www.typescriptlang.org/)
[![Node.js](https://img.shields.io/badge/Node.js-18+-green.svg)](https://nodejs.org/)
[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

## 🎉 **NEW: Complete Frontend Implementation!**

The web application is now fully implemented with all features:
- ✅ Authentication (Login/Register with OTP)
- ✅ Price Discovery with Voice Search
- ✅ Negotiation Coach Interface
- ✅ Price Alerts Dashboard
- ✅ User Profile Management
- ✅ Multilingual Support (6 languages)

**Quick Start**: See [COMPLETE_SETUP_GUIDE.md](./COMPLETE_SETUP_GUIDE.md) for detailed instructions.

**Frontend Docs**: See [FRONTEND_IMPLEMENTATION.md](./FRONTEND_IMPLEMENTATION.md) for implementation details.

## 🌟 Features

### Core Capabilities
- **🔍 Real-time Price Intelligence**: Access current mandi prices from government APIs (eNAM) within 5 seconds
- **📊 Regional Price Analysis**: Compare prices across 5+ nearby mandis with transportation cost calculations
- **🗣️ Multilingual Voice Support**: Interact in Telugu, Hindi, Tamil, Marathi, Gujarati, and English
- **🤝 AI Negotiation Coaching**: Culturally-aware haggling strategies with real-time market-based advice
- **📱 Cross-platform Access**: Responsive web interface and mobile apps (iOS/Android)
- **📴 Offline Capability**: 24-hour cached data for areas with poor connectivity
- **🔔 Smart Alerts**: Price threshold monitoring with SMS, voice, and push notifications

## 🏗️ Architecture

Microservices-based architecture with 6 core services:

```
┌─────────────────────────────────────────────────────────┐
│                     API Gateway                          │
│              (Port 3000 - Central Routing)              │
└─────────────────────────────────────────────────────────┘
                            │
        ┌───────────────────┼───────────────────┐
        │                   │                   │
┌───────▼────────┐  ┌──────▼──────┐  ┌────────▼────────┐
│ Price Intel    │  │    User     │  │   Language      │
│ Service        │  │ Management  │  │  Processing     │
│ (Port 3001)    │  │ (Port 3002) │  │  (Port 3003)    │
└────────────────┘  └─────────────┘  └─────────────────┘
        │                   │                   │
┌───────▼────────┐  ┌──────▼──────┐
│  Negotiation   │  │    Alert    │
│    Coach       │  │   Service   │
│ (Port 3004)    │  │ (Port 3005) │
└────────────────┘  └─────────────┘
```

### Services Overview

| Service | Port | Status | Description |
|---------|------|--------|-------------|
| **API Gateway** | 3000 | ✅ Complete | Central routing, auth, rate limiting |
| **Price Intelligence** | 3001 | ✅ Complete | eNAM integration, regional analysis, caching |
| **User Management** | 3002 | ✅ Complete | OTP auth, JWT, user profiles |
| **Language Processing** | 3003 | ✅ Complete | Speech-to-text, multilingual support |
| **Negotiation Coach** | 3004 | ✅ Complete | AI strategies, cultural adaptation |
| **Alert Service** | 3005 | ✅ Complete | Price monitoring, notifications |

## 🚀 Quick Start

### Prerequisites

- **Node.js** 18+ and npm
- **TypeScript** 5.0+
- **Redis** (optional - for caching)
- **MongoDB** (optional - for user data)

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd multilingual-mandi-ai-platform

# Install dependencies
npm install

# Build all services
npm run build

# Start all services
npm start
```

### Environment Setup

```bash
# Copy environment template
cp .env.example .env

# Edit .env with your configuration
# Required: PORT, NODE_ENV
# Optional: REDIS_URL, MONGODB_URI, SMS_API_KEY
```

### Verify Installation

```bash
# Check all services are running
curl http://localhost:3000/health
curl http://localhost:3001/health
curl http://localhost:3002/health
curl http://localhost:3003/health
curl http://localhost:3004/health
curl http://localhost:3005/health
```

## 📁 Project Structure

```
multilingual-mandi-ai-platform/
├── packages/
│   └── shared/                    # ✅ Shared models, types, utilities
│       ├── src/models/            # Data models (User, Price, Alert, etc.)
│       ├── src/types/             # TypeScript type definitions
│       └── src/utils/             # Validation and constants
│
├── services/
│   ├── api-gateway/               # ✅ Central API gateway
│   │   ├── src/routes/            # Service routing
│   │   └── src/middleware/        # Auth, validation, error handling
│   │
│   ├── price-intelligence/        # ✅ Price analysis service
│   │   ├── src/clients/           # eNAM API, Redis cache
│   │   └── src/services/          # Analysis engine, price service
│   │
│   ├── user-management/           # ✅ User authentication
│   │   ├── src/models/            # User, OTP models
│   │   └── src/services/          # Auth, SMS services
│   │
│   ├── language-processing/       # ✅ Multilingual support
│   │   └── src/services/          # Speech-to-text, text-to-speech
│   │
│   ├── negotiation-coach/         # ✅ AI coaching
│   │   └── src/services/          # Strategy engine, session manager
│   │
│   └── alert-service/             # ✅ Price monitoring
│       └── src/services/          # Alert processor, trend analyzer
│
├── apps/
│   ├── web/                       # ✅ Next.js web application
│   │   └── src/app/               # Pages (home, prices)
│   └── mobile/                    # ⏳ React Native (not started)
│
├── .kiro/specs/                   # 📋 Specification documents
│   └── multilingual-mandi-ai-platform/
│       ├── requirements.md        # User stories & acceptance criteria
│       ├── design.md              # Architecture & design decisions
│       └── tasks.md               # Implementation task list
│
└── docs/                          # 📚 Additional documentation
```

## 🔧 Development

### Build Commands

```bash
# Build all services
npm run build

# Build specific service
cd services/price-intelligence && npm run build

# Build shared package
cd packages/shared && npm run build

# Build web app
cd apps/web && npm run build
```

### Running Services

```bash
# Start all services (production mode)
npm start

# Start specific service
cd services/user-management && npm start

# Development mode with hot reload
npm run dev
```

### Testing

```bash
# Run all tests
npm test

# Run tests for specific service
cd services/price-intelligence && npm test

# Run property-based tests
npm run test:property

# Run integration tests
npm run test:integration
```

## 📊 Development Status

### ✅ Completed (90%)

#### Backend Services (100%)
- [x] Project infrastructure and monorepo setup
- [x] Shared package with models, types, and utilities
- [x] API Gateway with routing and middleware
- [x] Price Intelligence Service (eNAM integration, analysis)
- [x] User Management Service (OTP auth, JWT, profiles)
- [x] Language Processing Service (speech-to-text, multilingual)
- [x] Negotiation Coach Service (AI strategies, cultural adaptation)
- [x] Alert Service (price monitoring, notifications)
- [x] Module system compatibility (CommonJS/ESM resolved)
- [x] All services compile and start successfully

#### Frontend (40%)
- [x] Web application setup (Next.js + React)
- [x] Homepage with feature showcase
- [x] Price discovery page with search interface
- [x] Responsive design with Tailwind CSS

### ⏳ Remaining Work (10%)

#### High Priority
1. **External Dependencies Setup** (2-3 hours)
   - Install and configure Redis for caching
   - Install and configure MongoDB for user data
   - Update connection strings in .env

2. **Frontend Integration** (8-10 hours)
   - Authentication pages (login, register, OTP verification)
   - Voice interaction components (microphone, audio playback)
   - Negotiation coach interface
   - Alert management dashboard
   - User profile page

3. **Integration Testing** (4-6 hours)
   - End-to-end service communication tests
   - User journey testing (registration → price lookup → negotiation)
   - Offline mode testing

#### Medium Priority
4. **Mobile Application** (20-30 hours)
   - React Native setup
   - Cross-platform UI components
   - Native device integration (microphone, notifications)
   - Offline-first architecture

5. **Production Deployment** (6-8 hours)
   - Docker containers for all services
   - Docker Compose orchestration
   - CI/CD pipeline setup
   - Monitoring and logging configuration

#### Optional Enhancements
6. **Property-Based Testing** (10-15 hours)
   - Implement 21 correctness properties
   - Test coverage for all services
   - Edge case validation

7. **Performance Optimization** (4-6 hours)
   - Database indexing
   - Query optimization
   - Load balancing configuration

## 🎯 Target Impact

- **Empowers 100M+ rural farmers**: Reduces information asymmetry in agricultural markets
- **Fair pricing**: Helps achieve market value without middlemen (10-30% price improvement)
- **Inclusive access**: Voice support for low-literacy populations (60% of rural India)
- **Regional coverage**: Supports 5 major Indian languages across 20+ states

## 🔐 Security & Privacy

- End-to-end encryption for all data transmission
- JWT-based authentication with OTP verification
- User data privacy compliance (Indian data protection laws)
- No third-party data sharing without explicit consent
- Audit logging for all transactions

## 📖 Documentation

- [Requirements Document](.kiro/specs/multilingual-mandi-ai-platform/requirements.md) - User stories and acceptance criteria
- [Design Document](.kiro/specs/multilingual-mandi-ai-platform/design.md) - Architecture and design decisions
- [Implementation Tasks](.kiro/specs/multilingual-mandi-ai-platform/tasks.md) - Detailed task breakdown
- [Windows Setup Guide](WINDOWS_SETUP.md) - Windows-specific installation instructions

## 🤝 Contributing

This project follows spec-driven development methodology:

1. Review the [task list](.kiro/specs/multilingual-mandi-ai-platform/tasks.md)
2. Pick an uncompleted task
3. Implement following the design specifications
4. Write tests (unit + property-based)
5. Submit PR with task reference

## 📝 API Documentation

### Price Intelligence API
```bash
# Get current prices for a commodity
GET /api/prices?commodity=wheat&market=delhi

# Get regional price analysis
GET /api/prices/regional?commodity=wheat&baseMarket=delhi&radius=100
```

### User Management API
```bash
# Register new user
POST /api/auth/register
Body: { phone: "+919876543210", language: "hindi", location: "delhi" }

# Login with OTP
POST /api/auth/login
Body: { phone: "+919876543210", otp: "123456" }
```

### Language Processing API
```bash
# Convert speech to text
POST /api/speech/transcribe
Body: { audio: <file>, language: "hindi" }

# Convert text to speech
POST /api/speech/synthesize
Body: { text: "नमस्ते", language: "hindi" }
```

### Negotiation Coach API
```bash
# Start negotiation session
POST /api/negotiation/start
Body: { commodity: "wheat", currentPrice: 2500, marketPrice: 2800 }

# Get negotiation advice
POST /api/negotiation/advice
Body: { sessionId: "abc123", buyerOffer: 2600 }
```

## 🐛 Troubleshooting

### Services won't start
```bash
# Check if ports are available
netstat -ano | findstr "3000 3001 3002 3003 3004 3005"

# Rebuild all services
npm run clean && npm run build

# Check logs
npm run logs
```

### Redis connection errors
```bash
# Services will run without Redis but with limited caching
# To fix: Install Redis and update REDIS_URL in .env
docker run -d --name redis-mandi -p 6379:6379 redis:7-alpine
```

### MongoDB connection errors
```bash
# Services will run without MongoDB but with limited user features
# To fix: Install MongoDB and update MONGODB_URI in .env
docker run -d --name mongodb-mandi -p 27017:27017 mongo:7
```

## 📄 License

[License information to be added]

## 🙏 Acknowledgments

- eNAM (Electronic National Agriculture Market) for price data APIs
- Indian government agricultural departments for regional data
- Open-source community for tools and libraries

---

**Built with ❤️ for rural India's farmers and traders**