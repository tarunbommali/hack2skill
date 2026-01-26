'use client';

import { useState, useEffect } from 'react';
import { alertApi } from '@/lib/api';

interface AlertRule {
  id: string;
  userId: string;
  commodity: string;
  location: string;
  condition: 'above' | 'below';
  threshold: number;
  deliveryMethod: 'sms' | 'push';
  active: boolean;
  createdAt: string;
}

export default function AlertsPage() {
  const [alerts, setAlerts] = useState<AlertRule[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const [formData, setFormData] = useState({
    commodity: '',
    location: '',
    condition: 'above' as 'above' | 'below',
    threshold: '',
    deliveryMethod: 'sms' as 'sms' | 'push',
  });

  useEffect(() => {
    fetchAlerts();
  }, []);

  const fetchAlerts = async () => {
    try {
      const userId = 'user123'; // Get from auth context
      const response = await alertApi.get(`/alerts/rules/${userId}`);
      if (response.data.success) {
        setAlerts(response.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const createAlert = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await alertApi.post('/alerts/rules', {
        userId: 'user123', // Get from auth context
        commodity: formData.commodity,
        location: formData.location,
        condition: formData.condition,
        threshold: parseFloat(formData.threshold),
        deliveryMethod: formData.deliveryMethod,
        active: true,
      });

      if (response.data.success) {
        setAlerts([...alerts, response.data.data]);
        setShowForm(false);
        setFormData({
          commodity: '',
          location: '',
          condition: 'above',
          threshold: '',
          deliveryMethod: 'sms',
        });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const deleteAlert = async (ruleId: string) => {
    try {
      await alertApi.delete(`/alerts/rules/${ruleId}`);
      setAlerts(alerts.filter((a) => a.id !== ruleId));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            मूल्य अलर्ट / Price Alerts
          </h1>
          <button
            onClick={() => setShowForm(!showForm)}
            className="px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
          >
            {showForm ? 'रद्द करें / Cancel' : 'नया अलर्ट / New Alert'}
          </button>
        </div>

        {showForm && (
          <div className="bg-white shadow rounded-lg p-6 mb-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">
              नया अलर्ट बनाएं / Create New Alert
            </h2>
            <form onSubmit={createAlert} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  फसल / Commodity
                </label>
                <input
                  type="text"
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500"
                  placeholder="गेहूं / Wheat"
                  value={formData.commodity}
                  onChange={(e) => setFormData({ ...formData, commodity: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  स्थान / Location
                </label>
                <input
                  type="text"
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500"
                  placeholder="दिल्ली / Delhi"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  शर्त / Condition
                </label>
                <select
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500"
                  value={formData.condition}
                  onChange={(e) => setFormData({ ...formData, condition: e.target.value as 'above' | 'below' })}
                >
                  <option value="above">से ऊपर / Above</option>
                  <option value="below">से नीचे / Below</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  मूल्य सीमा / Price Threshold (₹/quintal)
                </label>
                <input
                  type="number"
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500"
                  placeholder="2000"
                  value={formData.threshold}
                  onChange={(e) => setFormData({ ...formData, threshold: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  सूचना विधि / Notification Method
                </label>
                <select
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500"
                  value={formData.deliveryMethod}
                  onChange={(e) => setFormData({ ...formData, deliveryMethod: e.target.value as 'sms' | 'push' })}
                >
                  <option value="sms">SMS</option>
                  <option value="push">Push Notification</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
              >
                अलर्ट बनाएं / Create Alert
              </button>
            </form>
          </div>
        )}

        <div className="bg-white shadow rounded-lg overflow-hidden">
          {loading ? (
            <div className="p-6 text-center text-gray-500">लोड हो रहा है... / Loading...</div>
          ) : alerts.length === 0 ? (
            <div className="p-6 text-center text-gray-500">
              कोई अलर्ट नहीं / No alerts yet
            </div>
          ) : (
            <ul className="divide-y divide-gray-200">
              {alerts.map((alert) => (
                <li key={alert.id} className="p-6 hover:bg-gray-50">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <h3 className="text-lg font-medium text-gray-900">
                        {alert.commodity} - {alert.location}
                      </h3>
                      <p className="text-sm text-gray-600 mt-1">
                        जब मूल्य {alert.condition === 'above' ? 'से ऊपर' : 'से नीचे'} ₹
                        {alert.threshold}/quintal
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {alert.deliveryMethod.toUpperCase()} • {' '}
                        {alert.active ? '✓ सक्रिय / Active' : '✗ निष्क्रिय / Inactive'}
                      </p>
                    </div>
                    <button
                      onClick={() => deleteAlert(alert.id)}
                      className="ml-4 p-2 text-red-600 hover:text-red-800"
                    >
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                        />
                      </svg>
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
