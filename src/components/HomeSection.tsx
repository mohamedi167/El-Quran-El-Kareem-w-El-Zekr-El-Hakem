import React, { useState, useEffect } from 'react';
import { ActiveTab, Bookmark } from '../types';
import { calculatePrayerTimes, CITIES_LIST } from '../services/prayerService';
import { getBookmark } from '../data/quranService';
import { NotificationService } from '../services/notificationService';
import { AdhanService } from '../services/adhanService';
import {
  BookOpen,
  Heart,
  Clock,
  Compass,
  Disc3,
  Flame,
  ArrowLeft,
  Bookmark as BookmarkIcon,
  Sparkles,
  MapPin,
  Bell,
  Check,
  ChevronLeft,
  Share2,
  Radio,
  Volume2,
  VolumeX
} from 'lucide-react';

interface HomeSectionProps {
  setActiveTab: (tab: ActiveTab) => void;
  onOpenDonation: () => void;
}

export const HomeSection: React.FC<HomeSectionProps> = ({ setActiveTab, onOpenDonation }) => {
  const [bookmark, setBookmark] = useState<Bookmark | null>(null);
  const [prayersData, setPrayersData] = useState(() => calculatePrayerTimes(CITIES_LIST[0].lat, CITIES_LIST[0].lng));
  const [countdownSeconds, setCountdownSeconds] = useState<number>(() => prayersData.timeRemainingSeconds);
  const [ameenCount, setAmeenCount] = useState<number>(() => {
    const s = localStorage.getItem('site_home_ameen_count');
    return s ? parseInt(s, 10) : 1420;
  });
  const [hasClickedAmeen, setHasClickedAmeen] = useState(false);
  const [hasNotif, setHasNotif] = useState(NotificationService.hasPermission());
  const [isPlayingAdhan, setIsPlayingAdhan] = useState<boolean>(() => AdhanService.isPlaying());

  useEffect(() => {
    setBookmark(getBookmark());
    const res = calculatePrayerTimes(CITIES_LIST[0].lat, CITIES_LIST[0].lng);
    setPrayersData(res);
    setCountdownSeconds(res.timeRemainingSeconds);

    const unsubAdhan = AdhanService.subscribe((event) => {
      setIsPlayingAdhan(event.type === 'started');
    });

    // Live 1-second countdown ticker for Next Prayer
    const timer = setInterval(() => {
      setCountdownSeconds((prev) => {
        if (prev <= 1) {
          const fresh = calculatePrayerTimes(CITIES_LIST[0].lat, CITIES_LIST[0].lng);
          setPrayersData(fresh);
          return fresh.timeRemainingSeconds;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      clearInterval(timer);
      unsubAdhan();
    };
  }, []);

  // Format countdown into human-friendly Arabic hours and minutes
  const formatRemainingText = (totalSec: number) => {
    if (totalSec <= 0) return 'حان الآن موعد الأذان!';
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;

    if (h > 0) {
      if (h === 1) return `فاضل ساعة و ${m} دقيقة`;
      if (h === 2) return `فاضل ساعتان و ${m} دقيقة`;
      if (h >= 3 && h <= 10) return `فاضل ${h} ساعات و ${m} دقيقة`;
      return `فاضل ${h} ساعة و ${m} دقيقة`;
    }
    if (m > 0) {
      return `فاضل ${m} دقيقة و ${s} ثانية`;
    }
    return `فاضل ${s} ثانية فقط`;
  };

  // Format digital countdown HH:MM:SS
  const formatDigitalCountdown = (totalSec: number) => {
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const nextPrayerItem = prayersData.nextPrayer || prayersData.prayers[0];

  const handleAmeenClick = () => {
    if (!hasClickedAmeen) {
      const next = ameenCount + 1;
      setAmeenCount(next);
      setHasClickedAmeen(true);
      localStorage.setItem('site_home_ameen_count', next.toString());
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        navigator.vibrate(35);
      }
    }
  };

  const handleEnableNotifications = async () => {
    const res = await NotificationService.requestPermission();
    if (res === 'granted') {
      setHasNotif(true);
    }
  };

  const handleToggleAdhan = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isPlayingAdhan) {
      AdhanService.stopAdhan();
    } else {
      AdhanService.playAdhan(nextPrayerItem?.name || 'الصلاة');
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 py-4 sm:py-6 pb-20 space-y-4 sm:space-y-6">
      
      {/* 1. TOP DUAL SECTION: PROMINENT LIVE PRAYER CARD + COMPACT MEMORIAL DUAA CARD */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 sm:gap-5 items-stretch">
        
        {/* A. PROMINENT NEXT PRAYER & LIVE COUNTDOWN CARD (مُبرزة في الواجهة الرئيسية: الصلاة القادمة وفاضل كام ساعة) */}
        <div
          id="home-prominent-prayer-card"
          onClick={() => setActiveTab('prayers')}
          className="lg:col-span-7 cursor-pointer group relative overflow-hidden rounded-2xl sm:rounded-3xl bg-gradient-to-br from-emerald-900 via-teal-900 to-emerald-950 text-white p-5 sm:p-7 shadow-xl border-2 border-emerald-600/50 hover:border-emerald-400 transition flex flex-col justify-between"
        >
          {/* Subtle Decorative Arch Corner Elements */}
          <div className="absolute top-2.5 right-2.5 text-amber-300/15 text-xs select-none">
            ۞ ۞
          </div>
          <div className="absolute bottom-2.5 left-2.5 text-amber-300/15 text-xs select-none">
            ۞ ۞
          </div>

          <div>
            {/* Header row: Status badge + Link */}
            <div className="flex items-center justify-between gap-2 mb-3.5">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-[11px] sm:text-xs font-semibold text-emerald-200">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                <MapPin className="w-3 h-3 text-amber-300" />
                <span>الصلاة القادمة • حسب توقيت القاهرة</span>
              </div>

              <div className="flex items-center gap-1 text-[11px] sm:text-xs font-bold text-amber-300 group-hover:underline">
                <span>المواقيت كاملة</span>
                <ChevronLeft className="w-3.5 h-3.5 group-hover:-translate-x-1 transition" />
              </div>
            </div>

            {/* Next Prayer Name and Time */}
            <div className="flex items-center justify-between gap-4 mt-2">
              <div>
                <span className="text-xs sm:text-sm font-semibold text-emerald-300 block mb-0.5">
                  موعد الأذان القادم:
                </span>
                <h2 className="text-2xl sm:text-4xl font-extrabold text-amber-300 font-cairo">
                  صلاة {nextPrayerItem?.name}
                </h2>
              </div>

              <div className="text-left bg-white/10 backdrop-blur-xs px-4 py-2 rounded-2xl border border-white/15">
                <div className="text-[10px] sm:text-xs text-emerald-200">وقت الأذان</div>
                <div className="text-lg sm:text-2xl font-bold font-mono text-white">
                  {nextPrayerItem?.time}
                </div>
              </div>
            </div>

            {/* Countdown Badge: How many hours/minutes are left */}
            <div className="mt-4 p-3.5 sm:p-4 rounded-xl sm:rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-400 text-emerald-950 flex items-center justify-center shrink-0 shadow-xs">
                  <Clock className="w-5 h-5 animate-spin-slow" />
                </div>
                <div>
                  <div className="text-[10px] sm:text-xs text-emerald-200 font-medium">الوقت المتبقي للأذان:</div>
                  <div className="text-sm sm:text-base font-extrabold text-white">
                    {formatRemainingText(countdownSeconds)}
                  </div>
                </div>
              </div>

              {/* Digital Ticker */}
              <div className="px-3 py-1.5 rounded-xl bg-emerald-950/70 border border-emerald-500/40 font-mono text-sm sm:text-base font-bold text-amber-300 tracking-wider">
                {formatDigitalCountdown(countdownSeconds)}
              </div>
            </div>

            {/* Direct Adhan Play/Stop Button on Home Page */}
            <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2.5">
              <button
                id="btn-home-play-adhan"
                type="button"
                onClick={handleToggleAdhan}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition shadow-md active:scale-95 ${
                  isPlayingAdhan
                    ? 'bg-rose-600 hover:bg-rose-700 text-white animate-pulse'
                    : 'bg-amber-400 hover:bg-amber-300 text-emerald-950 font-black'
                }`}
              >
                {isPlayingAdhan ? (
                  <>
                    <VolumeX className="w-4 h-4" />
                    <span>إيقاف صوت الأذان ⏹️</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-4 h-4 animate-bounce" />
                    <span>تشغيل صوت الأذان الآن 🔊</span>
                  </>
                )}
              </button>

              <span className="text-[11px] text-emerald-200">
                {isPlayingAdhan ? '🔊 الأذان يعمل الآن...' : 'اضغط لسماع الأذان فوراً'}
              </span>
            </div>
          </div>

          {/* Quick Footer Action */}
          <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-xs text-emerald-200">
            <span className="flex items-center gap-1.5 text-[11px] sm:text-xs">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>صوت الأذان يعمل تلقائياً وقت الصلاة 🔊</span>
            </span>
            <span className="font-bold text-amber-300 text-[11px] sm:text-xs group-hover:translate-x-1 transition">
              اضغط لفتح جدول الصلوات ⬅️
            </span>
          </div>
        </div>

        {/* B. COMPACT MEMORIAL DUAA CARD (مربع أصغر ومدمج للدعاء لمحمد رمضان) */}
        <div
          id="home-compact-memorial-card"
          className="lg:col-span-5 rounded-2xl sm:rounded-3xl bg-white dark:bg-stone-900 p-5 sm:p-6 shadow-md border border-stone-200/80 dark:border-stone-800 flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-300/40">
                <Sparkles className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                <span>صدقة جارية مستمرة 🤍</span>
              </span>

              <span className="text-[11px] text-stone-500 font-mono">
                {ameenCount.toLocaleString()} دعوة
              </span>
            </div>

            <h3 className="text-base sm:text-lg font-bold text-stone-900 dark:text-stone-100 font-cairo mb-2">
              دعاء للمرحوم محمد رمضان محمد مطر
            </h3>

            <p className="font-amiri text-sm sm:text-base text-stone-700 dark:text-stone-300 leading-relaxed bg-[#fbf9f4] dark:bg-stone-800/60 p-3.5 rounded-2xl border border-stone-200/60 dark:border-stone-700/60">
              "اللهم اغفر لمحمد رمضان محمد مطر وارحمه رحمة واسعة، وعافه واعف عنه، واجعل قبره روضة من رياض الجنة، واجعل هذا الموقع صدقة جارية في ميزان حسناته."
            </p>
          </div>

          <div className="mt-4 pt-3 border-t border-stone-100 dark:border-stone-800 flex items-center justify-between gap-3">
            <button
              id="btn-hero-ameen"
              onClick={handleAmeenClick}
              className={`flex-1 inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold transition active:scale-95 shadow-xs ${
                hasClickedAmeen
                  ? 'bg-emerald-700 text-white shadow-emerald-700/20'
                  : 'bg-amber-400 hover:bg-amber-300 text-stone-950 shadow-amber-400/20'
              }`}
            >
              <Heart className={`w-4 h-4 ${hasClickedAmeen ? 'fill-white' : 'fill-stone-950'}`} />
              <span>{hasClickedAmeen ? 'تقبل الله دعاءك 🤍' : 'قل: آمين للمرحوم 🤍'}</span>
            </button>

            <button
              onClick={() => setActiveTab('duaa')}
              className="px-3 py-2.5 rounded-xl border border-stone-200 dark:border-stone-700 text-xs font-bold text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 transition"
              title="صفحة الأدعية الكاملة"
            >
              المزيد من الأدعية
            </button>
          </div>
        </div>
      </div>

      {/* 2. CONTINUE READING BOOKMARK & QUICK ACTIONS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-4">
        
        {/* Continue Reading Bookmark Widget */}
        <div
          onClick={() => setActiveTab('quran')}
          className="cursor-pointer group rounded-2xl sm:rounded-3xl bg-white dark:bg-stone-900 p-4 sm:p-5 border border-stone-200/80 dark:border-stone-800 shadow-xs hover:border-emerald-500 hover:shadow-md transition flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-amber-100 dark:bg-amber-950/70 text-amber-700 dark:text-amber-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition">
              <BookOpen className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div>
              <div className="text-[11px] text-stone-500 font-medium">مصحف الذكر الحكيم</div>
              <div className="text-sm sm:text-base font-bold text-stone-900 dark:text-stone-100 font-cairo">
                {bookmark ? `سورة ${bookmark.surahName}` : 'المصحف الشريف'}
              </div>
              <div className="text-[11px] text-stone-400">
                {bookmark ? `متابعة من صفحة ${bookmark.pageNumber}` : 'قراءة وتدبر بالرسم العثماني'}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1 text-xs font-bold text-emerald-700 dark:text-emerald-400">
            <span>فتح المصحف</span>
            <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition" />
          </div>
        </div>

        {/* Quick Duaa & Radio shortcut */}
        <div
          onClick={() => setActiveTab('tawashih')}
          className="cursor-pointer group rounded-2xl sm:rounded-3xl bg-white dark:bg-stone-900 p-4 sm:p-5 border border-stone-200/80 dark:border-stone-800 shadow-xs hover:border-emerald-500 hover:shadow-md transition flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-teal-100 dark:bg-teal-950 text-teal-700 dark:text-teal-400 flex items-center justify-center shrink-0 group-hover:scale-105 transition">
              <Radio className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div>
              <div className="text-[11px] text-stone-500 font-medium">النفحات الإيمانية</div>
              <div className="text-sm sm:text-base font-bold text-stone-900 dark:text-stone-100 font-cairo">
                إذاعة القرآن والتواشيح
              </div>
              <div className="text-[11px] text-stone-400">
                النقشبندي وطوبار وتلاوات خاشعة
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1 text-xs font-bold text-teal-700 dark:text-teal-400">
            <span>استماع</span>
            <ChevronLeft className="w-4 h-4 group-hover:-translate-x-1 transition" />
          </div>
        </div>
      </div>

      {/* 3. CORE MODULES GRID - 2 columns on mobile, 3 columns on tablet/desktop */}
      <div>
        <div className="flex items-center justify-between mb-3 sm:mb-4">
          <h3 className="text-base sm:text-xl font-bold text-stone-900 dark:text-stone-100 font-cairo">
            أقسام الموقع وروضات الإيمان
          </h3>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 sm:gap-4">
          
          {/* Quran */}
          <div
            id="home-card-quran"
            onClick={() => setActiveTab('quran')}
            className="group cursor-pointer p-3.5 sm:p-6 rounded-2xl sm:rounded-3xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 hover:border-emerald-500 shadow-xs hover:shadow-lg transition flex flex-col justify-between"
          >
            <div>
              <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 flex items-center justify-center mb-2.5 sm:mb-4 group-hover:bg-emerald-700 group-hover:text-white transition">
                <BookOpen className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <h4 className="text-xs sm:text-base font-bold text-stone-900 dark:text-stone-100 font-cairo mb-0.5 sm:mb-1">
                القرآن الكريم كاملاً
              </h4>
              <p className="text-[10px] sm:text-xs text-stone-500 leading-relaxed line-clamp-2 sm:line-clamp-none">
                فهرس بـ 4 أعمدة، تقليب صفحات، وتلاوة بأعذب الأصوات.
              </p>
            </div>
            <div className="mt-2.5 sm:mt-4 pt-2 sm:pt-3 border-t border-stone-100 dark:border-stone-800 text-[10px] sm:text-xs font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
              <span>تصفح السور</span>
              <ChevronLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </div>
          </div>

          {/* Adhkar */}
          <div
            id="home-card-adhkar"
            onClick={() => setActiveTab('adhkar')}
            className="group cursor-pointer p-3.5 sm:p-6 rounded-2xl sm:rounded-3xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 hover:border-emerald-500 shadow-xs hover:shadow-lg transition flex flex-col justify-between"
          >
            <div>
              <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-teal-100 dark:bg-teal-950 text-teal-700 dark:text-teal-400 flex items-center justify-center mb-2.5 sm:mb-4 group-hover:bg-teal-700 group-hover:text-white transition">
                <Heart className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <h4 className="text-xs sm:text-base font-bold text-stone-900 dark:text-stone-100 font-cairo mb-0.5 sm:mb-1">
                الأذكار والرقية
              </h4>
              <p className="text-[10px] sm:text-xs text-stone-500 leading-relaxed line-clamp-2 sm:line-clamp-none">
                أذكار الصباح والمساء والرقية الشرعية مع عداد تسبيح.
              </p>
            </div>
            <div className="mt-2.5 sm:mt-4 pt-2 sm:pt-3 border-t border-stone-100 dark:border-stone-800 text-[10px] sm:text-xs font-bold text-teal-700 dark:text-teal-400 flex items-center gap-1">
              <span>فتح الأذكار</span>
              <ChevronLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </div>
          </div>

          {/* Tawashih & Ibtihalat */}
          <div
            id="home-card-tawashih"
            onClick={() => setActiveTab('tawashih')}
            className="group cursor-pointer p-3.5 sm:p-6 rounded-2xl sm:rounded-3xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 hover:border-emerald-500 shadow-xs hover:shadow-lg transition flex flex-col justify-between"
          >
            <div>
              <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-400 flex items-center justify-center mb-2.5 sm:mb-4 group-hover:bg-amber-600 group-hover:text-white transition">
                <Radio className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <h4 className="text-xs sm:text-base font-bold text-stone-900 dark:text-stone-100 font-cairo mb-0.5 sm:mb-1">
                التواشيح والابتهالات
              </h4>
              <p className="text-[10px] sm:text-xs text-stone-500 leading-relaxed line-clamp-2 sm:line-clamp-none">
                روائع النقشبندي وطوبار والفشني وعمران بالصوت والكلمات.
              </p>
            </div>
            <div className="mt-2.5 sm:mt-4 pt-2 sm:pt-3 border-t border-stone-100 dark:border-stone-800 text-[10px] sm:text-xs font-bold text-amber-700 dark:text-amber-400 flex items-center gap-1">
              <span>استماع للتواشيح</span>
              <ChevronLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </div>
          </div>

          {/* Tasbeeh */}
          <div
            id="home-card-tasbeeh"
            onClick={() => setActiveTab('tasbeeh')}
            className="group cursor-pointer p-3.5 sm:p-6 rounded-2xl sm:rounded-3xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 hover:border-emerald-500 shadow-xs hover:shadow-lg transition flex flex-col justify-between"
          >
            <div>
              <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-400 flex items-center justify-center mb-2.5 sm:mb-4 group-hover:bg-emerald-600 group-hover:text-white transition">
                <Disc3 className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <h4 className="text-xs sm:text-base font-bold text-stone-900 dark:text-stone-100 font-cairo mb-0.5 sm:mb-1">
                السبحة الإلكترونية
              </h4>
              <p className="text-[10px] sm:text-xs text-stone-500 leading-relaxed line-clamp-2 sm:line-clamp-none">
                عداد تسبيح رقمي مع اهتزاز وصوت، بالدعاء لمحمد رمضان.
              </p>
            </div>
            <div className="mt-2.5 sm:mt-4 pt-2 sm:pt-3 border-t border-stone-100 dark:border-stone-800 text-[10px] sm:text-xs font-bold text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
              <span>ابدأ التسبيح</span>
              <ChevronLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </div>
          </div>

          {/* Qibla */}
          <div
            id="home-card-qibla"
            onClick={() => setActiveTab('qibla')}
            className="group cursor-pointer p-3.5 sm:p-6 rounded-2xl sm:rounded-3xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 hover:border-emerald-500 shadow-xs hover:shadow-lg transition flex flex-col justify-between"
          >
            <div>
              <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-400 flex items-center justify-center mb-2.5 sm:mb-4 group-hover:bg-blue-700 group-hover:text-white transition">
                <Compass className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <h4 className="text-xs sm:text-base font-bold text-stone-900 dark:text-stone-100 font-cairo mb-0.5 sm:mb-1">
                اتجاه القبلة
              </h4>
              <p className="text-[10px] sm:text-xs text-stone-500 leading-relaxed line-clamp-2 sm:line-clamp-none">
                بوصلة تفاعلية بحساس الهاتف مع حساب المسافة للكعبة.
              </p>
            </div>
            <div className="mt-2.5 sm:mt-4 pt-2 sm:pt-3 border-t border-stone-100 dark:border-stone-800 text-[10px] sm:text-xs font-bold text-blue-700 dark:text-blue-400 flex items-center gap-1">
              <span>تحديد القبلة</span>
              <ChevronLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </div>
          </div>

          {/* Duaa For Mohamed */}
          <div
            id="home-card-duaa"
            onClick={() => setActiveTab('duaa')}
            className="group cursor-pointer p-3.5 sm:p-6 rounded-2xl sm:rounded-3xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 hover:border-emerald-500 shadow-xs hover:shadow-lg transition flex flex-col justify-between"
          >
            <div>
              <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-400 flex items-center justify-center mb-2.5 sm:mb-4 group-hover:bg-rose-700 group-hover:text-white transition">
                <Flame className="w-5 h-5 sm:w-6 sm:h-6" />
              </div>
              <h4 className="text-xs sm:text-base font-bold text-stone-900 dark:text-stone-100 font-cairo mb-0.5 sm:mb-1">
                ادعوا له (محمد رمضان)
              </h4>
              <p className="text-[10px] sm:text-xs text-stone-500 leading-relaxed line-clamp-2 sm:line-clamp-none">
                صيغ دعاء مباركة للمرحوم محمد رمضان مع مشاركة فورية.
              </p>
            </div>
            <div className="mt-2.5 sm:mt-4 pt-2 sm:pt-3 border-t border-stone-100 dark:border-stone-800 text-[10px] sm:text-xs font-bold text-rose-700 dark:text-rose-400 flex items-center gap-1">
              <span>عرض الأدعية</span>
              <ChevronLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </div>
          </div>

          {/* Donation Card */}
          <div
            id="home-card-donate"
            onClick={onOpenDonation}
            className="group cursor-pointer p-3.5 sm:p-6 rounded-2xl sm:rounded-3xl bg-gradient-to-br from-amber-500/10 via-amber-600/10 to-amber-700/10 dark:from-amber-950/40 dark:to-stone-900 border-2 border-amber-500/40 shadow-xs hover:shadow-lg transition flex flex-col justify-between col-span-2 sm:col-span-1"
          >
            <div>
              <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-amber-500 text-white flex items-center justify-center mb-2.5 sm:mb-4 group-hover:scale-105 transition shadow-md shadow-amber-500/20">
                <Heart className="w-5 h-5 sm:w-6 sm:h-6 fill-white" />
              </div>
              <h4 className="text-xs sm:text-base font-bold text-stone-900 dark:text-stone-100 font-cairo mb-0.5 sm:mb-1">
                تبرع - صدقة جارية
              </h4>
              <p className="text-[10px] sm:text-xs text-stone-600 dark:text-stone-400 leading-relaxed">
                شراء وتوزيع مصاحف بالمساجد عبر فودافون كاش وإنستاباي صدقة جارية على روحه.
              </p>
            </div>
            <div className="mt-2.5 sm:mt-4 pt-2 sm:pt-3 border-t border-amber-200 dark:border-amber-800 text-[10px] sm:text-xs font-bold text-amber-700 dark:text-amber-400 flex items-center gap-1">
              <span>تفاصيل ورقم التحويل</span>
              <ChevronLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </div>
          </div>
        </div>
      </div>

      {/* 4. NOTIFICATION ENABLER CARD (If permission not granted yet) */}
      {!hasNotif && (
        <div className="rounded-3xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
              <Bell className="w-6 h-6" />
            </div>
            <div>
              <h4 className="text-sm sm:text-base font-bold text-emerald-950 dark:text-emerald-100 font-cairo">
                فعّل إشعارات الدعاء للمرحوم محمد رمضان
              </h4>
              <p className="text-xs text-emerald-800 dark:text-emerald-300 mt-0.5">
                تصلك تذكيرات دورية بالدعاء ومواعيد الأذان مباشرة حتى عند إغلاق المتصفح
              </p>
            </div>
          </div>

          <button
            id="btn-home-enable-notif"
            onClick={handleEnableNotifications}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs shadow-md transition active:scale-95 shrink-0"
          >
            تفعيل الإشعارات الآن 🤍
          </button>
        </div>
      )}
    </div>
  );
};
