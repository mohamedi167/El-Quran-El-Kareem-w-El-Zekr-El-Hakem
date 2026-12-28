import React, { useState } from 'react';
import { motion } from 'motion/react';
import { DUAAS_FOR_MUHAMMAD, MuhammadDuaaItem } from '../data/duaasMuhammad';
import { Heart, Share2, Copy, Check, Shuffle, Sparkles, Send } from 'lucide-react';

export const DuaaMuhammadSection: React.FC = () => {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [featuredDuaa, setFeaturedDuaa] = useState<MuhammadDuaaItem>(DUAAS_FOR_MUHAMMAD[0]);

  const handleShare = async (item: MuhammadDuaaItem) => {
    const textToShare = `${item.text}\n\nصدقة جارية على روح محمد رمضان رحمه الله 🤍`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'دعاء لمحمد رمضان رحمه الله',
          text: textToShare,
          url: window.location.href,
        });
        return;
      } catch (e) {
        // Fallback to copy
      }
    }
    navigator.clipboard.writeText(textToShare);
    setCopiedId(item.id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  const handleRandomize = () => {
    const random = DUAAS_FOR_MUHAMMAD[Math.floor(Math.random() * DUAAS_FOR_MUHAMMAD.length)];
    setFeaturedDuaa(random);
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 py-6 pb-20 space-y-8">
      
      {/* Hero Header */}
      <div className="text-center max-w-2xl mx-auto">
        <span className="inline-block px-3.5 py-1 rounded-full text-xs font-bold text-emerald-800 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-950 mb-2">
          صدقة جارية ودعاء مستمر
        </span>
        <h2 className="text-2xl sm:text-3xl font-bold text-stone-900 dark:text-stone-100 font-cairo">
          ادعوا لـ "محمد رمضان" رحمه الله
        </h2>
        <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 mt-2 leading-relaxed">
          خير ما يُهدى للميت دعوة صالحة بظهر الغيب يرفع الله بها درجته وينوّر بها قبره. تصفح الأدعية المباركة أو شاركها مع أحبابك.
        </p>
      </div>

      {/* FEATURED RANDOM DUAA CARD */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-900 via-teal-900 to-emerald-950 text-white p-7 sm:p-9 shadow-xl border border-emerald-700/60 text-center">
        <div className="flex items-center justify-between mb-4">
          <span className="text-xs font-semibold px-3 py-1 rounded-full bg-white/10 text-emerald-200">
            دعاء مختار: {featuredDuaa.category}
          </span>
          <button
            onClick={handleRandomize}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-amber-400 text-stone-950 hover:bg-amber-300 transition active:scale-95"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span>دعاء عشوائي آخر</span>
          </button>
        </div>

        <p className="font-quran text-xl sm:text-2xl text-emerald-50 leading-loose my-6">
          "{featuredDuaa.text}"
        </p>

        <div className="flex justify-center gap-3">
          <button
            onClick={() => handleShare(featuredDuaa)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-emerald-950 font-bold text-xs sm:text-sm shadow-md hover:bg-emerald-50 transition active:scale-95"
          >
            {copiedId === featuredDuaa.id ? (
              <>
                <Check className="w-4 h-4 text-emerald-600" />
                <span>تم نسخ ومشاركة الدعاء</span>
              </>
            ) : (
              <>
                <Share2 className="w-4 h-4 text-emerald-700" />
                <span>شاركني الدعاء 🤍</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* ALL DUAAS LIST */}
      <div className="space-y-4">
        <h3 className="text-base font-bold text-stone-900 dark:text-stone-100 font-cairo">
          كافة صيغ الدعاء المباركة:
        </h3>

        <div className="grid grid-cols-1 gap-4">
          {DUAAS_FOR_MUHAMMAD.map((item, index) => {
            const isCopied = copiedId === item.id;
            return (
              <div
                key={item.id}
                className="p-5 sm:p-6 rounded-3xl bg-white dark:bg-stone-900 border border-stone-200/80 dark:border-stone-800 shadow-xs hover:border-emerald-500/50 transition duration-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
              >
                <div className="space-y-2 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 font-bold text-xs flex items-center justify-center">
                      {index + 1}
                    </span>
                    <span className="text-[11px] font-semibold text-stone-400">
                      {item.category}
                    </span>
                  </div>

                  <p className="font-quran text-lg sm:text-xl text-stone-900 dark:text-stone-100 leading-relaxed">
                    {item.text}
                  </p>
                </div>

                <button
                  id={`btn-share-duaa-${item.id}`}
                  onClick={() => handleShare(item)}
                  className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold shrink-0 transition active:scale-95 ${
                    isCopied
                      ? 'bg-emerald-600 text-white'
                      : 'bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:hover:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                  }`}
                  title="مشاركة هذا الدعاء كصدقة جارية"
                >
                  {isCopied ? <Check className="w-4 h-4" /> : <Share2 className="w-4 h-4" />}
                  <span>{isCopied ? 'تم النسخ' : 'شاركني الدعاء'}</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
