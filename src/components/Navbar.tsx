import React, { useState } from 'react';
import { ActiveTab } from '../types';
import { PWAInstallButton } from './PWAInstallButton';
import {
  BookOpen,
  Sparkles,
  Clock,
  Compass,
  Heart,
  Moon,
  Sun,
  Menu,
  X,
  Info,
  Disc3,
  Flame,
  Radio
} from 'lucide-react';

interface NavbarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  onOpenDonation: () => void;
  isDarkMode: boolean;
  toggleDarkMode: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  onOpenDonation,
  isDarkMode,
  toggleDarkMode
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks: { id: ActiveTab; label: string; icon: React.ReactNode }[] = [
    { id: 'home', label: 'الرئيسية', icon: <Sparkles className="w-4 h-4" /> },
    { id: 'quran', label: 'القرآن الكريم', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'adhkar', label: 'الأذكار والأدعية', icon: <Heart className="w-4 h-4" /> },
    { id: 'tawashih', label: 'التواشيح والابتهالات', icon: <Radio className="w-4 h-4" /> },
    { id: 'prayers', label: 'مواقيت الصلاة', icon: <Clock className="w-4 h-4" /> },
    { id: 'qibla', label: 'اتجاه القبلة', icon: <Compass className="w-4 h-4" /> },
    { id: 'tasbeeh', label: 'السبحة الإلكترونية', icon: <Disc3 className="w-4 h-4" /> },
    { id: 'duaa', label: 'ادعوا له', icon: <Flame className="w-4 h-4" /> },
    { id: 'about', label: 'عن الصدقة', icon: <Info className="w-4 h-4" /> },
  ];

  const handleTabClick = (tab: ActiveTab) => {
    setActiveTab(tab);
    setMobileMenuOpen(false);
  };

  return (
    <header className="relative z-40 bg-[#fcfbf7]/95 dark:bg-stone-900/95 backdrop-blur-md border-b border-stone-200/80 dark:border-stone-800 transition-colors shadow-xs">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20 gap-2">
          
          {/* Logo and App Title */}
          <div
            onClick={() => handleTabClick('home')}
            className="flex items-center gap-2.5 sm:gap-3 cursor-pointer select-none group min-w-0 shrink"
          >
            <img
              src="/icon.png"
              alt="أيقونة التطبيق"
              className="w-9 h-9 sm:w-11 sm:h-11 rounded-2xl object-cover shadow-md shadow-emerald-700/20 group-hover:scale-105 transition border border-amber-400/30 shrink-0"
            />
            <div className="min-w-0">
              <h1 className="text-sm sm:text-base md:text-lg font-bold text-stone-900 dark:text-stone-100 font-cairo leading-tight truncate">
                القرآن الكريم والذكر الحكيم
              </h1>
              <p className="text-[10px] sm:text-xs text-emerald-800 dark:text-emerald-400 font-medium truncate max-w-[160px] sm:max-w-xs md:max-w-none">
                صدقة جارية لمحمد رمضان مطر رحمه الله
              </p>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden xl:flex items-center gap-1">
            {navLinks.map((link) => {
              const isActive = activeTab === link.id;
              return (
                <button
                  key={link.id}
                  id={`nav-link-${link.id}`}
                  onClick={() => handleTabClick(link.id)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
                    isActive
                      ? 'bg-emerald-700 text-white shadow-sm'
                      : 'text-stone-700 dark:text-stone-300 hover:text-emerald-700 dark:hover:text-emerald-400 hover:bg-stone-100 dark:hover:bg-stone-800'
                  }`}
                >
                  {link.icon}
                  <span>{link.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Action Buttons: Donation, PWA, Dark Mode, Mobile toggle */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Donation Button (Required in Header) */}
            <button
              id="btn-header-donate"
              onClick={onOpenDonation}
              className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl text-[11px] sm:text-xs font-bold bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-700 hover:to-amber-600 text-white shadow-sm shadow-amber-600/20 transition active:scale-95 whitespace-nowrap"
              title="تبرع لشراء وتوزيع مصاحف صدقة جارية"
            >
              <Heart className="w-3.5 h-3.5 fill-white shrink-0" />
              <span className="hidden xs:inline">تبرع صدقة جارية</span>
              <span className="xs:hidden">تبرع</span>
            </button>

            {/* PWA Install */}
            <PWAInstallButton />

            {/* Dark Mode Toggle */}
            <button
              id="btn-toggle-dark"
              onClick={toggleDarkMode}
              className="p-1.5 sm:p-2 rounded-xl text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 transition"
              title={isDarkMode ? 'الوضع النهاري' : 'الوضع الليلي'}
            >
              {isDarkMode ? <Sun className="w-4 h-4 sm:w-5 sm:h-5 text-amber-400" /> : <Moon className="w-4 h-4 sm:w-5 sm:h-5" />}
            </button>

            {/* Mobile / Tablet Menu Button with clear text label */}
            <button
              id="btn-open-menu"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="xl:hidden inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl font-bold text-xs bg-emerald-700/10 hover:bg-emerald-700/20 dark:bg-emerald-950/60 dark:hover:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300 border border-emerald-300/60 dark:border-emerald-700/60 transition active:scale-95"
              aria-label="القائمة الرئيسية"
            >
              {mobileMenuOpen ? (
                <>
                  <X className="w-4 h-4" />
                  <span>إغلاق</span>
                </>
              ) : (
                <>
                  <Menu className="w-4 h-4" />
                  <span>الأقسام</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Horizontal Scrollable Quick Sub-Bar (always visible on tablets and mobile) */}
      <div className="xl:hidden overflow-x-auto no-scrollbar border-t border-stone-200/60 dark:border-stone-800/80 bg-stone-50/80 dark:bg-stone-900/80 px-2 py-1.5">
        <div className="flex items-center gap-1 w-max mx-auto px-1">
          {navLinks.map((link) => {
            const isActive = activeTab === link.id;
            return (
              <button
                key={link.id}
                onClick={() => handleTabClick(link.id)}
                className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition ${
                  isActive
                    ? 'bg-emerald-700 text-white shadow-xs'
                    : 'text-stone-700 dark:text-stone-300 hover:bg-stone-200/60 dark:hover:bg-stone-800'
                }`}
              >
                {link.icon}
                <span>{link.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Mobile & Tablet Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="xl:hidden border-t border-stone-200 dark:border-stone-800 bg-[#fcfbf7] dark:bg-stone-900 px-4 py-3 space-y-1 shadow-lg animate-in slide-in-from-top-2">
          <div className="text-xs font-bold text-stone-500 dark:text-stone-400 px-2 py-1 mb-1">
            جميع أقسام التطبيق:
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
            {navLinks.map((link) => {
              const isActive = activeTab === link.id;
              return (
                <button
                  key={link.id}
                  onClick={() => handleTabClick(link.id)}
                  className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition ${
                    isActive
                      ? 'bg-emerald-700 text-white shadow-xs'
                      : 'text-stone-700 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-800 bg-stone-100/60 dark:bg-stone-800/40'
                  }`}
                >
                  <span className="shrink-0">{link.icon}</span>
                  <span className="truncate">{link.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
};
