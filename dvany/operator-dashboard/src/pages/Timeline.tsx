import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { HiPlay, HiClock, HiCalendarDays, HiExclamationTriangle } from 'react-icons/hi2';
import { timelineAPI, channelsAPI } from '../api/client';
import toast from 'react-hot-toast';

export default function Timeline() {
  const [searchParams] = useSearchParams();
  const channelId = searchParams.get('channel') || '';
  const [channels, setChannels] = useState<any[]>([]);
  const [selectedChannel, setSelectedChannel] = useState(channelId);
  const [timeline, setTimeline] = useState<any>(null);
  const [currentSong, setCurrentSong] = useState<any>(null);
  const [health, setHealth] = useState<any>(null);
  const [building, setBuilding] = useState(false);
  const [durationHours, setDurationHours] = useState(72);

  useEffect(() => {
    channelsAPI.list().then(({ data }) => setChannels(Array.isArray(data) ? data : [])).catch(() => {});
  }, []);

  useEffect(() => {
    if (selectedChannel) {
      fetchTimeline();
      fetchCurrent();
      fetchHealth();
    }
    const interval = setInterval(() => {
      if (selectedChannel) {
        fetchCurrent();
        fetchHealth();
      }
    }, 10000);
    return () => clearInterval(interval);
  }, [selectedChannel]);

  const fetchTimeline = async () => {
    try {
      const { data } = await timelineAPI.get(selectedChannel);
      setTimeline(data);
    } catch { setTimeline(null); }
  };

  const fetchCurrent = async () => {
    try {
      const { data } = await timelineAPI.current(selectedChannel);
      setCurrentSong(data);
    } catch { setCurrentSong(null); }
  };

  const fetchHealth = async () => {
    try {
      const { data } = await timelineAPI.health(selectedChannel);
      setHealth(data);
    } catch { setHealth(null); }
  };

  const handleBuild = async () => {
    setBuilding(true);
    try {
      await timelineAPI.build(selectedChannel);
      toast.success('Timeline built successfully!');
      fetchTimeline();
      fetchHealth();
    } catch (err: any) {
      toast.error(err.response?.data?.detail || 'Build failed');
    } finally {
      setBuilding(false);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold">Timeline</h1>
          <p className="text-gray-400 mt-1">Schedule your channel's playback</p>
        </div>
        <select value={selectedChannel} onChange={(e) => setSelectedChannel(e.target.value)} className="input-field w-auto">
          <option value="">Select Channel</option>
          {channels.map((ch) => (<option key={ch.id} value={ch.id}>{ch.name}</option>))}
        </select>
      </div>

      {!selectedChannel && (
        <div className="card text-center py-16">
          <HiCalendarDays className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-300 mb-2">Select a channel</h3>
          <p className="text-gray-500">Choose a channel to manage its timeline</p>
        </div>
      )}

      {selectedChannel && (
        <>
          {/* Health Alert */}
          {health?.alert && (
            <div className="card border-red-600/30 bg-red-600/5 mb-6 flex items-center gap-3">
              <HiExclamationTriangle className="w-6 h-6 text-red-400 flex-shrink-0" />
              <div>
                <p className="font-medium text-red-400">Low Buffer Warning</p>
                <p className="text-sm text-red-400/70">Only {health.remaining_hours?.toFixed(1)} hours of content remaining</p>
              </div>
            </div>
          )}

          {/* Current Song */}
          {currentSong && (
            <div className="card mb-6 bg-indigo-600/5 border-indigo-600/20">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-indigo-600/30 flex items-center justify-center animate-pulse">
                  <HiPlay className="w-6 h-6 text-indigo-400" />
                </div>
                <div>
                  <p className="text-xs text-indigo-400 font-medium uppercase tracking-wide">Now Playing</p>
                  <p className="font-semibold text-lg">{currentSong.song_id || currentSong.entry_type || 'Live'}</p>
                  {currentSong.position_seconds !== undefined && (
                    <p className="text-sm text-gray-400">
                      Position: {Math.floor(currentSong.position_seconds / 60)}:{String(currentSong.position_seconds % 60).padStart(2, '0')}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Stats */}
          {health && (
            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="card text-center">
                <p className="text-2xl font-bold text-indigo-400">{health.remaining_hours?.toFixed(1)}h</p>
                <p className="text-sm text-gray-400">Remaining</p>
              </div>
              <div className="card text-center">
                <p className="text-2xl font-bold text-green-400">{health.timeline_entries || 0}</p>
                <p className="text-sm text-gray-400">Entries</p>
              </div>
              <div className="card text-center">
                <p className={`text-2xl font-bold ${health.alert ? 'text-red-400' : 'text-green-400'}`}>
                  {health.status || 'unknown'}
                </p>
                <p className="text-sm text-gray-400">Status</p>
              </div>
            </div>
          )}

          {/* Build Button */}
          <div className="card flex items-center justify-between">
            <div>
              <h3 className="font-semibold">Timeline Builder</h3>
              <p className="text-sm text-gray-400 mt-1">Generate a 72-hour playback schedule</p>
            </div>
            <div className="flex items-center gap-2 mr-3"><label className="text-sm text-gray-400">Hours:</label><input type="number" value={durationHours} onChange={(e) => setDurationHours(Number(e.target.value))} min={1} max={168} className="input-field w-20 text-center" /></div><button onClick={handleBuild} disabled={building} className="btn-primary flex items-center gap-2">
              <HiClock className="w-5 h-5" />
              {building ? 'Building...' : 'Build Timeline'}
            </button>
          </div>

          {/* Timeline Entries */}
          {timeline?.entries && timeline.entries.length > 0 && (
            <div className="card mt-6">
              <h3 className="font-semibold mb-4">Schedule Preview</h3>
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {timeline.entries.slice(0, 20).map((entry: any, i: number) => (
                  <div key={i} className="flex items-center gap-3 py-2 px-3 rounded-lg bg-gray-800/50 text-sm">
                    <span className="text-gray-500 w-8">{entry.position}</span>
                    <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                      entry.type === 'song' ? 'bg-indigo-600/20 text-indigo-400' :
                      entry.type === 'ad' ? 'bg-yellow-600/20 text-yellow-400' :
                      'bg-gray-600/20 text-gray-400'
                    }`}>
                      {entry.type}
                    </span>
                    <span className="text-gray-300 truncate flex-1">{entry.song_id || '—'}</span>
                    <span className="text-gray-500">{entry.duration}s</span>
                  </div>
                ))}
                {timeline.entries.length > 20 && (
                  <p className="text-center text-gray-500 text-sm py-2">
                    + {timeline.entries.length - 20} more entries
                  </p>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}