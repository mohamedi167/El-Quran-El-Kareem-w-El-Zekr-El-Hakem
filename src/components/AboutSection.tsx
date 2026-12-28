import React from 'react';
import { Heart, BookOpen, Sparkles, Smartphone, ShieldCheck, Check, Copy, Download, Image as ImageIcon } from 'lucide-react';

interface AboutSectionProps {
  onOpenDonation: () => void;
}

export const AboutSection: React.FC<AboutSectionProps> = ({ onOpenDonation }) => {
  const [copied, setCopied] = useState(false);
  const phone = '01090766207';

  function useState<T>(init: T): [T, (val: T) => void] {
    return React.useState(init);
  }

  const copyPhone = () => {
    navigator.clipboard.writeText(phone);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 py-6 pb-20 space-y-8">
      
      {/* Memorial Title Card */}
      <div className="text-center space-y-3">
        <span className="inline-block px-3.5 py-1 rounded-full text-xs font-bold text-emerald-800 dark:text-emerald-300 bg-emerald-100 dark:bg-emerald-950">
          نبذة عن النية والصدقة
        </span>
        <h2 className="text-2xl sm:text-3xl font-bold text-stone-900 dark:text-stone-100 font-cairo">
          عن موقع "القرآن الكريم والذكر الحكيم"
        </h2>
        <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 max-w-xl mx-auto leading-relaxed">
          صدقة جارية على روح المغفور له بإذن الله تعالى:
          <br />
          <strong className="text-base sm:text-lg text-emerald-800 dark:text-emerald-300 font-bold">
            محمد رمضان محمد مطر
          </strong>
        </p>
      </div>

      {/* Main Narrative */}
      <div className="bg-white dark:bg-stone-900 rounded-3xl p-6 sm:p-9 border border-stone-200/80 dark:border-stone-800 shadow-sm space-y-6 text-stone-700 dark:text-stone-300 leading-relaxed text-sm sm:text-base">
        
        <div className="p-5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-center">
          <p className="font-quran text-lg sm:text-xl text-emerald-950 dark:text-emerald-100 leading-loose">
            قال رسول الله ﷺ:
            <br />
            «إِذَا مَاتَ الإنْسَانُ انْقَطَعَ عنْه عَمَلُهُ إِلَّا مِن ثَلَاثَةٍ: إِلَّا مِن صَدَقَةٍ جَارِيَةٍ، أَوْ عِلْمٍ يُنْتَفَعُ بِهِ، أَوْ وَلَدٍ صَالِحٍ يَدْعُو له»
          </p>
          <span className="block mt-2 text-xs text-emerald-700 dark:text-emerald-400 font-mono">
            رواه مسلم (1631)
          </span>
        </div>

        <p className="text-justify">
          هذا الموقع ليس مجرد أداة أو تطبيق، بل هو وقف إسلامي رقمي وصدقة جارية نرجو بها وجه الله تعالى، مُهداة بالكامل إلى روح فقيدنا الغالي <strong>محمد رمضان محمد مطر</strong>، رحمه الله وطيب ثراه وأسكنه الفردوس الأعلى من الجنة.
        </p>

        <p className="text-justify">
          حرصنا في بناء هذا الموقع على أن يقدم للمسلم كل ما يحتاجه في يومه وليلته: من تصفح القرآن الكريم كاملاً بالرسم العثماني بروح المصحف الشريف والصفحات الأفقية، وأذكار الصباح والمساء والرقية الشرعية الصوتية، ومواقيت الصلاة الدقيقة، واتجاه القبلة، والسبحة الإلكترونية، مع إمكانية التثبيت كتطبيق أصلي سريع وخفيف (PWA) يعمل بدون إنترنت في أي وقت.
        </p>
      </div>

      {/* Donation & Mushaf Distribution Section */}
      <div className="rounded-3xl bg-gradient-to-br from-amber-500/10 via-amber-600/10 to-amber-700/10 dark:from-amber-950/40 dark:to-stone-900 border-2 border-amber-500/40 p-6 sm:p-8 shadow-sm space-y-5">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-amber-500 text-white flex items-center justify-center shadow-md shadow-amber-500/30">
            <Heart className="w-6 h-6 fill-white" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-stone-900 dark:text-stone-100 font-cairo">
              مشروع شراء وتوزيع المصاحف في المساجد
            </h3>
            <p className="text-xs text-amber-800 dark:text-amber-300 font-semibold">
              صدقة جارية على روح محمد رمضان محمد مطر
            </p>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-stone-700 dark:text-stone-300 leading-relaxed text-justify">
          أي تبرع هنا يُخصَّص بالكامل لشراء مصاحف شريفة وتوزيعها على المساجد ودور تحفيظ القرآن الكريم كصدقة جارية مستمرة يفيض أجرها وتلاواتها في ميزان حسنات المرحوم بإذن الله تعالى.
        </p>

        {/* Quick Payment Box */}
        <div className="p-4 rounded-2xl bg-white dark:bg-stone-900 border border-amber-200 dark:border-amber-800/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="text-xs text-stone-500">رقم التحويل (فودافون كاش / إنستاباي):</div>
            <div className="text-xl font-bold font-mono text-stone-900 dark:text-stone-100" dir="ltr">
              {phone}
            </div>
            <div className="text-[11px] text-amber-700 dark:text-amber-400 font-semibold mt-0.5">
              * يُرجى كتابة "صدقة جارية" في ملاحظة التحويل
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={copyPhone}
              className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold transition active:scale-95 ${
                copied
                  ? 'bg-emerald-600 text-white'
                  : 'bg-stone-100 dark:bg-stone-800 text-stone-800 dark:text-stone-200 hover:bg-stone-200'
              }`}
            >
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'تم النسخ' : 'نسخ الرقم'}</span>
            </button>

            <button
              onClick={onOpenDonation}
              className="flex-1 sm:flex-none px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold shadow-md transition active:scale-95"
            >
              فتح نافذة التبرع
            </button>
          </div>
        </div>
      </div>

      {/* App Icon Card */}
      <div className="bg-white dark:bg-stone-900 rounded-3xl p-6 sm:p-8 border border-stone-200/80 dark:border-stone-800 shadow-sm flex flex-col sm:flex-row items-center gap-6">
        <div className="relative group">
          <img
            src="/icon.png"
            alt="أيقونة التطبيق الرسمية"
            className="w-28 h-28 sm:w-32 sm:h-32 rounded-3xl object-cover shadow-xl border-2 border-emerald-600/30 group-hover:scale-105 transition duration-300"
          />
          <div className="absolute -bottom-2 -right-2 px-2.5 py-0.5 rounded-full bg-amber-500 text-white text-[10px] font-bold shadow-sm">
            512×512
          </div>
        </div>
        <div className="flex-1 text-center sm:text-right space-y-2">
          <div className="flex items-center justify-center sm:justify-start gap-2">
            <ImageIcon className="w-5 h-5 text-emerald-600" />
            <h3 className="text-base sm:text-lg font-bold text-stone-900 dark:text-stone-100 font-cairo">
              أيقونة التطبيق الرسمية (App Icon)
            </h3>
          </div>
          <p className="text-xs sm:text-sm text-stone-500 dark:text-stone-400 leading-relaxed">
            تم تصميم أيقونة إسلامية فاخرة بدقة عالية ومقاس قياسي (512×512) لتناسب شاشات الهواتف ومتجر Google Play وتطبيقات الـ APK.
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center sm:justify-start gap-3">
            <a
              href="/icon.png"
              download="quran-app-icon-512.png"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold shadow-sm hover:shadow transition active:scale-95"
            >
              <Download className="w-4 h-4" />
              <span>تحميل الأيقونة (PNG بدقة 512×512)</span>
            </a>
            <span className="text-[11px] text-stone-400">جاهزة للاستخدام في PWABuilder و Android Studio</span>
          </div>
        </div>
      </div>

      {/* Developer note about native mobile app */}
      <div className="p-5 rounded-2xl bg-stone-100 dark:bg-stone-800/50 border border-stone-200 dark:border-stone-800 text-xs text-stone-500 space-y-1.5">
        <div className="font-bold text-stone-700 dark:text-stone-300 flex items-center gap-2">
          <Smartphone className="w-4 h-4 text-emerald-600" />
          <span>جاهزية الموقع للتحويل لتطبيق موبايل أصلي (Android & iOS):</span>
        </div>
        <p className="leading-relaxed">
          تمت كتابة الكود بنية معمارية نظيفة ووحدات مستقلة (Modular Services) للأذكار والقرآن ومواقيت الصلاة والإشعارات (Push / MediaSession)، مما يجعل تحويله إلى تطبيق أصلي مستقبلاً عبر React Native أو Capacitor أو Android Compose / Swift يتم بسلاسة تامة.
        </p>
      </div>
    </div>
  );
};
