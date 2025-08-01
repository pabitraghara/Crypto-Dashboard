import axios from "axios";

const BASE_URL = "https://api.coingecko.com/api/v3";

// Note: In production, this should be in environment variables
// For demo purposes, we'll use the API without key first, then add key if needed
const API_KEY = process.env.NEXT_PUBLIC_COINGECKO_API_KEY;

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
  headers: API_KEY
    ? {
        "x-cg-demo-api-key": API_KEY,
      }
    : {},
});

// Add retry interceptor for better error handling
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const config = error.config;

    // If we haven't set up retry logic yet, initialize it
    if (!config.__retryCount) {
      config.__retryCount = 0;
    }

    // Check if we should retry
    if (
      config.__retryCount < 3 &&
      (error.code === "ECONNABORTED" ||
        error.code === "ENOTFOUND" ||
        error.code === "UND_ERR_CONNECT_TIMEOUT" ||
        error.message?.includes("timeout") ||
        (error.response &&
          [408, 429, 500, 502, 503, 504].includes(error.response.status)))
    ) {
      config.__retryCount++;

      // Wait before retrying (exponential backoff)
      const delay = Math.pow(2, config.__retryCount) * 1000;
      await new Promise((resolve) => setTimeout(resolve, delay));

      return api(config);
    }

    return Promise.reject(error);
  }
);

export interface Coin {
  id: string;
  symbol: string;
  name: string;
  image: string;
  current_price: number;
  market_cap: number;
  market_cap_rank: number;
  fully_diluted_valuation?: number;
  total_volume: number;
  high_24h: number;
  low_24h: number;
  price_change_24h: number;
  price_change_percentage_24h: number;
  market_cap_change_24h: number;
  market_cap_change_percentage_24h: number;
  circulating_supply: number;
  total_supply?: number;
  max_supply?: number;
  ath: number;
  ath_change_percentage: number;
  ath_date: string;
  atl: number;
  atl_change_percentage: number;
  atl_date: string;
  roi?: {
    times: number;
    currency: string;
    percentage: number;
  };
  last_updated: string;
}

export interface CoinDetail {
  id: string;
  symbol: string;
  name: string;
  description: {
    en: string;
  };
  links: {
    homepage: string[];
    blockchain_site: string[];
    official_forum_url: string[];
    chat_url: string[];
    announcement_url: string[];
    twitter_screen_name: string;
    facebook_username: string;
    bitcointalk_thread_identifier: string;
    telegram_channel_identifier: string;
    subreddit_url: string;
    repos_url: {
      github: string[];
      bitbucket: string[];
    };
  };
  image: {
    thumb: string;
    small: string;
    large: string;
  };
  country_origin: string;
  genesis_date: string;
  sentiment_votes_up_percentage: number;
  sentiment_votes_down_percentage: number;
  market_cap_rank: number;
  coingecko_rank: number;
  coingecko_score: number;
  developer_score: number;
  community_score: number;
  liquidity_score: number;
  public_interest_score: number;
  market_data: {
    current_price: {
      usd: number;
    };
    total_value_locked?: {
      usd: number;
    };
    mcap_to_tvl_ratio?: number;
    fdv_to_tvl_ratio?: number;
    roi?: {
      times: number;
      currency: string;
      percentage: number;
    };
    ath: {
      usd: number;
    };
    ath_change_percentage: {
      usd: number;
    };
    ath_date: {
      usd: string;
    };
    atl: {
      usd: number;
    };
    atl_change_percentage: {
      usd: number;
    };
    atl_date: {
      usd: string;
    };
    market_cap: {
      usd: number;
    };
    market_cap_rank: number;
    fully_diluted_valuation: {
      usd: number;
    };
    total_volume: {
      usd: number;
    };
    high_24h: {
      usd: number;
    };
    low_24h: {
      usd: number;
    };
    price_change_24h: number;
    price_change_percentage_24h: number;
    price_change_percentage_7d: number;
    price_change_percentage_14d: number;
    price_change_percentage_30d: number;
    price_change_percentage_60d: number;
    price_change_percentage_200d: number;
    price_change_percentage_1y: number;
    market_cap_change_24h: number;
    market_cap_change_percentage_24h: number;
    price_change_24h_in_currency: {
      usd: number;
    };
    price_change_percentage_1h_in_currency: {
      usd: number;
    };
    price_change_percentage_24h_in_currency: {
      usd: number;
    };
    price_change_percentage_7d_in_currency: {
      usd: number;
    };
    price_change_percentage_14d_in_currency: {
      usd: number;
    };
    price_change_percentage_30d_in_currency: {
      usd: number;
    };
    price_change_percentage_60d_in_currency: {
      usd: number;
    };
    price_change_percentage_200d_in_currency: {
      usd: number;
    };
    price_change_percentage_1y_in_currency: {
      usd: number;
    };
    market_cap_change_24h_in_currency: {
      usd: number;
    };
    market_cap_change_percentage_24h_in_currency: {
      usd: number;
    };
    total_supply: number;
    max_supply: number;
    circulating_supply: number;
    last_updated: string;
  };
  public_interest_stats: {
    alexa_rank?: number;
    bing_matches?: number;
  };
  status_updates: any[];
  last_updated: string;
}

export interface MarketChartData {
  prices: [number, number][];
  market_caps: [number, number][];
  total_volumes: [number, number][];
}

export const coingeckoApi = {
  // Get coins market data

  getCoinsMarkets: async (
    page: number = 1,
    perPage: number = 50
  ): Promise<Coin[]> => {
    const response = await api.get("/coins/markets", {
      params: {
        vs_currency: "usd",
        order: "market_cap_desc",
        per_page: perPage,
        page,
        sparkline: false,
        price_change_percentage: "24h",
      },
    });
    return response.data;
  },

  // Get coin details
  getCoinById: async (id: string): Promise<CoinDetail> => {
    const response = await api.get(`/coins/${id}`, {
      params: {
        localization: false,
        tickers: false,
        market_data: true,
        community_data: false,
        developer_data: false,
        sparkline: false,
      },
    });
    return response.data;
  },

  // Get coin market chart data
  // getCoinMarketChart: async (
  //   id: string,
  //   days: number = 7
  // ): Promise<MarketChartData> => {
  //   const response = await api.get(`/coins/${id}/market_chart`, {
  //     params: {
  //       vs_currency: "usd",
  //       days,
  //       interval: days === 1 ? "hourly" : "daily",
  //     },
  //   });
  //   return response.data;
  // },

  // getCoinMarketChart: async (
  //   id: string,
  //   days: number = 7
  // ): Promise<MarketChartData> => {
  //   const interval = days === 1 ? "hourly" : "daily";

  //   try {
  //     const response = await api.get(`/coins/${id}/market_chart`, {
  //       params: {
  //         vs_currency: "usd",
  //         days,
  //         interval,
  //       },
  //     });
  //     return response.data;
  //   } catch (error: any) {
  //     if (error.response?.status === 401 && days === 1) {
  //       console.warn(
  //         "Hourly chart data for 1 day requires an API key. Consider using days=2 or higher."
  //       );
  //     }
  //     throw error;
  //   }
  // },

  getCoinMarketChart: async (
    id: string,
    days: number = 1
  ): Promise<MarketChartData> => {
    const response = await api.get(`/coins/${id}/market_chart`, {
      params: {
        vs_currency: "usd",
        days,
        interval: days === 1 ? "daily" : "daily",
      },
    });

    return response.data;
  },
  // Get list of all coins (for searching)
  getCoinsList: async (): Promise<
    Array<{ id: string; symbol: string; name: string }>
  > => {
    const response = await api.get("/coins/list");
    return response.data;
  },
};
