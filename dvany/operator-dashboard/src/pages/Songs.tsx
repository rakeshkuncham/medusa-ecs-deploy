import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { HiTrash, HiMusicalNote, HiClock } from 'react-icons/hi2';
import { songsAPI, channelsAPI } from '../api/client';
import AudioUploader from '../components/AudioUploader';
import toast from 'react-hot-toast';

interface Song {
  id: string;
  title: string;
  artist?: string;
  album?: string;
  duration_seconds: number;
  file_size_bytes?: number;
  status: string;
  created_at: string;
}

export default function Songs() {
  const [searchParams] = useSearchParams();
  const channelId = searchParams.get('channel') || '';
  const [songs, setSongs] = useState<Song[]>([]);
  const [channels, setChannels] = useState<any[]>([]);
  const [selectedChannel, setSelectedChannel] = useState(channelId);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    channelsAPI.list().then(({ data }) => setChannels(Array.isArray(data) ? data : [])).catch(() => {});
  }, []);

  useEffect(() => {
    if (selectedChannel) fetchSongs();
  }, [selectedChannel]);

  const fetchSongs = async () => {
    try {
      const { data } = await songsAPI.list(selectedChannel);
      setSongs(data?.songs || (Array.isArray(data) ? data : []));
    } catch {
      setSongs([]);
    }
  };

  const handleUpload = async (file: File) => {
    if (!selectedChannel) {
      toast.error('Select a channel first');
      return;
    }
    setLoading(true);
    try {
      await songsAPI.upload(selectedChannel, file);
      toast.success(`Uploaded: ${file.name}`);
      fetchSongs();
    } catch (err: any) {
      toast.error(err.response?.data?.detail || 'Upload failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this song?')) return;
    try {
      await songsAPI.delete(id);
      toast.success('Song deleted');
      fetchSongs();
    } catch (err: any) {
      toast.error('Delete failed');
    }
  };

  const formatDuration = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const formatSize = (bytes?: number) => {
    if (!bytes) return '—';
    return bytes > 1048576 ? `${(bytes / 1048576).toFixed(1)} MB` : `${(bytes / 1024).toFixed(0)} KB`;
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold">Songs</h1>
          <p className="text-gray-400 mt-1">Upload and manage your audio library</p>
        </div>
        <select
          value={selectedChannel}
          onChange={(e) => setSelectedChannel(e.target.value)}
          className="input-field w-auto"
        >
          <option value="">All Channels</option>
          {channels.map((ch) => (
            <option key={ch.id} value={ch.id}>{ch.name}</option>
          ))}
        </select>
      </div>

      {selectedChannel && (
        <div className="mb-8">
          <AudioUploader onUpload={handleUpload} />
        </div>
      )}

      {!selectedChannel && (
        <div className="card text-center py-16 mb-8">
          <HiMusicalNote className="w-16 h-16 text-gray-600 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-300 mb-2">Select a channel</h3>
          <p className="text-gray-500">Choose a channel above to upload songs</p>
        </div>
      )}

      <div className="card">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="text-left text-sm text-gray-400 border-b border-gray-800">
                <th className="pb-3 font-medium">Title</th>
                <th className="pb-3 font-medium">Artist</th>
                <th className="pb-3 font-medium">Duration</th>
                <th className="pb-3 font-medium">Size</th>
                <th className="pb-3 font-medium">Status</th>
                <th className="pb-3 font-medium w-20"></th>
              </tr>
            </thead>
            <tbody>
              {songs.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-gray-500">
                    No songs uploaded yet
                  </td>
                </tr>
              )}
              {songs.map((song) => (
                <tr key={song.id} className="border-b border-gray-800/50 hover:bg-gray-800/30 transition-colors">
                  <td className="py-3 pr-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded bg-indigo-600/20 flex items-center justify-center flex-shrink-0">
                        <HiMusicalNote className="w-4 h-4 text-indigo-400" />
                      </div>
                      <span className="font-medium">{song.title}</span>
                    </div>
                  </td>
                  <td className="py-3 text-gray-400">{song.artist || '—'}</td>
                  <td className="py-3 text-gray-400">
                    <span className="flex items-center gap-1">
                      <HiClock className="w-3 h-3" />
                      {formatDuration(song.duration_seconds)}
                    </span>
                  </td>
                  <td className="py-3 text-gray-400">{formatSize(song.file_size_bytes)}</td>
                  <td className="py-3">
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      song.status === 'ready' ? 'text-green-400 bg-green-600/20' :
                      song.status === 'processing' ? 'text-yellow-400 bg-yellow-600/20' :
                      'text-gray-400 bg-gray-600/20'
                    }`}>
                      {song.status}
                    </span>
                  </td>
                  <td className="py-3">
                    <button onClick={() => handleDelete(song.id)} className="p-2 text-gray-500 hover:text-red-400 rounded-lg hover:bg-red-600/10 transition-all">
                      <HiTrash className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
