import React from 'react';
import { Coin } from '../types';
import { formatPrice, formatMarketCap } from '../utils/formatters';

interface CoinRowProps {
  coin: Coin;
  onClick: () => void;
}

const CoinRow: React.FC<CoinRowProps> = ({ coin, onClick }) => {
  const changeClass = coin.price_change_percentage_24h >= 0 ? 'positive' : 'negative';
  const changeSymbol = coin.price_change_percentage_24h >= 0 ? '+' : '';

  return (
    <tr className="coin-row" onClick={onClick}>
      <td className="rank-cell">{coin.market_cap_rank}</td>
      <td className="coin-cell">
        <div className="coin-info">
          <img src={coin.image} alt={coin.name} className="coin-image" />
          <div>
            <span className="coin-name">{coin.name}</span>
            <span className="coin-symbol">{coin.symbol.toUpperCase()}</span>
          </div>
        </div>
      </td>
      <td className="price-cell">{formatPrice(coin.current_price)}</td>
      <td className={`change-cell ${changeClass}`}>
        {changeSymbol}{coin.price_change_percentage_24h.toFixed(2)}%
      </td>
      <td className="volume-cell">{formatMarketCap(coin.total_volume)}</td>
      <td className="market-cap-cell">{formatMarketCap(coin.market_cap)}</td>
    </tr>
  );
};

export default CoinRow;