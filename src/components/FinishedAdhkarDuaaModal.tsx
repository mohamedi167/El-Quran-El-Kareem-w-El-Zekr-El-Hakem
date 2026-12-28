import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, CheckCircle } from 'lucide-react';

interface FinishedAdhkarDuaaModalProps {
  isOpen: boolean;
  categoryTitle?: string;
  onConfirmAmeen: () => void;
}

export const FinishedAdhkarDuaaModal: React.FC<FinishedAdhkarDuaaModalProps> = ({
  isOpen,
  categoryTitle = 'الأذكار',
  onConfirmAmeen,
}) => {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.88, y: 25 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.88, y: 25 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          className="relative w-full max-w-md overflow-hidden rounded-3xl bg-gradient-to-b from-[#fdfcf9] to-[#f5f2eb] dark:from-stone-900 dark:to-stone-950 p-7 sm:p-8 shadow-2xl border-2 border-emerald-600/40 dark:border-emerald-500/40 text-center"
        >
          {/* Header Icon */}
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-lg shadow-emerald-600/30">
            <CheckCircle className="h-8 w-8" />
          </div>

          <span className="inline-block px-3 py-1 mb-2 text-xs font-semibold text-emerald-800 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-950/60 rounded-full">
            هنيئاً لك إتمام {categoryTitle}
          </span>

          <h3 className="text-xl font-bold text-stone-900 dark:text-stone-100 mb-3 font-cairo">
            تقبّل الله طاعتكم وذكركم
          </h3>

          <div className="my-5 rounded-2xl bg-emerald-50/80 dark:bg-emerald-950/50 p-6 border border-emerald-200 dark:border-emerald-800 shadow-inner">
            <p className="font-quran text-lg sm:text-xl text-emerald-950 dark:text-emerald-100 leading-loose">
              "اللهم كما وفقتنا لذكرك، ارحم محمد رمضان محمد مطر رحمة واسعة، واجعل هذا الذكر نوراً في قبره، وفي ميزان حسناته وشفيعاً له يوم القيامة."
            </p>
          </div>

          <p className="text-xs text-stone-500 dark:text-stone-400 mb-6">
            دعاء خالص بظهر الغيب، نرجو أن يتقبله الله ويرفع به درجاته في عليين
          </p>

          {/* Single Ameen Button - redirecting home without X button */}
          <button
            id="btn-finished-adhkar-ameen"
            onClick={onConfirmAmeen}
            className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white py-3.5 px-6 font-bold text-base shadow-lg shadow-emerald-700/25 active:scale-[0.99] transition duration-200"
          >
            <Sparkles className="w-4 h-4" />
            <span>آمين</span>
          </button>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
