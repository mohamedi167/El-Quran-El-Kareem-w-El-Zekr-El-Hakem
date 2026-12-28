import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Volume2, VolumeX, Pause, Play, Sparkles, Check, X, ShieldCheck } from 'lucide-react';
import { AdhanService } from '../services/adhanService';

export const AdhanModal: React.FC = () => {
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [prayerName, setPrayerName] = useState<string>('الصلاة');
  const [voiceName, setVoiceName] = useState<string>('الشيخ مشاري راشد العفاسي');
  const [isMinimized, setIsMinimized] = useState<boolean>(false);

  useEffect(() => {
    // Subscribe to Adhan service events
    const unsubscribe = AdhanService.subscribe((event) => {
      if (event.type === 'started') {
        setIsPlaying(true);
        if (event.prayerName) setPrayerName(event.prayerName);
        if (event.voiceName) setVoiceName(event.voiceName);
        setIsMinimized(false);
      } else if (event.type === 'stopped' || event.type === 'ended') {
        setIsPlaying(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const handleStopAdhan = () => {
    AdhanService.stopAdhan();
  };

  if (!isPlaying) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 30 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          className="relative w-full max-w-lg overflow-hidden rounded-3xl bg-gradient-to-b from-[#1c2c24] via-[#14231c] to-[#0d1712] text-white p-6 sm:p-8 shadow-2xl border-2 border-emerald-500/40 text-center"
        >
          {/* Top badge */}
          <div className="flex items-center justify-between gap-2 mb-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-400/20 text-amber-300 border border-amber-400/30">
              <Sparkles className="w-3.5 h-3.5 animate-spin" />
              <span>حان الآن وقت الصلاة 🕌</span>
            </span>

            <button
              onClick={handleStopAdhan}
              className="p-1.5 rounded-full text-white/60 hover:text-white hover:bg-white/10 transition"
              title="إغلاق وإيقاف الأذان"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Animated Minaret / Mosque Icon with Audio Pulses */}
          <div className="relative mx-auto my-3 flex h-24 w-24 items-center justify-center rounded-3xl bg-emerald-700/30 border border-emerald-500/40 shadow-inner">
            <Volume2 className="h-12 w-12 text-amber-300 animate-pulse" />
            <div className="absolute inset-0 rounded-3xl border-2 border-amber-300/30 animate-ping pointer-events-none" />
          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold text-amber-300 font-cairo mb-1">
            أذان صلاة {prayerName}
          </h2>

          <p className="text-xs sm:text-sm text-emerald-200 font-medium mb-5">
            {voiceName}
          </p>

          {/* Animated sound wave bars */}
          <div className="flex items-center justify-center gap-1.5 my-4 h-8">
            {[40, 75, 100, 60, 90, 50, 85, 65, 95, 45].map((height, i) => (
              <div
                key={i}
                className="w-1.5 bg-gradient-to-t from-emerald-400 to-amber-300 rounded-full transition-all duration-300 animate-pulse"
                style={{
                  height: `${height}%`,
                  animationDelay: `${i * 100}ms`
                }}
              />
            ))}
          </div>

          {/* Sacred Duaa after Adhan with Memorial blessing */}
          <div className="my-5 p-4 rounded-2xl bg-white/5 border border-emerald-500/20 text-xs sm:text-sm leading-relaxed text-emerald-100 text-right space-y-2">
            <div className="font-bold text-amber-300 text-center text-xs">
              «الدعاء المأثور بعد الأذان»
            </div>
            <p className="text-center font-amiri text-sm sm:text-base text-stone-200">
              «اللَّهُمَّ رَبَّ هَذِهِ الدَّعْوَةِ التَّامَّةِ، وَالصَّلَاةِ الْقَائِمَةِ، آتِ مُحَمَّدًا الْوَسِيلَةَ وَالْفَضِيلَةَ، وَابْعَثْهُ مَقَامًا مَحْمُودًا الَّذِي وَعَدْتَهُ»
            </p>
            <div className="pt-2 border-t border-white/10 text-center font-bold text-emerald-300 text-xs sm:text-sm">
              اللهم اغفر لعبدك <strong>محمد رمضان محمد مطر</strong> وارحمه، واجعل صلاتنا ودعاءنا نوراً ورحمةً تنزل على قبره 🤍
            </div>
          </div>

          {/* Action Button: Stop Audio */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-4">
            <button
              id="btn-stop-playing-adhan"
              onClick={handleStopAdhan}
              className="w-full sm:w-auto flex-1 inline-flex items-center justify-center gap-2 py-3 px-6 rounded-2xl bg-amber-400 hover:bg-amber-300 text-stone-950 font-bold text-sm shadow-lg shadow-amber-400/20 active:scale-95 transition"
            >
              <VolumeX className="w-5 h-5" />
              <span>إيقاف صوت الأذان</span>
            </button>
          </div>

          <div className="mt-4 flex items-center justify-center gap-1.5 text-[11px] text-emerald-300/80">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>نظام الأذان التلقائي يعمل على الآيفون (iOS) والأندرويد (Android)</span>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
