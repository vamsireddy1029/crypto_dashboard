import React from 'react';
import { Coin } from '../types';
import { formatPrice, formatMarketCap } from '../utils/formatters';

interface CoinModalProps {
  coin: Coin | null;
  onClose: () => void;
}

const CoinModal: React.FC<CoinModalProps> = ({ coin, onClose }) => {
  if (!coin) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-coin-info">
            <img src={coin.image} alt={coin.name} className="modal-coin-image" />
            <div>
              <h2>{coin.name}</h2>
              <span className="modal-coin-symbol">{coin.symbol.toUpperCase()}</span>
            </div>
          </div>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        
        <div className="modal-body">
          <div className="modal-stats">
            <div className="stat">
              <label>Current Price</label>
              <span>{formatPrice(coin.current_price)}</span>
            </div>
            <div className="stat">
              <label>24h Change</label>
              <span className={coin.price_change_percentage_24h >= 0 ? 'positive' : 'negative'}>
                {coin.price_change_percentage_24h >= 0 ? '+' : ''}
                {coin.price_change_percentage_24h.toFixed(2)}%
              </span>
            </div>
            <div className="stat">
              <label>Market Cap</label>
              <span>{formatMarketCap(coin.market_cap)}</span>
            </div>
            <div className="stat">
              <label>Volume (24h)</label>
              <span>{formatMarketCap(coin.total_volume)}</span>
            </div>
            <div className="stat">
              <label>Market Rank</label>
              <span>#{coin.market_cap_rank}</span>
            </div>
            <div className="stat">
              <label>Circulating Supply</label>
              <span>{coin.circulating_supply?.toLocaleString()}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CoinModal;