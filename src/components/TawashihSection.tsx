import React, { useState, useRef, useEffect } from 'react';
import { TawashihTrack } from '../types';
import { TAWASHIH_TRACKS, MUNSHIDIN_INFO } from '../data/tawashihData';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Repeat,
  RotateCcw,
  Sparkles,
  Heart,
  Search,
  BookOpen,
  Download,
  Flame,
  Radio,
  Share2,
  Check,
  Disc,
  Info,
  Sliders,
  ListMusic
} from 'lucide-react';

export const TawashihSection: React.FC = () => {
  const [currentTrackIndex, setCurrentTrackIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [isLoadingAudio, setIsLoadingAudio] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);
  const [volume, setVolume] = useState<number>(1);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [playbackRate, setPlaybackRate] = useState<number>(1);
  const [isLooping, setIsLooping] = useState<boolean>(false);
  const [autoPlayNext, setAutoPlayNext] = useState<boolean>(true);
  
  // Filters & Search
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedMunshid, setSelectedMunshid] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [onlyFavorites, setOnlyFavorites] = useState<boolean>(false);
  
  // Favorites stored in localStorage
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('tawashih_favorites');
      return saved ? JSON.parse(saved) : ['naqsh-1', 'tobar-1'];
    } catch {
      return ['naqsh-1', 'tobar-1'];
    }
  });

  // Modal / Accordion for Lyrics
  const [viewingLyricsTrack, setViewingLyricsTrack] = useState<TawashihTrack | null>(null);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const currentTrack = TAWASHIH_TRACKS[currentTrackIndex] || TAWASHIH_TRACKS[0];

  // Save favorites to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('tawashih_favorites', JSON.stringify(favorites));
    } catch (e) {
      console.error(e);
    }
  }, [favorites]);

  const toggleFavorite = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setFavorites(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  // Filtered tracks
  const filteredTracks = TAWASHIH_TRACKS.filter(track => {
    if (selectedMunshid !== 'all' && track.munshid !== selectedMunshid) {
      return false;
    }
    if (selectedCategory !== 'all' && track.category !== selectedCategory) {
      return false;
    }
    if (onlyFavorites && !favorites.includes(track.id)) {
      return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const matchTitle = track.title.toLowerCase().includes(q);
      const matchMunshid = track.munshid.toLowerCase().includes(q);
      const matchLyrics = track.lyrics?.toLowerCase().includes(q) || false;
      const matchDesc = track.description?.toLowerCase().includes(q) || false;
      return matchTitle || matchMunshid || matchLyrics || matchDesc;
    }
    return true;
  });

  // Handle Play track by object
  const playTrack = (track: TawashihTrack) => {
    const idx = TAWASHIH_TRACKS.findIndex(t => t.id === track.id);
    if (idx !== -1) {
      if (idx === currentTrackIndex && isPlaying) {
        pauseAudio();
      } else {
        setCurrentTrackIndex(idx);
        setIsPlaying(true);
        if (audioRef.current) {
          audioRef.current.src = track.audioUrl;
          audioRef.current.playbackRate = playbackRate;
          audioRef.current.play().catch(err => {
            console.error('Audio play error:', err);
            setIsPlaying(false);
          });
        }
      }
    }
  };

  const togglePlayPause = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().then(() => {
        setIsPlaying(true);
      }).catch(err => {
        console.error('Play failed:', err);
        setIsPlaying(false);
      });
    }
  };

  const pauseAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
    }
  };

  const handleNext = () => {
    const nextIdx = (currentTrackIndex + 1) % TAWASHIH_TRACKS.length;
    setCurrentTrackIndex(nextIdx);
    setIsPlaying(true);
  };

  const handlePrev = () => {
    const prevIdx = (currentTrackIndex - 1 + TAWASHIH_TRACKS.length) % TAWASHIH_TRACKS.length;
    setCurrentTrackIndex(prevIdx);
    setIsPlaying(true);
  };

  // Update audio source when index changes
  useEffect(() => {
    if (!audioRef.current) return;
    setIsLoadingAudio(true);
    audioRef.current.src = currentTrack.audioUrl;
    audioRef.current.load();
    if (isPlaying) {
      audioRef.current.play().catch(err => {
        console.warn('Playback error or interrupted:', err);
        setIsPlaying(false);
      });
    }
  }, [currentTrackIndex]);

  // Handle Audio Events
  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    setIsLoadingAudio(false);
    if (audioRef.current) {
      setDuration(audioRef.current.duration || 0);
    }
  };

  const handleEnded = () => {
    if (isLooping) {
      if (audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current.play();
      }
    } else if (autoPlayNext) {
      handleNext();
    } else {
      setIsPlaying(false);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setCurrentTime(val);
    if (audioRef.current) {
      audioRef.current.currentTime = val;
    }
  };

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    setIsMuted(val === 0);
    if (audioRef.current) {
      audioRef.current.volume = val;
    }
  };

  const toggleMute = () => {
    if (!audioRef.current) return;
    if (isMuted) {
      audioRef.current.volume = volume || 0.8;
      setIsMuted(false);
    } else {
      audioRef.current.volume = 0;
      setIsMuted(true);
    }
  };

  const cyclePlaybackRate = () => {
    const rates = [1, 1.25, 1.5, 0.75];
    const nextIdx = (rates.indexOf(playbackRate) + 1) % rates.length;
    const nextRate = rates[nextIdx];
    setPlaybackRate(nextRate);
    if (audioRef.current) {
      audioRef.current.playbackRate = nextRate;
    }
  };

  const formatTime = (secs: number) => {
    if (isNaN(secs) || secs < 0) return '00:00';
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    }
  };

  return (
    <div className="py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto space-y-8 animate-fadeIn">
      {/* Hidden Native Audio Element */}
      <audio
        ref={audioRef}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={handleEnded}
        onWaiting={() => setIsLoadingAudio(true)}
        onPlaying={() => setIsLoadingAudio(false)}
        preload="metadata"
      />

      {/* 1. Header Banner & Memorial Dedication */}
      <div className="bg-gradient-to-br from-emerald-900 via-teal-900 to-stone-950 text-white rounded-3xl p-6 sm:p-10 shadow-xl relative overflow-hidden border border-emerald-800/40">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-amber-500/10 via-transparent to-transparent pointer-events-none" />
        
        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-800/80 text-amber-200 text-xs font-bold border border-amber-300/20 shadow-xs">
            <Radio className="w-4 h-4 text-amber-400 animate-pulse" />
            <span>التواشيح والابتهالات الدينية المسموعة</span>
          </div>

          <h2 className="text-2xl sm:text-4xl font-extrabold font-cairo tracking-tight text-white leading-tight">
            روائع الإنشاد والابتهال بأصوات كبار المنشدين
          </h2>

          <p className="text-sm sm:text-base text-emerald-100/90 leading-relaxed font-normal">
            استمع لأعذب الابتهالات والتواشيح الروحية الخاشعة من مدرسة الإنشاد المصرية والعالم الإسلامي؛ الشيخ سيد النقشبندي، والشيخ نصر الدين طوبار، والشيخ طه الفشني، والشيخ محمد عمران.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <div className="flex items-center gap-2 bg-black/30 backdrop-blur-md px-3.5 py-2 rounded-xl border border-white/10 text-xs font-semibold text-amber-200">
              <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
              <span>صدقة جارية على روح محمد رمضان محمد مطر رحمه الله</span>
            </div>

            <div className="text-xs text-emerald-200/80 bg-emerald-950/60 px-3 py-2 rounded-xl border border-emerald-700/30">
              <span>{TAWASHIH_TRACKS.length} ابتهالاً وتوشيحاً مسجلاً بجودة عالية</span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Main Active Player Studio Card */}
      <div className="bg-white dark:bg-stone-900 rounded-3xl p-6 sm:p-8 shadow-xl border border-stone-200/90 dark:border-stone-800 transition-all space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-100 dark:border-stone-800 pb-5">
          <div className="flex items-center gap-4">
            <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-tr from-emerald-700 to-teal-800 text-amber-200 flex items-center justify-center shadow-lg shadow-emerald-800/20 shrink-0 overflow-hidden">
              <Disc className={`w-8 h-8 sm:w-10 sm:h-10 ${isPlaying ? 'animate-spin' : ''}`} style={{ animationDuration: '6s' }} />
              {isPlaying && (
                <div className="absolute inset-0 bg-emerald-600/30 flex items-end justify-center pb-2 gap-0.5">
                  <span className="w-1 bg-amber-300 h-3 animate-pulse" />
                  <span className="w-1 bg-amber-300 h-5 animate-pulse delay-75" />
                  <span className="w-1 bg-amber-300 h-2 animate-pulse delay-150" />
                </div>
              )}
            </div>

            <div className="space-y-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300">
                  {currentTrack.category}
                </span>
                <span className="text-xs text-stone-500 dark:text-stone-400 font-medium">
                  {currentTrack.munshid}
                </span>
              </div>
              <h3 className="text-lg sm:text-2xl font-bold text-stone-900 dark:text-stone-100 truncate">
                {currentTrack.title}
              </h3>
              <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 line-clamp-1">
                {currentTrack.description}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end md:self-center shrink-0">
            <button
              onClick={() => toggleFavorite(currentTrack.id)}
              className={`p-3 rounded-2xl transition border ${
                favorites.includes(currentTrack.id)
                  ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-600 border-rose-200 dark:border-rose-900/50'
                  : 'bg-stone-50 dark:bg-stone-800 text-stone-600 dark:text-stone-400 border-stone-200 dark:border-stone-700 hover:text-rose-600'
              }`}
              title="إضافة للمفضلة"
            >
              <Heart className={`w-5 h-5 ${favorites.includes(currentTrack.id) ? 'fill-current' : ''}`} />
            </button>

            <button
              onClick={() => setViewingLyricsTrack(currentTrack)}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-900/40 text-xs sm:text-sm font-bold hover:bg-amber-100 dark:hover:bg-amber-900/60 transition"
              title="عرض كلمات التوشيح"
            >
              <BookOpen className="w-4 h-4" />
              <span>الكلمات</span>
            </button>

            <a
              href={currentTrack.audioUrl}
              download
              target="_blank"
              rel="noopener noreferrer"
              className="p-3 rounded-2xl bg-stone-50 dark:bg-stone-800 text-stone-600 dark:text-stone-300 border border-stone-200 dark:border-stone-700 hover:bg-stone-100 dark:hover:bg-stone-700 transition"
              title="تحميل الملف الصوتي"
            >
              <Download className="w-5 h-5" />
            </a>
          </div>
        </div>

        {/* Progress Scrubber */}
        <div className="space-y-1.5">
          <input
            type="range"
            min={0}
            max={duration || 100}
            value={currentTime}
            onChange={handleSeek}
            className="w-full h-2 bg-stone-200 dark:bg-stone-800 rounded-lg appearance-none cursor-pointer accent-emerald-600 dark:accent-emerald-400"
          />
          <div className="flex justify-between items-center text-xs font-mono text-stone-500 dark:text-stone-400 font-semibold px-0.5">
            <span>{formatTime(currentTime)}</span>
            <span>{isLoadingAudio ? 'جاري التحميل...' : formatTime(duration)}</span>
          </div>
        </div>

        {/* Main Audio Controls */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
          {/* Loop & Autoplay */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsLooping(prev => !prev)}
              className={`p-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition border ${
                isLooping
                  ? 'bg-emerald-700 text-white border-emerald-700'
                  : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400 border-stone-200 dark:border-stone-700 hover:bg-stone-200'
              }`}
              title="تكرار الابتهال الحالي"
            >
              <Repeat className="w-4 h-4" />
              <span className="hidden sm:inline">تكرار</span>
            </button>

            <button
              onClick={() => setAutoPlayNext(prev => !prev)}
              className={`p-2.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition border ${
                autoPlayNext
                  ? 'bg-teal-700 text-white border-teal-700'
                  : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400 border-stone-200 dark:border-stone-700 hover:bg-stone-200'
              }`}
              title="التشغيل التلقائي للتالي"
            >
              <ListMusic className="w-4 h-4" />
              <span className="hidden sm:inline">تشغيل متواصل</span>
            </button>

            <button
              onClick={cyclePlaybackRate}
              className="px-3 py-2 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 border border-stone-200 dark:border-stone-700 text-xs font-bold hover:bg-stone-200 dark:hover:bg-stone-700 transition"
              title="سرعة التشغيل"
            >
              {playbackRate}x
            </button>
          </div>

          {/* Primary Transport (Prev, Play/Pause, Next) */}
          <div className="flex items-center gap-3">
            <button
              onClick={handlePrev}
              className="p-3 rounded-2xl bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-200 hover:bg-stone-200 dark:hover:bg-stone-700 transition active:scale-95"
              title="الابتهال السابق"
            >
              <SkipForward className="w-5 h-5" />
            </button>

            <button
              onClick={togglePlayPause}
              className="w-14 h-14 sm:w-16 sm:h-16 rounded-3xl bg-emerald-700 hover:bg-emerald-800 text-white flex items-center justify-center shadow-lg shadow-emerald-700/30 transition transform active:scale-95 hover:scale-105"
              title={isPlaying ? 'إيقاف مؤقت' : 'تشغيل'}
            >
              {isLoadingAudio ? (
                <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin" />
              ) : isPlaying ? (
                <Pause className="w-7 h-7 fill-current" />
              ) : (
                <Play className="w-7 h-7 fill-current mr-0.5" />
              )}
            </button>

            <button
              onClick={handleNext}
              className="p-3 rounded-2xl bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-200 hover:bg-stone-200 dark:hover:bg-stone-700 transition active:scale-95"
              title="الابتهال التالي"
            >
              <SkipBack className="w-5 h-5" />
            </button>
          </div>

          {/* Volume Control */}
          <div className="flex items-center gap-2">
            <button
              onClick={toggleMute}
              className="p-2.5 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 hover:bg-stone-200 dark:hover:bg-stone-700 transition"
              title={isMuted ? 'إلغاء الكتم' : 'كتم الصوت'}
            >
              {isMuted ? <VolumeX className="w-4 h-4 text-rose-500" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={isMuted ? 0 : volume}
              onChange={handleVolumeChange}
              className="w-20 sm:w-28 h-1.5 bg-stone-200 dark:bg-stone-800 rounded-lg appearance-none cursor-pointer accent-emerald-600"
            />
          </div>
        </div>
      </div>

      {/* 3. Meet The Masters (بطاقات عمالقة الإنشاد) */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-base sm:text-lg font-bold text-stone-900 dark:text-stone-100 flex items-center gap-2">
            <Flame className="w-5 h-5 text-amber-500" />
            <span>عمالقة مدرسة الإنشاد الديني</span>
          </h3>
          <span className="text-xs text-stone-500">اختر المنشد للتصفية الفورية</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {MUNSHIDIN_INFO.map(munshid => {
            const isSelected = selectedMunshid === munshid.name;
            const count = TAWASHIH_TRACKS.filter(t => t.munshid === munshid.name).length;

            return (
              <div
                key={munshid.name}
                onClick={() => setSelectedMunshid(isSelected ? 'all' : munshid.name)}
                className={`cursor-pointer rounded-2xl p-4 transition-all duration-200 border text-right relative overflow-hidden ${
                  isSelected
                    ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-600 dark:border-emerald-600 shadow-md ring-2 ring-emerald-600/30'
                    : 'bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-800 hover:border-emerald-300 dark:hover:border-emerald-800'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="w-9 h-9 rounded-xl bg-emerald-700 text-amber-200 flex items-center justify-center font-bold text-sm shadow-xs">
                    {munshid.name.replace('الشيخ ', '')[0]}
                  </div>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300">
                    {count} ابتهالات
                  </span>
                </div>

                <h4 className="font-bold text-sm text-stone-900 dark:text-stone-100 leading-snug">
                  {munshid.name}
                </h4>
                <p className="text-[11px] text-emerald-800 dark:text-emerald-400 font-semibold mt-0.5">
                  {munshid.title}
                </p>
                <p className="text-[11px] text-stone-500 dark:text-stone-400 mt-2 line-clamp-2 leading-relaxed">
                  {munshid.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* 4. Filters & Search Toolbar */}
      <div className="bg-white dark:bg-stone-900 p-4 sm:p-5 rounded-2xl border border-stone-200 dark:border-stone-800 shadow-sm space-y-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-stone-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="ابحث عن ابتهال، كلمات التوشيح، أو اسم المنشد..."
              className="w-full pr-10 pl-4 py-2.5 rounded-xl bg-stone-50 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-sm text-stone-900 dark:text-stone-100 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>

          {/* Favorite Toggle Button */}
          <button
            onClick={() => setOnlyFavorites(prev => !prev)}
            className={`flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold transition border ${
              onlyFavorites
                ? 'bg-rose-600 text-white border-rose-600 shadow-sm'
                : 'bg-stone-50 dark:bg-stone-800 text-stone-700 dark:text-stone-300 border-stone-200 dark:border-stone-700 hover:bg-stone-100'
            }`}
          >
            <Heart className={`w-4 h-4 ${onlyFavorites ? 'fill-current' : ''}`} />
            <span>المفضلة ({favorites.length})</span>
          </button>
        </div>

        {/* Category Badges */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <span className="text-xs text-stone-500 font-semibold ml-2">التصنيف:</span>
          {[
            { id: 'all', label: 'الكل' },
            { id: 'مناجاة وتوبة', label: 'مناجاة وتوبة' },
            { id: 'مدائح نبوية', label: 'مدائح نبوية' },
            { id: 'نفحات الفجر والأسحار', label: 'نفحات الفجر والأسحار' },
            { id: 'رمضانيات ودعاء', label: 'رمضانيات ودعاء' }
          ].map(cat => {
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                  isSelected
                    ? 'bg-emerald-700 text-white shadow-xs'
                    : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400 hover:bg-stone-200 dark:hover:bg-stone-700'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 5. Tracks Grid List */}
      <div className="space-y-3">
        <div className="flex items-center justify-between text-xs text-stone-500 px-1 font-semibold">
          <span>نتائج العرض: {filteredTracks.length} ابتهالاً</span>
          {(selectedMunshid !== 'all' || selectedCategory !== 'all' || onlyFavorites || searchQuery) && (
            <button
              onClick={() => {
                setSelectedMunshid('all');
                setSelectedCategory('all');
                setOnlyFavorites(false);
                setSearchQuery('');
              }}
              className="text-emerald-700 dark:text-emerald-400 hover:underline"
            >
              إعادة ضبط الفلاتر
            </button>
          )}
        </div>

        {filteredTracks.length === 0 ? (
          <div className="text-center py-16 bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 space-y-3">
            <Radio className="w-10 h-10 text-stone-400 mx-auto" />
            <h4 className="font-bold text-stone-700 dark:text-stone-300">لا توجد نتائج مطابقة للبحث</h4>
            <p className="text-xs text-stone-500">جرب كتابة كلمات أخرى أو تغيير المنشد المختار</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {filteredTracks.map(track => {
              const isCurrent = currentTrack.id === track.id;
              const isTrackPlaying = isCurrent && isPlaying;
              const isFav = favorites.includes(track.id);

              return (
                <div
                  key={track.id}
                  onClick={() => playTrack(track)}
                  className={`group p-4 rounded-2xl border transition-all duration-200 cursor-pointer flex flex-col justify-between gap-3 ${
                    isCurrent
                      ? 'bg-emerald-50/80 dark:bg-emerald-950/40 border-emerald-500 dark:border-emerald-600 shadow-md ring-1 ring-emerald-500/30'
                      : 'bg-white dark:bg-stone-900 border-stone-200/80 dark:border-stone-800 hover:border-emerald-300 dark:hover:border-emerald-800 hover:shadow-sm'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      {/* Play Action Circle */}
                      <button
                        onClick={e => {
                          e.stopPropagation();
                          playTrack(track);
                        }}
                        className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 transition-all ${
                          isTrackPlaying
                            ? 'bg-emerald-700 text-white shadow-md shadow-emerald-700/30'
                            : 'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-200 group-hover:bg-emerald-700 group-hover:text-white'
                        }`}
                      >
                        {isTrackPlaying ? (
                          <Pause className="w-5 h-5 fill-current" />
                        ) : (
                          <Play className="w-5 h-5 fill-current mr-0.5" />
                        )}
                      </button>

                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300">
                            {track.category}
                          </span>
                          <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400 truncate">
                            {track.munshid}
                          </span>
                        </div>
                        <h4 className="font-bold text-sm text-stone-900 dark:text-stone-100 leading-snug">
                          {track.title}
                        </h4>
                        <p className="text-xs text-stone-500 dark:text-stone-400 line-clamp-1">
                          {track.description}
                        </p>
                      </div>
                    </div>

                    {/* Duration and Favorite */}
                    <div className="flex flex-col items-end gap-2 shrink-0">
                      <button
                        onClick={e => toggleFavorite(track.id, e)}
                        className={`p-1.5 rounded-lg transition ${
                          isFav
                            ? 'text-rose-600'
                            : 'text-stone-400 hover:text-rose-500'
                        }`}
                        title="إضافة للمفضلة"
                      >
                        <Heart className={`w-4 h-4 ${isFav ? 'fill-current' : ''}`} />
                      </button>
                      <span className="text-xs font-mono text-stone-400 font-semibold">
                        {track.duration}
                      </span>
                    </div>
                  </div>

                  {/* Bottom Action Footer on card */}
                  <div className="flex items-center justify-between pt-2 border-t border-stone-100 dark:border-stone-800/60 text-xs">
                    <button
                      onClick={e => {
                        e.stopPropagation();
                        setViewingLyricsTrack(track);
                      }}
                      className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400 hover:underline font-semibold"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>قراءة الأبيات والكلمات</span>
                    </button>

                    <a
                      href={track.audioUrl}
                      download
                      onClick={e => e.stopPropagation()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200"
                      title="تحميل mp3"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>تحميل</span>
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 6. Lyrics Modal */}
      {viewingLyricsTrack && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-fadeIn">
          <div className="bg-[#fdfbf7] dark:bg-stone-900 rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-stone-200 dark:border-stone-800 max-h-[85vh] flex flex-col space-y-4">
            <div className="flex items-center justify-between border-b border-stone-200 dark:border-stone-800 pb-3">
              <div className="space-y-0.5">
                <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                  {viewingLyricsTrack.munshid}
                </span>
                <h3 className="font-bold text-base sm:text-lg text-stone-900 dark:text-stone-100">
                  {viewingLyricsTrack.title}
                </h3>
              </div>
              <button
                onClick={() => setViewingLyricsTrack(null)}
                className="w-8 h-8 rounded-full bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 flex items-center justify-center hover:bg-stone-200 font-bold"
              >
                ✕
              </button>
            </div>

            <div className="flex-1 overflow-y-auto pr-1 space-y-4 text-center">
              <p className="text-xs text-stone-500 italic">
                {viewingLyricsTrack.description}
              </p>

              <div className="bg-amber-50/50 dark:bg-stone-950/60 p-6 rounded-2xl border border-amber-200/50 dark:border-stone-800 space-y-3 font-amiri text-base sm:text-lg text-stone-800 dark:text-stone-200 leading-loose whitespace-pre-line select-text">
                {viewingLyricsTrack.lyrics || 'الكلمات قيد التدقيق والإضافة.'}
              </div>
            </div>

            <div className="pt-2 border-t border-stone-200 dark:border-stone-800 flex items-center justify-between gap-3">
              <button
                onClick={() => {
                  playTrack(viewingLyricsTrack);
                  setViewingLyricsTrack(null);
                }}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition shadow-sm"
              >
                <Play className="w-4 h-4 fill-current" />
                <span>تشغيل هذا التوشيح الآن</span>
              </button>

              <button
                onClick={() => setViewingLyricsTrack(null)}
                className="px-4 py-2.5 rounded-xl bg-stone-200 dark:bg-stone-800 text-stone-700 dark:text-stone-300 text-xs font-bold hover:bg-stone-300 transition"
              >
                إغلاق
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
