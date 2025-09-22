import React from 'react';

interface LoadingSkeletonProps {
  rows?: number;
}

const LoadingSkeleton: React.FC<LoadingSkeletonProps> = ({ rows = 10 }) => (
  <div className="loading-skeleton">
    {Array.from({ length: rows }, (_, i) => (
      <div key={i} className="skeleton-row">
        <div className="skeleton-item skeleton-rank"></div>
        <div className="skeleton-item skeleton-coin"></div>
        <div className="skeleton-item skeleton-price"></div>
        <div className="skeleton-item skeleton-change"></div>
        <div className="skeleton-item skeleton-volume"></div>
        <div className="skeleton-item skeleton-market-cap"></div>
      </div>
    ))}
  </div>
);

export default LoadingSkeleton;