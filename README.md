# TradePulse

A professional-grade, real-time trading analytics dashboard built with Next.js 15 and Node.js.

## Features

- Real-time market data with WebSocket streaming
- Portfolio management with CRUD operations
- Keyword-based sentiment analysis of financial news
- Interactive charts and data visualization
- Dark/light theme support
- Responsive design for all devices
- Sub-100ms latency for market data updates

## Tech Stack

### Frontend
- Next.js 15 (App Router)
- TypeScript
- TailwindCSS + Shadcn/UI
- Recharts for data visualization
- NextAuth.js for authentication
- Socket.io-client for WebSocket

### Backend
- Node.js with Express
- TypeScript
- Prisma ORM with PostgreSQL
- Redis for caching and pub/sub
- Socket.io for WebSocket server
- JWT authentication

## Getting Started

### Prerequisites

- Node.js 20+
- PostgreSQL database
- Redis instance
- API keys for:
  - Finnhub (market data)
  - NewsAPI (financial news)
  - Google OAuth (optional, for social login)

### Installation

1. Clone the repository
```bash
git clone https://github.com/yourusername/tradepulse.git
cd tradepulse
```

2. Install dependencies
```bash
npm install
```

3. Set up environment variables

Copy `.env.example` to `.env` and fill in your values:

```env
DATABASE_URL="postgresql://username:password@localhost:5432/tradepulse"
REDIS_URL="redis://localhost:6379"

NEXTAUTH_SECRET="your-nextauth-secret"
NEXTAUTH_URL="http://localhost:3000"

GOOGLE_CLIENT_ID="your-google-client-id"
GOOGLE_CLIENT_SECRET="your-google-client-secret"

FINNHUB_API_KEY="your-finnhub-api-key"
NEWS_API_KEY="your-news-api-key"

JWT_SECRET="your-jwt-secret"
NODE_ENV="development"
PORT=3001
```

4. Run database migrations
```bash
npx prisma migrate dev
```

5. Start the development servers
```bash
npm run dev
```

The frontend will be available at `http://localhost:3000` and the backend at `http://localhost:3001`.

## Project Structure

```
tradepulse/
├── apps/
│   ├── web/                 # Next.js frontend
│   │   ├── app/            # App router pages
│   │   ├── components/     # React components
│   │   ├── lib/            # Utilities and API clients
│   │   └── hooks/          # Custom React hooks
│   └── backend/            # Node.js backend
│       └── src/
│           ├── controllers/
│           ├── services/
│           ├── routes/
│           ├── middleware/
│           └── db/
├── prisma/                 # Database schema
├── shared/                 # Shared TypeScript types
└── .github/               # CI/CD workflows
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/logout` - Logout user

### Market Data
- `GET /api/market/quote/:symbol` - Get quote for symbol
- `GET /api/market/quotes?symbols=AAPL,GOOGL` - Get multiple quotes
- `GET /api/market/movers` - Get top gainers and losers
- `GET /api/market/search?q=apple` - Search symbols

### Portfolio
- `GET /api/portfolio` - Get user portfolio
- `POST /api/portfolio` - Add holding
- `PUT /api/portfolio/:id` - Update holding
- `DELETE /api/portfolio/:id` - Delete holding

### News
- `GET /api/news` - Get financial news
- `GET /api/news/symbol/:symbol` - Get news for symbol
- `GET /api/news/sentiment` - Get news with sentiment
- `POST /api/news/sentiment` - Analyze text sentiment

## WebSocket Events

### Client to Server
- `subscribe` - Subscribe to symbol updates
- `unsubscribe` - Unsubscribe from symbol updates

### Server to Client
- `priceUpdate` - Real-time price updates

## Deployment

### Frontend (Vercel)

1. Push your code to GitHub
2. Import project in Vercel
3. Configure environment variables
4. Deploy

### Backend (Render)

1. Create new Web Service in Render
2. Connect your GitHub repository
3. Configure build command: `npm run build --workspace=apps/backend`
4. Configure start command: `npm run start --workspace=apps/backend`
5. Add environment variables
6. Deploy

### Database (Neon/Supabase)

1. Create PostgreSQL database
2. Copy connection string
3. Update `DATABASE_URL` in environment variables
4. Run migrations: `npx prisma migrate deploy`

### Redis (Upstash)

1. Create Redis database in Upstash
2. Copy connection string
3. Update `REDIS_URL` in environment variables

## Testing

Run tests:
```bash
npm test
```

Run tests with coverage:
```bash
npm test -- --coverage
```

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

MIT

## Author

Krishna Sharma

## Acknowledgments

- Built for Strike SDE Intern application
- Market data provided by Finnhub
- News data provided by NewsAPI
- Sentiment analysis using keyword matching