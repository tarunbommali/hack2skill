'use client';

import { useState, useEffect } from 'react';
import { userApi } from '@/lib/api';
import { removeAuthToken } from '@/lib/auth';
import { useRouter } from 'next/navigation';

const LANGUAGES = [
  { code: 'hi', name: 'हिंदी / Hindi' },
  { code: 'pa', name: 'ਪੰਜਾਬੀ / Punjabi' },
  { code: 'mr', name: 'मराठी / Marathi' },
  { code: 'gu', name: 'ગુજરાતી / Gujarati' },
  { code: 'ta', name: 'தமிழ் / Tamil' },
  { code: 'te', name: 'తెలుగు / Telugu' },
];

const COMMODITIES = [
  'गेहूं / Wheat',
  'चावल / Rice',
  'प्याज / Onion',
  'टमाटर / Tomato',
  'आलू / Potato',
  'सरसों / Mustard',
];

interface UserProfile {
  id: string;
  name: string;
  phoneNumber: string;
  location: string;
  preferredLanguage: string;
  commodities: string[];
}

export default function ProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    location: '',
    preferredLanguage: 'hi',
    commodities: [] as string[],
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await userApi.get('/auth/profile');
      if (response.data.success) {
        setProfile(response.data.data);
        setFormData({
          name: response.data.data.name,
          location: response.data.data.location,
          preferredLanguage: response.data.data.preferredLanguage,
          commodities: response.data.data.commodities,
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const updateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await userApi.put('/auth/profile', formData);
      if (response.data.success) {
        setProfile(response.data.data);
        setEditing(false);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    removeAuthToken();
    router.push('/login');
  };

  const toggleCommodity = (commodity: string) => {
    setFormData((prev) => ({
      ...prev,
      commodities: prev.commodities.includes(commodity)
        ? prev.commodities.filter((c) => c !== commodity)
        : [...prev.commodities, commodity],
    }));
  };

  if (loading && !profile) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-gray-500">लोड हो रहा है... / Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            प्रोफ़ाइल / Profile
          </h1>
          <button
            onClick={handleLogout}
            className="px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
          >
            लॉगआउट / Logout
          </button>
        </div>

        <div className="bg-white shadow rounded-lg p-6">
          {!editing ? (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-500">
                  नाम / Name
                </label>
                <p className="mt-1 text-lg text-gray-900">{profile?.name}</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-500">
                  फोन नंबर / Phone Number
                </label>
                <p className="mt-1 text-lg text-gray-900">{profile?.phoneNumber}</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-500">
                  स्थान / Location
                </label>
                <p className="mt-1 text-lg text-gray-900">{profile?.location}</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-500">
                  भाषा / Language
                </label>
                <p className="mt-1 text-lg text-gray-900">
                  {LANGUAGES.find((l) => l.code === profile?.preferredLanguage)?.name}
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-500 mb-2">
                  फसलें / Commodities
                </label>
                <div className="flex flex-wrap gap-2">
                  {profile?.commodities.map((commodity) => (
                    <span
                      key={commodity}
                      className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm"
                    >
                      {commodity}
                    </span>
                  ))}
                </div>
              </div>

              <button
                onClick={() => setEditing(true)}
                className="w-full mt-6 py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
              >
                संपादित करें / Edit Profile
              </button>
            </div>
          ) : (
            <form onSubmit={updateProfile} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  नाम / Name
                </label>
                <input
                  type="text"
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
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
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  भाषा / Language
                </label>
                <select
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-green-500 focus:border-green-500"
                  value={formData.preferredLanguage}
                  onChange={(e) => setFormData({ ...formData, preferredLanguage: e.target.value })}
                >
                  {LANGUAGES.map((lang) => (
                    <option key={lang.code} value={lang.code}>
                      {lang.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  फसलें / Commodities
                </label>
                <div className="space-y-2">
                  {COMMODITIES.map((commodity) => (
                    <label key={commodity} className="flex items-center">
                      <input
                        type="checkbox"
                        className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                        checked={formData.commodities.includes(commodity)}
                        onChange={() => toggleCommodity(commodity)}
                      />
                      <span className="ml-2 text-sm text-gray-700">{commodity}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex space-x-2">
                <button
                  type="button"
                  onClick={() => setEditing(false)}
                  className="flex-1 py-2 px-4 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                >
                  रद्द करें / Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50"
                >
                  {loading ? 'सहेजा जा रहा है...' : 'सहेजें / Save'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
