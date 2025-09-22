import React from 'react';
import { Coin, TrendingCoin } from '../types';
import { formatPrice } from '../utils/formatters';

interface HighlightCardProps {
  title: string;
  coins: Coin[];
  showChange?: boolean;
}

interface TrendingCardProps {
  trendingCoins: TrendingCoin[];
}

export const HighlightCard: React.FC<HighlightCardProps> = ({ title, coins, showChange = true }) => (
  <div className="highlight-card">
    <h3>{title}</h3>
    <div className="highlight-list">
      {coins.slice(0, 5).map((coin) => (
        <div key={coin.id} className="highlight-item">
          <div className="highlight-coin">
            <img src={coin.image} alt={coin.name} className="highlight-coin-image" />
            <span>{coin.name}</span>
          </div>
          <div className="highlight-price">
            <span>{formatPrice(coin.current_price)}</span>
            {showChange && (
              <span className={coin.price_change_percentage_24h >= 0 ? 'positive' : 'negative'}>
                {coin.price_change_percentage_24h >= 0 ? '+' : ''}
                {coin.price_change_percentage_24h.toFixed(1)}%
              </span>
            )}
          </div>
        </div>
      ))}
    </div>
  </div>
);

export const TrendingCard: React.FC<TrendingCardProps> = ({ trendingCoins }) => (
  <div className="highlight-card">
    <h3>🔥 Trending</h3>
    <div className="highlight-list">
      {trendingCoins.slice(0, 5).map((trending, index) => (
        <div key={trending.item.id} className="highlight-item">
          <div className="highlight-coin">
            <img src={trending.item.thumb} alt={trending.item.name} className="highlight-coin-image" />
            <span>{trending.item.name}</span>
          </div>
          <div className="highlight-rank">
            #{index + 1}
          </div>
        </div>
      ))}
    </div>
  </div>
);