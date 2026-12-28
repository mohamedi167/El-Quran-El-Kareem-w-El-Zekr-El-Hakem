import React, { useState, useEffect } from 'react';
import { ActiveTab } from './types';
import { Navbar } from './components/Navbar';
import { HomeSection } from './components/HomeSection';
import { QuranReader } from './components/QuranReader';
import { AdhkarSection } from './components/AdhkarSection';
import { PrayerTimesSection } from './components/PrayerTimesSection';
import { QiblaCompass } from './components/QiblaCompass';
import { TasbeehCounter } from './components/TasbeehCounter';
import { DuaaMuhammadSection } from './components/DuaaMuhammadSection';
import { TawashihSection } from './components/TawashihSection';
import { AboutSection } from './components/AboutSection';
import { WelcomeDuaaModal } from './components/WelcomeDuaaModal';
import { FinishedAdhkarDuaaModal } from './components/FinishedAdhkarDuaaModal';
import { DonationModal } from './components/DonationModal';
import { NotificationPromptModal } from './components/NotificationPromptModal';
import { AdhanModal } from './components/AdhanModal';
import { NotificationService } from './services/notificationService';
import { Heart, Sparkles, BookOpen, Clock, ShieldCheck } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('home');
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    return localStorage.getItem('site_theme_mode') === 'dark';
  });

  // Critical Requirement 3: Welcome Duaa Modal on every visit / session
  const [showWelcomeModal, setShowWelcomeModal] = useState<boolean>(true);

  // Notification Prompt Modal: only once when entering for the first time
  const [showNotificationPrompt, setShowNotificationPrompt] = useState<boolean>(false);

  // Donation Modal state
  const [showDonationModal, setShowDonationModal] = useState<boolean>(false);

  // Critical Requirement 2: Finished Adhkar Duaa Modal
  const [showFinishedAdhkarModal, setShowFinishedAdhkarModal] = useState<boolean>(false);
  const [completedCategoryTitle, setCompletedCategoryTitle] = useState<string>('الأذكار');

  // Dark Mode side effect
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('site_theme_mode', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('site_theme_mode', 'light');
    }
  }, [isDarkMode]);

  const toggleDarkMode = () => {
    setIsDarkMode(prev => !prev);
  };

  // Initialize service worker and notification periodic scheduler
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').then(reg => {
        reg.update();
      }).catch(err => {
        console.log('SW registration note:', err);
      });
    }
    NotificationService.initPeriodicScheduler();
  }, []);

  // Handler when user clicks Ameen on Welcome Duaa Modal
  const handleWelcomeAmeen = () => {
    setShowWelcomeModal(false);
    
    // Check if user has already seen the notification prompt on first visit
    const hasSeenPrompt = localStorage.getItem('has_seen_initial_notif_prompt');
    const isGranted = NotificationService.hasPermission();
    
    // If first time and notifications not yet granted, show notification prompt once
    if (!hasSeenPrompt && !isGranted) {
      // Mark as seen so it never shows again
      localStorage.setItem('has_seen_initial_notif_prompt', 'true');
      setTimeout(() => {
        setShowNotificationPrompt(true);
      }, 400);
    }
  };

  // Handler for finishing an Adhkar session
  const handleAdhkarSessionComplete = (categoryTitle: string) => {
    setCompletedCategoryTitle(categoryTitle);
    setShowFinishedAdhkarModal(true);
  };

  // Handler when user clicks Ameen on Finished Adhkar Modal -> redirects to home
  const handleFinishedAmeen = () => {
    setShowFinishedAdhkarModal(false);
    setActiveTab('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#faf8f4] dark:bg-stone-950 text-stone-900 dark:text-stone-100 flex flex-col font-cairo transition-colors duration-200">
      
      {/* 1. Header / Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenDonation={() => setShowDonationModal(true)}
        isDarkMode={isDarkMode}
        toggleDarkMode={toggleDarkMode}
      />

      {/* 2. Top Persistent Memorial Ribbon */}
      <div className="bg-gradient-to-r from-emerald-800 via-teal-800 to-emerald-900 text-amber-200 py-1.5 px-4 text-center text-xs font-semibold select-none shadow-xs">
        <div className="max-w-7xl mx-auto flex items-center justify-center gap-2">
          <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
          <span>صدقة جارية على روح المغفور له بإذن الله: محمد رمضان محمد مطر — رحمه الله وأسكنه فسيح جناته</span>
          <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
        </div>
      </div>

      {/* 3. Main Views Container */}
      <main className="flex-1">
        {activeTab === 'home' && (
          <HomeSection
            setActiveTab={setActiveTab}
            onOpenDonation={() => setShowDonationModal(true)}
          />
        )}
        {activeTab === 'quran' && <QuranReader />}
        {activeTab === 'adhkar' && (
          <AdhkarSection onSessionComplete={handleAdhkarSessionComplete} />
        )}
        {activeTab === 'tawashih' && <TawashihSection />}
        {activeTab === 'prayers' && <PrayerTimesSection />}
        {activeTab === 'qibla' && <QiblaCompass />}
        {activeTab === 'tasbeeh' && <TasbeehCounter />}
        {activeTab === 'duaa' && <DuaaMuhammadSection />}
        {activeTab === 'about' && (
          <AboutSection onOpenDonation={() => setShowDonationModal(true)} />
        )}
      </main>

      {/* 4. Footer */}
      <footer className="mt-auto bg-white dark:bg-stone-900 border-t border-stone-200 dark:border-stone-800 py-8 px-4 text-center space-y-4">
        <div className="max-w-4xl mx-auto space-y-3">
          <div className="flex items-center justify-center gap-2 text-emerald-700 dark:text-emerald-400 font-bold text-sm">
            <BookOpen className="w-4 h-4" />
            <span>القرآن الكريم والذكر الحكيم</span>
          </div>

          <p className="text-xs sm:text-sm text-stone-600 dark:text-stone-400 max-w-xl mx-auto leading-relaxed">
            تم إهداء هذا العمل خالصاً لوجه الله تعالى كصدقة جارية على روح المرحوم <strong>محمد رمضان محمد مطر</strong>، نسأل الله أن يجعل كل حرف يُقرأ وكل تسبيحة تُرفع نوراً وبركة في قبره وميزان حسناته.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-semibold text-stone-500 pt-2">
            <button onClick={() => setActiveTab('quran')} className="hover:text-emerald-600">المصحف الشريف</button>
            <span>•</span>
            <button onClick={() => setActiveTab('adhkar')} className="hover:text-emerald-600">الأذكار والرقية</button>
            <span>•</span>
            <button onClick={() => setActiveTab('tawashih')} className="hover:text-emerald-600">التواشيح والابتهالات</button>
            <span>•</span>
            <button onClick={() => setActiveTab('prayers')} className="hover:text-emerald-600">مواقيت الصلاة</button>
            <span>•</span>
            <button onClick={() => setActiveTab('duaa')} className="hover:text-emerald-600">ادعوا له</button>
            <span>•</span>
            <button onClick={() => setShowDonationModal(true)} className="text-amber-600 hover:text-amber-700 font-bold">تبرع لشراء مصاحف</button>
            <span>•</span>
            <button onClick={() => setActiveTab('about')} className="hover:text-emerald-600">عن الصدقة</button>
          </div>

          <div className="text-[11px] text-stone-400 pt-3 border-t border-stone-100 dark:border-stone-800">
            وقف لله تعالى • لا تنسونا والفقيد من صالح دعائكم 🤍
          </div>
        </div>
      </footer>

      {/* 5. Modals */}
      
      {/* Welcome Duaa Modal (Requirement 3) */}
      <WelcomeDuaaModal
        isOpen={showWelcomeModal}
        onAccept={handleWelcomeAmeen}
      />

      {/* Notification Prompt Modal: only once on first visit after Ameen */}
      <NotificationPromptModal
        isOpen={showNotificationPrompt}
        onClose={() => setShowNotificationPrompt(false)}
      />

      {/* Finished Adhkar Duaa Modal (Requirement 2) */}
      <FinishedAdhkarDuaaModal
        isOpen={showFinishedAdhkarModal}
        categoryTitle={completedCategoryTitle}
        onConfirmAmeen={handleFinishedAmeen}
      />

      {/* Donation Modal (Requirement 5.و) */}
      <DonationModal
        isOpen={showDonationModal}
        onClose={() => setShowDonationModal(false)}
      />

      {/* Adhan Active Screen & Sound Modal (iOS & Android) */}
      <AdhanModal />
    </div>
  );
}
