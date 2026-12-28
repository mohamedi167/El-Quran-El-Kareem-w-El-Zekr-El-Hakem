import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ADHKAR_CATEGORIES } from '../data/adhkarData';
import { AdhkarCategory, DhikrItem } from '../types';
import {
  Sun,
  Moon,
  CheckCircle2,
  ShieldCheck,
  BookOpen,
  HeartHandshake,
  Sparkles,
  Compass,
  BedDouble,
  Play,
  Pause,
  RotateCcw,
  Check,
  ArrowRight,
  Volume2,
  VolumeX,
  Share2,
  Edit3,
  Sliders,
  Plus,
  Minus,
  CheckCheck
} from 'lucide-react';

interface AdhkarSectionProps {
  onSessionComplete: (categoryTitle: string) => void;
}

export const AdhkarSection: React.FC<AdhkarSectionProps> = ({ onSessionComplete }) => {
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);
  const selectedCategory = selectedCategoryId ? (ADHKAR_CATEGORIES.find(c => c.id === selectedCategoryId) || null) : null;
  
  // Track counts per dhikr item: { [itemId]: number }
  const [dhikrCounts, setDhikrCounts] = useState<Record<string, number>>({});

  // Track user-customized target counts: { [itemId]: number }
  const [customTargets, setCustomTargets] = useState<Record<string, number>>(() => {
    try {
      const saved = localStorage.getItem('adhkar_custom_target_counts');
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // Track which item is currently in edit-target mode
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [tempCustomCount, setTempCustomCount] = useState<number>(1);

  // Bulk target mode popover toggle
  const [showBulkModeMenu, setShowBulkModeMenu] = useState(false);

  // Ruqyah Audio State
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const ruqyahAudioRef = useRef<HTMLAudioElement | null>(null);

  // Save custom targets
  const saveCustomTarget = (itemId: string, newTarget: number) => {
    const valid = Math.max(1, Math.min(1000, newTarget));
    setCustomTargets(prev => {
      const updated = { ...prev, [itemId]: valid };
      localStorage.setItem('adhkar_custom_target_counts', JSON.stringify(updated));
      return updated;
    });
    setEditingItemId(null);
  };

  // Reset custom target for single item
  const resetItemTargetToDefault = (itemId: string) => {
    setCustomTargets(prev => {
      const updated = { ...prev };
      delete updated[itemId];
      localStorage.setItem('adhkar_custom_target_counts', JSON.stringify(updated));
      return updated;
    });
    setEditingItemId(null);
  };

  // Bulk apply target count to all items in current category
  const applyBulkTargetToCategory = (target: number | 'default') => {
    if (!selectedCategory) return;
    setCustomTargets(prev => {
      const updated = { ...prev };
      if (target === 'default') {
        selectedCategory.items.forEach(it => {
          delete updated[it.id];
        });
      } else {
        selectedCategory.items.forEach(it => {
          updated[it.id] = target;
        });
      }
      localStorage.setItem('adhkar_custom_target_counts', JSON.stringify(updated));
      return updated;
    });
    setShowBulkModeMenu(false);
  };

  // Helper to get effective target count
  const getItemTarget = (item: DhikrItem): number => {
    if (customTargets[item.id] !== undefined) {
      return customTargets[item.id];
    }
    return item.count;
  };

  // Icon mapping
  const getIconComponent = (iconName: string) => {
    switch (iconName) {
      case 'Sun': return <Sun className="w-6 h-6" />;
      case 'Moon': return <Moon className="w-6 h-6" />;
      case 'CheckCircle2': return <CheckCircle2 className="w-6 h-6" />;
      case 'ShieldCheck': return <ShieldCheck className="w-6 h-6" />;
      case 'BookOpen': return <BookOpen className="w-6 h-6" />;
      case 'HeartHandshake': return <HeartHandshake className="w-6 h-6" />;
      case 'Sparkles': return <Sparkles className="w-6 h-6" />;
      case 'Compass': return <Compass className="w-6 h-6" />;
      case 'BedDouble': return <BedDouble className="w-6 h-6" />;
      default: return <Sparkles className="w-6 h-6" />;
    }
  };

  const handleOpenCategory = (cat: AdhkarCategory) => {
    setSelectedCategoryId(cat.id);
    // Initialize counts
    const initial: Record<string, number> = {};
    cat.items.forEach(item => {
      initial[item.id] = 0;
    });
    setDhikrCounts(initial);
  };

  const handleIncrementCount = (item: DhikrItem, itemIndex: number, delta: number = 1) => {
    const target = getItemTarget(item);
    const current = dhikrCounts[item.id] || 0;
    if (current < target) {
      const nextCount = Math.min(target, current + delta);
      const updatedCounts = {
        ...dhikrCounts,
        [item.id]: nextCount
      };
      setDhikrCounts(updatedCounts);

      // Gentle haptic feedback if available
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        navigator.vibrate(30);
      }

      // Check if all items in category are now completed or if last item just completed
      if (selectedCategory) {
        const allCompleted = selectedCategory.items.every(it => {
          const itTarget = getItemTarget(it);
          const val = it.id === item.id ? nextCount : (updatedCounts[it.id] || 0);
          return val >= itTarget;
        });

        const isLastItemJustFinished = 
          itemIndex === selectedCategory.items.length - 1 &&
          nextCount === target;

        if (allCompleted || isLastItemJustFinished) {
          setTimeout(() => {
            onSessionComplete(selectedCategory.title);
          }, 400);
        }
      }
    }
  };

  const handleCompleteSingleItem = (item: DhikrItem, itemIndex: number) => {
    const target = getItemTarget(item);
    const updatedCounts = {
      ...dhikrCounts,
      [item.id]: target
    };
    setDhikrCounts(updatedCounts);

    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate(40);
    }

    if (selectedCategory) {
      const allCompleted = selectedCategory.items.every(it => {
        const itTarget = getItemTarget(it);
        const val = it.id === item.id ? target : (updatedCounts[it.id] || 0);
        return val >= itTarget;
      });

      if (allCompleted || itemIndex === selectedCategory.items.length - 1) {
        setTimeout(() => {
          onSessionComplete(selectedCategory.title);
        }, 400);
      }
    }
  };

  const handleResetItem = (id: string) => {
    setDhikrCounts(prev => ({
      ...prev,
      [id]: 0
    }));
  };

  const handleResetAll = () => {
    if (!selectedCategory) return;
    const reset: Record<string, number> = {};
    selectedCategory.items.forEach(it => {
      reset[it.id] = 0;
    });
    setDhikrCounts(reset);
  };

  const handleCompleteAllAndDuaa = () => {
    if (!selectedCategory) return;
    const allFilled: Record<string, number> = {};
    selectedCategory.items.forEach(it => {
      allFilled[it.id] = getItemTarget(it);
    });
    setDhikrCounts(allFilled);
    setTimeout(() => {
      onSessionComplete(selectedCategory.title);
    }, 300);
  };

  const handleToggleRuqyahAudio = (url?: string) => {
    if (!url) return;
    if (!ruqyahAudioRef.current) {
      ruqyahAudioRef.current = new Audio(url);
      ruqyahAudioRef.current.onended = () => setIsAudioPlaying(false);
    }

    if (isAudioPlaying) {
      ruqyahAudioRef.current.pause();
      setIsAudioPlaying(false);
    } else {
      ruqyahAudioRef.current.play()
        .then(() => setIsAudioPlaying(true))
        .catch(err => {
          console.warn('Ruqyah audio playback error', err);
          setIsAudioPlaying(false);
        });
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-6 pb-20">
      
      {/* 1. CATEGORIES LIST VIEW */}
      {!selectedCategory && (
        <div className="space-y-6">
          <div className="text-center max-w-2xl mx-auto mb-8">
            <span className="inline-block px-3.5 py-1 text-xs font-semibold text-emerald-800 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-950 rounded-full mb-3">
              حصن المسلم والذكر الحكيم
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-stone-900 dark:text-stone-100 font-cairo">
              جامع الأذكار والأدعية والرقية الشرعية
            </h2>
            <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 mt-2 leading-relaxed">
              اختر قسم الأذكار لقراءته مع إمكانية تعديل وتخصيص أعداد التكرار لكل ذكر حسب رغبتك.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {ADHKAR_CATEGORIES.map((cat) => (
              <div
                key={cat.id}
                id={`adhkar-cat-${cat.id}`}
                onClick={() => handleOpenCategory(cat)}
                className="group relative cursor-pointer overflow-hidden rounded-3xl bg-white dark:bg-stone-900 p-6 border border-stone-200/80 dark:border-stone-800 shadow-xs hover:shadow-lg hover:border-emerald-500/60 transition duration-200 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-400 flex items-center justify-center group-hover:scale-105 group-hover:bg-emerald-700 group-hover:text-white transition shadow-xs">
                      {getIconComponent(cat.icon)}
                    </div>
                    {cat.badge && (
                      <span className="px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-200/60 dark:border-emerald-800/60">
                        {cat.badge}
                      </span>
                    )}
                  </div>

                  <h3 className="text-lg font-bold text-stone-900 dark:text-stone-100 font-cairo group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition mb-1.5">
                    {cat.title}
                  </h3>
                  <p className="text-xs text-stone-500 dark:text-stone-400 leading-relaxed mb-4">
                    {cat.description}
                  </p>
                </div>

                <div className="pt-3 border-t border-stone-100 dark:border-stone-800 flex items-center justify-between text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                  <span>{cat.items.length} ذكراً مباركاً</span>
                  <span className="group-hover:-translate-x-1 transition flex items-center gap-1">
                    <span>فتح الأذكار والعداد</span>
                    <ArrowRight className="w-3.5 h-3.5 rotate-180" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2. DRILL-DOWN INTERACTIVE READING VIEW */}
      {selectedCategory && (() => {
        const completedCount = selectedCategory.items.filter(it => (dhikrCounts[it.id] || 0) >= getItemTarget(it)).length;
        const totalItems = selectedCategory.items.length;
        const overallPercent = Math.round((completedCount / totalItems) * 100);

        return (
          <div className="space-y-6">
            
            {/* Header & Back Button */}
            <div className="bg-white dark:bg-stone-900 p-5 rounded-3xl border border-stone-200 dark:border-stone-800 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <button
                    id="btn-back-to-adhkar-list"
                    onClick={() => {
                      setSelectedCategoryId(null);
                      if (ruqyahAudioRef.current) {
                        ruqyahAudioRef.current.pause();
                        setIsAudioPlaying(false);
                      }
                    }}
                    className="p-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 dark:bg-stone-800 dark:hover:bg-stone-700 text-stone-700 dark:text-stone-200 transition"
                    title="الرجوع لكافة الأذكار"
                  >
                    <ArrowRight className="w-5 h-5" />
                  </button>
                  <div>
                    <h2 className="text-xl font-bold text-stone-900 dark:text-stone-100 font-cairo">
                      {selectedCategory.title}
                    </h2>
                    <p className="text-xs text-stone-500">
                      قائمة كاملة تحتوي على {totalItems} ذكراً مباركاً مع إمكانية تعديل أعداد التكرار
                    </p>
                  </div>
                </div>

                <div className="flex items-center flex-wrap gap-2 w-full sm:w-auto">
                  {/* Ruqyah Audio Player if category has audioUrl */}
                  {selectedCategory.audioUrl && (
                    <button
                      id="btn-toggle-ruqyah-audio"
                      onClick={() => handleToggleRuqyahAudio(selectedCategory.audioUrl)}
                      className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-bold transition shadow-sm ${
                        isAudioPlaying
                          ? 'bg-amber-500 text-white animate-pulse'
                          : 'bg-emerald-700 hover:bg-emerald-800 text-white'
                      }`}
                    >
                      {isAudioPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                      <span>{isAudioPlaying ? 'إيقاف الرقية' : 'تشغيل الرقية بالصوت'}</span>
                    </button>
                  )}

                  {/* Bulk Edit Target Counts for all items */}
                  <div className="relative">
                    <button
                      id="btn-bulk-adjust-adhkar-counts"
                      onClick={() => setShowBulkModeMenu(prev => !prev)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 text-xs font-bold transition"
                      title="تعديل نمط أعداد التكرار لكل الأذكار"
                    >
                      <Sliders className="w-4 h-4 text-emerald-600" />
                      <span>تعديل الأعداد</span>
                    </button>

                    {showBulkModeMenu && (
                      <div className="absolute right-0 top-full mt-2 w-64 bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-700 rounded-2xl shadow-xl z-30 p-2 text-xs space-y-1">
                        <div className="px-3 py-1.5 text-stone-400 font-semibold text-[11px] border-b border-stone-100 dark:border-stone-800">
                          تحديد أعداد التكرار لجميع أذكار القسم:
                        </div>
                        <button
                          onClick={() => applyBulkTargetToCategory('default')}
                          className="w-full text-right px-3 py-2 rounded-xl hover:bg-stone-100 dark:hover:bg-stone-800 font-medium text-stone-800 dark:text-stone-200 flex items-center justify-between"
                        >
                          <span>العدد الأصلي المسنون</span>
                          <span className="text-[10px] text-emerald-600 font-bold">افتراضي</span>
                        </button>
                        <button
                          onClick={() => applyBulkTargetToCategory(1)}
                          className="w-full text-right px-3 py-2 rounded-xl hover:bg-stone-100 dark:hover:bg-stone-800 font-medium text-stone-800 dark:text-stone-200"
                        >
                          قراءة سريعة (مرة واحدة لكل ذكر)
                        </button>
                        <button
                          onClick={() => applyBulkTargetToCategory(3)}
                          className="w-full text-right px-3 py-2 rounded-xl hover:bg-stone-100 dark:hover:bg-stone-800 font-medium text-stone-800 dark:text-stone-200"
                        >
                          قراءة ثلاثية (3 مرات لكل ذكر)
                        </button>
                        <button
                          onClick={() => applyBulkTargetToCategory(7)}
                          className="w-full text-right px-3 py-2 rounded-xl hover:bg-stone-100 dark:hover:bg-stone-800 font-medium text-stone-800 dark:text-stone-200"
                        >
                          قراءة سباعية (7 مرات لكل ذكر)
                        </button>
                        <button
                          onClick={() => applyBulkTargetToCategory(33)}
                          className="w-full text-right px-3 py-2 rounded-xl hover:bg-stone-100 dark:hover:bg-stone-800 font-medium text-stone-800 dark:text-stone-200"
                        >
                          تسبيح مكثف (33 مرة لكل ذكر)
                        </button>
                        <button
                          onClick={() => applyBulkTargetToCategory(100)}
                          className="w-full text-right px-3 py-2 rounded-xl hover:bg-stone-100 dark:hover:bg-stone-800 font-medium text-stone-800 dark:text-stone-200"
                        >
                          مائة تسبيحة (100 مرة لكل ذكر)
                        </button>
                      </div>
                    )}
                  </div>

                  <button
                    onClick={handleResetAll}
                    className="p-2.5 rounded-2xl border border-stone-200 dark:border-stone-700 text-stone-600 dark:text-stone-400 hover:bg-stone-100 dark:hover:bg-stone-800 text-xs font-medium transition"
                    title="تصفير كافة العدادات"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>

                  <button
                    onClick={handleCompleteAllAndDuaa}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition shadow-sm"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>إتمام القراءة والدعاء</span>
                  </button>
                </div>
              </div>

              {/* Progress Bar Banner */}
              <div className="pt-3 border-t border-stone-100 dark:border-stone-800">
                <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                  <span className="text-stone-700 dark:text-stone-300">
                    مستوى الإنجاز: {completedCount} من {totalItems} ذكراً ({overallPercent}%)
                  </span>
                  <span className="text-emerald-700 dark:text-emerald-400 font-mono">
                    {completedCount === totalItems ? 'اكتملت جميع الأذكار بفضل الله' : `متبقي ${totalItems - completedCount}`}
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-stone-100 dark:bg-stone-800 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-l from-emerald-500 to-emerald-700 transition-all duration-300 rounded-full"
                    style={{ width: `${overallPercent}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Dhikr Items List */}
            <div className="space-y-4">
              {selectedCategory.items.map((item, idx) => {
                const target = getItemTarget(item);
                const current = dhikrCounts[item.id] || 0;
                const isCompleted = current >= target;
                const percentage = Math.min(100, Math.round((current / target) * 100));
                const isEditingThis = editingItemId === item.id;
                const isCustomized = customTargets[item.id] !== undefined;

                return (
                  <div
                    key={item.id}
                    id={`dhikr-card-${item.id}`}
                    className={`rounded-3xl p-6 sm:p-7 border transition duration-200 ${
                      isCompleted
                        ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-300 dark:border-emerald-800/80 shadow-xs'
                        : 'bg-white dark:bg-stone-900 border-stone-200/80 dark:border-stone-800 shadow-sm'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-4 mb-4">
                      <span className="w-7 h-7 rounded-lg bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-300 font-bold text-xs flex items-center justify-center">
                        {idx + 1}
                      </span>

                      {/* Target Count & Edit Button */}
                      <div className="flex items-center gap-2 flex-wrap justify-end">
                        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-stone-100 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 text-xs font-mono">
                          <span>المطلوب: <strong>{target}</strong> مرة</span>
                          {isCustomized && (
                            <span className="text-[10px] text-amber-600 font-semibold">(مُعدّل)</span>
                          )}
                        </div>

                        {/* Button to toggle count editing */}
                        <button
                          onClick={() => {
                            if (isEditingThis) {
                              setEditingItemId(null);
                            } else {
                              setEditingItemId(item.id);
                              setTempCustomCount(target);
                            }
                          }}
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-400 hover:text-emerald-800 px-2 py-1 rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-950/60 transition"
                          title="تعديل عدد مرات التكرار لهذا الذكر"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>عدّل العدد</span>
                        </button>

                        {isCompleted && (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-100 dark:bg-emerald-950 px-2.5 py-1 rounded-full">
                            <Check className="w-3.5 h-3.5" />
                            تم الإتمام
                          </span>
                        )}
                      </div>
                    </div>

                    {/* EDIT TARGET COUNT POP-DOWN */}
                    {isEditingThis && (
                      <div className="mb-4 p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/80 space-y-3">
                        <div className="flex items-center justify-between text-xs font-bold text-amber-900 dark:text-amber-200">
                          <span>تعديل عدد التكرار المطلوب لهذا الذكر:</span>
                          {isCustomized && (
                            <button
                              onClick={() => resetItemTargetToDefault(item.id)}
                              className="text-[11px] text-stone-500 hover:text-stone-800 dark:text-stone-400 underline"
                            >
                              استعادة الأصل ({item.count} مرة)
                            </button>
                          )}
                        </div>

                        {/* Quick Presets */}
                        <div className="flex flex-wrap items-center gap-2">
                          {[1, 3, 7, 10, 33, 100].map((num) => (
                            <button
                              key={num}
                              onClick={() => saveCustomTarget(item.id, num)}
                              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                                target === num
                                  ? 'bg-amber-600 text-white shadow-xs'
                                  : 'bg-white dark:bg-stone-800 text-stone-700 dark:text-stone-300 border border-stone-200 dark:border-stone-700 hover:bg-amber-100'
                              }`}
                            >
                              {num} مرة
                            </button>
                          ))}
                        </div>

                        {/* Custom Input Stepper */}
                        <div className="flex items-center gap-2 pt-1">
                          <span className="text-xs text-stone-600 dark:text-stone-400">أو حدد رقماً مخصصاً:</span>
                          <button
                            onClick={() => setTempCustomCount(prev => Math.max(1, prev - 1))}
                            className="p-1.5 rounded-lg bg-white dark:bg-stone-800 border border-stone-300 dark:border-stone-700 text-stone-700 hover:bg-stone-100"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <input
                            type="number"
                            min="1"
                            max="1000"
                            value={tempCustomCount}
                            onChange={(e) => setTempCustomCount(Math.max(1, parseInt(e.target.value) || 1))}
                            className="w-16 px-2 py-1 text-center font-mono text-xs font-bold rounded-lg border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-800"
                          />
                          <button
                            onClick={() => setTempCustomCount(prev => prev + 1)}
                            className="p-1.5 rounded-lg bg-white dark:bg-stone-800 border border-stone-300 dark:border-stone-700 text-stone-700 hover:bg-stone-100"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => saveCustomTarget(item.id, tempCustomCount)}
                            className="px-3.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition shadow-xs"
                          >
                            حفظ
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Dhikr Text with Tashkeel */}
                    <p className="font-quran text-lg sm:text-xl text-stone-900 dark:text-stone-100 leading-[2.3] mb-4 text-justify select-text">
                      {item.text}
                    </p>

                    {/* Reward / Reference notes */}
                    {(item.reward || item.reference) && (
                      <div className="mb-6 p-3.5 rounded-2xl bg-stone-50 dark:bg-stone-800/60 border border-stone-100 dark:border-stone-800 text-xs text-stone-600 dark:text-stone-400 space-y-1">
                        {item.reward && (
                          <div>
                            <strong className="text-emerald-800 dark:text-emerald-400">الفضل: </strong>
                            {item.reward}
                          </div>
                        )}
                        {item.reference && (
                          <div className="text-stone-400 text-[11px]">
                            <strong>المصدر: </strong> {item.reference}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Interactive Counter Controls */}
                    <div className="flex items-center justify-between gap-3 pt-4 border-t border-stone-100 dark:border-stone-800 flex-wrap">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleResetItem(item.id)}
                          className="p-2.5 rounded-xl text-stone-400 hover:text-stone-600 dark:hover:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 transition"
                          title="إعادة ضبط العداد لهذا الذكر"
                        >
                          <RotateCcw className="w-4 h-4" />
                        </button>
                        
                        {/* Quick Complete this single item */}
                        <button
                          onClick={() => handleCompleteSingleItem(item, idx)}
                          disabled={isCompleted}
                          className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold text-stone-500 hover:text-emerald-700 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 transition disabled:opacity-40"
                          title="إتمام قراءة هذا الذكر كاملاً مباشرة"
                        >
                          <CheckCheck className="w-3.5 h-3.5" />
                          <span>إتمام</span>
                        </button>
                      </div>

                      {/* Tap / Count Buttons */}
                      <div className="flex items-center gap-2 flex-1 justify-end max-w-sm">
                        {/* If target is large, add +10 shortcut */}
                        {target >= 10 && !isCompleted && (
                          <button
                            onClick={() => handleIncrementCount(item, idx, 10)}
                            className="px-3 py-3 rounded-2xl font-mono text-xs font-bold bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-200 transition"
                            title="إضافة 10 تسبيحات"
                          >
                            +10
                          </button>
                        )}

                        {/* Main Big Tap Button */}
                        <button
                          id={`btn-tap-dhikr-${item.id}`}
                          onClick={() => handleIncrementCount(item, idx, 1)}
                          disabled={isCompleted}
                          className={`flex-1 py-3.5 px-5 rounded-2xl font-bold text-sm sm:text-base flex items-center justify-center gap-2 transition active:scale-95 shadow-md ${
                            isCompleted
                              ? 'bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 cursor-default'
                              : 'bg-emerald-700 hover:bg-emerald-800 text-white shadow-emerald-700/20'
                          }`}
                        >
                          {isCompleted ? (
                            <>
                              <Check className="w-5 h-5" />
                              <span>اكتمل ({current} / {target})</span>
                            </>
                          ) : (
                            <>
                              <Sparkles className="w-5 h-5" />
                              <span>تسبيح ({current} / {target})</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })()}
    </div>
  );
};
