'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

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
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-green-600 text-white shadow-lg">
        <div className="container mx-auto px-4 py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold">मंडी मूल्य / Mandi Prices</h1>
              <p className="text-green-100 mt-2">
                Latest prices from mandis across India
              </p>
            </div>
            <Link href="/" className="text-white hover:text-green-200">
              ← Back to Home
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {/* Filters */}
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            फ़िल्टर / Filters
          </h2>
          <div className="grid md:grid-cols-2 gap-4">
            <input
              type="text"
              value={filter.commodity}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFilter({ ...filter, commodity: e.target.value })}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="फसल खोजें / Search commodity"
            />
            <input
              type="text"
              value={filter.state}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFilter({ ...filter, state: e.target.value })}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="राज्य खोजें / Search state"
            />
          </div>
        </div>

        {/* Prices Table */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-gray-500">
              लोड हो रहा है... / Loading...
            </div>
          ) : filteredPrices.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              कोई मूल्य नहीं मिला / No prices found
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      फसल / Commodity
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      मंडी / Market
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      राज्य / State
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      मूल्य / Price
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      तारीख / Date
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredPrices.map((price) => (
                    <tr key={price.priceId} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {price.commodity}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {price.market}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {price.state}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold text-green-600">
                        ₹{price.pricePerUnit}/{price.unit}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {new Date(price.date).toLocaleDateString('en-IN')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
