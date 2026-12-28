import React, { useState, useEffect, useRef } from 'react';
import { calculatePrayerTimes, CITIES_LIST, CityOption } from '../services/prayerService';
import { NotificationService } from '../services/notificationService';
import { AdhanService, ADHAN_VOICES } from '../services/adhanService';
import { PrayerTimeItem, NotificationSettings } from '../types';
import {
  Clock,
  MapPin,
  Compass,
  Bell,
  BellOff,
  Volume2,
  VolumeX,
  Play,
  Pause,
  Sliders,
  Sparkles,
  Check,
  AlertCircle,
  Calendar,
  Smartphone,
  Send,
  HelpCircle,
  Info
} from 'lucide-react';

export const PrayerTimesSection: React.FC = () => {
  // Location coordinates (Default Cairo)
  const [selectedCity, setSelectedCity] = useState<CityOption>(CITIES_LIST[0]);
  const [useLiveGPS, setUseLiveGPS] = useState(false);
  const [coords, setCoords] = useState<{ lat: number; lng: number }>({
    lat: CITIES_LIST[0].lat,
    lng: CITIES_LIST[0].lng,
  });
  const [calcMethod, setCalcMethod] = useState<string>(CITIES_LIST[0].method);

  // Prayer times state
  const [prayers, setPrayers] = useState<PrayerTimeItem[]>([]);
  const [nextPrayer, setNextPrayer] = useState<PrayerTimeItem | null>(null);
  const [countdownSeconds, setCountdownSeconds] = useState<number>(0);

  // Notifications state
  const [notifSettings, setNotifSettings] = useState<NotificationSettings>(NotificationService.getSettings());
  const [hasPermission, setHasPermission] = useState<boolean>(NotificationService.hasPermission());
  const [requestStatus, setRequestStatus] = useState<string>('');
  const [testStatus, setTestStatus] = useState<string>('');
  const [isTesting, setIsTesting] = useState<boolean>(false);
  const isIOSDevice = NotificationService.isIOS();
  const isStandaloneMode = NotificationService.isStandalone();

  // Adhan Audio player state via AdhanService
  const [isPlayingAdhan, setIsPlayingAdhan] = useState<boolean>(() => AdhanService.isPlaying());
  const [autoPlayAdhan, setAutoPlayAdhan] = useState<boolean>(() => AdhanService.isAutoPlayEnabled());
  const [selectedVoiceId, setSelectedVoiceId] = useState<string>(() => AdhanService.getSelectedVoiceId());

  // Listen to Adhan service state changes
  useEffect(() => {
    const unsub = AdhanService.subscribe((event) => {
      setIsPlayingAdhan(event.type === 'started');
    });
    return () => unsub();
  }, []);

  // Format Dates: Hijri and Gregorian
  const getFormattedDates = () => {
    const now = new Date();
    
    // Gregorian Date in Arabic
    const gregorian = new Intl.DateTimeFormat('ar-EG', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }).format(now);

    // Hijri Date in Arabic
    let hijri = '';
    try {
      hijri = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      }).format(now);
    } catch {
      try {
        hijri = new Intl.DateTimeFormat('ar-SA-u-ca-islamic', {
          day: 'numeric',
          month: 'long',
          year: 'numeric'
        }).format(now);
      } catch {
        hijri = '';
      }
    }

    return { gregorian, hijri };
  };

  const dates = getFormattedDates();

  // Test Notification Handler
  const handleTestNotification = async () => {
    setIsTesting(true);
    setTestStatus('جارِ إرسال إشعار تجريبي...');
    try {
      if (!hasPermission) {
        const res = await NotificationService.requestPermission();
        if (res !== 'granted') {
          setTestStatus('⚠️ لم يتم منح إذن الإشعارات بعد. يرجى تفعيل الإشعارات أولاً.');
          setIsTesting(false);
          return;
        }
        setHasPermission(true);
      }

      const ok = await NotificationService.testNotification();
      if (ok) {
        setTestStatus('✅ تم إرسال الإشعار بنجاح! إذا لم يظهر، تأكد من إعدادات الآيفون: الإعدادات > الإشعارات > تطبيق القرآن والذكر.');
      } else {
        setTestStatus('⚠️ تعذر إرسال الإشعار. تأكد من إتاحة الإشعارات لهذا التطبيق في إعدادات النظام.');
      }
    } catch {
      setTestStatus('⚠️ حدث خطأ أثناء إرسال الإشعار التجريبي.');
    } finally {
      setIsTesting(false);
    }
  };

  // Request GPS
  const handleRequestGPS = () => {
    if (!navigator.geolocation) {
      alert('المتصفح لا يدعم تحديد الموقع الجغرافي');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setCoords({ lat: latitude, lng: longitude });
        setUseLiveGPS(true);
      },
      (err) => {
        console.warn('Geolocation error', err);
        alert('تعذر الوصول للموقع الجغرافي. يمكنك اختيار مدينتك يدوياً من القائمة.');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  // Recalculate prayers
  useEffect(() => {
    const res = calculatePrayerTimes(coords.lat, coords.lng, new Date(), calcMethod);
    setPrayers(res.prayers);
    setNextPrayer(res.nextPrayer);
    setCountdownSeconds(res.timeRemainingSeconds);
  }, [coords, calcMethod]);

  // Countdown timer ticker
  useEffect(() => {
    const timer = setInterval(() => {
      setCountdownSeconds(prev => {
        if (prev <= 1) {
          // Recalculate when reaching 0
          const res = calculatePrayerTimes(coords.lat, coords.lng, new Date(), calcMethod);
          setPrayers(res.prayers);
          setNextPrayer(res.nextPrayer);
          return res.timeRemainingSeconds;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [coords, calcMethod]);

  // Format countdown string HH:MM:SS
  const formatCountdown = (totalSec: number) => {
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  // Handle city selection
  const handleCityChange = (cityName: string) => {
    const found = CITIES_LIST.find(c => c.name === cityName);
    if (found) {
      setSelectedCity(found);
      setCoords({ lat: found.lat, lng: found.lng });
      setCalcMethod(found.method);
      setUseLiveGPS(false);
    }
  };

  // Request Push Notification Permission
  const handleRequestNotifPermission = async () => {
    setRequestStatus('جاري الطلب...');
    const res = await NotificationService.requestPermission();
    if (res === 'granted') {
      setHasPermission(true);
      setRequestStatus('تم تفعيل الإشعارات بنجاح!');
    } else {
      setHasPermission(false);
      setRequestStatus('تم رفض الإذن من المتصفح.');
    }
  };

  const handleUpdateInterval = (hours: number) => {
    const updated = { ...notifSettings, duaaIntervalHours: hours };
    setNotifSettings(updated);
    NotificationService.saveSettings(updated);
  };

  // Toggle Adhan Audio playback (Manual test / stop)
  const toggleAdhanAudio = () => {
    if (isPlayingAdhan) {
      AdhanService.stopAdhan();
    } else {
      AdhanService.playAdhan(nextPrayer?.name || 'الصلاة', selectedVoiceId);
    }
  };

  // Toggle Auto-Play Adhan at Prayer Times (iOS & Android)
  const handleToggleAutoPlayAdhan = () => {
    const nextVal = !autoPlayAdhan;
    setAutoPlayAdhan(nextVal);
    AdhanService.setAutoPlayEnabled(nextVal);
  };

  // Select Adhan Voice
  const handleSelectVoice = (voiceId: string) => {
    setSelectedVoiceId(voiceId);
    AdhanService.setSelectedVoiceId(voiceId);
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 pb-20 space-y-8">
      
      {/* 1. NEXT PRAYER & COUNTDOWN HERO */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-900 via-teal-900 to-emerald-950 text-white p-7 sm:p-10 shadow-xl border border-emerald-700/50">
        
        {/* Background glow & badges */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-xs border border-white/20 text-xs font-semibold text-emerald-200">
            <MapPin className="w-3.5 h-3.5 text-amber-300" />
            <span>{useLiveGPS ? 'موقعك المباشر عبر GPS' : `${selectedCity.name}، ${selectedCity.country}`}</span>
          </div>

          <button
            onClick={toggleAdhanAudio}
            className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold transition shadow-md ${
              isPlayingAdhan
                ? 'bg-amber-400 text-stone-900 animate-pulse'
                : 'bg-white/15 hover:bg-white/25 text-white'
            }`}
          >
            {isPlayingAdhan ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isPlayingAdhan ? 'إيقاف صوت الأذان' : 'تجربة صوت الأذان'}</span>
          </button>
        </div>

        {/* Big Next Prayer Display */}
        <div className="text-center py-4">
          <span className="text-xs sm:text-sm font-semibold text-emerald-200 tracking-wider">
            الصلاة القادمة
          </span>
          <h2 className="text-4xl sm:text-5xl font-extrabold text-amber-300 font-cairo mt-1 mb-3">
            صلاة {nextPrayer?.name}
          </h2>
          <div className="text-sm font-medium text-emerald-100">
            موعد الأذان: <strong className="text-white text-base">{nextPrayer?.time}</strong>
          </div>

          {/* Hijri & Gregorian Dates right above countdown box */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2 sm:gap-3">
            {dates.hijri && (
              <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-amber-400/20 border border-amber-300/40 text-amber-200 text-xs sm:text-sm font-bold shadow-xs">
                <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                <span>التاريخ الهجري: {dates.hijri}</span>
              </div>
            )}
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white/10 border border-white/20 text-emerald-100 text-xs sm:text-sm font-medium shadow-xs">
              <Calendar className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
              <span>التاريخ الميلادي: {dates.gregorian}</span>
            </div>
          </div>

          {/* Live countdown */}
          <div className="mt-4 inline-block rounded-2xl bg-black/30 backdrop-blur-md px-6 py-3 border border-white/10 shadow-inner">
            <div className="text-[11px] text-emerald-300 font-medium mb-0.5">الوقت المتبقي للأذان</div>
            <div className="text-2xl sm:text-3xl font-mono font-bold tracking-widest text-white" dir="ltr">
              {formatCountdown(countdownSeconds)}
            </div>
          </div>
        </div>
      </div>

      {/* 2. PRAYER TIMES 5+1 CARDS ROW */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {prayers.map((prayer) => (
          <div
            key={prayer.nameEn}
            className={`rounded-2xl p-4 text-center border transition duration-200 ${
              prayer.isNext
                ? 'bg-emerald-700 text-white border-emerald-600 shadow-md scale-102'
                : prayer.isCurrent
                ? 'bg-amber-50 dark:bg-amber-950/40 text-stone-900 dark:text-stone-100 border-amber-300 dark:border-amber-800'
                : 'bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 border-stone-200/80 dark:border-stone-800'
            }`}
          >
            <div className={`text-xs font-semibold mb-1 ${prayer.isNext ? 'text-emerald-100' : 'text-stone-500'}`}>
              {prayer.name}
            </div>
            <div className="text-lg sm:text-xl font-bold font-mono tracking-tight">
              {prayer.time}
            </div>
            {prayer.isNext && (
              <span className="inline-block mt-2 px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-400 text-stone-950">
                القادمة
              </span>
            )}
          </div>
        ))}
      </div>

      {/* 3. CITY SELECTION & GPS CONTROLS */}
      <div className="bg-white dark:bg-stone-900 p-6 rounded-3xl border border-stone-200/80 dark:border-stone-800 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-stone-900 dark:text-stone-100 font-cairo flex items-center gap-2">
            <Sliders className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
            <span>ضبط الموقع وطريقة الحساب</span>
          </h3>

          <button
            id="btn-use-gps"
            onClick={handleRequestGPS}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-200 transition"
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>تحديد موقعي التلقائي (GPS)</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-stone-600 dark:text-stone-400 mb-1.5">
              اختيار المدينة يدوياً:
            </label>
            <select
              value={selectedCity.name}
              onChange={(e) => handleCityChange(e.target.value)}
              className="w-full p-2.5 rounded-xl bg-stone-100 dark:bg-stone-800 text-xs sm:text-sm font-semibold text-stone-900 dark:text-stone-100 border border-stone-200 dark:border-stone-700 outline-none cursor-pointer"
            >
              {CITIES_LIST.map((city) => (
                <option key={city.name} value={city.name}>
                  {city.name} ({city.country})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-600 dark:text-stone-400 mb-1.5">
              طريقة الحساب الفلكي:
            </label>
            <select
              value={calcMethod}
              onChange={(e) => setCalcMethod(e.target.value)}
              className="w-full p-2.5 rounded-xl bg-stone-100 dark:bg-stone-800 text-xs sm:text-sm font-semibold text-stone-900 dark:text-stone-100 border border-stone-200 dark:border-stone-700 outline-none cursor-pointer"
            >
              <option value="Egyptian">الهيئة المصرية العامة للمساحة (مصر)</option>
              <option value="UmmAlQura">جامعة أم القرى بمكة المكرمة (السعودية والخليج)</option>
              <option value="MuslimWorldLeague">رابطة العالم الإسلامي (أوروبا وبلاد الشام)</option>
              <option value="Dubai">دائرة الشؤون الإسلامية بدبي</option>
              <option value="NorthAmerica">الاتحاد الإسلامي لأمريكا الشمالية (ISNA)</option>
              <option value="Karachi">جامعة العلوم الإسلامية بكراتشي</option>
            </select>
          </div>
        </div>
      </div>

      {/* 3.5 AUTOMATIC ADHAN AUDIO SETTINGS (إعدادات صوت الأذان التلقائي للآيفون والأندرويد) */}
      <div className="bg-white dark:bg-stone-900 p-6 sm:p-7 rounded-3xl border border-stone-200/80 dark:border-stone-800 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-400 flex items-center justify-center shrink-0">
              <Volume2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-stone-900 dark:text-stone-100 font-cairo">
                  صوت الأذان التلقائي عند دخول الوقت
                </h3>
                <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300">
                  <Check className="w-3 h-3" />
                  iOS & Android
                </span>
              </div>
              <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                تشغيل صوت الأذان كاملاً تلقائياً مع ظهور شاشة الصلاة والدعاء
              </p>
            </div>
          </div>

          {/* Toggle Switch */}
          <button
            id="toggle-auto-adhan"
            onClick={handleToggleAutoPlayAdhan}
            className={`flex items-center gap-3 px-4 py-2 rounded-2xl text-xs font-bold border transition self-start sm:self-auto shadow-xs active:scale-95 ${
              autoPlayAdhan
                ? 'bg-emerald-700 text-white border-emerald-600'
                : 'bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400 border-stone-300 dark:border-stone-700'
            }`}
          >
            <span>{autoPlayAdhan ? 'الأذان التلقائي: مفعّل 🔊' : 'الأذان التلقائي: متوقف 🔇'}</span>
            <div
              className={`w-9 h-5 rounded-full flex items-center p-0.5 transition duration-200 ${
                autoPlayAdhan ? 'bg-white justify-end' : 'bg-stone-300 dark:bg-stone-600 justify-start'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full shadow-md ${
                  autoPlayAdhan ? 'bg-emerald-700' : 'bg-white'
                }`}
              />
            </div>
          </button>
        </div>

        {/* Adhan Voice Selector */}
        <div className="space-y-2 pt-2 border-t border-stone-100 dark:border-stone-800">
          <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300">
            اختيار صوت المؤذن:
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {ADHAN_VOICES.map((v) => (
              <button
                key={v.id}
                onClick={() => handleSelectVoice(v.id)}
                className={`flex items-center justify-between p-3 rounded-2xl border text-xs font-bold transition text-right ${
                  selectedVoiceId === v.id
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200 border-emerald-500 shadow-xs'
                    : 'bg-stone-50 dark:bg-stone-800/60 text-stone-700 dark:text-stone-300 border-stone-200 dark:border-stone-700 hover:border-emerald-300'
                }`}
              >
                <span>{v.name}</span>
                {selectedVoiceId === v.id && (
                  <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Test Adhan and System Compatibility Notes */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/60">
          <div className="flex items-start gap-2 text-xs text-amber-900 dark:text-amber-200">
            <Smartphone className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
            <div className="leading-relaxed">
              <span className="font-bold">ملاحظة لهواتف الآيفون (iOS) والأندرويد:</span> تأكد من إيقاف وضع الصامت (Silent Mode) بهاتفك ورفع صوت الوسائط والنغمات لسماع الأذان بوضوح عند دخول الوقت.
            </div>
          </div>

          <button
            id="btn-test-adhan-audio"
            onClick={toggleAdhanAudio}
            className={`w-full sm:w-auto shrink-0 inline-flex items-center justify-center gap-2 py-2.5 px-5 rounded-xl text-xs font-bold transition shadow-sm active:scale-95 ${
              isPlayingAdhan
                ? 'bg-rose-600 hover:bg-rose-700 text-white animate-pulse'
                : 'bg-amber-500 hover:bg-amber-600 text-stone-950'
            }`}
          >
            {isPlayingAdhan ? (
              <>
                <VolumeX className="w-4 h-4" />
                <span>إيقاف الأذان ⏹️</span>
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4" />
                <span>تجربة صوت الأذان الآن 🔊</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* 4. WEB PUSH NOTIFICATIONS & DUAA SCHEDULER SETTINGS (إعدادات إشعارات الدعاء والأذان) */}
      <div className="bg-white dark:bg-stone-900 p-6 sm:p-7 rounded-3xl border border-stone-200/80 dark:border-stone-800 shadow-sm space-y-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 flex items-center justify-center">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-stone-900 dark:text-stone-100 font-cairo">
                إشعارات التذكير بالدعاء والأذان
              </h3>
              <p className="text-xs text-stone-500">
                تصلك تذكيرات بالدعاء لمحمد رمضان محمد مطر رحمه الله ومواعيد الأذان
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {!hasPermission ? (
              <button
                id="btn-enable-notifications"
                onClick={handleRequestNotifPermission}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-700 hover:bg-emerald-800 text-white shadow-md transition active:scale-95"
              >
                تفعيل الإشعارات
              </button>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-emerald-50 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800">
                <Check className="w-3.5 h-3.5" />
                الإشعارات مفعّلة
              </span>
            )}

            <button
              id="btn-test-notification"
              onClick={handleTestNotification}
              disabled={isTesting}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-amber-500/10 hover:bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-700 transition active:scale-95 disabled:opacity-50"
              title="إرسال إشعار تجريبي فوري لهاتفك"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{isTesting ? 'جارِ الإرسال...' : 'تجربة إشعار فوري 🔔'}</span>
            </button>
          </div>
        </div>

        {requestStatus && (
          <div className="p-3 rounded-xl bg-stone-100 dark:bg-stone-800 text-xs text-stone-700 dark:text-stone-300">
            {requestStatus}
          </div>
        )}

        {testStatus && (
          <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2">
            <Info className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
            <span>{testStatus}</span>
          </div>
        )}

        {/* Special iOS Guidance Card */}
        {isIOSDevice && (
          <div className="p-4 rounded-2xl bg-sky-50/80 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800 space-y-2 text-xs text-sky-950 dark:text-sky-200">
            <div className="flex items-center gap-2 font-bold text-sky-900 dark:text-sky-100">
              <Smartphone className="w-4 h-4 text-sky-600" />
              <span>تعليمات هامة لمستخدمي الآيفون (iOS):</span>
            </div>
            <p className="leading-relaxed text-sky-800 dark:text-sky-300">
              شركة Apple تشترط الخطوات التالية لظهور الإشعارات على أجهزة الآيفون:
            </p>
            <ol className="list-decimal list-inside space-y-1 pr-2 text-sky-900 dark:text-sky-200 font-medium">
              <li>
                <strong>إضافة التطبيق للشاشة الرئيسية:</strong> اضغط على زر المشاركة (Share) في Safari ⬅️ اختر "إضافة إلى الصفحة الرئيسية" (Add to Home Screen).
              </li>
              <li>
                <strong>افتح التطبيق من الشاشة الرئيسية:</strong> واضغط زر "تفعيل الإشعارات" بالأعلى.
              </li>
              <li>
                <strong>إعدادات الآيفون:</strong> اذهب إلى تطبيق (الإعدادات ⬅️ الإشعارات ⬅️ اختر تطبيق "القرآن والذكر" ⬅️ فعّل السماح بالإشعارات والأصوات).
              </li>
            </ol>
          </div>
        )}

        {/* Interval Selector */}
        <div className="pt-3 border-t border-stone-100 dark:border-stone-800 space-y-3">
          <label className="block text-xs font-semibold text-stone-700 dark:text-stone-300">
            معدل تكرار إشعارات الدعاء للمرحوم طوال اليوم:
          </label>
          <div className="grid grid-cols-3 gap-3">
            {[1, 2, 4].map((hours) => (
              <button
                key={hours}
                onClick={() => handleUpdateInterval(hours)}
                className={`py-2 px-3 rounded-xl text-xs font-bold border transition ${
                  notifSettings.duaaIntervalHours === hours
                    ? 'bg-emerald-700 text-white border-emerald-700'
                    : 'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 border-transparent hover:border-emerald-500'
                }`}
              >
                كل {hours === 1 ? 'ساعة واحدة' : hours === 2 ? 'ساعتين' : `${hours} ساعات`}
              </button>
            ))}
          </div>

          {/* Post Adhan Duaa Info */}
          <div className="p-3.5 rounded-2xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-900 dark:text-emerald-200 flex items-start gap-2.5">
            <Sparkles className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <span>
              <strong>إشعار ما بعد الأذان:</strong> يُرسل إشعار منفصل ومباشر بدعاء للمرحوم محمد رمضان فور دخول وقت كل صلاة.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
