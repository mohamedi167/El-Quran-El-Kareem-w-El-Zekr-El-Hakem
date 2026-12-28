import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { SURAHS_LIST } from '../data/surahs';
import { fetchSurahAyahs, RECITERS_LIST, getAyahAudioUrl, saveBookmark, getBookmark, removeBismillahPrefix } from '../data/quranService';
import { SurahMeta, Ayah, Bookmark } from '../types';
import {
  Search,
  BookOpen,
  Volume2,
  VolumeX,
  Play,
  Pause,
  ChevronRight,
  ChevronLeft,
  Bookmark as BookmarkIcon,
  X,
  Info,
  Maximize2,
  RotateCcw,
  Sparkles,
  ArrowRight
} from 'lucide-react';

export const QuranReader: React.FC = () => {
  const [activeSurahNumber, setActiveSurahNumber] = useState<number>(1);
  const [viewMode, setViewMode] = useState<'index' | 'reading'>('index');
  const [searchQuery, setSearchQuery] = useState('');
  const [ayahs, setAyahs] = useState<Ayah[]>([]);
  const [loading, setLoading] = useState(false);

  // Pagination by page (Horizontal page turning)
  const [currentPageIndex, setCurrentPageIndex] = useState<number>(0);
  const [surahPages, setSurahPages] = useState<number[]>([]);
  const [slideDirection, setSlideDirection] = useState<'next' | 'prev'>('next');
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);

  // Font size state
  const [fontSize, setFontSize] = useState<number>(24);

  // Active playing audio state
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeAyahIndex, setActiveAyahIndex] = useState<number>(0);
  const [selectedReciter, setSelectedReciter] = useState<string>('afasy');
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const mushafPageRef = useRef<HTMLDivElement | null>(null);

  // Tafsir Modal
  const [selectedAyahForTafsir, setSelectedAyahForTafsir] = useState<Ayah | null>(null);

  // Resume Reading Bookmark Toast
  const [savedBookmark, setSavedBookmark] = useState<Bookmark | null>(null);
  const [showResumeBanner, setShowResumeBanner] = useState(false);

  // Load last bookmark on mount
  useEffect(() => {
    const b = getBookmark();
    if (b) {
      setSavedBookmark(b);
      setShowResumeBanner(true);
    }
  }, []);

  // Fetch Ayahs when Surah changes
  useEffect(() => {
    let isCancelled = false;
    if (viewMode === 'reading') {
      setLoading(true);
      fetchSurahAyahs(activeSurahNumber).then((data) => {
        if (!isCancelled) {
          setAyahs(data);
          // Group by pages
          const pages = Array.from(new Set(data.map(a => a.page))).filter(p => !!p);
          setSurahPages(pages.length > 0 ? pages : [1]);
          setCurrentPageIndex(0);
          setLoading(false);

          // Save bookmark
          const currentSurah = SURAHS_LIST.find(s => s.number === activeSurahNumber);
          if (currentSurah) {
            saveBookmark({
              surahNumber: activeSurahNumber,
              surahName: currentSurah.name,
              pageNumber: pages[0] || currentSurah.page,
              ayahNumber: 1,
              updatedAt: Date.now()
            });
          }
        }
      });
    }
    return () => {
      isCancelled = true;
      if (audioRef.current) {
        audioRef.current.pause();
        setIsPlaying(false);
      }
    };
  }, [activeSurahNumber, viewMode]);

  const currentSurah = SURAHS_LIST.find(s => s.number === activeSurahNumber) || SURAHS_LIST[0];
  const nextSurah = SURAHS_LIST.find(s => s.number === activeSurahNumber + 1);

  // Filtered surahs for the 4-column index
  const filteredSurahs = SURAHS_LIST.filter(
    s => s.name.includes(searchQuery) ||
         s.englishName.toLowerCase().includes(searchQuery.toLowerCase()) ||
         String(s.number) === searchQuery.trim()
  );

  const handleOpenSurah = (surahNumber: number, initialPage?: number) => {
    setActiveSurahNumber(surahNumber);
    setViewMode('reading');
    setShowResumeBanner(false);
  };

  const handleResumeReading = () => {
    if (savedBookmark) {
      setActiveSurahNumber(savedBookmark.surahNumber);
      setViewMode('reading');
      setShowResumeBanner(false);
    }
  };

  // Audio recitation management
  const handleTogglePlay = (ayahIndex: number = activeAyahIndex) => {
    if (isPlaying && activeAyahIndex === ayahIndex) {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      setIsPlaying(false);
    } else {
      setActiveAyahIndex(ayahIndex);
      playAyahAudio(ayahIndex);
    }
  };

  const playAyahAudio = (index: number) => {
    if (index >= ayahs.length) {
      setIsPlaying(false);
      return;
    }
    const ayah = ayahs[index];
    const url = getAyahAudioUrl(activeSurahNumber, ayah.numberInSurah, selectedReciter);
    if (!audioRef.current) {
      audioRef.current = new Audio();
    }
    audioRef.current.src = url;
    audioRef.current.play()
      .then(() => {
        setIsPlaying(true);
        setActiveAyahIndex(index);
      })
      .catch((err) => {
        console.warn('Audio play error:', err);
        setIsPlaying(false);
      });

    audioRef.current.onended = () => {
      if (index + 1 < ayahs.length) {
        playAyahAudio(index + 1);
      } else {
        setIsPlaying(false);
      }
    };
  };

  // Current page ayahs for horizontal page turning
  const activePageNumber = surahPages[currentPageIndex] || currentSurah.page;
  const currentDisplayedAyahs = surahPages.length > 0
    ? ayahs.filter(a => a.page === activePageNumber)
    : ayahs;

  // Scroll to top of the page when reader flips page
  const scrollToPageTop = () => {
    if (mushafPageRef.current) {
      const rect = mushafPageRef.current.getBoundingClientRect();
      const currentScrollY = window.pageYOffset || document.documentElement.scrollTop;
      const targetY = Math.max(0, rect.top + currentScrollY - 15);
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Ensure reader always starts at the beginning of the newly turned page
  useEffect(() => {
    if (viewMode === 'reading') {
      const timeoutId = setTimeout(() => {
        scrollToPageTop();
      }, 40);
      return () => clearTimeout(timeoutId);
    }
  }, [currentPageIndex, activeSurahNumber, viewMode]);

  const handleNextPage = () => {
    setSlideDirection('next');
    if (currentPageIndex < surahPages.length - 1) {
      setCurrentPageIndex(prev => prev + 1);
    } else if (nextSurah) {
      handleOpenSurah(nextSurah.number);
    }
    scrollToPageTop();
  };

  const handlePrevPage = () => {
    setSlideDirection('prev');
    if (currentPageIndex > 0) {
      setCurrentPageIndex(prev => prev - 1);
    } else if (activeSurahNumber > 1) {
      handleOpenSurah(activeSurahNumber - 1);
    }
    scrollToPageTop();
  };

  // Touch event handlers for mobile gestures (فر الصفحات باللمس يمين وشمال)
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const deltaX = e.changedTouches[0].clientX - touchStartX.current;
    const deltaY = e.changedTouches[0].clientY - touchStartY.current;

    // Minimum swipe threshold (40px) and predominantly horizontal
    if (Math.abs(deltaX) > 40 && Math.abs(deltaX) > Math.abs(deltaY) * 1.2) {
      if (deltaX < 0) {
        // Finger moved left -> Next Page (تقدم للأمام في المصحف)
        handleNextPage();
      } else {
        // Finger moved right -> Previous Page (رجوع للخلف في المصحف)
        handlePrevPage();
      }
    }

    touchStartX.current = null;
    touchStartY.current = null;
  };

  // Keyboard navigation for desktop users (Left/Right arrows)
  useEffect(() => {
    if (viewMode !== 'reading') return;
    const handleKeyDown = (e: KeyboardEvent) => {
      // Don't trigger if user is typing in an input
      if (['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement)?.tagName)) return;

      if (e.key === 'ArrowLeft') {
        handleNextPage();
      } else if (e.key === 'ArrowRight') {
        handlePrevPage();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [viewMode, currentPageIndex, surahPages.length, activeSurahNumber]);

  return (
    <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 py-6 pb-28">
      
      {/* Resume Reading Toast Notification */}
      {showResumeBanner && savedBookmark && (
        <motion.div
          initial={{ opacity: 0, y: -15 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 rounded-2xl bg-gradient-to-r from-emerald-800 to-teal-900 text-white p-4 sm:p-5 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4 border border-emerald-600/40"
        >
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-amber-400/20 text-amber-300 flex items-center justify-center shrink-0">
              <BookmarkIcon className="w-6 h-6 fill-amber-300" />
            </div>
            <div>
              <div className="text-xs text-emerald-200 font-semibold">استكمال القراءة السابقة</div>
              <div className="text-base sm:text-lg font-bold">
                سورة {savedBookmark.surahName} (صفحة {savedBookmark.pageNumber})
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              id="btn-resume-reading"
              onClick={handleResumeReading}
              className="flex-1 sm:flex-none px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-emerald-950 font-bold text-xs sm:text-sm shadow-md transition active:scale-95"
            >
              استكمال القراءة الآن
            </button>
            <button
              onClick={() => setShowResumeBanner(false)}
              className="p-2 rounded-xl text-white/70 hover:text-white hover:bg-white/10 transition"
              title="إغلاق"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </motion.div>
      )}

      {/* VIEW MODE: SURAH INDEX (فهرس السور - 4 أعمدة كما طلب المستخدم) */}
      {viewMode === 'index' && (
        <div className="space-y-6">
          {/* Header & Search */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white dark:bg-stone-900 p-5 rounded-3xl border border-stone-200/80 dark:border-stone-800 shadow-sm">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-stone-900 dark:text-stone-100 font-cairo flex items-center gap-2">
                <BookOpen className="w-6 h-6 text-emerald-700 dark:text-emerald-400" />
                <span>فهرس سور القرآن الكريم</span>
              </h2>
              <p className="text-xs text-stone-500 dark:text-stone-400 mt-1">
                اختر السورة لبدء القراءة بالرسم العثماني المصحفي مع التفسير والتلاوة
              </p>
            </div>

            {/* Search Input */}
            <div className="relative w-full sm:w-80">
              <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
              <input
                id="input-quran-search"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ابحث باسم السورة أو رقمها..."
                className="w-full pr-10 pl-4 py-2.5 rounded-2xl bg-stone-100 dark:bg-stone-800 text-xs sm:text-sm text-stone-900 dark:text-stone-100 border border-transparent focus:border-emerald-600 focus:bg-white dark:focus:bg-stone-900 outline-none transition"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* 4 COLUMNS RESPONSIVE GRID (فهرس أربع صفوف/أعمدة جنب بعض) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {filteredSurahs.map((surah) => (
              <div
                key={surah.number}
                id={`surah-card-${surah.number}`}
                onClick={() => handleOpenSurah(surah.number, surah.page)}
                className="group relative cursor-pointer overflow-hidden rounded-2xl bg-white dark:bg-stone-900 p-4 border border-stone-200/80 dark:border-stone-800 shadow-xs hover:border-emerald-500/70 hover:shadow-md transition duration-200 active:scale-[0.99]"
              >
                <div className="flex items-center justify-between">
                  {/* Surah Number Medallion */}
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 font-bold text-xs flex items-center justify-center border border-emerald-200 dark:border-emerald-800 group-hover:bg-emerald-700 group-hover:text-white transition">
                      {surah.number}
                    </div>
                    <div>
                      <h4 className="font-quran text-lg font-bold text-stone-900 dark:text-stone-100 group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition leading-tight">
                        سورة {surah.name}
                      </h4>
                      <p className="text-[11px] text-stone-400 dark:text-stone-500 font-mono">
                        {surah.englishName}
                      </p>
                    </div>
                  </div>

                  {/* Badges: Revelation & Ayahs */}
                  <div className="text-left">
                    <span className="inline-block px-2 py-0.5 text-[10px] font-semibold rounded-md bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400">
                      {surah.revelationType === 'Meccan' ? 'مكية' : 'مدنية'}
                    </span>
                    <div className="text-[11px] text-stone-500 dark:text-stone-400 mt-1">
                      {surah.numberOfAyahs} آية
                    </div>
                  </div>
                </div>

                {/* Subfooter */}
                <div className="mt-3 pt-2.5 border-t border-stone-100 dark:border-stone-800/80 flex items-center justify-between text-[11px] text-stone-400">
                  <span>صفحة {surah.page}</span>
                  <span className="text-emerald-600 dark:text-emerald-400 opacity-0 group-hover:opacity-100 transition flex items-center gap-1 font-semibold">
                    قراءة ﴿{surah.number}﴾
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* VIEW MODE: READING (القراءة بالمصحف الشريف) */}
      {viewMode === 'reading' && (
        <div className="space-y-4">
          
          {/* Top Bar: Return to Index, Surah Selector, Page Nav, Font Controls */}
          <div className="relative z-10 bg-white/95 dark:bg-stone-900/95 backdrop-blur-md p-3 sm:p-4 rounded-2xl border border-stone-200 dark:border-stone-800 shadow-sm flex flex-wrap items-center justify-between gap-3">
            
            <div className="flex items-center gap-2">
              <button
                id="btn-back-to-surahs"
                onClick={() => setViewMode('index')}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold text-stone-700 dark:text-stone-200 bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 transition"
              >
                <ArrowRight className="w-4 h-4" />
                <span>الفهرس</span>
              </button>

              {/* Surah Quick Switcher */}
              <select
                id="select-surah"
                value={activeSurahNumber}
                onChange={(e) => handleOpenSurah(Number(e.target.value))}
                className="px-3 py-2 rounded-xl text-xs sm:text-sm font-bold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-900 dark:text-emerald-200 border border-emerald-200 dark:border-emerald-800 outline-none cursor-pointer"
              >
                {SURAHS_LIST.map((s) => (
                  <option key={s.number} value={s.number}>
                    {s.number}. سورة {s.name} ({s.numberOfAyahs} آية)
                  </option>
                ))}
              </select>
            </div>

            {/* Horizontal Page Flip Controls (تقليب الصفحات بالجنب) */}
            <div className="flex items-center gap-1 bg-stone-100 dark:bg-stone-800 p-1 rounded-xl">
              <button
                id="btn-prev-page"
                onClick={handlePrevPage}
                disabled={activeSurahNumber === 1 && currentPageIndex === 0}
                className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-stone-700 dark:text-stone-300 hover:bg-white dark:hover:bg-stone-700 disabled:opacity-30 disabled:pointer-events-none transition flex items-center gap-1"
                title="الصفحة السابقة"
              >
                <ChevronRight className="w-4 h-4" />
                <span className="hidden sm:inline">السابقة</span>
              </button>

              <span className="px-3 py-1 text-xs font-bold font-mono text-emerald-800 dark:text-emerald-300">
                صفحة {activePageNumber}
              </span>

              <button
                id="btn-next-page"
                onClick={handleNextPage}
                disabled={activeSurahNumber === 114 && currentPageIndex === surahPages.length - 1}
                className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-stone-700 dark:text-stone-300 hover:bg-white dark:hover:bg-stone-700 disabled:opacity-30 disabled:pointer-events-none transition flex items-center gap-1"
                title="الصفحة التالية"
              >
                <span className="hidden sm:inline">التالية</span>
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>

            {/* Font Size & Reciter */}
            <div className="flex items-center gap-2">
              <div className="hidden sm:flex items-center gap-1 bg-stone-100 dark:bg-stone-800 px-2 py-1 rounded-xl text-xs">
                <button
                  onClick={() => setFontSize(Math.max(18, fontSize - 2))}
                  className="px-2 py-1 rounded hover:bg-white dark:hover:bg-stone-700 font-bold"
                  title="تصغير الخط"
                >
                  A-
                </button>
                <span className="text-[11px] font-mono text-stone-500">{fontSize}px</span>
                <button
                  onClick={() => setFontSize(Math.min(38, fontSize + 2))}
                  className="px-2 py-1 rounded hover:bg-white dark:hover:bg-stone-700 font-bold"
                  title="تكبير الخط"
                >
                  A+
                </button>
              </div>

              {/* Reciter dropdown */}
              <select
                value={selectedReciter}
                onChange={(e) => setSelectedReciter(e.target.value)}
                className="px-2.5 py-2 rounded-xl text-xs bg-stone-100 dark:bg-stone-800 text-stone-800 dark:text-stone-200 border border-stone-200 dark:border-stone-700 outline-none"
              >
                {RECITERS_LIST.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* MOBILE TOUCH HINT BANNER */}
          <div className="flex sm:hidden items-center justify-center gap-1.5 py-1 px-3 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200/80 dark:border-emerald-800/80 text-[11px] text-emerald-800 dark:text-emerald-300 mx-auto w-fit select-none shadow-2xs">
            <Sparkles className="w-3 h-3 text-amber-500" />
            <span>اسحب لليمين واليسار بالتاتش لتقليب صفحات المصحف 📲</span>
          </div>

          {/* MAIN MUSHAF PAGE CONTAINER */}
          <div
            id="mushaf-touch-page-container"
            ref={mushafPageRef}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            className="relative min-h-[600px] rounded-3xl bg-[#fdfbf7] dark:bg-[#121a16] p-6 sm:p-12 shadow-xl border-4 border-[#e6decb] dark:border-stone-800 transition-colors touch-pan-y select-none"
          >
            {/* Desktop Side Page Turn Buttons (Left = Next in Arabic, Right = Prev) */}
            <button
              id="btn-desktop-flip-next"
              onClick={handleNextPage}
              disabled={activeSurahNumber === 114 && currentPageIndex === surahPages.length - 1}
              aria-label="الصفحة التالية"
              title="الصفحة التالية (أو اضغط سهم اليسار)"
              className="hidden md:flex absolute left-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-emerald-800/10 hover:bg-emerald-800/20 dark:bg-emerald-500/10 dark:hover:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 items-center justify-center transition active:scale-90 disabled:opacity-20 disabled:pointer-events-none shadow-xs"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>

            <button
              id="btn-desktop-flip-prev"
              onClick={handlePrevPage}
              disabled={activeSurahNumber === 1 && currentPageIndex === 0}
              aria-label="الصفحة السابقة"
              title="الصفحة السابقة (أو اضغط سهم اليمين)"
              className="hidden md:flex absolute right-3 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-emerald-800/10 hover:bg-emerald-800/20 dark:bg-emerald-500/10 dark:hover:bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 items-center justify-center transition active:scale-90 disabled:opacity-20 disabled:pointer-events-none shadow-xs"
            >
              <ChevronRight className="w-6 h-6" />
            </button>

            {/* Islamic Decorative Corners */}
            <div className="absolute top-4 right-4 text-emerald-800/20 dark:text-emerald-500/20 text-sm select-none">
              ۞ ۞ ۞
            </div>
            <div className="absolute top-4 left-4 text-emerald-800/20 dark:text-emerald-500/20 text-sm select-none">
              ۞ ۞ ۞
            </div>
            <div className="absolute bottom-4 right-4 text-emerald-800/20 dark:text-emerald-500/20 text-sm select-none">
              ۞ ۞ ۞
            </div>
            <div className="absolute bottom-4 left-4 text-emerald-800/20 dark:text-emerald-500/20 text-sm select-none">
              ۞ ۞ ۞
            </div>

            {/* Surah Header Banner (Only on page 1 of surah) */}
            {currentPageIndex === 0 && (
              <div className="relative mx-auto max-w-md text-center my-4 py-4 px-6 rounded-2xl bg-gradient-to-r from-emerald-800/10 via-amber-600/10 to-emerald-800/10 dark:from-emerald-950/60 dark:via-stone-900 dark:to-emerald-950/60 border-2 border-amber-600/30 dark:border-amber-500/20 shadow-xs">
                <div className="font-quran text-2xl sm:text-3xl font-bold text-emerald-900 dark:text-amber-200">
                  سُورَةُ {currentSurah.name}
                </div>
                <div className="text-xs text-stone-500 dark:text-stone-400 mt-1">
                  {currentSurah.revelationType === 'Meccan' ? 'مكية' : 'مدنية'} • {currentSurah.numberOfAyahs} آيات • الجزء {currentDisplayedAyahs[0]?.juz || 1}
                </div>
              </div>
            )}

            {/* BISMILLAH BANNER (تاني حاجة: بسم الله الرحمن الرحيم بداية السور وبعد كدا تبدأ الآية الأولى) */}
            {currentPageIndex === 0 && activeSurahNumber !== 9 && (
              <div className="text-center my-6 py-2">
                <div className="font-quran text-2xl sm:text-3xl text-emerald-900 dark:text-emerald-200 font-bold select-none drop-shadow-xs">
                  بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
                </div>
              </div>
            )}

            {/* CONTINUOUS INLINE MUSHAF TEXT (الآيات جنب بعض زي المصحف مش تحت بعض كدا) */}
            {loading ? (
              <div className="flex flex-col items-center justify-center py-24 space-y-4">
                <div className="w-10 h-10 border-3 border-emerald-600 border-t-transparent rounded-full animate-spin" />
                <p className="text-xs text-stone-500 font-medium">جاري فتح الصفحة المباركة...</p>
              </div>
            ) : (
              <AnimatePresence mode="wait">
                <motion.div
                  key={`${activeSurahNumber}-${activePageNumber}`}
                  initial={{ opacity: 0, x: slideDirection === 'next' ? -20 : 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: slideDirection === 'next' ? 20 : -20 }}
                  transition={{ duration: 0.22, ease: 'easeOut' }}
                  className="font-quran text-justify leading-[2.6] text-stone-900 dark:text-stone-100 select-text"
                  style={{ fontSize: `${fontSize}px` }}
                >
                  {currentDisplayedAyahs.map((ayah, idx) => {
                    const globalIndex = ayahs.findIndex(a => a.numberInSurah === ayah.numberInSurah);
                    const isAyahActive = isPlaying && activeAyahIndex === globalIndex;

                    return (
                      <React.Fragment key={ayah.number}>
                        <span
                          onClick={() => setSelectedAyahForTafsir(ayah)}
                          title="انقر لعرض التفسير الميسر والاستماع للآية"
                          className={`cursor-pointer rounded-lg px-1 py-0.5 transition duration-150 inline ${
                            isAyahActive
                              ? 'bg-amber-300/40 dark:bg-amber-500/30 text-emerald-950 dark:text-amber-100 font-bold shadow-xs'
                              : 'hover:bg-emerald-100/60 dark:hover:bg-emerald-950/60'
                          }`}
                        >
                          {removeBismillahPrefix(ayah.text, activeSurahNumber, ayah.numberInSurah)}
                        </span>
                        {/* Verse End Medallion Sign */}
                        <span
                          onClick={() => handleTogglePlay(globalIndex)}
                          title={`استمع للآية ${ayah.numberInSurah}`}
                          className="ayah-number cursor-pointer hover:scale-110 active:scale-95 transition mx-1.5 select-none"
                        >
                          {ayah.numberInSurah}
                        </span>
                      </React.Fragment>
                    );
                  })}
                </motion.div>
              </AnimatePresence>
            )}

            {/* END OF SURAH: NEXT SURAH CONTINUATION (في آخر كل سورة مكتوب تكملة قراءة وتكتب اسم السورة التانية) */}
            {currentPageIndex === surahPages.length - 1 && nextSurah && (
              <div className="mt-12 pt-8 border-t-2 border-dashed border-stone-200 dark:border-stone-800 text-center">
                <div className="max-w-md mx-auto p-5 rounded-2xl bg-gradient-to-r from-emerald-50 via-teal-50 to-emerald-50 dark:from-emerald-950/40 dark:via-stone-900 dark:to-emerald-950/40 border border-emerald-200 dark:border-emerald-800 shadow-sm">
                  <div className="text-xs font-semibold text-emerald-800 dark:text-emerald-300 mb-1">
                    تم بحمد الله قراءة سورة {currentSurah.name}
                  </div>
                  <h4 className="text-base font-bold text-stone-900 dark:text-stone-100 mb-4">
                    هل ترغب في المتابعة إلى السورة التالية؟
                  </h4>
                  <button
                    id="btn-continue-next-surah"
                    onClick={() => handleOpenSurah(nextSurah.number)}
                    className="w-full inline-flex items-center justify-center gap-2 py-3 px-6 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm shadow-md shadow-emerald-700/20 active:scale-95 transition"
                  >
                    <span>تكملة قراءة سورة {nextSurah.name}</span>
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* Page Bottom Details */}
            <div className="mt-8 pt-4 border-t border-stone-200 dark:border-stone-800 flex items-center justify-between text-xs text-stone-400 select-none">
              <span>الجزء {currentDisplayedAyahs[0]?.juz || 1}</span>
              <span className="font-bold font-mono text-emerald-700 dark:text-emerald-400">
                — {activePageNumber} —
              </span>
              <span>سورة {currentSurah.name}</span>
            </div>
          </div>
        </div>
      )}

      {/* STICKY AUDIO PLAYER AT BOTTOM (مشغل صوت ثابت أسفل الصفحة) */}
      {viewMode === 'reading' && ayahs.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-stone-900/95 backdrop-blur-md border-t border-stone-200 dark:border-stone-800 py-3 px-4 shadow-2xl">
          <div className="max-w-4xl mx-auto flex items-center justify-between gap-4">
            
            <div className="flex items-center gap-3">
              <button
                id="btn-sticky-play"
                onClick={() => handleTogglePlay(activeAyahIndex)}
                className="w-11 h-11 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white flex items-center justify-center shadow-md shadow-emerald-700/20 active:scale-95 transition"
              >
                {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
              </button>

              <div className="truncate">
                <div className="text-xs font-bold text-stone-900 dark:text-stone-100 truncate">
                  سورة {currentSurah.name} - الآية {ayahs[activeAyahIndex]?.numberInSurah || 1}
                </div>
                <div className="text-[11px] text-stone-500 dark:text-stone-400 truncate">
                  {RECITERS_LIST.find(r => r.id === selectedReciter)?.name}
                </div>
              </div>
            </div>

            {/* Prev / Next Ayah Audio Buttons */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  if (activeAyahIndex > 0) {
                    playAyahAudio(activeAyahIndex - 1);
                  }
                }}
                disabled={activeAyahIndex === 0}
                className="p-2 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 disabled:opacity-30 hover:bg-stone-200 transition"
                title="الآية السابقة"
              >
                <ChevronRight className="w-4 h-4" />
              </button>

              <span className="text-xs font-mono font-bold text-stone-600 dark:text-stone-400">
                {activeAyahIndex + 1} / {ayahs.length}
              </span>

              <button
                onClick={() => {
                  if (activeAyahIndex < ayahs.length - 1) {
                    playAyahAudio(activeAyahIndex + 1);
                  }
                }}
                disabled={activeAyahIndex >= ayahs.length - 1}
                className="p-2 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 disabled:opacity-30 hover:bg-stone-200 transition"
                title="الآية التالية"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAFSIR MODAL (التفسير الميسر للآية الكريمة) */}
      {selectedAyahForTafsir && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
          <div className="relative w-full max-w-lg overflow-hidden rounded-3xl bg-white dark:bg-stone-900 p-6 sm:p-7 shadow-2xl border border-stone-200 dark:border-stone-800">
            <button
              onClick={() => setSelectedAyahForTafsir(null)}
              className="absolute top-4 left-4 p-2 rounded-xl text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 mb-4">
              <span className="px-3 py-1 rounded-full text-xs font-bold text-emerald-800 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-950">
                التفسير الميسر • الآية {selectedAyahForTafsir.numberInSurah}
              </span>
              <span className="text-xs text-stone-500">
                سورة {currentSurah.name}
              </span>
            </div>

            {/* Verse text */}
            <div className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-800/50 border border-stone-200 dark:border-stone-800 mb-4 text-center">
              <p className="font-quran text-lg sm:text-xl text-emerald-950 dark:text-emerald-100 leading-loose">
                ﴿ {removeBismillahPrefix(selectedAyahForTafsir.text, activeSurahNumber, selectedAyahForTafsir.numberInSurah)} ﴾
              </p>
            </div>

            {/* Tafsir explanation */}
            <div className="mb-6">
              <h5 className="text-xs font-bold text-stone-500 uppercase tracking-wider mb-2">
                بيان المعنى والتفسير:
              </h5>
              <p className="text-xs sm:text-sm text-stone-700 dark:text-stone-300 leading-relaxed">
                {selectedAyahForTafsir.tafsir}
              </p>
            </div>

            {/* Audio action */}
            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  const idx = ayahs.findIndex(a => a.numberInSurah === selectedAyahForTafsir.numberInSurah);
                  if (idx !== -1) {
                    playAyahAudio(idx);
                  }
                  setSelectedAyahForTafsir(null);
                }}
                className="flex-1 inline-flex items-center justify-center gap-2 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-xs transition"
              >
                <Play className="w-4 h-4" />
                <span>الاستماع لتلاوة الآية</span>
              </button>
              <button
                onClick={() => setSelectedAyahForTafsir(null)}
                className="px-4 py-2.5 rounded-xl bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 font-semibold text-xs hover:bg-stone-200 transition"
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
