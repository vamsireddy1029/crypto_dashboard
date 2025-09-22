import { Coin, TrendingCoin, MarketData } from '../types';

export class CoinGeckoApiService {
  private baseURL: string;
  private apiKey?: string;

  constructor(baseURL: string, apiKey?: string) {
    this.baseURL = baseURL;
    this.apiKey = apiKey;
  }

  private async fetchWithRetry(url: string, retries = 3): Promise<any> {
    for (let i = 0; i < retries; i++) {
      try {
        const headers: any = {};
        if (this.apiKey) {
          headers['x-cg-demo-api-key'] = this.apiKey;
        }

        const response = await fetch(url, { headers });
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        return await response.json();
      } catch (error) {
        if (i === retries - 1) throw error;
        await new Promise(resolve => setTimeout(resolve, 1000 * (i + 1)));
      }
    }
  }

  async getMarkets(page = 1, perPage = 50): Promise<Coin[]> {
    const url = `${this.baseURL}/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=${perPage}&page=${page}&sparkline=false&price_change_percentage=1h,24h,7d`;
    return this.fetchWithRetry(url);
  }

  async getTrending(): Promise<TrendingCoin[]> {
    const url = `${this.baseURL}/search/trending`;
    const data = await this.fetchWithRetry(url);
    return data.coins || [];
  }

  async getGlobalMarketData(): Promise<MarketData> {
    const url = `${this.baseURL}/global`;
    const data = await this.fetchWithRetry(url);
    return data.data;
  }

  async getCoinDetails(coinId: string): Promise<any> {
    const url = `${this.baseURL}/coins/${coinId}`;
    return this.fetchWithRetry(url);
  }
}