import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Copy, Check, Heart, BookOpen, Smartphone, ShieldCheck } from 'lucide-react';

interface DonationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DonationModal: React.FC<DonationModalProps> = ({ isOpen, onClose }) => {
  const [copiedVodafone, setCopiedVodafone] = useState(false);
  const [copiedInstapay, setCopiedInstapay] = useState(false);
  const phone = '01090766207';

  if (!isOpen) return null;

  const copyToClipboard = (text: string, type: 'vodafone' | 'instapay') => {
    navigator.clipboard.writeText(text);
    if (type === 'vodafone') {
      setCopiedVodafone(true);
      setTimeout(() => setCopiedVodafone(false), 2000);
    } else {
      setCopiedInstapay(true);
      setTimeout(() => setCopiedInstapay(false), 2000);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs">
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 15 }}
          className="relative w-full max-w-lg overflow-hidden rounded-3xl bg-white dark:bg-stone-900 p-6 sm:p-8 shadow-2xl border border-stone-200 dark:border-stone-800"
        >
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 left-4 p-2 rounded-xl text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 hover:bg-stone-100 dark:hover:bg-stone-800 transition"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Header */}
          <div className="flex items-center gap-3 mb-5">
            <div className="w-12 h-12 rounded-2xl bg-amber-100 dark:bg-amber-950/70 flex items-center justify-center text-amber-700 dark:text-amber-400 border border-amber-300 dark:border-amber-800">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-xl font-bold text-stone-900 dark:text-stone-100 font-cairo">
                  تبرع - صدقة جارية
                </h3>
                <span className="px-2 py-0.5 text-[11px] font-semibold text-amber-800 dark:text-amber-300 bg-amber-100 dark:bg-amber-950 rounded-full">
                  شراء وتوزيع مصاحف
                </span>
              </div>
              <p className="text-xs text-stone-500 dark:text-stone-400 mt-0.5">
                على روح المرحوم محمد رمضان محمد مطر، رحمه الله
              </p>
            </div>
          </div>

          {/* Explicit Purpose Statement */}
          <div className="rounded-2xl bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-950/40 dark:to-teal-950/40 p-4 sm:p-5 border border-emerald-200 dark:border-emerald-800/80 mb-6">
            <div className="flex items-start gap-3">
              <Heart className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5 fill-emerald-100" />
              <p className="text-xs sm:text-sm text-emerald-950 dark:text-emerald-100 font-medium leading-relaxed">
                "أي تبرع هنا يُخصَّص بالكامل لشراء مصاحف وتوزيعها في المساجد، صدقة جارية على روح محمد رمضان محمد مطر، رحمه الله."
              </p>
            </div>
          </div>

          {/* Important Note */}
          <div className="mb-5 flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/60 text-xs text-amber-900 dark:text-amber-200">
            <ShieldCheck className="w-4 h-4 shrink-0 text-amber-600" />
            <span>
              <strong>تنبيه هام:</strong> يُرجى كتابة عبارة <strong>"صدقة جارية"</strong> في وصف/ملاحظة عملية التحويل.
            </span>
          </div>

          {/* Payment Methods */}
          <div className="space-y-3.5 mb-6">
            {/* Vodafone Cash */}
            <div className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-800/60 border border-stone-200/80 dark:border-stone-700/80 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-red-100 dark:bg-red-950/60 text-red-600 dark:text-red-400 flex items-center justify-center font-bold text-xs">
                  VF
                </div>
                <div>
                  <div className="text-xs font-semibold text-stone-700 dark:text-stone-300">
                    فودافون كاش (Vodafone Cash)
                  </div>
                  <div className="text-base font-bold font-mono tracking-wider text-stone-900 dark:text-stone-100" dir="ltr">
                    {phone}
                  </div>
                </div>
              </div>

              <button
                id="btn-copy-vodafone"
                onClick={() => copyToClipboard(phone, 'vodafone')}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium transition active:scale-95 ${
                  copiedVodafone
                    ? 'bg-emerald-600 text-white'
                    : 'bg-stone-200/70 hover:bg-stone-300 dark:bg-stone-700 dark:hover:bg-stone-600 text-stone-800 dark:text-stone-200'
                }`}
              >
                {copiedVodafone ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedVodafone ? 'تم النسخ' : 'نسخ الرقم'}</span>
              </button>
            </div>

            {/* InstaPay */}
            <div className="p-4 rounded-2xl bg-stone-50 dark:bg-stone-800/60 border border-stone-200/80 dark:border-stone-700/80 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold text-xs">
                  IP
                </div>
                <div>
                  <div className="text-xs font-semibold text-stone-700 dark:text-stone-300">
                    إنستاباي (InstaPay)
                  </div>
                  <div className="text-base font-bold font-mono tracking-wider text-stone-900 dark:text-stone-100" dir="ltr">
                    {phone}
                  </div>
                </div>
              </div>

              <button
                id="btn-copy-instapay"
                onClick={() => copyToClipboard(phone, 'instapay')}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium transition active:scale-95 ${
                  copiedInstapay
                    ? 'bg-emerald-600 text-white'
                    : 'bg-stone-200/70 hover:bg-stone-300 dark:bg-stone-700 dark:hover:bg-stone-600 text-stone-800 dark:text-stone-200'
                }`}
              >
                {copiedInstapay ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedInstapay ? 'تم النسخ' : 'نسخ الرقم'}</span>
              </button>
            </div>
          </div>

          <div className="text-center">
            <button
              onClick={onClose}
              className="w-full py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold shadow-md transition"
            >
              جزاكم الله كل خير وتقبّل منكم
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
