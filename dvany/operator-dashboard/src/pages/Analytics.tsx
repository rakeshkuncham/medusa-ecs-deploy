import { useState, useEffect } from 'react';
import { HiUsers, HiEye, HiChartBar, HiSpeakerWave } from 'react-icons/hi2';
import { analyticsAPI, channelsAPI } from '../api/client';
import StatCard from '../components/StatCard';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';

export default function Analytics() {
  const [channels, setChannels] = useState<any[]>([]);
  const [selectedChannel, setSelectedChannel] = useState('');
  const [metrics, setMetrics] = useState<any>(null);
  const [channelStats, setChannelStats] = useState<any>(null);
  const [listeners, setListeners] = useState(0);

  useEffect(() => {
    channelsAPI.list().then(({ data }) => setChannels(Array.isArray(data) ? data : [])).catch(() => {});
    fetchDashboard();
  }, []);

  useEffect(() => {
    if (selectedChannel) {
      fetchChannelStats();
      fetchListeners();
      const interval = setInterval(fetchListeners, 15000);
      return () => clearInterval(interval);
    }
  }, [selectedChannel]);

  const fetchDashboard = async () => {
    try { const { data } = await analyticsAPI.dashboard(); setMetrics(data); } catch {}
  };

  const fetchChannelStats = async () => {
    try { const { data } = await analyticsAPI.channel(selectedChannel); setChannelStats(data); } catch {}
  };

  const fetchListeners = async () => {
    try { const { data } = await analyticsAPI.listeners(selectedChannel); setListeners(data?.count || data || 0); } catch {}
  };

  const demoData = [
    { hour: '00:00', listeners: 12 }, { hour: '04:00', listeners: 5 }, { hour: '08:00', listeners: 45 },
    { hour: '12:00', listeners: 78 }, { hour: '16:00', listeners: 92 }, { hour: '20:00', listeners: 55 },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold">Analytics</h1>
          <p className="text-gray-400 mt-1">Track your radio performance</p>
        </div>
        <select value={selectedChannel} onChange={(e) => setSelectedChannel(e.target.value)} className="input-field w-auto">
          <option value="">All Channels</option>
          {channels.map((ch) => (<option key={ch.id} value={ch.id}>{ch.name}</option>))}
        </select>
      </div>

      {/* Global Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard icon={HiSpeakerWave} label="Active Channels" value={metrics?.active_channels || 0} color="indigo" />
        <StatCard icon={HiUsers} label="Total Listeners" value={metrics?.total_online_listeners || 0} color="green" />
        <StatCard icon={HiEye} label="Total Plays" value={channelStats?.total_plays || 0} color="blue" />
        <StatCard icon={HiChartBar} label="Ad Impressions" value={channelStats?.total_ad_impressions || 0} color="yellow" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h3 className="font-semibold mb-4">Listeners Over Time</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={demoData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="hour" stroke="#6b7280" fontSize={12} />
              <YAxis stroke="#6b7280" fontSize={12} />
              <Tooltip contentStyle={{ background: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }} />
              <Line type="monotone" dataKey="listeners" stroke="#6366f1" strokeWidth={2} dot={{ fill: '#6366f1' }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3 className="font-semibold mb-4">Plays by Hour</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={demoData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="hour" stroke="#6b7280" fontSize={12} />
              <YAxis stroke="#6b7280" fontSize={12} />
              <Tooltip contentStyle={{ background: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }} />
              <Bar dataKey="listeners" fill="#6366f1" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {selectedChannel && channelStats && (
        <div className="card mt-6">
          <h3 className="font-semibold mb-4">Channel Details: {channelStats.channel_id}</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div><p className="text-2xl font-bold text-indigo-400">{channelStats.total_plays || 0}</p><p className="text-sm text-gray-400">Total Plays</p></div>
            <div><p className="text-2xl font-bold text-green-400">{channelStats.current_listeners || listeners}</p><p className="text-sm text-gray-400">Live Listeners</p></div>
            <div><p className="text-2xl font-bold text-yellow-400">{channelStats.total_ad_impressions || 0}</p><p className="text-sm text-gray-400">Ad Impressions</p></div>
            <div><p className="text-2xl font-bold text-gray-400">{new Date(channelStats.timestamp).toLocaleTimeString()}</p><p className="text-sm text-gray-400">Last Updated</p></div>
          </div>
        </div>
      )}
    </div>
  );
}