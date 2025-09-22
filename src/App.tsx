import React, { useState, useEffect, useMemo, useCallback } from 'react';
import './App.css';
import { Coin, TrendingCoin, MarketData } from './types';
import { CoinGeckoApiService } from './services/ApiService';
import { useDebounce } from './hooks/useDebounce';
import { formatPrice, formatMarketCap } from './utils/formatters';
import CoinRow from './components/Coinrow';
import { HighlightCard, TrendingCard } from './components/HighlightCard';
import CoinModal from './components/CoinModal';
import LoadingSkeleton from './components/LoadingSkeleton';
import ErrorMessage from './components/ErrorMessage';

const API_BASE_URL = 'https://api.coingecko.com/api/v3';
const API_KEY = process.env.REACT_APP_COINGECKO_API_KEY;

const App: React.FC = () => {
  const [coins, setCoins] = useState<Coin[]>([]);
  const [trendingCoins, setTrendingCoins] = useState<TrendingCoin[]>([]);
  const [marketData, setMarketData] = useState<MarketData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<string>('market_cap_desc');
  const [selectedCoin, setSelectedCoin] = useState<Coin | null>(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const debouncedSearchTerm = useDebounce(searchTerm, 300);
  const apiService = useMemo(() => new CoinGeckoApiService(API_BASE_URL, API_KEY), []);

  const fetchData = useCallback(async (pageNum = 1, reset = false) => {
    try {
      if (pageNum === 1) setLoading(true);
      setError(null);

      const [coinsData, trendingData, globalData] = await Promise.all([
        apiService.getMarkets(pageNum, 50),
        pageNum === 1 ? apiService.getTrending() : Promise.resolve([]),
        pageNum === 1 ? apiService.getGlobalMarketData() : Promise.resolve(null)
      ]);

      if (reset || pageNum === 1) {
        setCoins(coinsData);
      } else {
        setCoins(prev => [...prev, ...coinsData]);
      }

      if (pageNum === 1) {
        setTrendingCoins(trendingData);
        setMarketData(globalData);
      }

      setHasMore(coinsData.length === 50);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch data');
    } finally {
      setLoading(false);
    }
  }, [apiService]);

  useEffect(() => {
    fetchData(1, true);
  }, [fetchData]);

  const filteredCoins = useMemo(() => {
    let filtered = coins.filter(coin =>
      coin.name.toLowerCase().includes(debouncedSearchTerm.toLowerCase()) ||
      coin.symbol.toLowerCase().includes(debouncedSearchTerm.toLowerCase())
    );

    switch (sortBy) {
      case 'price_desc':
        filtered.sort((a, b) => b.current_price - a.current_price);
        break;
      case 'price_asc':
        filtered.sort((a, b) => a.current_price - b.current_price);
        break;
      case 'change_desc':
        filtered.sort((a, b) => b.price_change_percentage_24h - a.price_change_percentage_24h);
        break;
      case 'change_asc':
        filtered.sort((a, b) => a.price_change_percentage_24h - b.price_change_percentage_24h);
        break;
      case 'volume_desc':
        filtered.sort((a, b) => b.total_volume - a.total_volume);
        break;
      default:
        filtered.sort((a, b) => b.market_cap - a.market_cap);
    }

    return filtered;
  }, [coins, debouncedSearchTerm, sortBy]);

  const highlights = useMemo(() => {
    const topGainers = [...coins].sort((a, b) => b.price_change_percentage_24h - a.price_change_percentage_24h).slice(0, 5);
    const topLosers = [...coins].sort((a, b) => a.price_change_percentage_24h - b.price_change_percentage_24h).slice(0, 5);
    const highestVolume = [...coins].sort((a, b) => b.total_volume - a.total_volume).slice(0, 5);

    return { topGainers, topLosers, highestVolume };
  }, [coins]);

  const loadMore = () => {
    if (!loading && hasMore) {
      setPage(prev => prev + 1);
      fetchData(page + 1, false);
    }
  };

  const handleRetry = () => {
    setPage(1);
    fetchData(1, true);
  };

  if (loading && coins.length === 0) {
    return (
      <div className="app">
        <div className="header">
          <h1>Cryptocurrency Dashboard</h1>
        </div>
        <LoadingSkeleton />
      </div>
    );
  }

  if (error && coins.length === 0) {
    return (
      <div className="app">
        <div className="header">
          <h1>Cryptocurrency Dashboard</h1>
        </div>
        <ErrorMessage message={error} onRetry={handleRetry} />
      </div>
    );
  }

  return (
    <div className="app">
      <div className="header">
        <h1>Cryptocurrency Prices by Market Cap</h1>
        {marketData && (
          <div className="market-stats">
            <div className="market-stat">
              <span className="stat-value">{formatMarketCap(marketData.total_market_cap.usd)}</span>
              <span className="stat-label">Market Cap</span>
              <span className={`stat-change ${marketData.market_cap_change_percentage_24h_usd >= 0 ? 'positive' : 'negative'}`}>
                {marketData.market_cap_change_percentage_24h_usd >= 0 ? '+' : ''}
                {marketData.market_cap_change_percentage_24h_usd.toFixed(1)}%
              </span>
            </div>
            <div className="market-stat">
              <span className="stat-value">{formatMarketCap(marketData.total_volume.usd)}</span>
              <span className="stat-label">24h Trading Volume</span>
            </div>
          </div>
        )}
      </div>

      <div className="highlights-section">
        <h2>Highlights</h2>
        <div className="highlights-grid">
          <TrendingCard trendingCoins={trendingCoins} />
          <HighlightCard title="🚀 Top Gainers" coins={highlights.topGainers} />
          <HighlightCard title="📉 Top Losers" coins={highlights.topLosers} />
          <HighlightCard title="📊 Highest Volume" coins={highlights.highestVolume} showChange={false} />
        </div>
      </div>

      <div className="main-section">
        <div className="controls">
          <div className="search-container">
            <input
              type="text"
              placeholder="Search coins..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="search-input"
            />
          </div>
          <div className="sort-container">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="sort-select"
            >
              <option value="market_cap_desc">Market Cap ↓</option>
              <option value="price_desc">Price ↓</option>
              <option value="price_asc">Price ↑</option>
              <option value="change_desc">24h Change ↓</option>
              <option value="change_asc">24h Change ↑</option>
              <option value="volume_desc">Volume ↓</option>
            </select>
          </div>
        </div>

        <div className="table-container">
          <table className="coins-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Coin</th>
                <th>Price</th>
                <th>24h</th>
                <th>24h Volume</th>
                <th>Market Cap</th>
              </tr>
            </thead>
            <tbody>
              {filteredCoins.map((coin) => (
                <CoinRow
                  key={coin.id}
                  coin={coin}
                  onClick={() => setSelectedCoin(coin)}
                />
              ))}
            </tbody>
          </table>
          
          {filteredCoins.length === 0 && !loading && (
            <div className="empty-state">
              <h3>No coins found</h3>
              <p>Try adjusting your search criteria</p>
            </div>
          )}
          
          {hasMore && filteredCoins.length > 0 && !debouncedSearchTerm && (
            <div className="load-more-container">
              <button
                className="load-more-button"
                onClick={loadMore}
                disabled={loading}
              >
                {loading ? 'Loading...' : 'Load More'}
              </button>
            </div>
          )}
        </div>
      </div>

      {selectedCoin && (
        <CoinModal
          coin={selectedCoin}
          onClose={() => setSelectedCoin(null)}
        />
      )}
    </div>
  );
};

export default App;