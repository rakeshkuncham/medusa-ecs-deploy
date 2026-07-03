import { useState, useEffect, useRef } from 'react';
import { HiPlay, HiPause, HiSpeakerWave, HiMusicalNote } from 'react-icons/hi2';

const CHANNEL_ID = '052edbba-7319-4c98-8791-ae84ca4a6dff';

export default function Player() {
  const [nowPlaying, setNowPlaying] = useState<any>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [seeked, setSeeked] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const tickRef = useRef<any>(null);
  const livePos = useRef(0);

  const fetchNow = async () => {
    try {
      const res = await fetch('/api/v1/playback/' + CHANNEL_ID + '/now');
      const data = await res.json();
      livePos.current = data.current_song?.position_seconds || 0;
      setNowPlaying(data);
      // Preload next song
      if (data?.next_song && nextAudioRef.current) {
        const ns = data.next_song;
        nextAudioRef.current.src = '/api/v1/stream/' + (ns.id || ns.song_id || '');
        nextAudioRef.current.load();
      }
      return data;
    } catch (e) { return null; }
  };

  const nextAudioRef = useRef<HTMLAudioElement | null>(null);
  const nextPosRef = useRef(0);

  useEffect(() => {
    const a = new Audio();
    a.preload = 'auto';
    nextAudioRef.current = new Audio();
    nextAudioRef.current.preload = 'auto';
    
    // KEY: seek to live position once metadata is loaded
    a.addEventListener('loadedmetadata', () => {
      if (livePos.current > 0 && !seeked) {
        a.currentTime = livePos.current;
        setSeeked(true);
      }
    });

    a.addEventListener('ended', () => {
      setSeeked(false);
      // Swap to preloaded next audio
      if (nextAudioRef.current && nextAudioRef.current.src) {
        const old = a;
        audioRef.current = nextAudioRef.current;
        nextAudioRef.current = old;
        old.src = '';
        audioRef.current.currentTime = nextPosRef.current;
        audioRef.current.play().catch(() => {});
        setElapsed(nextPosRef.current);
        setIsPlaying(true);
      }
      // Fetch fresh data and preload next
      fetchNow().then(data => {
        if (data?.next_song && nextAudioRef.current) {
          const ns = data.next_song;
          nextPosRef.current = 0;
          nextAudioRef.current.src = '/api/v1/stream/' + (ns.id || ns.song_id || '');
          nextAudioRef.current.load();
        }
      });
    });

    audioRef.current = a;
    fetchNow();
    return () => { a.pause(); a.src = ''; };
  }, []);

  useEffect(() => {
    if (!isPlaying) return;
    tickRef.current = setInterval(() => {
      if (audioRef.current && !audioRef.current.paused) {
        setElapsed(audioRef.current.currentTime);
      }
    }, 500);
    return () => clearInterval(tickRef.current);
  }, [isPlaying]);

  const play = async () => {
    const a = audioRef.current;
    if (!a) return;
    // Always fetch fresh live position
    const data = await fetchNow();
    if (!data?.current_song) return;
    const s = data.current_song;
    setSeeked(false);
    livePos.current = s.position_seconds || 0;
    a.src = '/api/v1/stream/' + (s.song_id || s.id);
    a.load();
    a.play().then(() => setIsPlaying(true)).catch(() => {});
  };

  const pause = () => { audioRef.current?.pause(); setIsPlaying(false); };

  const fmt = (s: number) => {
    s = Math.max(0, s);
    return Math.floor(s/60) + ':' + String(Math.floor(s%60)).padStart(2,'0');
  };

  const song = nowPlaying?.current_song;
  const dur = audioRef.current?.duration || song?.duration_seconds || 1;
  const progress = Math.min((elapsed / dur) * 100, 100);

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 to-gray-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md text-center">
        <div className="mb-8">
          <span className="inline-flex items-center gap-2 px-4 py-2 bg-red-600/20 rounded-full text-red-400 text-sm font-medium mb-4">
            <span className="relative flex h-2 w-2"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"/><span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"/></span>
            LIVE
          </span>
          <h1 className="text-3xl font-bold text-white">DVANY</h1>
          <p className="text-gray-400 mt-1">{nowPlaying?.listeners || 0} listeners</p>
        </div>
        <div className="bg-gray-800/60 border border-gray-700/50 rounded-2xl mb-6 py-10 px-6">
          <div className="w-32 h-32 mx-auto rounded-2xl bg-gradient-to-br from-red-600 to-purple-700 flex items-center justify-center mb-6 shadow-2xl">
            <HiMusicalNote className="w-16 h-16 text-white"/>
          </div>
          <h2 className="text-xl font-bold text-white truncate">{song?.title || 'Press Play'}</h2>
          <p className="text-gray-400 mt-1 text-sm">{song?.artist || 'Unknown Artist'}</p>
          <div className="mt-6">
            <div className="w-full h-1.5 bg-gray-700 rounded-full overflow-hidden">
              <div className="h-full bg-red-500" style={{width: progress+'%'}}/>
            </div>
            <div className="flex justify-between mt-2 text-xs text-gray-500">
              <span>{fmt(elapsed)}</span><span>{fmt(dur)}</span>
            </div>
          </div>
        </div>
        <button onClick={isPlaying ? pause : play}
          className="w-20 h-20 rounded-full bg-red-600 hover:bg-red-500 flex items-center justify-center mx-auto shadow-lg">
          {isPlaying ? <HiPause className="w-10 h-10 text-white"/> : <HiPlay className="w-10 h-10 text-white ml-1"/>}
        </button>
        {nowPlaying?.next_song && (
          <div className="bg-gray-800/40 border border-gray-700/40 rounded-xl px-4 py-3 mt-6 text-left">
            <p className="text-xs text-gray-500 mb-1">Up Next</p>
            <div className="flex items-center gap-3">
              <HiSpeakerWave className="w-4 h-4 text-gray-500"/>
              <div>
                <p className="font-medium text-white text-sm">{nowPlaying.next_song.title}</p>
                <p className="text-xs text-gray-500">{nowPlaying.next_song.artist}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
