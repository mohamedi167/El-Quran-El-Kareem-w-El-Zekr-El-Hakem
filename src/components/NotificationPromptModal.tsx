import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bell, Check, Smartphone, X } from 'lucide-react';
import { NotificationService } from '../services/notificationService';

interface NotificationPromptModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const NotificationPromptModal: React.FC<NotificationPromptModalProps> = ({
  isOpen,
  onClose
}) => {
  const [isRequesting, setIsRequesting] = useState<boolean>(false);
  const [grantedSuccess, setGrantedSuccess] = useState<boolean>(false);
  const isIOS = NotificationService.isIOS();
  const isStandalone = NotificationService.isStandalone();

  if (!isOpen) return null;

  const handleEnable = async () => {
    setIsRequesting(true);
    try {
      const res = await NotificationService.requestPermission();
      if (res === 'granted') {
        setGrantedSuccess(true);
        setTimeout(() => {
          onClose();
        }, 1500);
      } else {
        onClose();
      }
    } catch {
      onClose();
    } finally {
      setIsRequesting(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 20 }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          className="relative w-full max-w-md overflow-hidden rounded-3xl bg-gradient-to-b from-[#fcfbf7] to-[#f4f1ea] dark:from-stone-900 dark:to-stone-950 p-6 sm:p-8 shadow-2xl border-2 border-emerald-600/30 dark:border-emerald-500/30 text-center"
        >
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 left-4 p-1.5 rounded-full text-stone-400 hover:text-stone-600 dark:hover:text-stone-200 transition"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Icon Badge */}
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 dark:bg-amber-950/80 text-amber-600 dark:text-amber-400 shadow-inner border border-amber-300 dark:border-amber-800">
            <Bell className="h-8 w-8 animate-bounce" />
          </div>

          <span className="inline-block px-3 py-1 mb-2 text-xs font-semibold tracking-wide text-emerald-800 dark:text-emerald-300 bg-emerald-100/70 dark:bg-emerald-950/60 rounded-full border border-emerald-300/60 dark:border-emerald-800/60">
            تذكيرات مستمرة بالدعاء
          </span>

          <h3 className="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100 mb-2 font-cairo">
            تفعيل إشعارات الدعاء لمحمد رمضان 🤍
          </h3>

          <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-300 leading-relaxed mb-4">
            هل ترغب في أن يرسل لك التطبيق تذكيرات دورية بالدعاء للمرحوم <strong>محمد رمضان محمد مطر</strong> وأذكار مباركة على هاتفك لتكون صدقة جارية تنفعه؟
          </p>

          {/* iOS Special Note if accessed inside browser */}
          {isIOS && !isStandalone && (
            <div className="mb-5 p-3 rounded-2xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800 text-[11px] sm:text-xs text-sky-900 dark:text-sky-200 text-right space-y-1">
              <div className="flex items-center gap-1.5 font-bold">
                <Smartphone className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                <span>ملاحظة هامة لمستخدمي الآيفون:</span>
              </div>
              <p>
                لتصلك الإشعارات على الآيفون، يجب أولاً إضافة التطبيق للشاشة الرئيسية (زر المشاركة في Safari ⬅️ إضافة إلى الصفحة الرئيسية) ثم فتحه وتفعيل الإشعارات.
              </p>
            </div>
          )}

          {grantedSuccess ? (
            <div className="p-3.5 rounded-2xl bg-emerald-600 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md">
              <Check className="w-5 h-5" />
              <span>جزاك الله خيراً، تم تفعيل الإشعارات بنجاح!</span>
            </div>
          ) : (
            <button
              id="btn-confirm-enable-notif"
              type="button"
              onClick={handleEnable}
              disabled={isRequesting}
              className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white py-3.5 px-6 font-bold text-base shadow-lg shadow-emerald-700/20 active:scale-95 transition"
            >
              <Bell className="w-5 h-5" />
              <span>{isRequesting ? 'جارِ التفعيل...' : 'تفعيل الإشعارات 🤍'}</span>
            </button>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
