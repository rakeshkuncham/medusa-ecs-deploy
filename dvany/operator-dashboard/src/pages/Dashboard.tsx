import { useState, useEffect } from 'react';
import { HiSpeakerWave, HiMusicalNote, HiUsers, HiClock } from 'react-icons/hi2';
import StatCard from '../components/StatCard';
import { analyticsAPI } from '../api/client';

export default function Dashboard() {
  const [metrics, setMetrics] = useState<any>(null);

  useEffect(() => {
    analyticsAPI.dashboard().then(({ data }) => setMetrics(data)).catch(() => {});
  }, []);

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-gray-400 mt-1">Overview of your radio network</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard icon={HiSpeakerWave} label="Active Channels" value={metrics?.active_channels || 0} color="indigo" />
        <StatCard icon={HiUsers} label="Online Listeners" value={metrics?.total_online_listeners || 0} color="green" />
        <StatCard icon={HiMusicalNote} label="Total Songs" value="0" color="blue" />
        <StatCard icon={HiClock} label="Uptime" value="99.9%" color="yellow" trend="Last 30 days" trendUp />
      </div>

      <div className="card">
        <h2 className="text-lg font-semibold mb-4">Quick Start Guide</h2>
        <div className="space-y-4 text-gray-400">
          <div className="flex gap-4">
            <span className="text-indigo-400 font-bold">1.</span>
            <span>Create a <strong className="text-gray-200">Channel</strong> — this is your radio station</span>
          </div>
          <div className="flex gap-4">
            <span className="text-indigo-400 font-bold">2.</span>
            <span>Upload <strong className="text-gray-200">Songs</strong> to your channel</span>
          </div>
          <div className="flex gap-4">
            <span className="text-indigo-400 font-bold">3.</span>
            <span>Build a <strong className="text-gray-200">Timeline</strong> to schedule playback</span>
          </div>
          <div className="flex gap-4">
            <span className="text-indigo-400 font-bold">4.</span>
            <span>Press <strong className="text-gray-200">Start</strong> — your listeners can now tune in</span>
          </div>
        </div>
      </div>
    </div>
  );
}