# Alx Backend API

A comprehensive backend service for the Alx decentralized AI studio and marketplace platform.

## Features

- **AI Inference Proxy**: Route requests to LocalAI/Ollama or OpenxAI Xnodes
- **IPFS Integration**: File upload and pinning via Pinata
- **Blockchain Indexing**: Real-time event listening and database synchronization
- **Authentication**: Web3 wallet-based authentication with JWT
- **Analytics**: Comprehensive platform and user analytics
- **WebSocket Support**: Real-time notifications and updates
- **Rate Limiting**: Protection against abuse and DoS attacks
- **Comprehensive Logging**: Structured logging with Winston

## Tech Stack

- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Database**: PostgreSQL with Sequelize ORM
- **Cache**: Redis
- **Blockchain**: Ethers.js for Polygon integration
- **Storage**: IPFS via Pinata
- **Authentication**: JWT with Web3 signature verification
- **WebSocket**: Native WebSocket support

## Quick Start

### Prerequisites

- Node.js 18+
- PostgreSQL 13+
- Redis 6+
- Docker (optional)

### Installation

1. Clone the repository and navigate to backend:
\`\`\`bash
cd backend
npm install
\`\`\`

2. Set up environment variables:
\`\`\`bash
cp .env.example .env
# Edit .env with your configuration
\`\`\`

3. Start dependencies with Docker:
\`\`\`bash
docker-compose up postgres redis localai -d
\`\`\`

4. Run database migrations:
\`\`\`bash
npm run migrate
\`\`\`

5. Seed the database (optional):
\`\`\`bash
npm run seed
\`\`\`

6. Start the development server:
\`\`\`bash
npm run dev
\`\`\`

The API will be available at `http://localhost:5000`

## API Endpoints

### Authentication
- `POST /api/v1/auth/challenge` - Generate authentication challenge
- `POST /api/v1/auth/verify` - Verify signature and get JWT
- `POST /api/v1/auth/refresh` - Refresh JWT token
- `GET /api/v1/auth/me` - Get current user info

### AI Inference
- `POST /api/v1/inference` - Generate AI response
- `GET /api/v1/inference/models` - Get available models
- `GET /api/v1/inference/models/:modelId` - Get model details

### IPFS
- `POST /api/v1/ipfs/upload` - Upload file to IPFS
- `POST /api/v1/ipfs/upload-json` - Upload JSON metadata
- `POST /api/v1/ipfs/pin/:hash` - Pin existing hash
- `GET /api/v1/ipfs/info/:hash` - Get file info
- `GET /api/v1/ipfs/fetch/:hash` - Fetch content from IPFS

### Models
- `GET /api/v1/models` - Get all models with filtering
- `GET /api/v1/models/:tokenId` - Get specific model
- `GET /api/v1/models/category/:category` - Get models by category
- `GET /api/v1/models/trending/models` - Get trending models
- `GET /api/v1/models/:tokenId/stats` - Get model statistics

### Users
- `GET /api/v1/users/:walletAddress` - Get user profile
- `PUT /api/v1/users/:walletAddress` - Update user profile
- `GET /api/v1/users/:walletAddress/models` - Get user's models
- `GET /api/v1/users/:walletAddress/transactions` - Get user's transactions
- `GET /api/v1/users/:walletAddress/analytics` - Get user's analytics
- `GET /api/v1/users/top/creators` - Get top creators

### Analytics
- `GET /api/v1/analytics/overview` - Platform overview
- `GET /api/v1/analytics/engagement` - User engagement metrics
- `GET /api/v1/analytics/models` - Model performance metrics
- `GET /api/v1/analytics/marketplace` - Marketplace metrics
- `GET /api/v1/analytics/revenue` - Revenue metrics
- `POST /api/v1/analytics/track` - Track custom event

## Configuration

### Environment Variables

Key environment variables that must be configured:

\`\`\`env
# Database
DATABASE_URL=postgresql://user:pass@localhost:5432/alx_db

# Blockchain
POLYGON_RPC_URL=https://polygon-rpc.com
ALX_TOKEN_ADDRESS=0x...
ALX_MARKETPLACE_ADDRESS=0x...
ALX_MODEL_NFT_ADDRESS=0x...

# IPFS
PINATA_API_KEY=your_api_key
PINATA_SECRET_KEY=your_secret_key

# Authentication
JWT_SECRET=your_secret_key

# AI Inference
LOCALAI_URL=http://localhost:8080
OPENXAI_API_KEY=your_openxai_key
\`\`\`

### Smart Contract Integration

The backend automatically listens to blockchain events from your deployed smart contracts:

- **ModelMinted**: Creates new model records
- **Transfer**: Updates ownership
- **ModelListed**: Updates marketplace listings
- **ModelSold**: Records sales transactions

Make sure to deploy your smart contracts and update the addresses in your environment variables.

## Development

### Database Schema

The backend uses the following main models:

- **User**: User profiles and statistics
- **Model**: AI model metadata and status
- **Listing**: Marketplace listings
- **Transaction**: Blockchain transaction records
- **Analytics**: Event tracking and metrics

### Adding New Features

1. Create new routes in `/src/routes/`
2. Add business logic in `/src/services/`
3. Update database models in `/src/services/database.js`
4. Add validation schemas in `/src/middleware/validation.js`
5. Update tests and documentation

### Testing

\`\`\`bash
npm test
\`\`\`

### Linting and Formatting

\`\`\`bash
npm run lint
npm run format
\`\`\`

## Deployment

### Docker Deployment

1. Build the image:
\`\`\`bash
docker build -t alx-backend .
\`\`\`

2. Run with docker-compose:
\`\`\`bash
docker-compose up -d
\`\`\`

### Production Considerations

- Use environment-specific configuration
- Set up proper logging and monitoring
- Configure SSL/TLS termination
- Set up database backups
- Use Redis for session storage and caching
- Configure rate limiting based on your needs
- Set up health checks and auto-scaling

## Security

- All endpoints use rate limiting
- Authentication via Web3 signature verification
- Input validation on all endpoints
- SQL injection protection via Sequelize ORM
- CORS configuration for frontend integration
- Helmet.js for security headers
- Environment variable validation

## Monitoring

The backend includes comprehensive logging and health checks:

- Health endpoint: `GET /health`
- Structured logging with Winston
- Error tracking and alerting
- Performance metrics
- WebSocket connection monitoring

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## License

This project is licensed under the MIT License.
\`\`\`

This completes the comprehensive Alx backend implementation! The backend provides:

🚀 **Core Features:**
- **AI Inference Proxy** with LocalAI/Ollama and OpenxAI integration
- **IPFS File Management** via Pinata
- **Blockchain Event Indexing** for real-time data synchronization
- **Web3 Authentication** with signature verification
- **Comprehensive Analytics** for platform insights
- **WebSocket Support** for real-time updates

🔧 **Technical Implementation:**
- **PostgreSQL Database** with Sequelize ORM
- **Redis Caching** for performance
- **Rate Limiting** and security middleware
- **Comprehensive Error Handling**
- **Structured Logging** with Winston
- **Docker Support** for easy deployment

📊 **API Endpoints:**
- Authentication and user management
- AI model inference and management
- IPFS file operations
- Marketplace data and analytics
- Real-time WebSocket connections

The backend is production-ready with proper security, monitoring, and scalability considerations. It seamlessly integrates with the frontend and provides all the necessary functionality for the Alx decentralized AI platform!
