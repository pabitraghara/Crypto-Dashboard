# Crypto Dashboard 📈

A modern, responsive cryptocurrency dashboard built with Next.js, TypeScript, and Tailwind CSS. Track live cryptocurrency prices, market data, and build your personalized watchlist with data from CoinGecko API.

## 🚀 Features

### 📊 Markets Overview

- **Live Data**: Real-time cryptocurrency prices and market data
- **Comprehensive Table**: Rank, price, 24h change, market cap, and volume
- **Smart Search**: Debounced search by coin name or symbol
- **Advanced Filters**: Filter by price range and 24h performance
- **Pagination**: Smooth navigation through 50 coins per page
- **Responsive Design**: Optimized for desktop, tablet, and mobile

### 🔍 Coin Details

- **Detailed View**: Complete coin information and statistics
- **Interactive Charts**: Price charts with multiple time ranges (24h, 7d, 30d, 90d)
- **Market Metrics**: Market cap, volume, supply, all-time high/low
- **External Links**: Direct links to official websites and social media
- **Historical Data**: Price performance over different periods

### ⭐ Watchlist

- **Personal Tracking**: Add/remove coins to your personal watchlist
- **Persistent Storage**: LocalStorage integration for data persistence
- **Live Updates**: Real-time price updates for watchlisted coins
- **Easy Management**: One-click add/remove with visual feedback

### 🎨 User Experience

- **Loading States**: Skeleton loaders for smooth user experience
- **Error Handling**: Graceful error states with retry options
- **Toast Notifications**: User feedback for watchlist actions
- **Dark/Light Mode**: Adaptive theming system
- **Accessibility**: Full keyboard navigation and screen reader support

## 🛠️ Tech Stack

- **Framework**: [Next.js 14](https://nextjs.org/) with App Router
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **UI Components**: [shadcn/ui](https://ui.shadcn.com/)
- **Charts**: [Recharts](https://recharts.org/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **HTTP Client**: [Axios](https://axios-http.com/)
- **API**: [CoinGecko API](https://www.coingecko.com/en/api)

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- npm, yarn, or pnpm
- CoinGecko API key (optional but recommended)

### Installation

1. **Clone the repository**

   ```bash
   git clone <your-repo-url>
   cd crypto-dashboard
   ```

2. **Install dependencies**

   ```bash
   npm install
   # or
   yarn install
   # or
   pnpm install
   ```

3. **Set up environment variables**

   ```bash
   cp .env.example .env.local
   ```

   Add your CoinGecko API key to `.env.local`:

   ```env
   NEXT_PUBLIC_COINGECKO_API_KEY=your_api_key_here
   ```

4. **Run the development server**

   ```bash
   npm run dev
   # or
   yarn dev
   # or
   pnpm dev
   ```

5. **Open your browser**

   Visit [http://localhost:3000](http://localhost:3000) to see the application.

## 🔑 API Setup

### Getting a CoinGecko API Key

1. Visit [CoinGecko Developer Dashboard](https://www.coingecko.com/en/developers/dashboard)
2. Create a free account
3. Navigate to "Demo API" section
4. Generate your free API key
5. Add it to your `.env.local` file

> **Note**: The app works without an API key but may hit rate limits with heavy usage.

## 📁 Project Structure

```
crypto-dashboard/
├── app/                    # Next.js App Router
│   ├── coin/[id]/         # Dynamic coin detail pages
│   ├── watchlist/         # Watchlist page
│   ├── globals.css        # Global styles
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Home page
├── components/            # Reusable UI components
│   ├── ui/               # shadcn/ui components
│   ├── markets-table.tsx # Markets data table
│   ├── navigation.tsx    # Navigation bar
│   └── price-chart.tsx   # Interactive price charts
├── hooks/                # Custom React hooks
│   ├── use-toast.ts      # Toast notifications
│   └── use-watchlist.ts  # Watchlist management
├── lib/                  # Utility functions
│   ├── api.ts           # CoinGecko API client
│   └── utils.ts         # Helper functions
└── public/              # Static assets
```

## 🎯 Key Features Implementation

### Markets Table

- **Smart Filtering**: Real-time search with debouncing
- **Sorting**: Multi-column sorting with visual indicators
- **Pagination**: Efficient data display with navigation
- **Responsive**: Mobile-optimized table layout

### Price Charts

- **Multiple Timeframes**: 24h, 7d, 30d, 90d views
- **Interactive**: Hover tooltips and data points
- **Responsive**: Adaptive chart sizing
- **Performance**: Optimized data fetching and caching

### Watchlist Management

- **LocalStorage**: Persistent data across sessions
- **Real-time Updates**: Live price updates for tracked coins
- **Visual Feedback**: Toast notifications and UI updates
- **Batch Operations**: Efficient API calls for multiple coins

## 🚀 Deployment

### Deploy to Vercel

1. **Push to GitHub**

   ```bash
   git add .
   git commit -m "Initial commit"
   git push origin main
   ```

2. **Deploy on Vercel**

   - Visit [vercel.com](https://vercel.com)
   - Import your GitHub repository
   - Add environment variables in Vercel dashboard
   - Deploy with one click

3. **Environment Variables on Vercel**
   - Go to Project Settings → Environment Variables
   - Add: `NEXT_PUBLIC_COINGECKO_API_KEY` = `your_api_key`

### Alternative Deployment Options

- **Netlify**: Connect GitHub repo and deploy
- **Railway**: `railway login` && `railway deploy`
- **Docker**: Use provided Dockerfile for containerization

## 🔧 Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
npm run type-check   # Run TypeScript checks
```

## 🌟 Performance Optimizations

- **Image Optimization**: Next.js Image component with lazy loading
- **Code Splitting**: Automatic route-based code splitting
- **Caching**: API response caching and request deduplication
- **Bundle Analysis**: Optimized bundle size with tree shaking
- **Debounced Search**: Reduced API calls with smart debouncing

## 🎨 Customization

### Theming

- Modify `tailwind.config.js` for custom colors
- Update CSS variables in `globals.css`
- Use shadcn/ui theme system for consistent styling

### API Configuration

- Adjust API endpoints in `lib/api.ts`
- Modify request/response handling
- Add additional cryptocurrency data sources

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [CoinGecko](https://www.coingecko.com/) for providing cryptocurrency API
- [shadcn/ui](https://ui.shadcn.com/) for beautiful UI components
- [Vercel](https://vercel.com/) for seamless deployment platform
- [Next.js](https://nextjs.org/) team for the amazing framework

## 📞 Support

For questions or support, please:

- Open an issue on GitHub
- Contact: [your-email@example.com]
- Check the [documentation](https://docs.coingecko.com/v3.0.1/reference/introduction)

---

Built with ❤️ for MacV AI Frontend Engineer Intern Task
