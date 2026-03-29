import { useState } from 'react';

export default function Settings() {
  const [company, setCompany] = useState('Cycle Corp');
  const [showToken, setShowToken] = useState(false);
  const [saved, setSaved] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const token = import.meta.env.VITE_API_TOKEN;

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const maskedToken = token ? token.slice(0, 7) + '••••••••••••••••' : '';

  return (
    <div className="animate-fade-in max-w-2xl">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Settings</h1>
        <p className="text-sm text-gray-500 mt-1">Manage your account and API configuration</p>
      </div>

      {/* Company Info */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 mb-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-5">Account Information</h2>
        <div className="space-y-5">
          <div>
            <label htmlFor="company-name" className="block text-sm font-medium text-gray-700 mb-1.5">Company Name</label>
            <div className="flex gap-3">
              <input id="company-name" type="text" value={company} onChange={e => setCompany(e.target.value)}
                className="flex-1 px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-400 transition-all"/>
              <button onClick={handleSave}
                className={`px-5 py-3 text-sm font-semibold rounded-xl transition-all duration-200 ${saved ? 'bg-emerald-500 text-white' : 'bg-brand-500 text-white hover:bg-brand-600 shadow-lg shadow-brand-500/25'}`}>
                {saved ? '✓ Saved' : 'Save'}
              </button>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
            <p className="px-4 py-3 bg-gray-50 rounded-xl text-sm text-gray-600 border border-gray-100">rahul@cyclecorp.in</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Plan</label>
            <div className="flex items-center gap-3">
              <span className="px-3 py-1.5 bg-brand-50 text-brand-600 text-sm font-semibold rounded-lg border border-brand-100">Growth</span>
              <button className="text-sm text-brand-500 hover:text-brand-600 font-medium flex items-center gap-1 transition-colors">
                Upgrade →
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* API Token */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 mb-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-5">API Token</h2>
        <div className="flex items-center gap-3">
          <div className="flex-1 px-4 py-3 bg-gray-50 rounded-xl text-sm font-mono text-gray-600 border border-gray-100 truncate">
            {showToken ? token : maskedToken}
          </div>
          <button onClick={() => setShowToken(!showToken)}
            className="px-4 py-3 text-sm font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors">
            {showToken ? 'Hide' : 'Show'}
          </button>
          <button className="px-4 py-3 text-sm font-medium text-brand-600 bg-brand-50 hover:bg-brand-100 rounded-xl transition-colors">
            Regenerate
          </button>
        </div>
      </div>

      {/* Danger Zone */}
      <div className="bg-white rounded-xl border border-red-100 shadow-sm p-6">
        <h2 className="text-lg font-semibold text-red-600 mb-2">Danger Zone</h2>
        <p className="text-sm text-gray-500 mb-5">Permanently delete your account and all associated data.</p>
        {showDeleteConfirm ? (
          <div className="flex items-center gap-3">
            <p className="text-sm text-red-600 font-medium">Are you sure? This cannot be undone.</p>
            <button onClick={() => setShowDeleteConfirm(false)}
              className="px-4 py-2.5 text-sm font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl transition-colors">Cancel</button>
            <button className="px-4 py-2.5 text-sm font-semibold text-white bg-red-500 hover:bg-red-600 rounded-xl shadow-lg shadow-red-500/25 transition-all">
              Confirm Delete
            </button>
          </div>
        ) : (
          <button onClick={() => setShowDeleteConfirm(true)}
            className="px-5 py-2.5 text-sm font-semibold text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 rounded-xl transition-all duration-200">
            Delete Account
          </button>
        )}
      </div>
    </div>
  );
}
