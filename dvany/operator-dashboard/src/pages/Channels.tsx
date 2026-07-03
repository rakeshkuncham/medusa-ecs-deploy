import { useState, useEffect } from 'react';
import { HiPlus, HiPlay, HiStop, HiPause, HiMusicalNote, HiCalendarDays, HiTrash } from 'react-icons/hi2';
import { channelsAPI } from '../api/client';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

interface Channel {
  id: string;
  name: string;
  description?: string;
  genre?: string;
  status: string;
  is_public: boolean;
  created_at: string;
}

export default function Channels() {
  const [channels, setChannels] = useState<Channel[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [genre, setGenre] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchChannels = async () => {
    try {
      const { data } = await channelsAPI.list();
      setChannels(Array.isArray(data) ? data : []);
    } catch {
      setChannels([]);
    }
  };

  useEffect(() => { fetchChannels(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await channelsAPI.create({ name, description, genre });
      toast.success('Channel created!');
      setShowCreate(false);
      setName('');
      setDescription('');
      setGenre('');
      fetchChannels();
    } catch (err: any) {
      toast.error(err.response?.data?.detail || 'Failed to create channel');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this channel and all its songs?')) return;
    try {
      await channelsAPI.delete(id);
      toast.success('Channel deleted');
      fetchChannels();
    } catch (err: any) {
      toast.error('Delete failed');
    }
  };

  const handleControl = async (id: string, action: 'start' | 'stop' | 'pause') => {
    try {
      await channelsAPI.control(id, action);
      toast.success(`Channel ${action}ed`);
      fetchChannels();
    } catch (err: any) {
      toast.error(err.response?.data?.detail || 'Action failed');
    }
  };

  const statusColor = (status: string) => {
    const map: Record<string, string> = {
      active: 'text-green-400 bg-green-600/20',
      paused: 'text-yellow-400 bg-yellow-600/20',
      stopped: 'text-red-400 bg-red-600/20',
      draft: 'text-gray-400 bg-gray-600/20',
    };
    return map[status] || map.draft;
  };

  const statusIcon = (status: string) => {
    if (status === 'active') return <span className="relative flex h-2 w-2"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" /><span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" /></span>;
    return null;
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold">Channels</h1>
          <p className="text-gray-400 mt-1">Manage your radio stations</p>
        </div>
        <button onClick={() => setShowCreate(true)} className="btn-primary flex items-center gap-2">
          <HiPlus className="w-5 h-5" />
          New Channel
        </button>
      </div>

      {/* Create Modal */}
      {showCreate && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50" onClick={() => setShowCreate(false)}>
          <div className="card w-full max-w-lg mx-4" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-xl font-semibold mb-6">Create Channel</h2>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Channel Name *</label>
                <input value={name} onChange={(e) => setName(e.target.value)} className="input-field" placeholder="My Radio Station" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Genre</label>
                <input value={genre} onChange={(e) => setGenre(e.target.value)} className="input-field" placeholder="Pop, Rock, Jazz..." />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Description</label>
                <textarea value={description} onChange={(e) => setDescription(e.target.value)} className="input-field" rows={3} placeholder="What's this channel about?" />
              </div>
              <div className="flex gap-3 justify-end pt-2">
                <button type="button" onClick={() => setShowCreate(false)} className="btn-secondary">Cancel</button>
                <button type="submit" disabled={loading} className="btn-primary">
                  {loading ? 'Creating...' : 'Create Channel'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Channel List */}
      <div className="grid gap-4">
        {channels.length === 0 && (
          <div className="card text-center py-16">
            <HiMusicalNote className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-300 mb-2">No channels yet</h3>
            <p className="text-gray-500 mb-6">Create your first radio station to get started</p>
            <button onClick={() => setShowCreate(true)} className="btn-primary inline-flex items-center gap-2">
              <HiPlus className="w-5 h-5" />
              Create Your First Channel
            </button>
          </div>
        )}

        {channels.map((ch) => (
          <div key={ch.id} className="card hover:border-gray-700 transition-all duration-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-indigo-600/20 flex items-center justify-center">
                  <HiMusicalNote className="w-6 h-6 text-indigo-400" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-lg">{ch.name}</h3>
                    {statusIcon(ch.status)}
                  </div>
                  <div className="flex items-center gap-3 mt-1">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColor(ch.status)}`}>
                      {ch.status}
                    </span>
                    {ch.genre && <span className="text-xs text-gray-500">{ch.genre}</span>}
                  </div>
                  {ch.description && (
                    <p className="text-sm text-gray-500 mt-2 line-clamp-1">{ch.description}</p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Link
                  to={`/songs?channel=${ch.id}`}
                  className="btn-secondary text-sm py-2 px-3 flex items-center gap-1.5"
                >
                  <HiMusicalNote className="w-4 h-4" />
                  Songs
                </Link>
                <Link
                  to={`/timeline?channel=${ch.id}`}
                  className="btn-secondary text-sm py-2 px-3 flex items-center gap-1.5"
                >
                  <HiCalendarDays className="w-4 h-4" />
                  Timeline
                </Link>

                {ch.status === 'active' ? (
                  <button
                    onClick={() => handleControl(ch.id, 'pause')}
                    className="btn-secondary text-sm py-2 px-3 flex items-center gap-1.5 text-yellow-400"
                  >
                    <HiPause className="w-4 h-4" />
                    Pause
                  </button>
                ) : (
                  <button
                    onClick={() => handleControl(ch.id, 'start')}
                    className="btn-primary text-sm py-2 px-3 flex items-center gap-1.5 bg-green-600 hover:bg-green-500"
                  >
                    <HiPlay className="w-4 h-4" />
                    Start
                  </button>
                )}

                <button onClick={() => handleControl(ch.id, 'stop')} className="btn-danger text-sm py-2 px-3 flex items-center gap-1.5"><HiStop className="w-4 h-4"/></button>
                <button onClick={() => handleDelete(ch.id)} className="btn-danger text-sm py-2 px-3 flex items-center gap-1.5 bg-red-800"><HiTrash className="w-4 h-4"/><span className="hidden md:inline">Delete</span></button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}