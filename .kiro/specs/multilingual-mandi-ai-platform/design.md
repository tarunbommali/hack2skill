# Design Document: Multilingual Mandi AI Platform

## Overview

The Multilingual Mandi AI Platform is a distributed system that provides real-time agricultural price intelligence and AI-powered negotiation assistance to rural Indian markets. The platform combines government data integration, multilingual natural language processing, and culturally-aware AI coaching to empower farmers and vendors with fair market access.

The system architecture follows a microservices pattern with offline-first design principles, ensuring accessibility in low-connectivity rural environments while maintaining real-time capabilities when online.

## Architecture

The platform employs a hybrid cloud-edge architecture optimized for rural connectivity patterns:

```mermaid
graph TB
    subgraph "Client Layer"
        WEB[Web Application]
        MOBILE[Mobile Apps]
        VOICE[Voice Interface]
    end
    
    subgraph "Edge Layer"
        CACHE[Local Cache]
        OFFLINE[Offline Engine]
    end
    
    subgraph "API Gateway"
        GATEWAY[Load Balancer & Router]
        AUTH[Authentication Service]
    end
    
    subgraph "Core Services"
        PRICE[Price Intelligence Service]
        NEGO[Negotiation Coach Service]
        LANG[Language Processing Service]
        USER[User Management Service]
        ALERT[Alert Service]
    end
    
    subgraph "Data Layer"
        REDIS[Redis Cache]
        POSTGRES[PostgreSQL]
        MONGO[MongoDB]
    end
    
    subgraph "External APIs"
        ENAM[eNAM API]
        GOVT[Government APIs]
        SMS[SMS Gateway]
        SPEECH[Speech Services]
    end
    
    WEB --> GATEWAY
    MOBILE --> GATEWAY
    VOICE --> LANG
    
    GATEWAY --> AUTH
    GATEWAY --> PRICE
    GATEWAY --> NEGO
    GATEWAY --> USER
    GATEWAY --> ALERT
    
    PRICE --> REDIS
    PRICE --> POSTGRES
    PRICE --> ENAM
    PRICE --> GOVT
    
    NEGO --> MONGO
    LANG --> SPEECH
    ALERT --> SMS
    
    MOBILE --> CACHE
    CACHE --> OFFLINE
```

### Key Architectural Decisions

1. **Microservices Architecture**: Enables independent scaling and deployment of different platform components
2. **Edge Caching**: Local data caching on mobile devices ensures offline functionality
3. **API-First Design**: All services expose REST APIs for maximum interoperability
4. **Event-Driven Communication**: Asynchronous messaging for real-time price updates and alerts
5. **Multi-Database Strategy**: Different data stores optimized for specific use cases

## Components and Interfaces

### Price Intelligence Service

**Responsibility**: Aggregates, processes, and serves real-time commodity price data from multiple government sources.

**Key Interfaces**:
- `GET /api/v1/prices/{commodity}` - Retrieve current prices for a commodity
- `GET /api/v1/prices/regional/{commodity}` - Get regional price comparison
- `POST /api/v1/prices/analyze` - Analyze price trends and opportunities

**Core Functions**:
- Data ingestion from eNAM and state government APIs
- Price normalization and quality validation
- Regional arbitrage opportunity calculation
- Historical trend analysis

### Negotiation Coach Service

**Responsibility**: Provides culturally-aware, AI-powered negotiation strategies and real-time coaching.

**Key Interfaces**:
- `POST /api/v1/negotiate/strategy` - Get initial negotiation strategy
- `POST /api/v1/negotiate/respond` - Get response to buyer counter-offer
- `GET /api/v1/negotiate/phrases/{language}` - Get negotiation phrases in local language

**Core Functions**:
- Cultural context analysis for different regions
- Dynamic strategy generation based on market conditions
- Real-time negotiation flow management
- Multi-language phrase generation

### Language Processing Service

**Responsibility**: Handles multilingual voice and text processing, including speech recognition and synthesis.

**Key Interfaces**:
- `POST /api/v1/speech/recognize` - Convert speech to text
- `POST /api/v1/speech/synthesize` - Convert text to speech
- `POST /api/v1/translate` - Translate between supported languages
- `POST /api/v1/nlp/intent` - Extract intent from natural language queries

**Core Functions**:
- Multi-language speech recognition (Telugu, Hindi, Tamil, Marathi, Gujarati)
- Text-to-speech synthesis with regional accent support
- Natural language understanding for commodity queries
- Language detection and automatic switching

### User Management Service

**Responsibility**: Manages user authentication, profiles, and personalization settings.

**Key Interfaces**:
- `POST /api/v1/auth/register` - User registration with OTP verification
- `POST /api/v1/auth/login` - User authentication
- `GET /api/v1/users/profile` - Retrieve user profile and preferences
- `PUT /api/v1/users/preferences` - Update user preferences

**Core Functions**:
- OTP-based authentication via SMS
- User profile management with commodity preferences
- Language and location preference storage
- Personalization engine for relevant content

### Alert Service

**Responsibility**: Manages price alerts, notifications, and communication with users.

**Key Interfaces**:
- `POST /api/v1/alerts/create` - Create price alert
- `GET /api/v1/alerts/user/{userId}` - Get user's active alerts
- `POST /api/v1/notifications/send` - Send notification to user

**Core Functions**:
- Price threshold monitoring
- Multi-channel notification delivery (SMS, voice, push)
- Alert scheduling and frequency management
- Notification template management for different languages

## Data Models

### User Profile
```typescript
interface UserProfile {
  userId: string;
  phoneNumber: string;
  preferredLanguage: Language;
  location: {
    state: string;
    district: string;
    nearestMandi: string;
  };
  primaryCommodities: string[];
  userType: 'farmer' | 'vendor' | 'trader' | 'buyer';
  createdAt: Date;
  lastActive: Date;
}
```

### Price Data
```typescript
interface PriceData {
  priceId: string;
  commodity: string;
  variety: string;
  market: string;
  state: string;
  district: string;
  pricePerUnit: number;
  unit: string;
  date: Date;
  source: 'enam' | 'state_api' | 'manual';
  quality: 'A' | 'B' | 'C';
  volume: number;
}
```

### Negotiation Session
```typescript
interface NegotiationSession {
  sessionId: string;
  userId: string;
  commodity: string;
  quantity: number;
  targetPrice: number;
  currentOffer: number;
  strategy: NegotiationStrategy;
  culturalContext: string;
  language: Language;
  messages: NegotiationMessage[];
  status: 'active' | 'completed' | 'abandoned';
  createdAt: Date;
}
```

### Price Alert
```typescript
interface PriceAlert {
  alertId: string;
  userId: string;
  commodity: string;
  targetPrice: number;
  condition: 'above' | 'below';
  markets: string[];
  isActive: boolean;
  deliveryMethods: ('sms' | 'voice' | 'push')[];
  language: Language;
  createdAt: Date;
  lastTriggered?: Date;
}
```

### Regional Analysis
```typescript
interface RegionalAnalysis {
  analysisId: string;
  commodity: string;
  baseMarket: string;
  comparisons: MarketComparison[];
  recommendations: ArbitrageOpportunity[];
  generatedAt: Date;
}

interface MarketComparison {
  market: string;
  distance: number;
  transportCost: number;
  pricePerUnit: number;
  netProfit: number;
  travelTime: number;
}
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

Based on the prework analysis, I've identified properties that can be combined for more comprehensive testing while eliminating redundancy:

**Property Reflection:**
- Properties 1.1 and 4.3 both test response time performance and can be combined into a general response time property
- Properties 2.2 and 2.5 both test profit calculation logic and can be combined into a comprehensive profit analysis property
- Properties 3.3 and 4.5 both test language consistency and can be combined into a general language localization property
- Properties 6.1 and 6.4 both test connectivity handling and can be combined into a connectivity management property

### Property 1: API Response Time Performance
*For any* valid user query (price lookup, negotiation request, voice processing), the system response time should not exceed the specified threshold (5 seconds for price queries, 3 seconds for voice processing, 10 seconds for negotiation coaching)
**Validates: Requirements 1.1, 3.2, 4.3**

### Property 2: Fallback Data Handling
*For any* scenario where government APIs are unavailable, the system should use cached data and clearly indicate the data age to users
**Validates: Requirements 1.2**

### Property 3: Price Display Completeness
*For any* price data displayed to users, the output should include price per unit, commodity specifications, and all required metadata
**Validates: Requirements 1.4**

### Property 4: Regional Analysis Coverage
*For any* regional analysis request, the system should return comparisons for at least 5 nearby mandis with complete logistical information (distance, transportation costs, travel time)
**Validates: Requirements 2.1, 2.4**

### Property 5: Comprehensive Profit Analysis
*For any* market comparison, profit calculations should include transportation costs, and results should be ranked by net profitability
**Validates: Requirements 2.2, 2.5**

### Property 6: Profitable Opportunity Detection
*For any* price analysis where differentials exceed 10%, the system should highlight profitable opportunities
**Validates: Requirements 2.3**

### Property 7: Language Consistency and Localization
*For any* user interaction, responses should be provided in the same language as the user's query or preference, including voice responses, negotiation phrases, and alerts
**Validates: Requirements 3.3, 4.5, 8.3**

### Property 8: Voice Recognition Error Handling
*For any* voice recognition failure, the system should ask for clarification in the user's configured language
**Validates: Requirements 3.4**

### Property 9: Cultural Negotiation Adaptation
*For any* negotiation request, strategies should include culturally appropriate elements and adapt based on commodity type, season, and regional customs
**Validates: Requirements 4.1, 4.4**

### Property 10: Market-Based Opening Offers
*For any* negotiation scenario, suggested opening offers should be calculated within reasonable ranges of current market rates for the specific commodity and region
**Validates: Requirements 4.2**

### Property 11: Fair Value Warning System
*For any* negotiation offer that falls significantly below fair market value (more than 20% below current rates), the system should warn the user
**Validates: Requirements 4.6**

### Property 12: Cross-Platform Feature Parity
*For any* feature available on the platform, it should be accessible and functional across both web and mobile versions
**Validates: Requirements 5.4**

### Property 13: Connectivity Management
*For any* connectivity loss scenario, the system should automatically switch to offline mode, and when connectivity is restored, should automatically sync new data
**Validates: Requirements 6.1, 6.4**

### Property 14: Offline Data Availability
*For any* offline mode session, the system should provide access to the last 24 hours of cached price data with clear freshness indicators
**Validates: Requirements 6.2, 6.3**

### Property 15: Offline Voice Functionality
*For any* cached content, voice interface features should continue functioning in offline mode
**Validates: Requirements 6.5**

### Property 16: Profile Data Completeness
*For any* user profile creation, the system should capture and store preferred language, location, and primary commodities
**Validates: Requirements 7.2**

### Property 17: Personalized Content Display
*For any* logged-in user, the system should display personalized price alerts and recommendations based on their profile preferences
**Validates: Requirements 7.4**

### Property 18: Price Alert Triggering
*For any* price threshold set by users, the system should monitor prices and send alerts when targets are met or exceeded
**Validates: Requirements 8.1**

### Property 19: Market Trend Detection
*For any* significant price movement (greater than 15% change within 24 hours), the system should generate and send trend alerts to relevant users
**Validates: Requirements 8.5**

### Property 20: API Format Adaptation
*For any* government API format change, the system should adapt to new data structures without losing functionality
**Validates: Requirements 10.2**

### Property 21: Data Quality Validation
*For any* data received from government sources, the system should validate quality and completeness before displaying to users
**Validates: Requirements 10.4**

## Error Handling

The platform implements comprehensive error handling across all system layers:

### API Integration Errors
- **Government API Failures**: Automatic fallback to cached data with clear user notification
- **Rate Limiting**: Exponential backoff with user-friendly delay messages
- **Data Format Changes**: Graceful degradation with administrator alerts
- **Network Timeouts**: Retry logic with progressive timeout increases

### Voice Processing Errors
- **Recognition Failures**: Language-specific clarification prompts
- **Audio Quality Issues**: Noise filtering with quality feedback
- **Unsupported Languages**: Graceful fallback to supported language options
- **Device Permissions**: Clear permission request flows with alternatives

### Data Validation Errors
- **Invalid Price Data**: Quarantine suspicious data with manual review flags
- **Incomplete Regional Data**: Partial results with missing data indicators
- **User Input Validation**: Real-time validation with helpful error messages
- **Profile Data Conflicts**: Conflict resolution with user confirmation

### System Resource Errors
- **Memory Constraints**: Intelligent caching with LRU eviction policies
- **Storage Limits**: Automatic cleanup of old data with user notification
- **Processing Overload**: Request queuing with estimated wait times
- **Database Connectivity**: Read-only mode with cached data access

## Testing Strategy

The platform employs a comprehensive dual testing approach combining unit tests for specific scenarios and property-based tests for universal correctness validation.

### Property-Based Testing Configuration

**Framework Selection**: 
- **Backend Services**: Hypothesis (Python) for API services
- **Frontend Applications**: fast-check (TypeScript/JavaScript) for web and mobile clients
- **Integration Tests**: Custom property generators for end-to-end scenarios

**Test Configuration**:
- **Minimum Iterations**: 100 per property test to ensure statistical confidence
- **Timeout Settings**: 30 seconds per property test to accommodate API calls
- **Data Generation**: Custom generators for Indian agricultural data (commodities, regions, languages)
- **Shrinking Strategy**: Minimal failing examples for efficient debugging

**Property Test Implementation**:
Each correctness property will be implemented as a single property-based test with the following tag format:
- **Feature: multilingual-mandi-ai-platform, Property 1: API Response Time Performance**
- **Feature: multilingual-mandi-ai-platform, Property 2: Fallback Data Handling**
- And so forth for all 21 properties

### Unit Testing Strategy

**Focus Areas**:
- **Edge Cases**: Empty responses, malformed API data, network failures
- **Integration Points**: Government API interactions, SMS gateway integration, speech service calls
- **Business Logic**: Price calculation algorithms, negotiation strategy generation, cultural adaptation logic
- **Security**: Authentication flows, data encryption, input sanitization

**Test Coverage Targets**:
- **Core Services**: 90% code coverage minimum
- **API Endpoints**: 100% endpoint coverage with success and error scenarios
- **Data Models**: Complete validation testing for all model constraints
- **Offline Functionality**: Comprehensive testing of cached data scenarios

### Integration Testing

**End-to-End Scenarios**:
- Complete user journeys from registration to price discovery to negotiation
- Multi-language voice interaction flows
- Offline-to-online synchronization scenarios
- Cross-platform feature consistency validation

**Performance Testing**:
- Load testing for concurrent users during peak market hours
- Stress testing for government API integration under high load
- Mobile performance testing on low-end devices
- Network resilience testing with poor connectivity simulation

**Security Testing**:
- Penetration testing for API endpoints
- Data privacy compliance validation
- Authentication and authorization testing
- Input validation and injection attack prevention

The testing strategy ensures both functional correctness through property-based testing and practical reliability through comprehensive unit and integration testing, providing confidence in the platform's ability to serve rural Indian markets effectively.