import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { RotateCcw, Volume2, VolumeX, Sparkles, Award, Check, Edit3, Plus, Minus } from 'lucide-react';

interface TasbeehPreset {
  id: string;
  text: string;
  target: number;
}

const TASBEEH_PRESETS: TasbeehPreset[] = [
  { id: '1', text: 'سُبْحَانَ اللَّهِ', target: 33 },
  { id: '2', text: 'الْحَمْدُ لِلَّهِ', target: 33 },
  { id: '3', text: 'لَا إِلَٰهَ إِلَّا اللَّهُ', target: 33 },
  { id: '4', text: 'اللَّهُ أَكْبَرُ', target: 34 },
  { id: '5', text: 'أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ', target: 100 },
  { id: '6', text: 'اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ', target: 100 },
  { id: '7', text: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ سُبْحَانَ اللَّهِ الْعَظِيمِ', target: 100 },
  { id: '8', text: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ الْعَلِيِّ الْعَظِيمِ', target: 100 },
  { id: '9', text: 'اللَّهُمَّ ارْحَمْ مُحَمَّد رَمَضَان وَاغْفِرْ لَهُ', target: 100 },
];

export const TasbeehCounter: React.FC = () => {
  const [selectedPreset, setSelectedPreset] = useState<TasbeehPreset>(TASBEEH_PRESETS[0]);
  const [customTarget, setCustomTarget] = useState<number | null>(null);
  const [isEditingTarget, setIsEditingTarget] = useState<boolean>(false);
  const [tempTarget, setTempTarget] = useState<number>(33);
  const [count, setCount] = useState<number>(0);
  const [cyclesCompleted, setCyclesCompleted] = useState<number>(0);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const [totalLifetime, setTotalLifetime] = useState<number>(() => {
    const s = localStorage.getItem('tasbeeh_lifetime_total');
    return s ? parseInt(s, 10) : 0;
  });

  const effectiveTarget = customTarget || selectedPreset.target;

  const playBeep = () => {
    if (!soundEnabled) return;
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.value = count % effectiveTarget === 0 ? 880 : 540;
      gain.gain.value = 0.05;
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.05);
    } catch (e) {
      // Audio context might be restricted before gesture
    }
  };

  const handleIncrement = () => {
    const nextCount = count + 1;
    const nextLifetime = totalLifetime + 1;

    setCount(nextCount);
    setTotalLifetime(nextLifetime);
    localStorage.setItem('tasbeeh_lifetime_total', nextLifetime.toString());

    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(25);
    }

    playBeep();

    if (nextCount >= effectiveTarget) {
      setCyclesCompleted(prev => prev + 1);
      setCount(0);
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        navigator.vibrate([60, 50, 60]);
      }
    }
  };

  const handleReset = () => {
    if (confirm('هل تريد تصفير عداد التسبيح الحالي؟')) {
      setCount(0);
    }
  };

  const progressPct = Math.min(100, Math.round((count / effectiveTarget) * 100));

  return (
    <div className="w-full max-w-2xl mx-auto px-4 sm:px-6 py-6 pb-20 space-y-8">
      
      <div className="text-center">
        <span className="inline-block px-3 py-1 rounded-full text-xs font-bold text-emerald-800 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-950 mb-2">
          السبحة الإلكترونية المباركة
        </span>
        <h2 className="text-2xl sm:text-3xl font-bold text-stone-900 dark:text-stone-100 font-cairo">
          اذكر الله في كل حين
        </h2>
      </div>

      {/* Preset Dhikr Selector */}
      <div className="bg-white dark:bg-stone-900 p-4 rounded-3xl border border-stone-200/80 dark:border-stone-800 shadow-sm">
        <label className="block text-xs font-semibold text-stone-600 dark:text-stone-400 mb-2">
          اختر صيغة الذكر:
        </label>
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
          {TASBEEH_PRESETS.map((preset) => (
            <button
              key={preset.id}
              onClick={() => {
                setSelectedPreset(preset);
                setCustomTarget(null);
                setCount(0);
              }}
              className={`shrink-0 px-4 py-2 rounded-2xl text-xs font-bold transition ${
                selectedPreset.id === preset.id && !customTarget
                  ? 'bg-emerald-700 text-white shadow-sm'
                  : 'bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 hover:bg-stone-200'
              }`}
            >
              {preset.text} ({preset.target})
            </button>
          ))}
        </div>
      </div>

      {/* Target Editor Bar */}
      <div className="flex items-center justify-between px-4 py-2.5 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-xs">
        <div className="flex items-center gap-2">
          <span className="text-stone-500">العدد المطلوب للدورة:</span>
          <strong className="font-mono text-sm text-emerald-700 dark:text-emerald-400">
            {effectiveTarget} مرة
          </strong>
          {customTarget && (
            <span className="text-[10px] text-amber-600 font-semibold">(مُعدّل)</span>
          )}
        </div>

        <button
          onClick={() => {
            setIsEditingTarget(!isEditingTarget);
            setTempTarget(effectiveTarget);
          }}
          className="inline-flex items-center gap-1 font-bold text-emerald-700 dark:text-emerald-400 hover:underline"
        >
          <Edit3 className="w-3.5 h-3.5" />
          <span>{isEditingTarget ? 'إغلاق' : 'تعديل العدد'}</span>
        </button>
      </div>

      {/* Target Edit Drawer */}
      {isEditingTarget && (
        <div className="p-4 rounded-3xl bg-emerald-50/60 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 space-y-3 text-xs">
          <div className="font-bold text-emerald-900 dark:text-emerald-200">
            اختر أو عدّل العدد المستهدف للتسبيح:
          </div>
          <div className="flex flex-wrap gap-2">
            {[10, 33, 34, 70, 100, 500, 1000].map(num => (
              <button
                key={num}
                onClick={() => {
                  setCustomTarget(num);
                  setCount(0);
                  setIsEditingTarget(false);
                }}
                className={`px-3 py-1.5 rounded-xl font-mono font-bold transition ${
                  effectiveTarget === num
                    ? 'bg-emerald-700 text-white'
                    : 'bg-white dark:bg-stone-800 text-stone-700 dark:text-stone-300 border border-stone-200 dark:border-stone-700 hover:bg-emerald-100'
                }`}
              >
                {num}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2 pt-2">
            <span className="text-stone-600 dark:text-stone-400">عدد مخصص:</span>
            <input
              type="number"
              min="1"
              max="10000"
              value={tempTarget}
              onChange={(e) => setTempTarget(Math.max(1, parseInt(e.target.value) || 1))}
              className="w-20 px-2 py-1 text-center font-mono font-bold rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800"
            />
            <button
              onClick={() => {
                setCustomTarget(tempTarget);
                setCount(0);
                setIsEditingTarget(false);
              }}
              className="px-4 py-1.5 rounded-xl bg-emerald-700 text-white font-bold transition"
            >
              حفظ العدد
            </button>
            {customTarget && (
              <button
                onClick={() => {
                  setCustomTarget(null);
                  setCount(0);
                  setIsEditingTarget(false);
                }}
                className="text-stone-500 underline"
              >
                استعادة الافتراضي ({selectedPreset.target})
              </button>
            )}
          </div>
        </div>
      )}

      {/* BIG DIGITAL TASBEEH COUNTER */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-white to-[#f9f8f4] dark:from-stone-900 dark:to-stone-950 p-8 sm:p-12 border-2 border-emerald-600/30 dark:border-emerald-500/30 shadow-xl text-center space-y-6">
        
        {/* Active Phrase */}
        <div className="min-h-[70px] flex items-center justify-center">
          <p className="font-quran text-2xl sm:text-3xl font-bold text-emerald-950 dark:text-emerald-200 drop-shadow-xs">
            {selectedPreset.text}
          </p>
        </div>

        {/* Big Tap Area / Bead Counter */}
        <div className="flex justify-center my-4">
          <motion.button
            id="btn-tasbeeh-tap"
            whileTap={{ scale: 0.94 }}
            onClick={handleIncrement}
            className="relative w-52 h-52 sm:w-60 sm:h-60 rounded-full bg-gradient-to-br from-emerald-600 via-teal-700 to-emerald-800 text-white shadow-2xl shadow-emerald-700/30 border-8 border-emerald-100 dark:border-stone-800 flex flex-col items-center justify-center cursor-pointer select-none active:outline-none focus:outline-none"
          >
            <span className="text-5xl sm:text-6xl font-extrabold font-mono tracking-wider drop-shadow-md">
              {count}
            </span>
            <span className="text-xs text-emerald-200 font-semibold mt-2">
              المستهدف: {effectiveTarget}
            </span>
            
            {/* Subtle pulse ring */}
            <span className="absolute inset-0 rounded-full border-2 border-white/20 pointer-events-none" />
          </motion.button>
        </div>

        {/* Progress bar */}
        <div className="max-w-xs mx-auto space-y-1.5">
          <div className="w-full bg-stone-200 dark:bg-stone-800 h-2.5 rounded-full overflow-hidden">
            <div
              className="bg-emerald-600 h-full rounded-full transition-all duration-150"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <div className="flex justify-between text-[11px] text-stone-500">
            <span>إتمام الدورة: {progressPct}%</span>
            <span>الدورات المكتملة: {cyclesCompleted}</span>
          </div>
        </div>

        {/* Action controls: Reset & Sound */}
        <div className="flex items-center justify-center gap-4 pt-4 border-t border-stone-200 dark:border-stone-800">
          <button
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 hover:bg-stone-200 transition"
            title="تصفير العداد"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>تصفير</span>
          </button>

          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-stone-100 dark:bg-stone-800 text-stone-700 dark:text-stone-300 hover:bg-stone-200 transition"
            title={soundEnabled ? 'كتم الصوت' : 'تشغيل الصوت'}
          >
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5 text-emerald-600" /> : <VolumeX className="w-3.5 h-3.5 text-stone-400" />}
            <span>{soundEnabled ? 'الصوت مفعّل' : 'صامت'}</span>
          </button>
        </div>
      </div>

      {/* Lifetime stats */}
      <div className="flex items-center justify-between p-4 rounded-2xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 text-xs text-stone-600 dark:text-stone-400">
        <div className="flex items-center gap-2">
          <Award className="w-4 h-4 text-amber-500" />
          <span>إجمالي تسبيحاتك في الموقع:</span>
        </div>
        <span className="font-bold font-mono text-sm text-emerald-700 dark:text-emerald-400">
          {totalLifetime.toLocaleString()} تسبيحة
        </span>
      </div>
    </div>
  );
};
