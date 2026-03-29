import { useState } from 'react';
import EmbedCodeBlock from '../components/EmbedCodeBlock';

export default function WidgetSetup() {
  const [config, setConfig] = useState({
    name: 'Zara',
    color: '#6366f1',
    welcome: 'Hi! How can I help you today?',
  });

  const apiToken = import.meta.env.VITE_API_TOKEN;

  const embedCode = `<script
  src="https://app.supportgenie.in/widget.js"
  data-token="${apiToken}"
  data-color="${config.color}"
  data-name="${config.name}"
  data-welcome="${config.welcome}"
></script>`;

  const handleChange = (field, value) => {
    setConfig(prev => ({ ...prev, [field]: value }));
    localStorage.setItem('sg_widget_config', JSON.stringify({ ...config, [field]: value }));
  };

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Widget Setup</h1>
        <p className="text-sm text-gray-500 mt-1">Customise your chat widget and get the embed code</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Configuration Form */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">Configuration</h2>
          <div className="space-y-5">
            <div>
              <label htmlFor="agent-name" className="block text-sm font-medium text-gray-700 mb-1.5">Agent Name</label>
              <input
                id="agent-name"
                type="text"
                value={config.name}
                onChange={(e) => handleChange('name', e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-400 transition-all duration-200"
              />
            </div>
            <div>
              <label htmlFor="primary-color" className="block text-sm font-medium text-gray-700 mb-1.5">Primary Color</label>
              <div className="flex items-center gap-3">
                <input
                  id="primary-color"
                  type="color"
                  value={config.color}
                  onChange={(e) => handleChange('color', e.target.value)}
                  className="w-12 h-12 rounded-xl border border-gray-200 cursor-pointer p-1"
                />
                <input
                  type="text"
                  value={config.color}
                  onChange={(e) => handleChange('color', e.target.value)}
                  className="flex-1 px-4 py-3 rounded-xl border border-gray-200 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-400 transition-all duration-200"
                />
              </div>
            </div>
            <div>
              <label htmlFor="welcome-msg" className="block text-sm font-medium text-gray-700 mb-1.5">Welcome Message</label>
              <textarea
                id="welcome-msg"
                value={config.welcome}
                onChange={(e) => handleChange('welcome', e.target.value)}
                rows={3}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-400 transition-all duration-200 resize-none"
              />
            </div>
          </div>
        </div>

        {/* Live Preview */}
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">Live Preview</h2>
          <div className="relative bg-gray-100 rounded-xl overflow-hidden border border-gray-200" style={{ minHeight: '400px' }}>
            {/* Fake browser chrome */}
            <div className="bg-white border-b border-gray-200 px-4 py-2.5 flex items-center gap-3">
              <div className="flex gap-1.5">
                <div className="w-3 h-3 rounded-full bg-red-400"></div>
                <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                <div className="w-3 h-3 rounded-full bg-green-400"></div>
              </div>
              <div className="flex-1 bg-gray-100 rounded-md px-3 py-1 text-xs text-gray-400 font-mono">
                https://yourcompany.com
              </div>
            </div>

            {/* Fake website content */}
            <div className="p-6">
              <div className="h-6 bg-gray-200 rounded-md w-3/4 mb-4"></div>
              <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
              <div className="h-4 bg-gray-200 rounded w-5/6 mb-2"></div>
              <div className="h-4 bg-gray-200 rounded w-2/3 mb-6"></div>
              <div className="grid grid-cols-3 gap-3">
                <div className="h-20 bg-gray-200 rounded-lg"></div>
                <div className="h-20 bg-gray-200 rounded-lg"></div>
                <div className="h-20 bg-gray-200 rounded-lg"></div>
              </div>
            </div>

            {/* Chat Widget Preview */}
            <div className="absolute bottom-4 right-4 flex flex-col items-end gap-3">
              {/* Chat popup */}
              <div className="bg-white rounded-2xl shadow-2xl w-72 overflow-hidden border border-gray-100 animate-slide-in">
                <div 
                  className="px-5 py-4 text-white flex items-center gap-3"
                  style={{ backgroundColor: config.color }}
                >
                  <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center text-sm font-bold">
                    {config.name.charAt(0)}
                  </div>
                  <div>
                    <p className="font-semibold text-sm">{config.name}</p>
                    <p className="text-xs opacity-80">Online now</p>
                  </div>
                </div>
                <div className="p-4">
                  <div 
                    className="text-sm px-4 py-2.5 rounded-2xl rounded-tl-sm max-w-[85%] text-white"
                    style={{ backgroundColor: config.color }}
                  >
                    {config.welcome}
                  </div>
                  <div className="mt-4 flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="Type a message..."
                      disabled
                      className="flex-1 px-3 py-2 bg-gray-50 rounded-xl text-xs text-gray-400 border border-gray-100"
                    />
                    <button 
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-white"
                      style={{ backgroundColor: config.color }}
                      disabled
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>

              {/* FAB */}
              <button
                className="w-14 h-14 rounded-full shadow-xl flex items-center justify-center text-white transition-transform duration-200 hover:scale-110"
                style={{ backgroundColor: config.color }}
              >
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 01-2.555-.337A5.972 5.972 0 015.41 20.97a5.969 5.969 0 01-.474-.065 4.48 4.48 0 00.978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25z" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Embed Code */}
      <div className="mt-8">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Embed Code</h2>
        <p className="text-sm text-gray-500 mb-4">Copy this code and paste it before the closing <code className="bg-gray-100 px-1.5 py-0.5 rounded text-xs font-mono text-brand-600">&lt;/body&gt;</code> tag on your website.</p>
        <EmbedCodeBlock code={embedCode} />
      </div>
    </div>
  );
}
