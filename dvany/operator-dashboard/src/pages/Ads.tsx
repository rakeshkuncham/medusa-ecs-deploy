import { useState, useEffect } from 'react';
import { HiPlus, HiTrash, HiMegaphone } from 'react-icons/hi2';
import { adsAPI, channelsAPI } from '../api/client';
import AudioUploader from '../components/AudioUploader';
import toast from 'react-hot-toast';

interface Ad {
  id: string;
  channel_id: string;
  title: string;
  advertiser?: string;
  duration_seconds: number;
  status: string;
  impressions_count: number;
}

export default function Ads() {
  const [ads, setAds] = useState<Ad[]>([]);
  const [channels, setChannels] = useState<any[]>([]);
  const [selectedChannel, setSelectedChannel] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState('');
  const [advertiser, setAdvertiser] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    channelsAPI.list().then(({ data }) => setChannels(Array.isArray(data) ? data : [])).catch(() => {});
  }, []);

  useEffect(() => {
    if (selectedChannel) fetchAds();
  }, [selectedChannel]);

  const fetchAds = async () => {
    try {
      const { data } = await adsAPI.list(selectedChannel);
      setAds(Array.isArray(data) ? data : []);
    } catch { setAds([]); }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedChannel) { toast.error('Select a channel'); return; }
    setLoading(true);
    try {
      await adsAPI.create({ channel_id: selectedChannel, title, advertiser });
      toast.success('Ad created!');
      setShowCreate(false);
      setTitle('');
      setAdvertiser('');
      fetchAds();
    } catch (err: any) {
      toast.error(err.response?.data?.detail || 'Failed');
    } finally { setLoading(false); }
  };

  const handleUpload = async (file: File) => {
    if (!selectedChannel) { toast.error('Select a channel'); return; }
    if (!title) { toast.error('Enter ad title first'); return; }
    try {
      await adsAPI.upload(selectedChannel, title, file);
      toast.success('Ad uploaded!');
      fetchAds();
    } catch (err: any) {
      toast.error('Upload failed');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this ad?')) return;
    try {
      await adsAPI.delete(id);
      toast.success('Ad deleted');
      fetchAds();
    } catch { toast.error('Delete failed'); }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold">Ads</h1>
          <p className="text-gray-400 mt-1">Manage advertisements</p>
        </div>
        <div className="flex gap-3">
          <select value={selectedChannel} onChange={(e) => setSelectedChannel(e.target.value)} className="input-field w-auto">
            <option value="">Select Channel</option>
            {channels.map((ch) => (<option key={ch.id} value={ch.id}>{ch.name}</option>))}
          </select>
          <button onClick={() => setShowCreate(true)} className="btn-primary flex items-center gap-2">
            <HiPlus className="w-5 h-5" /> New Ad
          </button>
        </div>
      </div>

      {showCreate && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50" onClick={() => setShowCreate(false)}>
          <div className="card w-full max-w-lg mx-4" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-xl font-semibold mb-6">Create Ad</h2>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Ad Title *</label>
                <input value={title} onChange={(e) => setTitle(e.target.value)} className="input-field" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-1.5">Advertiser</label>
                <input value={advertiser} onChange={(e) => setAdvertiser(e.target.value)} className="input-field" />
              </div>
              <div className="flex gap-3 justify-end pt-2">
                <button type="button" onClick={() => setShowCreate(false)} className="btn-secondary">Cancel</button>
                <button type="submit" disabled={loading} className="btn-primary">
                  {loading ? 'Creating...' : 'Create Ad'}
                </button>
              </div>
            </form>
            {selectedChannel && (
              <div className="mt-6 pt-6 border-t border-gray-800">
                <p className="text-sm text-gray-400 mb-3">Or upload audio directly:</p>
                <AudioUploader onUpload={handleUpload} />
              </div>
            )}
          </div>
        </div>
      )}

      {!selectedChannel && (
        <div className="card text-center py-16">
          <HiMegaphone className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-300 mb-2">Select a channel</h3>
          <p className="text-gray-500">Choose a channel to manage its ads</p>
        </div>
      )}

      {selectedChannel && (
        <div className="grid gap-4">
          {ads.length === 0 && (
            <div className="card text-center py-12">
              <p className="text-gray-400">No ads yet</p>
            </div>
          )}
          {ads.map((ad) => (
            <div key={ad.id} className="card flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-lg bg-yellow-600/20 flex items-center justify-center">
                  <HiMegaphone className="w-5 h-5 text-yellow-400" />
                </div>
                <div>
                  <h3 className="font-semibold">{ad.title}</h3>
                  <p className="text-sm text-gray-400">{ad.advertiser || 'No advertiser'} • {ad.duration_seconds}s</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-sm text-gray-400">{ad.impressions_count} impressions</span>
                <span className={`text-xs px-2 py-0.5 rounded-full ${
                  ad.status === 'active' ? 'text-green-400 bg-green-600/20' : 'text-gray-400 bg-gray-600/20'
                }`}>{ad.status}</span>
                <button onClick={() => handleDelete(ad.id)} className="p-2 text-gray-500 hover:text-red-400 rounded-lg hover:bg-red-600/10">
                  <HiTrash className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}