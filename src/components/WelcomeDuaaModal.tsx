import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, Sparkles } from 'lucide-react';

interface WelcomeDuaaModalProps {
  isOpen: boolean;
  onAccept: () => void;
}

export const WelcomeDuaaModal: React.FC<WelcomeDuaaModalProps> = ({ isOpen, onAccept }) => {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 20 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          className="relative w-full max-w-lg overflow-hidden rounded-3xl bg-gradient-to-b from-[#fcfbf7] to-[#f4f1ea] dark:from-stone-900 dark:to-stone-950 p-7 sm:p-9 shadow-2xl border-2 border-emerald-600/30 dark:border-emerald-500/30 text-center"
        >
          {/* Islamic Decorative Corners */}
          <div className="absolute top-3 right-3 text-emerald-700/20 dark:text-emerald-400/20 text-xs select-none">
            ۞ ۞ ۞
          </div>
          <div className="absolute top-3 left-3 text-emerald-700/20 dark:text-emerald-400/20 text-xs select-none">
            ۞ ۞ ۞
          </div>
          <div className="absolute bottom-3 right-3 text-emerald-700/20 dark:text-emerald-400/20 text-xs select-none">
            ۞ ۞ ۞
          </div>
          <div className="absolute bottom-3 left-3 text-emerald-700/20 dark:text-emerald-400/20 text-xs select-none">
            ۞ ۞ ۞
          </div>

          {/* Icon Badge */}
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-400 shadow-inner border border-emerald-300 dark:border-emerald-800">
            <Sparkles className="h-8 w-8 animate-pulse" />
          </div>

          <span className="inline-block px-3.5 py-1 mb-3 text-xs font-semibold tracking-wide text-emerald-800 dark:text-emerald-300 bg-emerald-100/70 dark:bg-emerald-950/60 rounded-full border border-emerald-300/60 dark:border-emerald-800/60">
            صدقة جارية مستمرة
          </span>

          <h2 className="text-xl sm:text-2xl font-bold text-stone-900 dark:text-stone-100 mb-3 font-cairo">
            مرحباً بك في روضة الذكر والقرآن
          </h2>

          <div className="my-5 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/40 p-5 sm:p-6 border border-emerald-200/80 dark:border-emerald-800/80 shadow-xs">
            <p className="font-quran text-lg sm:text-xl text-emerald-950 dark:text-emerald-100 leading-loose">
              "اللهم اغفر لمحمد رمضان محمد مطر وارحمه، وأنزله منازل الصديقين والشهداء، واجعل هذا العمل صدقة جارية تنفعه في قبره وتثقل موازينه."
            </p>
          </div>

          <p className="text-xs text-stone-600 dark:text-stone-400 mb-6 leading-relaxed">
            تم إهداء هذا الموقع خالصاً لوجه الله تعالى كصدقة جارية على روح فقيدنا الغالي، نسألكم الدعاء له في كل خطوة ومجلس ذكر.
          </p>

          <button
            id="btn-welcome-ameen"
            onClick={onAccept}
            className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white py-3.5 px-6 font-bold text-base shadow-lg shadow-emerald-700/20 active:scale-[0.99] transition duration-200"
          >
            <span>آمين 🤍</span>
            <Heart className="w-4 h-4 fill-white" />
          </button>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
