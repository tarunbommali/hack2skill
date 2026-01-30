'use client';

import { useState, useEffect } from 'react';
import Breadcrumb, { breadcrumbPresets } from '@/components/Breadcrumb';
import NeumorphicNav from '@/components/NeumorphicNav';
import '../neumorphic.css';

interface Price {
  priceId: string;
  commodity: string;
  variety: string;
  market: string;
  state: string;
  district: string;
  pricePerUnit: number;
  unit: string;
  date: string;
  source: string;
  quality: string;
  volume?: number;
}

interface PriceResponse {
  success: boolean;
  data: Price[];
}

export default function PricesPage() {
  const [prices, setPrices] = useState<Price[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState({
    commodity: '',
    state: '',
  });

  useEffect(() => {
    fetchPrices();
  }, []);

  const fetchPrices = async () => {
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_GATEWAY_URL || 'http://localhost:3000'}/api/prices/latest`
      );
      const data: PriceResponse = await response.json();
      if (data.success) {
        setPrices(data.data);
      }
    } catch (error) {
      console.error('Error fetching prices:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredPrices = prices.filter((price) => {
    if (filter.commodity && !price.commodity.toLowerCase().includes(filter.commodity.toLowerCase())) {
      return false;
    }
    if (filter.state && !price.state.toLowerCase().includes(filter.state.toLowerCase())) {
      return false;
    }
    return true;
  });

  return (
    <div className="neumo-background">
      {/* Navigation */}
      <NeumorphicNav />

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        {/* Breadcrumb */}
        <Breadcrumb
          items={[
            breadcrumbPresets.home,
            {
              ...breadcrumbPresets.prices,
            },
          ]}
        />

        {/* Page Title */}
        <div className="neumo-card mb-6 text-center">
          <h1 className="neumo-title mb-2">
            मंडी मूल्य सूची
          </h1>
          <p className="neumo-subtitle">
            Latest prices from mandis across India / भारत भर की मंडियों से नवीनतम मूल्य
          </p>
        </div>

        {/* Filters */}
        <div className="neumo-card-md mb-6">
          <h2 className="text-lg font-semibold mb-4" style={{ color: 'var(--neumo-text-primary)' }}>
            फ़िल्टर / Filters
          </h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="neumo-input-group">
              <input
                type="text"
                value={filter.commodity}
                onChange={(e) => setFilter({ ...filter, commodity: e.target.value })}
                className="neumo-input"
                placeholder="गेहूं, चावल, प्याज / Wheat, Rice, Onion"
              />
              <svg
                className="neumo-input-group-icon"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
              </svg>
            </div>
            <div className="neumo-input-group">
              <input
                type="text"
                value={filter.state}
                onChange={(e) => setFilter({ ...filter, state: e.target.value })}
                className="neumo-input"
                placeholder="दिल्ली, मुंबई, पंजाब / Delhi, Mumbai, Punjab"
              />
              <svg
                className="neumo-input-group-icon"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={2}
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
              </svg>
            </div>
          </div>
        </div>

        {/* Prices Table/Cards */}
        {loading ? (
          <div className="neumo-card text-center py-12">
            <div className="neumo-spinner mx-auto mb-4" style={{ width: '48px', height: '48px', borderWidth: '4px' }} />
            <p style={{ color: 'var(--neumo-text-secondary)' }}>
              लोड हो रहा है... / Loading prices...
            </p>
          </div>
        ) : filteredPrices.length === 0 ? (
          <div className="neumo-card text-center py-12">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={1.5}
              stroke="currentColor"
              className="mx-auto mb-4"
              style={{ width: '64px', height: '64px', color: 'var(--neumo-text-muted)' }}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
            </svg>
            <p style={{ color: 'var(--neumo-text-secondary)' }}>
              कोई मूल्य नहीं मिला / No prices found
            </p>
          </div>
        ) : (
          <div className="neumo-grid">
            {filteredPrices.map((price) => (
              <div key={price.priceId} className="neumo-card-sm neumo-card-clickable">
                {/* Commodity Name */}
                <h3 className="text-lg font-bold mb-2" style={{ color: 'var(--neumo-text-primary)' }}>
                  {price.commodity}
                  {price.variety && (
                    <span className="text-sm font-normal ml-2" style={{ color: 'var(--neumo-text-muted)' }}>
                      ({price.variety})
                    </span>
                  )}
                </h3>

                {/* Price */}
                <div className="neumo-price-display" style={{ fontSize: '2rem', margin: '0.5rem 0' }}>
                  ₹{price.pricePerUnit}
                </div>
                <p className="text-sm mb-3" style={{ color: 'var(--neumo-text-muted)' }}>
                  per {price.unit}
                </p>

                <div className="neumo-divider" style={{ margin: '1rem 0' }} />

                {/* Details */}
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" style={{ width: '16px', height: '16px', color: 'var(--neumo-primary)' }}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" />
                    </svg>
                    <span className="text-sm" style={{ color: 'var(--neumo-text-secondary)' }}>
                      {price.market}, {price.district}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" style={{ width: '16px', height: '16px', color: 'var(--neumo-primary)' }}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
                    </svg>
                    <span className="text-sm" style={{ color: 'var(--neumo-text-secondary)' }}>
                      {new Date(price.date).toLocaleDateString('en-IN')}
                    </span>
                  </div>
                </div>

                {/* Quality Badge */}
                {price.quality && (
                  <div className="mt-3">
                    <div className="neumo-badge neumo-badge-success">
                      {price.quality}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Summary Card */}
        {!loading && filteredPrices.length > 0 && (
          <div className="neumo-card-md mt-6 text-center">
            <p style={{ color: 'var(--neumo-text-secondary)' }}>
              Showing <strong style={{ color: 'var(--neumo-primary)' }}>{filteredPrices.length}</strong> price{filteredPrices.length !== 1 ? 's' : ''}
              {(filter.commodity || filter.state) && ' matching your filters'}
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
