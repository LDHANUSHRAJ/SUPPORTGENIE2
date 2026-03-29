import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const generateMockData = () => {
  const data = [];
  const now = new Date(2026, 2, 27);
  for (let i = 29; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    const day = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const isWeekend = date.getDay() === 0 || date.getDay() === 6;
    data.push({
      date: day,
      queries: Math.floor(Math.random() * (isWeekend ? 120 : 200)) + (isWeekend ? 40 : 80),
      resolved: Math.floor(Math.random() * (isWeekend ? 100 : 170)) + (isWeekend ? 30 : 65),
    });
  }
  return data;
};

const mockData = generateMockData();
const topQueries = [
  { query: 'How do I reset my password?', count: 89, trend: '+12%' },
  { query: 'What are your pricing plans?', count: 76, trend: '+5%' },
  { query: 'How to cancel subscription?', count: 54, trend: '-3%' },
  { query: 'API rate limits', count: 48, trend: '+18%' },
  { query: 'Integration with Slack', count: 41, trend: '+8%' },
];
const languageStats = [
  { language: 'English', percentage: 62, color: '#6366f1' },
  { language: 'Hindi', percentage: 18, color: '#8b5cf6' },
  { language: 'Tamil', percentage: 8, color: '#a78bfa' },
  { language: 'Bengali', percentage: 7, color: '#c4b5fd' },
  { language: 'Other', percentage: 5, color: '#e0e7ff' },
];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-gray-900 text-white px-4 py-3 rounded-xl shadow-xl text-sm">
        <p className="font-semibold mb-1">{label}</p>
        {payload.map((e, i) => (
          <p key={i} style={{ color: e.color }}>{e.name}: {e.value}</p>
        ))}
      </div>
    );
  }
  return null;
};

export default function Analytics() {
  const totalQ = mockData.reduce((s, d) => s + d.queries, 0);
  const totalR = mockData.reduce((s, d) => s + d.resolved, 0);
  const rate = Math.round((totalR / totalQ) * 100);

  return (
    <div className="animate-fade-in">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">Analytics</h1>
        <p className="text-sm text-gray-500 mt-1">Query analytics for the last 30 days</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <p className="text-sm text-gray-500 font-medium">Total Queries (30d)</p>
          <p className="text-3xl font-bold text-gray-900 mt-1">{totalQ.toLocaleString()}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <p className="text-sm text-gray-500 font-medium">AI Resolved</p>
          <p className="text-3xl font-bold text-emerald-600 mt-1">{totalR.toLocaleString()}</p>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-5">
          <p className="text-sm text-gray-500 font-medium">Resolution Rate</p>
          <p className="text-3xl font-bold text-brand-600 mt-1">{rate}%</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 mb-8">
        <h2 className="text-lg font-semibold text-gray-900 mb-1">Query Volume</h2>
        <p className="text-sm text-gray-500 mb-6">Daily breakdown of queries and resolutions</p>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={mockData} margin={{ top: 5, right: 5, bottom: 5, left: 0 }}>
              <defs>
                <linearGradient id="cQ" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.15}/>
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="cR" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.15}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false}/>
              <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#9ca3af' }} dy={8} interval={4}/>
              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#9ca3af' }} dx={-8}/>
              <Tooltip content={<CustomTooltip/>}/>
              <Area type="monotone" dataKey="queries" name="Queries" stroke="#6366f1" strokeWidth={2} fill="url(#cQ)"/>
              <Area type="monotone" dataKey="resolved" name="Resolved" stroke="#10b981" strokeWidth={2} fill="url(#cR)"/>
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="flex items-center gap-6 mt-4 justify-center">
          <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-brand-500"></span><span className="text-xs text-gray-500 font-medium">Queries</span></div>
          <div className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-emerald-500"></span><span className="text-xs text-gray-500 font-medium">Resolved</span></div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-5">Top Queries</h2>
          <div className="space-y-4">
            {topQueries.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full bg-gray-100 text-gray-500 flex items-center justify-center text-xs font-semibold">{idx + 1}</span>
                  <span className="text-sm text-gray-700">{item.query}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-gray-900">{item.count}</span>
                  <span className={`text-xs font-medium ${item.trend.startsWith('+') ? 'text-emerald-600' : 'text-red-500'}`}>{item.trend}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-5">Language Distribution</h2>
          <div className="space-y-4">
            {languageStats.map((lang, idx) => (
              <div key={idx}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm font-medium text-gray-700">{lang.language}</span>
                  <span className="text-sm font-semibold text-gray-900">{lang.percentage}%</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2.5 overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-700" style={{ width: `${lang.percentage}%`, backgroundColor: lang.color }}></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
